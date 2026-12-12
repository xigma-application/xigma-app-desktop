// The Open in Xigma button: lit on the apps' pages (http://localhost:<port>), it reopens the page in the desktop app
// through its xigma://<app>/<path> link, as Figma's button in Chrome does.

// Same ports as APP_PORTS in src/shared/constants.ts (and DEV_PORTS in @xigma/utils).
const APP_PORTS = {
  buzz: 7716,
  design: 7710,
  files: 7705,
  jam: 7711,
  make: 7713,
  site: 7718,
  slides: 7714,
  spec: 7712,
  weave: 7719,
};

const getAppOfUrl = (url) => {
  if (!url || !URL.canParse(url)) {
    return null;
  }
  const { hostname, port } = new URL(url);
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';
  return isLocal ? (Object.keys(APP_PORTS).find((app) => String(APP_PORTS[app]) === port) ?? null) : null;
};

const toDesktopLink = (url) => {
  const app = getAppOfUrl(url);
  const { pathname, search, hash } = app ? new URL(url) : {};
  return app ? `xigma://${app}${pathname}${search}${hash}` : null;
};

const showOnAppPages = () => {
  chrome.action.disable();
  chrome.declarativeContent.onPageChanged.removeRules(undefined, () => {
    chrome.declarativeContent.onPageChanged.addRules([
      {
        actions: [new chrome.declarativeContent.ShowAction()],
        conditions: [
          new chrome.declarativeContent.PageStateMatcher({ pageUrl: { hostEquals: 'localhost', ports: Object.values(APP_PORTS) } }),
          new chrome.declarativeContent.PageStateMatcher({ pageUrl: { hostEquals: '127.0.0.1', ports: Object.values(APP_PORTS) } }),
        ],
      },
    ]);
  });
};

const openInDesktopApp = (tab) => {
  const link = toDesktopLink(tab.url);
  if (link) {
    void chrome.tabs.update(tab.id, { url: link });
  }
};

chrome.runtime.onInstalled.addListener(showOnAppPages);
chrome.action.onClicked.addListener(openInDesktopApp);
