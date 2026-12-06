import { TAB_BAR_HEIGHT } from '../../../shared/constants';

type TSize = { width: number; height: number };

type TBounds = { height: number; width: number; x: number; y: number };

export const getTabBarBounds = ({ width }: TSize): TBounds => ({ height: TAB_BAR_HEIGHT, width, x: 0, y: 0 });

export const getTabViewBounds = ({ width, height }: TSize): TBounds => ({
  height: Math.max(0, height - TAB_BAR_HEIGHT),
  width,
  x: 0,
  y: TAB_BAR_HEIGHT,
});
