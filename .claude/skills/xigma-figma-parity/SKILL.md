---
name: xigma-figma-parity
description: How to build and check a feature 1:1 against Figma — measure first, compare whole screens, cover hover, drag, drop and undo. Load before building or fixing anything that exists in Figma, and before calling it done.
---

# xigma: 1:1 with Figma

## Order of work

1. **Measure in Figma first**: sizes, colours, gaps, defaults, texts. Never build from memory.
2. Build it.
3. **Compare whole screens** of Figma and ours, both at 1352×760, and fix every difference.

## What to compare

Not only the resting state: hover, tooltips, selected, disabled, while dragging, after the drop, what stays selected,
what undo takes back (one action is one step), and effects outside the element itself (outlines, guides, panels).
Click every control and check what it does. No dead placeholders.

## Limits

- Never copy Beta chips or beta-terms notices.
- In Figma, work only in your own draft. Never open or change the user's files or team library.
- Never publish, upgrade or start anything paid in Figma.
- Keep a Figma modal open while it is being measured.
