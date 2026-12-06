import { RECENTLY_CLOSED_LIMIT } from '../../../shared/constants';
import { type TClosedTabState } from '../../../shared/types';

type TClosedEntry = Omit<TClosedTabState, 'index'>;

// The closed stack, newest first and capped, each entry keeping its stack index for reopening.
export const getRecentlyClosed = (closed: TClosedEntry[]): TClosedTabState[] =>
  closed
    .map(({ app, kind, title }, index) => ({ app, index, kind, title }))
    .reverse()
    .slice(0, RECENTLY_CLOSED_LIMIT);
