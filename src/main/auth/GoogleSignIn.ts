import { dialog, shell } from 'electron';

import { isSuccess, request } from '../http/request';
import { EXCHANGE_URL, PENDING_LIFETIME_MS } from './constants';
import { createPkce } from './utils/createPkce';
import { withDesktopChallenge } from './utils/withDesktopChallenge';

type TPending = { verifier: string; startedAt: number };

// Google sign-in goes through the system browser, as in Figma desktop: Google refuses OAuth inside an
// embedded web view. The browser comes back with xigma://auth?code=…, traded here for this app's session.
export class GoogleSignIn {
  private pending: TPending | null = null;

  constructor(private readonly onSignedIn: () => void) {}

  start(startUrl: string): void {
    const { verifier, challenge } = createPkce();
    this.pending = { startedAt: Date.now(), verifier };
    shell.openExternal(withDesktopChallenge(startUrl, challenge));
  }

  async finish(code: string): Promise<void> {
    const pending = this.pending;
    this.pending = null;
    const isFresh = pending !== null && Date.now() - pending.startedAt < PENDING_LIFETIME_MS;
    const response = isFresh
      ? await request(EXCHANGE_URL, {
          body: JSON.stringify({ code, verifier: pending.verifier }),
          headers: { 'Content-Type': 'application/json' },
          method: 'POST',
        })
      : null;
    if (response && isSuccess(response)) {
      this.onSignedIn();
      return;
    }
    dialog.showErrorBox('Sign-in didn’t finish', 'Signing in with Google took too long or was started elsewhere. Try again.');
  }
}
