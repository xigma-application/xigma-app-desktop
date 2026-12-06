// Renders build/icon.png (1024 px, the macOS icon grid) from icon.html and build/logo.svg, then build/icon.icns.
// Run: npx electron scripts/icon/render-icon.cjs
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { app, BrowserWindow } = require('electron');

const ROOT = path.resolve(__dirname, '..', '..');
const PNG = path.join(ROOT, 'build', 'icon.png');
const ICONSET = path.join(ROOT, 'build', 'icon.iconset');
const SIZES = [16, 32, 128, 256, 512];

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
  app.quit();
};

app.disableHardwareAcceleration();
app.whenReady().then(render);
