const pendingReloads = new Map();
const failedTabs = new Set();

let on = false;

const DEFAULT_DELAY = 5000;
const MIN_DELAY = 1000;
const MAX_DELAY = 5000;

let delay = DEFAULT_DELAY;

function parseDelay(value) {
  const isString = typeof value === "string" && value.trim() !== "";
  if (typeof value !== "number" && !isString) return DEFAULT_DELAY;

  const num = Number(value);
  if (!Number.isFinite(num) || num < MIN_DELAY || num > MAX_DELAY)
    return DEFAULT_DELAY;

  return num;
}

// every listener awaits this once, then runs without further awaits
const ready = browser.storage.local
  .get({ on: false, delay: 5000 })
  .then((s) => {
    on = s.on === true;
    delay = parseDelay(s.delay);
  });

function cancelReload(tabId) {
  clearTimeout(pendingReloads.get(tabId));
  pendingReloads.delete(tabId);
}

function scheduleReload(tabId) {
  cancelReload(tabId);
  if (!on) return;

  pendingReloads.set(
    tabId,
    setTimeout(() => {
      pendingReloads.delete(tabId);
      browser.tabs.reload(tabId).catch(() => {});
    }, delay),
  );
}

function removeFailedTab(tabId) {
  failedTabs.delete(tabId);
  cancelReload(tabId);
}

browser.storage.local.onChanged.addListener(async (changes) => {
  await ready;
  if (!("on" in changes) && !("delay" in changes)) return;

  if ("on" in changes) on = changes.on.newValue === true;
  if ("delay" in changes) delay = parseDelay(changes.delay.newValue) ?? 5000;

  failedTabs.forEach(scheduleReload); // only cancels if off
});

browser.webNavigation.onErrorOccurred.addListener(async (details) => {
  await ready;
  if (details.frameId !== 0) return;
  if (details.error === "Error code 2152398850") return; // load aborted

  failedTabs.add(details.tabId);
  scheduleReload(details.tabId);
});

// a new navigation makes any earlier failure stale (fixes #4)
browser.webNavigation.onBeforeNavigate.addListener(async (details) => {
  await ready;
  if (details.frameId === 0) removeFailedTab(details.tabId);
});

browser.webNavigation.onCompleted.addListener(async (details) => {
  await ready;
  if (details.frameId === 0) removeFailedTab(details.tabId);
});

browser.tabs.onRemoved.addListener(async (tabId) => {
  await ready;
  removeFailedTab(tabId);
});
