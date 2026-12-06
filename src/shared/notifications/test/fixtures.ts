import { type TNotification } from '../types';

export const notification = (patch: Partial<TNotification> = {}): TNotification => ({
  actor: { avatarColor: '#5551ff', avatarUrl: null, id: 'u2', name: 'Ada Lovelace' },
  count: 1,
  createdAt: '2026-12-06T11:00:00Z',
  excerpt: '',
  file: { id: 'f1', key: 'k1', name: 'Landing page', teamId: 't1' },
  id: 'n1',
  ids: ['n1'],
  isRead: false,
  kind: 'comments',
  request: null,
  subjectId: 's1',
  ...patch,
});
