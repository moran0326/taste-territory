// Two listening surfaces use one fixed geography and one activity scale.
const DAY = 86400000;
export const periods = ['Now','2026','2025','2024','2023','2022','2021','2020','2019'];
export const periodName = period => period === 'Now' ? 'Last 90 days' : period;

export function createFootprints(product) {
  const trackArtists = new Map(product.tracks.map(track => [track.id,track.artistId]));
  const days = new Map(periods.map(period => [period,new Map()]));
  const end = Date.parse(product.snapshotDate + 'T00:00:00Z');
  const start = end - 89 * DAY;
  for (const session of product.sessions) {
    const date = session.date.slice(0,10);
    const year = date.slice(0,4);
    const time = Date.parse(date + 'T00:00:00Z');
    const sets = [days.get(year)];
    if (time >= start && time <= end) sets.push(days.get('Now'));
    for (const set of sets.filter(Boolean)) {
      for (const trackId of new Set(session.ids)) {
        const artistId = trackArtists.get(trackId);
        if (!artistId) continue;
        if (!set.has(artistId)) set.set(artistId,{dates:new Set(),tracks:new Map()});
        const artist = set.get(artistId);
        artist.dates.add(date);
        artist.tracks.set(trackId,date > (artist.tracks.get(trackId)||'') ? date : artist.tracks.get(trackId));
      }
    }
  }
  function record(artistId,period) { return days.get(period)?.get(artistId); }
  function strength(artistId,period) {
    const yearStart = Date.parse(period + '-01-01T00:00:00Z');
    const yearEnd = Date.parse(period + '-12-31T00:00:00Z');
    const span = period === 'Now' ? 90 : 1 + (Math.min(end,yearEnd)-yearStart)/DAY;
    const rate = (record(artistId,period)?.dates.size || 0) / Math.max(1,span);
    return Math.min(1,Math.log1p(28*rate)/Math.log(13));
  }
  return {record,strength};
}

const columns = 242;
const rows = 166;
const surfaces = new WeakMap();
const renderers = new WeakMap();

export function mapView(scale, width, height) {
  const approach = Math.max(0,Math.min(1,Math.log(scale/.16)/Math.log(12)));
  const pitch = .83 + approach*.30;
  return {width,height,approach,cos:Math.cos(pitch),sin:Math.sin(pitch),shear:.24-approach*.12};
}

export function projectMap(view, x, y, z=0) {
  const depth = y - view.height/2;
  return [x+depth*view.shear, view.height/2+depth*view.cos-z*view.sin];
}

export function groundPoint(view, x, y) {
  const depth=(y-view.height/2)/view.cos;
  return [x-depth*view.shear,depth+view.height/2];
}

function makeGrid(product, footprints, period) {
  if (!surfaces.has(footprints)) surfaces.set(footprints,new Map());
  const cache=surfaces.get(footprints);
  if (cache.has(period)) return cache.get(period);
  const elevations=new Float32Array(columns*rows);
  for (const artist of product.artists) {
    const weight=footprints.strength(artist.id,period);
    if (!weight) continue;
    const x=artist.x/product.world.width*(columns-1);
    const y=artist.y/product.world.height*(rows-1);
    const radius=3.6+weight*3.3;
    const reach=Math.ceil(radius*3);
    for(let j=Math.max(0,Math.floor(y-reach));j<Math.min(rows,y+reach);j++){
      for(let i=Math.max(0,Math.floor(x-reach));i<Math.min(columns,x+reach);i++){
        const d=((x-i)/radius)**2+((y-j)/(radius*.87))**2;
        elevations[j*columns+i]+=weight*Math.exp(-d*.65);
      }
    }
  }
  for(let i=0;i<elevations.length;i++){
    const h=1-Math.exp(-elevations[i]*.88);
    elevations[i]=h**1.16;
  }
  const vertices=new Float32Array(columns*rows*5);
  for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
    const index=y*columns+x;
    const h=elevations[index];
    const dx=elevations[y*columns+Math.min(x+1,columns-1)]-elevations[y*columns+Math.max(x-1,0)];
    const dy=elevations[Math.min(y+1,rows-1)*columns+x]-elevations[Math.max(y-1,0)*columns+x];
    vertices.set([x/(columns-1)*product.world.width,y/(rows-1)*product.world.height,h,dx,dy],index*5);
  }
  const result={vertices,elevations};
  cache.set(period,result);
  return result;
}

export function terrainElevation(product,footprints,period,x,y) {
  const {elevations}=makeGrid(product,footprints,period);
  const u=Math.min(columns-2,Math.max(0,x/product.world.width*(columns-1)));
  const v=Math.min(rows-2,Math.max(0,y/product.world.height*(rows-1)));
  const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,n=j*columns+i;
  return (elevations[n]*(1-a)+elevations[n+1]*a)*(1-b)+(elevations[n+columns]*(1-a)+elevations[n+columns+1]*a)*b;
}

export function reliefHeight(scale) { return Math.min(166, scale*630); }

const vertexSource=`
attribute vec3 ground;
attribute vec2 slope;
uniform vec2 size, offset;
uniform float zoom, cosine, sine, shear, height, peel, radius, layer, folded, thickness;
varying float elevation, bend, edgeDistance, light;
varying vec2 paper;
void main(){
  vec2 p=ground.xy*zoom+offset;
  float depth=p.y-size.y*.5;
  float x=p.x+depth*shear;
  float z=ground.z*height+layer-thickness;
  float distance=peel-x;
  float theta=clamp(distance/radius,0.,2.90);
  if(folded>0. && distance>0.){
    x=peel-sin(theta)*radius+sin(theta)*z*.45;
    z=radius*(1.-cos(theta))+cos(theta)*z;
  }
  float y=size.y*.5+depth*cosine-z*sine;
  float d=clamp((depth*sine+z*cosine)/7000.,-.97,.97);
  gl_Position=vec4(x/size.x*2.-1.,1.-y/size.y*2.,-d,1.);
  paper=ground.xy;
  elevation=ground.z;
  bend=theta*folded;
  edgeDistance=distance;
  light=clamp(.70+slope.x*3.5-slope.y*4.8,.28,1.17);
}`;

