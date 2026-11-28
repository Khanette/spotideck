const path = require('path');
const zlib = require('zlib');
const {
  app,
  BrowserWindow,
  ipcMain,
  shell,
  clipboard,
  Tray,
  Menu,
  nativeImage,
  screen,
} = require('electron');

const Store = require('./store');
const SpotifyClient = require('./spotify');

const BASE_WIDTH = 428;
const LEFT_PANEL_WIDTH = 292;

const WINDOW_HEIGHTS = {
  normal: 456,
  'normal-collapsed': 286,
  compact: 80,
  drawer: 536,
};

let mainWindow = null;
let tray = null;
let store = null;
let spotify = null;
let currentMode = 'normal';
let leftPanelOpen = false;
let currentScalePercent = 50;
let isQuitting = false;

// Map 40%..100% slider to crisp Chromium zoom factor (50% = 1.0x standard, 100% = 1.95x huge showcase)
function percentToZoom(percent) {
  const p = Math.max(40, Math.min(100, Math.round(percent || 50)));
  if (p <= 50) {
    return 0.8 + ((p - 40) / 10) * 0.2; // 40% -> 0.80x, 50% -> 1.00x
  }
  return 1.0 + ((p - 50) / 50) * 0.95; // 50% -> 1.00x, 75% -> 1.475x, 100% -> 1.95x
}

// Build exact OS-level Win32 HRGN rounded-rectangle clipping rects so Windows DWM can NEVER paint a white titlebar or outer frame
function buildRoundedRectShape(width, height, radius) {
  const w = Math.max(2, Math.round(width));
  const h = Math.max(2, Math.round(height));
  const r = Math.max(0, Math.min(Math.round(radius), Math.floor(Math.min(w, h) / 2)));
  if (r <= 1) {
    return [{ x: 0, y: 0, width: w, height: h }];
  }

  const rects = [];
  for (let y = 0; y < r; y++) {
    const dy = r - y - 0.5;
    const inset = Math.max(0, Math.ceil(r - Math.sqrt(Math.max(0, r * r - dy * dy))));
    const span = w - inset * 2;
    if (span > 0) {
      rects.push({ x: inset, y, width: span, height: 1 });
      rects.push({ x: inset, y: h - 1 - y, width: span, height: 1 });
    }
  }
  if (h - r * 2 > 0) {
    rects.push({ x: 0, y: r, width: w, height: h - r * 2 });
  }
  return rects;
}

function applyNativeClipAndZoom(win, width, height, zoom) {
  if (!win || win.isDestroyed()) return;
  try {
    win.webContents.setZoomFactor(zoom);
  } catch {
    // ignore before ready
  }
  try {
    const cornerRadius = Math.round(16 * zoom);
    win.setShape(buildRoundedRectShape(width, height, cornerRadius));
  } catch {
    // fallback if platform doesn't support setShape
  }
}

// Generate a crisp 32x32 Synthwave Sun PNG in memory for the Windows Tray icon
function createSynthwaveTrayIcon() {
  const size = 32;
  const raw = Buffer.alloc((size * 4 + 1) * size);

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0; // PNG filter type 0
    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      const dx = x - 15.5;
      const dy = y - 15.5;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist <= 13.5) {
        // Horizontal synthwave sun cutouts in lower half
        const isCutout =
          (y === 19 || y === 22 || y === 23 || y === 26 || y === 27) && dist < 12.2;
        if (isCutout) {
          // Deep purple cyber background
          raw[idx] = 20;
          raw[idx + 1] = 6;
          raw[idx + 2] = 44;
          raw[idx + 3] = 255;
        } else if (dist > 12.0) {
          // Neon cyan outer ring
          raw[idx] = 0;
          raw[idx + 1] = 240;
          raw[idx + 2] = 255;
          raw[idx + 3] = 255;
        } else {
          // Sunset gradient from golden yellow (#ffd24c) to hot magenta (#ff2a85)
          const t = Math.max(0, Math.min(1, (y - 3) / 25));
          raw[idx] = 255;
          raw[idx + 1] = Math.round(212 * (1 - t) + 42 * t);
          raw[idx + 2] = Math.round(68 * (1 - t) + 140 * t);
          raw[idx + 3] = 255;
        }
      } else {
        raw[idx] = 0;
        raw[idx + 1] = 0;
        raw[idx + 2] = 0;
        raw[idx + 3] = 0;
      }
    }
  }

  function crc32(buf) {
    let crc = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      crc ^= buf[i];
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
      }
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
    return Buffer.concat([len, typeBuf, data, crcBuf]);
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw);
  const png = Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);

  return nativeImage.createFromBuffer(png);
}

