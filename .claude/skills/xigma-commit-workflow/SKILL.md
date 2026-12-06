---
name: xigma-commit-workflow
description: Finished work in this repo is committed and pushed without asking, in English, with the "XG-DESKTOP: " prefix. Load before committing.
---

# xigma: commit and push

Commit and push each finished change right away, without asking for approval.

- **Prefix**: `XG-DESKTOP: `. Other repositories have their own: `XG-TOOLS: `, `XG-SHARED: `, `XG-LAUNCH: `, `XG-SERVER: `, `XG-API: `.
- **English**, also when the conversation is in Polish.
- One line that says what changed for the user of the app, then the session's `Co-Authored-By` line.
- Only your own files, through a temporary index: [[xigma-shared-repo]].
- Never `--force`. If the push is rejected because the remote moved, stop and look.
- Nothing half-done, and nothing that looks like a secret (`.env`, credentials).
