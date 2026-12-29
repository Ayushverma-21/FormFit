export function newTracker() {
  let anchor = null,
    start = 0,
    last = 0,
    count = 0,
    fired = false;
  return (result, time) => {
    if (fired) return false;
    if (result.hint !== 'detected' || !result.points) {
      anchor = null;
      return false;
    }
    if (
      !anchor ||
      time - last > 520 ||
      result.points.some(([x, y], i) => Math.hypot(x - anchor[i][0], y - anchor[i][1]) > 0.018)
    ) {
      anchor = result.points;
      start = time;
      count = 0;
    }
    last = time;
    if (++count >= 7 && time - start >= 1300) fired = true;
    return fired;
  };
}
