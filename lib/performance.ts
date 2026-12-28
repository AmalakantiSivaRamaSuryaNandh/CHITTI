// Fit a regularized autoregression on each prefix, never on the held-out score.
function fit(scores: number[]) {
  const x = scores.slice(0, -1),
    y = scores.slice(1);
  const avg = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
  const mx = avg(x),
    my = avg(y);
  const slope =
    x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) /
    (100 + x.reduce((s, v) => s + (v - mx) ** 2, 0));
  return Math.max(0, Math.min(100, my + slope * (scores.at(-1)! - mx)));
}
export function predictNext(scores: number[]) {
  if (
    scores.length < 5 ||
    scores.some((x) => !Number.isFinite(x) || x < 0 || x > 100)
  )
    return null;
  let error = 0,
    baseline = 0;
  for (let i = 3; i < scores.length; i++) {
    error += Math.abs(scores[i] - fit(scores.slice(0, i)));
    baseline += Math.abs(scores[i] - scores[i - 1]);
  }
  const tests = scores.length - 3;
  return {
    score: fit(scores),
    tests,
    mae: error / tests,
    baseline: baseline / tests,
  };
}
