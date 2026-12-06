import { type TAppName } from '../../shared/types';
import { APP_LABELS } from '../shared';

const NEW_FILE_APPS: TAppName[] = ['design', 'jam', 'slides', 'site', 'buzz', 'make', 'spec'];

const typesRoot = document.getElementById('types') as HTMLElement;

const createTypeButton = (app: TAppName): HTMLButtonElement => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'NewTab__type';
  const icon = document.createElement('span');
  icon.className = 'NewTab__icon';
  icon.style.background = APP_LABELS[app].color;
  button.append(icon, APP_LABELS[app].label);
  button.addEventListener('click', () => window.xigmaShell.openApp(app));
  return button;
};

typesRoot.replaceChildren(...NEW_FILE_APPS.map(createTypeButton));