function getSafeWindowPosition(width, height) {
  const saved = store.get('bounds');
  const displays = screen.getAllDisplays();
  if (saved && typeof saved.x === 'number' && typeof saved.y === 'number') {
    const onScreen = displays.some((d) => {
      const b = d.workArea;
      return (
        saved.x + width > b.x + 40 &&
        saved.x < b.x + b.width - 40 &&
        saved.y + height > b.y + 40 &&
        saved.y < b.y + b.height - 40
      );
    });
    if (onScreen) {
      return { x: saved.x, y: saved.y };
    }
  }

  const primary = screen.getPrimaryDisplay().workArea;
  return {
    x: Math.round(primary.x + primary.width - width - 24),
    y: Math.round(primary.y + primary.height - height - 24),
  };
}

function getTargetSize(mode, withLeftPanel, scalePercent = currentScalePercent, displayBounds = null) {
  const safeMode = WINDOW_HEIGHTS[mode] ? mode : 'normal';
  const showLeft = Boolean(withLeftPanel) && safeMode !== 'compact';
  const baseW = BASE_WIDTH + (showLeft ? LEFT_PANEL_WIDTH : 0);
  const baseH = showLeft ? Math.max(WINDOW_HEIGHTS[safeMode], WINDOW_HEIGHTS.normal) : WINDOW_HEIGHTS[safeMode];

  let zoom = percentToZoom(scalePercent);
  const area = displayBounds || screen.getPrimaryDisplay().workArea;
  const maxW = Math.max(300, area.width - 24);
  const maxH = Math.max(200, area.height - 24);

  // Fit inside the monitor gracefully if 100% + Left Panel would exceed screen width/height
  if (baseW * zoom > maxW) zoom = Math.min(zoom, maxW / baseW);
  if (baseH * zoom > maxH) zoom = Math.min(zoom, maxH / baseH);

  return {
    width: Math.round(baseW * zoom),
    height: Math.round(baseH * zoom),
    zoom,
    leftShift: Math.round(LEFT_PANEL_WIDTH * zoom),
  };
}

