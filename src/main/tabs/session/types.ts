import { type TTabKind } from '../../../shared/types';

export type TSavedTab = { kind: TTabKind; url: string };

export type TSavedTabs = { tabs: TSavedTab[]; activeIndex: number };
