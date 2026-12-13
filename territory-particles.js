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
      const groove = Math.floor(sample() * 6);
      const radial = .21 + groove * .135 + sample() * .025;
      const slot = Math.min(2, Math.floor(sample() * Math.min(3, nearest.albumIds?.length || 3)));
      const [ax, ay, az] = albumAnchor(nearest, slot);
      albumX = ax + Math.cos(angle) * radial * 66;
      albumY = ay + Math.sin(angle) * radial * 66;
      albumZ = az + 12 * Math.sin(angle) + (1 - radial) * 36;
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

// World-space ribbons continue through the viewport even beyond the recorded catalog.
function drawRibbons(ctx, view, camera) {
  const { width, height, scale } = view;
  const stride = 2 ** Math.round(Math.log2(13 / scale));
  const rowStep = stride * 1.5;
  const corners = [];
  for (const x of [0, width]) for (const y of [0, height])
    for (const z of [-60, 1200]) corners.push(groundPoint(view, x, y, elevationPixels(z, scale)));
  const xs = corners.map(p => (p[0] - camera.x) / scale);
  const ys = corners.map(p => (p[1] - camera.y) / scale);
  const left = Math.floor(Math.min(...xs) / stride) - 1;
  const right = Math.ceil(Math.max(...xs) / stride) + 1;
  const warp = y => 74 * Math.sin(y / 480);
  function vertex(x, rowY, offset) {
    const y = rowY + offset + 160 * Math.sin(x / 730 + warp(rowY) / 210) + 48 * Math.sin(x / 275 + rowY / 690);
    const z = surfacePoint(x, y);
    const point = projectMap(view, x * scale + camera.x, y * scale + camera.y, elevationPixels(z, scale));
    return {point,z,y};
  }
  const first = Math.floor((Math.min(...ys) - 220) / rowStep);
  const last = Math.ceil((Math.max(...ys) + 220) / rowStep);
  const bins = new Map();
  for (let row = first; row <= last; row++) {
    const y = row * rowStep;
    let a, b;
    for (let col = left; col <= right; col++) {
      const x = col * stride;
      const c = vertex(x,y,0), d = vertex(x,y,rowStep * (.24 + .13 * Math.sin(x/310+y/530)));
      if (a && c.point[0] > -42 && c.point[0] < width+42 && c.point[1] > -42 && c.point[1] < height+42) {
        const hue = clamp(.49 + .27 * Math.sin((x-3500)/2600) + .12 * Math.sin(y/1300) + c.z/4900);
        const shade = Math.round(hue*31)*8 + Math.round(clamp(.36 + (c.z-a.z)/stride*.58 + c.z/2200)*7);
        let path = bins.get(shade);
        if (!path) { path = new Path2D(); bins.set(shade,path); }
        path.moveTo(...a.point); path.lineTo(...c.point); path.lineTo(...d.point); path.lineTo(...b.point); path.closePath();
      }
      a=c; b=d;
    }
  }
  ctx.globalAlpha = .48;
  for (const [shade,path] of bins) { ctx.fillStyle=shades[shade]; ctx.fill(path); }
  ctx.globalAlpha = 1;
}

export function drawTerrain(canvas, product, footprints, view, camera, period, comparison, peel, moving = false, grain = 0) {
  if (!canvases.has(canvas)) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    canvases.set(canvas, { ctx, bins: shades.map(() => []), pastBins: shades.map(() => []) });
  }
  if (!worlds.has(product)) worlds.set(product, buildWorld(product));
  const world = worlds.get(product);
  const current = periodDensity(world, product, footprints, period);
  const older = peel ? periodDensity(world, product, footprints, comparison) : null;
  const { ctx, bins, pastBins } = canvases.get(canvas);
  const { width, height, yawCos, yawSin, cos, sin, scale } = view;
  const pixelBudget = moving ? 800000 : 1700000;
  const ratio = Math.min(1.7, globalThis.devicePixelRatio || 1, Math.sqrt(pixelBudget / (width * height)));
  const w = Math.max(1, Math.round(width * ratio)), h = Math.max(1, Math.round(height * ratio));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#090d0e';
  ctx.fillRect(0, 0, width, height);
  drawRibbons(ctx,view,camera);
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
    if (x < -5 || x > width + 5 || y < -5 || y > height + 96) return;
    const tone = Math.round(p.hue * 31) * 8;
    const light = Math.round(clamp(p.light + .10 * flow + .07 * Math.cos(wx / 315 + wy / 427)) * 7);
    const size = p.size * (step === 2 ? 1.15 : 1) * (1 + .20 * flow) * Math.sqrt(fade);
    const base = (.32 + .10 * (1 - flow)) * p.edge;
    if (older && (peel === 100 || x < seam) && p.rank < base + pastDensity * .56 * p.edge) {
      pastBins[tone + light].push(x, y + 5, size);
    }
    if (peel === 100 || p.rank >= base + density * .56 * p.edge) return;
    if (older && x < seam) {
      const angle = (seam - x) / curlRadius;
      if (angle < 2.90) {
        const fx = seam - Math.sin(angle) * curlRadius + Math.sin(angle) * wz * lift * .19;
        const fy = planeY - (Math.cos(angle) * wz * lift + curlRadius * (1 - Math.cos(angle))) * sin;
        bins[tone + Math.min(7, light + 2)].push(fx, fy, size * 1.12);
      }
    } else bins[tone + light].push(x, y, size);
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
  // At record scale the grains resolve into grooves around the actual album locations.
  if (split > .05) {
    ctx.save();
    for (const artist of product.artists) {
      for (let slot=0; slot<Math.min(3,artist.albumIds?.length || 0); slot++) {
        const [ax,ay,az]=albumAnchor(artist,slot);
        const [sx,sy]=projectMap(view,ax*scale+camera.x,ay*scale+camera.y,elevationPixels(az,scale));
        const reach=scale*76;
        if (sx < -reach || sx > width+reach || sy < -reach || sy > height+reach) continue;
        const activePeriod=older && sx < seam ? comparison : period;
        const activity=footprints.strength(artist.id,activePeriod);
        ctx.strokeStyle=shades[Math.round(clamp(.42+(ax/product.world.width-.5)*.67+(ay/product.world.height-.5)*.43+az/2850)*31)*8+6];
        ctx.lineWidth=Math.min(2.5,.85+scale*.48);
        ctx.globalAlpha=split*(.29+.50*clamp(activity));
        ctx.beginPath();
        for(let groove=0;groove<6;groove++) {
          const radius=(.21+groove*.135)*66*scale;
          ctx.moveTo(sx+radius,sy);
          ctx.ellipse(sx,sy,radius,radius*cos,0,0,Math.PI*2);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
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
  if (older) paint(pastBins, .80);
  paint(bins, 1);
  ctx.globalAlpha = 1;
  return true;
}
