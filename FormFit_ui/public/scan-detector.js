// Classic worker keeps OpenCV's WASM heap out of the interface thread.
function detect(cv, frame) {
  const { width: w, height: h, data } = frame;
  let brightness = 0;
  for (let i = 0; i < data.length; i += 16) brightness += data[i] + data[i + 1] + data[i + 2];
  if (brightness / (w * h * 0.75) < 28) return { hint: 'dark' };
  const allocated = [];
  function own(mat) {
    allocated.push(mat);
    return mat;
  }
  try {
    const src = own(cv.matFromImageData(frame)),
      gray = own(new cv.Mat()),
      edges = own(new cv.Mat());
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
    cv.GaussianBlur(gray, gray, new cv.Size(5, 5), 0);
    cv.Canny(gray, edges, 38, 105);
    const kernel = own(cv.Mat.ones(3, 3, cv.CV_8U));
    cv.morphologyEx(edges, edges, cv.MORPH_CLOSE, kernel);
    const contours = own(new cv.MatVector()),
      hierarchy = own(new cv.Mat()),
      quad = own(new cv.Mat());
    cv.findContours(edges, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);
    let best = 0,
      points;
    for (let i = 0; i < contours.size(); i++) {
      const contour = contours.get(i);
      try {
        const area = cv.contourArea(contour) / (w * h);
        if (area < 0.055 || area <= best || area > 0.95) continue;
        cv.approxPolyDP(contour, quad, cv.arcLength(contour, true) * 0.023, true);
        if (
          quad.rows !== 4 ||
          !cv.isContourConvex(quad) ||
          Math.abs(cv.contourArea(quad) / (area * w * h) - 1) > 0.12
        )
          continue;
        const a = Array.from({ length: 4 }, (_, j) => [quad.data32S[2 * j] / w, quad.data32S[2 * j + 1] / h]);
        if (a.some(([x, y]) => x < 0.018 || x > 0.982 || y < 0.018 || y > 0.982)) continue;
        const top = a.reduce((p, q) => (p[0] + p[1] < q[0] + q[1] ? p : q));
        while (a[0] !== top) a.push(a.shift());
        if (a[1][0] - a[1][1] < a[3][0] - a[3][1]) a.reverse().unshift(a.pop());
        let good = true;
        for (let j = 0; j < 4; j++) {
          const [x, y] = a[j],
            [l, m] = a[(j + 1) % 4],
            [r, s] = a[(j + 3) % 4];
          const u = (l - x) * w,
            v = (m - y) * h,
            f = (r - x) * w,
            g = (s - y) * h;
          if (
            Math.hypot(u, v) < Math.min(w, h) * 0.22 ||
            Math.abs(u * f + v * g) > 0.62 * Math.hypot(u, v) * Math.hypot(f, g)
          )
            good = false;
        }
        if (good) {
          best = area;
          points = a;
        }
      } finally {
        contour.delete();
      }
    }
    if (!points) return { hint: 'align' };
    return { points, hint: best < 0.29 ? 'closer' : 'detected' };
  } finally {
    for (const mat of allocated.reverse()) mat.delete();
  }
}
function ready(cv) {
  self.onmessage = ({ data }) => {
    try {
      self.postMessage(detect(cv, data));
    } catch {
      self.postMessage({ hint: 'manual' });
    }
  };
  self.postMessage({ ready: true });
}
try {
  importScripts('/engines/opencv-4.12.js');
  if (self.cv.Mat) ready(self.cv);
  else if (typeof self.cv.then === 'function')
    self.cv.then(ready, () => self.postMessage({ hint: 'manual' }));
  else self.cv.onRuntimeInitialized = () => ready(self.cv);
} catch {
  self.postMessage({ hint: 'manual' });
}
