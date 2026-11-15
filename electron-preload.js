const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopAPI', {
  isDesktop: true,
  selectPhotoFolder: () => ipcRenderer.invoke('select-photo-folder'),
  controlMediaPlayback: (action) => ipcRenderer.invoke('control-media-playback', action),
  setSystemVolume: (vol) => ipcRenderer.invoke('set-system-volume', vol),
  launchApp: (options) => ipcRenderer.invoke('launch-app', options),
  openUrl: (url) => ipcRenderer.invoke('open-url', url),
  getMediaInfo: () => ipcRenderer.invoke('get-media-info'),
  seekMedia: (seconds) => ipcRenderer.invoke('seek-media', seconds),
  minimizeWindow: () => ipcRenderer.invoke('window-minimize'),
  maximizeToggleWindow: () => ipcRenderer.invoke('window-maximize-toggle'),
  closeWindow: () => ipcRenderer.invoke('window-close'),
  isWindowMaximized: () => ipcRenderer.invoke('window-is-maximized'),
  setFullScreen: (flag) => ipcRenderer.invoke('window-set-fullscreen', flag),
  isFullScreen: () => ipcRenderer.invoke('window-is-fullscreen'),
  scanInstalledApps: () => ipcRenderer.invoke('scan-installed-apps'),
  browseExeFile: () => ipcRenderer.invoke('browse-exe-file'),
  onMaximizedState: (callback) => {
    const handler = (_event, state) => callback(state);
    ipcRenderer.on('window-maximized-state', handler);
    return () => ipcRenderer.removeListener('window-maximized-state', handler);
  }
});
