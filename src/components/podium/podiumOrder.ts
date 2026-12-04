export function podiumOrder<T extends { rank: number }>(entries: T[]) {
  const top = entries.slice(0, 3)
  return [2, 1, 3]
    .map((rank) => top.find((entry) => entry.rank === rank))
    .filter((entry): entry is T => Boolean(entry))
}
