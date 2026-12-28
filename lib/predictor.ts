export type Assessment = {
  weight: number;
  maxMarks: number;
  entry: { marksObtained: number } | null;
};
export function predict(exams: Assessment[], target: number) {
  const total = exams.reduce((sum, e) => sum + e.weight, 0);
  const history = exams.flatMap((e) =>
    e.entry
      ? [{ score: (100 * e.entry.marksObtained) / e.maxMarks, w: e.weight }]
      : [],
  );
  const earned = history.reduce((sum, h) => sum + (h.score * h.w) / 100, 0);
  const remaining = Math.max(0, 100 - history.reduce((sum, h) => sum + h.w, 0));
  const mean =
    history.reduce((sum, h) => sum + h.score, 0) / (history.length || 1);
  const spread = Math.sqrt(
    history.reduce((sum, h) => sum + (h.score - mean) ** 2, 0) /
      Math.max(1, history.length - 1),
  );
  const project = (score: number) =>
    +(earned + (remaining * Math.min(100, Math.max(0, score))) / 100).toFixed(
      1,
    );
  return {
    total,
    earned,
    remaining,
    needed: remaining
      ? Math.max(
          0,
          Math.ceil(((target - earned) * 1000) / remaining - 1e-9) / 10,
        )
      : null,
    range:
      history.length > 1
        ? [project(mean - spread), project(mean + spread)]
        : null,
  };
}
