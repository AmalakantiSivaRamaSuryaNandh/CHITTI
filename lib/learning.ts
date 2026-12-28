// Fixed initialization for repeatable comparisons. The final quarter is never trained on.
export function train(data: string, epochs: number) {
  const rows = data
    .trim()
    .split(/\r?\n/)
    .map((line) => {
      const fields = line.split(",");
      const [a, b, y] = fields.map(Number);
      if (
        fields.length !== 3 ||
        fields.some((x) => !x.trim() || !Number.isFinite(+x)) ||
        Math.min(a, b) < 0 ||
        Math.max(a, b) > 100 ||
        ![0, 1].includes(y)
      )
        throw Error("Use two percentages and a 0 or 1 on every line.");
      return { x: [a / 50 - 1, b / 50 - 1], y };
    });
  if (
    rows.length < 8 ||
    rows.length > 500 ||
    !Number.isInteger(epochs) ||
    epochs < 1 ||
    epochs > 500
  )
    throw Error("Use 8–500 rows and 1–500 epochs.");
  const n = Math.floor(rows.length * 0.75),
    training = rows.slice(0, n),
    test = rows.slice(n);
  if (new Set(training.map((r) => r.y)).size < 2)
    throw Error("Include both classes in the training rows.");
  return [
    [2, 1],
    [2, 6, 4, 1],
  ].map((shape) => {
    let seed = 13;
    const weights = shape
      .slice(1)
      .map((size, i) =>
        Array.from({ length: size }, () =>
          Array.from(
            { length: shape[i] + 1 },
            () =>
              ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 1.6,
          ),
        ),
      );
    function forward(x: number[]) {
      const layers = [x];
      weights.forEach((w, i) =>
        layers.push(
          w.map((neuron) => {
            const z = layers[i].reduce(
              (sum, v, j) => sum + v * neuron[j],
              neuron.at(-1)!,
            );
            return i === weights.length - 1
              ? 1 / (1 + Math.exp(-z))
              : Math.tanh(z);
          }),
        ),
      );
      return layers;
    }
    const start = performance.now();
    for (let e = 0; e < epochs; e++)
      for (const { x, y } of training) {
        const a = forward(x);
        let delta = [a.at(-1)![0] - y];
        for (let l = weights.length - 1; l >= 0; l--) {
          const w = weights[l];
          const prev = a[l].map(
            (v, j) =>
              (1 - v * v) * w.reduce((sum, r, k) => sum + r[j] * delta[k], 0),
          );
          w.forEach((r, k) =>
            r.forEach((_, j) => (r[j] -= 0.06 * delta[k] * (a[l][j] ?? 1))),
          );
          delta = prev;
        }
      }
    const correct = test.filter(
      ({ x, y }) => Number(forward(x).at(-1)![0] >= 0.5) === y,
    ).length;
    return {
      method: shape.length === 2 ? "Logistic regression" : "Neural net 2–6–4–1",
      score: (100 * correct) / test.length,
      ms: Math.round(performance.now() - start),
      detail:
        correct +
        " / " +
        test.length +
        " correct · " +
        n +
        " training rows · " +
        epochs +
        " epochs",
    };
  });
}
