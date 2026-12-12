import { type TFileKind, type TRecentFile, type TRecentsResult } from '../../shared/types';
import { APP_LABELS } from '../shared';
import { getRelativeTime } from '../utils/getRelativeTime';
import { matchesQuery } from '../utils/matchesQuery';

const NEW_FILE_KINDS: TFileKind[] = ['design', 'jam', 'slides', 'site', 'buzz', 'make', 'spec', 'weave'];
const MESSAGES: Record<Exclude<TRecentsResult['status'], 'ok'> | 'empty' | 'noMatch' | 'loading', string> = {
  empty: 'Files you open will show here.',
  error: "Couldn't load recent files. Check that the API server is running.",
  loading: 'Loading recent files…',
  noMatch: 'No matching files',
  signedOut: 'Sign in on the Home tab to see your recent files.',
};

const typesRoot = document.getElementById('types') as HTMLElement;
const search = document.getElementById('search') as HTMLInputElement;
const recentsRoot = document.getElementById('recents') as HTMLElement;
const message = document.getElementById('message') as HTMLElement;

let result: TRecentsResult | null = null;

const createTypeButton = (kind: TFileKind): HTMLButtonElement => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'NewTab__type';
  const icon = document.createElement('span');
  icon.className = 'NewTab__icon';
  icon.style.background = APP_LABELS[kind].color;
  button.append(icon, APP_LABELS[kind].label);
  button.addEventListener('click', () => window.xigmaShell.createFile(kind));
  return button;
};

const createThumbnail = (file: TRecentFile): HTMLElement => {
  const thumbnail = document.createElement('span');
  thumbnail.className = 'NewTab__thumbnail';
  if (file.thumbnailUrl) {
    const image = document.createElement('img');
    image.src = file.thumbnailUrl;
    image.alt = '';
    thumbnail.append(image);
  }
  const badge = document.createElement('span');
  badge.className = 'NewTab__badge';
  badge.style.background = APP_LABELS[file.kind].color;
  thumbnail.append(badge);
  return thumbnail;
};

const createRecentRow = (file: TRecentFile, now: number): HTMLButtonElement => {
  const row = document.createElement('button');
  row.type = 'button';
  row.role = 'listitem';
  row.className = 'NewTab__recent';
  const name = document.createElement('span');
  name.className = 'NewTab__name';
  name.textContent = file.name;
  const time = document.createElement('span');
  time.className = 'NewTab__time';
  time.textContent = getRelativeTime(file.viewedAt, now);
  row.append(createThumbnail(file), name, time);
  row.addEventListener('click', () => window.xigmaShell.openFile(file));
  return row;
};

const showMessage = (key: keyof typeof MESSAGES | null): void => {
  message.hidden = key === null;
  message.textContent = key ? MESSAGES[key] : '';
};

const render = (): void => {
  if (result?.status === 'ok') {
    const files = result.files.filter((file) => matchesQuery(file.name, search.value));
    const now = Date.now();
    recentsRoot.replaceChildren(...files.map((file) => createRecentRow(file, now)));
    showMessage(files.length > 0 ? null : result.files.length > 0 ? 'noMatch' : 'empty');
    return;
  }
  recentsRoot.replaceChildren();
  showMessage(result ? result.status : 'loading');
};

const loadRecents = async (): Promise<void> => {
  result = await window.xigmaShell.getRecents();
  render();
};

const handleSearchKeyDown = (event: KeyboardEvent): void => {
  if (event.key === 'Enter') {
    recentsRoot.querySelector<HTMLButtonElement>('.NewTab__recent')?.click();
  }
};

typesRoot.replaceChildren(...NEW_FILE_KINDS.map(createTypeButton));
search.addEventListener('input', render);
search.addEventListener('keydown', handleSearchKeyDown);
// Coming back to this tab (or signing in on Home meanwhile) refreshes the list.
window.addEventListener('focus', loadRecents);
render();
void loadRecents();
