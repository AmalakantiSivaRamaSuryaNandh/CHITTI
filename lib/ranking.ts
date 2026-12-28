export function fuse(a: number[], b: number[]) {
  const scores = new Map<number, number>();
  for (const list of [a, b])
    list.forEach((id, i) =>
      scores.set(id, (scores.get(id) || 0) + 1 / (61 + i)),
    );
  return [...scores.keys()].sort((x, y) => scores.get(y)! - scores.get(x)!);
}
