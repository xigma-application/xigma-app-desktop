---
name: xigma-unit-coverage
description: Every file has its own unit spec and 100% coverage (branches, functions, lines, statements), except constants, enums, types and fixtures. Load before saying a change is "done" and add a targeted test for every line or branch the file's own spec leaves out.
---

# xigma Unit Coverage — 100% per file

**Every file has its own spec and reaches 100% on all four metrics.** The only files without one are constants, enums,
types and test fixtures.

## Workflow

1. Write the spec together with the file, in the place [[xigma-test-conventions]] gives.
2. Check each added or edited file with its own spec, from the repository root:

   ```bash
   npx vitest run <its spec> --coverage --coverage.include='<path/to/file.ts>'
   ```

3. For every uncovered line or branch, add a test that takes that path on purpose, not an assertion that happens to
   touch it. A missing branch is usually the *other* input: the tool the change is not for, an empty list, a gesture's
   release.
4. A branch nothing can reach is removed, not tested around.

Coverage that comes from another file's spec doesn't count. Don't run the whole suite for it: [[xigma-fast-checks]].

## Worked example: a gesture's *release* path, not just its *start*

`useSelectionTool.ts`'s `handlePointerUp` has an `if (endpointDragRef.current) { endpointDragRef.current
= null; canvas.releasePointerCapture(...); }` block — the cleanup for a line-endpoint drag. Every
existing endpoint-drag test dispatched `pointerdown` + `pointermove` and asserted the node moved,
but **never dispatched `pointerup`** — so that cleanup branch stayed at 0% despite the drag
*behavior* itself being thoroughly tested. The fix wasn't a new mechanism, just a test that
completes the gesture:

```tsx
canvasRef.current?.dispatchEvent(pointerEvent('pointerdown', 2800, 700));
canvasRef.current?.dispatchEvent(pointerEvent('pointermove', 2820, 760));
canvasRef.current?.dispatchEvent(pointerEvent('pointerup', 2820, 760));

expect(canvasRef.current?.releasePointerCapture).toHaveBeenCalledWith(1);
```

This is the most common shape of a coverage gap in this codebase: a hook's `handlePointerDown`/
`handlePointerMove` paths get exercised by tests that only go as far as proving the interesting
state change happened, and the `handlePointerUp` cleanup/reset branch (or an early-exit guard) is
left untouched. When a test only dispatches `pointerdown`+`pointermove`, check whether the missing
coverage is actually the `pointerup` half of that same gesture before writing something new.

## Related

[[xigma-test-act-wrapping]] — completing a gesture in a new test often means adding a
`pointerup`/`pointerdown` `dispatchEvent` call; wrap the whole sequence in `act()` if the handler
dispatches state the component subscribes to, per that skill's rule.
[[xigma-test-conventions]] — the `describe`/`it` naming and step-comment shape any coverage-gap
test should still follow; a coverage-driven test is not an excuse to skip the convention.
