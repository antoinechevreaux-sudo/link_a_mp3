'use strict';
// Ember para Windows — interfaz (biblioteca, reproductor, descargador)
const E = window.ember;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => crypto.randomUUID();
function fmt(ms) {
  const s = Math.max(0, Math.floor((ms || 0) / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`;
}
const speedLabel = (s) => (Number.isInteger(s) ? s : String(s).replace('.', ',')) + '×';

// ------------------------------------------------------------------ iconos (trazo fino)
const P_ = {
  home: '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/>',
  download: '<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14"/>',
  library: '<path d="M5 4v16M10 4v16M14.5 5.2l4.8 14.6"/>',
  disc: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="2.4"/>',
  prev: '<path d="M6 5v14M18 6v12l-9-6z" fill="currentColor"/>',
  next: '<path d="M18 5v14M6 6v12l9-6z" fill="currentColor"/>',
  shuffle: '<path d="M16 4h4v4M4 20 20 4M20 16v4h-4M15 15l5 5M4 4l5 5"/>',
  repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  heartFill: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor"/>',
  more: '<circle cx="6" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18" cy="12" r="1.3" fill="currentColor"/>',
  queue: '<path d="M4 6h12M4 12h12M4 18h7M17 15v6l4-3z"/>',
  timer: '<circle cx="12" cy="13" r="7"/><path d="M12 13V9.5M10 3.5h4"/>',
  wave: '<path d="M4 12h1.5M8 8.5v7M12 6v12M16 8.5v7M19.5 12H20"/>',
  speed: '<path d="M4.5 16a7.5 7.5 0 1 1 15 0"/><path d="m12 16 3.5-4"/>',
  volume: '<path d="M4 9.5h3l5-4v13l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  paste: '<rect x="6" y="5" width="12" height="16" rx="2"/><path d="M9 5V3.5h6V5"/>',
  folder: '<path d="M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  upload: '<path d="M12 20V9m0 0-4.5 4.5M12 9l4.5 4.5M5 4h14"/>',
  sort: '<path d="M7 4v16m0 0-3-3m3 3 3-3M17 20V4m0 0-3 3m3-3 3 3"/>',
  grip: '<circle cx="9" cy="7" r="1.2" fill="currentColor"/><circle cx="15" cy="7" r="1.2" fill="currentColor"/><circle cx="9" cy="12" r="1.2" fill="currentColor"/><circle cx="15" cy="12" r="1.2" fill="currentColor"/><circle cx="9" cy="17" r="1.2" fill="currentColor"/><circle cx="15" cy="17" r="1.2" fill="currentColor"/>',
  fullscreen: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  pip: '<rect x="3" y="5" width="18" height="14" rx="2"/><rect x="12" y="12" width="7" height="5" rx="1" fill="currentColor"/>',
  trash: '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  next1: '<path d="M4 6h10M4 12h10M4 18h6M17 10l4 4-4 4"/>',
  mic: '<rect x="9" y="3.5" width="6" height="10.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V20.5"/>',
  book: '<path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5z"/><path d="M5 20.5v-15"/>',
  film: '<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="m10.5 9.5 4 2.5-4 2.5z"/>',
  headphones: '<path d="M4.5 15v-2.5a7.5 7.5 0 0 1 15 0V15"/><rect x="3.5" y="14" width="4" height="6" rx="1.6"/><rect x="16.5" y="14" width="4" height="6" rx="1.6"/>',
};
const ic = (n, s = 22, w = 1.6) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P_[n] || ''}</svg>`;
/** Flecha circular de 15 s (fina, gris suave). */
function skipIcon(fwd, size = 30) {
  const arc = fwd ? 'M19.5 12a7.5 7.5 0 1 1-2.2-5.3' : 'M4.5 12a7.5 7.5 0 1 0 2.2-5.3';
  const head = fwd ? 'M19.5 4.5v3.7h-3.7' : 'M4.5 4.5v3.7h3.7';
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${arc}"/><path d="${head}"/><text x="12" y="15.4" text-anchor="middle" font-size="7.2" fill="currentColor" stroke="none" font-family="Outfit" font-weight="500">15</text></svg>`;
}

// ------------------------------------------------------------------ estado
const KINDS = { music: 'Música', video: 'Vídeo', podcast: 'Podcast', audiobook: 'Audiolibro' };
const PLURAL = { music: 'Música', video: 'Vídeos', podcast: 'Podcasts', audiobook: 'Audiolibros' };
const kindOf = (t) => (t.isVideo ? 'video' : (t.category && t.category !== 'video' ? t.category : 'music'));
function guessKind(title, durSec, isVideo) {
  if (isVideo) return 'video';
  const t = (title || '').toLowerCase();
  if (['audiolibro', 'audiobook', 'livre audio', 'audioboek', 'capítulo', 'chapter'].some((k) => t.includes(k))) return 'audiobook';
  if (['podcast', 'episodio', 'episode', 'ep.', 'entrevista', 'interview'].some((k) => t.includes(k)) || durSec > 1500) return 'podcast';
  return 'music';
}

const S = { tracks: [], playlists: [], view: 'home', arg: null, filter: 'all', search: '', settings: { zoom: 1 }, jobs: [], queueOpen: false, sorts: {} };
const ED = { url: '', analyzing: false, error: null, info: null, title: '', artist: '', format: 'mp3_high', kind: 'music', trim: false, start: 0, end: 0,
  addToLibrary: true, playlistId: null, saveToDevice: false, engine: null, updating: false };
const PL = { queue: [], index: -1, shuffle: false, repeat: 'off', speed: 1 };
const AMB = { track: null, volume: 0.4, linked: true };
const TIMER = { endsAt: 0, endOfTrack: false, includeAmbient: true, minutes: 0 };

const byId = (id) => S.tracks.find((t) => t.id === id);
let saveT = null;
function save() { clearTimeout(saveT); saveT = setTimeout(() => E.saveLibrary({ tracks: S.tracks, playlists: S.playlists }), 250); }
function saveSettings() { E.saveSettings(S.settings); }

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.add('hidden'), 2600);
}

// ------------------------------------------------------------------ portadas
function hash(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }
function coverHtml(t, size, radius = 12, extra = '') {
  const st = `width:${size}px;height:${size}px;border-radius:${radius}px;`;
  if (t && t.cover) {
    const url = /^https?:/.test(t.cover) ? t.cover : E.fileUrl(t.cover);
    return `<div class="cover ${extra}" style="${st}background-image:url('${esc(url)}')"></div>`;
  }
  const h = hash(t ? t.title : 'x');
  return `<div class="cover default ${t && t.isVideo ? 'video' : 'audio'} ${extra}" style="${st}background-size:${170 + (h % 60)}%;background-position:${h % 100}% ${(h >> 3) % 100}%"></div>`;
}

// ------------------------------------------------------------------ reproductor
const audioEl = $('#audio');
const videoEl = document.createElement('video');
videoEl.preload = 'metadata'; videoEl.playsInline = true;
const videoHolder = document.createElement('div');
videoHolder.style.cssText = 'position:fixed;width:2px;height:2px;left:-10px;top:-10px;opacity:0;pointer-events:none';
videoHolder.appendChild(videoEl); document.body.appendChild(videoHolder);
const ambEl = $('#ambient');
const cur = () => (PL.index >= 0 ? PL.queue[PL.index] : null);
const media = () => (cur() && cur().isVideo ? videoEl : audioEl);
let userPause = false;

function loadIndex(i, autoplay = true) {
  if (i < 0 || i >= PL.queue.length) return;
  PL.index = i;
  const t = PL.queue[i];
  const el = t.isVideo ? videoEl : audioEl;
  const other = t.isVideo ? audioEl : videoEl;
  other.pause(); other.removeAttribute('src'); other.load();
  el.src = E.fileUrl(t.file);
  el.playbackRate = PL.speed; el.defaultPlaybackRate = PL.speed;
  el.volume = S.settings.mainVolume ?? 1;
  if (autoplay) el.play().catch(() => {});
  const lt = byId(t.id); if (lt) { lt.plays = (lt.plays || 0) + 1; lt.lastPlayed = Date.now(); save(); }
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.artist,
      artwork: t.cover ? [{ src: /^https?:/.test(t.cover) ? t.cover : E.fileUrl(t.cover), sizes: '512x512' }] : [] });
  }
  buildBar(); renderQueue();
  if (S.view === 'player' || S.view === 'home') render();
}
function play(list, i = 0, shuffle = false) {
  if (!list.length) return;
  PL.queue = [...list]; PL.shuffle = shuffle;
  if (shuffle) { const first = PL.queue.splice(i, 1)[0]; PL.queue.sort(() => Math.random() - 0.5); PL.queue.unshift(first); i = 0; }
  loadIndex(i);
  if (list[i] && list[i].isVideo && S.settings.videoPlayerOnStart !== false) go('player');
}
function toggle() {
  if (!cur()) return;
  const el = media();
  if (el.paused) { if (el.ended) el.currentTime = 0; el.play().catch(() => {}); } else el.pause();
}
function next(auto = false) {
  if (!PL.queue.length) return;
  if (PL.repeat === 'one' && auto) { media().currentTime = 0; media().play(); return; }
  let i = PL.index + 1;
  if (i >= PL.queue.length) { if (PL.repeat === 'all') i = 0; else { media().pause(); return; } }
  loadIndex(i);
}
function prev() {
  const el = media();
  if (el.currentTime > 4 || PL.index === 0) el.currentTime = 0; else loadIndex(PL.index - 1);
}
const skip = (sec) => { const el = media(); el.currentTime = Math.max(0, Math.min((el.duration || 0), el.currentTime + sec)); };
function setSpeed(s) { PL.speed = s; audioEl.playbackRate = s; videoEl.playbackRate = s; buildBar(); if (S.view === 'player') render(); }
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const cycleSpeed = () => setSpeed(SPEEDS.find((x) => x > PL.speed + 0.01) || SPEEDS[0]);

