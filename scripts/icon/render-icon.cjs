// Renders build/icon.png (1024 px, the macOS icon grid) from icon.html and build/logo.svg, then build/icon.icns, and the
// menu bar icons (the mark in outline, which macOS tints as a template image; with a dot for unread) and the Chrome
// extension's icons (the full colour mark, no background).
// Run: npx electron scripts/icon/render-icon.cjs
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { app, BrowserWindow } = require('electron');

const ROOT = path.resolve(__dirname, '..', '..');
const PNG = path.join(ROOT, 'build', 'icon.png');
const ICONSET = path.join(ROOT, 'build', 'icon.iconset');
const SIZES = [16, 32, 128, 256, 512];
const TRAY_DIR = path.join(ROOT, 'src', 'main', 'notifications', 'assets');
const TRAY_SIZE = 18;
// The menu bar glyph is the mark drawn as outlines, Figma-style: the five base shapes (the overlaps are left out),
// stroked thin with room around them so it sits at the weight of the other menu bar icons.
const MAIN_FILLS = ['#0297FD', '#6A2CF7', '#FE8F02', '#F01A25', '#00BA68'];
const STROKE = 1.1;
const PAD = 1.8;
const EXTENSION_DIR = path.join(ROOT, 'extension', 'icons');
const EXTENSION_SIZES = [16, 32, 48, 128];
const DOT = { cx: 15.4, cy: 0.6, r: 2.6, ring: 1.4 };

const toGlyph = (svg, withDot) => {
  const shapes = [...svg.matchAll(/<path d="([^"]+)" fill="(#[0-9A-Fa-f]+)"/g)].filter(([, , fill]) =>
    MAIN_FILLS.includes(fill.toUpperCase()),
  );
  const outlines = shapes
    .map(([, d]) => `<path d="${d}" fill="none" stroke="#000" stroke-width="${STROKE}" stroke-linejoin="round"/>`)
    .join('');
  const box = `${-PAD} ${-PAD} ${16 + 2 * PAD} ${16 + 2 * PAD}`;
  const hole = `<circle cx="${DOT.cx}" cy="${DOT.cy}" r="${DOT.r + DOT.ring}" fill="#000"/>`;
  const body = withDot
    ? `<defs><mask id="dot"><rect x="-4" y="-4" width="24" height="24" fill="#fff"/>${hole}</mask></defs><g mask="url(#dot)">${outlines}</g><circle cx="${DOT.cx}" cy="${DOT.cy}" r="${DOT.r}" fill="#000"/>`
    : outlines;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${body}</svg>`;
};

const writeIconset = (image) => {
  fs.rmSync(ICONSET, { force: true, recursive: true });
  fs.mkdirSync(ICONSET);
  SIZES.forEach((size) => {
    fs.writeFileSync(path.join(ICONSET, `icon_${size}x${size}.png`), image.resize({ height: size, quality: 'best', width: size }).toPNG());
    fs.writeFileSync(
      path.join(ICONSET, `icon_${size}x${size}@2x.png`),
      image.resize({ height: size * 2, quality: 'best', width: size * 2 }).toPNG(),
    );
  });
  execFileSync('iconutil', ['-c', 'icns', ICONSET, '-o', path.join(ROOT, 'build', 'icon.icns')]);
  fs.rmSync(ICONSET, { force: true, recursive: true });
};

const captureSvg = async (window, svg, size) => {
  const html = `<html><body style="margin:0;background:transparent"><img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" style="width:${size}px;height:${size}px;display:block"></body></html>`;
  await window.loadURL(`data:text/html;base64,${Buffer.from(html).toString('base64')}`);
  await new Promise((resolve) => setTimeout(resolve, 200));
  return window.webContents.capturePage({ height: size, width: size, x: 0, y: 0 });
};

const renderExtensionIcons = async (window) => {
  const image = await captureSvg(window, fs.readFileSync(path.join(ROOT, 'build', 'logo.svg'), 'utf8'), 512);
  fs.mkdirSync(EXTENSION_DIR, { recursive: true });
  EXTENSION_SIZES.forEach((size) => {
    fs.writeFileSync(path.join(EXTENSION_DIR, `icon${size}.png`), image.resize({ height: size, quality: 'best', width: size }).toPNG());
  });
};

const renderTray = async (window, name, withDot) => {
  const svg = toGlyph(fs.readFileSync(path.join(ROOT, 'build', 'logo.svg'), 'utf8'), withDot);
  const image = await captureSvg(window, svg, TRAY_SIZE * 4);
  fs.writeFileSync(path.join(TRAY_DIR, `${name}.png`), image.resize({ height: TRAY_SIZE, quality: 'best', width: TRAY_SIZE }).toPNG());
  fs.writeFileSync(
    path.join(TRAY_DIR, `${name}@2x.png`),
    image.resize({ height: TRAY_SIZE * 2, quality: 'best', width: TRAY_SIZE * 2 }).toPNG(),
  );
};

const render = async () => {
  const window = new BrowserWindow({
    height: 1024,
    show: false,
    transparent: true,
    useContentSize: true,
    webPreferences: { offscreen: true, zoomFactor: 1 },
    width: 1024,
  });
  await window.loadFile(path.join(__dirname, 'icon.html'));
  await new Promise((resolve) => setTimeout(resolve, 300));
  const captured = await window.webContents.capturePage({ height: 1024, width: 1024, x: 0, y: 0 });
  const image = captured.resize({ height: 1024, quality: 'best', width: 1024 });
  fs.writeFileSync(PNG, image.toPNG());
  if (process.platform === 'darwin') {
    writeIconset(image);
  }
  fs.mkdirSync(TRAY_DIR, { recursive: true });
  await renderTray(window, 'trayTemplate', false);
  await renderTray(window, 'trayUnreadTemplate', true);
  await renderExtensionIcons(window);
  app.quit();
};

app.disableHardwareAcceleration();
app.whenReady().then(render);
