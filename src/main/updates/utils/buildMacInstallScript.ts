const quote = (value: string): string => `'${value.replaceAll("'", `'\\''`)}'`;

export const buildMacInstallScript = (pid: number, stagedApp: string, installedApp: string): string =>
  [
    `while kill -0 ${pid} 2>/dev/null; do sleep 0.2; done`,
    `rm -rf ${quote(installedApp)}`,
    `ditto ${quote(stagedApp)} ${quote(installedApp)}`,
    `xattr -cr ${quote(installedApp)}`,
    `open ${quote(installedApp)}`,
  ].join(' && ');