for (const el of [audioEl, videoEl]) {
  el.addEventListener('timeupdate', () => updateBar());
  el.addEventListener('play', () => { onMainPlayState(true); updateBar(true); });
  el.addEventListener('pause', () => { onMainPlayState(false); updateBar(true); });
  el.addEventListener('loadedmetadata', () => updateBar(true));
  el.addEventListener('ended', () => {
    if (TIMER.endOfTrack) { endTimerNow(); return; }
    next(true);
  });
}
if ('mediaSession' in navigator) {
  navigator.mediaSession.setActionHandler('play', toggle);
  navigator.mediaSession.setActionHandler('pause', toggle);
  navigator.mediaSession.setActionHandler('previoustrack', prev);
  navigator.mediaSession.setActionHandler('nexttrack', () => next());
  navigator.mediaSession.setActionHandler('seekbackward', () => skip(-15));
  navigator.mediaSession.setActionHandler('seekforward', () => skip(15));
}

// Ruido de fondo: sigue al principal si el usuario pausa; si el principal termina, sigue sonando
function onMainPlayState(playing) {
  if (!AMB.track || !AMB.linked) return;
  if (media().ended) return;
  if (playing && ambEl.paused) ambEl.play().catch(() => {});
  if (!playing && !ambEl.paused) ambEl.pause();
}
function setAmbient(t) {
  AMB.track = t; ambEl.src = E.fileUrl(t.file); ambEl.volume = AMB.volume; ambEl.play().catch(() => {});
  toast('Ruido de fondo: ' + t.title); buildBar(); if (S.view === 'player' || S.view === 'home') render();
}
function clearAmbient() { AMB.track = null; ambEl.pause(); ambEl.removeAttribute('src'); buildBar(); if (S.view === 'player' || S.view === 'home') render(); }
ambEl.addEventListener('play', () => buildBar()); ambEl.addEventListener('pause', () => buildBar());

// Temporizador con bajada suave de volumen
setInterval(() => {
  if (TIMER.endsAt && Date.now() >= TIMER.endsAt) endTimerNow();
  if (TIMER.endsAt) { const p = $('#pb-timer'); if (p) p.textContent = fmt(TIMER.endsAt - Date.now()); if (S.view === 'player') { const v = $('#np-timer'); if (v) v.textContent = fmt(TIMER.endsAt - Date.now()); } }
}, 1000);
function fadeOut(el, done) {
  const start = el.volume; let i = 0;
  const h = setInterval(() => { i++; el.volume = Math.max(0, start * (1 - i / 20)); if (i >= 20) { clearInterval(h); el.pause(); el.volume = start; done && done(); } }, 500);
}
function endTimerNow() {
  const incl = TIMER.includeAmbient;
  TIMER.endsAt = 0; TIMER.endOfTrack = false; TIMER.minutes = 0;
  fadeOut(media());
  if (incl && AMB.track && !ambEl.paused) fadeOut(ambEl);
  buildBar(); if (S.view === 'player') render();
}
function startTimer(min) { TIMER.endsAt = Date.now() + min * 60000; TIMER.endOfTrack = false; TIMER.minutes = min; toast(`Se apagará en ${min >= 60 ? min / 60 + ' h' : min + ' min'}`); buildBar(); }
function timerEndOfTrack() { TIMER.endsAt = 0; TIMER.endOfTrack = true; TIMER.minutes = 0; toast('Se apagará al terminar este episodio'); buildBar(); }
function cancelTimer() { TIMER.endsAt = 0; TIMER.endOfTrack = false; TIMER.minutes = 0; toast('Temporizador cancelado'); buildBar(); }
const timerLabel = () => (TIMER.endOfTrack ? 'Al final' : TIMER.endsAt ? fmt(TIMER.endsAt - Date.now()) : null);

// ------------------------------------------------------------------ barra de reproducción
function rangeFill(input) { const p = ((input.value - input.min) / (input.max - input.min)) * 100; input.style.setProperty('--p', p + '%'); }
function buildBar() {
  const t = cur();
  const el = media();
  const bar = $('#playerbar');
  const tl = timerLabel();
  bar.innerHTML = `
    <div class="pb-now" id="pb-now">${t ? coverHtml(t, 54, 12) + `<div class="grow"><div class="t-title">${esc(t.title)}</div><div class="t-sub">${esc(t.artist)}</div></div>
      <button class="icon-btn ${byId(t.id)?.liked ? 'on' : ''}" id="pb-like" title="Me gusta">${ic(byId(t.id)?.liked ? 'heartFill' : 'heart', 20)}</button>` : '<div class="sub">Nada sonando</div>'}</div>
    <div class="pb-center">
      <div class="pb-controls">
        <button class="icon-btn ${PL.shuffle ? 'on' : ''}" id="pb-shuffle" title="Aleatorio">${ic('shuffle', 18)}</button>
        <button class="icon-btn" id="pb-prev" title="Anterior">${ic('prev', 18, 1.4)}</button>
        <button class="icon-btn" id="pb-back" title="Retroceder 15 s">${skipIcon(false, 28)}</button>
        <button class="pb-play" id="pb-play" title="Reproducir">${ic(el.paused ? 'play' : 'pause', 22)}</button>
        <button class="icon-btn" id="pb-fwd" title="Adelantar 15 s">${skipIcon(true, 28)}</button>
        <button class="icon-btn" id="pb-next" title="Siguiente">${ic('next', 18, 1.4)}</button>
        <button class="icon-btn ${PL.repeat !== 'off' ? 'on' : ''}" id="pb-repeat" title="Repetir">${ic('repeat', 18)}${PL.repeat === 'one' ? '<small style="font-size:9px;margin-left:-4px">1</small>' : ''}</button>
      </div>
      <div class="pb-seek"><span id="pb-pos">0:00</span><input type="range" id="pb-seek" min="0" max="1000" value="0"><span id="pb-dur">0:00</span></div>
    </div>
    <div class="pb-right">
      <button class="pill ${PL.speed !== 1 ? 'on' : ''}" id="pb-speed" title="Velocidad">${speedLabel(PL.speed)}</button>
      <button class="pill ${tl ? 'on' : ''}" id="pb-timerbtn" title="Temporizador">${ic('timer', 16)} <span id="pb-timer">${tl || ''}</span></button>
      <button class="pill ${AMB.track && !ambEl.paused ? 'on' : ''}" id="pb-amb" title="Ruido de fondo">${ic('wave', 16)}</button>
      <button class="icon-btn ${S.queueOpen ? 'on' : ''}" id="pb-queue" title="Fila de reproducción">${ic('queue', 20)}</button>
      ${ic('volume', 18)}<input type="range" id="pb-vol" min="0" max="100" value="${Math.round((S.settings.mainVolume ?? 1) * 100)}">
    </div>`;
  $('#pb-now').onclick = (e) => { if (e.target.closest('#pb-like')) return; if (t) go('player'); };
  if (t) $('#pb-like').onclick = () => { toggleLike(t); };
  $('#pb-shuffle').onclick = () => { PL.shuffle = !PL.shuffle; buildBar(); };
  $('#pb-prev').onclick = prev; $('#pb-next').onclick = () => next();
  $('#pb-back').onclick = () => skip(-15); $('#pb-fwd').onclick = () => skip(15);
  $('#pb-play').onclick = toggle;
  $('#pb-repeat').onclick = () => { PL.repeat = PL.repeat === 'off' ? 'all' : PL.repeat === 'all' ? 'one' : 'off'; buildBar(); };
  $('#pb-speed').onclick = cycleSpeed;
  $('#pb-timerbtn').onclick = (e) => timerMenu(e);
  $('#pb-amb').onclick = () => { if (!AMB.track) pickTrack('Ruido de fondo', 'Sonará en bucle a la vez que lo que escuchas.', setAmbient); else go('player'); };
  $('#pb-queue').onclick = () => { S.queueOpen = !S.queueOpen; renderQueue(); buildBar(); };
  const seek = $('#pb-seek');
  seek.oninput = () => { rangeFill(seek); const d = media().duration || 0; $('#pb-pos').textContent = fmt(seek.value / 1000 * d * 1000); seek.dragging = true; };
  seek.onchange = () => { const d = media().duration || 0; media().currentTime = seek.value / 1000 * d; seek.dragging = false; };
  const vol = $('#pb-vol'); rangeFill(vol);
  vol.oninput = () => { rangeFill(vol); S.settings.mainVolume = vol.value / 100; audioEl.volume = videoEl.volume = vol.value / 100; };
  vol.onchange = saveSettings;
  updateBar(true);
}
let lastBar = 0;
function updateBar(force) {
  const now = Date.now(); if (!force && now - lastBar < 250) return; lastBar = now;
  const el = media(); const d = el.duration || (cur() ? cur().durationMs / 1000 : 0);
  const seek = $('#pb-seek'); if (!seek) return;
  if (!seek.dragging) { seek.value = d ? Math.round(el.currentTime / d * 1000) : 0; rangeFill(seek); $('#pb-pos').textContent = fmt(el.currentTime * 1000); }
  $('#pb-dur').textContent = fmt(d * 1000);
  const pb = $('#pb-play'); const want = el.paused ? 'play' : 'pause';
  if (pb.dataset.s !== want) { pb.dataset.s = want; pb.innerHTML = ic(want, 22); }
  if (S.view === 'player') updateNowPlaying();
}

