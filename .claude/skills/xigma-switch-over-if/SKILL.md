---
name: xigma-switch-over-if
description: A function that picks one of several returns (2+ `if` blocks that each `return`, followed by a fallback `return`) must be a `switch` — `switch (value)` on one discriminant, or `switch (true)` when the checks differ (`Array.isArray`, `typeof`, `'key' in`). Load before writing or reviewing any function with sequential returning `if`s, a type/shape dispatch, or a recursive walker over arrays/objects.
---

# xigma: switch over returning if-chains

The user has asked for this repeatedly ("- switch"), so apply it up front — never wait for the
review. The trigger is the **shape**, not the number of conditions on one value:

- **2 or more `if` blocks that each `return`, followed by a fallback `return`** → a `switch`. This
  covers the classic `if (a) return x; if (b) return y; return z;` dispatch, even with only two
  `if`s.
- All checks test **one value** (`paint.type`, `node.type`, `style.type`, an enum) → `switch (value)`,
  one `case` per value, several labels stacked for a shared body (`case 'gradient-linear':` …), and
  the fallback becomes `default`.
- The checks are **different predicates** (`Array.isArray(x)`, `typeof x === 'object'`,
  `'stops' in paint`, `x === null`) → `switch (true)` with each predicate as a `case`; the repo
  already uses this form (`store/history/historyMiddleware.ts`).
- A single positive `if` around the real work plus a trailing fallback `return` stays an `if` —
  that is the positive-guard shape from [[xigma-function-style]], not a dispatch.

Worked examples from this repo (both were sent back with "- switch"):

```ts
// avoid
if (paint.type === 'solid') {
  return syncColorItem(paint, lookup);
}

if ('stops' in paint) {
  /* ... */
}

return paint;

// prefer — utils/variables/sync/syncPaint.ts
switch (paint.type) {
  case 'solid':
    return syncColorItem(paint, lookup);
  case 'gradient-angular':
  case 'gradient-diamond':
  case 'gradient-linear':
  case 'gradient-radial': {
    /* ... */
  }
  default:
    return paint;
}
```

```ts
// prefer — utils/variables/detach/countDetachedBindings.ts (different predicates)
switch (true) {
  case Array.isArray(changes):
    return /* ... */;
  case typeof changes === 'object' && changes !== null:
    return /* ... */;
  default:
    return 0;
}
```

Every `case` label counts as its own branch for v8 coverage, so stacked labels need a test that
reaches each one (see `syncPaint.spec.ts`, which runs every gradient type).

## Older guidance: 3+ branches on the same value

The original rule below still holds; the section above widens it.

If a function branches on more than 2 `if` conditions testing the same value (typically
`node.type`, a `NodeType`/enum discriminant, or similar), rewrite it as a `switch` on that value
instead of a chain of separate `if` blocks.

Avoid:

```ts
const hit = [...nodes].reverse().find((node) => {
  if (node.type === NodeType.ellipse) {
    return isPointInEllipse(point, node);
  }

  if (node.type === NodeType.polygon) {
    return isPointInPolygon(point, node);
  }

  if (node.type === NodeType.line) {
    return isPointNearLine(point, node, lineTolerance);
  }

  return isPointInRect(point, node);
});
```

Prefer:

```ts
const hit = [...nodes].reverse().find((node) => {
  switch (node.type) {
    case NodeType.ellipse:
      return isPointInEllipse(point, node);
    case NodeType.polygon:
      return isPointInPolygon(point, node);
    case NodeType.line:
      return isPointNearLine(point, node, lineTolerance);
    default:
      return isPointInRect(point, node);
  }
});
```

The `switch` makes the fact that every branch discriminates on the same single value visible at a
glance, and lets TypeScript narrow the type per `case` the same way it would per `if`. The trailing
unconditional branch (e.g. treating every other `NodeType` as a rect) becomes the `default` case.

Keep `case` blocks flush against each other — no blank line between one `case` and the next. A
`switch`'s cases are read as one contiguous list of branches on the same value; blank lines between
them re-introduce the visual separation a `switch` was meant to remove (that separation belongs to
the `if`-chain form this rule replaces).

See `components/Design/Canvas/utils/getNodeAtPoint.ts` for this rule applied.

## Related

[[xigma-function-style]] — once a function's branching gets heavy enough that even a `switch`
case body carries multiple concerns, that skill's "ifologia" rule covers splitting each branch out
into its own named function. For many branches that do *not* share one discriminant value (e.g. an
ordered chain of independent hit-tests, or a fan-out over several independent refs), see that
skill's resolver-chain and self-guarding-fan-out sections instead — a `switch` doesn't apply there.
