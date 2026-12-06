import { type TAppName, type TTabKind } from '../../shared/types';
import { APP_LABELS } from '../shared';

type TTitledTab = { kind: TTabKind; app: TAppName | null; title: string };

export const getTabTitle = ({ kind, app, title }: TTitledTab): string => {
  switch (true) {
    case kind === 'newTab':
      return 'New tab';
    case title !== '':
      return title;
    case app !== null:
      return APP_LABELS[app].label;
    default:
      return 'Untitled';
  }
};