function createWindow() {
  const compact = Boolean(store.get('compactMode'));
  const showRecs = store.get('showRecommendations') !== false;
  currentScalePercent = typeof store.get('scalePercent') === 'number' ? store.get('scalePercent') : 50;
  currentMode = compact ? 'compact' : showRecs ? 'normal' : 'normal-collapsed';
  leftPanelOpen = false;
  const size = getTargetSize(currentMode, leftPanelOpen, currentScalePercent);
  const pos = getSafeWindowPosition(size.width, size.height);

  mainWindow = new BrowserWindow({
    width: size.width,
    height: size.height,
    x: pos.x,
    y: pos.y,
    title: '',
    frame: false,
    transparent: false,
    thickFrame: false,
    backgroundColor: '#090316',
    backgroundMaterial: 'none',
    roundedCorners: false,
    autoHideMenuBar: true,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    hasShadow: false,
    skipTaskbar: false,
    show: false,
    alwaysOnTop: Boolean(store.get('alwaysOnTop')),
    icon: createSynthwaveTrayIcon(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });

  mainWindow.setMenu(null);
  const initialOpacity = typeof store.get('opacity') === 'number' ? store.get('opacity') : 0.96;
  mainWindow.setOpacity(Math.max(0.55, Math.min(1, initialOpacity)));

  if (store.get('alwaysOnTop')) {
    mainWindow.setAlwaysOnTop(true, 'floating');
  }

  mainWindow.once('ready-to-show', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      applyNativeClipAndZoom(mainWindow, size.width, size.height, size.zoom);
      mainWindow.show();
    }
  });

  mainWindow.on('focus', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.invalidate();
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  let moveTimer = null;
  mainWindow.on('moved', () => {
    clearTimeout(moveTimer);
    moveTimer = setTimeout(() => {
      if (!mainWindow || mainWindow.isDestroyed()) return;
      const [x, y] = mainWindow.getPosition();
      const s = getTargetSize(currentMode, leftPanelOpen, currentScalePercent);
      const anchorX = leftPanelOpen ? x + s.leftShift : x;
      store.set('bounds', { x: anchorX, y });
    }, 250);
  });

  mainWindow.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  tray = new Tray(createSynthwaveTrayIcon());
  tray.setToolTip('SPOTIDECK — Adaptive Spotify Gadget');

  const rebuildMenu = () => {
    const isPinned = Boolean(store.get('alwaysOnTop'));
    const isTr = store.get('language') === 'tr';
    const menu = Menu.buildFromTemplate([
      {
        label: isTr ? 'SPOTIDECK Göster / Gizle' : 'Show / Hide SPOTIDECK',
        click: () => toggleWindowVisibility(),
      },
      { type: 'separator' },
      {
        label: isTr ? 'Oynat / Duraklat' : 'Play / Pause',
        click: () => sendTrayAction('toggle-play'),
      },
      {
        label: isTr ? 'Sonraki Parça' : 'Next Track',
        click: () => sendTrayAction('next'),
      },
      {
        label: isTr ? 'Önceki Parça' : 'Previous Track',
        click: () => sendTrayAction('previous'),
      },
      { type: 'separator' },
      {
        label: isTr ? 'Her Zaman Üstte' : 'Always on Top',
        type: 'checkbox',
        checked: isPinned,
        click: () => {
          const nextPin = !store.get('alwaysOnTop');
          store.set('alwaysOnTop', nextPin);
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.setAlwaysOnTop(nextPin, 'floating');
            mainWindow.webContents.send('tray:action', nextPin ? 'pin-on' : 'pin-off');
          }
          rebuildMenu();
        },
      },
      { type: 'separator' },
      {
        label: isTr ? 'Çıkış' : 'Quit',
        click: () => {
          isQuitting = true;
          app.quit();
        },
      },
    ]);
    tray.setContextMenu(menu);
  };

  rebuildMenu();
  tray.on('click', () => toggleWindowVisibility());
  tray.rebuildMenu = rebuildMenu;
}

function sendTrayAction(action) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('tray:action', action);
  }
}

function toggleWindowVisibility() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isVisible()) {
    mainWindow.hide();
  } else {
    mainWindow.show();
    mainWindow.focus();
  }
}

