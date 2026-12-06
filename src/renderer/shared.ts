import { type TAppName, type TXigmaShell } from '../shared/types';

declare global {
  interface Window {
    xigmaShell: TXigmaShell;
  }
}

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
};
