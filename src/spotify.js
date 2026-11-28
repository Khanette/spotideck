const crypto = require('crypto');
const http = require('http');
const { URL } = require('url');

const REDIRECT_HOST = '127.0.0.1';
const REDIRECT_PORT = 8888;
const REDIRECT_PATH = '/callback';
const REDIRECT_URI = `http://${REDIRECT_HOST}:${REDIRECT_PORT}${REDIRECT_PATH}`;

const SCOPES = [
  'user-read-playback-state',
  'user-modify-playback-state',
  'user-read-currently-playing',
  'user-library-read',
  'user-library-modify',
  'user-top-read',
  'user-read-recently-played',
].join(' ');

function base64UrlEncode(buffer) {
  return buffer
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function generateCodeVerifier() {
  return base64UrlEncode(crypto.randomBytes(64));
}

function generateCodeChallenge(verifier) {
  return base64UrlEncode(crypto.createHash('sha256').update(verifier).digest());
}

function renderCallbackPage({ success, title, message }) {
  const accent = success ? '#00f0ff' : '#ff2a85';
  const badge = success ? 'SIGNAL LOCKED' : 'SIGNAL LOST';
  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <title>SPOTIDECK — ${title}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: radial-gradient(circle at 50% 30%, #24084a 0%, #0a031a 70%);
      color: #f4eeff;
      font-family: 'Segoe UI', system-ui, sans-serif;
      overflow: hidden;
    }
    .card {
      width: min(440px, 90vw);
      padding: 32px 28px;
      border-radius: 18px;
      background: rgba(14, 6, 32, 0.88);
      border: 1px solid ${accent};
      box-shadow: 0 0 36px ${accent}44, inset 0 0 24px ${accent}1a;
      text-align: center;
    }
    .badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 999px;
      border: 1px solid ${accent};
      color: ${accent};
      font-size: 11px;
      letter-spacing: 0.2em;
      font-weight: 700;
      margin-bottom: 16px;
    }
    h1 {
      font-size: 22px;
      margin-bottom: 10px;
      text-shadow: 0 0 12px ${accent}88;
    }
    p {
      color: #c5b6e6;
      font-size: 14px;
      line-height: 1.5;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">${badge}</div>
    <h1>${title}</h1>
    <p>${message}</p>
  </div>
</body>
</html>`;
}

class SpotifyClient {
  constructor(store, openExternal) {
    this.store = store;
    this.openExternal = openExternal;
    this.authServer = null;
    this.rateLimitedUntil = 0;
    this.refreshPromise = null;
    this.recCache = new Map();
    this.genreCache = new Map();
    this.wrappedCache = new Map();
  }

  getRedirectUri() {
    return REDIRECT_URI;
  }

  isAuthenticated() {
    const tokens = this.store.get('tokens');
    return Boolean(tokens && (tokens.access_token || tokens.refresh_token));
  }

  logout() {
    this.store.set('tokens', null);
    this.closeAuthServer();
  }

  closeAuthServer() {
    if (this.authServer) {
      try {
        this.authServer.close();
      } catch {
        // ignore
      }
      this.authServer = null;
    }
  }

  async startAuth(clientId) {
    const isTr = this.store.get('language') === 'tr';
    const cleanClientId = (clientId || '').trim();
    if (!cleanClientId) {
      throw new Error(
        isTr ? 'Lütfen geçerli bir Spotify Client ID gir.' : 'Please enter a valid Spotify Client ID.'
      );
    }

    this.store.set('clientId', cleanClientId);
    this.closeAuthServer();

    const codeVerifier = generateCodeVerifier();
    const codeChallenge = generateCodeChallenge(codeVerifier);
    const state = base64UrlEncode(crypto.randomBytes(16));

    return new Promise((resolve, reject) => {
      let settled = false;
      const finish = (err, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timeoutId);
        setTimeout(() => this.closeAuthServer(), 600);
        if (err) reject(err);
        else resolve(value);
      };

      const timeoutId = setTimeout(() => {
        finish(new Error('Giriş zaman aşımına uğradı (3 dakika). Tekrar dene.'));
      }, 180000);

      const server = http.createServer(async (req, res) => {
        try {
          const parsedUrl = new URL(req.url, `http://${REDIRECT_HOST}:${REDIRECT_PORT}`);
          if (parsedUrl.pathname !== REDIRECT_PATH) {
            res.writeHead(404);
            res.end('Not Found');
            return;
          }

          const errorParam = parsedUrl.searchParams.get('error');
          const code = parsedUrl.searchParams.get('code');
          const returnedState = parsedUrl.searchParams.get('state');

          if (errorParam) {
            res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(
              renderCallbackPage({
                success: false,
                title: isTr ? 'Bağlantı İptal Edildi' : 'Connection Cancelled',
                message: isTr
                  ? `Spotify yetkilendirmesi tamamlanamadı: ${errorParam}`
                  : `Spotify authorization could not be completed: ${errorParam}`,
              })
            );
            finish(
              new Error(
                isTr
                  ? `Spotify yetkilendirme hatası: ${errorParam}`
                  : `Spotify authorization error: ${errorParam}`
              )
            );
            return;
          }

          if (!code || returnedState !== state) {
            res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(
              renderCallbackPage({
                success: false,
                title: isTr ? 'Güvenlik Doğrulaması Başarısız' : 'Security Check Failed',
                message: isTr
                  ? 'State parametresi eşleşmedi. Lütfen gadget üzerinden tekrar dene.'
                  : 'State parameter mismatch. Please try again from SPOTIDECK.',
              })
            );
            finish(new Error(isTr ? 'OAuth state doğrulaması başarısız.' : 'OAuth state check failed.'));
            return;
          }

          await this.exchangeCodeForTokens({
            clientId: cleanClientId,
            code,
            codeVerifier,
          });

          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(
            renderCallbackPage({
              success: true,
              title: isTr ? 'Spotify Bağlandı!' : 'Spotify Connected!',
              message: isTr
                ? 'SPOTIDECK aktif. Bu tarayıcı sekmesini güvenle kapatabilirsin.'
                : 'SPOTIDECK is active. You can safely close this browser tab.',
            })
          );
          finish(null, { connected: true });
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(
            renderCallbackPage({
              success: false,
              title: isTr ? 'Token Alınamadı' : 'Token Exchange Failed',
              message: err.message || (isTr ? 'Bilinmeyen hata oluştu.' : 'An unknown error occurred.'),
            })
          );
          finish(err);
        }
      });

      server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
          finish(
            new Error(
              `127.0.0.1:${REDIRECT_PORT} portu başka bir uygulama tarafından kullanılıyor.`
            )
          );
        } else {
          finish(err);
        }
      });

      server.listen(REDIRECT_PORT, REDIRECT_HOST, () => {
        this.authServer = server;
        const authUrl = new URL('https://accounts.spotify.com/authorize');
        authUrl.searchParams.set('client_id', cleanClientId);
        authUrl.searchParams.set('response_type', 'code');
        authUrl.searchParams.set('redirect_uri', REDIRECT_URI);
        authUrl.searchParams.set('scope', SCOPES);
        authUrl.searchParams.set('state', state);
        authUrl.searchParams.set('code_challenge_method', 'S256');
        authUrl.searchParams.set('code_challenge', codeChallenge);

        this.openExternal(authUrl.toString());
      });
    });
  }

  async exchangeCodeForTokens({ clientId, code, codeVerifier }) {
    const body = new URLSearchParams({
      client_id: clientId,
      grant_type: 'authorization_code',
      code,
      redirect_uri: REDIRECT_URI,
      code_verifier: codeVerifier,
    });

    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error_description || data.error || `HTTP ${response.status}`);
    }

    this.store.set('tokens', {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + (data.expires_in || 3600) * 1000,
    });
  }

  async refreshAccessToken() {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = (async () => {
      const clientId = (this.store.get('clientId') || '').trim();
      const tokens = this.store.get('tokens');

      if (!clientId || !tokens || !tokens.refresh_token) {
        throw new Error('AUTH_REQUIRED');
      }

      const body = new URLSearchParams({
        client_id: clientId,
        grant_type: 'refresh_token',
        refresh_token: tokens.refresh_token,
      });

      const response = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 400 || response.status === 401) {
          this.store.set('tokens', null);
          throw new Error('AUTH_REQUIRED');
        }
        throw new Error(data.error_description || data.error || `HTTP ${response.status}`);
      }

      const updated = {
        access_token: data.access_token,
        refresh_token: data.refresh_token || tokens.refresh_token,
        expires_at: Date.now() + (data.expires_in || 3600) * 1000,
      };
      this.store.set('tokens', updated);
      return updated.access_token;
    })();

    try {
      return await this.refreshPromise;
    } finally {
      this.refreshPromise = null;
    }
  }

  async getValidAccessToken() {
    const tokens = this.store.get('tokens');
    if (!tokens || !tokens.access_token) {
      throw new Error('AUTH_REQUIRED');
    }
    if (!tokens.expires_at || Date.now() >= tokens.expires_at - 60000) {
      return this.refreshAccessToken();
    }
    return tokens.access_token;
  }

  async apiRequest(endpoint, { method = 'GET', body = null, retry = true } = {}) {
    if (Date.now() < this.rateLimitedUntil) {
      const waitSec = Math.ceil((this.rateLimitedUntil - Date.now()) / 1000);
      const err = new Error(`RATE_LIMITED:${waitSec}`);
      err.code = 'RATE_LIMITED';
      throw err;
    }

    const token = await this.getValidAccessToken();
    const headers = {
      Authorization: `Bearer ${token}`,
    };
    if (body !== null) {
      headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(`https://api.spotify.com/v1${endpoint}`, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
    });

    if (response.status === 401 && retry) {
      await this.refreshAccessToken();
      return this.apiRequest(endpoint, { method, body, retry: false });
    }

    if (response.status === 429) {
      const retryAfter = parseInt(response.headers.get('Retry-After') || '5', 10);
      this.rateLimitedUntil = Date.now() + Math.max(retryAfter, 2) * 1000;
      const err = new Error(`RATE_LIMITED:${retryAfter}`);
      err.code = 'RATE_LIMITED';
      throw err;
    }

    if (response.status === 204 || response.status === 202) {
      return null;
    }

    const text = await response.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }

    if (!response.ok) {
      const reason = json?.error?.reason || '';
      const msg = json?.error?.message || `Spotify API hatası (HTTP ${response.status})`;
      const err = new Error(msg);
      err.status = response.status;
      err.reason = reason;
      if (reason === 'NO_ACTIVE_DEVICE') err.code = 'NO_ACTIVE_DEVICE';
      else if (response.status === 403 && /scope/i.test(msg)) err.code = 'SCOPE_REQUIRED';
      else if (reason === 'PREMIUM_REQUIRED' || response.status === 403) err.code = 'PREMIUM_REQUIRED';
      throw err;
    }

    return json;
  }

  async getPlaybackState() {
    let data = await this.apiRequest('/me/player?additional_types=track,episode');
    if (!data || !data.item) {
      // Fallback to currently-playing in case /me/player returns 204 on private/restricted sessions
      try {
        const current = await this.apiRequest('/me/player/currently-playing?additional_types=track,episode');
        if (current && current.item) {
          data = current;
        }
      } catch {
        // ignore fallback error
      }
    }
    if (!data || !data.item) {
      return {
        active: false,
        isPlaying: false,
        device: data?.device || null,
        track: null,
      };
    }

    const item = data.item;
    const isEpisode = item.type === 'episode';
    const images = isEpisode ? item.images || item.show?.images || [] : item.album?.images || [];
    const artwork = images[1]?.url || images[0]?.url || '';

    return {
      active: true,
      isPlaying: Boolean(data.is_playing),
      progressMs: data.progress_ms || 0,
      durationMs: item.duration_ms || 0,
      shuffleState: Boolean(data.shuffle_state),
      repeatState: data.repeat_state || 'off',
      device: data.device
        ? {
            id: data.device.id,
            name: data.device.name,
            type: data.device.type,
            volumePercent:
              typeof data.device.volume_percent === 'number' ? data.device.volume_percent : 50,
            supportsVolume: data.device.supports_volume !== false,
          }
        : null,
      track: {
        id: item.id,
        uri: item.uri,
        type: item.type,
        name: item.name,
        primaryArtistId: isEpisode ? null : item.artists?.[0]?.id || null,
        primaryArtist: isEpisode
          ? item.show?.name || 'Podcast'
          : item.artists?.[0]?.name || '',
        artists: isEpisode
          ? item.show?.name || 'Podcast'
          : (item.artists || []).map((a) => a.name).join(', '),
        album: isEpisode ? item.show?.name || '' : item.album?.name || '',
        artwork,
        externalUrl: item.external_urls?.spotify || '',
      },
    };
  }

  async getDevices() {
    const data = await this.apiRequest('/me/player/devices');
    return (data?.devices || []).map((d) => ({
      id: d.id,
      name: d.name,
      type: d.type,
      isActive: Boolean(d.is_active),
      volumePercent: typeof d.volume_percent === 'number' ? d.volume_percent : 50,
    }));
  }

  async transferPlayback(deviceId, play = true) {
    await this.apiRequest('/me/player', {
      method: 'PUT',
      body: { device_ids: [deviceId], play },
    });
  }

  async pickFallbackDevice(preferComputer = true, excludeId = null) {
    try {
      const devices = await this.getDevices();
      const usable = devices.filter((d) => d.id && d.id !== excludeId);
      if (usable.length === 0) return null;
      if (preferComputer) {
        const pc = usable.find((d) => d.type === 'Computer');
        if (pc) return pc;
      }
      return usable.find((d) => d.isActive) || usable[0];
    } catch {
      return null;
    }
  }

  async waitMs(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  async play(uris = null, preferredDeviceId = null) {
    const uriList = Array.isArray(uris)
      ? uris.filter(Boolean)
      : typeof uris === 'string' && uris
      ? [uris]
      : null;

    const body = uriList ? { uris: uriList } : null;

    const sendPlay = async (deviceId = null) => {
      const qs = deviceId ? `?device_id=${encodeURIComponent(deviceId)}` : '';
      await this.apiRequest(`/me/player/play${qs}`, {
        method: 'PUT',
        body,
      });
    };

    // Inspect current playback before acting so we can detect sleeping ghost-active mobile devices
    let before = null;
    try {
      before = await this.apiRequest('/me/player?additional_types=track,episode');
    } catch {
      before = null;
    }

    const activeDevice = before?.device || null;
    let targetDeviceId = preferredDeviceId || activeDevice?.id || null;

    // If no active device at all, pick Computer (or first available) and transfer
    if (!targetDeviceId) {
      const fallback = await this.pickFallbackDevice(true);
      if (fallback) {
        targetDeviceId = fallback.id;
        try {
          await this.transferPlayback(fallback.id, true);
          await this.waitMs(350);
        } catch {
          // continue and try play with device_id directly
        }
      }
    }

    try {
      await sendPlay(targetDeviceId);
    } catch (err) {
      if (err.code === 'NO_ACTIVE_DEVICE' || err.status === 404 || err.status === 403) {
        const fallback = await this.pickFallbackDevice(true, targetDeviceId);
        if (fallback) {
          await this.transferPlayback(fallback.id, true);
          await this.waitMs(400);
          await sendPlay(fallback.id);
          return { switchedDevice: fallback.name };
        }
      }
      throw err;
    }

    // Verify playback actually changed when a specific URI was requested and active device was a paused Smartphone
    if (uriList && activeDevice && activeDevice.type !== 'Computer' && !before?.is_playing) {
      await this.waitMs(700);
      try {
        const after = await this.apiRequest('/me/player?additional_types=track,episode');
        const changed =
          after?.item?.uri === uriList[0] ||
          (after?.is_playing && after?.item?.id !== before?.item?.id);
        if (!changed) {
          const pc = await this.pickFallbackDevice(true, activeDevice.id);
          if (pc) {
            await this.transferPlayback(pc.id, true);
            await this.waitMs(400);
            await sendPlay(pc.id);
            return { switchedDevice: pc.name };
          }
        }
      } catch {
        // ignore verification error
      }
    }

    return { switchedDevice: null };
  }

  async runPlaybackCommandWithFallback(endpoint, method = 'POST') {
    let before = null;
    try {
      before = await this.apiRequest('/me/player?additional_types=track,episode');
    } catch {
      before = null;
    }

    const activeDevice = before?.device || null;
    const qs = activeDevice?.id ? `?device_id=${encodeURIComponent(activeDevice.id)}` : '';

    try {
      await this.apiRequest(`${endpoint}${qs}`, { method });
    } catch (err) {
      if (err.code === 'NO_ACTIVE_DEVICE' || err.status === 404 || err.status === 403) {
        const fallback = await this.pickFallbackDevice(true, activeDevice?.id);
        if (fallback) {
          await this.transferPlayback(fallback.id, true);
          await this.waitMs(400);
          await this.apiRequest(`${endpoint}?device_id=${encodeURIComponent(fallback.id)}`, {
            method,
          });
          return { switchedDevice: fallback.name };
        }
      }
      throw err;
    }

    // If a sleeping Smartphone silently ignored next/previous, auto-switch to online Computer
    if (activeDevice && activeDevice.type !== 'Computer' && !before?.is_playing) {
      await this.waitMs(700);
      try {
        const after = await this.apiRequest('/me/player?additional_types=track,episode');
        if (after?.item?.id === before?.item?.id && !after?.is_playing) {
          const pc = await this.pickFallbackDevice(true, activeDevice.id);
          if (pc) {
            await this.transferPlayback(pc.id, true);
            await this.waitMs(400);
            await this.apiRequest(`${endpoint}?device_id=${encodeURIComponent(pc.id)}`, {
              method,
            });
            return { switchedDevice: pc.name };
          }
        }
      } catch {
        // ignore verification error
      }
    }

    return { switchedDevice: null };
  }

  async addToQueue(uri) {
    if (!uri) return;
    await this.apiRequest(`/me/player/queue?uri=${encodeURIComponent(uri)}`, {
      method: 'POST',
    });
  }

  async fetchJsonSafe(url, timeoutMs = 4500) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async fetchDeezerJson(url) {
    return this.fetchJsonSafe(url, 5000);
  }

  classifyGenreFromSignals(rawTags = [], artistName = '', trackName = '') {
    const tagText = rawTags.join(' | ').toLowerCase();
    const metaText = `${artistName} | ${trackName}`.toLowerCase();

    const hasWord = (text, word) => {
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`(^|[^a-z0-9ğüşöçı])${escaped}($|[^a-z0-9ğüşöçı])`, 'i').test(text);
    };

    // 1. Specific iconic artist overrides first (prevents e.g. "Daft Punk" matching "punk")
    const artistOverrides = [
      {
        genre: 'synthwave',
        artists: [
          'kavinsky', 'the midnight', 'carpenter brut', 'perturbator', 'gunship',
          'fm-84', 'timecop1983', 'com truise', 'lazerhawk', 'mitch murder',
          'dance with the dead', 'trevor something', 'scandroid', 'kalax',
        ],
      },
      {
        genre: 'lofi',
        artists: ['nujabes', 'j dilla', 'kupla', 'idealism', 'jinsang', 'potsu', 'lofi girl'],
      },
      {
        genre: 'electronic',
        artists: [
          'daft punk', 'deadmau5', 'skrillex', 'flume', 'fred again', 'disclosure',
          'calvin harris', 'tiesto', 'tiësto', 'avicii', 'aphex twin', 'four tet',
          'bicep', 'peggy gou', 'anyma', 'boris brejcha', 'mahmut orhan', 'david guetta',
          'martin garrix', 'chemical brothers', 'prodigy', 'justice', 'gesaffelstein',
        ],
      },
      {
        genre: 'jazz',
        artists: [
          'miles davis', 'john coltrane', 'bill evans', 'chet baker', 'herbie hancock',
          'nina simone', 'frank sinatra', 'ella fitzgerald', 'dave brubeck',
          'stan getz', 'kamasi washington', 'snarky puppy', 'robert glasper',
          'diana krall', 'norah jones',
        ],
      },
      {
        genre: 'rock',
        artists: [
          'metallica', 'nirvana', 'led zeppelin', 'pink floyd', 'queen', 'ac/dc',
          'radiohead', 'arctic monkeys', 'foo fighters', 'linkin park', 'slipknot',
          'system of a down', 'rammstein', 'muse', 'green day', 'iron maiden',
          'black sabbath', 'duman', 'mor ve ötesi', 'mor ve otesi', 'teoman',
          'şebnem ferah', 'sebnem ferah', 'manga', 'pentagram', 'kurban',
          'hayko cepkin', 'athena', 'adamlar', 'yüksek sadakat',
        ],
      },
      {
        genre: 'hiphop',
        artists: [
          'kendrick lamar', 'drake', 'kanye west', 'travis scott', 'eminem',
          'j. cole', 'tyler, the creator', 'metro boomin', 'future', '21 savage',
          'sza', 'frank ocean', 'playboi carti', 'asap rocky', 'ezhel', 'ceza',
          'sagopa', 'şanışer', 'saniser', 'motive', 'lvbel c5', 'uzi', 'ben fero',
          'khontkar', 'şehinşah', 'sehinsah', 'allame', 'hidra', 'cakal', 'blok3',
          'murda', 'reynmen',
        ],
      },
      {
        genre: 'pop',
        artists: [
          'taylor swift', 'dua lipa', 'billie eilish', 'ariana grande', 'tame impala',
          'harry styles', 'lana del rey', 'bruno mars', 'the weeknd', 'coldplay',
          'tarkan', 'sezen aksu', 'mabel matiz', 'sertab erener', 'semicenk',
          'zeynep bastık', 'zeynep bastik', 'madrigal', 'dedublüman', 'simge',
        ],
      },
    ];

    for (const rule of artistOverrides) {
      if (rule.artists.some((a) => hasWord(metaText, a))) {
        return rule.genre;
      }
    }

    // 2. Word-boundary genre tag matching (from Spotify / Deezer / iTunes tags, then title keywords)
    const tagRules = [
      {
        genre: 'synthwave',
        tags: ['synthwave', 'retrowave', 'outrun', 'darksynth', 'vaporwave', 'chillwave', 'dreamwave', 'future funk', 'cyberpunk'],
      },
      {
        genre: 'lofi',
        tags: ['lo-fi', 'lofi', 'chillhop', 'study beats', 'chill beats', 'ambient', 'downtempo', 'sleep'],
      },
      {
        genre: 'jazz',
        tags: ['jazz', 'bebop', 'swing', 'bossa nova', 'blues', 'lounge', 'fusion'],
      },
      {
        genre: 'electronic',
        tags: ['electronic', 'electro', 'edm', 'house', 'techno', 'trance', 'dubstep', 'drum and bass', 'dnb', 'dance', 'club', 'rave', 'garage', 'idm', 'breakbeat', 'hyperpop'],
      },
      {
        genre: 'hiphop',
        tags: ['hip hop', 'hip-hop', 'hiphop', 'rap', 'trap', 'drill', 'r&b', 'rnb', 'boom bap', 'grime', 'urban', 'afrobeat', 'reggaeton', 'soul'],
      },
      {
        genre: 'rock',
        tags: ['rock', 'metal', 'punk', 'grunge', 'shoegaze', 'post-punk', 'thrash', 'hardcore', 'emo', 'alternative', 'britpop', 'stoner', 'psychedelic'],
      },
      {
        genre: 'pop',
        tags: ['pop', 'indie', 'acoustic', 'folk', 'classical', 'soundtrack', 'k-pop', 'j-pop', 'singer-songwriter', 'ballad', 'chanson', 'arabesk'],
      },
    ];

    for (const rule of tagRules) {
      if (rule.tags.some((t) => hasWord(tagText, t))) {
        return rule.genre;
      }
    }
    for (const rule of tagRules) {
      if (rule.tags.some((t) => hasWord(metaText, t))) {
        return rule.genre;
      }
    }
    return 'pop';
  }

  async detectGenreForTrack({ trackId, trackName, primaryArtist, primaryArtistId }) {
    const cleanArtist = (primaryArtist || '').trim();
    const cleanName = (trackName || '').trim();
    const cacheKey = `${trackId || cleanName.toLowerCase()}::${cleanArtist.toLowerCase()}`;
    if (this.genreCache.has(cacheKey)) {
      return this.genreCache.get(cacheKey);
    }

    const rawTags = [];

    // Quick artist/track keyword check for iconic niche genres (e.g. Synthwave, Lo-Fi)
    const fastCheck = this.classifyGenreFromSignals([], cleanArtist, cleanName);
    if (fastCheck === 'synthwave' || fastCheck === 'lofi') {
      const result = { genre: fastCheck, rawGenre: fastCheck };
      this.genreCache.set(cacheKey, result);
      return result;
    }

    // 1. Try Spotify Artist genres (if accessible)
    if (primaryArtistId) {
      try {
        const artistData = await this.apiRequest(`/artists/${encodeURIComponent(primaryArtistId)}`);
        if (Array.isArray(artistData?.genres) && artistData.genres.length > 0) {
          rawTags.push(...artistData.genres);
        }
      } catch {
        // 2026 Dev Mode may restrict or omit artist genres; continue cleanly
      }
    }

    // 2. If Spotify returned no genres, query Deezer public album genre & iTunes primaryGenreName in parallel
    if (rawTags.length === 0 && (cleanArtist || cleanName)) {
      const q = encodeURIComponent(`${cleanArtist} ${cleanName}`.trim());
      const [dzSearch, itunesData] = await Promise.all([
        this.fetchJsonSafe(`https://api.deezer.com/search?q=${q}&limit=1`),
        this.fetchJsonSafe(`https://itunes.apple.com/search?term=${q}&entity=song&limit=1`),
      ]);

      if (itunesData?.results?.[0]?.primaryGenreName) {
        rawTags.push(itunesData.results[0].primaryGenreName);
      }

      const albumId = dzSearch?.data?.[0]?.album?.id;
      if (albumId) {
        const albumData = await this.fetchJsonSafe(`https://api.deezer.com/album/${albumId}`);
        if (Array.isArray(albumData?.genres?.data)) {
          for (const g of albumData.genres.data) {
            if (g?.name) rawTags.push(g.name);
          }
        }
      }
    }

    const genre = this.classifyGenreFromSignals(rawTags, cleanArtist, cleanName);
    const result = {
      genre,
      rawGenre: rawTags[0] || genre,
    };

    if (this.genreCache.size > 60) {
      const firstKey = this.genreCache.keys().next().value;
      this.genreCache.delete(firstKey);
    }
    this.genreCache.set(cacheKey, result);
    return result;
  }

  async getRecommendationsForTrack({ trackId, trackName, primaryArtist, forceRefresh = false }) {
    const cleanArtist = (primaryArtist || '').trim();
    const cleanName = (trackName || '').trim();
    if (!cleanArtist && !cleanName) return [];

    const cacheKey = `${trackId || cleanName.toLowerCase()}::${cleanArtist.toLowerCase()}`;
    if (!forceRefresh && this.recCache.has(cacheKey)) {
      return this.recCache.get(cacheKey);
    }

    const norm = (s) =>
      String(s || '')
        .toLowerCase()
        .replace(/\(.*?\)|\[.*?\]/g, '')
        .replace(/[^a-z0-9ğüşöçıİĞÜŞÖÇ\s]/gi, '')
        .trim();

    const currentTitleNorm = norm(cleanName);
    const seenIds = new Set(trackId ? [trackId] : []);
    const seenTitles = new Set(currentTitleNorm ? [currentTitleNorm] : []);
    const results = [];

    // 1. Query Deezer public Artist Radio (keyless, real related-artist similarity graph)
    let candidates = [];
    if (cleanArtist) {
      let dzArtist = await this.fetchDeezerJson(
        `https://api.deezer.com/search/artist?q=${encodeURIComponent(cleanArtist)}&limit=3`
      );
      const exactArtist =
        (dzArtist?.data || []).find((a) => norm(a.name) === norm(cleanArtist)) ||
        dzArtist?.data?.[0];
      let artistId = exactArtist?.id;

      if (!artistId) {
        const searchQ = encodeURIComponent(`artist:"${cleanArtist}" ${cleanName}`);
        const dzSearch = await this.fetchDeezerJson(
          `https://api.deezer.com/search?q=${searchQ}&limit=3`
        );
        artistId = dzSearch?.data?.[0]?.artist?.id;
      }

      if (artistId) {
        const radio = await this.fetchDeezerJson(
          `https://api.deezer.com/artist/${artistId}/radio?limit=25`
        );
        if (Array.isArray(radio?.data)) {
          candidates = radio.data
            .map((t) => ({
              title: t.title_short || t.title || '',
              artist: t.artist?.name || '',
            }))
            .filter((c) => c.title && c.artist && norm(c.title) !== currentTitleNorm);
        }
      }
    }

    // Shuffle candidates slightly for freshness while preferring diverse artists
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }

    const picked = [];
    const artistCount = new Map();
    for (const c of candidates) {
      const aKey = norm(c.artist);
      const count = artistCount.get(aKey) || 0;
      const maxForArtist = aKey === norm(cleanArtist) ? 1 : 2;
      if (count >= maxForArtist) continue;
      artistCount.set(aKey, count + 1);
      picked.push(c);
      if (picked.length >= 6) break;
    }

    // 2. Resolve candidates to exact playable Spotify tracks via Search API (2026 compliant)
    if (picked.length > 0) {
      const resolved = await Promise.all(
        picked.map(async (c) => {
          try {
            const strictQ = encodeURIComponent(`track:"${c.title}" artist:"${c.artist}"`);
            let data = await this.apiRequest(`/search?q=${strictQ}&type=track&limit=2`);
            let items = data?.tracks?.items || [];
            if (items.length === 0) {
              const looseQ = encodeURIComponent(`${c.title} ${c.artist}`);
              data = await this.apiRequest(`/search?q=${looseQ}&type=track&limit=3`);
              items = data?.tracks?.items || [];
            }
            const candArtistNorm = norm(c.artist);
            const item =
              items.find((it) =>
                (it.artists || []).some((a) => {
                  const an = norm(a.name);
                  return an && (an.includes(candArtistNorm) || candArtistNorm.includes(an));
                })
              ) || items[0];
            if (!item || !item.uri) return null;
            return {
              id: item.id,
              uri: item.uri,
              name: item.name,
              primaryArtist: item.artists?.[0]?.name || '',
              artists: (item.artists || []).map((a) => a.name).join(', '),
              album: item.album?.name || '',
              artwork: item.album?.images?.[2]?.url || item.album?.images?.[1]?.url || item.album?.images?.[0]?.url || '',
              durationMs: item.duration_ms || 0,
              tag: norm(item.artists?.[0]?.name) === norm(cleanArtist) ? 'SAME_ARTIST' : 'SIMILAR_VIBE',
            };
          } catch {
            return null;
          }
        })
      );

      for (const item of resolved) {
        if (!item) continue;
        const tNorm = norm(item.name);
        if (seenIds.has(item.id) || seenTitles.has(tNorm)) continue;
        seenIds.add(item.id);
        seenTitles.add(tNorm);
        results.push(item);
        if (results.length >= 5) break;
      }
    }

    // 3. Fallback: Spotify Search by artist/track if fewer than 4 recommendations found
    if (results.length < 4 && cleanArtist) {
      try {
        const q = encodeURIComponent(cleanArtist);
        const data = await this.apiRequest(`/search?q=${q}&type=track&limit=10`);
        for (const item of data?.tracks?.items || []) {
          const tNorm = norm(item.name);
          if (!item.uri || seenIds.has(item.id) || seenTitles.has(tNorm)) continue;
          seenIds.add(item.id);
          seenTitles.add(tNorm);
          results.push({
            id: item.id,
            uri: item.uri,
            name: item.name,
            primaryArtist: item.artists?.[0]?.name || '',
            artists: (item.artists || []).map((a) => a.name).join(', '),
            album: item.album?.name || '',
            artwork: item.album?.images?.[2]?.url || item.album?.images?.[1]?.url || item.album?.images?.[0]?.url || '',
            durationMs: item.duration_ms || 0,
            tag: 'SPOTIFY_SEARCH',
          });
          if (results.length >= 5) break;
        }
      } catch {
        // ignore fallback error
      }
    }

    if (results.length > 0) {
      if (this.recCache.size > 40) {
        const firstKey = this.recCache.keys().next().value;
        this.recCache.delete(firstKey);
      }
      this.recCache.set(cacheKey, results);
    }

    return results;
  }

  async pause() {
    await this.apiRequest('/me/player/pause', { method: 'PUT' });
  }

  async next() {
    return this.runPlaybackCommandWithFallback('/me/player/next', 'POST');
  }

  async previous() {
    return this.runPlaybackCommandWithFallback('/me/player/previous', 'POST');
  }

  async seek(positionMs) {
    const pos = Math.max(0, Math.floor(positionMs));
    await this.apiRequest(`/me/player/seek?position_ms=${pos}`, { method: 'PUT' });
  }

  async setVolume(volumePercent) {
    const vol = Math.max(0, Math.min(100, Math.round(volumePercent)));
    await this.apiRequest(`/me/player/volume?volume_percent=${vol}`, { method: 'PUT' });
  }

  async setShuffle(state) {
    await this.apiRequest(`/me/player/shuffle?state=${state ? 'true' : 'false'}`, {
      method: 'PUT',
    });
  }

  async setRepeat(state) {
    const allowed = ['off', 'context', 'track'];
    const safeState = allowed.includes(state) ? state : 'off';
    await this.apiRequest(`/me/player/repeat?state=${safeState}`, { method: 'PUT' });
  }

  async getWrappedStats(timeRange = 'short_term', forceRefresh = false) {
    const allowed = ['short_term', 'medium_term', 'long_term'];
    const safeRange = allowed.includes(timeRange) ? timeRange : 'short_term';

    const cached = this.wrappedCache.get(safeRange);
    if (!forceRefresh && cached && Date.now() - cached.fetchedAt < 120000) {
      return cached.data;
    }

    const [tracksRes, artistsRes, recentRes] = await Promise.allSettled([
      this.apiRequest(`/me/top/tracks?time_range=${safeRange}&limit=10`),
      this.apiRequest(`/me/top/artists?time_range=${safeRange}&limit=8`),
      this.apiRequest('/me/player/recently-played?limit=15'),
    ]);

    // Check if user needs to re-authorize with user-top-read / user-read-recently-played scopes
    const scopeErr = [tracksRes, artistsRes, recentRes].find(
      (r) =>
        r.status === 'rejected' &&
        (r.reason?.code === 'SCOPE_REQUIRED' ||
          (r.reason?.status === 403 && /scope/i.test(r.reason?.message || '')))
    );
    if (scopeErr) {
      return { scopeUpgradeRequired: true };
    }

    const topTracks = (tracksRes.status === 'fulfilled' ? tracksRes.value?.items || [] : []).map(
      (t, idx) => ({
        rank: idx + 1,
        id: t.id,
        uri: t.uri,
        name: t.name,
        artists: (t.artists || []).map((a) => a.name).join(', '),
        primaryArtist: t.artists?.[0]?.name || '',
        album: t.album?.name || '',
        artwork: t.album?.images?.[2]?.url || t.album?.images?.[1]?.url || t.album?.images?.[0]?.url || '',
        durationMs: t.duration_ms || 0,
      })
    );

    const topArtists = (artistsRes.status === 'fulfilled' ? artistsRes.value?.items || [] : []).map(
      (a, idx) => ({
        rank: idx + 1,
        id: a.id,
        uri: a.uri,
        name: a.name,
        genres: Array.isArray(a.genres) ? a.genres.slice(0, 2) : [],
        artwork: a.images?.[2]?.url || a.images?.[1]?.url || a.images?.[0]?.url || '',
        externalUrl: a.external_urls?.spotify || '',
      })
    );

    // Deduplicate consecutive identical tracks in recently-played
    const recentRaw = recentRes.status === 'fulfilled' ? recentRes.value?.items || [] : [];
    const recentlyPlayed = [];
    for (const entry of recentRaw) {
      const t = entry?.track;
      if (!t || !t.uri) continue;
      recentlyPlayed.push({
        id: t.id,
        uri: t.uri,
        name: t.name,
        artists: (t.artists || []).map((a) => a.name).join(', '),
        artwork: t.album?.images?.[2]?.url || t.album?.images?.[1]?.url || t.album?.images?.[0]?.url || '',
        playedAt: entry.played_at || '',
        durationMs: t.duration_ms || 0,
      });
      if (recentlyPlayed.length >= 12) break;
    }

    // Build Listening Vibe Breakdown from top artists & tracks
    const vibeCounts = new Map();
    const labelMap = {
      synthwave: 'Synthwave',
      electronic: 'Electronic',
      rock: 'Rock',
      jazz: 'Jazz',
      hiphop: 'Hip-Hop',
      lofi: 'Lo-Fi',
      pop: 'Pop / Indie',
    };

    for (const a of topArtists) {
      if (a.genres.length > 0) {
        const g = a.genres[0].replace(/\b\w/g, (c) => c.toUpperCase());
        vibeCounts.set(g, (vibeCounts.get(g) || 0) + 2);
      } else {
        const bucket = this.classifyGenreFromSignals([], a.name, '');
        const lbl = labelMap[bucket] || 'Pop / Indie';
        vibeCounts.set(lbl, (vibeCounts.get(lbl) || 0) + 2);
      }
    }
    for (const t of topTracks) {
      const bucket = this.classifyGenreFromSignals([], t.primaryArtist, t.name);
      const lbl = labelMap[bucket] || 'Pop / Indie';
      vibeCounts.set(lbl, (vibeCounts.get(lbl) || 0) + 1);
    }

    const totalScore = Array.from(vibeCounts.values()).reduce((s, n) => s + n, 0) || 1;
    const vibes = Array.from(vibeCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, score]) => ({
        name,
        percent: Math.max(8, Math.round((score / totalScore) * 100)),
      }));

    const result = {
      scopeUpgradeRequired: false,
      timeRange: safeRange,
      topTracks,
      topArtists,
      recentlyPlayed,
      vibes,
    };

    this.wrappedCache.set(safeRange, { fetchedAt: Date.now(), data: result });
    return result;
  }

  async playArtistByName(artistName) {
    if (!artistName) return { switchedDevice: null };
    const q = encodeURIComponent(`artist:"${artistName}"`);
    const data = await this.apiRequest(`/search?q=${q}&type=track&limit=6`);
    const uris = (data?.tracks?.items || []).map((t) => t.uri).filter(Boolean);
    if (uris.length === 0) {
      throw new Error(`${artistName} için çalınabilir parça bulunamadı.`);
    }
    return this.play(uris);
  }

  async isTrackSaved(trackId, trackUri) {
    if (!trackId) return false;
    // Try unified 2026 library endpoint first, fall back to /me/tracks/contains
    if (trackUri) {
      try {
        const res = await this.apiRequest(
          `/me/library/contains?uris=${encodeURIComponent(trackUri)}`
        );
        if (Array.isArray(res)) return Boolean(res[0]);
      } catch {
        // fall through to legacy endpoint
      }
    }
    try {
      const res = await this.apiRequest(`/me/tracks/contains?ids=${encodeURIComponent(trackId)}`);
      if (Array.isArray(res)) return Boolean(res[0]);
    } catch {
      return false;
    }
    return false;
  }

  async setTrackSaved(trackId, trackUri, saved) {
    if (!trackId) return;
    const method = saved ? 'PUT' : 'DELETE';
    if (trackUri) {
      try {
        await this.apiRequest(`/me/library?uris=${encodeURIComponent(trackUri)}`, { method });
        return;
      } catch {
        // fall through to legacy endpoint
      }
    }
    await this.apiRequest(`/me/tracks?ids=${encodeURIComponent(trackId)}`, { method });
  }
}

module.exports = SpotifyClient;