const fragmentSource=`
precision highp float;
uniform float old, folded, radius, zoom, thickness, quality;
varying float elevation,bend,edgeDistance,light;
varying vec2 paper;
void main(){
  if(folded>0. && edgeDistance>radius*2.90) discard;
  vec3 shadow=mix(vec3(.046,.045,.127),vec3(.105,.04,.16),old);
  vec3 middle=mix(vec3(.06,.58,.57),vec3(.61,.17,.70),old);
  vec3 acid=mix(vec3(.91,1.,.22),vec3(1.,.53,.66),old);
  float h=pow(elevation,.66);
  vec3 ink=mix(shadow,middle,smoothstep(0.,.59,h));
  ink=mix(ink,acid,smoothstep(.36,.91,h));
  float rings=elevation*(18.+quality*10.);
  float antialias=max(fwidth(rings),.018);
  float contour=1.-smoothstep(.03,.08+antialias,abs(fract(rings+.5)-.5));
  ink*=light;
  ink+=contour*smoothstep(.045,.12,elevation)*.14;
  float halftone=1.-smoothstep(.15,.36,length(fract(gl_FragCoord.xy/4.)-.5));
  float grain=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453);
  ink+=grain*.035;
  ink-=halftone*.09*smoothstep(.04,.17,elevation);
  float ridge=exp(-pow(abs(bend-1.20)*1.65,2.));
  vec3 reverse=mix(vec3(.17,.069,.31),vec3(1.,.63,.94),ridge*.76+.20);
  reverse+=contour*elevation*.12;
  ink=mix(ink,reverse,smoothstep(.61,2.10,bend));
  if(folded>0.){
    float lip=smoothstep(radius*2.70,radius*2.90,edgeDistance);
    ink=mix(ink,vec3(1.,.85,.94),lip*.93);
    ink+=ridge*.15;
  }
  if(thickness>0.)ink=mix(vec3(.17,.10,.31),ink,.47);
  gl_FragColor=vec4(ink,1.);
}`;

function createRenderer(canvas) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
  if(!gl || !gl.getExtension('OES_standard_derivatives')) return null;
  function compile(type,source) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  const program=gl.createProgram();
  gl.attachShader(program,compile(gl.VERTEX_SHADER,vertexSource));
  gl.attachShader(program,compile(gl.FRAGMENT_SHADER,'#extension GL_OES_standard_derivatives : enable\n'+fragmentSource));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const indices=new Uint16Array((columns-1)*(rows-1)*6);
  let index=0;
  for(let y=0;y<rows-1;y++)for(let x=0;x<columns-1;x++){
    const a=y*columns+x,b=a+columns;
    indices.set([a,b,a+1,a+1,b,b+1],index);index+=6;
  }
  const elements=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  const uniforms=Object.fromEntries(['size','offset','zoom','cosine','sine','shear','height','peel','radius','layer','folded','thickness','old','quality'].map(name=>[name,gl.getUniformLocation(program,name)]));
  const attributes=['ground','slope'].map(name=>gl.getAttribLocation(program,name));
  attributes.forEach(i=>gl.enableVertexAttribArray(i));
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  return {gl,uniforms,attributes,indices,buffers:new Map()};
}

export function drawTerrain(canvas,product,footprints,view,camera,period,comparison,peel){
  if(typeof WebGLRenderingContext==='undefined')return false;
  if(!renderers.has(canvas)){
    try{renderers.set(canvas,createRenderer(canvas));}catch(error){console.error(error);renderers.set(canvas,null);}
  }
  const renderer=renderers.get(canvas);
  if(!renderer)return false;
  const {gl,uniforms:u,attributes,indices,buffers}=renderer;
  const ratio=Math.min(1.75,globalThis.devicePixelRatio||1);
  const width=Math.max(1,Math.round(view.width*ratio)),height=Math.max(1,Math.round(view.height*ratio));
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  gl.viewport(0,0,width,height);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform2f(u.size,view.width,view.height);gl.uniform2f(u.offset,camera.x,camera.y);
  Object.entries({zoom:camera.scale,cosine:view.cos,sine:view.sin,shear:view.shear,height:reliefHeight(camera.scale),
    peel:view.width*peel/100,radius:Math.min(92,view.width*.16,view.width*peel/180+14),quality:view.approach}).forEach(([key,value])=>gl.uniform1f(u[key],value));
  function draw(year,old,folded,layer,thickness){
    if(!buffers.has(year)){
      const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,makeGrid(product,footprints,year).vertices,gl.STATIC_DRAW);
      buffers.set(year,buffer);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,buffers.get(year));
    gl.vertexAttribPointer(attributes[0],3,gl.FLOAT,false,20,0);
    gl.vertexAttribPointer(attributes[1],2,gl.FLOAT,false,20,12);
    gl.uniform1f(u.old,old);gl.uniform1f(u.folded,folded);gl.uniform1f(u.layer,layer);gl.uniform1f(u.thickness,thickness);
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
  }
  if(peel>0){
    draw(comparison,1,0,-15,0);
    // The lower print stays behind the upper sheet even where its peaks are taller.
    gl.clear(gl.DEPTH_BUFFER_BIT);
  }
  if(peel<100){
    if(peel>0)draw(period,0,1,0,8);
    draw(period,0,peel>0?1:0,0,0);
  }
  return true;
}
