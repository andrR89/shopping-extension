import { loadSettings } from './settings.js';
import { findDomain } from './stores.js';

const playerPage = 'player.html';
let stores;
let commands = Promise.resolve();

function run(task) {
  const next = commands.then(task, task);
  commands = next.catch(() => {});
  return next;
}

async function shoppingDomain(address) {
  stores ??= fetch(chrome.runtime.getURL('data/lojas.json'))
    .then((response) => response.json())
    .then((domains) => new Set(domains))
    .catch((error) => {
      stores = undefined;
      throw error;
    });

  return findDomain(address, await stores);
}

async function hasPlayer() {
  const contexts = await chrome.runtime.getContexts({
    contextTypes: ['OFFSCREEN_DOCUMENT'],
    documentUrls: [chrome.runtime.getURL(playerPage)],
  });
  return contexts.length > 0;
}

async function openPlayer() {
  if (await hasPlayer()) return;
  await chrome.offscreen.createDocument({
    url: playerPage,
    reasons: ['AUDIO_PLAYBACK'],
    justification: 'Tocar as faixas locais em um único player enquanto a aba ativa for uma loja.',
  });
}

function player(action, data = {}) {
  return chrome.runtime.sendMessage({ target: 'player', action, ...data });
}

async function updateBadge(enabled, state) {
  await chrome.action.setBadgeText({ text: enabled && state?.playing ? '♪' : '' });
}

async function refresh({ preview = false, forceTrack = false } = {}) {
  const [settings, [tab]] = await Promise.all([
    loadSettings(),
    chrome.tabs.query({ active: true, lastFocusedWindow: true }),
  ]);
  const domain = await shoppingDomain(tab?.url);
  const autoplay = Boolean(settings.enabled && domain);
  if (autoplay || preview) await openPlayer();

  let state;
  if (await hasPlayer()) {
    const { checkpoint } = await chrome.storage.session.get('checkpoint');
    state = await player(preview ? 'preview' : 'sync', { settings, autoplay, checkpoint, forceTrack });
    if (!autoplay && !state.preview && state.checkpoint) {
      await chrome.storage.session.set({ checkpoint: state.checkpoint });
    }
  }
  await updateBadge(settings.showBadge, state);
  return { settings, domain, state, stores: (await stores)?.size };
}

function refreshInBackground() {
  void run(() => refresh()).catch(() => {});
}

chrome.tabs.onActivated.addListener(refreshInBackground);
chrome.tabs.onUpdated.addListener((_, change, tab) => {
  if (tab.active && (change.url || change.status === 'complete')) refreshInBackground();
});
chrome.tabs.onRemoved.addListener(refreshInBackground);
chrome.windows.onFocusChanged.addListener((id) => {
  if (id !== chrome.windows.WINDOW_ID_NONE) refreshInBackground();
});
chrome.runtime.onStartup.addListener(refreshInBackground);
chrome.runtime.onInstalled.addListener(refreshInBackground);
chrome.storage.onChanged.addListener((_, area) => {
  if (area === 'sync') refreshInBackground();
});

chrome.runtime.onMessage.addListener((request, sender, respond) => {
  if (sender.id !== chrome.runtime.id || request.target !== 'background') return;
  if (request.action === 'playbackChanged' && sender.url === chrome.runtime.getURL(playerPage)) {
    void run(async () => updateBadge((await loadSettings()).showBadge, request.state)).catch(() => {});
    return;
  }
  if (sender.url !== chrome.runtime.getURL('popup.html')) return;
  if (!['status', 'preview', 'select'].includes(request.action)) return;
  if (request.action === 'select' && ![0, 1].includes(request.index)) return;
  run(async () => {
    if (request.action === 'select') {
      const settings = await loadSettings();
      await chrome.storage.sync.set({ musicSettings: { selectedTrack: request.index, randomMode: settings.random } });
    }
    return refresh({ preview: request.action === 'preview', forceTrack: request.action === 'select' });
  })
    .then(respond, () => respond({ error: 'player' }));
  return true;
});
