import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';

import { createPkce } from '../createPkce';

describe('createPkce', () => {
  it('makes the challenge the url-safe base64 SHA-256 of the verifier, as the auth server checks', () => {
    // before
    const { verifier, challenge } = createPkce();

    // result
    expect(challenge).toBe(createHash('sha256').update(verifier).digest('base64url'));
  });

  it('makes a 43-character challenge of url-safe characters only', () => {
    // result
    expect(createPkce().challenge).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it('makes a new verifier every time', () => {
    // result
    expect(createPkce().verifier).not.toBe(createPkce().verifier);
  });
});
