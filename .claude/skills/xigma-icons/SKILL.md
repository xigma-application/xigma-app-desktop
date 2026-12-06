---
name: xigma-icons
description: How SVG icons work in xigma — one icon per glyph with no duplicates and no Small/Large variants, the Icon component now ships in @xigma/components, the data-svg-property recoloring mechanism, and where to add a new icon. Load before adding/changing an icon or when an icon isn't picking up the right color.
---

# xigma Icons

**The `Icon` component and its SVG registry moved to `@xigma/components`** (the `xigma-app-shared`
repo) in the `@xigma/*` migration. The old local `src/assets/svg/*.svg` + `src/assets/svg.ts`
barrel and `src/shared/UI/Icon/` were deleted.

## One icon per glyph

- **Never duplicate an icon.** Before adding one, look for the glyph in `Icon/svg` in `xigma-app-shared`, under other
  names too.
- **No size variants**: no `…Small`, `…Large`, `…Wide` or `…L`. Fit the size where the icon is used:
  - another size of the same drawing: `size`;
  - a 24px icon in a 16px box: `viewBox={ICON_CROP_VIEW_BOX}`;
  - any other zoom: `viewBox={getIconZoomViewBox(zoom)}`, both from `@xigma/components`;
  - where only a name can be passed: scale the icon's `path` in CSS.

## Using an icon in this app

```tsx
import { Icon } from '@xigma/components'; // or: from 'shared' (re-exports it)

<Icon name="Close" color="iconBrand" size={32} />
```

- `name: TIconProps['name']` — the union of icon names exported by `@xigma/components`. Import
  `TIconProps` from there when you need the type (e.g. `Record<ToolName, TIconProps['name']>` in
  `Toolbar/constants.ts`).
- `color?` (default `'neutral1'`) — one of the shared colour tokens (`iconBrand`, `iconOnbrand`, `neutral1`–`neutral5`, …); applied as `style={{ color }}` on the `<svg>` so `currentColor` picks it up.
- The package ships its compiled styles — `src/main.tsx` does `import '@xigma/components/index.css'`
  once. Without it, `Icon`/`Tooltip` render unstyled.

## The `data-svg-property` recolor mechanism (unchanged)

Recolorable elements in the SVG carry `data-svg-property="fill"` / `="stroke"` instead of a
hardcoded colour (`fill="white"` is just a placeholder for viewing the raw file). The recolor rule
now ships in `@xigma/scss`:

```scss
@use '@xigma/scss/mixins/svg-color';
.Thing { @include svg-color.svg-color(var(--color-icon-brand)); }
```

`@xigma/components`'s own `Icon` already applies this against `currentColor`. A CSS
attribute-selector beats the element's presentation `fill="..."` in the cascade, so one asset
recolors per instance — no per-icon variants.

## Adding / changing an icon

Do it in **`xigma-app-shared`** (it has its own `xigma-icons` skill):

1. Add the `.svg` to `packages/components/src/Icon/svg/`, `data-svg-property` on the recolor targets.
2. Add its import + `Icons` entry in `packages/components/src/Icon/constants.ts` (alphabetical,
   PascalCase).
3. Commit + push, then at the root of this repository run `npm run xigma:pull` (or `npm install`) to refresh
   `node_modules/@xigma/*`.
