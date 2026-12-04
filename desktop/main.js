// Ember para Windows — proceso principal (ventana, archivos, yt-dlp y ffmpeg)
const { app, BrowserWindow, ipcMain, dialog, shell, clipboard, nativeTheme } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn, execFile } = require('child_process');
const crypto = require('crypto');

const IS_WIN = process.platform === 'win32';
const EXE = IS_WIN ? '.exe' : '';
let win = null;

// ---------------------------------------------------------------- rutas
const DATA = () => path.join(app.getPath('userData'), 'ember');
const MEDIA = () => path.join(DATA(), 'media');
const COVERS = () => path.join(DATA(), 'portadas');
const BIN = () => path.join(DATA(), 'bin');
const LIB_FILE = () => path.join(DATA(), 'biblioteca.json');
const SETTINGS_FILE = () => path.join(DATA(), 'ajustes.json');
const tool = (name) => path.join(BIN(), name + EXE);

function ensureDirs() {
  for (const d of [DATA(), MEDIA(), COVERS(), BIN()]) fs.mkdirSync(d, { recursive: true });
}

/** Copia yt-dlp, ffmpeg, ffprobe y QuickJS a una carpeta con permiso de escritura (para poder actualizar yt-dlp). */
function ensureTools() {
  const src = app.isPackaged ? path.join(process.resourcesPath, 'bin') : path.join(__dirname, 'bin');
  if (!fs.existsSync(src)) return;
  for (const f of fs.readdirSync(src)) {
    const dst = path.join(BIN(), f);
    const s = fs.statSync(path.join(src, f));
    // yt-dlp se actualiza solo: no se sobrescribe si ya existe
    if (!fs.existsSync(dst) || (!f.startsWith('yt-dlp') && fs.statSync(dst).size !== s.size)) {
      fs.copyFileSync(path.join(src, f), dst);
    }
  }
}

// ---------------------------------------------------------------- ventana
function createWindow() {
  win = new BrowserWindow({
    width: 1240, height: 820, minWidth: 920, minHeight: 620,
    backgroundColor: '#0D1220',
    title: 'Ember',
    icon: path.join(__dirname, 'build', 'icon.png'),
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#0D1220', symbolColor: '#B3BACC', height: 38 },
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: false },
  });
  win.setMenuBarVisibility(false);
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
}

app.whenReady().then(() => {
  nativeTheme.themeSource = 'dark';
  ensureDirs();
  try { ensureTools(); } catch (e) { console.error(e); }
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { killAll(); app.quit(); });

// ---------------------------------------------------------------- datos
function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}
function writeJson(file, obj) {
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(obj));
  fs.renameSync(tmp, file);
}

ipcMain.handle('lib:load', () => readJson(LIB_FILE(), { tracks: [], playlists: [] }));
ipcMain.handle('lib:save', (_e, data) => { writeJson(LIB_FILE(), data); return true; });
ipcMain.handle('settings:load', () => readJson(SETTINGS_FILE(), {}));
ipcMain.handle('settings:save', (_e, data) => { writeJson(SETTINGS_FILE(), data); return true; });
ipcMain.handle('paths', () => ({ data: DATA(), media: MEDIA(), music: path.join(app.getPath('music'), 'Ember'), videos: path.join(app.getPath('videos'), 'Ember') }));
ipcMain.handle('clipboard:read', () => clipboard.readText());
ipcMain.handle('shell:show', (_e, p) => { if (p && fs.existsSync(p)) shell.showItemInFolder(p); else shell.openPath(DATA()); });
ipcMain.handle('shell:openData', () => shell.openPath(DATA()));
ipcMain.handle('app:version', () => app.getVersion());

ipcMain.handle('file:delete', (_e, files) => {
  for (const f of files || []) {
    try { if (f && (f.startsWith(MEDIA()) || f.startsWith(COVERS()))) fs.unlinkSync(f); } catch {}
  }
  return true;
});

function safeName(s) { return (s || 'Ember').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) || 'Ember'; }

