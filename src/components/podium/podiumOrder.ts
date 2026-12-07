export function podiumOrder<T extends { rank: number }>(entries: T[]) {
  const top = [...entries].sort((a, b) => a.rank - b.rank).slice(0, 3)
  return [top[1], top[0], top[2]].filter((entry): entry is T => entry !== undefined)
}
