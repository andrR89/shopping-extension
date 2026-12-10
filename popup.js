import { tracks } from './settings.js';
import { findDomain } from './stores.js';

const $ = (selector) => document.querySelector(selector);
let snapshot;
let pending = Promise.resolve();
let domains;

function feedback(message) { $('#feedback').textContent = message; }

function render(result) {
  if (!result || result.error) throw new Error('player');
  snapshot = result;
  const { settings, domain, state } = result;
  $('#enabled').checked = settings.enabled;
  $('#random').checked = settings.random;
  $('#badge').checked = settings.showBadge;
  if (document.activeElement !== $('#volume')) $('#volume').value = settings.volume;
  $('#volumeValue').value = `${$('#volume').value}%`;
  $('#currentTrack').textContent = tracks[state?.index ?? settings.track].name;
  $('#playback').textContent = state?.error ? 'Não foi possível tocar' : state?.preview ? 'Ouvindo uma amostra' : state?.playing ? 'Sua trilha está tocando' : !settings.enabled ? 'Música automática desligada' : 'À espera de uma loja';
  $('#site').textContent = domain ? `Loja reconhecida · ${domain}` : 'Abra uma loja da lista para começar.';
  document.body.classList.toggle('playing', Boolean(state?.playing));
  document.querySelectorAll('[data-track]').forEach((button) => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.track) === (state?.index ?? settings.track)));
  });
  $('#preview').textContent = state?.preview ? 'Parar amostra' : 'Ouvir amostra de 8 segundos';
  $('#preview').disabled = Boolean(state?.playing && !state.preview);
  $('#storeCount').textContent = `${(result.stores || 0).toLocaleString('pt-BR')} domínios`;
  if (state?.error) feedback('Falha ao reproduzir. Tente ouvir uma amostra novamente.');
}

async function status(action = 'status', extra = {}) {
  render(await chrome.runtime.sendMessage({ target: 'background', action, ...extra }));
}

function perform(task) {
  pending = pending.then(async () => { feedback(''); await task(); })
    .catch(() => feedback('Não foi possível atualizar o player. Feche e abra este painel para tentar novamente.'));
  return pending;
}

async function save(values) {
  await chrome.storage.sync.set(values);
  await status();
}

$('#enabled').addEventListener('change', (event) => {
  const musicEnabled = event.target.checked;
  perform(() => save({ musicEnabled }));
});
$('#badge').addEventListener('change', (event) => {
  const showPlayNotifications = event.target.checked;
  perform(() => save({ showPlayNotifications }));
});
$('#random').addEventListener('change', (event) => {
  const randomMode = event.target.checked;
  perform(() => save({ musicSettings: { selectedTrack: snapshot.settings.track, randomMode } }));
});
$('#volume').addEventListener('input', () => { $('#volumeValue').value = `${$('#volume').value}%`; });
$('#volume').addEventListener('change', (event) => {
  const volume = Number(event.target.value);
  perform(() => save({ volume }));
});
document.querySelectorAll('[data-track]').forEach((button) => {
  button.addEventListener('click', () => perform(() => status('select', { index: Number(button.dataset.track) })));
});
$('#preview').addEventListener('click', () => perform(() => status('preview')));
chrome.runtime.onMessage.addListener((request, sender) => {
  if (sender.id === chrome.runtime.id && request.target === 'background' && request.action === 'playbackChanged') perform(() => status());
});
chrome.storage.onChanged.addListener((_, area) => { if (area === 'sync') perform(() => status()); });

$('#storeSearch').addEventListener('input', async () => {
  const query = $('#storeSearch').value.trim();
  if (!query) { $('#searchResult').textContent = 'Busque pelo domínio da loja.'; return; }
  try {
    domains ??= fetch('data/lojas.json').then((response) => response.json()).then((list) => new Set(list));
    const known = await domains;
    if ($('#storeSearch').value.trim() !== query) return;
    const domain = findDomain(query.includes('://') ? query : `https://${query}`, known);
    $('#searchResult').textContent = domain ? `✓ ${domain} está na lista, incluindo seus subdomínios.` : 'Esse endereço não foi encontrado na lista.';
  } catch { $('#searchResult').textContent = 'Não foi possível consultar a lista.'; }
});

perform(async () => {
  await status();
  document.querySelectorAll('input, button[data-track]').forEach((control) => { control.disabled = false; });
});
