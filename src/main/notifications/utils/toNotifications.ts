import { type TNotification } from '../../../shared/notifications/types';

type TRaw = Partial<Record<keyof TNotification, unknown>>;

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const isNotification = (row: TRaw | null): boolean =>
  isObject(row) &&
  typeof row.id === 'string' &&
  Array.isArray(row.ids) &&
  typeof row.kind === 'string' &&
  typeof row.createdAt === 'string' &&
  isObject(row.actor) &&
  isObject(row.file);

// The API's rows, keeping the ones the panel can show; newest first, as the API sends them.
export const toNotifications = (rows: unknown): TNotification[] =>
  (Array.isArray(rows) ? (rows as (TRaw | null)[]) : []).filter(isNotification) as TNotification[];
