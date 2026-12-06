import { type TFileKind, type TRecentFile } from '../../../shared/types';
import { FILE_KINDS, RECENTS_LIMIT } from '../constants';

type TRawFile = Partial<Record<keyof TRecentFile, unknown>>;

const isRecentFile = (file: TRawFile): boolean =>
  typeof file.key === 'string' &&
  typeof file.name === 'string' &&
  typeof file.viewedAt === 'string' &&
  FILE_KINDS.includes(file.kind as TFileKind);

const toRecentFile = (file: TRawFile): TRecentFile => ({
  key: file.key as string,
  kind: file.kind as TFileKind,
  name: file.name as string,
  thumbnailUrl: typeof file.thumbnailUrl === 'string' ? file.thumbnailUrl : null,
  viewedAt: file.viewedAt as string,
});

// The API's /v1/recent rows, newest view first, capped, keeping only what the new tab page shows.
export const toRecentFiles = (rows: unknown): TRecentFile[] =>
  (Array.isArray(rows) ? (rows as TRawFile[]) : [])
    .filter(isRecentFile)
    .map(toRecentFile)
    .sort((left, right) => right.viewedAt.localeCompare(left.viewedAt))
    .slice(0, RECENTS_LIMIT);
