export const tracks = [
  { name: 'Shopping Music 1', path: 'audio/shop-1.mp3' },
  { name: 'Shopping Music 2', path: 'audio/shop-2.mp3' },
];

export async function loadSettings() {
  const { musicEnabled, volume, showPlayNotifications, musicSettings } = await chrome.storage.sync.get([
    'musicEnabled', 'volume', 'showPlayNotifications', 'musicSettings',
  ]);
  return {
    enabled: musicEnabled !== false,
    volume: Number.isFinite(volume) ? Math.min(100, Math.max(0, volume)) : 30,
    showBadge: showPlayNotifications !== false,
    track: musicSettings?.selectedTrack === 1 ? 1 : 0,
    random: musicSettings?.randomMode === true,
  };
}
