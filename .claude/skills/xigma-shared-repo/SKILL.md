---
name: xigma-shared-repo
description: Working in this repository while other agents edit it too — committing only your own paths through a temporary git index, Rust edits in a worktree, ticking the roadmap. Load before any git command that stages or commits, and before editing the Rust servers.
---

# xigma: several agents, one working tree

Other agents change and stage files in the same tree. Files you didn't change are not yours: don't commit, revert,
format or delete them.

## Commit only your own paths

Never `git add`, `git rm` or `git stash` in the shared index. Build the commit in a temporary one, with your paths in a
list file:

```bash
git fetch -q origin main                # stop if HEAD is behind origin/main
INDEX=$(mktemp)
GIT_INDEX_FILE="$INDEX" git read-tree HEAD
GIT_INDEX_FILE="$INDEX" git add --pathspec-from-file=<list>
TREE=$(GIT_INDEX_FILE="$INDEX" git write-tree)
OLD=$(git rev-parse HEAD)
git diff --stat "$OLD" "$TREE"          # only your files?
NEW=$(git commit-tree "$TREE" -p "$OLD" -F <message>)
git update-ref refs/heads/main "$NEW" "$OLD"
git reset -q --pathspec-from-file=<list>
git push -q origin main
```

- A file that also holds someone else's changes (often the translation JSONs): commit only your own lines.
- `.git/index.lock` exists: wait, never delete it.

The message and when to commit: [[xigma-commit-workflow]].

## Rust servers

Edit `xigma-server-*` in a separate git worktree. A half-done change in the main checkout takes the shared API down at
its next restart.

## Roadmap

After each feature, tick or add its bullet in `xigma-launch`, `roadmaps/xigma-app-desktop/ROADMAP.md`. Name what is
missing when it is only partly done.
