import { tracks } from './settings.js';

const audio = document.querySelector('audio');
const previewDuration = 8000;
let index;
let preferred;
let autoplay = false;
let error = false;
let previewTimer;
let savedPosition;
let enabled;

function state() {
  return {
    playing: !audio.paused,
    preview: Boolean(previewTimer),
    index,
    error,
    checkpoint: !previewTimer && index !== undefined ? {
      index, time: audio.currentTime, preferred, updatedAt: Date.now(),
    } : null,
  };
}

function notify() {
  void chrome.runtime.sendMessage({ target: 'background', action: 'playbackChanged', state: state() })
    .catch(() => {});
}

function select(track, time = 0) {
  index = track;
  audio.src = chrome.runtime.getURL(tracks[track].path);
  if (time > 0) audio.currentTime = time;
  error = false;
}

async function play() {
  try {
    await audio.play();
    error = false;
  } catch {
    error = true;
  }
}

async function finishPreview() {
  clearTimeout(previewTimer);
  previewTimer = undefined;
  audio.pause();
  if (savedPosition && savedPosition.preferred === preferred) {
    select(savedPosition.index, savedPosition.time);
  } else {
    select(preferred);
  }
  savedPosition = undefined;
  if (autoplay) await play();
  notify();
}

async function apply(request) {
  const { settings, checkpoint } = request;
  autoplay = request.autoplay;
  if (enabled && !settings.enabled && previewTimer) await finishPreview();
  enabled = settings.enabled;
  audio.volume = settings.volume / 100;
  if (index === undefined) {
    const resume = checkpoint?.preferred === settings.track &&
      tracks[checkpoint.index] && Date.now() - checkpoint.updatedAt < 30 * 60 * 1000;
    const first = settings.random ? Math.floor(Math.random() * tracks.length) : settings.track;
    select(resume ? checkpoint.index : first, resume ? checkpoint.time : 0);
  } else if (request.forceTrack || (preferred !== settings.track && !previewTimer)) {
    select(settings.track);
    if (previewTimer) { savedPosition = undefined; await play(); }
  }
  preferred = settings.track;

  if (request.action === 'preview') {
    if (previewTimer) await finishPreview();
    else if (audio.paused) {
      savedPosition = state().checkpoint;
      select(settings.track);
      previewTimer = setTimeout(() => void finishPreview(), previewDuration);
      await play();
    }
  } else if (!previewTimer) {
    if (!autoplay) audio.pause();
    else if (audio.paused) await play();
  }
  return state();
}

audio.addEventListener('ended', async () => {
  if (previewTimer) {
    await finishPreview();
  } else if (autoplay) {
    select((index + 1) % tracks.length);
    await play();
    notify();
  }
});

audio.addEventListener('error', () => { error = true; notify(); });

chrome.runtime.onMessage.addListener((request, sender, respond) => {
  if (sender.id !== chrome.runtime.id || request.target !== 'player') return;
  if (request.action !== 'sync' && request.action !== 'preview') return;
  apply(request).then(respond, () => respond({ ...state(), error: true }));
  return true;
});
