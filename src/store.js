const fs = require('fs');
const path = require('path');

const DEFAULTS = {
  clientId: '',
  tokens: null, // { access_token, refresh_token, expires_at }
  alwaysOnTop: true,
  compactMode: false,
  ambientMode: false,
  showRecommendations: true,
  autoGenreTheme: true,
  manualGenre: 'synthwave',
  fxEnabled: true,
  scanlines: true,
  opacity: 0.96,
  scalePercent: 50,
  language: 'en',
  bounds: null, // { x, y }
};

class Store {
  constructor(userDataPath) {
    this.filePath = path.join(userDataPath, 'spotideck-config.json');
    this.legacyPaths = [
      path.join(userDataPath, 'synthdeck-config.json'),
      path.join(path.dirname(userDataPath), 'synthwave-spotify-gadget', 'synthdeck-config.json'),
    ];
    this.data = { ...DEFAULTS };
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        this.data = { ...DEFAULTS, ...JSON.parse(raw) };
        return;
      }

      for (const legacy of this.legacyPaths) {
        if (fs.existsSync(legacy)) {
          const raw = fs.readFileSync(legacy, 'utf8');
          this.data = { ...DEFAULTS, ...JSON.parse(raw) };
          this.save();
          return;
        }
      }
    } catch {
      this.data = { ...DEFAULTS };
    }
  }

  save() {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (err) {
      console.error('[Store] Failed to save config:', err);
    }
  }

  get(key) {
    return this.data[key];
  }

  set(key, value) {
    this.data[key] = value;
    this.save();
  }

  patch(partial) {
    this.data = { ...this.data, ...partial };
    this.save();
  }

  getPublicSettings() {
    return {
      clientId: this.data.clientId || '',
      isAuthenticated: Boolean(
        this.data.tokens && (this.data.tokens.refresh_token || this.data.tokens.access_token)
      ),
      alwaysOnTop: Boolean(this.data.alwaysOnTop),
      compactMode: Boolean(this.data.compactMode),
      ambientMode: Boolean(this.data.ambientMode),
      showRecommendations: this.data.showRecommendations !== false,
      autoGenreTheme: this.data.autoGenreTheme !== false,
      manualGenre: this.data.manualGenre || 'synthwave',
      fxEnabled: this.data.fxEnabled !== false,
      scanlines: this.data.scanlines !== false,
      opacity: typeof this.data.opacity === 'number' ? this.data.opacity : 0.96,
      scalePercent: typeof this.data.scalePercent === 'number' ? this.data.scalePercent : 50,
      language: this.data.language === 'tr' ? 'tr' : 'en',
    };
  }
}

module.exports = Store;
