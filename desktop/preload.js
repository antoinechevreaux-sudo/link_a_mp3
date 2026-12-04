// Puente seguro entre la interfaz y el proceso principal
const { contextBridge, ipcRenderer, webUtils } = require('electron');
const { pathToFileURL } = require('url');

contextBridge.exposeInMainWorld('ember', {
  loadLibrary: () => ipcRenderer.invoke('lib:load'),
  saveLibrary: (d) => ipcRenderer.invoke('lib:save', d),
  loadSettings: () => ipcRenderer.invoke('settings:load'),
  saveSettings: (d) => ipcRenderer.invoke('settings:save', d),
  paths: () => ipcRenderer.invoke('paths'),
  version: () => ipcRenderer.invoke('app:version'),
  readClipboard: () => ipcRenderer.invoke('clipboard:read'),
  showInFolder: (p) => ipcRenderer.invoke('shell:show', p),
  openDataFolder: () => ipcRenderer.invoke('shell:openData'),
  deleteFiles: (files) => ipcRenderer.invoke('file:delete', files),
  saveToDevice: (o) => ipcRenderer.invoke('file:saveToDevice', o),
  engineVersion: () => ipcRenderer.invoke('engine:version'),
  updateEngine: () => ipcRenderer.invoke('engine:update'),
  info: (url) => ipcRenderer.invoke('dl:info', url),
  download: (spec) => ipcRenderer.invoke('dl:start', spec),
  cancel: (id) => ipcRenderer.invoke('dl:cancel', id),
  onDownloadEvent: (cb) => ipcRenderer.on('dl:event', (_e, d) => cb(d)),
  importPick: () => ipcRenderer.invoke('import:pick'),
  importFiles: (files) => ipcRenderer.invoke('import:paths', files.map((f) => webUtils.getPathForFile(f)).filter(Boolean)),
  fileUrl: (p) => (p ? pathToFileURL(p).href : null),
});
