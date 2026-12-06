export type TUpdateCheck = { status: 'available'; version: string } | { status: 'upToDate'; version: string } | { status: 'failed' };

type TUpdateMessage = { title: string; detail: string };

// What "Check for Updates…" tells the person, as Figma's dialog does.
export const describeUpdateCheck = (check: TUpdateCheck): TUpdateMessage => {
  switch (check.status) {
    case 'available':
      return { detail: `Xigma ${check.version} is downloading and will be installed when you quit.`, title: 'An update is on its way' };
    case 'upToDate':
      return { detail: `Xigma ${check.version} is the newest version.`, title: 'You’re up to date' };
    default:
      return { detail: 'Check your connection and try again later.', title: 'Couldn’t check for updates' };
  }
};