// ------------------------------------------------------------------ fila de reproducción
function renderQueue() {
  const p = $('#queue-panel');
  p.classList.toggle('hidden', !S.queueOpen);
  if (!S.queueOpen) return;
  const rest = PL.queue.slice(PL.index + 1).reduce((a, t) => a + (t.durationMs || 0), 0);
  p.innerHTML = `<div class="row"><div class="grow"><h2 style="margin:0;font-weight:400">Fila de reproducción</h2>
      <div class="sub">${Math.max(0, PL.queue.length - PL.index - 1)} a continuación · ${fmt(rest)}</div></div>
      <button class="icon-btn" id="q-close">${ic('close', 18)}</button></div>
    <div class="row" style="margin:12px 0"><button class="btn ghost" id="q-clear">Borrar lo siguiente</button></div>
    <div id="q-list">${PL.queue.map((t, i) => `
      <div class="track ${i === PL.index ? 'playing' : ''}" draggable="${i !== PL.index}" data-i="${i}">
        ${i === PL.index ? '' : `<span class="handle">${ic('grip', 16)}</span>`}
        ${coverHtml(t, 40, 10)}
        <div class="grow"><div class="t-title">${esc(t.title)}</div><div class="t-sub">${esc(t.artist)}</div></div>
        ${i === PL.index ? `<span class="sub">${media().paused ? 'En pausa' : 'Sonando'}</span>` : `<button class="icon-btn q-rm" data-i="${i}" title="Quitar">${ic('close', 16)}</button>`}
      </div>`).join('')}</div>`;
  $('#q-close').onclick = () => { S.queueOpen = false; renderQueue(); buildBar(); };
  $('#q-clear').onclick = () => { PL.queue.splice(PL.index + 1); renderQueue(); };
  $$('.q-rm', p).forEach((b) => b.onclick = (e) => { e.stopPropagation(); PL.queue.splice(+b.dataset.i, 1); renderQueue(); });
  $$('#q-list .track', p).forEach((row) => row.ondblclick = () => loadIndex(+row.dataset.i));
  enableDrag($('#q-list'), (from, to) => {
    if (from === PL.index || to === PL.index && from < to) {}
    const curT = cur(); const [m] = PL.queue.splice(from, 1); PL.queue.splice(to, 0, m); PL.index = PL.queue.indexOf(curT); renderQueue();
  });
}

