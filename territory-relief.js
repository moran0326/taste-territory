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

const W = 760, H = 520, STEPS = 23;
const palettes = {
  present:[[18,30,48],[23,92,114],[39,170,148],[126,238,94],[239,255,92]],
  past:[[28,19,55],[82,41,154],[181,68,208],[251,118,174],[255,201,160]]
};
const paper = new Map();

function inkAt(palette, level) {
  const scaled = level*(palette.length-1);
  const index = Math.min(palette.length-2,Math.floor(scaled)), mix = scaled-index;
  return palette[index].map((value,i)=>value+(palette[index+1][i]-value)*mix);
}

function printTerrain(document, product, footprints, period, old) {
  const key = period + ':' + old;
  if (paper.has(key)) return paper.get(key);
  const canvas = document.createElement('canvas');
  canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext('2d');
  if (!ctx) return null;
  const field=new Float32Array(W*H);
  for(const artist of product.artists) {
    const strength=footprints.strength(artist.id,period);
    if (!strength) continue;
    const x=artist.x*W/product.world.width,y=artist.y*H/product.world.height;
    const sx=10+12*strength,sy=sx*.83,r=Math.ceil(sx*2.7);
    for(let j=Math.max(0,Math.floor(y-r));j<Math.min(H,y+r);j++) {
      for(let i=Math.max(0,Math.floor(x-r));i<Math.min(W,x+r);i++) {
        const distance=((i-x)/sx)**2+((j-y)/sy)**2;
        field[j*W+i]+=strength * Math.exp(-distance*.69);
      }
    }
  }
  const levels=Float32Array.from(field,(value,i)=>{
    const x=i%W,y=Math.floor(i/W);
    return Math.min(.995,1-Math.exp(-value*.90)) + Math.sin(x*.23+y*.14)*Math.min(.02,value*.06);
  });
  const bitmap=ctx.createImageData(W,H);
  const colors=Array.from({length:STEPS+1},(_,i)=>inkAt(palettes[old?'past':'present'],Math.min(1,(i/STEPS)**.69*1.12)));
  for(let level=1;level<=STEPS;level++){
    const z=level/STEPS,drop=Math.ceil(level*.82),cast=Math.floor(level*.38),color=colors[level];
    for(let y=drop;y<H;y++)for(let x=0;x<W-cast;x++){
      const i=y*W+x,value=levels[i];
      if(value<z)continue;
      const boundary=value-z<.027;
      const gradient=(levels[i-1]||0)-(levels[i+1]||0)+(levels[i-W]||0)-(levels[i+W]||0);
      const grain=(((x*374761393)^(y*668265263))>>>0)%43 / 42;
      const dot=((x+y%4)%5===0 && y%4===0);
      const light=.65+Math.min(.36,Math.max(-.30,gradient*1.8))+grain*.13+(boundary?.24:0)-(dot?.25:0);
      const out=((y-drop)*W+x+cast)*4;
      for(let channel=0;channel<3;channel++)bitmap.data[out+channel]=color[channel]*light;
      bitmap.data[out+3]=255;
    }
  }
  ctx.putImageData(bitmap,0,0);
  paper.set(key,canvas);
  return canvas;
}

export function paintFootprint(canvas, product, footprints, period, old) {
  if (canvas.dataset.period===period) return;
  canvas.dataset.period=period;
  // The test DOM has no canvas renderer. The map remains operable without a drawing context.
  if(typeof CanvasRenderingContext2D==='undefined')return;
  const print=printTerrain(canvas.ownerDocument,product,footprints,period,old);
  if(!print)return;
  canvas.width=W;canvas.height=H;
  canvas.getContext('2d').drawImage(print,0,0);
}
