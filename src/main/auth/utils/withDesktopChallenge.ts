// The same Google start url, telling the auth server to hand the sign-in back to this app.
export const withDesktopChallenge = (url: string, challenge: string): string => {
  const start = new URL(url);
  start.searchParams.set('desktop', challenge);
  return start.toString();
};