function copyToDevice(file, title, isVideo) {
  const dir = path.join(app.getPath(isVideo ? 'videos' : 'music'), 'Ember');
  fs.mkdirSync(dir, { recursive: true });
  const ext = path.extname(file);
  let dst = path.join(dir, safeName(title) + ext);
  let n = 1;
  while (fs.existsSync(dst)) dst = path.join(dir, `${safeName(title)} (${n++})${ext}`);
  fs.copyFileSync(file, dst);
  return dst;
}
ipcMain.handle('file:saveToDevice', (_e, { file, title, isVideo }) => copyToDevice(file, title, isVideo));

// ---------------------------------------------------------------- procesos
const running = new Map(); // id -> proceso

function killTree(p) {
  if (!p || p.killed) return;
  if (IS_WIN) execFile('taskkill', ['/pid', String(p.pid), '/T', '/F'], () => {});
  else try { p.kill('SIGKILL'); } catch {}
}
function killAll() { for (const p of running.values()) killTree(p); running.clear(); }

function run(cmd, args, { onLine, id } = {}) {
  return new Promise((resolve) => {
    const p = spawn(cmd, args, { windowsHide: true, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
    if (id) running.set(id, p);
    let out = '', err = '';
    const handle = (buf, isErr) => {
      const s = buf.toString('utf8');
      if (isErr) err += s; else out += s;
      if (onLine) s.split(/\r?\n|\r/).forEach((l) => l.trim() && onLine(l));
    };
    p.stdout.on('data', (b) => handle(b, false));
    p.stderr.on('data', (b) => handle(b, true));
    p.on('error', (e) => { err += String(e); });
    p.on('close', (code) => { if (id) running.delete(id); resolve({ code, out, err }); });
  });
}

function commonArgs() {
  const a = ['--no-warnings', '--retries', '5', '--fragment-retries', '5'];
  if (fs.existsSync(tool('qjs'))) a.push('--js-runtimes', 'quickjs:' + tool('qjs'), '--remote-components', 'ejs:github');
  if (fs.existsSync(tool('ffmpeg'))) a.push('--ffmpeg-location', BIN());
  return a;
}

function friendly(text) {
  const t = (text || '').toLowerCase();
  const line = (text || '').split(/\r?\n/).reverse().find((l) => l.includes('ERROR')) || (text || '').trim().split(/\r?\n/).pop() || '';
  if (t.includes('unsupported url')) return 'Este sitio no es compatible';
  if (t.includes('getaddrinfo') || t.includes('unable to resolve') || t.includes('failed to resolve')) return 'Sin conexión a internet';
  if (t.includes('private video') || t.includes('sign in')) return 'El contenido es privado o pide iniciar sesión';
  if (t.includes('http error 403')) return 'El sitio ha bloqueado la descarga (403). Prueba a actualizar el motor.';
  if (t.includes('enoent')) return 'Falta el motor de descargas (yt-dlp). Reinstala Ember.';
  return line.replace(/^.*ERROR:\s*/, '').slice(0, 220) || 'Error desconocido';
}

// ---------------------------------------------------------------- motor yt-dlp
ipcMain.handle('engine:version', async () => {
  const r = await run(tool('yt-dlp'), ['--version']);
  return r.code === 0 ? r.out.trim() : null;
});
ipcMain.handle('engine:update', async () => {
  const r = await run(tool('yt-dlp'), ['-U']);
  if (r.code !== 0) return 'No se pudo actualizar: ' + friendly(r.err || r.out);
  return /up to date|actualizado/i.test(r.out) ? 'El motor ya estaba al día' : 'Motor actualizado';
});

ipcMain.handle('dl:info', async (_e, url) => {
  const r = await run(tool('yt-dlp'), ['-J', '--no-playlist', ...commonArgs(), url]);
  if (r.code !== 0) throw new Error(friendly(r.err || r.out));
  const v = JSON.parse(r.out);
  const formats = v.formats || [];
  return {
    url: v.webpage_url || url,
    title: (v.title || v.fulltitle || 'Sin título').trim(),
    artist: (v.artist || v.uploader || v.channel || v.extractor_key || '').replace(/ - Topic$/, '').trim(),
    durationSec: Math.round(v.duration || 0),
    thumbnail: v.thumbnail || null,
    site: v.extractor_key || '',
    hasVideo: formats.length === 0 || formats.some((f) => (f.vcodec || 'none') !== 'none'),
  };
});

function lit(s) { return (s || '').replace(/:/g, ' -').replace(/%/g, '%%').replace(/\n/g, ' ').trim(); }

ipcMain.handle('dl:start', async (e, spec) => {
  const id = spec.jobId;
  const send = (data) => { if (!e.sender.isDestroyed()) e.sender.send('dl:event', { id, ...data }); };
  const tmp = path.join(app.getPath('temp'), 'ember-' + id);
  fs.mkdirSync(tmp, { recursive: true });
  const a = [];
  if (spec.format.startsWith('mp3')) {
    a.push('-f', 'ba/b', '-x', '--audio-format', 'mp3', '--audio-quality', spec.format === 'mp3_light' ? '128K' : '0', '--embed-thumbnail');
  } else {
    const h = spec.format === 'video_1080' ? 1080 : spec.format === 'video_720' ? 720 : 480;
    a.push('-f', `bv*[height<=${h}][vcodec^=avc1]+ba[ext=m4a]/bv*[height<=${h}][ext=mp4]+ba[ext=m4a]/b[height<=${h}][ext=mp4]/bv*[height<=${h}]+ba/b`,
      '--merge-output-format', 'mp4');
  }
  if (spec.startSec != null || spec.endSec != null) {
    a.push('--download-sections', `*${spec.startSec || 0}-${spec.endSec != null ? spec.endSec : 'inf'}`, '--force-keyframes-at-cuts');
  }
  if (spec.title) a.push('--parse-metadata', `${lit(spec.title)}%(none|)s:(?P<meta_title>.+)`);
  if (spec.artist) a.push('--parse-metadata', `${lit(spec.artist)}%(none|)s:(?P<meta_artist>.+)`);
  a.push('--write-thumbnail', '--convert-thumbnails', 'jpg', '--embed-metadata', '--no-playlist', '--no-mtime', '--no-part', '--newline',
    '-o', path.join(tmp, 'media.%(ext)s'), '-o', 'thumbnail:' + path.join(tmp, 'cover.%(ext)s'), ...commonArgs(), spec.url);

  send({ status: 'Conectando…', progress: -1 });
  const trimmed = spec.startSec != null || spec.endSec != null;
  const r = await run(tool('yt-dlp'), a, {
    id,
    onLine: (l) => {
      if (l.startsWith('[ExtractAudio]')) send({ status: 'Convirtiendo a MP3…', progress: -1 });
      else if (l.startsWith('[Merger]')) send({ status: 'Uniendo vídeo y audio…', progress: -1 });
      else if (l.startsWith('[EmbedThumbnail]')) send({ status: 'Añadiendo portada…' });
      const m = l.match(/^\[download\]\s+([\d.]+)%.*?(?:ETA\s+([\d:]+))?$/);
      if (m) send({ status: `Descargando ${Math.floor(+m[1])} %${m[2] ? ' · quedan ' + m[2] : ''}`, progress: +m[1] });
      else if (trimmed) { const t = l.match(/time=(\d+:\d+:\d+)/); if (t) send({ status: 'Descargando el recorte… ' + t[1] }); }
    },
  });
  if (r.code !== 0) {
    fs.rmSync(tmp, { recursive: true, force: true });
    throw new Error(r.code === null ? 'Cancelado' : friendly(r.err || r.out));
  }
  const files = fs.readdirSync(tmp);
  const want = spec.format.startsWith('mp3') ? ['.mp3'] : ['.mp4', '.mkv', '.webm'];
  const media = files.find((f) => f.startsWith('media.') && want.includes(path.extname(f).toLowerCase()));
  if (!media) { fs.rmSync(tmp, { recursive: true, force: true }); throw new Error('No se ha generado ningún archivo'); }
  const cover = files.find((f) => f.startsWith('cover.'));
  const trackId = crypto.randomUUID();
  const stored = path.join(MEDIA(), trackId + path.extname(media).toLowerCase());
  fs.copyFileSync(path.join(tmp, media), stored);
  let storedCover = null;
  if (cover) { storedCover = path.join(COVERS(), trackId + path.extname(cover)); fs.copyFileSync(path.join(tmp, cover), storedCover); }
  const durationMs = await probeDuration(stored);
  let device = null;
  if (spec.saveToDevice) device = copyToDevice(stored, spec.title, !spec.format.startsWith('mp3'));
  fs.rmSync(tmp, { recursive: true, force: true });
  if (!spec.addToLibrary) { try { fs.unlinkSync(stored); if (storedCover) fs.unlinkSync(storedCover); } catch {} }
  return { trackId, file: stored, cover: storedCover, durationMs, device };
});

ipcMain.handle('dl:cancel', (_e, id) => { killTree(running.get(id)); running.delete(id); return true; });

// ---------------------------------------------------------------- importar del PC
async function probe(file) {
  const r = await run(tool('ffprobe'), ['-v', 'error', '-show_entries', 'format=duration:format_tags=title,artist:stream=codec_type',
    '-of', 'json', file]);
  try {
    const j = JSON.parse(r.out);
    const tags = (j.format && j.format.tags) || {};
    const lower = Object.fromEntries(Object.entries(tags).map(([k, v]) => [k.toLowerCase(), v]));
    return {
      durationMs: Math.round(parseFloat(j.format.duration || '0') * 1000),
      title: lower.title, artist: lower.artist,
      hasVideo: (j.streams || []).some((s) => s.codec_type === 'video'),
    };
  } catch { return { durationMs: 0 }; }
}
async function probeDuration(file) { return (await probe(file)).durationMs; }

const VIDEO_EXT = ['.mp4', '.mkv', '.webm', '.mov', '.avi', '.m4v'];
async function importFile(src) {
  const id = crypto.randomUUID();
  const ext = path.extname(src).toLowerCase() || '.mp3';
  const dst = path.join(MEDIA(), id + ext);
  fs.copyFileSync(src, dst);
  const info = await probe(dst);
  const isVideo = VIDEO_EXT.includes(ext);
  let cover = path.join(COVERS(), id + '.jpg');
  const r = await run(tool('ffmpeg'), isVideo
    ? ['-y', '-v', 'error', '-ss', '1', '-i', dst, '-frames:v', '1', '-vf', 'scale=480:-2', cover]
    : ['-y', '-v', 'error', '-i', dst, '-an', '-frames:v', '1', cover]);
  if (r.code !== 0 || !fs.existsSync(cover)) cover = null;
  return {
    id, title: info.title || path.basename(src, path.extname(src)), artist: info.artist || 'Importado',
    file: dst, cover, durationMs: info.durationMs, isVideo,
  };
}
ipcMain.handle('import:pick', async () => {
  const res = await dialog.showOpenDialog(win, {
    title: 'Importar a Ember', properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'Audio y vídeo', extensions: ['mp3', 'm4a', 'aac', 'wav', 'flac', 'ogg', 'opus', 'wma', 'mp4', 'mkv', 'webm', 'mov', 'avi', 'm4v'] },
      { name: 'Todos los archivos', extensions: ['*'] },
    ],
  });
  if (res.canceled) return [];
  const out = [];
  for (const f of res.filePaths) { try { out.push(await importFile(f)); } catch {} }
  return out;
});
ipcMain.handle('import:paths', async (_e, paths) => {
  const out = [];
  for (const f of paths || []) { try { out.push(await importFile(f)); } catch {} }
  return out;
});
