// Estimate a matte from a dominant border colour. Only pixels connected
// to the boundary can be background, so enclosed details stay intact.
const ambiguous = 'No clear background found. Use the erase brush or try a plainer background.';
function borderColour(pixels, width, height) {
  const samples = [];
  const stride = Math.max(1, Math.floor((width + height) / 512));
  for (let x = 0; x < width; x += stride) samples.push(x, width * (height - 1) + x);
  for (let y = 1; y < height - 1; y += stride) samples.push(y * width, y * width + width - 1);
  const median = values => values.sort((a,b) => a-b)[values.length >> 1];
  const rgb = [0,1,2].map(c => median(samples.map(i => pixels[i*4+c])));
  const distance = i => Math.max(Math.abs(pixels[i]-rgb[0]), Math.abs(pixels[i+1]-rgb[1]), Math.abs(pixels[i+2]-rgb[2]));
  const deviations = samples.map(i => distance(i*4));
  const tolerance = Math.min(42, 12 + median(deviations) * 3);
  if (deviations.filter(d => d <= tolerance).length < samples.length * .58) return null;
  return { rgb, distance, tolerance };
}

export function checkMatte(pixels) {
  let solid = 0, clear = 0;
  for (let i=3; i<pixels.length; i+=4) {
    if (pixels[i] >= 128) solid++;
    if (pixels[i] <= 8) clear++;
  }
  if (solid < 1 || clear < 1) throw new Error(ambiguous);
}

export function separate(pixels, width, height) {
  const count = width * height;
  let transparent = 0, visible = 0;
  for (let i=3; i<pixels.length; i+=4) {
    if (pixels[i] < 9) transparent++;
    if (pixels[i] >= 128) visible++;
  }
  if (!visible) throw new Error('This image contains no visible subject.');
  if (transparent >= Math.max(1, count * .01)) return 'alpha';
  const border = borderColour(pixels, width, height);
  if (!border) return null;
  const { rgb, distance, tolerance } = border;
  const queue = new Uint32Array(count);
  const state = new Uint8Array(count);
  let tail = 0;
  function visit(p) {
    if (state[p]) return;
    if (distance(p*4) <= tolerance) {
      state[p] = 1;
      queue[tail++] = p;
    } else state[p] = 2;
  }
  for (let x=0; x<width; x++) { visit(x); visit(count-width+x); }
  for (let y=0; y<count; y+=width) { visit(y); visit(y+width-1); }
  for (let n=0; n<tail; n++) {
    const p = queue[n];
    if (p % width) visit(p-1);
    if ((p+1) % width) visit(p+1);
    if (p >= width) visit(p-width);
    if (p+width < count) visit(p+width);
  }
  if (tail < count*.04 || count-tail < Math.max(2,count*.005)) return null;
  // Unmix a partially covered edge against a nearby opaque foreground
  // sample. Leave hard edges and distinct fine strands alone.
  const offsets = [-1,1,-width,width];
  for (let p=0; p<count; p++) {
    const i = 4*p;
    if (state[p] === 1) pixels[i+3] = 0;
    if (state[p] !== 2 || p < width || p >= count-width || p%width===0 || (p+1)%width===0) continue;
    for (const step of offsets) {
      if (state[p-step] !== 1 || state[p+step] !== 0) continue;
      const j = 4*(p+step);
      let dot = 0, norm = 0;
      for (let c=0;c<3;c++) {
        const v = pixels[j+c]-rgb[c];
        dot += v*(pixels[i+c]-rgb[c]);
        norm += v*v;
      }
      if (norm < 1600 || dot <= 0 || dot >= norm*.94) continue;
      const a = dot/norm;
      if (rgb.some((b,c) => Math.abs(pixels[i+c]-b-a*(pixels[j+c]-b)) > 8)) continue;
      for (let c=0;c<3;c++) pixels[i+c] = pixels[j+c];
      pixels[i+3] *= a;
      break;
    }
  }
  checkMatte(pixels);
  return 'border';
}

export function requireSeparation(method) {
  if (!method) throw new Error(ambiguous);
  return method;
}
