(() => {
  const api = window.synthDeck;
  const i18n = window.SpotiDeckI18n;
  const VARIANT_COUNTS = window.SpotiDeckVariantCounts || {
    synthwave: 5,
    electronic: 5,
    lofi: 5,
    hiphop: 5,
    rock: 5,
    jazz: 5,
    pop: 5,
  };

  const DEMO_TRACKS = [
    { id: 'demo-synth-1', name: 'Nightcall (1986 Cyberdeck Mix)', primaryArtist: 'Kavinsky', artists: 'Kavinsky', album: 'OutRun', durationMs: 258000, liked: true, genre: 'synthwave' },
    { id: 'demo-jazz-1', name: 'So What (Midnight Blue Session)', primaryArtist: 'Miles Davis', artists: 'Miles Davis', album: 'Kind of Blue', durationMs: 294000, liked: true, genre: 'jazz' },
    { id: 'demo-rock-1', name: 'Do I Wanna Know? (Overdrive)', primaryArtist: 'Arctic Monkeys', artists: 'Arctic Monkeys', album: 'AM', durationMs: 272000, liked: false, genre: 'rock' },
    { id: 'demo-lofi-1', name: 'Aruarian Dance (Tape Loop)', primaryArtist: 'Nujabes', artists: 'Nujabes', album: 'Samurai Champloo', durationMs: 250000, liked: true, genre: 'lofi' },
    { id: 'demo-hiphop-1', name: 'HUMBLE. (808 Studio Master)', primaryArtist: 'Kendrick Lamar', artists: 'Kendrick Lamar', album: 'DAMN.', durationMs: 177000, liked: false, genre: 'hiphop' },
    { id: 'demo-electro-1', name: 'Voyager (Club Matrix Edit)', primaryArtist: 'Daft Punk', artists: 'Daft Punk', album: 'Discovery', durationMs: 227000, liked: true, genre: 'electronic' },
    { id: 'demo-pop-1', name: 'Let It Happen (Aurora Mix)', primaryArtist: 'Tame Impala', artists: 'Tame Impala', album: 'Currents', durationMs: 266000, liked: false, genre: 'pop' },
    { id: 'demo-synth-2', name: 'Sunset Boulevard 2084', primaryArtist: 'The Midnight', artists: 'The Midnight', album: 'Endless Summer', durationMs: 234000, liked: false, genre: 'synthwave' },
    { id: 'demo-jazz-2', name: 'Almost Blue (Velvet Lounge)', primaryArtist: 'Chet Baker', artists: 'Chet Baker', album: 'Chet in Tokyo', durationMs: 281000, liked: true, genre: 'jazz' },
    { id: 'demo-rock-2', name: 'Enter Sandman (Stage Rig)', primaryArtist: 'Metallica', artists: 'Metallica', album: 'Metallica', durationMs: 331000, liked: true, genre: 'rock' },
    { id: 'demo-lofi-2', name: 'Controlla (Rainy Study Desk)', primaryArtist: 'Idealism', artists: 'Idealism', album: 'Rainy Evening', durationMs: 162000, liked: false, genre: 'lofi' },
    { id: 'demo-hiphop-2', name: 'SICKO MODE (Gold Edition)', primaryArtist: 'Travis Scott', artists: 'Travis Scott', album: 'ASTROWORLD', durationMs: 312000, liked: false, genre: 'hiphop' },
    { id: 'demo-electro-2', name: 'Delilah (Pull Me Out of This)', primaryArtist: 'Fred again..', artists: 'Fred again..', album: 'Actual Life 3', durationMs: 251000, liked: true, genre: 'electronic' },
    { id: 'demo-pop-2', name: 'West Coast (Iridescent)', primaryArtist: 'Lana Del Rey', artists: 'Lana Del Rey', album: 'Ultraviolence', durationMs: 256000, liked: true, genre: 'pop' },
  ];

  // DOM References
  const el = {
    chassis: document.getElementById('chassis'),
    canvas: document.getElementById('synthCanvas'),
    crtOverlay: document.getElementById('crtOverlay'),
    statusLed: document.getElementById('statusLed'),
    demoBadge: document.getElementById('demoBadge'),

    btnWrapped: document.getElementById('btnWrapped'),
    wrappedPanel: document.getElementById('wrappedPanel'),
    wrappedTitleText: document.getElementById('wrappedTitleText'),
    btnRefreshWrapped: document.getElementById('btnRefreshWrapped'),
    btnCloseWrapped: document.getElementById('btnCloseWrapped'),
    rangePills: Array.from(document.querySelectorAll('.range-pill')),
    range4wBtn: document.getElementById('range4wBtn'),
    range6mBtn: document.getElementById('range6mBtn'),
    rangeAllBtn: document.getElementById('rangeAllBtn'),
    wrappedHero: document.getElementById('wrappedHero'),
    wrappedVibes: document.getElementById('wrappedVibes'),
    wtabBtns: Array.from(document.querySelectorAll('.wtab-btn')),
    wtabTracksBtn: document.getElementById('wtabTracksBtn'),
    wtabArtistsBtn: document.getElementById('wtabArtistsBtn'),
    wtabRecentBtn: document.getElementById('wtabRecentBtn'),
    wrappedList: document.getElementById('wrappedList'),

    btnNextVariant: document.getElementById('btnNextVariant'),
    btnCompact: document.getElementById('btnCompact'),
    btnPin: document.getElementById('btnPin'),
    btnSettings: document.getElementById('btnSettings'),
    btnAmbient: document.getElementById('btnAmbient'),
    btnHide: document.getElementById('btnHide'),
    btnClose: document.getElementById('btnClose'),

    fullDeck: document.getElementById('fullDeck'),
    recsPanel: document.getElementById('recsPanel'),
    recsHeader: document.getElementById('recsHeader'),
    recsHeadingText: document.getElementById('recsHeadingText'),
    recsList: document.getElementById('recsList'),
    btnRefreshRecs: document.getElementById('btnRefreshRecs'),
    btnToggleRecs: document.getElementById('btnToggleRecs'),
    compactDeck: document.getElementById('compactDeck'),
    settingsDrawer: document.getElementById('settingsDrawer'),

    artStage: document.getElementById('artStage'),
    albumArt: document.getElementById('albumArt'),
    artFallback: document.getElementById('artFallback'),
    titleWrap: document.getElementById('titleWrap'),
    trackTitle: document.getElementById('trackTitle'),
    trackArtist: document.getElementById('trackArtist'),
    trackAlbum: document.getElementById('trackAlbum'),
    btnLike: document.getElementById('btnLike'),
    btnDeviceChip: document.getElementById('btnDeviceChip'),
    deviceName: document.getElementById('deviceName'),

    timeElapsed: document.getElementById('timeElapsed'),
    timeDuration: document.getElementById('timeDuration'),
    scrubber: document.getElementById('scrubber'),
    scrubberFill: document.getElementById('scrubberFill'),
    scrubberThumb: document.getElementById('scrubberThumb'),

    btnShuffle: document.getElementById('btnShuffle'),
    btnPrev: document.getElementById('btnPrev'),
    btnPlay: document.getElementById('btnPlay'),
    btnNext: document.getElementById('btnNext'),
    btnRepeat: document.getElementById('btnRepeat'),
    iconPlay: document.getElementById('iconPlay'),
    iconPause: document.getElementById('iconPause'),
    repeatOneBadge: document.getElementById('repeatOneBadge'),

    btnMute: document.getElementById('btnMute'),
    volumeSlider: document.getElementById('volumeSlider'),

    compactArt: document.getElementById('compactArt'),
    compactFallback: document.getElementById('compactFallback'),
    compactTitle: document.getElementById('compactTitle'),
    compactArtist: document.getElementById('compactArtist'),
    btnCompactPrev: document.getElementById('btnCompactPrev'),
    btnCompactPlay: document.getElementById('btnCompactPlay'),
    btnCompactNext: document.getElementById('btnCompactNext'),
    iconCompactPlay: document.getElementById('iconCompactPlay'),
    iconCompactPause: document.getElementById('iconCompactPause'),
    compactProgressFill: document.getElementById('compactProgressFill'),

    tabBtns: Array.from(document.querySelectorAll('.tab-btn')),
    tabBtnSpotify: document.getElementById('tabBtnSpotify'),
    tabBtnAppearance: document.getElementById('tabBtnAppearance'),
    tabSpotify: document.getElementById('tabSpotify'),
    tabAppearance: document.getElementById('tabAppearance'),

    step1Pre: document.getElementById('step1Pre'),
    linkDashboard: document.getElementById('linkDashboard'),
    step1Post: document.getElementById('step1Post'),
    step2Text: document.getElementById('step2Text'),
    step3Text: document.getElementById('step3Text'),
    labelClientId: document.getElementById('labelClientId'),
    redirectUriText: document.getElementById('redirectUriText'),
    btnCopyUri: document.getElementById('btnCopyUri'),
    inputClientId: document.getElementById('inputClientId'),
    btnConnectSpotify: document.getElementById('btnConnectSpotify'),
    btnDisconnectSpotify: document.getElementById('btnDisconnectSpotify'),

    labelLanguage: document.getElementById('labelLanguage'),
    langBtns: Array.from(document.querySelectorAll('.lang-btn')),
    labelFx: document.getElementById('labelFx'),
    labelScanlines: document.getElementById('labelScanlines'),
    labelScale: document.getElementById('labelScale'),
    labelOpacity: document.getElementById('labelOpacity'),
    devicesHeadingText: document.getElementById('devicesHeadingText'),

    toggleFx: document.getElementById('toggleFx'),
    toggleScanlines: document.getElementById('toggleScanlines'),
    scaleSlider: document.getElementById('scaleSlider'),
    scaleValue: document.getElementById('scaleValue'),
    scaleBtns: Array.from(document.querySelectorAll('.scale-btn')),
    opacitySlider: document.getElementById('opacitySlider'),
    opacityValue: document.getElementById('opacityValue'),
    btnRefreshDevices: document.getElementById('btnRefreshDevices'),
    devicesList: document.getElementById('devicesList'),

    toast: document.getElementById('toast'),
  };

  const state = {
    settings: {
      clientId: '',
      isAuthenticated: false,
      alwaysOnTop: true,
      compactMode: false,
      ambientMode: false,
      showRecommendations: true,
      fxEnabled: true,
      scanlines: true,
      opacity: 0.96,
      scalePercent: 50,
      language: 'en',
    },
    redirectUri: 'http://127.0.0.1:8888/callback',
    drawerOpen: false,
    activeTab: 'spotify',

    wrappedOpen: false,
    wrappedRange: 'short_term',
    wrappedTab: 'tracks',
    wrappedLoading: false,
    wrappedData: null,

    activeGenre: 'synthwave',
    activeVariant: 0,
    recentVariantsByGenre: {},

    isLive: false,
    active: true,
    isPlaying: true,
    progressMs: 74000,
    durationMs: DEMO_TRACKS[0].durationMs,
    shuffleState: false,
    repeatState: 'off',
    volume: 72,
    mutedVolume: 72,
    liked: DEMO_TRACKS[0].liked,
    deviceName: 'DEMO DECK',
    track: { ...DEMO_TRACKS[0], artwork: '', externalUrl: '' },

    demoIndex: 0,
    lastCheckedSavedTrackId: null,
    lastRecTrackId: null,
    lastGenreTrackId: null,
    recommendations: [],
    recsLoading: false,
    lastTickTs: performance.now(),
    isScrubbing: false,
    pollTimer: null,
    volumeDebounce: null,
    toastTimer: null,
  };

  const fx = new window.SpotiDeckCanvas(el.canvas);

  function lang() {
    return state.settings.language === 'tr' ? 'tr' : 'en';
  }

  function t(key, vars = null) {
    return i18n.t(lang(), key, vars);
  }

  function formatPercent(n) {
    return lang() === 'tr' ? `%${n}` : `${n}%`;
  }

  function formatTime(ms) {
    const totalSec = Math.max(0, Math.floor((ms || 0) / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function showToast(message, isError = false) {
    clearTimeout(state.toastTimer);
    el.toast.textContent = message;
    el.toast.classList.toggle('error', isError);
    el.toast.classList.remove('hidden');
    state.toastTimer = setTimeout(() => {
      el.toast.classList.add('hidden');
    }, 3000);
  }

  function updateSliderVisual(slider, value) {
    slider.style.setProperty('--val', `${value}%`);
  }

  function localizeRecTag(tag) {
    if (tag === 'SAME_ARTIST') return t('tagSameArtist');
    if (tag === 'SIMILAR_VIBE') return t('tagSimilarVibe');
    if (tag === 'SPOTIFY_SEARCH') return t('tagSpotifySearch');
    return tag || '';
  }

  // ==================== LIVE I18N APPLICATION ====================
  function applyLanguage() {
    document.documentElement.lang = lang();

    // Topbar tooltips
    el.btnWrapped.title = t('wrappedBtnTitle');
    el.btnNextVariant.title = t('variantBtnTitle');
    el.btnCompact.title = t('compactBtnTitle');
    el.btnPin.title = t('pinBtnTitle');
    el.btnSettings.title = t('settingsBtnTitle');
    el.btnAmbient.title = t('ambientBtnTitle');
    el.btnHide.title = t('hideBtnTitle');
    el.btnClose.title = t('closeBtnTitle');

    // Main deck tooltips
    el.artStage.title = t('artStageTitle');
    el.btnLike.title = t('likeBtnTitle');
    el.btnDeviceChip.title = t('deviceChipTitle');
    el.btnShuffle.title = t('shuffleTitle');
    el.btnPrev.title = t('prevTitle');
    el.btnCompactPrev.title = t('prevTitle');
    el.btnPlay.title = t('playPauseTitle');
    el.btnCompactPlay.title = t('playPauseTitle');
    el.btnNext.title = t('nextTitle');
    el.btnCompactNext.title = t('nextTitle');
    el.btnRepeat.title = t('repeatTitle');
    el.btnMute.title = t('muteTitle');

    // Recommendations
    el.recsHeadingText.textContent = t('recsHeading');
    el.btnRefreshRecs.title = t('recsRefreshTitle');
    el.btnToggleRecs.title = t('recsToggleTitle');

    // Wrapped panel
    el.wrappedTitleText.textContent = t('wrappedTitle');
    el.btnRefreshWrapped.title = t('wrappedRefreshTitle');
    el.btnCloseWrapped.title = t('wrappedCloseTitle');
    el.range4wBtn.textContent = t('range4w');
    el.range6mBtn.textContent = t('range6m');
    el.rangeAllBtn.textContent = t('rangeAll');
    el.wtabTracksBtn.textContent = t('wtabTracks');
    el.wtabArtistsBtn.textContent = t('wtabArtists');
    el.wtabRecentBtn.textContent = t('wtabRecent');

    // Settings tabs & labels
    el.tabBtnSpotify.textContent = t('tabSpotify');
    el.tabBtnAppearance.textContent = t('tabAppearance');
    el.step1Pre.textContent = t('step1Pre');
    el.linkDashboard.textContent = t('step1Link');
    el.step1Post.textContent = t('step1Post');
    el.step2Text.innerHTML = t('step2Html');
    el.step3Text.innerHTML = t('step3Html');
    el.btnCopyUri.textContent = t('copy');
    el.labelClientId.textContent = t('clientIdLabel');
    el.inputClientId.placeholder = t('clientIdPlaceholder');
    el.btnDisconnectSpotify.textContent = t('disconnectSpotify');
    el.btnConnectSpotify.textContent = state.isLive ? t('reconnectSpotify') : t('connectSpotify');

    el.labelLanguage.textContent = t('languageLabel');
    el.labelFx.textContent = t('fxLabel');
    el.labelScanlines.textContent = t('scanlinesLabel');
    el.labelScale.textContent = t('scaleLabel');
    el.labelOpacity.textContent = t('opacityLabel');
    el.devicesHeadingText.textContent = t('devicesHeading');
    el.btnRefreshDevices.textContent = t('refresh');

    el.langBtns.forEach((b) => b.classList.toggle('active', b.dataset.lang === lang()));
    el.scaleBtns.forEach((b) => {
      b.textContent = formatPercent(Number(b.dataset.scale));
    });
    el.scaleValue.textContent = formatPercent(Number(el.scaleSlider.value));
    el.opacityValue.textContent = formatPercent(Number(el.opacitySlider.value));

    renderPlayback();
    renderRecommendations();
    if (state.wrappedOpen) renderWrappedPanel();
    if (state.drawerOpen && state.activeTab === 'appearance') loadDevices();
  }

  // ==================== SILENT BACKGROUND THEME & VARIANT ENGINE ====================
  function pickFreshVariant(genre) {
    const count = VARIANT_COUNTS[genre] || 5;
    const recent = state.recentVariantsByGenre[genre] || [];
    const candidates = [];
    for (let i = 0; i < count; i++) {
      if (!recent.includes(i)) candidates.push(i);
    }
    const pool =
      candidates.length > 0
        ? candidates
        : Array.from({ length: count }, (_, i) => i).filter((i) => i !== recent[recent.length - 1]);
    const chosen = pool[Math.floor(Math.random() * pool.length)] ?? 0;

    const updated = [...recent, chosen].slice(-Math.min(3, count - 1));
    state.recentVariantsByGenre[genre] = updated;
    return chosen;
  }

  function applyTheme(genre, variantIndex = null) {
    const safeGenre = VARIANT_COUNTS[genre] ? genre : 'synthwave';
    const count = VARIANT_COUNTS[safeGenre];
    const vIdx =
      typeof variantIndex === 'number'
        ? ((variantIndex % count) + count) % count
        : pickFreshVariant(safeGenre);

    state.activeGenre = safeGenre;
    state.activeVariant = vIdx;

    el.chassis.setAttribute('data-genre', safeGenre);
    el.chassis.setAttribute('data-variant', String(vIdx));
    fx.setTheme(safeGenre, vIdx);
  }

  async function detectAndApplyGenreForCurrentTrack() {
    if (!state.track) return;
    const trackKey = state.track.id || state.track.name;
    if (state.lastGenreTrackId === trackKey) return;
    state.lastGenreTrackId = trackKey;

    if (!state.isLive) {
      applyTheme(state.track.genre || 'synthwave', null);
      return;
    }

    const res = await api.detectGenre({
      trackId: state.track.id,
      trackName: state.track.name,
      primaryArtist: state.track.primaryArtist || state.track.artists.split(',')[0],
      primaryArtistId: state.track.primaryArtistId || null,
    });

    if ((state.track?.id || state.track?.name) !== trackKey) return;
    if (res.ok && res.data?.genre) {
      applyTheme(res.data.genre, null);
    } else {
      applyTheme(state.activeGenre, null);
    }
  }

  // ==================== WINDOW & SETTINGS UI ====================
  function applyWindowMode() {
    const showRecs = state.settings.showRecommendations !== false;
    const showWrapped = Boolean(state.wrappedOpen) && !state.settings.compactMode;

    el.chassis.classList.toggle('drawer-open', state.drawerOpen);
    el.chassis.classList.toggle('wrapped-open', showWrapped);
    el.wrappedPanel.classList.toggle('hidden', !showWrapped);
    el.btnWrapped.classList.toggle('active', showWrapped);

    if (state.drawerOpen) {
      el.fullDeck.classList.remove('hidden');
      el.recsPanel.classList.add('hidden');
      el.compactDeck.classList.add('hidden');
      el.settingsDrawer.classList.remove('hidden');
      el.btnCompact.classList.remove('active');
      el.btnSettings.classList.add('active');
      fx.setCompact(false);
      api.setWindowMode('drawer', showWrapped);
    } else if (state.settings.compactMode) {
      el.fullDeck.classList.add('hidden');
      el.recsPanel.classList.add('hidden');
      el.compactDeck.classList.remove('hidden');
      el.settingsDrawer.classList.add('hidden');
      el.btnCompact.classList.add('active');
      el.btnSettings.classList.remove('active');
      fx.setCompact(true);
      api.setWindowMode('compact', false);
    } else {
      el.fullDeck.classList.remove('hidden');
      el.recsPanel.classList.remove('hidden');
      el.recsPanel.classList.toggle('collapsed', !showRecs);
      el.compactDeck.classList.add('hidden');
      el.settingsDrawer.classList.add('hidden');
      el.btnCompact.classList.remove('active');
      el.btnSettings.classList.remove('active');
      fx.setCompact(false);
      api.setWindowMode(showRecs ? 'normal' : 'normal-collapsed', showWrapped);
    }
    setTimeout(() => fx.resize(), 45);
  }

  // ==================== LEFT WRAPPED PANEL ====================
  function formatTimeAgo(iso) {
    if (!iso) return '';
    const diffMin = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
    if (diffMin < 60) return t('timeMin', { n: diffMin });
    const h = Math.floor(diffMin / 60);
    if (h < 24) return t('timeHour', { n: h });
    return t('timeDay', { n: Math.floor(h / 24) });
  }

  function getDemoWrappedData() {
    const topTracks = DEMO_TRACKS.slice(0, 8).map((tr, i) => ({
      rank: i + 1,
      id: tr.id,
      uri: '',
      name: tr.name,
      artists: tr.artists,
      artwork: '',
      durationMs: tr.durationMs,
    }));
    const seen = new Set();
    const topArtists = [];
    for (const tr of DEMO_TRACKS) {
      if (seen.has(tr.primaryArtist)) continue;
      seen.add(tr.primaryArtist);
      topArtists.push({
        rank: topArtists.length + 1,
        name: tr.primaryArtist,
        genres: [],
        artwork: '',
      });
      if (topArtists.length >= 6) break;
    }
    const recentlyPlayed = DEMO_TRACKS.slice(0, 6).map((tr, i) => ({
      id: tr.id,
      name: tr.name,
      artists: tr.artists,
      artwork: '',
      playedAt: new Date(Date.now() - (i + 1) * 9 * 60000).toISOString(),
    }));
    return {
      scopeUpgradeRequired: false,
      topTracks,
      topArtists,
      recentlyPlayed,
      vibes: [
        { name: 'Synthwave', percent: 34 },
        { name: 'Electronic', percent: 26 },
        { name: 'Rock', percent: 22 },
        { name: 'Jazz', percent: 18 },
      ],
    };
  }

  async function loadWrappedStats(forceRefresh = false) {
    if (!state.isLive) {
      state.wrappedLoading = false;
      state.wrappedData = getDemoWrappedData();
      renderWrappedPanel();
      return;
    }

    state.wrappedLoading = true;
    renderWrappedPanel();
    const res = await api.getWrapped(state.wrappedRange, forceRefresh);
    state.wrappedLoading = false;

    if (!res.ok) {
      if (res.code === 'SCOPE_REQUIRED') {
        state.wrappedData = { scopeUpgradeRequired: true };
      } else {
        state.wrappedData = null;
        showToast(res.error || t('toastWrappedFetchErr'), true);
      }
      renderWrappedPanel();
      return;
    }

    state.wrappedData = res.data;
    renderWrappedPanel();
  }

  function renderWrappedPanel() {
    el.btnRefreshWrapped.classList.toggle('spinning', state.wrappedLoading);
    el.rangePills.forEach((b) => b.classList.toggle('active', b.dataset.range === state.wrappedRange));
    el.wtabBtns.forEach((b) => b.classList.toggle('active', b.dataset.wtab === state.wrappedTab));

    if (state.wrappedLoading) {
      el.wrappedHero.innerHTML = '';
      el.wrappedVibes.innerHTML = '';
      el.wrappedList.innerHTML = `<div class="recs-state">${escapeHtml(t('wrappedLoading'))}</div>`;
      return;
    }

    const d = state.wrappedData;
    if (!d) {
      el.wrappedHero.innerHTML = '';
      el.wrappedVibes.innerHTML = '';
      el.wrappedList.innerHTML = `<div class="recs-state">${escapeHtml(t('wrappedNoData'))}</div>`;
      return;
    }

    if (d.scopeUpgradeRequired) {
      el.wrappedHero.innerHTML = '';
      el.wrappedVibes.innerHTML = '';
      el.wrappedList.innerHTML = `
        <div class="scope-upgrade-card">
          <div>${escapeHtml(t('wrappedScopeDesc'))}</div>
          <button class="primary-neon-btn" id="btnUpgradeWrappedScope">${escapeHtml(t('wrappedScopeBtn'))}</button>
        </div>
      `;
      const btn = document.getElementById('btnUpgradeWrappedScope');
      if (btn) {
        btn.addEventListener('click', async () => {
          const cid = state.settings.clientId;
          if (!cid) {
            state.drawerOpen = true;
            setDrawerTab('spotify');
            applyWindowMode();
            showToast(t('toastEnterClientId'));
            return;
          }
          btn.disabled = true;
          btn.textContent = t('waitingBrowser');
          try {
            state.settings = await api.connectSpotify(cid);
            applySettingsUI();
            showToast(t('toastWrappedPermOk'));
            loadWrappedStats(true);
          } catch (err) {
            showToast(err?.message || t('toastWrappedPermErr'), true);
            btn.disabled = false;
            btn.textContent = t('wrappedScopeBtn');
          }
        });
      }
      return;
    }

    const topArtist = d.topArtists?.[0];
    const topTrack = d.topTracks?.[0];
    el.wrappedHero.innerHTML = '';

    if (topArtist) {
      const card = document.createElement('div');
      card.className = 'hero-card';
      card.title = t('playActionTitle', { name: topArtist.name });
      card.innerHTML = `
        ${topArtist.artwork ? `<img class="hero-avatar" src="${escapeHtml(topArtist.artwork)}" alt="" />` : '<div class="hero-avatar"></div>'}
        <div class="hero-meta">
          <span class="hero-kicker">${escapeHtml(t('heroTopArtist'))}</span>
          <span class="hero-val">${escapeHtml(topArtist.name)}</span>
        </div>
      `;
      card.addEventListener('click', () => playWrappedArtist(topArtist));
      el.wrappedHero.appendChild(card);
    }

    if (topTrack) {
      const card = document.createElement('div');
      card.className = 'hero-card';
      card.title = t('playActionTitle', { name: topTrack.name });
      card.innerHTML = `
        ${topTrack.artwork ? `<img class="hero-avatar square" src="${escapeHtml(topTrack.artwork)}" alt="" />` : '<div class="hero-avatar square"></div>'}
        <div class="hero-meta">
          <span class="hero-kicker">${escapeHtml(t('heroTopTrack'))}</span>
          <span class="hero-val">${escapeHtml(topTrack.name)}</span>
        </div>
      `;
      card.addEventListener('click', () => playWrappedTrack(topTrack, d.topTracks));
      el.wrappedHero.appendChild(card);
    }

    const vibes = d.vibes || [];
    const swatches = ['var(--accent-1)', 'var(--accent-2)', 'var(--accent-3)', '#ffd166'];
    if (vibes.length > 0) {
      el.wrappedVibes.innerHTML = `
        <div class="vibe-bar-track">
          ${vibes.map((v, i) => `<div class="vibe-seg" style="width:${v.percent}%;background:${swatches[i % swatches.length]}"></div>`).join('')}
        </div>
        <div class="vibe-legend">
          ${vibes
            .map(
              (v, i) =>
                `<span class="vibe-legend-item"><span class="vibe-swatch" style="background:${swatches[i % swatches.length]}"></span>${escapeHtml(v.name)} ${formatPercent(v.percent)}</span>`
            )
            .join('')}
        </div>
      `;
    } else {
      el.wrappedVibes.innerHTML = '';
    }

    el.wrappedList.innerHTML = '';
    if (state.wrappedTab === 'tracks') {
      const list = d.topTracks || [];
      if (!list.length) {
        el.wrappedList.innerHTML = `<div class="recs-state">${escapeHtml(t('noTracksPeriod'))}</div>`;
        return;
      }
      for (const item of list) {
        const row = document.createElement('div');
        row.className = 'w-item';
        row.innerHTML = `
          <span class="w-rank${item.rank <= 3 ? ' top' : ''}">#${item.rank}</span>
          ${item.artwork ? `<img class="w-art" src="${escapeHtml(item.artwork)}" alt="" />` : '<div class="w-art"></div>'}
          <div class="w-info">
            <div class="w-name">${escapeHtml(item.name)}</div>
            <div class="w-sub">${escapeHtml(item.artists)}</div>
          </div>
          <span class="w-meta">${formatTime(item.durationMs)}</span>
        `;
        row.addEventListener('click', () => playWrappedTrack(item, list));
        el.wrappedList.appendChild(row);
      }
    } else if (state.wrappedTab === 'artists') {
      const list = d.topArtists || [];
      if (!list.length) {
        el.wrappedList.innerHTML = `<div class="recs-state">${escapeHtml(t('noArtistsPeriod'))}</div>`;
        return;
      }
      for (const item of list) {
        const row = document.createElement('div');
        row.className = 'w-item';
        row.innerHTML = `
          <span class="w-rank${item.rank <= 3 ? ' top' : ''}">#${item.rank}</span>
          ${item.artwork ? `<img class="w-art round" src="${escapeHtml(item.artwork)}" alt="" />` : '<div class="w-art round"></div>'}
          <div class="w-info">
            <div class="w-name">${escapeHtml(item.name)}</div>
            <div class="w-sub">${escapeHtml((item.genres || []).join(' · ') || t('clickArtistPlay'))}</div>
          </div>
        `;
        row.addEventListener('click', () => playWrappedArtist(item));
        el.wrappedList.appendChild(row);
      }
    } else {
      const list = d.recentlyPlayed || [];
      if (!list.length) {
        el.wrappedList.innerHTML = `<div class="recs-state">${escapeHtml(t('noRecent'))}</div>`;
        return;
      }
      for (const item of list) {
        const row = document.createElement('div');
        row.className = 'w-item';
        row.innerHTML = `
          ${item.artwork ? `<img class="w-art" src="${escapeHtml(item.artwork)}" alt="" />` : '<div class="w-art"></div>'}
          <div class="w-info">
            <div class="w-name">${escapeHtml(item.name)}</div>
            <div class="w-sub">${escapeHtml(item.artists)}</div>
          </div>
          <span class="w-meta">${formatTimeAgo(item.playedAt)}</span>
        `;
        row.addEventListener('click', () => playWrappedTrack(item, list));
        el.wrappedList.appendChild(row);
      }
    }
  }

  async function playWrappedTrack(item, list = []) {
    if (!state.isLive) {
      const idx = DEMO_TRACKS.findIndex((tr) => tr.id === item.id);
      if (idx !== -1) loadDemoTrack(idx, true);
      showToast(t('toastPlaying', { name: item.name }));
      return;
    }
    if (!item.uri) return;
    const startIdx = list.findIndex((x) => x.uri === item.uri);
    const uris =
      startIdx >= 0 ? list.slice(startIdx).map((x) => x.uri).filter(Boolean) : [item.uri];
    showToast(t('toastStarting', { name: item.name }));
    const ok = await runSpotifyAction(() => api.play(uris), 450, true);
    if (ok) {
      state.isPlaying = true;
      renderPlayback();
    }
  }

  async function playWrappedArtist(artist) {
    if (!state.isLive) {
      const idx = DEMO_TRACKS.findIndex((tr) => tr.primaryArtist === artist.name);
      if (idx !== -1) loadDemoTrack(idx, true);
      showToast(t('toastPlaying', { name: artist.name }));
      return;
    }
    showToast(t('toastStarting', { name: artist.name }));
    const ok = await runSpotifyAction(() => api.playArtist(artist.name), 550, true);
    if (ok) {
      state.isPlaying = true;
      renderPlayback();
    }
  }

  function applySettingsUI() {
    const s = state.settings;
    state.isLive = Boolean(s.isAuthenticated);

    el.btnPin.classList.toggle('active', Boolean(s.alwaysOnTop));
    el.btnAmbient.classList.toggle('active', Boolean(s.ambientMode));
    el.chassis.classList.toggle('ambient-mode', Boolean(s.ambientMode));
    el.inputClientId.value = s.clientId || '';
    el.toggleFx.checked = s.fxEnabled !== false;
    el.toggleScanlines.checked = s.scanlines !== false;

    const opPct = Math.round((s.opacity ?? 0.96) * 100);
    el.opacitySlider.value = opPct;
    el.opacityValue.textContent = formatPercent(opPct);
    updateSliderVisual(el.opacitySlider, ((opPct - 60) / 40) * 100);
    document.documentElement.style.setProperty('--deck-opacity', String(s.opacity ?? 0.96));

    const scPct = typeof s.scalePercent === 'number' ? s.scalePercent : 50;
    el.scaleSlider.value = scPct;
    el.scaleValue.textContent = formatPercent(scPct);
    updateSliderVisual(el.scaleSlider, ((scPct - 40) / 60) * 100);
    el.scaleBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.scale) === scPct));

    fx.setEnabled(s.fxEnabled !== false);
    el.crtOverlay.classList.toggle('off', s.scanlines === false);

    el.statusLed.classList.toggle('live', state.isLive);
    el.statusLed.classList.remove('error');
    el.demoBadge.classList.toggle('hidden', state.isLive);

    el.btnDisconnectSpotify.classList.toggle('hidden', !state.isLive);
    el.btnConnectSpotify.textContent = state.isLive ? t('reconnectSpotify') : t('connectSpotify');
  }

  function updateMarquee() {
    el.trackTitle.classList.remove('scrolling');
    requestAnimationFrame(() => {
      const overflow = el.trackTitle.scrollWidth - el.titleWrap.clientWidth;
      if (overflow > 6) {
        el.trackTitle.style.setProperty('--scroll-dist', `-${overflow + 14}px`);
        el.trackTitle.classList.add('scrolling');
      }
    });
  }

  function renderPlayback() {
    const tr = state.track;
    const playing = state.active && state.isPlaying;

    el.chassis.classList.toggle('playing', playing);
    fx.setPlaying(playing);

    const titleText = tr ? tr.name : t('noActiveTrack');
    const artistText = tr ? tr.artists : t('startPlaybackHint');
    const albumText = tr ? tr.album : t('waitingHint');

    if (el.trackTitle.textContent !== titleText) {
      el.trackTitle.textContent = titleText;
      updateMarquee();
    }
    el.trackArtist.textContent = artistText;
    el.trackAlbum.textContent = albumText;
    el.deviceName.textContent =
      state.deviceName || (state.isLive ? t('waitingDevice') : 'DEMO DECK');

    el.compactTitle.textContent = titleText;
    el.compactArtist.textContent = artistText;

    const hasArt = Boolean(tr && tr.artwork);
    if (hasArt) {
      if (el.albumArt.src !== tr.artwork) {
        el.albumArt.src = tr.artwork;
        el.compactArt.src = tr.artwork;
      }
      el.albumArt.classList.remove('hidden');
      el.artFallback.classList.add('hidden');
      el.compactArt.classList.remove('hidden');
      el.compactFallback.classList.add('hidden');
    } else {
      el.albumArt.classList.add('hidden');
      el.artFallback.classList.remove('hidden');
      el.compactArt.classList.add('hidden');
      el.compactFallback.classList.remove('hidden');
    }

    el.iconPlay.classList.toggle('hidden', playing);
    el.iconPause.classList.toggle('hidden', !playing);
    el.iconCompactPlay.classList.toggle('hidden', playing);
    el.iconCompactPause.classList.toggle('hidden', !playing);

    el.btnShuffle.classList.toggle('active', Boolean(state.shuffleState));
    el.btnRepeat.classList.toggle('active', state.repeatState !== 'off');
    el.repeatOneBadge.classList.toggle('hidden', state.repeatState !== 'track');
    el.btnLike.classList.toggle('liked', Boolean(state.liked));

    el.volumeSlider.value = state.volume;
    updateSliderVisual(el.volumeSlider, state.volume);

    renderProgress();
  }

  function renderProgress() {
    if (state.isScrubbing) return;
    const dur = Math.max(1, state.durationMs || 1);
    const prog = Math.min(dur, Math.max(0, state.progressMs || 0));
    const pct = (prog / dur) * 100;

    el.timeElapsed.textContent = formatTime(prog);
    el.timeDuration.textContent = state.durationMs ? formatTime(dur) : '--:--';
    el.scrubberFill.style.width = `${pct}%`;
    el.scrubberThumb.style.left = `${pct}%`;
    el.compactProgressFill.style.width = `${pct}%`;
  }

  function startClockLoop() {
    setInterval(() => {
      const now = performance.now();
      const delta = now - state.lastTickTs;
      state.lastTickTs = now;

      if (state.active && state.isPlaying && state.durationMs > 0) {
        state.progressMs += delta;
        if (state.progressMs >= state.durationMs) {
          if (!state.isLive) {
            if (state.repeatState === 'track') {
              state.progressMs = 0;
            } else {
              loadDemoTrack((state.demoIndex + 1) % DEMO_TRACKS.length, true);
            }
          } else {
            state.progressMs = state.durationMs;
            schedulePoll(400);
          }
        }
        renderProgress();
      }
    }, 250);
  }

  function loadDemoTrack(index, keepPlaying = true) {
    state.demoIndex = (index + DEMO_TRACKS.length) % DEMO_TRACKS.length;
    const item = DEMO_TRACKS[state.demoIndex];
    state.active = true;
    state.isPlaying = keepPlaying;
    state.progressMs = 0;
    state.durationMs = item.durationMs;
    state.liked = item.liked;
    state.deviceName = 'DEMO DECK';
    state.track = { ...item, artwork: '', externalUrl: '' };
    state.lastGenreTrackId = null;
    detectAndApplyGenreForCurrentTrack();
    renderPlayback();
    refreshRecommendations(false);
  }

  // ==================== RECOMMENDATIONS ====================
  function renderRecommendations() {
    el.btnRefreshRecs.classList.toggle('spinning', state.recsLoading);

    if (state.recsLoading) {
      el.recsList.innerHTML = `<div class="recs-state">${escapeHtml(t('recsScanning'))}</div>`;
      return;
    }

    if (!state.track) {
      el.recsList.innerHTML = `<div class="recs-state">${escapeHtml(t('recsNeedTrack'))}</div>`;
      return;
    }

    if (!state.recommendations.length) {
      el.recsList.innerHTML = `<div class="recs-state">${escapeHtml(t('recsEmpty'))}</div>`;
      return;
    }

    el.recsList.innerHTML = '';
    for (const rec of state.recommendations) {
      const row = document.createElement('div');
      row.className = 'rec-item';
      row.title = t('recClickPlay', { name: rec.name, artists: rec.artists });

      const artHtml = rec.artwork
        ? `<img src="${escapeHtml(rec.artwork)}" alt="" />`
        : '<div class="theme-emblem small"></div>';
      const localizedTag = localizeRecTag(rec.tag);

      row.innerHTML = `
        <div class="rec-art-box">
          ${artHtml}
          <div class="rec-play-overlay">
            <svg viewBox="0 0 24 24"><path d="M7 5l13 7-13 7V5z" fill="currentColor"/></svg>
          </div>
        </div>
        <div class="rec-info">
          <div class="rec-name">${escapeHtml(rec.name)}</div>
          <div class="rec-artist">${escapeHtml(rec.artists)}</div>
        </div>
        <div class="rec-right">
          ${localizedTag ? `<span class="rec-tag">${escapeHtml(localizedTag)}</span>` : ''}
          <span class="rec-dur">${formatTime(rec.durationMs)}</span>
          ${state.isLive ? `<button class="rec-queue-btn" title="${escapeHtml(t('queueBtnTitle'))}">+</button>` : ''}
        </div>
      `;

      const queueBtn = row.querySelector('.rec-queue-btn');
      if (queueBtn) {
        queueBtn.addEventListener('click', async (e) => {
          e.stopPropagation();
          const ok = await runSpotifyAction(() => api.addToQueue(rec.uri), 800);
          if (ok) showToast(t('toastAddedQueue', { name: rec.name }));
        });
      }

      row.addEventListener('click', () => playRecommendation(rec));
      el.recsList.appendChild(row);
    }
  }

  async function refreshRecommendations(forceRefresh = false) {
    if (!state.track) {
      state.recommendations = [];
      state.recsLoading = false;
      renderRecommendations();
      return;
    }

    const currentKey = state.track.id || state.track.name;
    if (!forceRefresh && state.lastRecTrackId === currentKey && state.recommendations.length > 0) {
      return;
    }
    state.lastRecTrackId = currentKey;

    if (!state.isLive) {
      const curGenre = state.track.genre || 'synthwave';
      const others = DEMO_TRACKS.filter((tr) => tr.id !== state.track.id);
      const sameGenre = others.filter((tr) => tr.genre === curGenre);
      const otherGenres = others.filter((tr) => tr.genre !== curGenre);
      const shuffleArr = (arr) => {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      };
      const picked = [...shuffleArr(sameGenre), ...shuffleArr(otherGenres)].slice(0, 4);
      state.recommendations = picked.map((tr) => ({ ...tr, artwork: '', tag: '' }));
      state.recsLoading = false;
      renderRecommendations();
      return;
    }

    state.recsLoading = true;
    renderRecommendations();
    const res = await api.getRecommendations({
      trackId: state.track.id,
      trackName: state.track.name,
      primaryArtist: state.track.primaryArtist || state.track.artists.split(',')[0],
      forceRefresh,
    });

    if ((state.track?.id || state.track?.name) !== currentKey) return;

    state.recsLoading = false;
    state.recommendations = res.ok && Array.isArray(res.data) ? res.data : [];
    renderRecommendations();
  }

  async function playRecommendation(rec) {
    if (!state.isLive) {
      const idx = DEMO_TRACKS.findIndex((tr) => tr.id === rec.id);
      if (idx !== -1) {
        loadDemoTrack(idx, true);
        showToast(t('toastPlaying', { name: rec.name }));
      }
      return;
    }

    if (!rec.uri) return;
    const otherUris = state.recommendations
      .filter((r) => r.uri && r.uri !== rec.uri)
      .map((r) => r.uri);
    const uris = [rec.uri, ...otherUris];

    showToast(t('toastStarting', { name: rec.name }));
    const ok = await runSpotifyAction(() => api.play(uris), 450, true);
    if (ok) {
      state.isPlaying = true;
      renderPlayback();
    }
  }

  // ==================== SPOTIFY POLLING & CONTROLS ====================
  function schedulePoll(delayMs) {
    clearTimeout(state.pollTimer);
    if (!state.isLive) return;
    state.pollTimer = setTimeout(() => pollSpotify(), delayMs);
  }

  async function pollSpotify() {
    if (!state.isLive) return;
    const res = await api.getPlayback();

    if (!res.ok) {
      if (res.code === 'AUTH_REQUIRED') {
        state.settings.isAuthenticated = false;
        applySettingsUI();
        showToast(t('toastSessionExpired'), true);
        return;
      }
      if (res.code === 'RATE_LIMITED') {
        el.statusLed.classList.add('error');
        schedulePoll(8000);
        return;
      }
      el.statusLed.classList.add('error');
      if (res.error) showToast(`Spotify API: ${res.error}`, true);
      schedulePoll(6000);
      return;
    }

    el.statusLed.classList.remove('error');
    const data = res.data;

    if (!data || !data.active || !data.track) {
      state.active = false;
      state.isPlaying = false;
      state.track = null;
      state.durationMs = 0;
      state.progressMs = 0;
      state.deviceName = data?.device?.name || t('noActiveDeviceChip');
      renderPlayback();
      renderRecommendations();
      schedulePoll(5500);
      return;
    }

    state.active = true;
    state.isPlaying = data.isPlaying;
    state.progressMs = data.progressMs;
    state.durationMs = data.durationMs;
    state.shuffleState = data.shuffleState;
    state.repeatState = data.repeatState;
    state.deviceName = data.device?.name || 'SPOTIFY CONNECT';
    if (data.device && typeof data.device.volumePercent === 'number') {
      state.volume = data.device.volumePercent;
    }
    state.track = data.track;
    state.lastTickTs = performance.now();

    if (data.track.id && data.track.id !== state.lastCheckedSavedTrackId) {
      state.lastCheckedSavedTrackId = data.track.id;
      api.isTrackSaved(data.track.id, data.track.uri).then((savedRes) => {
        if (savedRes.ok && state.track?.id === data.track.id) {
          state.liked = Boolean(savedRes.data);
          el.btnLike.classList.toggle('liked', state.liked);
        }
      });
      detectAndApplyGenreForCurrentTrack();
      refreshRecommendations(false);
    }

    renderPlayback();
    schedulePoll(state.isPlaying ? 3000 : 6000);
  }

  async function runSpotifyAction(fn, afterDelay = 450, followUpSync = false) {
    const res = await fn();
    if (!res.ok) {
      if (res.code === 'NO_ACTIVE_DEVICE') showToast(t('toastNoActiveDevice'), true);
      else if (res.code === 'PREMIUM_REQUIRED') showToast(t('toastPremiumRequired'), true);
      else if (res.code === 'AUTH_REQUIRED') {
        state.settings.isAuthenticated = false;
        applySettingsUI();
        showToast(t('toastReauthNeeded'), true);
      } else {
        showToast(res.error || t('toastActionFailed'), true);
      }
      return false;
    }
    if (res.data?.switchedDevice) {
      showToast(t('toastDeviceSwitched', { name: res.data.switchedDevice }));
    }
    schedulePoll(afterDelay);
    if (followUpSync) {
      setTimeout(() => pollSpotify(), afterDelay + 950);
    }
    return true;
  }

  async function togglePlay() {
    if (!state.isLive) {
      state.isPlaying = !state.isPlaying;
      state.lastTickTs = performance.now();
      renderPlayback();
      return;
    }
    const willPlay = !state.isPlaying;
    state.isPlaying = willPlay;
    renderPlayback();
    const ok = await runSpotifyAction(() => (willPlay ? api.play() : api.pause()), 350, true);
    if (!ok) {
      state.isPlaying = !willPlay;
      renderPlayback();
    }
  }

  async function nextTrack() {
    if (!state.isLive) {
      const nextIdx = state.shuffleState
        ? Math.floor(Math.random() * DEMO_TRACKS.length)
        : state.demoIndex + 1;
      loadDemoTrack(nextIdx, true);
      return;
    }
    await runSpotifyAction(() => api.next(), 450, true);
  }

  async function prevTrack() {
    if (!state.isLive) {
      if (state.progressMs > 4000) {
        state.progressMs = 0;
        renderProgress();
      } else {
        loadDemoTrack(state.demoIndex - 1, true);
      }
      return;
    }
    await runSpotifyAction(() => api.previous(), 450, true);
  }

  async function toggleShuffle() {
    const next = !state.shuffleState;
    state.shuffleState = next;
    renderPlayback();
    if (state.isLive) {
      await runSpotifyAction(() => api.setShuffle(next), 500);
    }
  }

  async function cycleRepeat() {
    const order = ['off', 'context', 'track'];
    const next = order[(order.indexOf(state.repeatState) + 1) % order.length];
    state.repeatState = next;
    renderPlayback();
    if (state.isLive) {
      await runSpotifyAction(() => api.setRepeat(next), 500);
    }
  }

  async function toggleLike() {
    if (!state.track) return;
    const nextLiked = !state.liked;
    state.liked = nextLiked;
    renderPlayback();

    if (!state.isLive) {
      DEMO_TRACKS[state.demoIndex].liked = nextLiked;
      showToast(nextLiked ? t('toastAddedFav') : t('toastRemovedFav'));
      return;
    }

    const res = await api.setTrackSaved(state.track.id, state.track.uri, nextLiked);
    if (res.ok) {
      showToast(nextLiked ? t('toastAddedLiked') : t('toastRemovedLiked'));
    } else {
      state.liked = !nextLiked;
      renderPlayback();
      showToast(t('toastLibraryFailed'), true);
    }
  }

  async function seekToPercent(pct) {
    if (!state.durationMs) return;
    const targetMs = Math.round(Math.max(0, Math.min(1, pct)) * state.durationMs);
    state.progressMs = targetMs;
    state.lastTickTs = performance.now();
    renderProgress();
    if (state.isLive) {
      await runSpotifyAction(() => api.seek(targetMs), 450);
    }
  }

  function setVolumeUI(val) {
    state.volume = Math.max(0, Math.min(100, Math.round(val)));
    el.volumeSlider.value = state.volume;
    updateSliderVisual(el.volumeSlider, state.volume);

    if (state.isLive) {
      clearTimeout(state.volumeDebounce);
      state.volumeDebounce = setTimeout(() => {
        runSpotifyAction(() => api.setVolume(state.volume), 700);
      }, 180);
    }
  }

  async function loadDevices() {
    if (!state.isLive) {
      el.devicesList.innerHTML = `<div class="devices-empty">${escapeHtml(t('devicesConnectHint'))}</div>`;
      return;
    }
    el.devicesList.innerHTML = `<div class="devices-empty">${escapeHtml(t('devicesScanning'))}</div>`;
    const res = await api.getDevices();
    if (!res.ok || !Array.isArray(res.data) || res.data.length === 0) {
      el.devicesList.innerHTML = `<div class="devices-empty">${escapeHtml(t('devicesEmpty'))}</div>`;
      return;
    }

    el.devicesList.innerHTML = '';
    for (const dev of res.data) {
      const btn = document.createElement('button');
      btn.className = `device-item${dev.isActive ? ' active' : ''}`;
      btn.innerHTML = `<span>${escapeHtml(dev.name)}</span><span class="dev-tag">${
        dev.isActive ? escapeHtml(t('deviceActiveTag')) : escapeHtml(dev.type)
      }</span>`;
      btn.addEventListener('click', async () => {
        const ok = await runSpotifyAction(() => api.transferPlayback(dev.id), 600, true);
        if (ok) {
          showToast(t('toastDeviceSwitched', { name: dev.name }));
          loadDevices();
        }
      });
      el.devicesList.appendChild(btn);
    }
  }

  function setDrawerTab(tabName) {
    state.activeTab = tabName;
    el.tabBtns.forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));
    el.tabSpotify.classList.toggle('hidden', tabName !== 'spotify');
    el.tabAppearance.classList.toggle('hidden', tabName !== 'appearance');
    if (tabName === 'appearance') loadDevices();
  }

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    el.btnPlay.addEventListener('click', togglePlay);
    el.btnCompactPlay.addEventListener('click', togglePlay);
    el.btnNext.addEventListener('click', nextTrack);
    el.btnCompactNext.addEventListener('click', nextTrack);
    el.btnPrev.addEventListener('click', prevTrack);
    el.btnCompactPrev.addEventListener('click', prevTrack);
    el.btnShuffle.addEventListener('click', toggleShuffle);
    el.btnRepeat.addEventListener('click', cycleRepeat);
    el.btnLike.addEventListener('click', toggleLike);

    el.btnNextVariant.addEventListener('click', () => {
      applyTheme(state.activeGenre, null);
    });

    el.artStage.addEventListener('click', () => {
      if (state.isLive && state.track?.externalUrl) {
        api.openExternal(state.track.externalUrl);
      }
    });

    el.btnDeviceChip.addEventListener('click', () => {
      state.drawerOpen = true;
      setDrawerTab(state.isLive ? 'appearance' : 'spotify');
      applyWindowMode();
    });

    // Scrubber
    const handleScrub = (e) => {
      const rect = el.scrubber.getBoundingClientRect();
      const pct = (e.clientX - rect.left) / rect.width;
      const clamped = Math.max(0, Math.min(1, pct));
      el.scrubberFill.style.width = `${clamped * 100}%`;
      el.scrubberThumb.style.left = `${clamped * 100}%`;
      if (state.durationMs) {
        el.timeElapsed.textContent = formatTime(clamped * state.durationMs);
      }
      return clamped;
    };

    el.scrubber.addEventListener('mousedown', (e) => {
      state.isScrubbing = true;
      el.chassis.classList.add('interacting');
      handleScrub(e);
    });
    window.addEventListener('mousemove', (e) => {
      if (state.isScrubbing) handleScrub(e);
    });
    window.addEventListener('mouseup', (e) => {
      if (!state.isScrubbing) return;
      state.isScrubbing = false;
      el.chassis.classList.remove('interacting');
      const pct = handleScrub(e);
      seekToPercent(pct);
    });

    // Volume
    el.volumeSlider.addEventListener('input', (e) => setVolumeUI(Number(e.target.value)));
    el.btnMute.addEventListener('click', () => {
      if (state.volume > 0) {
        state.mutedVolume = state.volume;
        setVolumeUI(0);
      } else {
        setVolumeUI(state.mutedVolume || 65);
      }
    });

    // Wrapped left panel controls
    const toggleWrapped = async () => {
      state.wrappedOpen = !state.wrappedOpen;
      if (state.wrappedOpen && state.settings.compactMode) {
        state.settings = await api.updateSettings({ compactMode: false });
      }
      applyWindowMode();
      if (state.wrappedOpen) loadWrappedStats(false);
    };

    el.btnWrapped.addEventListener('click', toggleWrapped);
    el.btnCloseWrapped.addEventListener('click', () => {
      state.wrappedOpen = false;
      applyWindowMode();
    });
    el.btnRefreshWrapped.addEventListener('click', () => loadWrappedStats(true));

    el.rangePills.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.wrappedRange === btn.dataset.range) return;
        state.wrappedRange = btn.dataset.range;
        loadWrappedStats(false);
      });
    });

    el.wtabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.wrappedTab = btn.dataset.wtab;
        renderWrappedPanel();
      });
    });

    // Window controls
    el.btnCompact.addEventListener('click', async () => {
      state.drawerOpen = false;
      state.wrappedOpen = false;
      const nextCompact = !state.settings.compactMode;
      state.settings = await api.updateSettings({ compactMode: nextCompact });
      applyWindowMode();
    });

    el.btnPin.addEventListener('click', async () => {
      const nextPin = !state.settings.alwaysOnTop;
      state.settings = await api.updateSettings({ alwaysOnTop: nextPin });
      applySettingsUI();
      showToast(nextPin ? t('toastPinOn') : t('toastPinOff'));
    });

    el.btnSettings.addEventListener('click', () => {
      state.drawerOpen = !state.drawerOpen;
      if (state.drawerOpen) {
        setDrawerTab(state.isLive ? 'appearance' : 'spotify');
      }
      applyWindowMode();
    });

    el.btnAmbient.addEventListener('click', async () => {
      const nextAmbient = !state.settings.ambientMode;
      state.settings = await api.updateSettings({ ambientMode: nextAmbient });
      applySettingsUI();
      showToast(nextAmbient ? t('toastHoverOn') : t('toastHoverOff'));
    });

    el.btnHide.addEventListener('click', () => api.minimizeToTray());
    el.btnClose.addEventListener('click', () => api.closeApp());

    // Recommendations toggle & refresh
    const toggleRecommendations = async () => {
      const nextShow = state.settings.showRecommendations === false;
      state.settings = await api.updateSettings({ showRecommendations: nextShow });
      applyWindowMode();
    };

    el.btnToggleRecs.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleRecommendations();
    });
    el.recsHeader.addEventListener('click', toggleRecommendations);
    el.btnRefreshRecs.addEventListener('click', (e) => {
      e.stopPropagation();
      refreshRecommendations(true);
    });

    // Drawer tabs
    el.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => setDrawerTab(btn.dataset.tab));
    });

    // Language switcher (EN / TR)
    el.langBtns.forEach((btn) => {
      btn.addEventListener('click', async () => {
        const nextLang = btn.dataset.lang === 'tr' ? 'tr' : 'en';
        if (lang() === nextLang) return;
        state.settings = await api.updateSettings({ language: nextLang });
        applyLanguage();
        showToast(t('toastLanguageChanged'));
      });
    });

    el.linkDashboard.addEventListener('click', (e) => {
      e.preventDefault();
      api.openExternal('https://developer.spotify.com/dashboard');
    });

    el.btnCopyUri.addEventListener('click', async () => {
      await api.copyText(state.redirectUri);
      el.btnCopyUri.textContent = t('copied');
      showToast(t('toastCopiedUri'));
      setTimeout(() => {
        el.btnCopyUri.textContent = t('copy');
      }, 1800);
    });

    // Spotify Connect (PKCE)
    el.btnConnectSpotify.addEventListener('click', async () => {
      const clientId = el.inputClientId.value.trim();
      if (!clientId) {
        showToast(t('toastEnterClientId'), true);
        el.inputClientId.focus();
        return;
      }

      el.btnConnectSpotify.disabled = true;
      el.btnConnectSpotify.textContent = t('waitingBrowser');
      try {
        state.settings = await api.connectSpotify(clientId);
        state.lastRecTrackId = null;
        state.lastGenreTrackId = null;
        state.lastCheckedSavedTrackId = null;
        applySettingsUI();
        state.drawerOpen = false;
        applyWindowMode();
        showToast(t('toastConnected'));
        pollSpotify();
      } catch (err) {
        showToast(err?.message || t('toastConnectFailed'), true);
      } finally {
        el.btnConnectSpotify.disabled = false;
        applySettingsUI();
      }
    });

    el.btnDisconnectSpotify.addEventListener('click', async () => {
      clearTimeout(state.pollTimer);
      state.settings = await api.disconnectSpotify();
      state.lastRecTrackId = null;
      state.lastGenreTrackId = null;
      state.lastCheckedSavedTrackId = null;
      applySettingsUI();
      loadDemoTrack(0, true);
      showToast(t('toastDisconnected'));
    });

    // Appearance controls
    el.toggleFx.addEventListener('change', async () => {
      state.settings = await api.updateSettings({ fxEnabled: el.toggleFx.checked });
      applySettingsUI();
    });

    el.toggleScanlines.addEventListener('change', async () => {
      state.settings = await api.updateSettings({ scanlines: el.toggleScanlines.checked });
      applySettingsUI();
    });

    const applyScalePercent = async (val) => {
      const clamped = Math.max(40, Math.min(100, Math.round(val)));
      el.scaleSlider.value = clamped;
      el.scaleValue.textContent = formatPercent(clamped);
      updateSliderVisual(el.scaleSlider, ((clamped - 40) / 60) * 100);
      el.scaleBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.scale) === clamped));
      state.settings = await api.updateSettings({ scalePercent: clamped });
      setTimeout(() => fx.resize(), 60);
    };

    el.scaleSlider.addEventListener('input', () => {
      const val = Number(el.scaleSlider.value);
      el.scaleValue.textContent = formatPercent(val);
      updateSliderVisual(el.scaleSlider, ((val - 40) / 60) * 100);
    });

    el.scaleSlider.addEventListener('change', () => {
      applyScalePercent(Number(el.scaleSlider.value));
    });

    el.scaleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyScalePercent(Number(btn.dataset.scale));
      });
    });

    el.opacitySlider.addEventListener('input', () => {
      const val = Number(el.opacitySlider.value);
      el.opacityValue.textContent = formatPercent(val);
      updateSliderVisual(el.opacitySlider, ((val - 60) / 40) * 100);
      document.documentElement.style.setProperty('--deck-opacity', String(val / 100));
    });

    el.opacitySlider.addEventListener('change', async () => {
      const val = Number(el.opacitySlider.value) / 100;
      state.settings = await api.updateSettings({ opacity: val });
    });

    el.btnRefreshDevices.addEventListener('click', loadDevices);

    // Tray menu shortcuts
    api.onTrayAction((action) => {
      if (action === 'toggle-play') togglePlay();
      else if (action === 'next') nextTrack();
      else if (action === 'previous') prevTrack();
      else if (action === 'pin-on') {
        state.settings.alwaysOnTop = true;
        applySettingsUI();
      } else if (action === 'pin-off') {
        state.settings.alwaysOnTop = false;
        applySettingsUI();
      }
    });
  }

  async function init() {
    const initData = await api.getInitState();
    state.settings = initData.settings;
    state.redirectUri = initData.redirectUri;
    el.redirectUriText.textContent = state.redirectUri;

    applySettingsUI();
    applyLanguage();
    applyTheme('synthwave', null);
    applyWindowMode();
    bindEvents();
    startClockLoop();

    if (state.isLive) {
      state.active = false;
      state.track = null;
      renderPlayback();
      renderRecommendations();
      pollSpotify();
    } else {
      loadDemoTrack(0, true);
    }
  }

  init();
})();
