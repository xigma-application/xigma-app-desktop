---
name: xigma-constants-layout
description: How declarations are laid out in xigma constants.ts files (and other constants modules) — namespace first, all single-line consts together with no blank lines between them, then each multi-line const in its own blank-line-separated block. Load before adding or editing anything in a constants.ts file.
---

# xigma constants.ts layout

## The rule

A constants file is laid out in exactly this order:

1. Imports (with the usual `// others` / `// types` group comments).
2. `translationNameSpace` (only that one namespace const), if the file has one.
3. One blank line.
4. **All single-line consts together, one after another, no blank lines between them.**
5. One blank line.
6. Every multi-line const (Sets, arrays, objects spread over several lines), **each separated from the next by one blank line**.

Example (store/history/constants.ts):

```ts
// types
import { TVectorSelectionSnapshot } from 'types/design/canvas/types';

export const HISTORY_LIMIT = 100;
export const VARIABLES_ACTION_PREFIX = 'variables/';

export const EMPTY_VECTOR_SELECTION_SNAPSHOT: TVectorSelectionSnapshot = {
  selectedVectorHandles: [],
  selectedVectorSegmentIds: [],
  selectedVectorVertexIds: [],
};
```

With a namespace:

```ts
// others
import { translationNameSpace as toolbarNamespace } from '../constants';

export const translationNameSpace = `${toolbarNamespace}.zoomHint`;

export const ZOOM_HINT_FIT_LABEL_KEY = `${translationNameSpace}.fit`;
export const ZOOM_HINT_SELECTION_LABEL_KEY = `${translationNameSpace}.selection`;
export const DESIGN_HINT_DURATION_MS = 3000;
```

## Don'ts

- Don't put a blank line between single-line consts, and don't append a new single-line const at the bottom of the file after multi-line blocks — move it into the single-line group.
- Don't add a second "namespace" const next to `translationNameSpace` (e.g. `FOO_NAMESPACE`); make a plain label-key const in the single-line group instead.
- Don't glue a multi-line const to the single-line group or to another multi-line const without a blank line.

## When adding a constant

Find the file's single-line group and insert the new line inside it; if the constant spans several lines, add it as a new block after the existing multi-line blocks, separated by one blank line.
