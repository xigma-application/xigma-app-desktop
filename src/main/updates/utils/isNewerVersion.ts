const toParts = (version: string): number[] =>
  version
    .replace(/^v/, '')
    .split('.')
    .map((part) => Number.parseInt(part, 10) || 0);

export const isNewerVersion = (candidate: string, current: string): boolean => {
  const next = toParts(candidate);
  const installed = toParts(current);
  const index = next.findIndex((part, position) => part !== (installed[position] ?? 0));
  return index !== -1 && next[index] > (installed[index] ?? 0);
};
