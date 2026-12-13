import { terrainElevation as listeningDensity } from './territory-relief.js?v=3';

const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value));
const mix = (a, b, t) => a + (b - a) * t;
const ease = value => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};
const worlds = new WeakMap();
const canvases = new WeakMap();
const colors = [
  [111, 82, 209], [112, 133, 247], [82, 203, 244],
  [103, 235, 169], [216, 246, 101], [250, 146, 199], [255, 152, 109]
];
const shades = Array.from({ length: 256 }, (_, index) => {
  const position = Math.floor(index / 8) / 31 * (colors.length - 1);
  const stop = Math.min(colors.length - 2, Math.floor(position));
  const light = (index % 8) / 7;
  return 'rgb(' + colors[stop].map((value, channel) =>
    Math.round(clamp((mix(value, colors[stop + 1][channel], position - stop) * (.25 + .75 * light) + 12 * light) / 255) * 255)
  ).join(',') + ')';
});

function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function surfacePoint(x, y) {
  const spine = 1550 + 330 * Math.sin(x / 900) + 190 * Math.sin(x / 430 + 1);
  const offset = y - spine;
  const cross = offset - 4800 * Math.floor((offset + 2150) / 4800);
  const main = Math.exp(-((cross / 610) ** 2));
  const south = Math.exp(-(((cross - 1530 - 260 * Math.sin(x / 660)) / 510) ** 2));
  const northern = Math.exp(-(((cross + 720 + 160 * Math.cos(x / 490)) / 350) ** 2));
  const fold = .78 + .22 * Math.sin(x / 480 + y / 590) + .12 * Math.cos(x / 290 - y / 360);
  const ground = 105 + (620 * main + 380 * south + 255 * northern) * fold;
  const valley = 102 * Math.exp(-(((cross - 820 - 130 * Math.sin(x / 600)) / 255) ** 2));
  return ground - valley + 43 * Math.sin(x / 180 + y / 290) * Math.cos(y / 290);
}

export function mapView(scale, width, height, camera) {
  const yaw = camera.yaw ?? -.12;
  const pitch = camera.pitch ?? .64;
  return { width, height, cos: Math.cos(pitch), sin: Math.sin(pitch), yawCos: Math.cos(yaw), yawSin: Math.sin(yaw), scale };
}

export function projectMap(view, x, y, z = 0) {
  const dx = x - view.width / 2;
  const dy = y - view.height / 2;
  const forward = dx * view.yawSin + dy * view.yawCos;
  return [
    view.width / 2 + dx * view.yawCos - dy * view.yawSin,
    view.height / 2 + forward * view.cos - z * view.sin
  ];
}

export function groundPoint(view, x, y, z = 0) {
  const side = x - view.width / 2;
  const forward = (y - view.height / 2 + z * view.sin) / view.cos;
  return [
    view.width / 2 + side * view.yawCos + forward * view.yawSin,
    view.height / 2 - side * view.yawSin + forward * view.yawCos
  ];
}

export function elevationPixels(height, scale) {
  return height * scale / (1 + .64 * scale);
}

export function albumAnchor(artist, slot) {
  const [x, y] = [[-150, 66], [152, 74], [8, 178]][slot];
  return [artist.x + x, artist.y + y, surfacePoint(artist.x + x, artist.y + y) + 22];
}

function buildWorld(product) {
  const { width, height } = product.world;
  const rng = random(223418);
  const sites = product.artists;
  let nearbySites = sites;
  let sample = rng;
  const particles = [];
  const tiles = new Map();
  const tileSize = 210;
  function add(x, y, fine = false) {
    const nx = x / width - .5, ny = y / height - .5;

    const z = surfacePoint(x, y);
    const slope = (z - surfacePoint(x - 24, y - 34)) / 45;
    const light = clamp(.39 + slope * .68 + .29 * z / 690 + .11 * sample());
    let nearest, distance = Infinity;
    for (const site of nearbySites) {
      const d = (x - site.x) ** 2 + (y - site.y) ** 2;
      if (d < distance) { nearest = site; distance = d; }
    }
    const near = nearest ? 1 - ease((Math.sqrt(distance) - 52) / 122) : 0;
    const driftX = 50 * Math.sin(y / 106 + x / 130) + 24 * Math.cos(x / 84);
    const driftY = 32 * Math.sin(x / 98 - y / 140);
    let albumX = x, albumY = y, albumZ = z;
    if (near > 0) {
      const angle = sample() * Math.PI * 2;
      const radial = Math.sqrt(sample());
      const slot = Math.min(2, Math.floor(sample() * Math.min(3, nearest.albumIds?.length || 3)));
      const [ax, ay, az] = albumAnchor(nearest, slot);
      const across = Math.cos(angle) * radial;
      const along = Math.sin(angle) * radial;
      albumX = ax + across * 94;
      albumY = ay + along * 29 - across * 39 + across * across * 26;
      albumZ = az + (1 - Math.abs(along)) * (1 - radial * .68) * 54;
    }
    const particle = { x, y, z, light, hue: clamp(.08 + nx * .67 + ny * .43 + z / 2850 + .34),
      edge: ease(Math.min(x,width-x,y,height-y) / 650), near, driftX, driftY, albumX, albumY, albumZ, rank: sample(),
      size: .64 + sample() * .82, phase: sample() * Math.PI * 2 };
    if (!fine) { particles.push(particle); return; }
    const col = Math.floor(x / tileSize), row = Math.floor(y / tileSize);
    const key = row * 100 + col;
    if (!tiles.has(key)) tiles.set(key, {x:(col+.5)*tileSize, y:(row+.5)*tileSize, points:[]});
    tiles.get(key).points.push(particle);
  }
  for (let row = 0; row < 202; row++)
    for (let col = 0; col < 304; col++)
      add(width * (col + rng()) / 304, height * (row + rng()) / 202);
  // Generate close-range detail around the visible camera tiles on demand.
  function populate(col, row) {
    const key = row * 100 + col;
    if (tiles.has(key)) return tiles.get(key);
    const tile = { x:(col+.5)*tileSize, y:(row+.5)*tileSize, points:[] };
    tiles.set(key,tile);
    sample=random(88301+key*191);
    nearbySites=sites.filter(site=>Math.abs(site.x-tile.x)<330&&Math.abs(site.y-tile.y)<330);
    for (let v = 0; v < 40; v++)
      for (let u = 0; u < 40; u++)
        add((col + (u + sample()) / 40)*tileSize, (row + (v + sample()) / 40)*tileSize,true);
    if (tiles.size > 190) tiles.delete(tiles.keys().next().value);
    return tile;
  }
  return { particles, populate, tileSize, periods: new Map() };
}

