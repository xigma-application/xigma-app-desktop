// Closing the active tab moves to its right neighbour, or the left one when it was last, as in Figma.
export const getNextActiveId = (ids: number[], closingId: number, activeId: number): number => {
  const remaining = ids.filter((id) => id !== closingId);
  if (closingId === activeId) {
    const index = ids.indexOf(closingId);
    return remaining[Math.min(index, remaining.length - 1)] ?? -1;
  }
  return activeId;
};
