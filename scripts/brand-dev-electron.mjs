// npm start runs node_modules' Electron.app, which macOS shows as "Electron" with Electron's icon: in the Dock, the menu
// bar and the browser's "Open Electron?" after Google sign-in. This names it Xigma and gives it the app icon.
// Runs on postinstall; macOS only.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const ELECTRON = path.join(ROOT, 'node_modules/electron');
const STOCK_APP = path.join(ELECTRON, 'dist/Electron.app');
const ELECTRON_APP = path.join(ELECTRON, 'dist/Xigma.app');
const PLIST = path.join(ELECTRON_APP, 'Contents/Info.plist');
const ICON = path.join(ROOT, 'build/icon.icns');
const NAME = 'Xigma';
const LSREGISTER = '/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister';

const setPlistString = (key, value) => {
  try {
    execFileSync('/usr/libexec/PlistBuddy', ['-c', `Set :${key} ${value}`, PLIST], { stdio: 'ignore' });
  } catch {
    execFileSync('/usr/libexec/PlistBuddy', ['-c', `Add :${key} string ${value}`, PLIST], { stdio: 'ignore' });
  }
};

// macOS names an app after its folder, so the bundle itself becomes Xigma.app; the electron package finds its binary
// through path.txt.
const renameBundle = () => {
  if (existsSync(STOCK_APP)) {
    renameSync(STOCK_APP, ELECTRON_APP);
  }
  writeFileSync(path.join(ELECTRON, 'path.txt'), 'Xigma.app/Contents/MacOS/Electron');
};

if (process.platform === 'darwin' && (existsSync(STOCK_APP) || existsSync(ELECTRON_APP))) {
  renameBundle();
  setPlistString('CFBundleName', NAME);
  setPlistString('CFBundleDisplayName', NAME);
  copyFileSync(ICON, path.join(ELECTRON_APP, 'Contents/Resources/electron.icns'));
  // The edited bundle no longer matches Electron's signature; Apple silicon wants a valid one, an ad-hoc one will do.
  execFileSync('codesign', ['--force', '--deep', '--sign', '-', ELECTRON_APP], { stdio: 'ignore' });
  execFileSync(LSREGISTER, ['-f', ELECTRON_APP], { stdio: 'ignore' });
  console.log(`Dev Electron is now shown as ${NAME}.`);
}
