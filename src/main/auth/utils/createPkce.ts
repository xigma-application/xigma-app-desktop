import { createHash, randomBytes } from 'node:crypto';

export type TPkce = { verifier: string; challenge: string };

// The verifier stays in this process; only its SHA-256 goes through the browser, so another app that
// catches the xigma://auth link can't redeem the code.
export const createPkce = (): TPkce => {
  const verifier = randomBytes(32).toString('base64url');
  return { challenge: createHash('sha256').update(verifier).digest('base64url'), verifier };
};
