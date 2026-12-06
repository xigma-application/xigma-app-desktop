---
name: xigma-live-check
description: How to check a change live in the browser — one tab in the CDP Chromium, the whole check in one script, and the pitfalls that look like app bugs. Load before opening a browser or writing a live-check script.
---

# xigma: live checks

## Browser

- Only the CDP test Chromium, never the user's own browser.
- **One tab.** Reuse the open one. No new tabs, windows or contexts, and no retry loop that opens them.
- Close Chromium right after the check; it stays closed while coding.

## Script

- Do the whole check in one script. The page can reload between two scripts (other agents edit the same code) and the
  selection is lost; the next drag then moves something else.
- Select the layer through its row in Layers before dragging on the canvas.
- Don't send arrow keys or Enter to the canvas: they edit the document.
- Look at the screenshots. A script that ends without an error has proved nothing.

## Not an app bug

- **The first screenshot after connecting has dark canvas content.** Capturing switches the pixel ratio and the tiles
  redraw a moment later. Take a throwaway shot first.