function periodDensity(world, product, footprints, period) {
  if (!world.periods.has(period)) {
    world.periods.set(period, Float32Array.from(world.particles, p =>
      Math.sqrt(listeningDensity(product, footprints, period, p.x, p.y))));
  }
  return world.periods.get(period);
}

// A repeatable, jittered ground field extends beyond the catalog's footprint.
function scatterGround(view, camera, bins) {
  const {width,height,scale}=view;
  const corners=[];
  for(const x of [0,width]) for(const y of [0,height])
    for(const z of [-100,1200]) corners.push(groundPoint(view,x,y,elevationPixels(z,scale)));
  const xs=corners.map(p=>(p[0]-camera.x)/scale);
  const ys=corners.map(p=>(p[1]-camera.y)/scale);
  const exponent=Math.log2(7/scale);
  const level=Math.floor(exponent);
  function scatter(lod,fade) {
    if(fade<.025) return;
    const spacing=2**lod;
    const left=Math.floor(Math.min(...xs)/spacing),right=Math.ceil(Math.max(...xs)/spacing);
    const top=Math.floor(Math.min(...ys)/spacing),bottom=Math.ceil(Math.max(...ys)/spacing);
    for(let row=top;row<=bottom;row++) for(let col=left;col<=right;col++) {
      let seed=Math.imul(col,73856093)^Math.imul(row,19349663)^Math.imul(lod,83492791);
      seed=Math.imul(seed^(seed>>>16),0x45d9f3b);
      const rng=random(seed^(seed>>>16));
      const x=(col+rng())*spacing,y=(row+rng())*spacing,z=surfacePoint(x,y);
      const [px,py]=projectMap(view,x*scale+camera.x,y*scale+camera.y,elevationPixels(z,scale));
      if(px<0||py<0||px>width||py>height) continue;
      const slope=(z-surfacePoint(x-24,y-34))/45;
      const light=clamp(.15+slope*.65+z/1350);
      const hue=clamp(.43+.24*Math.sin((x-3400)/2150)+.12*Math.sin(y/1400)+z/4400);
      bins[Math.round(hue*31)*8+Math.round(light*7)].push(px,py,(.48+rng()*.64+light*.48)*Math.sqrt(fade));
    }
  }
  const blend=ease(exponent-level);
  scatter(level,1-blend);
  scatter(level+1,blend);
}

