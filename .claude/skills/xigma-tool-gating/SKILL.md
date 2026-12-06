---
name: xigma-tool-gating
description: A change made for one tool (Site, Buzz, Slides, Make, ...) must not change Design or any other tool. Load before editing code that several tools share — libs/canvas, libs/canvas-components, the layout engine, the renderer, canvas overlays, the store — on behalf of one of them.
---

# xigma: gate changes in shared code

Every tool runs on the same canvas, layout engine, store and panels. A change asked for in one tool works only in that
tool; Design and the others behave exactly as before.

## How

- **Site**: `isInSiteWebpage(nodes, frame)` from `@xigma/canvas-layout/autoLayout/syncAutoLayoutChildren/isInSiteWebpage`.
  It is true for a frame inside a webpage, so it also works in code that knows nothing about the open file.
- **Other tools**: the file-type selectors in `store/design/selectors.ts` (`selectIsBuzzFile`, `selectIsDeckFile`, ...).
- Put the tool's behaviour in its own util and call it behind the gate. The old path stays as it was.
- The gate belongs where the behaviour differs, not in every caller.

## Before each commit

Open the diff of every changed file outside the tool's own folders and answer: what does this do in Design? If the
answer is not "nothing", gate it.

In the specs, test both sides: the tool's behaviour, and that the same input without the tool is left alone.
