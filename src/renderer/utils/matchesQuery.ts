// Case- and accent-insensitive substring match of a tab title against the search box.
// "ł" has no decomposed form, so NFD leaves it alone and it is mapped by hand.
const normalize = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replaceAll('ł', 'l')
    .trim();

export const matchesQuery = (title: string, query: string): boolean => normalize(title).includes(normalize(query));
