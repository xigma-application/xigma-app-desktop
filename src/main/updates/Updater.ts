import { execFile, spawn } from 'node:child_process';
import { createWriteStream } from 'node:fs';
import { access, constants as fsConstants, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { app, type BaseWindow, dialog, net, shell } from 'electron';

import { CHECK_EVERY_MS, FIRST_CHECK_DELAY_MS, LATEST_RELEASE_URL, UPDATES_FOLDER } from './constants';
import { type TRelease, type TUpdate } from './types';
import { buildMacInstallScript } from './utils/buildMacInstallScript';
import { getInstalledAppPath } from './utils/getInstalledAppPath';
import { pickUpdate } from './utils/pickUpdate';

const run = promisify(execFile);

type TReadyUpdate = { update: TUpdate; installer: string; stagedApp: string | null };

const isWritable = (target: string): Promise<boolean> =>
  access(target, fsConstants.W_OK).then(
    () => true,
    () => false,
  );

const fetchLatestRelease = async (): Promise<TRelease> => {
  const response = await net.fetch(LATEST_RELEASE_URL, { headers: { Accept: 'application/vnd.github+json' } });
  if (!response.ok) {
    throw new Error(`GitHub answered ${response.status}`);
  }
  return (await response.json()) as TRelease;
};

const stageMacApp = async (folder: string, dmg: string): Promise<string> => {
  const mountPoint = path.join(folder, 'mount');
  const stagedApp = path.join(folder, 'Xigma.app');
  await rm(stagedApp, { force: true, recursive: true });
  await run('hdiutil', ['attach', '-nobrowse', '-readonly', '-mountpoint', mountPoint, dmg]);
  try {
    await run('ditto', [path.join(mountPoint, 'Xigma.app'), stagedApp]);
  } finally {
    await run('hdiutil', ['detach', mountPoint, '-force']);
  }
  return stagedApp;
};

export class Updater {
  private ready: TReadyUpdate | null = null;
  private downloading: string | null = null;
  private dismissed: string | null = null;

  constructor(private readonly getWindow: () => BaseWindow | undefined) {}

  start(): void {
    if (app.isPackaged) {
      setTimeout(() => void this.check(false), FIRST_CHECK_DELAY_MS);
      setInterval(() => void this.check(false), CHECK_EVERY_MS);
    }
  }

  async check(isManual: boolean): Promise<void> {
    try {
      await this.checkLatest(isManual);
    } catch (error) {
      this.getWindow()?.setProgressBar(-1);
      this.downloading = null;
      if (isManual) {
        void dialog.showMessageBox({ detail: error instanceof Error ? error.message : String(error), message: 'Xigma could not update', type: 'error' });
      }
    }
  }

  private async checkLatest(isManual: boolean): Promise<void> {
    const update = pickUpdate(await fetchLatestRelease(), app.getVersion(), process.platform, process.arch);
    if (update === null) {
      if (isManual) {
        void dialog.showMessageBox({ message: `Xigma ${app.getVersion()} is the latest version`, type: 'info' });
      }
      return;
    }
    if (this.ready?.update.version === update.version) {
      if (isManual || this.dismissed !== update.version) {
        await this.promptRestart(this.ready);
      }
      return;
    }
    if (this.downloading === update.version) {
      if (isManual) {
        void dialog.showMessageBox({ detail: 'You will be asked to restart once it is ready.', message: `Xigma ${update.version} is downloading`, type: 'info' });
      }
      return;
    }
    if (isManual) {
      void dialog.showMessageBox({ detail: 'You will be asked to restart once it is ready.', message: `Downloading Xigma ${update.version}`, type: 'info' });
    }
    this.downloading = update.version;
    this.ready = await this.download(update);
    this.downloading = null;
    await this.promptRestart(this.ready);
  }

  private async download(update: TUpdate): Promise<TReadyUpdate> {
    const folder = path.join(app.getPath('temp'), UPDATES_FOLDER, update.version);
    const installer = path.join(folder, update.name);
    await mkdir(folder, { recursive: true });
    await this.saveFile(update.url, installer);
    const stagedApp = process.platform === 'darwin' ? await stageMacApp(folder, installer) : null;
    return { installer, stagedApp, update };
  }

  private async saveFile(url: string, target: string): Promise<void> {
    const response = await net.fetch(url);
    if (!response.ok || !response.body) {
      throw new Error(`Download failed with ${response.status}`);
    }
    const total = Number(response.headers.get('content-length')) || 0;
    const file = createWriteStream(target);
    const reader = response.body.getReader();
    let received = 0;
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      received += chunk.value.byteLength;
      file.write(chunk.value);
      this.getWindow()?.setProgressBar(total > 0 ? received / total : 2);
    }
    await new Promise<void>((resolve, reject) => file.end((error?: Error | null) => (error ? reject(error) : resolve())));
    this.getWindow()?.setProgressBar(-1);
  }

  private async promptRestart(ready: TReadyUpdate): Promise<void> {
    const { response } = await dialog.showMessageBox({
      buttons: ['Restart Now', 'Later'],
      cancelId: 1,
      defaultId: 0,
      detail: 'Restart Xigma to finish updating. Your open tabs come back after the restart.',
      message: `Xigma ${ready.update.version} is ready to install`,
      type: 'info',
    });
    if (response === 0) {
      await this.install(ready);
      return;
    }
    this.dismissed = ready.update.version;
  }

  private async install({ installer, stagedApp }: TReadyUpdate): Promise<void> {
    if (process.platform === 'win32') {
      spawn(installer, ['/S', '--updated', '--force-run'], { detached: true, stdio: 'ignore' }).unref();
      app.quit();
      return;
    }
    const installedApp = getInstalledAppPath(process.execPath);
    if (stagedApp && installedApp && (await isWritable(path.dirname(installedApp)))) {
      spawn('/bin/sh', ['-c', buildMacInstallScript(process.pid, stagedApp, installedApp)], { detached: true, stdio: 'ignore' }).unref();
      app.quit();
      return;
    }
    await shell.openPath(installer);
  }
}
