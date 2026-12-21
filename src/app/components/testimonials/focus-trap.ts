/**
 * Returns the item that should receive focus after Tab (or Shift+Tab when `backwards`),
 * wrapping around at both ends. If `current` is not one of the items, starts from the edge.
 */
export function nextTrappedFocus<T>(
  items: readonly T[],
  current: unknown,
  backwards: boolean,
): T | undefined {
  const index = items.indexOf(current as T);
  if (index === -1) {
    return items.at(backwards ? -1 : 0);
  }
  return items.at((index + (backwards ? -1 : 1)) % items.length);
}
