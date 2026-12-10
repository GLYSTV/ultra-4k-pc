const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('pc', {
  mpv: (url, titulo) => ipcRenderer.invoke('mpv', url, titulo),
  cerrarMpv: () => ipcRenderer.invoke('mpv-cerrar')
});
