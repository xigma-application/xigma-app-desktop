---
name: xigma-blocks-to-utils
description: Any inline block of logic longer than 2 lines in a xigma hook or component (a handler body, an if-chain, a switch, a computed condition) must move to its own util file under the nearest utils/ folder. Load before writing or editing a hook's returned handlers, a component body, or any arrow function with a multi-line body.
---

# xigma: Blocks Longer Than 2 Lines Go to utils

Hooks and components stay thin: they read state and wire handlers. Logic lives in `utils/`.

## Rule

If a block of code is **more than 2 lines** (a handler body, an `if`/`switch`, a multi-line
condition or expression), move it to its own file in the nearest `utils/` folder, one function per
file, with its own spec under `utils/test/`. The hook or component calls the util in one line.

Avoid:

```ts
return {
  onPick: (componentId) => {
    const payload = slot ? buildSlotInstanceNodes(pages, componentId, slot) : null;

    if (payload) {
      dispatch(addSlotInstances(payload));
    }
  },
};
```

Prefer:

```ts
// utils/addPickedSlotInstance.ts
export const addPickedSlotInstance = (dispatch: AppDispatch, pages: TDesignPage[], componentId: string, slot?: TFrameNode): void => {
  const payload = slot ? buildSlotInstanceNodes(pages, componentId, slot) : null;

  if (payload) {
    dispatch(addSlotInstances(payload));
  }
};

// hook
return { onPick: (componentId) => addPickedSlotInstance(dispatch, pages, componentId, slot) };
```

Also applies to multi-line conditions (`const isOwnPicker = a && (b ? c : d && e)` spread over
lines → `utils/isOwnSlotAddPicker.ts`, a type guard when it narrows) and to key/blur handler bodies
(`switch (event.key)` → `utils/handle<Thing>KeyDown.ts`).

## Why

The user asked for this repeatedly, one snippet at a time ("- utils" on a selected block). Do it up
front instead of waiting to be told: write the util first, never leave a >2-line block inline.

## Related

[[xigma-event-handlers-in-hooks]] — every `on*` handler is its own hook; this skill is the next
step: the hook's body logic itself goes to utils. [[xigma-function-style]] — one function per file.