export function drawTerrain(canvas, product, footprints, view, camera, period, comparison, peel, moving = false, grain = 0) {
  if (!canvases.has(canvas)) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    canvases.set(canvas, { ctx, groundBins: shades.map(() => []), bins: shades.map(() => []), pastBins: shades.map(() => []) });
  }
  if (!worlds.has(product)) worlds.set(product, buildWorld(product));
  const world = worlds.get(product);
  const current = periodDensity(world, product, footprints, period);
  const older = peel ? periodDensity(world, product, footprints, comparison) : null;
  const { ctx, groundBins, bins, pastBins } = canvases.get(canvas);
  const { width, height, yawCos, yawSin, cos, sin, scale } = view;
  const pixelBudget = moving ? 800000 : 1700000;
  const ratio = Math.min(1.7, globalThis.devicePixelRatio || 1, Math.sqrt(pixelBudget / (width * height)));
  const w = Math.max(1, Math.round(width * ratio)), h = Math.max(1, Math.round(height * ratio));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#090d0e';
  ctx.fillRect(0, 0, width, height);
  scatterGround(view,camera,groundBins);
  const flow = ease((scale - .32) / .64);
  const split = ease((scale - .62) / .76);
  const lift = scale / (1 + .64 * scale);
  const seam = width * peel / 100;
  const curlRadius = Math.min(91, width * .13, seam * .46 + 12);
  const midX = width / 2, midY = height / 2;
  const step = moving || width < 520 ? 2 : 1;
  const clock = (globalThis.performance?.now() || 0) * .013;
  function addParticle(p, density, pastDensity, fade = 1) {
    const gathering = split * p.near;
    let wx = mix(p.x + p.driftX * flow, p.albumX, gathering);
    let wy = mix(p.y + p.driftY * flow, p.albumY, gathering);
    let wz = mix(p.z + p.driftY * flow * .8, p.albumZ, gathering);
    if (grain) {
      const stir = grain * Math.sin(clock + p.phase + p.x / 103) * (12 + 19 * flow);
      wx += stir; wy -= stir * .38; wz += stir * .48;
    }
    const dx = wx * scale + camera.x - midX;
    const dy = wy * scale + camera.y - midY;
    const x = midX + dx * yawCos - dy * yawSin;
    const planeY = midY + (dx * yawSin + dy * yawCos) * cos;
    const y = planeY - wz * lift * sin;
    if (x < -5 || x > width + 5 || y < -8 || y > height + 480) return;
    function deposit(activity, groups, folded) {
      const load = ease(activity);
      if (p.rank >= (.065 + .92 * load) * p.edge) return;
      const mound = load * (110 + 250 * (1 - p.rank)) * lift;
      const py = y - mound * sin;
      const shade = Math.round(p.hue * 31) * 8;
      const light = Math.round(clamp(.48*p.light + .66*load + .08*flow) * 7);
      const size = p.size * (.64 + 1.42*load) * Math.sqrt(fade) * (step === 2 ? 1.15 : 1);
      if (folded) {
        const angle = (seam - x) / curlRadius;
        if (angle >= 2.90) return;
        const fx = seam - Math.sin(angle) * curlRadius + Math.sin(angle) * wz * lift * .19;
        const fy = planeY - (Math.cos(angle) * (wz * lift + mound) + curlRadius * (1 - Math.cos(angle))) * sin;
        groups[shade + Math.min(7, light + 2)].push(fx, fy, size * 1.12);
      } else groups[shade + light].push(x, py, size);
    }
    if (older && (peel === 100 || x < seam)) deposit(pastDensity, pastBins, false);
    if (peel !== 100) deposit(density, bins, older && x < seam);
  }
  for (let i = 0; i < world.particles.length; i += step)
    addParticle(world.particles[i],current[i],older?.[i]);
  const fineFade = ease((scale - .39) / .5);
  if (fineFade > .015) {
    const tile=world.tileSize;
    const cx=(midX-camera.x)/scale, cy=(midY-camera.y)/scale;
    const reach=Math.hypot(midX,midY/Math.max(.32,cos))/scale + 420;
    const firstX=Math.max(0,Math.floor((cx-reach)/tile)),lastX=Math.min(Math.floor(product.world.width/tile),Math.ceil((cx+reach)/tile));
    const firstY=Math.max(0,Math.floor((cy-reach)/tile)),lastY=Math.min(Math.floor(product.world.height/tile),Math.ceil((cy+reach)/tile));
    const stepFine=scale < .74 ? 8 : scale < .99 ? 4 : 2;
    for(let row=firstY;row<=lastY;row++)for(let col=firstX;col<=lastX;col++){
      const tx=(col+.5)*tile,ty=(row+.5)*tile;
      const [px,py]=projectMap(view,tx*scale+camera.x,ty*scale+camera.y,elevationPixels(surfacePoint(tx,ty),scale));
      const margin=tile*scale+180;
      if(px < -margin || px > width+margin || py < -margin || py > height+margin) continue;
      const {points}=world.populate(col,row);
      const strength=Math.sqrt(listeningDensity(product,footprints,period,tx,ty));
      const previous=older?Math.sqrt(listeningDensity(product,footprints,comparison,tx,ty)):0;
      for(let i=0;i<points.length;i+=stepFine) addParticle(points[i],strength,previous,fineFade);
    }
  }
  function paint(groups, alpha) {
    groups.forEach((bin, index) => {
      if (!bin.length) return;
      ctx.globalAlpha = alpha * (.56 + .41 * (index % 8) / 7);
      ctx.fillStyle = shades[index];
      ctx.beginPath();
      for (let i = 0; i < bin.length; i += 3) ctx.rect(bin[i], bin[i + 1], bin[i + 2], bin[i + 2]);
      ctx.fill();
      bin.length = 0;
    });
  }
  paint(groundBins, .55);
  if (older) paint(pastBins, 1);
  paint(bins, 1);
  ctx.globalAlpha = 1;
  return true;
}