/** Arrastrar y soltar filas (.track[data-i]) dentro de un contenedor. */
function enableDrag(container, onMove) {
  if (!container) return;
  let from = -1;
  $$('.track[draggable="true"]', container).forEach((row) => {
    row.addEventListener('dragstart', (e) => { from = +row.dataset.i; row.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/ember-row', String(from)); });
    row.addEventListener('dragend', () => { row.classList.remove('dragging'); $$('.over', container).forEach((r) => r.classList.remove('over')); });
  });
  $$('.track', container).forEach((row) => {
    row.addEventListener('dragover', (e) => { if (from < 0) return; e.preventDefault(); row.classList.add('over'); });
    row.addEventListener('dragleave', () => row.classList.remove('over'));
    row.addEventListener('drop', (e) => { if (from < 0) return; e.preventDefault(); e.stopPropagation(); const to = +row.dataset.i; if (to !== from) onMove(from, to); from = -1; });
  });
}

// ------------------------------------------------------------------ menús y diálogos
function closeMenus() { $$('.menu').forEach((m) => m.remove()); }
document.addEventListener('click', (e) => { if (!e.target.closest('.menu') && !e.target.closest('[data-menu]')) closeMenus(); });
function menu(evt, items) {
  closeMenus();
  const m = document.createElement('div'); m.className = 'menu';
  m.innerHTML = items.map((it, i) => (it === '-' ? '<hr>' : `<button data-k="${i}" class="${it.danger ? 'danger' : ''}">${it.icon ? ic(it.icon, 18) : ''}<span>${esc(it.label)}</span></button>`)).join('');
  document.body.appendChild(m);
  const r = evt.target.getBoundingClientRect ? evt.target.getBoundingClientRect() : { left: evt.clientX, bottom: evt.clientY };
  let x = (evt.clientX || r.left), y = (evt.clientY || r.bottom);
  const mw = m.offsetWidth, mh = m.offsetHeight;
  if (x + mw > innerWidth - 8) x = innerWidth - mw - 8; if (y + mh > innerHeight - 8) y = innerHeight - mh - 8;
  m.style.left = x + 'px'; m.style.top = y + 'px';
  $$('button', m).forEach((b) => b.onclick = () => { closeMenus(); items[+b.dataset.k].run(); });
}
function dialog(html, mount) {
  const o = $('#overlay'); o.innerHTML = `<div class="dialog">${html}</div>`; o.classList.remove('hidden');
  const close = () => { o.classList.add('hidden'); o.innerHTML = ''; };
  o.onclick = (e) => { if (e.target === o) close(); };
  mount && mount(o.firstElementChild, close);
}
function askText(title, label, initial = '', ok = 'Guardar') {
  return new Promise((res) => dialog(`<h2>${esc(title)}</h2><label class="lbl">${esc(label)}</label><input class="field" id="d-in" value="${esc(initial)}">
    <div class="row" style="justify-content:flex-end;margin-top:18px"><button class="btn ghost" id="d-no">Cancelar</button><button class="btn primary" id="d-ok">${esc(ok)}</button></div>`,
  (d, close) => {
    const inp = $('#d-in', d); inp.focus(); inp.select();
    const done = (v) => { close(); res(v); };
    $('#d-no', d).onclick = () => done(null); $('#d-ok', d).onclick = () => done(inp.value.trim() || null);
    inp.onkeydown = (e) => { if (e.key === 'Enter') done(inp.value.trim() || null); if (e.key === 'Escape') done(null); };
  }));
}
function confirmBox(title, text, ok = 'Eliminar') {
  return new Promise((res) => dialog(`<h2>${esc(title)}</h2><div class="sub">${esc(text)}</div>
    <div class="row" style="justify-content:flex-end;margin-top:18px"><button class="btn ghost" id="d-no">Cancelar</button><button class="btn primary" id="d-ok">${esc(ok)}</button></div>`,
  (d, close) => { $('#d-no', d).onclick = () => { close(); res(false); }; $('#d-ok', d).onclick = () => { close(); res(true); }; }));
}
function pickTrack(title, hint, onPick, includeVideos = false) {
  const list = S.tracks.filter((t) => includeVideos || !t.isVideo);
  dialog(`<h2>${esc(title)}</h2><div class="sub" style="margin-bottom:10px">${esc(hint)}</div>
    <input class="field" id="d-q" placeholder="Buscar…"><button class="btn ghost" id="d-imp" style="margin:10px 0">${ic('upload', 18)} Importar del PC…</button>
    <div id="d-list" style="max-height:46vh;overflow-y:auto"></div>`, (d, close) => {
    const draw = (q) => {
      const l = list.filter((t) => !q || (t.title + ' ' + t.artist).toLowerCase().includes(q.toLowerCase()));
      $('#d-list', d).innerHTML = l.length ? l.map((t) => `<div class="track" data-id="${t.id}" style="cursor:pointer">${coverHtml(t, 40, 10)}
        <div class="grow"><div class="t-title">${esc(t.title)}</div><div class="t-sub">${esc(t.artist)} · ${fmt(t.durationMs)}</div></div></div>`).join('')
        : '<div class="empty">No hay nada todavía.</div>';
      $$('#d-list .track', d).forEach((r) => r.onclick = () => { close(); onPick(byId(r.dataset.id)); });
    };
    draw(''); $('#d-q', d).oninput = (e) => draw(e.target.value);
    $('#d-imp', d).onclick = async () => { close(); const got = await importPick(); if (got[0]) onPick(got[0]); };
  });
}
function choosePlaylist(t) {
  dialog(`<h2>Añadir a playlist</h2><div id="d-pl"></div><button class="btn ghost" id="d-new" style="margin-top:10px">${ic('plus', 18)} Nueva playlist</button>`, (d, close) => {
    $('#d-pl', d).innerHTML = S.playlists.map((p) => `<div class="track" data-id="${p.id}" style="cursor:pointer"><div class="grow"><div class="t-title">${esc(p.name)}</div>
      <div class="t-sub">${p.trackIds.length} elementos${p.trackIds.includes(t.id) ? ' · ya está' : ''}</div></div></div>`).join('') || '<div class="sub">Aún no tienes playlists.</div>';
    $$('#d-pl .track', d).forEach((r) => r.onclick = () => { close(); addToPlaylist(r.dataset.id, t); });
    $('#d-new', d).onclick = async () => { close(); const name = await askText('Nueva playlist', 'Nombre', '', 'Crear'); if (name) { const p = createPlaylist(name); addToPlaylist(p.id, t); } };
  });
}
function timerMenu(evt) {
  const items = [15, 30, 45, 60, 120].map((m) => ({ label: m >= 60 ? `${m / 60} hora${m > 60 ? 's' : ''}` : `${m} minutos`, icon: 'timer', run: () => startTimer(m) }));
  items.push({ label: 'Al final del episodio', icon: 'timer', run: timerEndOfTrack });
  if (AMB.track) items.push('-', { label: TIMER.includeAmbient ? '✓ Apagar también el ruido de fondo' : 'Apagar también el ruido de fondo', run: () => { TIMER.includeAmbient = !TIMER.includeAmbient; } });
  if (TIMER.endsAt || TIMER.endOfTrack) items.push('-', { label: 'Cancelar temporizador', icon: 'close', danger: true, run: cancelTimer });
  menu(evt, items);
}

// ------------------------------------------------------------------ biblioteca
function toggleLike(t) { const x = byId(t.id); if (!x) return; x.liked = !x.liked; save(); buildBar(); render(); }
function createPlaylist(name) { const p = { id: uid(), name, trackIds: [], createdAt: Date.now() }; S.playlists.push(p); save(); renderSidebar(); return p; }
function addToPlaylist(pid, t) { const p = S.playlists.find((x) => x.id === pid); if (!p) return; if (!p.trackIds.includes(t.id)) p.trackIds.push(t.id); save(); toast(`Añadido a «${p.name}»`); renderSidebar(); if (S.view === 'playlist') render(); }
async function deleteTrack(t) {
  if (!(await confirmBox(`¿Eliminar «${t.title}»?`, t.device ? 'Se borra de Ember y de tus playlists. La copia en Música/Ember se conserva.' : 'Se borra de Ember y de tus playlists.'))) return;
  S.tracks = S.tracks.filter((x) => x.id !== t.id);
  S.playlists.forEach((p) => (p.trackIds = p.trackIds.filter((i) => i !== t.id)));
  const ci = PL.queue.findIndex((x) => x.id === t.id);
  if (ci >= 0 && ci !== PL.index) { PL.queue.splice(ci, 1); if (ci < PL.index) PL.index--; }
  E.deleteFiles([t.file, t.cover && !/^https?:/.test(t.cover) ? t.cover : null]);
  save(); render(); renderQueue();
}
function editTrack(t) {
  let kind = kindOf(t);
  dialog(`<h2>Editar</h2><label class="lbl">Título</label><input class="field" id="e-t" value="${esc(t.title)}">
    <label class="lbl">Artista</label><input class="field" id="e-a" value="${esc(t.artist)}">
    ${t.isVideo ? '' : `<label class="lbl">Tipo</label><div class="chips" id="e-k">${['music', 'podcast', 'audiobook'].map((k) => `<button class="chip ${k === kind ? 'on' : ''}" data-k="${k}">${KINDS[k]}</button>`).join('')}</div>`}
    <div class="row" style="justify-content:flex-end;margin-top:18px"><button class="btn ghost" id="d-no">Cancelar</button><button class="btn primary" id="d-ok">Guardar</button></div>`, (d, close) => {
    $$('#e-k .chip', d).forEach((c) => c.onclick = () => { kind = c.dataset.k; $$('#e-k .chip', d).forEach((x) => x.classList.toggle('on', x === c)); });
    $('#d-no', d).onclick = close;
    $('#d-ok', d).onclick = () => { const x = byId(t.id); x.title = $('#e-t', d).value.trim() || x.title; x.artist = $('#e-a', d).value.trim(); if (!x.isVideo) x.category = kind; save(); close(); render(); buildBar(); };
  });
}
function trackMenu(evt, t, playlistId) {
  const x = byId(t.id) || t;
  const items = [
    { label: 'Reproducir a continuación', icon: 'next1', run: () => { if (!cur()) play([x]); else { PL.queue.splice(PL.index + 1, 0, x); renderQueue(); toast('Sonará a continuación'); } } },
    { label: 'Añadir a la cola', icon: 'queue', run: () => { if (!cur()) play([x]); else { PL.queue.push(x); renderQueue(); toast('Añadido a la cola'); } } },
    { label: x.liked ? 'Quitar de Me gusta' : 'Me gusta', icon: x.liked ? 'heartFill' : 'heart', run: () => toggleLike(x) },
    { label: 'Añadir a una playlist', icon: 'plus', run: () => choosePlaylist(x) },
  ];
  if (!x.isVideo) items.push({ label: 'Usar como ruido de fondo', icon: 'wave', run: () => setAmbient(x) });
  if (playlistId && S.playlists.find((p) => p.id === playlistId)) items.push({ label: 'Quitar de esta playlist', icon: 'close', run: () => { const p = S.playlists.find((q) => q.id === playlistId); p.trackIds = p.trackIds.filter((i) => i !== x.id); save(); render(); } });
  items.push('-',
    { label: 'Editar título, artista y tipo', icon: 'edit', run: () => editTrack(x) },
    { label: x.device ? 'Ya está en ' + (x.isVideo ? 'Vídeos' : 'Música') + '/Ember' : 'Guardar en ' + (x.isVideo ? 'Vídeos' : 'Música') + '/Ember', icon: 'download',
      run: async () => { if (x.device) return E.showInFolder(x.device); try { x.device = await E.saveToDevice({ file: x.file, title: x.title, isVideo: x.isVideo }); save(); toast('Guardado en ' + (x.isVideo ? 'Vídeos' : 'Música') + '/Ember'); } catch (e) { toast('No se pudo guardar'); } } },
    { label: 'Mostrar en la carpeta', icon: 'folder', run: () => E.showInFolder(x.file) },
    '-', { label: 'Eliminar de Ember', icon: 'trash', danger: true, run: () => deleteTrack(x) });
  menu(evt, items);
}

// ------------------------------------------------------------------ importar
async function importPick() { const got = await E.importPick(); return addImported(got); }
function addImported(list) {
  const out = list.map((r) => {
    const t = { id: r.id, title: r.title, artist: r.artist, file: r.file, cover: r.cover, durationMs: r.durationMs, isVideo: r.isVideo,
      addedAt: Date.now(), liked: false, plays: 0, category: guessKind(r.title, r.durationMs / 1000, r.isVideo) };
    S.tracks.unshift(t); return t;
  });
  if (out.length) { save(); toast(`Importado: ${out.length}`); render(); }
  return out;
}
let dragDepth = 0;
window.addEventListener('dragenter', (e) => { if ([...e.dataTransfer.types].includes('Files')) { dragDepth++; $('#drop-hint').classList.remove('hidden'); } });
window.addEventListener('dragleave', (e) => { if ([...e.dataTransfer.types].includes('Files') && --dragDepth <= 0) { dragDepth = 0; $('#drop-hint').classList.add('hidden'); } });
window.addEventListener('dragover', (e) => { if ([...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
window.addEventListener('drop', async (e) => {
  if (!e.dataTransfer.files.length) return;
  e.preventDefault(); dragDepth = 0; $('#drop-hint').classList.add('hidden');
  toast('Importando…'); addImported(await E.importFiles([...e.dataTransfer.files]));
});

// ------------------------------------------------------------------ navegación
const NAV = [['home', 'Inicio', 'home'], ['explore', 'Explorar', 'search'], ['download', 'Descargar', 'download'], ['library', 'Colección', 'library'], ['player', 'Reproductor', 'disc'], ['settings', 'Ajustes', 'settings']];
function go(view, arg = null) { S.view = view; S.arg = arg; render(); $('#view').scrollTop = 0; }
function renderSidebar() {
  const active = S.jobs.filter((j) => j.state === 'running' || j.state === 'queued').length;
  $('#nav').innerHTML = NAV.map(([v, l, i]) => `<button data-v="${v}" class="${S.view === v ? 'on' : ''}">${ic(i, 20)}<span>${l}</span>${v === 'download' && active ? `<span class="badge">${active}</span>` : ''}</button>`).join('');
  $$('#nav button').forEach((b) => b.onclick = () => go(b.dataset.v));
  $('#side-playlists').innerHTML = S.playlists.map((p) => `<button data-id="${p.id}" class="${S.view === 'playlist' && S.arg === p.id ? 'on' : ''}">${esc(p.name)}</button>`).join('');
  $$('#side-playlists button').forEach((b) => b.onclick = () => go('playlist', b.dataset.id));
}
$('#new-playlist').onclick = async () => { const n = await askText('Nueva playlist', 'Nombre', '', 'Crear'); if (n) go('playlist', createPlaylist(n).id); };

function trackRows(list, { playlistId = null, numbered = false, draggable = false } = {}) {
  const c = cur();
  return list.map((t, i) => `<div class="track ${c && c.id === t.id ? 'playing' : ''}" data-i="${i}" data-id="${t.id}" draggable="${draggable}">
    ${draggable ? `<span class="handle">${ic('grip', 16)}</span>` : ''}${numbered ? `<span class="num">${i + 1}</span>` : ''}
    ${coverHtml(t, 46, 12)}
    <div class="grow"><div class="t-title">${esc(t.title)}</div><div class="t-sub">${esc(t.artist)} · ${KINDS[kindOf(t)]}</div></div>
    <span class="t-dur">${t.durationMs ? fmt(t.durationMs) : ''}</span>
    <button class="icon-btn t-more" data-menu="1" title="Opciones">${ic('more', 18)}</button></div>`).join('');
}
function bindRows(root, list, playlistId) {
  $$('.track[data-id]', root).forEach((r) => {
    r.ondblclick = () => play(list, +r.dataset.i);
    r.onclick = (e) => { if (e.target.closest('.t-more')) return; if (e.detail === 1) setTimeout(() => {}, 0); };
    $('.t-more', r).onclick = (e) => { e.stopPropagation(); trackMenu(e, byId(r.dataset.id), playlistId); };
    r.oncontextmenu = (e) => { e.preventDefault(); trackMenu(e, byId(r.dataset.id), playlistId); };
    // tocar la portada reproduce
    const cv = $('.cover', r); if (cv) { cv.style.cursor = 'pointer'; cv.onclick = () => play(list, +r.dataset.i); }
  });
}

// ------------------------------------------------------------------ vistas
function render() {
  renderSidebar();
  const v = $('#view');
  const views = { home: viewHome, explore: viewExplore, download: viewDownload, library: viewLibrary, playlist: viewPlaylist, player: viewPlayer, settings: viewSettings };
  (views[S.view] || viewHome)(v);
}

function emptyBox(title, text, btn, onBtn) {
  return `<div class="empty"><div class="orb"></div><b>${esc(title)}</b>${esc(text)}${btn ? `<div style="margin-top:16px"><button class="btn primary" id="empty-btn">${esc(btn)}</button></div>` : ''}</div>`;
}

function viewHome(v) {
  const chips = [['all', 'Todas'], ['music', 'Música'], ['video', 'Vídeos'], ['podcast', 'Podcasts'], ['audiobook', 'Audiolibros']];
  const recent = [...S.tracks].sort((a, b) => b.addedAt - a.addedAt);
  const list = S.filter === 'all' ? recent : recent.filter((t) => kindOf(t) === S.filter);
  const resume = cur() || [...S.tracks].filter((t) => t.lastPlayed).sort((a, b) => b.lastPlayed - a.lastPlayed)[0] || recent[0];
  const isCur = resume && cur() && cur().id === resume.id;
  const playing = isCur && !media().paused;
  let html = `<div class="row" style="margin-bottom:14px"><div class="chips">${chips.map(([k, l]) => `<button class="chip ${S.filter === k ? 'on' : ''}" data-f="${k}">${l}</button>`).join('')}</div></div>`;
  if (!S.tracks.length) {
    html += emptyBox('Tu noche empieza aquí', 'Descarga un enlace o arrastra audios y vídeos a esta ventana.', 'Ir al descargador');
  } else if (S.filter === 'all') {
    const left = isCur ? (media().duration - media().currentTime) * 1000 : resume.durationMs;
    html += `<div style="display:flex;gap:40px;align-items:center;flex-wrap:wrap;margin:10px 0 26px">
      <div class="orb-wrap" style="width:230px;height:230px;border:1px solid var(--border);border-radius:50%">
        <div class="orb ${playing ? 'breathe' : ''}" style="width:204px;height:204px"></div>
        <button class="orb-btn" id="home-play" title="Reproducir">${ic(playing ? 'pause' : 'play', 28)}</button></div>
      <div class="grow" style="min-width:260px">
        <div class="kicker">${isCur ? 'Reproduciendo' : 'Seguir escuchando'}</div>
        <h1 style="cursor:pointer" id="home-title">${esc(resume.title)}</h1>
        <div class="sub">${esc(resume.artist)}${left > 0 ? ' · quedan ' + fmt(left) : ''}</div>
        <div class="row" style="margin-top:20px;gap:12px;flex-wrap:wrap">
          <div class="tile" id="home-amb" style="min-width:220px"><div class="ic">${ic('wave')}</div><div class="grow"><div>Ruido de fondo</div><div class="sub">${AMB.track ? esc(AMB.track.title) : 'Elegir sonido'}</div></div></div>
          <div class="tile" id="home-timer" style="min-width:220px"><div class="ic">${ic('timer')}</div><div class="grow"><div>${timerLabel() || 'Temporizador'}</div><div class="sub">${timerLabel() ? 'Apagado programado' : 'Apagar al dormir'}</div></div></div>
        </div></div></div>
      <div class="kicker" style="margin-bottom:6px">Recientes</div><div id="rows">${trackRows(list.slice(0, 30))}</div>`;
  } else {
    html += list.length ? `<div class="row" style="margin-bottom:10px"><div class="grow"><div class="kicker">Categoría</div><h1>${PLURAL[S.filter]}</h1><div class="sub">${list.length} elementos</div></div>
      <button class="btn primary" id="cat-play">${ic('play', 18)} Reproducir todo</button></div><div id="rows">${trackRows(list)}</div>`
      : emptyBox(`Aún no hay ${PLURAL[S.filter].toLowerCase()}`, 'Al descargar, elige el tipo y aparecerá aquí. También puedes cambiarlo desde el menú ⋯ de cada elemento.');
  }
  v.innerHTML = html;
  $$('[data-f]', v).forEach((c) => c.onclick = () => { S.filter = c.dataset.f; render(); });
  const eb = $('#empty-btn', v); if (eb) eb.onclick = () => go('download');
  if ($('#home-play', v)) {
    $('#home-play', v).onclick = () => (isCur ? toggle() : play([resume]));
    $('#home-title', v).onclick = () => (isCur ? go('player') : play([resume]));
    $('#home-amb', v).onclick = () => (AMB.track ? go('player') : pickTrack('Ruido de fondo', 'Sonará en bucle a la vez que lo que escuchas.', setAmbient));
    $('#home-timer', v).onclick = (e) => timerMenu(e);
  }
  if ($('#cat-play', v)) $('#cat-play', v).onclick = () => play(list, 0);
  bindRows(v, S.filter === 'all' ? list.slice(0, 30) : list, null);
}

function viewExplore(v) {
  const q = S.search.trim().toLowerCase();
  const res = q ? S.tracks.filter((t) => (t.title + ' ' + t.artist).toLowerCase().includes(q)) : [];
  const top = S.tracks.filter((t) => t.plays).sort((a, b) => b.plays - a.plays).slice(0, 10);
  v.innerHTML = `<div class="kicker">Catálogo</div><h1>Buscar y explorar</h1><div class="spacer"></div>
    <input class="field" id="search" placeholder="¿Qué quieres escuchar hoy?  (o pega un enlace para descargarlo)" value="${esc(S.search)}">
    <div class="spacer"></div><div id="ex-body"></div>`;
  const body = $('#ex-body', v);
  if (/^https?:\/\//.test(S.search.trim())) {
    body.innerHTML = `<button class="btn primary" id="ex-dl">${ic('download', 18)} Descargar este enlace</button>`;
    $('#ex-dl').onclick = () => { ED.url = S.search.trim(); S.search = ''; go('download'); analyze(); };
  } else if (q) {
    body.innerHTML = res.length ? `<div class="kicker">${res.length} resultados</div><div id="rows">${trackRows(res)}</div>` : `<div class="empty">Nada coincide con «${esc(S.search)}».</div>`;
    bindRows(body, res, null);
  } else {
    const cats = [['music', 'Música', 'headphones'], ['video', 'Vídeos', 'film'], ['podcast', 'Podcasts', 'mic'], ['audiobook', 'Audiolibros', 'book']];
    body.innerHTML = `<div class="tiles">${cats.map(([k, l, i]) => `<div class="tile" data-c="${k}"><div class="ic">${ic(i)}</div><div><div>${l}</div><div class="sub">${S.tracks.filter((t) => kindOf(t) === k).length}</div></div></div>`).join('')}
      <div class="tile" data-c="liked"><div class="ic">${ic('heart')}</div><div><div>Me gusta</div><div class="sub">${S.tracks.filter((t) => t.liked).length}</div></div></div></div>
      ${top.length ? `<div class="spacer"></div><div class="kicker">Más escuchados</div><div id="rows">${trackRows(top, { numbered: true })}</div>` : ''}`;
    $$('[data-c]', body).forEach((c) => c.onclick = () => { if (c.dataset.c === 'liked') go('playlist', '@liked'); else { S.filter = c.dataset.c; go('home'); } });
    bindRows(body, top, null);
  }
  const s = $('#search', v); s.focus(); s.setSelectionRange(s.value.length, s.value.length);
  s.oninput = () => { S.search = s.value; viewExplore(v); };
}

function viewLibrary(v) {
  v.innerHTML = `<div class="row"><div class="grow"><div class="kicker">Colección</div><h1>Tu biblioteca</h1></div>
      <button class="btn" id="lib-imp">${ic('upload', 18)} Importar del PC</button><button class="btn primary" id="lib-new">${ic('plus', 18)} Nueva playlist</button></div>
    <div class="spacer"></div><div class="tiles">
      <div class="tile" data-p="@liked"><div class="ic">${ic('heartFill')}</div><div><div>Tus me gusta</div><div class="sub">${S.tracks.filter((t) => t.liked).length} guardados</div></div></div>
      <div class="tile" data-p="@all"><div class="ic">${ic('library')}</div><div><div>Todo</div><div class="sub">${S.tracks.length} elementos</div></div></div>
      <div class="tile" data-p="@videos"><div class="ic">${ic('film')}</div><div><div>Vídeos</div><div class="sub">${S.tracks.filter((t) => t.isVideo).length} vídeos</div></div></div>
    </div><div class="spacer"></div><div class="kicker" style="margin-bottom:10px">Playlists</div>
    ${S.playlists.length ? `<div class="cards">${S.playlists.map((p) => { const f = byId(p.trackIds[0]); return `<div class="card" data-p="${p.id}">${coverHtml(f || { title: p.name }, 170, 18)}<div class="t-title">${esc(p.name)}</div><div class="t-sub">${p.trackIds.length} elementos</div></div>`; }).join('')}</div>`
      : '<div class="sub">Crea una playlist y añade canciones desde el menú ⋯ de cada una, o arrastrándolas a su nombre en la barra lateral.</div>'}
    <div class="spacer"></div><div class="sub">Consejo: arrastra audios o vídeos desde el Explorador de Windows a esta ventana para importarlos.</div>`;
  $$('[data-p]', v).forEach((c) => c.onclick = () => go('playlist', c.dataset.p));
  $$('.card .cover', v).forEach((c) => (c.style.width = '100%', c.style.height = 'auto', c.style.aspectRatio = '1'));
  $('#lib-new', v).onclick = async () => { const n = await askText('Nueva playlist', 'Nombre', '', 'Crear'); if (n) go('playlist', createPlaylist(n).id); };
  $('#lib-imp', v).onclick = importPick;
}

function viewPlaylist(v) {
  const id = S.arg;
  const p = S.playlists.find((x) => x.id === id);
  let title, kicker, list;
  if (id === '@liked') { title = 'Tus me gusta'; kicker = 'Colección'; list = S.tracks.filter((t) => t.liked); }
  else if (id === '@all') { title = 'Todo'; kicker = 'Colección'; list = [...S.tracks]; }
  else if (id === '@videos') { title = 'Vídeos'; kicker = 'Colección'; list = S.tracks.filter((t) => t.isVideo); }
  else if (p) { title = p.name; kicker = 'Playlist'; list = p.trackIds.map(byId).filter(Boolean); }
  else return go('library');
  const sort = S.sorts[id] || 0;
  if (!p) {
    if (sort === 1) list.sort((a, b) => b.addedAt - a.addedAt); else if (sort === 2) list.sort((a, b) => a.addedAt - b.addedAt);
    else if (sort === 3) list.sort((a, b) => a.title.localeCompare(b.title, 'es'));
  }
  const total = list.reduce((a, t) => a + (t.durationMs || 0), 0);
  v.innerHTML = `<div class="row" style="gap:26px;align-items:flex-end;margin:6px 0 20px">${coverHtml(list[0] || { title }, 190, 24)}
      <div class="grow"><div class="kicker">${kicker}</div><h1 style="font-size:2.4rem">${esc(title)}</h1><div class="sub">${list.length} elementos${total ? ' · ' + fmt(total) : ''}</div>
      <div class="row" style="margin-top:16px"><button class="btn primary" id="pl-play" ${list.length ? '' : 'disabled'}>${ic('play', 18)} Reproducir</button>
      <button class="btn" id="pl-shuffle" ${list.length ? '' : 'disabled'}>${ic('shuffle', 18)} Aleatorio</button>
      <button class="btn ghost" id="pl-sort" data-menu="1">${ic('sort', 18)} Ordenar</button>
      ${p ? `<button class="icon-btn" id="pl-more" data-menu="1">${ic('more', 20)}</button>` : ''}</div></div></div>
    ${p && list.length > 1 ? '<div class="sub" style="margin-bottom:6px">Arrastra las filas para cambiar el orden.</div>' : ''}
    <div id="rows">${list.length ? trackRows(list, { numbered: true, draggable: !!p }) : '<div class="empty">Aquí no hay nada aún. Añade canciones desde el menú ⋯ o arrástralas al nombre de la playlist.</div>'}</div>`;
  $('#pl-play', v).onclick = () => play(list, 0);
  $('#pl-shuffle', v).onclick = () => play(list, Math.floor(Math.random() * list.length), true);
  $('#pl-sort', v).onclick = (e) => {
    const opts = [[1, 'Más reciente primero'], [2, 'Más antiguo primero'], [3, 'Título A–Z']];
    if (!p) opts.unshift([0, 'Orden por defecto']);
    menu(e, opts.map(([k, l]) => ({ label: (!p && sort === k ? '✓ ' : '') + l, run: () => {
      if (p) {
        const tr = p.trackIds.map(byId).filter(Boolean);
        if (k === 1) tr.sort((a, b) => b.addedAt - a.addedAt); if (k === 2) tr.sort((a, b) => a.addedAt - b.addedAt); if (k === 3) tr.sort((a, b) => a.title.localeCompare(b.title, 'es'));
        p.trackIds = tr.map((t) => t.id); save();
      } else S.sorts[id] = k;
      render();
    } })));
  };
  if (p) $('#pl-more', v).onclick = (e) => menu(e, [
    { label: 'Cambiar nombre', icon: 'edit', run: async () => { const n = await askText('Cambiar nombre', 'Nombre', p.name); if (n) { p.name = n; save(); render(); } } },
    { label: 'Eliminar playlist', icon: 'trash', danger: true, run: async () => { if (await confirmBox(`¿Eliminar «${p.name}»?`, 'Las canciones siguen en tu biblioteca.')) { S.playlists = S.playlists.filter((x) => x !== p); save(); go('library'); } } },
  ]);
  bindRows(v, list, p ? p.id : null);
  if (p) enableDrag($('#rows', v), (from, to) => { const [m] = p.trackIds.splice(from, 1); p.trackIds.splice(to, 0, m); save(); render(); });
}

// Arrastrar una canción a una playlist de la barra lateral
document.addEventListener('dragstart', (e) => { const r = e.target.closest && e.target.closest('.track[data-id]'); if (r) e.dataTransfer.setData('text/ember-track', r.dataset.id); }, true);
$('#side-playlists').addEventListener('dragover', (e) => { const b = e.target.closest('button'); if (b && [...e.dataTransfer.types].includes('text/ember-track')) { e.preventDefault(); b.classList.add('drop'); } });
$('#side-playlists').addEventListener('dragleave', (e) => { const b = e.target.closest('button'); if (b) b.classList.remove('drop'); });
$('#side-playlists').addEventListener('drop', (e) => { const b = e.target.closest('button'); if (!b) return; b.classList.remove('drop'); const id = e.dataTransfer.getData('text/ember-track'); if (id) { e.preventDefault(); addToPlaylist(b.dataset.id, byId(id)); } });

// ------------------------------------------------------------------ pantalla del reproductor
function viewPlayer(v) {
  const t = cur();
  if (!t) { v.innerHTML = emptyBox('No suena nada', 'Elige algo de tu colección o descarga algo nuevo.', 'Ir a la colección'); $('#empty-btn', v).onclick = () => go('library'); return; }
  const el = media(); const x = byId(t.id) || t;
  const amb = AMB.track;
  v.innerHTML = `<div class="np">
    <div class="kicker">Reproduciendo${PL.queue.length > 1 ? ` · ${PL.index + 1} de ${PL.queue.length}` : ''}</div>
    ${t.isVideo ? `<div id="np-video"></div><div class="np-video-bar"><button class="btn ghost" id="np-full">${ic('fullscreen', 18)} Pantalla completa</button>
      <button class="btn ghost" id="np-pip">${ic('pip', 18)} Ventana flotante</button></div>`
      : `<div class="orb-wrap" style="width:300px;height:300px"><svg class="ring" viewBox="0 0 300 300"><circle cx="150" cy="150" r="142" fill="none" stroke="#2A3350" stroke-width="2"/>
        <circle id="np-ring" cx="150" cy="150" r="142" fill="none" stroke="#B9B6F7" stroke-width="2" stroke-linecap="round" transform="rotate(-90 150 150)" stroke-dasharray="892" stroke-dashoffset="892"/></svg>
        <div class="orb ${el.paused ? '' : 'breathe'}" id="np-orb" style="width:250px;height:250px"></div>
        <button class="orb-btn" id="np-play" style="width:72px;height:72px">${ic(el.paused ? 'play' : 'pause', 30)}</button></div>`}
    <div class="np-title">${esc(t.title)}</div>
    <div class="row"><span class="sub">${esc(t.artist)}</span><button class="icon-btn ${x.liked ? 'on' : ''}" id="np-like">${ic(x.liked ? 'heartFill' : 'heart', 18)}</button></div>
    <div class="settings-list">
      <div class="set-row" id="np-speed"><span class="ic">${ic('speed', 20)}</span><span class="grow">Velocidad</span><span class="val">${speedLabel(PL.speed)}</span></div>
      <div class="chips hidden" id="np-speeds" style="padding:10px 4px">${SPEEDS.map((s) => `<button class="chip ${s === PL.speed ? 'on' : ''}" data-s="${s}">${speedLabel(s)}</button>`).join('')}</div>
      <div class="set-row" id="np-timerrow"><span class="ic">${ic('timer', 20)}</span><span class="grow">Apagar en</span><span class="val" id="np-timer">${timerLabel() || 'No'}</span></div>
      <div class="set-row" id="np-amb"><span class="ic">${ic('wave', 20)}</span><span class="grow">Ruido de fondo${amb ? ` · <span class="sub">${esc(amb.title)}</span>` : ''}</span>
        <span class="val">${amb ? Math.round(AMB.volume * 100) + ' %' : 'Elegir'}</span>
        <div class="switch ${amb && !ambEl.paused ? 'on' : ''}" id="np-ambsw" style="padding:0 0 0 10px"><div class="tog"></div></div></div>
      ${amb ? `<div style="padding:10px 4px">
        <div class="row"><span class="sub" style="width:80px">Principal</span><input type="range" id="np-vmain" min="0" max="100" value="${Math.round((S.settings.mainVolume ?? 1) * 100)}" style="flex:1"></div>
        <div class="row"><span class="sub" style="width:80px">Fondo</span><input type="range" id="np-vamb" min="0" max="100" value="${Math.round(AMB.volume * 100)}" style="flex:1"></div>
        <div class="switch ${AMB.linked ? 'on' : ''}" id="np-linked"><div class="tog"></div><span class="sub">Pausar junto con la principal</span></div>
        <div class="row"><button class="btn ghost" id="np-ambchange">Cambiar sonido</button><button class="btn ghost" id="np-ambclear">Quitar</button></div></div>` : ''}
    </div></div>`;
  if (t.isVideo) {
    const box = $('#np-video', v); box.appendChild(videoEl);
    videoEl.style.cssText = 'width:min(860px,100%);aspect-ratio:16/9;background:#000;border-radius:22px;display:block';
    videoEl.onclick = toggle;
    $('#np-full', v).onclick = () => videoEl.requestFullscreen().catch(() => {});
    $('#np-pip', v).onclick = () => videoEl.requestPictureInPicture().catch(() => toast('Tu equipo no permite la ventana flotante'));
  } else $('#np-play', v).onclick = toggle;
  $('#np-like', v).onclick = () => toggleLike(t);
  $('#np-speed', v).onclick = () => $('#np-speeds', v).classList.toggle('hidden');
  $$('#np-speeds .chip', v).forEach((c) => c.onclick = () => setSpeed(+c.dataset.s));
  $('#np-timerrow', v).onclick = (e) => timerMenu(e);
  $('#np-amb', v).onclick = (e) => { if (e.target.closest('#np-ambsw')) return; if (!AMB.track) pickTrack('Ruido de fondo', 'Sonará en bucle a la vez que lo que escuchas.', setAmbient); };
  $('#np-ambsw', v).onclick = () => { if (!AMB.track) return pickTrack('Ruido de fondo', 'Sonará en bucle a la vez que lo que escuchas.', setAmbient); if (ambEl.paused) ambEl.play(); else ambEl.pause(); setTimeout(render, 50); };
  if (amb) {
    const vm = $('#np-vmain', v), va = $('#np-vamb', v); rangeFill(vm); rangeFill(va);
    vm.oninput = () => { rangeFill(vm); S.settings.mainVolume = vm.value / 100; audioEl.volume = videoEl.volume = vm.value / 100; const pv = $('#pb-vol'); if (pv) { pv.value = vm.value; rangeFill(pv); } };
    vm.onchange = saveSettings;
    va.oninput = () => { rangeFill(va); AMB.volume = va.value / 100; ambEl.volume = AMB.volume; };
    $('#np-linked', v).onclick = () => { AMB.linked = !AMB.linked; render(); };
    $('#np-ambchange', v).onclick = () => pickTrack('Ruido de fondo', 'Sonará en bucle a la vez que lo que escuchas.', setAmbient);
    $('#np-ambclear', v).onclick = clearAmbient;
  }
  updateNowPlaying();
}
function updateNowPlaying() {
  const ring = $('#np-ring'); const el = media();
  if (ring && el.duration) ring.setAttribute('stroke-dashoffset', String(892 * (1 - el.currentTime / el.duration)));
  const orb = $('#np-orb'); if (orb) orb.classList.toggle('breathe', !el.paused);
  const b = $('#np-play'); if (b) { const want = el.paused ? 'play' : 'pause'; if (b.dataset.s !== want) { b.dataset.s = want; b.innerHTML = ic(want, 30); } }
}
// Al salir de la vista del reproductor, el vídeo vuelve a su soporte oculto (sigue sonando)
const _render = render;
render = function () { if (S.view !== 'player' && videoEl.parentElement !== videoHolder) { videoHolder.appendChild(videoEl); } _render(); };

// ------------------------------------------------------------------ descargador
async function analyze() {
  let u = ED.url.trim(); if (!u) return;
  if (!/^https?:\/\//.test(u)) u = 'https://' + u;
  ED.url = u; ED.analyzing = true; ED.error = null; ED.info = null; if (S.view === 'download') render();
  try {
    const i = await E.info(u);
    Object.assign(ED, { info: i, title: i.title, artist: i.artist, trim: false, start: 0, end: i.durationSec, kind: guessKind(i.title, i.durationSec, false) });
    if (!i.hasVideo && ED.format.startsWith('video')) ED.format = 'mp3_high';
  } catch (e) { ED.error = String(e.message || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, ''); }
  ED.analyzing = false; if (S.view === 'download') render();
}
function startDownload() {
  const i = ED.info; if (!i) return;
  const dur = i.durationSec;
  const spec = { jobId: uid(), url: i.url, title: ED.title.trim() || i.title, artist: ED.artist.trim(), format: ED.format,
    startSec: ED.trim && dur && ED.start > 0 ? Math.floor(ED.start) : null, endSec: ED.trim && dur && ED.end < dur ? Math.ceil(ED.end) : null,
    addToLibrary: ED.addToLibrary, playlistId: ED.addToLibrary ? ED.playlistId : null, saveToDevice: ED.saveToDevice, thumbnail: i.thumbnail,
    kind: ED.format.startsWith('video') ? 'video' : ED.kind };
  const job = { id: spec.jobId, spec, status: 'En cola…', progress: -1, state: 'running', trackId: null };
  S.jobs.unshift(job); toast('Descargando «' + spec.title + '»');
  Object.assign(ED, { url: '', info: null, error: null, trim: false });
  render();
  E.download(spec).then((r) => {
    if (spec.addToLibrary) {
      const t = { id: r.trackId, title: spec.title, artist: spec.artist, file: r.file, cover: r.cover || spec.thumbnail, durationMs: r.durationMs,
        isVideo: spec.format.startsWith('video'), sourceUrl: spec.url, addedAt: Date.now(), liked: false, plays: 0, device: r.device, category: spec.kind };
      S.tracks.unshift(t); job.trackId = t.id;
      if (spec.playlistId) { const p = S.playlists.find((x) => x.id === spec.playlistId); if (p) p.trackIds.push(t.id); }
      save();
    }
    job.state = 'done'; job.progress = 100;
    job.status = 'Listo · ' + [spec.addToLibrary ? (spec.playlistId ? 'en la playlist' : 'en Ember') : null, spec.saveToDevice ? (spec.format.startsWith('video') ? 'en Vídeos/Ember' : 'en Música/Ember') : null].filter(Boolean).join(' y ');
    new Notification('Ember', { body: '✓ ' + spec.title, silent: true });
    refreshJobs(); renderSidebar();
  }).catch((e) => {
    const msg = String(e.message || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, '');
    job.state = msg === 'Cancelado' ? 'canceled' : 'error'; job.status = msg; refreshJobs(); renderSidebar();
  });
}
E.onDownloadEvent((d) => {
  const j = S.jobs.find((x) => x.id === d.id); if (!j || j.state !== 'running') return;
  if (d.status) j.status = d.status; if (d.progress !== undefined) j.progress = d.progress;
  refreshJobs();
});
function jobsHtml() {
  return S.jobs.map((j) => `<div class="track" style="border:1px solid var(--border);margin-bottom:8px;border-radius:16px">
    ${coverHtml({ title: j.spec.title, cover: j.spec.thumbnail, isVideo: j.spec.format.startsWith('video') }, 50, 12)}
    <div class="grow"><div class="t-title">${esc(j.spec.title)}</div>
      <div class="t-sub">${j.spec.format.startsWith('video') ? 'Vídeo' : 'MP3'}${j.spec.startSec != null || j.spec.endSec != null ? ` · ✂ ${fmt((j.spec.startSec || 0) * 1000)}–${j.spec.endSec != null ? fmt(j.spec.endSec * 1000) : 'fin'}` : ''}</div>
      <div class="t-sub" style="color:${j.state === 'done' ? '#8FE3B5' : j.state === 'error' ? 'var(--danger)' : 'var(--soft)'}">${esc(j.status)}</div>
      ${j.state === 'running' ? `<div class="progress ${j.progress < 0 ? 'indet' : ''}" style="margin-top:6px"><div style="width:${Math.max(2, j.progress)}%"></div></div>` : ''}</div>
    ${j.state === 'running' ? `<button class="icon-btn" data-cancel="${j.id}" title="Cancelar">${ic('close', 18)}</button>`
      : j.state === 'done' && j.trackId ? `<button class="icon-btn" data-play="${j.trackId}" title="Reproducir">${ic('play', 18)}</button>`
      : j.state !== 'done' ? `<button class="btn ghost" data-retry="${j.id}">Reintentar</button>` : ''}</div>`).join('');
}
function refreshJobs() {
  const box = $('#jobs'); if (!box) return;
  box.innerHTML = jobsHtml();
  $$('[data-cancel]', box).forEach((b) => b.onclick = () => E.cancel(b.dataset.cancel));
  $$('[data-play]', box).forEach((b) => b.onclick = () => { const t = byId(b.dataset.play); if (t) play([t]); });
  $$('[data-retry]', box).forEach((b) => b.onclick = () => {
    const j = S.jobs.find((x) => x.id === b.dataset.retry);
    ED.info = { url: j.spec.url, title: j.spec.title, artist: j.spec.artist, durationSec: 0, thumbnail: j.spec.thumbnail, hasVideo: true, site: '' };
    Object.assign(ED, { title: j.spec.title, artist: j.spec.artist, format: j.spec.format, kind: j.spec.kind, addToLibrary: j.spec.addToLibrary, saveToDevice: j.spec.saveToDevice, playlistId: j.spec.playlistId });
    startDownload();
  });
}
function viewDownload(v) {
  const i = ED.info;
  const fmts = [['mp3_high', 'MP3 · Alta'], ['mp3_light', 'MP3 · 128 kbps'], ['video_1080', 'Vídeo · 1080p'], ['video_720', 'Vídeo · 720p'], ['video_480', 'Vídeo · 480p']];
  const dur = i ? i.durationSec : 0;
  v.innerHTML = `<div class="kicker">Descargador</div><h1>Descargar</h1><div class="spacer"></div>
    <div class="panel"><div class="row"><input class="field grow" id="dl-url" placeholder="https://youtube.com/…" value="${esc(ED.url)}">
      <button class="btn" id="dl-paste">${ic('paste', 18)} Pegar</button><button class="btn primary" id="dl-go" ${ED.analyzing ? 'disabled' : ''}>${ED.analyzing ? 'Leyendo…' : 'Analizar'}</button></div>
      <div class="row" style="margin-top:12px;justify-content:space-between"><span class="sub">YouTube, SoundCloud, Instagram, TikTok, X, Vimeo, Bandcamp, podcasts y cientos más.</span>
      <button class="btn ghost" id="dl-imp">${ic('upload', 18)} Importar del PC</button></div>
      ${ED.error ? `<div style="color:var(--danger);margin-top:12px">${esc(ED.error)}</div>` : ''}
      ${ED.analyzing ? '<div class="progress indet" style="margin-top:14px"><div></div></div>' : ''}</div>
    ${i ? `<div class="spacer"></div><div class="panel"><div class="row" style="gap:20px;align-items:flex-start;flex-wrap:wrap">
      <div style="width:280px;aspect-ratio:16/9;border-radius:16px;background:var(--elevated) center/cover;${i.thumbnail ? `background-image:url('${esc(i.thumbnail)}')` : ''}"></div>
      <div class="grow" style="min-width:300px"><div class="kicker">Editar antes de descargar${dur ? ' · ' + fmt(dur * 1000) : ''}${i.site ? ' · ' + esc(i.site) : ''}</div>
        <label class="lbl">Título</label><input class="field" id="ed-title" value="${esc(ED.title)}">
        <label class="lbl">Artista</label><input class="field" id="ed-artist" value="${esc(ED.artist)}"></div></div>
      <label class="lbl">Formato</label><div class="chips">${fmts.filter(([k]) => i.hasVideo || !k.startsWith('video')).map(([k, l]) => `<button class="chip ${ED.format === k ? 'on' : ''}" data-fmt="${k}">${l}</button>`).join('')}</div>
      ${ED.format.startsWith('video') ? '' : `<label class="lbl">Tipo</label><div class="chips">${['music', 'podcast', 'audiobook'].map((k) => `<button class="chip ${ED.kind === k ? 'on' : ''}" data-kind="${k}">${KINDS[k]}</button>`).join('')}</div>`}
      ${dur ? `<div class="switch ${ED.trim ? 'on' : ''}" id="ed-trim" style="margin-top:12px"><div class="tog"></div><div><div>Recortar el clip</div><div class="sub">Descarga solo el fragmento que elijas</div></div></div>
        ${ED.trim ? `<div class="row" style="gap:16px"><span class="sub" style="width:50px">Inicio</span><input type="range" id="ed-start" min="0" max="${dur}" value="${ED.start}" style="flex:1"><b id="ed-start-l" style="width:70px;font-weight:400">${fmt(ED.start * 1000)}</b></div>
          <div class="row" style="gap:16px"><span class="sub" style="width:50px">Fin</span><input type="range" id="ed-end" min="0" max="${dur}" value="${ED.end}" style="flex:1"><b id="ed-end-l" style="width:70px;font-weight:400">${fmt(ED.end * 1000)}</b></div>
          <div class="sub" style="color:var(--accent)" id="ed-len">Duración del clip: ${fmt((ED.end - ED.start) * 1000)}</div>` : ''}` : ''}
      <label class="lbl">Destino</label>
      <div class="switch ${ED.addToLibrary ? 'on' : ''}" id="ed-lib"><div class="tog"></div><div><div>Añadir a Ember</div><div class="sub">Para escucharlo aquí y en tus playlists</div></div></div>
      ${ED.addToLibrary ? `<div class="chips" style="margin:0 0 6px 56px"><button class="chip ${!ED.playlistId ? 'on' : ''}" data-pl="">Sin playlist</button>${S.playlists.map((p) => `<button class="chip ${ED.playlistId === p.id ? 'on' : ''}" data-pl="${p.id}">${esc(p.name)}</button>`).join('')}<button class="chip" id="ed-newpl">+ Nueva</button></div>` : ''}
      <div class="switch ${ED.saveToDevice ? 'on' : ''}" id="ed-dev"><div class="tog"></div><div><div>Guardar en el PC</div><div class="sub">En ${ED.format.startsWith('video') ? 'Vídeos' : 'Música'}\\Ember, visible en otras apps</div></div></div>
      <div style="margin-top:16px"><button class="btn primary" id="ed-go" ${ED.addToLibrary || ED.saveToDevice ? '' : 'disabled'}>${ic('download', 18)} ${ED.addToLibrary || ED.saveToDevice ? 'Descargar' : 'Elige al menos un destino'}</button></div></div>` : ''}
    ${S.jobs.length ? `<div class="spacer"></div><div class="row"><div class="kicker grow">Descargas</div><button class="btn ghost" id="dl-clear">Limpiar terminadas</button></div><div class="spacer"></div><div id="jobs"></div>` : '<div id="jobs"></div>'}
    <div class="spacer"></div><div class="row"><span class="sub grow">Motor: yt-dlp ${esc(ED.engine || '…')}</span><button class="btn ghost" id="dl-upd">${ED.updating ? 'Actualizando…' : 'Actualizar motor'}</button></div>`;
  const url = $('#dl-url', v);
  url.oninput = () => { ED.url = url.value; ED.error = null; };
  url.onkeydown = (e) => { if (e.key === 'Enter') analyze(); };
  $('#dl-go', v).onclick = analyze;
  $('#dl-paste', v).onclick = async () => { const t = await E.readClipboard(); const m = (t || '').match(/https?:\/\/\S+/); if (m) { ED.url = m[0]; analyze(); } else toast('No hay ningún enlace en el portapapeles'); };
  $('#dl-imp', v).onclick = importPick;
  $('#dl-upd', v).onclick = async () => { if (ED.updating) return; ED.updating = true; render(); const msg = await E.updateEngine(); ED.updating = false; ED.engine = await E.engineVersion(); toast(msg); render(); };
  if ($('#dl-clear', v)) $('#dl-clear', v).onclick = () => { S.jobs = S.jobs.filter((j) => j.state === 'running'); render(); };
  if (i) {
    $('#ed-title', v).oninput = (e) => (ED.title = e.target.value);
    $('#ed-artist', v).oninput = (e) => (ED.artist = e.target.value);
    $$('[data-fmt]', v).forEach((c) => c.onclick = () => { ED.format = c.dataset.fmt; render(); });
    $$('[data-kind]', v).forEach((c) => c.onclick = () => { ED.kind = c.dataset.kind; render(); });
    $$('[data-pl]', v).forEach((c) => c.onclick = () => { ED.playlistId = c.dataset.pl || null; render(); });
    if ($('#ed-newpl', v)) $('#ed-newpl', v).onclick = async () => { const n = await askText('Nueva playlist', 'Nombre', '', 'Crear'); if (n) { ED.playlistId = createPlaylist(n).id; render(); } };
    if ($('#ed-trim', v)) $('#ed-trim', v).onclick = () => { ED.trim = !ED.trim; if (ED.trim && ED.end <= ED.start) { ED.start = 0; ED.end = dur; } render(); };
    const st = $('#ed-start', v), en = $('#ed-end', v);
    if (st) {
      const upd = () => { rangeFill(st); rangeFill(en); $('#ed-start-l').textContent = fmt(ED.start * 1000); $('#ed-end-l').textContent = fmt(ED.end * 1000); $('#ed-len').textContent = 'Duración del clip: ' + fmt((ED.end - ED.start) * 1000); };
      st.oninput = () => { ED.start = Math.min(+st.value, ED.end - 1); st.value = ED.start; upd(); };
      en.oninput = () => { ED.end = Math.max(+en.value, ED.start + 1); en.value = ED.end; upd(); };
      upd();
    }
    $('#ed-lib', v).onclick = () => { ED.addToLibrary = !ED.addToLibrary; render(); };
    $('#ed-dev', v).onclick = () => { ED.saveToDevice = !ED.saveToDevice; render(); };
    $('#ed-go', v).onclick = startDownload;
  }
  refreshJobs();
  if (!ED.engine) E.engineVersion().then((x) => { ED.engine = x || 'no encontrado'; if (S.view === 'download') { const s = $('#view .sub.grow'); if (s) s.textContent = 'Motor: yt-dlp ' + ED.engine; } });
}

// ------------------------------------------------------------------ ajustes
const ZOOMS = [[0.9, 'Pequeña'], [1, 'Normal'], [1.15, 'Grande'], [1.3, 'Muy grande']];
function applyZoom() { document.documentElement.style.setProperty('--fs', 1); document.body.style.zoom = S.settings.zoom || 1; }
async function viewSettings(v) {
  v.innerHTML = `<div class="kicker">Ember</div><h1>Ajustes</h1><div class="spacer"></div>
    <div class="panel"><div class="kicker" style="color:var(--accent)">Texto</div><label class="lbl">Tamaño de letra</label>
      <div class="chips">${ZOOMS.map(([z, l]) => `<button class="chip ${(S.settings.zoom || 1) === z ? 'on' : ''}" data-z="${z}">${l}</button>`).join('')}</div></div>
    <div class="spacer"></div><div class="panel"><div class="kicker" style="color:var(--accent)">Vídeo</div>
      <div class="switch ${S.settings.videoPlayerOnStart !== false ? 'on' : ''}" id="st-vid"><div class="tog"></div><div><div>Abrir el reproductor al empezar un vídeo</div><div class="sub">Desde allí, pantalla completa o ventana flotante</div></div></div></div>
    <div class="spacer"></div><div class="panel"><div class="kicker" style="color:var(--accent)">Descargas</div>
      <div class="row" style="margin-top:10px"><div class="grow"><div>Motor de descargas</div><div class="sub" id="st-eng">yt-dlp ${esc(ED.engine || '…')}</div></div>
      <button class="btn ghost" id="st-upd">Actualizar</button></div></div>
    <div class="spacer"></div><div class="panel"><div class="kicker" style="color:var(--accent)">Datos</div>
      <div class="row" style="margin-top:10px"><div class="grow"><div>Carpeta de Ember</div><div class="sub">Tus descargas, portadas y biblioteca</div></div><button class="btn ghost" id="st-open">${ic('folder', 18)} Abrir</button></div></div>
    <div class="spacer"></div><div class="row"><img src="assets/logo_app.png" style="width:48px;height:48px;border-radius:14px"><div><div>Ember para Windows</div><div class="sub" id="st-ver"></div></div></div>
    <div class="spacer"></div><div class="sub">Atajos: Espacio = reproducir/pausa · ← / → = 15 s · Ctrl+V en Descargar = pegar enlace</div>`;
  $$('[data-z]', v).forEach((c) => c.onclick = () => { S.settings.zoom = +c.dataset.z; applyZoom(); saveSettings(); render(); });
  $('#st-vid', v).onclick = () => { S.settings.videoPlayerOnStart = S.settings.videoPlayerOnStart === false; saveSettings(); render(); };
  $('#st-upd', v).onclick = async () => { toast('Actualizando…'); toast(await E.updateEngine()); ED.engine = await E.engineVersion(); render(); };
  $('#st-open', v).onclick = () => E.openDataFolder();
  $('#st-ver', v).textContent = 'Versión ' + (await E.version());
  if (!ED.engine) { ED.engine = await E.engineVersion(); const s = $('#st-eng'); if (s) s.textContent = 'yt-dlp ' + (ED.engine || 'no encontrado'); }
}

// ------------------------------------------------------------------ teclado
document.addEventListener('keydown', (e) => {
  const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if (e.key === 'Escape') { closeMenus(); const o = $('#overlay'); if (!o.classList.contains('hidden')) { o.classList.add('hidden'); o.innerHTML = ''; } }
  if (typing) return;
  if (e.code === 'Space') { e.preventDefault(); toggle(); }
  if (e.key === 'ArrowLeft') skip(-15);
  if (e.key === 'ArrowRight') skip(15);
  if (e.ctrlKey && e.key.toLowerCase() === 'v' && S.view === 'download') { E.readClipboard().then((t) => { const m = (t || '').match(/https?:\/\/\S+/); if (m) { ED.url = m[0]; analyze(); } }); }
});

// ------------------------------------------------------------------ inicio
(async function init() {
  const lib = await E.loadLibrary();
  S.tracks = lib.tracks || []; S.playlists = lib.playlists || [];
  S.settings = Object.assign({ zoom: 1, mainVolume: 1 }, await E.loadSettings());
  applyZoom();
  audioEl.volume = videoEl.volume = S.settings.mainVolume;
  buildBar(); render();
})();