function registerIpcHandlers() {
  ipcMain.handle('app:init', () => ({
    settings: store.getPublicSettings(),
    redirectUri: spotify.getRedirectUri(),
  }));

  ipcMain.handle('app:update-settings', (_e, patch) => {
    const allowed = {};
    if (typeof patch.clientId === 'string') allowed.clientId = patch.clientId.trim();
    if (typeof patch.alwaysOnTop === 'boolean') allowed.alwaysOnTop = patch.alwaysOnTop;
    if (typeof patch.compactMode === 'boolean') allowed.compactMode = patch.compactMode;
    if (typeof patch.ambientMode === 'boolean') allowed.ambientMode = patch.ambientMode;
    if (typeof patch.showRecommendations === 'boolean') {
      allowed.showRecommendations = patch.showRecommendations;
    }
    if (typeof patch.autoGenreTheme === 'boolean') {
      allowed.autoGenreTheme = patch.autoGenreTheme;
    }
    if (typeof patch.manualGenre === 'string') {
      allowed.manualGenre = patch.manualGenre;
    }
    if (typeof patch.fxEnabled === 'boolean') allowed.fxEnabled = patch.fxEnabled;
    if (typeof patch.scanlines === 'boolean') allowed.scanlines = patch.scanlines;
    if (typeof patch.opacity === 'number') {
      allowed.opacity = Math.max(0.55, Math.min(1, patch.opacity));
    }
    if (typeof patch.scalePercent === 'number') {
      allowed.scalePercent = Math.max(40, Math.min(100, Math.round(patch.scalePercent)));
      currentScalePercent = allowed.scalePercent;
    }
    if (patch.language === 'en' || patch.language === 'tr') {
      allowed.language = patch.language;
    }

    store.patch(allowed);

    if (typeof allowed.alwaysOnTop === 'boolean' && mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.setAlwaysOnTop(allowed.alwaysOnTop, 'floating');
      if (tray && tray.rebuildMenu) tray.rebuildMenu();
    }

    if (allowed.language && tray && tray.rebuildMenu) {
      tray.rebuildMenu();
    }

    if (typeof allowed.opacity === 'number' && mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.setOpacity(allowed.opacity);
    }

    if (typeof allowed.scalePercent === 'number' && mainWindow && !mainWindow.isDestroyed()) {
      applyWindowBounds(currentMode, leftPanelOpen, currentScalePercent);
    }

    return store.getPublicSettings();
  });

  function applyWindowBounds(mode, withLeftPanel, scalePercent) {
    if (!mainWindow || mainWindow.isDestroyed()) return null;
    const safeMode = WINDOW_HEIGHTS[mode] ? mode : 'normal';
    const nextLeft =
      typeof withLeftPanel === 'boolean'
        ? withLeftPanel && safeMode !== 'compact'
        : leftPanelOpen && safeMode !== 'compact';
    const prevLeft = leftPanelOpen;

    const [curX, curY] = mainWindow.getPosition();
    const display = screen.getDisplayNearestPoint({ x: curX, y: curY }).workArea;
    const prevSize = getTargetSize(currentMode, prevLeft, currentScalePercent, display);
    const target = getTargetSize(safeMode, nextLeft, scalePercent, display);

    let nextX = curX;
    let nextY = curY;
    if (nextLeft && !prevLeft) {
      nextX = curX - target.leftShift;
    } else if (!nextLeft && prevLeft) {
      nextX = curX + prevSize.leftShift;
    }

    // Clamp cleanly inside the monitor's workArea so 100% scale never overflows offscreen
    if (nextX < display.x + 8) nextX = display.x + 8;
    if (nextX + target.width > display.x + display.width - 8) {
      nextX = Math.max(display.x + 8, display.x + display.width - target.width - 8);
    }
    if (nextY < display.y + 8) nextY = display.y + 8;
    if (nextY + target.height > display.y + display.height - 8) {
      nextY = Math.max(display.y + 8, display.y + display.height - target.height - 8);
    }

    currentMode = safeMode;
    leftPanelOpen = nextLeft;
    currentScalePercent = scalePercent;

    mainWindow.setBounds(
      { x: Math.round(nextX), y: Math.round(nextY), width: target.width, height: target.height },
      false
    );
    applyNativeClipAndZoom(mainWindow, target.width, target.height, target.zoom);
    return { width: target.width, height: target.height, zoom: target.zoom };
  }

  ipcMain.handle('window:set-mode', (_e, mode, withLeftPanel) => {
    return applyWindowBounds(mode, withLeftPanel, currentScalePercent);
  });

  ipcMain.handle('window:hide', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.hide();
    }
  });

  ipcMain.handle('app:quit', () => {
    isQuitting = true;
    app.quit();
  });

  ipcMain.handle('app:open-external', (_e, url) => {
    if (typeof url === 'string' && /^https?:\/\//i.test(url)) {
      shell.openExternal(url);
    }
  });

  ipcMain.handle('app:copy-text', (_e, text) => {
    if (typeof text === 'string') {
      clipboard.writeText(text);
    }
  });

  // Spotify Auth
  ipcMain.handle('spotify:connect', async (_e, clientId) => {
    await spotify.startAuth(clientId);
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.show();
      mainWindow.focus();
    }
    return store.getPublicSettings();
  });

  ipcMain.handle('spotify:disconnect', () => {
    spotify.logout();
    return store.getPublicSettings();
  });

  // Spotify Playback & Library
  const wrapApi = (fn) => async (...args) => {
    try {
      const data = await fn(...args);
      return { ok: true, data };
    } catch (err) {
      return {
        ok: false,
        code: err.code || (err.message === 'AUTH_REQUIRED' ? 'AUTH_REQUIRED' : 'API_ERROR'),
        error: err.message || 'Spotify API hatası',
      };
    }
  };

  ipcMain.handle('spotify:playback', wrapApi(() => spotify.getPlaybackState()));
  ipcMain.handle('spotify:devices', wrapApi(() => spotify.getDevices()));
  ipcMain.handle('spotify:transfer', wrapApi((_e, deviceId) => spotify.transferPlayback(deviceId)));
  ipcMain.handle('spotify:play', wrapApi((_e, uri) => spotify.play(uri || null)));
  ipcMain.handle('spotify:queue', wrapApi((_e, uri) => spotify.addToQueue(uri)));
  ipcMain.handle(
    'spotify:recommendations',
    wrapApi((_e, payload) => spotify.getRecommendationsForTrack(payload || {}))
  );
  ipcMain.handle(
    'spotify:detect-genre',
    wrapApi((_e, payload) => spotify.detectGenreForTrack(payload || {}))
  );
  ipcMain.handle(
    'spotify:wrapped',
    wrapApi((_e, timeRange, forceRefresh) => spotify.getWrappedStats(timeRange, forceRefresh))
  );
  ipcMain.handle(
    'spotify:play-artist',
    wrapApi((_e, artistName) => spotify.playArtistByName(artistName))
  );
  ipcMain.handle('spotify:pause', wrapApi(() => spotify.pause()));
  ipcMain.handle('spotify:next', wrapApi(() => spotify.next()));
  ipcMain.handle('spotify:previous', wrapApi(() => spotify.previous()));
  ipcMain.handle('spotify:seek', wrapApi((_e, pos) => spotify.seek(pos)));
  ipcMain.handle('spotify:volume', wrapApi((_e, vol) => spotify.setVolume(vol)));
  ipcMain.handle('spotify:shuffle', wrapApi((_e, state) => spotify.setShuffle(state)));
  ipcMain.handle('spotify:repeat', wrapApi((_e, state) => spotify.setRepeat(state)));
  ipcMain.handle(
    'spotify:is-saved',
    wrapApi((_e, trackId, trackUri) => spotify.isTrackSaved(trackId, trackUri))
  );
  ipcMain.handle(
    'spotify:set-saved',
    wrapApi((_e, trackId, trackUri, saved) => spotify.setTrackSaved(trackId, trackUri, saved))
  );
}

// Single-instance lock
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (!mainWindow.isVisible()) mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    store = new Store(app.getPath('userData'));
    spotify = new SpotifyClient(store, (url) => shell.openExternal(url));
    registerIpcHandlers();
    createWindow();
    createTray();
  });

  app.on('before-quit', () => {
    isQuitting = true;
    if (spotify) spotify.closeAuthServer();
  });
}
