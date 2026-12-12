import { type TAppName, type TXigmaShell } from '../shared/types';

declare global {
  interface Window {
    xigmaShell: TXigmaShell;
  }
}

export const HOME_ICON =
  '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor"><path d="M2.5 7 8 2.5 13.5 7v6.5h-4v-4h-3v4h-4z"/></svg>';
export const TABS_LIST_ICON =
  '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor"><rect x="2.5" y="3.5" width="11" height="9" rx="1.5"/><path d="M2.5 6.5h11"/></svg>';

export const APP_LABELS: Record<TAppName, { label: string; color: string }> = {
  auth: { color: '#8c8c8c', label: 'Sign in' },
  buzz: { color: '#e8c400', label: 'Buzz' },
  design: { color: '#3d8bff', label: 'Design' },
  files: { color: '#8c8c8c', label: 'Home' },
  jam: { color: '#9747ff', label: 'Jam' },
  make: { color: '#14ae5c', label: 'Make' },
  site: { color: '#5551ff', label: 'Site' },
  slides: { color: '#ff7237', label: 'Slides' },
  spec: { color: '#7a8099', label: 'Spec' },
  weave: { color: '#ffffff', label: 'Weave' },
};
