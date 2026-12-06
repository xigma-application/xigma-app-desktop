---
name: xigma-fast-checks
description: Which checks to run after a change, and which never to run — only the specs and lint of the changed files. Load before running vitest, oxlint, tsc or a formatter.
---

# xigma: run few checks

Run once, when the change is finished:

- the specs of the files changed, by path: `npx vitest run <spec> <spec>` from the repository root, on Node 24;
- their coverage, see [[xigma-unit-coverage]];
- lint of the changed files only: `npx oxlint packages/...` from `libs/canvas` or `libs/canvas-components`. Never with an
  empty list, which lints everything.

Never run `tsc`, a formatter, a whole folder or a whole suite.

Snapshots: the path goes before the flag, `npx vitest run <spec> --update=all`. With `-u <spec>` the whole suite runs.

**A spec fails?** Run it on the file as it was before the change. Failing there too means it is not yours: say so, with
the test's name.
