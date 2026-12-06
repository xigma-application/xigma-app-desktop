// Renders build/icon.png (1024 px, the macOS icon grid) from icon.html and build/logo.svg, then build/icon.icns, and the
// menu bar icons (a black silhouette of the mark, which macOS tints as a template image; with a dot for unread).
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
const DOT_MASK =
  '<defs><mask id="dot"><rect width="16" height="16" fill="#fff"/><circle cx="13.2" cy="2.8" r="3.9" fill="#000"/></mask></defs><g mask="url(#dot)">';
const DOT = '</g><circle cx="13.2" cy="2.8" r="2.5" fill="#000"/>';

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

const toSilhouette = (svg, withDot) => {
  const black = svg.replace(/fill="#[0-9A-Fa-f]{3,8}"/g, 'fill="#000"');
  return withDot ? black.replace(/(<svg[^>]*>)/, `$1${DOT_MASK}`).replace('</svg>', `${DOT}</svg>`) : black;
};

const renderTray = async (window, name, withDot) => {
  const svg = toSilhouette(fs.readFileSync(path.join(ROOT, 'build', 'logo.svg'), 'utf8'), withDot);
  const html = `<html><body style="margin:0;background:transparent"><img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" style="width:${TRAY_SIZE * 4}px;height:${TRAY_SIZE * 4}px;display:block"></body></html>`;
  await window.loadURL(`data:text/html;base64,${Buffer.from(html).toString('base64')}`);
  await new Promise((resolve) => setTimeout(resolve, 200));
  const image = await window.webContents.capturePage({ height: TRAY_SIZE * 4, width: TRAY_SIZE * 4, x: 0, y: 0 });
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
  app.quit();
};

app.disableHardwareAcceleration();
app.whenReady().then(render);
