const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('synthDeck', {
  // Settings & Window
  getInitState: () => ipcRenderer.invoke('app:init'),
  updateSettings: (patch) => ipcRenderer.invoke('app:update-settings', patch),
  setWindowMode: (mode, withLeftPanel) => ipcRenderer.invoke('window:set-mode', mode, withLeftPanel),
  minimizeToTray: () => ipcRenderer.invoke('window:hide'),
  closeApp: () => ipcRenderer.invoke('app:quit'),
  openExternal: (url) => ipcRenderer.invoke('app:open-external', url),
  copyText: (text) => ipcRenderer.invoke('app:copy-text', text),

  // Spotify Auth
  connectSpotify: (clientId) => ipcRenderer.invoke('spotify:connect', clientId),
  disconnectSpotify: () => ipcRenderer.invoke('spotify:disconnect'),

  // Spotify Playback & Library
  getPlayback: () => ipcRenderer.invoke('spotify:playback'),
  getDevices: () => ipcRenderer.invoke('spotify:devices'),
  transferPlayback: (deviceId) => ipcRenderer.invoke('spotify:transfer', deviceId),
  play: (uri) => ipcRenderer.invoke('spotify:play', uri || null),
  addToQueue: (uri) => ipcRenderer.invoke('spotify:queue', uri),
  getRecommendations: (payload) => ipcRenderer.invoke('spotify:recommendations', payload),
  detectGenre: (payload) => ipcRenderer.invoke('spotify:detect-genre', payload),
  getWrapped: (timeRange, forceRefresh) =>
    ipcRenderer.invoke('spotify:wrapped', timeRange, Boolean(forceRefresh)),
  playArtist: (artistName) => ipcRenderer.invoke('spotify:play-artist', artistName),
  pause: () => ipcRenderer.invoke('spotify:pause'),
  next: () => ipcRenderer.invoke('spotify:next'),
  previous: () => ipcRenderer.invoke('spotify:previous'),
  seek: (positionMs) => ipcRenderer.invoke('spotify:seek', positionMs),
  setVolume: (percent) => ipcRenderer.invoke('spotify:volume', percent),
  setShuffle: (state) => ipcRenderer.invoke('spotify:shuffle', state),
  setRepeat: (state) => ipcRenderer.invoke('spotify:repeat', state),
  isTrackSaved: (trackId, trackUri) => ipcRenderer.invoke('spotify:is-saved', trackId, trackUri),
  setTrackSaved: (trackId, trackUri, saved) =>
    ipcRenderer.invoke('spotify:set-saved', trackId, trackUri, saved),

  // Main -> Renderer events (e.g. tray controls)
  onTrayAction: (callback) => {
    const listener = (_event, action) => callback(action);
    ipcRenderer.on('tray:action', listener);
    return () => ipcRenderer.removeListener('tray:action', listener);
  },
});
