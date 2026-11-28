(() => {
  // 7 Categories x 5 Handcrafted Animated Variants = 35 Character & Vehicle Scenes
  // synthwave -> Synthwave Cars (5)
  // electronic -> Daft Punk Helmet Dancing Robots (5)
  // lofi -> Spaceships (5)
  // hiphop -> Drummer (5)
  // rock -> Guitarist (5)
  // jazz -> Pianist (5)
  // pop -> Dancing Swimsuit Girls (5)
  const GENRE_VARIANT_COUNTS = {
    synthwave: 5,
    electronic: 5,
    lofi: 5,
    hiphop: 5,
    rock: 5,
    jazz: 5,
    pop: 5,
  };

  class SpotiDeckCanvas {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.enabled = true;
      this.playing = false;
      this.compact = false;
      this.genre = 'synthwave';
      this.variant = 0;

      this.time = 0;
      this.lastTs = 0;
      this.beat = 0;
      this.fadeFlash = 0;

      // Deterministic pools for stars, sparks, rain, asteroids, buildings
      this.stars = Array.from({ length: 72 }, (_, i) => ({
        x: ((i * 73.13) % 100) / 100,
        y: ((i * 41.71) % 100) / 100,
        z: ((i * 19.37) % 100) / 100,
        r: (i % 3) * 0.45 + 0.5,
        phase: i * 0.85,
        speed: 0.7 + (i % 5) * 0.32,
      }));

      this.sparks = Array.from({ length: 40 }, (_, i) => ({
        x: ((i * 29.7) % 100) / 100,
        y: ((i * 53.3) % 100) / 100,
        size: 1.1 + (i % 4) * 0.65,
        speed: 0.14 + (i % 5) * 0.05,
        phase: i * 1.25,
      }));

      this.rain = Array.from({ length: 50 }, (_, i) => ({
        x: ((i * 37.9) % 100) / 100,
        y: ((i * 61.3) % 100) / 100,
        len: 9 + (i % 5) * 4,
        speed: 0.48 + (i % 4) * 0.16,
        alpha: 0.16 + (i % 4) * 0.09,
      }));

      this.cityBlocks = Array.from({ length: 18 }, (_, i) => ({
        x: i / 18,
        w: 1 / 18 + 0.014,
        h: 0.16 + ((i * 43 + 17) % 100) / 290,
        seed: (i * 17 + 5) % 11,
      }));

      this.asteroids = Array.from({ length: 12 }, (_, i) => ({
        x: ((i * 31.7) % 100) / 100,
        y: 0.14 + ((i * 23.1) % 72) / 100,
        r: 7 + (i % 5) * 4.5,
        speed: 0.12 + (i % 4) * 0.06,
        rot: i * 0.9,
      }));

      this.resize();
      window.addEventListener('resize', () => this.resize());
      requestAnimationFrame((ts) => this.loop(ts));
    }

    setTheme(genre, variant = 0) {
      const nextGenre = GENRE_VARIANT_COUNTS[genre] ? genre : 'synthwave';
      const maxV = GENRE_VARIANT_COUNTS[nextGenre];
      const nextVar = ((variant % maxV) + maxV) % maxV;
      if (this.genre !== nextGenre || this.variant !== nextVar) {
        this.fadeFlash = 0.65;
      }
      this.genre = nextGenre;
      this.variant = nextVar;
    }

    setEnabled(enabled) {
      this.enabled = enabled;
      if (!enabled) this.ctx.clearRect(0, 0, this.w, this.h);
    }

    setPlaying(playing) {
      this.playing = Boolean(playing);
    }

    setCompact(compact) {
      this.compact = Boolean(compact);
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = Math.max(1, rect.width);
      this.h = Math.max(1, rect.height);
      this.canvas.width = Math.round(this.w * dpr);
      this.canvas.height = Math.round(this.h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    loop(ts) {
      const dt = this.lastTs ? Math.min(0.05, (ts - this.lastTs) / 1000) : 0.016;
      this.lastTs = ts;

      if (this.enabled) {
        const pace = this.playing ? 1.0 : 0.28;
        this.time += dt * pace;
        this.beat = this.playing
          ? Math.pow(Math.abs(Math.sin(this.time * 3.1)), 2.8)
          : 0.08;
        if (this.fadeFlash > 0) {
          this.fadeFlash = Math.max(0, this.fadeFlash - dt * 1.8);
        }
        this.draw();
      }
      requestAnimationFrame((n) => this.loop(n));
    }

    draw() {
      const v = this.variant % 5;
      if (this.genre === 'synthwave') this.drawSynthCarVariant(v);
      else if (this.genre === 'electronic') this.drawDaftRobotVariant(v);
      else if (this.genre === 'lofi') this.drawSpaceshipVariant(v);
      else if (this.genre === 'hiphop') this.drawDrummerVariant(v);
      else if (this.genre === 'rock') this.drawGuitaristVariant(v);
      else if (this.genre === 'jazz') this.drawPianistVariant(v);
      else this.drawSwimsuitDancersVariant(v);

      if (this.fadeFlash > 0) {
        this.ctx.fillStyle = `rgba(6, 4, 12, ${(this.fadeFlash * 0.6).toFixed(2)})`;
        this.ctx.fillRect(0, 0, this.w, this.h);
      }
    }

    // ==================== SHARED ENVIRONMENT HELPERS ====================
    drawStars(maxY, rgb = '225, 240, 255', count = 52) {
      const ctx = this.ctx;
      for (let i = 0; i < Math.min(count, this.stars.length); i++) {
        const s = this.stars[i];
        const a = 0.22 + 0.68 * (0.5 + 0.5 * Math.sin(this.time * s.speed + s.phase));
        ctx.fillStyle = `rgba(${rgb}, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x * this.w, (s.y * 0.72) * maxY, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawPalm(x, baseY, scale, flip = 1, col = '#0a0416') {
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(x, baseY);
      ctx.scale(scale * flip, scale);
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(8, -28, 16, -54);
      ctx.stroke();
      const angles = [-2.5, -1.9, -1.2, -0.4, 0.25, 0.85];
      for (const a of angles) {
        ctx.beginPath();
        ctx.moveTo(16, -54);
        const ex = 16 + Math.cos(a) * 30;
        const ey = -54 + Math.sin(a) * 18 + 8;
        ctx.quadraticCurveTo(16 + Math.cos(a) * 16, -54 + Math.sin(a) * 16 - 6, ex, ey);
        ctx.quadraticCurveTo(16 + Math.cos(a) * 15, -54 + Math.sin(a) * 12 + 2, 16, -54);
        ctx.fill();
      }
      ctx.restore();
    }

    drawStripedSun(cx, cy, r, topCol = '#fff08a', midCol = '#ff774a', botCol = '#ff1b7c') {
      const ctx = this.ctx;
      const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 2.2);
      glow.addColorStop(0, `${botCol}66`);
      glow.addColorStop(1, `${botCol}00`);
      ctx.fillStyle = glow;
      ctx.fillRect(cx - r * 2.3, cy - r * 2.3, r * 4.6, r * 4.6);

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      const sg = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
      sg.addColorStop(0, topCol);
      sg.addColorStop(0.5, midCol);
      sg.addColorStop(1, botCol);
      ctx.fillStyle = sg;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(cx - r, cy + r * (0.12 + i * 0.14), r * 2, 1.2 + i * 0.85);
      }
      ctx.restore();
    }

    drawMountainRange(baseY, amp, freq, phase, fill, rim = null) {
      const ctx = this.ctx, w = this.w, h = this.h;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 6) {
        const n = Math.sin(x * freq + phase) * 0.55 + Math.sin(x * freq * 2.3 + phase * 1.5) * 0.3 + Math.cos(x * freq * 4.5 - phase) * 0.15;
        ctx.lineTo(x, baseY - Math.abs(n) * amp);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (rim) {
        ctx.strokeStyle = rim;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }

    drawSpotlight(ox, oy, angle, spread, len, rgba) {
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(angle);
      const g = ctx.createLinearGradient(0, 0, 0, len);
      g.addColorStop(0, rgba);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-5, 0);
      ctx.lineTo(5, 0);
      ctx.lineTo(spread, len);
      ctx.lineTo(-spread, len);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawFlames(cx, cy, sc = 1) {
      const ctx = this.ctx;
      const glow = ctx.createRadialGradient(cx, cy - 10 * sc, 2, cx, cy - 10 * sc, 48 * sc);
      glow.addColorStop(0, 'rgba(255, 184, 66, 0.45)');
      glow.addColorStop(0.5, 'rgba(255, 62, 24, 0.2)');
      glow.addColorStop(1, 'rgba(255, 30, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy - 10 * sc, 48 * sc, 0, Math.PI * 2);
      ctx.fill();

      const tongues = [
        { ox: -7, h: 26, w: 11, col: 'rgba(255, 68, 22, 0.85)', spd: 6.2 },
        { ox: 7, h: 24, w: 10, col: 'rgba(255, 96, 26, 0.85)', spd: 7.4 },
        { ox: 0, h: 36, w: 13, col: 'rgba(255, 154, 42, 0.92)', spd: 5.4 },
        { ox: 0, h: 20, w: 7, col: 'rgba(255, 238, 156, 0.95)', spd: 8.6 },
      ];
      for (const f of tongues) {
        const sway = Math.sin(this.time * f.spd + f.ox) * 4.5 * sc;
        const fh = (f.h + Math.sin(this.time * (f.spd + 2)) * 4 + this.beat * 8) * sc;
        const fw = f.w * sc;
        const bx = cx + f.ox * sc;
        ctx.fillStyle = f.col;
        ctx.beginPath();
        ctx.moveTo(bx - fw, cy);
        ctx.quadraticCurveTo(bx - fw * 0.7, cy - fh * 0.55, bx + sway, cy - fh);
        ctx.quadraticCurveTo(bx + fw * 0.7, cy - fh * 0.55, bx + fw, cy);
        ctx.closePath();
        ctx.fill();
      }
    }

    // ==================== 1. SYNTHWAVE ARABALARI (5 VARYANT) ====================
    drawRearSupercar(cx, cy, sc, { bodyCol = '#160828', rimCol = '#00f0ff', tailCol = '#ff1f6d', wing = true, nitro = false, tilt = 0 } = {}) {
      const ctx = this.ctx;
      const bounce = this.playing ? Math.sin(this.time * 15) * 1.1 : 0;
      ctx.save();
      ctx.translate(cx, cy + bounce);
      ctx.rotate(tilt);
      ctx.scale(sc, sc);

      // Underglow
      const ug = ctx.createRadialGradient(0, 14, 4, 0, 14, 68);
      ug.addColorStop(0, `${tailCol}88`);
      ug.addColorStop(0.5, `${rimCol}38`);
      ug.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ug;
      ctx.fillRect(-74, -8, 148, 42);

      // Wide rear tires
      ctx.fillStyle = '#05010a';
      ctx.fillRect(-44, 4, 16, 17);
      ctx.fillRect(28, 4, 16, 17);

      // Optional Countach/F40 rear spoiler wing
      if (wing) {
        ctx.fillStyle = bodyCol;
        ctx.strokeStyle = rimCol;
        ctx.lineWidth = 1.2;
        ctx.fillRect(-44, -22, 88, 5);
        ctx.strokeRect(-44, -22, 88, 5);
        ctx.fillRect(-34, -17, 5, 7);
        ctx.fillRect(29, -17, 5, 7);
      }

      // Wedge supercar chassis
      ctx.fillStyle = bodyCol;
      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-48, 11);
      ctx.lineTo(-44, -4);
      ctx.lineTo(-29, -17);
      ctx.lineTo(29, -17);
      ctx.lineTo(44, -4);
      ctx.lineTo(48, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Rear louver window
      ctx.fillStyle = '#080214';
      ctx.beginPath();
      ctx.moveTo(-25, -15);
      ctx.lineTo(25, -15);
      ctx.lineTo(34, -5);
      ctx.lineTo(-34, -5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `${rimCol}44`;
      ctx.lineWidth = 1;
      for (let ly = -12; ly <= -7; ly += 2.5) {
        ctx.beginPath();
        ctx.moveTo(-26, ly);
        ctx.lineTo(26, ly);
        ctx.stroke();
      }

      // Glowing neon taillights
      ctx.fillStyle = tailCol;
      ctx.shadowColor = tailCol;
      ctx.shadowBlur = 12 + this.beat * 8;
      ctx.fillRect(-40, -2, 25, 5.5);
      ctx.fillRect(15, -2, 25, 5.5);
      ctx.shadowBlur = 0;

      // Plate + quad exhaust
      ctx.fillStyle = rimCol;
      ctx.fillRect(-9, -1, 18, 4.5);

      if (nitro && this.playing) {
        for (const ex of [-22, 22]) {
          const fl = 10 + Math.sin(this.time * 28 + ex) * 5 + this.beat * 10;
          const fg = ctx.createLinearGradient(ex, 10, ex, 10 + fl);
          fg.addColorStop(0, '#ffffff');
          fg.addColorStop(0.4, rimCol);
          fg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.moveTo(ex - 4, 10);
          ctx.lineTo(ex + 4, 10);
          ctx.lineTo(ex, 10 + fl);
          ctx.closePath();
          ctx.fill();
        }
      }

      ctx.restore();
    }

    drawSideSupercar(cx, cy, sc, { rimCol = '#00f0ff', accentCol = '#ff2a85', headCol = '#fff3b8' } = {}) {
      const ctx = this.ctx;
      const bounce = this.playing ? Math.sin(this.time * 13) * 0.9 : 0;
      ctx.save();
      ctx.translate(cx, cy + bounce);
      ctx.scale(sc, sc);

      // Headlight beam
      const hl = ctx.createLinearGradient(54, -9, 195, 6);
      hl.addColorStop(0, `${headCol}88`);
      hl.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = hl;
      ctx.beginPath();
      ctx.moveTo(54, -12);
      ctx.lineTo(195, -26);
      ctx.lineTo(195, 14);
      ctx.lineTo(54, -4);
      ctx.closePath();
      ctx.fill();

      // Neon underglow
      const ug = ctx.createRadialGradient(0, 6, 4, 0, 6, 62);
      ug.addColorStop(0, `${accentCol}88`);
      ug.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ug;
      ctx.fillRect(-66, -2, 132, 20);

      // Sleek DeLorean / Testarossa wedge profile
      ctx.fillStyle = '#150826';
      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-54, 2);
      ctx.lineTo(-52, -13);
      ctx.lineTo(-30, -16);
      ctx.lineTo(-8, -26);
      ctx.lineTo(20, -25);
      ctx.lineTo(36, -14);
      ctx.lineTo(56, -10);
      ctx.lineTo(55, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Side window & cyberpunk neon trim stripe
      ctx.fillStyle = '#090314';
      ctx.beginPath();
      ctx.moveTo(-18, -15);
      ctx.lineTo(-5, -23);
      ctx.lineTo(18, -22);
      ctx.lineTo(28, -14);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = accentCol;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-50, -7);
      ctx.lineTo(52, -6);
      ctx.stroke();

      // Spinning turbo wheels
      for (const wx of [-32, 32]) {
        ctx.fillStyle = '#06020d';
        ctx.beginPath();
        ctx.arc(wx, 2, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rimCol;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(wx, 2, 6.5, 0, Math.PI * 2);
        ctx.stroke();
        for (let sp = 0; sp < 4; sp++) {
          const a = (sp / 4) * Math.PI * 2 + this.time * 10;
          ctx.beginPath();
          ctx.moveTo(wx, 2);
          ctx.lineTo(wx + Math.cos(a) * 6, 2 + Math.sin(a) * 6);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    drawSynthCarVariant(v) {
      const ctx = this.ctx, w = this.w, h = this.h;
      const hor = h * 0.54;
      const carScale = this.compact ? 0.55 : 0.96;

      if (v === 0) {
        // Variant 0: OutRun Sunset Palm Highway
        const curve = Math.sin(this.time * 0.6) * w * 0.14;
        const vx = w * 0.5 + curve;
        const sky = ctx.createLinearGradient(0, 0, 0, hor);
        sky.addColorStop(0, '#070218');
        sky.addColorStop(0.5, '#28074a');
        sky.addColorStop(1, '#ff4d84');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, hor + 2);
        this.drawStars(hor, '225, 245, 255', 42);
        this.drawStripedSun(vx, hor - Math.min(w, h) * 0.06, Math.min(w, h) * 0.17);
        this.drawMountainRange(hor, 36, 0.015, 0.8 - curve * 0.002, '#16052c', 'rgba(255,42,133,0.45)');

        const floor = ctx.createLinearGradient(0, hor, 0, h);
        floor.addColorStop(0, '#1e0538');
        floor.addColorStop(1, '#080214');
        ctx.fillStyle = floor;
        ctx.fillRect(0, hor, w, h - hor);

        ctx.beginPath();
        ctx.moveTo(vx - 14, hor); ctx.lineTo(vx + 14, hor);
        ctx.lineTo(w * 0.94, h); ctx.lineTo(w * 0.06, h);
        ctx.closePath();
        ctx.fillStyle = '#0d051a';
        ctx.fill();
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(vx - 14, hor); ctx.lineTo(w * 0.06, h);
        ctx.moveTo(vx + 14, hor); ctx.lineTo(w * 0.94, h);
        ctx.stroke();

        const spd = (this.time * 1.35) % 1;
        for (let i = 0; i < 9; i++) {
          const t = ((i / 9) + spd) % 1;
          const d = t * t;
          const y = hor + d * (h - hor);
          const cx1 = vx + (w * 0.5 - vx) * d;
          ctx.fillStyle = `rgba(255, 224, 110, ${(0.25 + d * 0.75).toFixed(2)})`;
          ctx.fillRect(cx1 - 1.5 - d * 2, y, 3 + d * 4, 4 + d * 14);
          if (i % 2 === 0 && d > 0.06) {
            const rhw = 14 + d * (w * 0.44);
            const psc = 0.22 + d * 1.1;
            this.drawPalm(cx1 - rhw - 12 * psc, y + 6, psc, -1);
            this.drawPalm(cx1 + rhw + 12 * psc, y + 6, psc, 1);
          }
        }
        this.drawRearSupercar(w * 0.5 - curve * 0.16, h - (this.compact ? 18 : 42), carScale, { wing: true });
      } else if (v === 1) {
        // Variant 1: Miami DeLorean Beachside Side-Cruise
        const roadY = h * 0.74;
        const sky = ctx.createLinearGradient(0, 0, 0, roadY);
        sky.addColorStop(0, '#09031d');
        sky.addColorStop(0.55, '#3b0b58');
        sky.addColorStop(1, '#ff5b8c');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);
        this.drawStars(roadY * 0.7, '230, 245, 255', 40);
        this.drawStripedSun(w * 0.76, roadY * 0.58, this.compact ? 22 : 42);

        // Shimmering midnight ocean strip
        const seaY = roadY - 26;
        ctx.fillStyle = '#180730';
        ctx.fillRect(0, seaY, w, 26);
        for (let i = 0; i < 8; i++) {
          ctx.fillStyle = 'rgba(255, 91, 140, 0.35)';
          ctx.fillRect(w * 0.76 - 24 + Math.sin(this.time * 3 + i) * 6, seaY + 3 + i * 3, 48 - i * 4, 1.8);
        }

        // Passing boardwalk palms
        const pOff = (this.time * 125) % 130;
        for (let x = -pOff; x < w + 130; x += 130) {
          this.drawPalm(x, roadY + 2, this.compact ? 0.45 : 0.82, 1);
        }

        // Neon boardwalk road
        ctx.fillStyle = '#090414';
        ctx.fillRect(0, roadY, w, h - roadY);
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(0, roadY); ctx.lineTo(w, roadY); ctx.stroke();
        const dOff = (this.time * 220) % 52;
        ctx.fillStyle = '#ff2a85';
        for (let x = -dOff; x < w + 52; x += 52) ctx.fillRect(x, roadY + 18, 24, 3);

        this.drawSideSupercar(w * 0.42, roadY + 8, carScale * 0.92);
      } else if (v === 2) {
        // Variant 2: Cyberpunk Rainy Tokyo Drift
        const roadY = h * 0.64;
        const sky = ctx.createLinearGradient(0, 0, 0, roadY);
        sky.addColorStop(0, '#040414');
        sky.addColorStop(0.6, '#170834');
        sky.addColorStop(1, '#3b0b52');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);

        // Scrolling neon skyline
        const cOff = (this.time * 42) % w;
        for (let pass = 0; pass < 2; pass++) {
          for (const b of this.cityBlocks) {
            const bx = b.x * w - cOff + pass * w, bw = b.w * w, bh = b.h * h * 1.1;
            ctx.fillStyle = '#090517';
            ctx.fillRect(bx, roadY - bh, bw - 1, bh);
            if (b.seed % 2 === 0) {
              ctx.fillStyle = b.seed % 4 === 0 ? 'rgba(0,240,255,0.55)' : 'rgba(255,42,133,0.55)';
              ctx.fillRect(bx + 3, roadY - bh + 12, bw - 8, 8);
            }
          }
        }

        // Wet reflective neon highway
        const wet = ctx.createLinearGradient(0, roadY, 0, h);
        wet.addColorStop(0, '#130729');
        wet.addColorStop(1, '#05020e');
        ctx.fillStyle = wet;
        ctx.fillRect(0, roadY, w, h - roadY);

        // Drift tire glow arcs
        const driftX = w * 0.5 + Math.sin(this.time * 1.4) * 28;
        const tilt = Math.cos(this.time * 1.4) * 0.08;
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.35)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(driftX - 28, h - 22);
        ctx.quadraticCurveTo(w * 0.4, h, w * 0.25, h + 10);
        ctx.moveTo(driftX + 28, h - 22);
        ctx.quadraticCurveTo(w * 0.56, h, w * 0.45, h + 10);
        ctx.stroke();

        this.drawRearSupercar(driftX, h - (this.compact ? 18 : 42), carScale, { rimCol: '#00f0ff', tailCol: '#ff2a85', nitro: true, tilt });

        // Diagonal rain streaks
        for (const r of this.rain) {
          const ry = ((r.y + this.time * r.speed * 1.3) % 1) * h;
          const rx = ((r.x - this.time * r.speed * 0.25 + 2) % 1) * w;
          ctx.strokeStyle = `rgba(180, 240, 255, ${(r.alpha * 0.6).toFixed(2)})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + r.len); ctx.stroke();
        }
      } else if (v === 3) {
        // Variant 3: Neon Hexagonal Hyper-Tunnel Turbo
        const cx = w * 0.5, cy = h * 0.46;
        const bg = ctx.createRadialGradient(cx, cy, 8, cx, cy, w * 0.85);
        bg.addColorStop(0, '#310859');
        bg.addColorStop(1, '#050112');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const spd = (this.time * 1.25) % 1;
        for (let i = 0; i < 9; i++) {
          const t = ((i / 9) + spd) % 1;
          const r = 16 + t * t * Math.max(w, h) * 0.82;
          const a = Math.sin(t * Math.PI) * 0.78;
          ctx.strokeStyle = i % 2 === 0 ? `rgba(0,240,255,${a.toFixed(2)})` : `rgba(255,42,133,${a.toFixed(2)})`;
          ctx.lineWidth = 1.2 + t * 2.2;
          ctx.beginPath();
          for (let s = 0; s <= 6; s++) {
            const ang = (s / 6) * Math.PI * 2;
            const px = cx + Math.cos(ang) * r;
            const py = cy + Math.sin(ang) * r * 0.68;
            if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }

        this.drawRearSupercar(cx + Math.sin(this.time * 2) * 14, h - (this.compact ? 18 : 42), carScale, { rimCol: '#80f8ff', tailCol: '#ff1f8e', nitro: true });
      } else {
        // Variant 4: Twin-Moon Desert Ridge Drive
        const hor = h * 0.56;
        const sky = ctx.createLinearGradient(0, 0, 0, hor);
        sky.addColorStop(0, '#070316');
        sky.addColorStop(0.5, '#2b0b42');
        sky.addColorStop(1, '#b0246b');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);
        this.drawStars(hor, '240, 225, 255', 55);

        // Twin alien synthwave moons
        this.drawStripedSun(w * 0.28, hor * 0.45, this.compact ? 16 : 32, '#a8f9ff', '#00f0ff', '#7d2eff');
        this.drawStripedSun(w * 0.78, hor * 0.36, this.compact ? 10 : 18, '#ffe694', '#ff7059', '#ff2a85');
        this.drawMountainRange(hor, 44, 0.014, this.time * 0.15, '#130526', 'rgba(0,240,255,0.4)');

        // Perspective canyon grid floor
        ctx.fillStyle = '#090316';
        ctx.fillRect(0, hor, w, h - hor);
        const scroll = (this.time * 1.1) % 1;
        for (let i = 0; i < 8; i++) {
          const t = ((i / 8) + scroll) % 1;
          const y = hor + t * t * (h - hor);
          ctx.strokeStyle = `rgba(255, 42, 133, ${(0.15 + t * 0.45).toFixed(2)})`;
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }
        this.drawRearSupercar(w * 0.5, h - (this.compact ? 18 : 42), carScale, { bodyCol: '#1b0730', rimCol: '#ff2a85', tailCol: '#00f0ff', nitro: true });
      }
    }

    // ==================== 2. DAFT PUNK KASKLI DANS EDEN ROBOTLAR (5 VARYANT) ====================
    drawDaftRobot(cx, footY, sc, { gold = true, phase = 0, mode = 'groove', accent = '#00f2ff', accent2 = '#86ff5e' } = {}) {
      const ctx = this.ctx;
      const t = this.time * 3.8 + phase;
      const bounce = Math.abs(Math.sin(t)) * 6;
      const sway = Math.sin(t * 0.5) * 9;
      const headNod = Math.sin(t * 2) * 0.14;

      ctx.save();
      ctx.translate(cx + sway * 0.35 * sc, footY);
      ctx.scale(sc, sc);

      const hipY = -44 + bounce;
      const shoulderY = -84 + bounce * 0.8;

      // Ground glow ring under shoes
      const fg = ctx.createRadialGradient(0, 0, 2, 0, 0, 32);
      fg.addColorStop(0, `${accent}55`);
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.ellipse(0, 0, 32, 8, 0, 0, Math.PI * 2); ctx.fill();

      // Articulated legs (groovy knee bend)
      ctx.strokeStyle = '#141722';
      ctx.lineWidth = 8.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const lStep = Math.sin(t) * 5;
      const rStep = -Math.sin(t) * 5;
      // Left leg
      ctx.beginPath();
      ctx.moveTo(-8, hipY);
      ctx.lineTo(-14 - lStep * 0.4, -22 + bounce * 0.5);
      ctx.lineTo(-12, -2);
      ctx.stroke();
      // Right leg
      ctx.beginPath();
      ctx.moveTo(8, hipY);
      ctx.lineTo(14 + rStep * 0.4, -22 + bounce * 0.5);
      ctx.lineTo(12, -2);
      ctx.stroke();

      // Glowing cyber-suit leg seams
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-8, hipY); ctx.lineTo(-14 - lStep * 0.4, -22 + bounce * 0.5); ctx.lineTo(-12, -2);
      ctx.moveTo(8, hipY); ctx.lineTo(14 + rStep * 0.4, -22 + bounce * 0.5); ctx.lineTo(12, -2);
      ctx.stroke();

      // Tailored Daft Punk leather/cyber jacket torso
      ctx.fillStyle = '#121521';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-16 + sway * 0.15, shoulderY);
      ctx.lineTo(16 + sway * 0.15, shoulderY);
      ctx.lineTo(11, hipY + 4);
      ctx.lineTo(-11, hipY + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Jacket neon lapel V-stripe
      ctx.strokeStyle = gold ? '#ffd24c' : accent2;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-8 + sway * 0.15, shoulderY);
      ctx.lineTo(0, hipY - 12);
      ctx.lineTo(8 + sway * 0.15, shoulderY);
      ctx.stroke();

      // Articulated dancing arms
      const drawArm = (side) => {
        const sx = side * 16 + sway * 0.15;
        const sy = shoulderY + 3;
        let ex, ey, hx, hy;
        if (mode === 'handsup') {
          const wave = Math.sin(t + side) * 10;
          ex = sx + side * 16;
          ey = sy - 10 + wave * 0.4;
          hx = sx + side * 22 + wave * 0.5;
          hy = sy - 34 + wave;
        } else if (mode === 'dj') {
          ex = sx + side * 14;
          ey = sy + 16;
          hx = sx + side * (side > 0 ? 4 : -6) + Math.sin(t * 2) * 5;
          hy = sy + (side > 0 ? 28 : -16 + Math.sin(t) * 6);
        } else {
          // Funk / Robot pop-wave
          const ang = Math.sin(t + (side > 0 ? 0 : Math.PI)) * 0.9;
          ex = sx + side * 18;
          ey = sy + 10 + Math.sin(t + side) * 9;
          hx = ex + side * Math.cos(ang) * 16;
          hy = ey - Math.abs(Math.sin(t * 0.5 + side)) * 22 - 4;
        }
        ctx.strokeStyle = '#151926';
        ctx.lineWidth = 6.5;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.strokeStyle = gold ? '#ffd24c' : accent;
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
        // Metallic gloved hand
        ctx.fillStyle = gold ? '#ffd24c' : '#e6f7ff';
        ctx.beginPath(); ctx.arc(hx, hy, 3.6, 0, Math.PI * 2); ctx.fill();
      };
      drawArm(-1);
      drawArm(1);

      // ICONIC DAFT PUNK HELMET (Gold dome Guy-Man OR Silver visor Thomas!)
      ctx.save();
      ctx.translate(sway * 0.25, shoulderY - 16);
      ctx.rotate(headNod);

      const helmGrad = ctx.createLinearGradient(-15, -18, 15, 16);
      if (gold) {
        helmGrad.addColorStop(0, '#fff5b8');
        helmGrad.addColorStop(0.45, '#f2b830');
        helmGrad.addColorStop(1, '#784c0a');
      } else {
        helmGrad.addColorStop(0, '#ffffff');
        helmGrad.addColorStop(0.45, '#a8bfd4');
        helmGrad.addColorStop(1, '#364459');
      }
      ctx.fillStyle = helmGrad;
      ctx.beginPath();
      ctx.roundRect(-15, -17, 30, 31, gold ? 14 : 10);
      ctx.fill();

      // Dark glossy visor face shield
      ctx.fillStyle = '#070a14';
      if (gold) {
        // Guy-Manuel rounded full-face black visor with rainbow/LED side bars
        ctx.beginPath();
        ctx.roundRect(-11, -11, 22, 20, 9);
        ctx.fill();
        const cols = ['#ff2a85', '#ffd24c', '#86ff5e', '#00f2ff'];
        for (let i = 0; i < 4; i++) {
          const lit = (Math.floor(this.time * 8 + i) % 4) <= i;
          ctx.fillStyle = lit ? cols[i] : 'rgba(255,255,255,0.12)';
          ctx.fillRect(-8, -7 + i * 3.8, 16, 2.2);
        }
      } else {
        // Thomas Bangalter sleek horizontal LED visor + smile grille
        ctx.beginPath();
        ctx.roundRect(-13, -8, 26, 8, 3);
        ctx.fill();
        // Scrolling cyan/lime LED equalizer across visor
        for (let i = 0; i < 7; i++) {
          const barH = 2 + Math.abs(Math.sin(this.time * 9 + i * 0.9)) * 4.5;
          ctx.fillStyle = i % 2 === 0 ? accent : accent2;
          ctx.fillRect(-10 + i * 3.1, -4 - barH * 0.5, 2.1, barH);
        }
        // Chrome mouth slit
        ctx.fillStyle = '#182232';
        ctx.fillRect(-6, 5, 12, 2.4);
      }

      // Specular chrome highlight on top of helmet
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.ellipse(-5, -12, 6, 2, -0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      ctx.restore();
    }

    drawDaftRobotVariant(v) {
      const ctx = this.ctx, w = this.w, h = this.h;
      const sc = this.compact ? 0.52 : 1.02;

      if (v === 0) {
        // Variant 0: Alive Pyramid Laser Stage Duo
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#020710');
        bg.addColorStop(0.6, '#081e2c');
        bg.addColorStop(1, '#030812');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Sweeping concert laser beams
        for (let i = 0; i < 6; i++) {
          const ang = -0.55 + (i / 5) * 1.1 + Math.sin(this.time * 1.6 + i) * 0.2;
          this.drawSpotlight(w * 0.5, 0, ang, 32, h * 1.15, i % 2 === 0 ? 'rgba(0,242,255,0.2)' : 'rgba(134,255,94,0.18)');
        }

        // Iconic Glowing Alive Pyramid!
        const pyTop = h * 0.34, pyBot = h * 0.88;
        ctx.fillStyle = '#07131e';
        ctx.strokeStyle = '#00f2ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, pyTop);
        ctx.lineTo(w * 0.86, pyBot);
        ctx.lineTo(w * 0.14, pyBot);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Inner neon pyramid stripes
        for (let i = 1; i <= 4; i++) {
          const t = i / 5;
          const y = pyTop + (pyBot - pyTop) * t;
          const hw = (w * 0.36) * t;
          ctx.strokeStyle = i % 2 === 0 ? 'rgba(134,255,94,0.45)' : 'rgba(0,242,255,0.45)';
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(w * 0.5 - hw, y); ctx.lineTo(w * 0.5 + hw, y); ctx.stroke();
        }

        this.drawDaftRobot(w * 0.36, h * 0.9, sc, { gold: true, phase: 0, mode: 'groove' });
        this.drawDaftRobot(w * 0.64, h * 0.9, sc, { gold: false, phase: 1.5, mode: 'handsup' });
      } else if (v === 1) {
        // Variant 1: Disco LED Floor & Spinning Mirrorball
        const floorY = h * 0.68;
        const bg = ctx.createRadialGradient(w * 0.5, h * 0.2, 8, w * 0.5, h * 0.5, w * 0.85);
        bg.addColorStop(0, '#0f2d3e');
        bg.addColorStop(1, '#030812');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Spinning disco mirrorball + sparkling light dots
        const bx = w * 0.5, by = h * 0.18, br = this.compact ? 12 : 20;
        ctx.strokeStyle = '#9ac8d8';
        ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx, by - br); ctx.stroke();
        ctx.fillStyle = '#c8f0ff';
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 20; i++) {
          const dx = ((i * 53 + this.time * 48) % w);
          const dy = 20 + ((i * 31) % (floorY - 24));
          ctx.fillStyle = i % 2 === 0 ? 'rgba(0,242,255,0.4)' : 'rgba(134,255,94,0.35)';
          ctx.beginPath(); ctx.arc(dx, dy, 2.2, 0, Math.PI * 2); ctx.fill();
        }

        // Illuminated perspective disco tiles
        const cols = 8;
        for (let r = 0; r < 3; r++) {
          const ty = floorY + r * ((h - floorY) / 3);
          const th = (h - floorY) / 3 - 2;
          for (let c = 0; c < cols; c++) {
            const lit = ((c + r + Math.floor(this.time * 4)) % 3) === 0;
            ctx.fillStyle = lit
              ? (c % 2 === 0 ? 'rgba(0,242,255,0.32)' : 'rgba(134,255,94,0.28)')
              : 'rgba(255,255,255,0.04)';
            ctx.fillRect(c * (w / cols) + 2, ty, w / cols - 4, th);
          }
        }
        this.drawDaftRobot(w * 0.5, h * 0.9, sc * 1.08, { gold: false, phase: 0.4, mode: 'groove' });
      } else if (v === 2) {
        // Variant 2: Neon DJ Booth Close-Up
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#040a16');
        bg.addColorStop(1, '#081b28');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Background equalizer wall
        for (let i = 0; i < 16; i++) {
          const bh = (0.2 + Math.abs(Math.sin(this.time * 5 + i * 0.7)) * 0.75) * (h * 0.45);
          ctx.fillStyle = i % 2 === 0 ? 'rgba(0,242,255,0.18)' : 'rgba(134,255,94,0.16)';
          ctx.fillRect(i * (w / 16) + 3, h * 0.68 - bh, w / 16 - 6, bh);
        }

        this.drawDaftRobot(w * 0.5, h * 0.96, sc * 1.15, { gold: true, phase: 0, mode: 'dj' });

        // Illuminated DJ console & twin glowing turntables in foreground
        const deskY = h * 0.72;
        ctx.fillStyle = '#07111c';
        ctx.strokeStyle = '#00f2ff';
        ctx.lineWidth = 1.6;
        ctx.fillRect(w * 0.14, deskY, w * 0.72, h - deskY);
        ctx.strokeRect(w * 0.14, deskY, w * 0.72, h - deskY);

        for (const dx of [w * 0.32, w * 0.68]) {
          ctx.strokeStyle = '#86ff5e';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(dx, deskY + 12, 24, 7, 0, 0, Math.PI * 2); ctx.stroke();
        }
      } else if (v === 3) {
        // Variant 3: Cyber Alley Synchronized Trio
        ctx.fillStyle = '#040b14';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 5; i++) {
          const rx = w * (0.1 + i * 0.2);
          ctx.strokeStyle = i % 2 === 0 ? 'rgba(0,242,255,0.25)' : 'rgba(134,255,94,0.22)';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(rx, 0); ctx.lineTo(rx, h); ctx.stroke();
        }
        this.drawDaftRobot(w * 0.25, h * 0.88, sc * 0.85, { gold: true, phase: 0, mode: 'handsup' });
        this.drawDaftRobot(w * 0.5, h * 0.92, sc * 1.0, { gold: false, phase: 0.7, mode: 'groove' });
        this.drawDaftRobot(w * 0.75, h * 0.88, sc * 0.85, { gold: true, phase: 1.4, mode: 'handsup' });
      } else {
        // Variant 4: Zero-G Space Disco Hall
        ctx.fillStyle = '#030814';
        ctx.fillRect(0, 0, w, h);
        this.drawStars(h, '190, 245, 255', 60);

        // Rotating holographic rings
        for (let i = 0; i < 3; i++) {
          ctx.save();
          ctx.translate(w * 0.5, h * 0.52);
          ctx.rotate(this.time * (0.4 + i * 0.2) * (i % 2 === 0 ? 1 : -1));
          ctx.strokeStyle = i % 2 === 0 ? 'rgba(0,242,255,0.34)' : 'rgba(134,255,94,0.3)';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.ellipse(0, 0, 88 + i * 26, 26 + i * 8, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
        const floatY = Math.sin(this.time * 1.8) * 14;
        this.drawDaftRobot(w * 0.5, h * 0.82 + floatY, sc, { gold: true, phase: 0, mode: 'handsup' });
      }
    }

    // ==================== 3. UZAY GEMİLERİ (5 VARYANT) ====================
    drawStarship(cx, cy, sc, type = 0, bank = 0) {
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(bank);
      ctx.scale(sc, sc);

      // Flickering Ion Thruster Plume
      const thrustLen = 28 + Math.sin(this.time * 32) * 8 + this.beat * 18;
      const drawThruster = (tx, ty, col = '#9fd8c2') => {
        const tg = ctx.createLinearGradient(tx, ty, tx - thrustLen, ty);
        tg.addColorStop(0, '#ffffff');
        tg.addColorStop(0.35, col);
        tg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.moveTo(tx, ty - 4.5);
        ctx.lineTo(tx - thrustLen, ty);
        ctx.lineTo(tx, ty + 4.5);
        ctx.closePath();
        ctx.fill();
      };

      if (type === 0) {
        // Sleek Explorer Cruiser (Cowboy Bebop / Mass Effect Normandy vibe)
        drawThruster(-44, -5, '#9fd8c2');
        drawThruster(-44, 5, '#f4b896');
        ctx.fillStyle = '#241b30';
        ctx.strokeStyle = '#f4b896';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(58, 0);
        ctx.lineTo(14, -10);
        ctx.lineTo(-28, -22);
        ctx.lineTo(-44, -12);
        ctx.lineTo(-40, 0);
        ctx.lineTo(-44, 12);
        ctx.lineTo(-28, 22);
        ctx.lineTo(14, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Glowing cockpit canopy
        ctx.fillStyle = '#9fd8c2';
        ctx.beginPath(); ctx.ellipse(18, -2, 11, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      } else if (type === 1) {
        // Agile X-Wing / Viper Starfighter
        drawThruster(-34, -12, '#f4b896');
        drawThruster(-34, 12, '#f4b896');
        ctx.fillStyle = '#2a2038';
        ctx.strokeStyle = '#9fd8c2';
        ctx.lineWidth = 1.4;
        // Wings
        ctx.beginPath();
        ctx.moveTo(-26, -28); ctx.lineTo(8, -6); ctx.lineTo(-34, -6); ctx.closePath();
        ctx.moveTo(-26, 28); ctx.lineTo(8, 6); ctx.lineTo(-34, 6); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Fuselage
        ctx.beginPath();
        ctx.moveTo(46, 0); ctx.lineTo(-32, -8); ctx.lineTo(-36, 0); ctx.lineTo(-32, 8); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffe2ba';
        ctx.beginPath(); ctx.ellipse(8, 0, 9, 3, 0, 0, Math.PI * 2); ctx.fill();
      } else if (type === 2) {
        // Massive Capital Dreadnought Cruiser
        drawThruster(-68, -10, '#9fd8c2');
        drawThruster(-68, 0, '#ffe2ba');
        drawThruster(-68, 10, '#9fd8c2');
        ctx.fillStyle = '#1f182a';
        ctx.strokeStyle = '#c495d6';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(74, 2);
        ctx.lineTo(36, -12);
        ctx.lineTo(-20, -18);
        ctx.lineTo(-68, -16);
        ctx.lineTo(-68, 16);
        ctx.lineTo(34, 14);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Bridge tower
        ctx.fillRect(-38, -28, 22, 11);
        ctx.strokeRect(-38, -28, 22, 11);
        // Tiny glowing hull portholes
        ctx.fillStyle = '#ffe4a8';
        for (let wx = -50; wx <= 36; wx += 11) {
          ctx.fillRect(wx, -3, 4, 2);
          ctx.fillRect(wx + 4, 4, 3, 1.8);
        }
      } else if (type === 3) {
        // Circular Freighter (Millennium-inspired saucer freighter)
        drawThruster(-32, -6, '#9fd8c2');
        drawThruster(-32, 6, '#9fd8c2');
        ctx.fillStyle = '#281f33';
        ctx.strokeStyle = '#f4b896';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(-4, 0, 32, 19, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Front mandibles
        ctx.fillRect(16, -12, 24, 7); ctx.strokeRect(16, -12, 24, 7);
        ctx.fillRect(16, 5, 24, 7); ctx.strokeRect(16, 5, 24, 7);
        ctx.fillStyle = '#9fd8c2';
        ctx.beginPath(); ctx.arc(14, 15, 4, 0, Math.PI * 2); ctx.fill();
      } else {
        // Sleek Orbital Shuttle
        drawThruster(-36, 0, '#f4b896');
        ctx.fillStyle = '#2a2036';
        ctx.strokeStyle = '#ffe2ba';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(42, 0);
        ctx.quadraticCurveTo(10, -14, -34, -12);
        ctx.lineTo(-38, 0);
        ctx.lineTo(-34, 12);
        ctx.quadraticCurveTo(10, 14, 42, 0);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#9fd8c2';
        ctx.fillRect(10, -4, 12, 8);
      }

      ctx.restore();
    }

    drawSpaceshipVariant(v) {
      const ctx = this.ctx, w = this.w, h = this.h;
      const sc = this.compact ? 0.55 : 0.96;

      if (v === 0) {
        // Variant 0: Pastel Nebula Explorer Cruiser
        const bg = ctx.createRadialGradient(w * 0.72, h * 0.36, 10, w * 0.5, h * 0.5, w * 0.95);
        bg.addColorStop(0, '#5a325c');
        bg.addColorStop(0.5, '#241836');
        bg.addColorStop(1, '#100b1a');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        this.drawStars(h, '255, 236, 214', 65);

        // Drifting luminous nebula clouds
        for (let i = 0; i < 4; i++) {
          const nx = (((i * 0.35 - this.time * 0.04) % 1.4) + 1.4) % 1.4 - 0.2;
          const g = ctx.createRadialGradient(nx * w, h * (0.28 + i * 0.16), 8, nx * w, h * (0.28 + i * 0.16), 95);
          g.addColorStop(0, i % 2 === 0 ? 'rgba(244,184,150,0.2)' : 'rgba(159,216,194,0.18)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(nx * w, h * (0.28 + i * 0.16), 95, 0, Math.PI * 2); ctx.fill();
        }

        const sy = h * 0.52 + Math.sin(this.time * 1.4) * 14;
        const bank = Math.cos(this.time * 1.4) * 0.08;
        this.drawStarship(w * 0.52, sy, sc, 0, bank);
      } else if (v === 1) {
        // Variant 1: Starfighter Asteroid Belt Weaving
        ctx.fillStyle = '#120e1e';
        ctx.fillRect(0, 0, w, h);
        this.drawStars(h, '230, 240, 255', 55);

        // Drifting jagged asteroids
        for (const a of this.asteroids) {
          const ax = (((a.x - this.time * a.speed) % 1.2) + 1.2) % 1.2 - 0.1;
          const ay = a.y * h;
          ctx.save();
          ctx.translate(ax * w, ay);
          ctx.rotate(a.rot + this.time * 0.6);
          ctx.fillStyle = '#2d2238';
          ctx.strokeStyle = 'rgba(244, 184, 150, 0.32)';
          ctx.beginPath();
          for (let s = 0; s < 7; s++) {
            const ang = (s / 7) * Math.PI * 2;
            const rad = a.r * (0.75 + (s % 2) * 0.3);
            if (s === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
            else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          }
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
        const sy = h * 0.52 + Math.sin(this.time * 2.2) * 24;
        this.drawStarship(w * 0.48, sy, sc, 1, Math.cos(this.time * 2.2) * 0.14);
      } else if (v === 2) {
        // Variant 2: Light-Speed Hyperdrive Jump
        const bg = ctx.createRadialGradient(w * 0.78, h * 0.5, 6, w * 0.5, h * 0.5, w);
        bg.addColorStop(0, '#3a234a');
        bg.addColorStop(1, '#0d0917');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Horizontal warp star-streaks
        for (const s of this.stars) {
          const sx = (((s.x - this.time * (0.9 + s.z * 1.1)) % 1) + 1) % 1 * w;
          const sy = s.y * h;
          const len = 18 + s.z * 54;
          ctx.strokeStyle = s.phase > 3 ? 'rgba(159,216,194,0.55)' : 'rgba(244,184,150,0.5)';
          ctx.lineWidth = 1 + s.z * 1.2;
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + len, sy); ctx.stroke();
        }
        this.drawStarship(w * 0.52, h * 0.52 + Math.sin(this.time * 8) * 2, sc * 1.05, 3, 0);
      } else if (v === 3) {
        // Variant 3: Ringed Planet Capital Fleet Patrol
        ctx.fillStyle = '#110d1e';
        ctx.fillRect(0, 0, w, h);
        this.drawStars(h, '255, 236, 210', 60);

        // Giant ringed Saturn-like planet on right
        const px = w * 0.8, py = h * 0.44, pr = this.compact ? 26 : 56;
        const pg = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.3, 6, px, py, pr);
        pg.addColorStop(0, '#f4b896');
        pg.addColorStop(0.6, '#6e3f68');
        pg.addColorStop(1, '#1e122b');
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-0.28);
        ctx.strokeStyle = 'rgba(244, 184, 150, 0.55)';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(0, 0, pr * 1.75, pr * 0.35, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();

        // Capital ship + 2 escort starfighters
        const fy = h * 0.56 + Math.sin(this.time * 0.9) * 8;
        this.drawStarship(w * 0.46, fy, sc * 0.95, 2, 0.02);
        this.drawStarship(w * 0.32, fy - 38, sc * 0.45, 1, 0.04);
        this.drawStarship(w * 0.36, fy + 36, sc * 0.45, 1, -0.02);
      } else {
        // Variant 4: Orbital Docking Runway Descent
        const deckY = h * 0.78;
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#0e0b1a');
        bg.addColorStop(0.75, '#2b1c36');
        bg.addColorStop(1, '#150f20');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        this.drawStars(deckY, '230, 240, 255', 52);

        // Station landing deck with sequenced runway guide lights
        ctx.fillStyle = '#181124';
        ctx.fillRect(0, deckY, w, h - deckY);
        for (let i = 0; i < 10; i++) {
          const lit = Math.floor(this.time * 6) % 10 === i;
          ctx.fillStyle = lit ? '#9fd8c2' : 'rgba(244, 184, 150, 0.25)';
          ctx.beginPath(); ctx.arc(w * (0.08 + i * 0.092), deckY + 12, lit ? 3.5 : 2, 0, Math.PI * 2); ctx.fill();
        }

        const sy = h * 0.46 + Math.sin(this.time * 1.3) * 14;
        this.drawStarship(w * 0.52, sy, sc * 1.05, 4, Math.sin(this.time * 1.3) * 0.06);
      }
    }

    // ==================== 4. BATERİ ÇALAN ADAM (5 VARYANT) ====================
    drawDrummerRig(cx, floorY, sc, { accent = '#ffd24c', accent2 = '#e63956' } = {}) {
      const ctx = this.ctx;
      const t = this.time * 7.2;
      const leftHit = Math.pow(Math.max(0, Math.sin(t)), 2);
      const rightHit = Math.pow(Math.max(0, Math.sin(t + Math.PI)), 2);
      const kickPulse = this.playing ? this.beat * 3.5 : 0;
      const headBob = Math.sin(t) * 4;

      ctx.save();
      ctx.translate(cx, floorY);
      ctx.scale(sc, sc);

      // Floor stage reflection
      const fg = ctx.createRadialGradient(0, 0, 6, 0, 0, 72);
      fg.addColorStop(0, `${accent}44`);
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.ellipse(0, 0, 72, 14, 0, 0, Math.PI * 2); ctx.fill();

      // DRUMMER BEHIND KIT (torso, bobbing head, pumping arms & drumsticks!)
      const bodyX = 0, shoulderY = -72 + headBob * 0.4;
      // Torso
      ctx.fillStyle = '#15121a';
      ctx.strokeStyle = `${accent}99`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-18, shoulderY);
      ctx.lineTo(18, shoulderY);
      ctx.lineTo(14, -36);
      ctx.lineTo(-14, -36);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Head + headphones
      ctx.fillStyle = '#191520';
      ctx.beginPath(); ctx.arc(bodyX, shoulderY - 15 + headBob * 0.5, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(bodyX, shoulderY - 16 + headBob * 0.5, 12.5, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();

      // Left arm + drumstick hitting snare/hi-hat
      const lElbX = -32, lElbY = shoulderY + 12 - leftHit * 10;
      const lHandX = -24, lHandY = shoulderY + 26 - leftHit * 18;
      ctx.strokeStyle = '#18141f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-16, shoulderY + 3); ctx.lineTo(lElbX, lElbY); ctx.lineTo(lHandX, lHandY); ctx.stroke();
      // Left drumstick
      ctx.strokeStyle = '#ffe9a6'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(lHandX, lHandY); ctx.lineTo(-34, -46 + leftHit * 10); ctx.stroke();

      // Right arm + drumstick hitting crash/tom
      const rElbX = 32, rElbY = shoulderY + 12 - rightHit * 14;
      const rHandX = 24, rHandY = shoulderY + 24 - rightHit * 20;
      ctx.strokeStyle = '#18141f'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(16, shoulderY + 3); ctx.lineTo(rElbX, rElbY); ctx.lineTo(rHandX, rHandY); ctx.stroke();
      // Right drumstick
      ctx.strokeStyle = '#ffe9a6'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(rHandX, rHandY); ctx.lineTo(38, -56 + rightHit * 12); ctx.stroke();

      // CYMBAL STANDS & VIBRATING CRASH CYMBALS
      ctx.strokeStyle = '#6b6575'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-48, 0); ctx.lineTo(-48, -68);
      ctx.moveTo(48, 0); ctx.lineTo(48, -72);
      ctx.stroke();

      // Left hi-hat / crash
      ctx.save();
      ctx.translate(-48, -66);
      ctx.rotate(leftHit * 0.16);
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.ellipse(0, 0, 18, 3.8, 0, 0, Math.PI * 2); ctx.fill();
      if (leftHit > 0.7 && this.playing) {
        ctx.strokeStyle = `${accent}88`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 0, 16 + leftHit * 10, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();

      // Right crash cymbal
      ctx.save();
      ctx.translate(48, -70);
      ctx.rotate(-rightHit * 0.22);
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.ellipse(0, 0, 21, 4.2, 0, 0, Math.PI * 2); ctx.fill();
      if (rightHit > 0.7 && this.playing) {
        ctx.strokeStyle = `${accent2}99`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 0, 18 + rightHit * 12, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();

      // Snare & Floor Tom
      ctx.fillStyle = '#221c29'; ctx.strokeStyle = accent; ctx.lineWidth = 1.4;
      ctx.fillRect(-38, -42, 22, 12); ctx.strokeRect(-38, -42, 22, 12);
      ctx.fillRect(18, -36, 22, 24); ctx.strokeRect(18, -36, 22, 24);

      // Rack Toms
      ctx.beginPath(); ctx.ellipse(-12, -52, 10, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(12, -52, 10, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // CENTER BASS KICK DRUM (physically thumps on beat!)
      const kickR = 23 + kickPulse;
      ctx.fillStyle = '#0e0b12';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, -23, kickR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Inner resonant head ring
      ctx.strokeStyle = accent2;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(0, -23, kickR * 0.65, 0, Math.PI * 2); ctx.stroke();

      ctx.restore();
    }

    drawDrummerVariant(v) {
      const ctx = this.ctx, w = this.w, h = this.h;
      const sc = this.compact ? 0.56 : 1.05;

      if (v === 0) {
        // Variant 0: 808 Gold Studio Spotlight
        ctx.fillStyle = '#0a090e';
        ctx.fillRect(0, 0, w, h);
        this.drawSpotlight(w * 0.5, 0, 0, 120, h, 'rgba(255, 210, 76, 0.24)');
        // Booming kick-drum shockwave rings behind drummer
        for (let i = 0; i < 4; i++) {
          const t = ((i / 4) + this.time * 0.6) % 1;
          ctx.strokeStyle = `rgba(255, 210, 76, ${((1 - t) * 0.35).toFixed(2)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(w * 0.5, h * 0.68, 22 + t * 145, 0, Math.PI * 2); ctx.stroke();
        }
        this.drawDrummerRig(w * 0.5, h * 0.9, sc);
      } else if (v === 1) {
        // Variant 1: Rooftop Sunset Drum Solo
        const roofY = h * 0.82;
        const sky = ctx.createLinearGradient(0, 0, 0, roofY);
        sky.addColorStop(0, '#0d0914');
        sky.addColorStop(0.55, '#3b1622');
        sky.addColorStop(1, '#d97a32');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);
        for (const b of this.cityBlocks) {
          ctx.fillStyle = '#120b14';
          ctx.fillRect(b.x * w, roofY - b.h * h * 0.8, b.w * w - 1, b.h * h * 0.8);
        }
        ctx.fillStyle = '#09070c';
        ctx.fillRect(0, roofY, w, h - roofY);
        this.drawDrummerRig(w * 0.54, roofY + 6, sc, { accent: '#ffd24c', accent2: '#ff4e50' });
      } else if (v === 2) {
        // Variant 2: Underground Neon Club Kit
        ctx.fillStyle = '#0b090f';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 18; i++) {
          const bh = (0.15 + Math.abs(Math.sin(this.time * 6 + i * 0.6)) * 0.7) * h * 0.55;
          ctx.fillStyle = i % 3 === 0 ? 'rgba(230,57,86,0.22)' : 'rgba(255,210,76,0.18)';
          ctx.fillRect(i * (w / 18) + 2, h * 0.84 - bh, w / 18 - 4, bh);
        }
        this.drawDrummerRig(w * 0.5, h * 0.9, sc);
      } else if (v === 3) {
        // Variant 3: Rainy Streetlamp Alley Drummer
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#09080c');
        bg.addColorStop(1, '#1a140e');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        this.drawSpotlight(w * 0.28, 0, 0.25, 110, h, 'rgba(255, 206, 94, 0.22)');
        for (const r of this.rain) {
          const ry = ((r.y + this.time * r.speed) % 1) * h;
          ctx.strokeStyle = 'rgba(255, 224, 150, 0.26)';
          ctx.beginPath(); ctx.moveTo(r.x * w, ry); ctx.lineTo(r.x * w - 2, ry + r.len); ctx.stroke();
        }
        this.drawDrummerRig(w * 0.52, h * 0.9, sc);
      } else {
        // Variant 4: Arena Big-Stage Drum Riser
        ctx.fillStyle = '#09080d';
        ctx.fillRect(0, 0, w, h);
        this.drawSpotlight(w * 0.15, 0, 0.35 + Math.sin(this.time * 1.4) * 0.2, 55, h * 1.1, 'rgba(255, 210, 76, 0.2)');
        this.drawSpotlight(w * 0.85, 0, -0.35 - Math.sin(this.time * 1.4) * 0.2, 55, h * 1.1, 'rgba(230, 57, 86, 0.2)');
        // Elevated stage riser platform
        ctx.fillStyle = '#17131c';
        ctx.strokeStyle = '#ffd24c';
        ctx.fillRect(w * 0.18, h * 0.82, w * 0.64, h * 0.18);
        ctx.strokeRect(w * 0.18, h * 0.82, w * 0.64, h * 0.18);
        this.drawDrummerRig(w * 0.5, h * 0.83, sc * 0.96);
      }
    }

    // ==================== 5. GİTAR ÇALAN ADAM (5 VARYANT) ====================
    drawGuitaristRig(cx, footY, sc, { accent = '#ff4545', accent2 = '#ff9429', flyingV = true } = {}) {
      const ctx = this.ctx;
      const t = this.time * 5.2;
      const rockLean = Math.sin(t * 0.5) * 0.12;
      const headBang = Math.sin(t) * 0.22;
      const strum = Math.sin(t * 2.4) * 9;

      ctx.save();
      ctx.translate(cx, footY);
      ctx.scale(sc, sc);

      // Stage power glow
      const fg = ctx.createRadialGradient(0, 0, 4, 0, 0, 56);
      fg.addColorStop(0, `${accent}55`);
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.ellipse(0, 0, 56, 11, 0, 0, Math.PI * 2); ctx.fill();

      // Wide rock-stance legs
      ctx.strokeStyle = '#140c0f';
      ctx.lineWidth = 8.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-6, -46); ctx.lineTo(-20, -22); ctx.lineTo(-26, -2);
      ctx.moveTo(6, -46); ctx.lineTo(18, -22); ctx.lineTo(24, -2);
      ctx.stroke();

      // Leaning upper body
      ctx.save();
      ctx.translate(0, -46);
      ctx.rotate(rockLean);

      // Torso jacket
      ctx.fillStyle = '#170d10';
      ctx.strokeStyle = `${accent}aa`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-15, -40); ctx.lineTo(15, -40); ctx.lineTo(10, 2); ctx.lineTo(-10, 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Head + flowing rock hair headbanging
      ctx.save();
      ctx.translate(0, -52);
      ctx.rotate(headBang);
      ctx.fillStyle = '#1a0e12';
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
      // Flowing hair locks
      ctx.strokeStyle = '#12080b'; ctx.lineWidth = 4;
      for (let hIdx = -2; hIdx <= 2; hIdx++) {
        ctx.beginPath();
        ctx.moveTo(hIdx * 3, -6);
        ctx.quadraticCurveTo(hIdx * 7 - Math.sin(t) * 6, 4, hIdx * 8 - Math.sin(t) * 10, 14);
        ctx.stroke();
      }
      ctx.restore();

      // ELECTRIC GUITAR (Flying-V or Classic Strat)
      ctx.save();
      ctx.translate(2, -16);
      ctx.rotate(-0.38 + Math.sin(t * 0.5) * 0.08);
      // Guitar neck & headstock extending to upper right
      ctx.strokeStyle = '#d4c2b8'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(48, 0); ctx.stroke();
      ctx.fillStyle = accent;
      ctx.fillRect(46, -3.5, 11, 7);
      // Guitar body
      ctx.fillStyle = accent;
      ctx.strokeStyle = '#fff0d8';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      if (flyingV) {
        ctx.moveTo(14, 0);
        ctx.lineTo(-24, -18);
        ctx.lineTo(-14, 0);
        ctx.lineTo(-24, 18);
      } else {
        ctx.ellipse(-6, 0, 18, 12, 0, 0, Math.PI * 2);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Pickguard & strings flash
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(46, 0); ctx.stroke();
      ctx.restore();

      // Left fretting arm sliding on neck
      const fretX = 24 + Math.sin(t * 1.4) * 10;
      const fretY = -28 - Math.sin(t * 1.4) * 4;
      ctx.strokeStyle = '#1a0e12'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(14, -36); ctx.lineTo(22, -16); ctx.lineTo(fretX, fretY); ctx.stroke();

      // Right strumming arm + glowing pick spark
      ctx.beginPath(); ctx.moveTo(-14, -36); ctx.lineTo(-22, -20); ctx.lineTo(-4, -15 + strum); ctx.stroke();
      if (this.playing && Math.abs(strum) > 5) {
        ctx.fillStyle = accent2;
        ctx.beginPath(); ctx.arc(-4, -15 + strum, 3.2, 0, Math.PI * 2); ctx.fill();
      }

      ctx.restore();
      ctx.restore();
    }

    drawGuitaristVariant(v) {
      const ctx = this.ctx, w = this.w, h = this.h;
      const sc = this.compact ? 0.56 : 1.05;

      if (v === 0) {
        // Variant 0: Stadium Pyro Shredder
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#0a0507');
        bg.addColorStop(0.65, '#2b080b');
        bg.addColorStop(1, '#541209');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Twin pyrotechnic stage flames flanking guitarist
        this.drawFlames(w * 0.2, h * 0.9, this.compact ? 0.6 : 1.05);
        this.drawFlames(w * 0.8, h * 0.9, this.compact ? 0.6 : 1.05);
        this.drawGuitaristRig(w * 0.5, h * 0.92, sc, { flyingV: true });
      } else if (v === 1) {
        // Variant 1: Stormy Cliff Lightning Solo
        const flash = Math.pow(Math.max(0, Math.sin(this.time * 3.1) * Math.sin(this.time * 8.1)), 8);
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, flash > 0.25 ? '#3d151c' : '#08060a');
        bg.addColorStop(1, '#1d080d');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Dramatic jagged lightning arcs
        ctx.strokeStyle = flash > 0.2 ? 'rgba(255,236,195,0.9)' : 'rgba(255,70,70,0.45)';
        ctx.lineWidth = flash > 0.2 ? 2.4 : 1.3;
        ctx.beginPath();
        let lx = w * 0.72, ly = 0;
        ctx.moveTo(lx, ly);
        for (let i = 0; i < 7; i++) {
          lx += (i % 2 === 0 ? -18 : 22) + Math.sin(this.time * 12 + i) * 6;
          ly += (h * 0.8) / 7;
          ctx.lineTo(lx, ly);
        }
        ctx.stroke();

        // Dark rocky cliff pedestal
        ctx.fillStyle = '#0c0608';
        ctx.beginPath(); ctx.moveTo(w * 0.22, h); ctx.lineTo(w * 0.36, h * 0.82); ctx.lineTo(w * 0.68, h * 0.82); ctx.lineTo(w * 0.82, h); ctx.closePath(); ctx.fill();
        this.drawGuitaristRig(w * 0.5, h * 0.84, sc * 0.95, { flyingV: true });
      } else if (v === 2) {
        // Variant 2: Wall of Marshall Amp Stacks
        ctx.fillStyle = '#110a0c';
        ctx.fillRect(0, 0, w, h);
        // Amp cabinets grid behind guitarist
        for (let col = 0; col < 4; col++) {
          for (let row = 0; row < 2; row++) {
            const ax = w * (0.08 + col * 0.22), ay = h * (0.28 + row * 0.3);
            ctx.fillStyle = '#181013';
            ctx.strokeStyle = 'rgba(255, 148, 41, 0.35)';
            ctx.fillRect(ax, ay, w * 0.19, h * 0.26);
            ctx.strokeRect(ax, ay, w * 0.19, h * 0.26);
            // Pulsing speaker cones
            ctx.strokeStyle = `rgba(255, 69, 69, ${(0.25 + this.beat * 0.4).toFixed(2)})`;
            ctx.beginPath(); ctx.arc(ax + w * 0.095, ay + h * 0.13, 12 + this.beat * 4, 0, Math.PI * 2); ctx.stroke();
          }
        }
        this.drawGuitaristRig(w * 0.5, h * 0.92, sc, { flyingV: false });
      } else if (v === 3) {
        // Variant 3: Blood-Moon Rooftop Solo
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#090509');
        bg.addColorStop(0.6, '#26080e');
        bg.addColorStop(1, '#0c0507');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        // Giant crimson moon behind guitarist
        const mx = w * 0.5, my = h * 0.44, mr = this.compact ? 26 : 68;
        const mg = ctx.createRadialGradient(mx, my, 8, mx, my, mr * 1.9);
        mg.addColorStop(0, 'rgba(255, 58, 58, 0.45)');
        mg.addColorStop(1, 'rgba(255, 40, 40, 0)');
        ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr * 1.9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#c8222e'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
        this.drawGuitaristRig(w * 0.5, h * 0.92, sc, { flyingV: true });
      } else {
        // Variant 4: Arena Laser Concert + Crowd Silhouettes
        ctx.fillStyle = '#0a0608';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 4; i++) {
          const ox = w * (0.15 + i * 0.23);
          this.drawSpotlight(ox, 0, Math.sin(this.time * 1.5 + i) * 0.45, 42, h * 1.1, i % 2 === 0 ? 'rgba(255,69,69,0.22)' : 'rgba(255,148,41,0.2)');
        }
        this.drawGuitaristRig(w * 0.5, h * 0.88, sc, { flyingV: false });
        // Cheering crowd hands at bottom foreground
        ctx.fillStyle = '#070305';
        for (let i = 0; i < 14; i++) {
          const hx = (i / 13) * w;
          const hy = h - 8 - Math.abs(Math.sin(this.time * 5 + i)) * 9;
          ctx.beginPath(); ctx.arc(hx, hy, 8, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // ==================== 6. PİYANO ÇALAN ADAM (5 VARYANT) ====================
    drawPianistRig(cx, floorY, sc, { accent = '#f5c26b', accent2 = '#d97736', grand = true } = {}) {
      const ctx = this.ctx;
      const t = this.time * 2.4;
      const sway = Math.sin(t) * 0.1;
      const handA = Math.sin(t * 2.5) * 6;
      const handB = Math.cos(t * 3.1) * 5;

      ctx.save();
      ctx.translate(cx, floorY);
      ctx.scale(sc, sc);

      // Warm floor pool
      const fg = ctx.createRadialGradient(0, 0, 6, 0, 0, 78);
      fg.addColorStop(0, `${accent}44`);
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.ellipse(0, 0, 78, 12, 0, 0, Math.PI * 2); ctx.fill();

      // PIANO BODY (Grand Piano with propped lid OR Vintage Upright)
      ctx.fillStyle = '#120a06';
      ctx.strokeStyle = `${accent}88`;
      ctx.lineWidth = 1.4;
      if (grand) {
        // Grand piano legs
        ctx.fillRect(-10, -34, 5, 34);
        ctx.fillRect(46, -34, 5, 34);
        ctx.fillRect(16, -30, 4, 30);
        // Piano body curve
        ctx.beginPath();
        ctx.roundRect(-16, -48, 72, 16, 4);
        ctx.fill(); ctx.stroke();
        // Propped open grand lid + brass support stick
        ctx.beginPath();
        ctx.moveTo(-12, -48);
        ctx.lineTo(48, -76);
        ctx.lineTo(56, -72);
        ctx.lineTo(-4, -48);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = accent;
        ctx.beginPath(); ctx.moveTo(42, -48); ctx.lineTo(46, -73); ctx.stroke();
      } else {
        // Upright vintage piano
        ctx.beginPath();
        ctx.roundRect(-8, -76, 48, 76, 4);
        ctx.fill(); ctx.stroke();
      }

      // Keyboard bed + softly glowing ivory keys!
      ctx.fillStyle = '#fff2d8';
      ctx.fillRect(-20, -42, 22, 4.5);
      // Animated key glow under fingers
      ctx.fillStyle = accent;
      ctx.fillRect(-18 + ((Math.floor(this.time * 6) % 5) * 3.6), -42, 3.5, 4.5);

      // Pianist bench + seated pianist silhouette
      ctx.fillStyle = '#1b0f09';
      ctx.fillRect(-52, -26, 22, 5);
      ctx.fillRect(-50, -21, 3, 21);
      ctx.fillRect(-35, -21, 3, 21);

      // Legs on pedals
      ctx.strokeStyle = '#170d08'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-40, -26); ctx.lineTo(-24, -22); ctx.lineTo(-16, -2); ctx.stroke();

      // Expressive swaying torso & head
      ctx.save();
      ctx.translate(-42, -26);
      ctx.rotate(sway);
      ctx.fillStyle = '#180e09';
      ctx.strokeStyle = `${accent}77`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-9, -38); ctx.lineTo(10, -38); ctx.lineTo(10, 0); ctx.lineTo(-9, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Head
      ctx.beginPath(); ctx.arc(2, -48, 9.5, 0, Math.PI * 2); ctx.fill();

      // Two articulated arms playing piano keys
      ctx.strokeStyle = '#1d110b'; ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(6, -34); ctx.lineTo(12, -16 + handA * 0.3); ctx.lineTo(25 + handA * 0.5, -16 + handB * 0.25);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(2, -34); ctx.lineTo(10, -14 - handB * 0.3); ctx.lineTo(28 - handB * 0.5, -16 - handA * 0.25);
      ctx.stroke();

      ctx.restore();

      // Floating warm golden musical light notes rising from open lid
      for (let i = 0; i < 5; i++) {
        const p = ((i / 5) + this.time * 0.24) % 1;
        const nx = 6 + Math.sin(p * 6 + i) * 18 + i * 6;
        const ny = -62 - p * 56;
        ctx.fillStyle = `rgba(255, 224, 145, ${((1 - p) * 0.75).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(nx, ny, 2.4, 0, Math.PI * 2); ctx.fill();
      }

      ctx.restore();
    }

    drawPianistVariant(v) {
      const ctx = this.ctx, w = this.w, h = this.h;
      const sc = this.compact ? 0.58 : 1.08;

      if (v === 0) {
        // Variant 0: Midnight Grand Piano Lounge Spotlight
        const bg = ctx.createRadialGradient(w * 0.5, h * 0.2, 8, w * 0.5, h * 0.5, w * 0.9);
        bg.addColorStop(0, '#3d220f');
        bg.addColorStop(0.55, '#190e08');
        bg.addColorStop(1, '#0b0604');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        this.drawSpotlight(w * 0.5, 0, 0, 125, h, 'rgba(245, 194, 107, 0.24)');
        this.drawPianistRig(w * 0.52, h * 0.9, sc, { grand: true });
      } else if (v === 1) {
        // Variant 1: Rainy Window Jazz Cafe Pianist
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#130c09');
        bg.addColorStop(1, '#26150c');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        // Large arched cafe window with falling golden rain
        ctx.fillStyle = 'rgba(18, 12, 16, 0.72)';
        ctx.strokeStyle = 'rgba(245, 194, 107, 0.28)';
        ctx.fillRect(w * 0.1, h * 0.1, w * 0.8, h * 0.58);
        ctx.strokeRect(w * 0.1, h * 0.1, w * 0.8, h * 0.58);
        for (const r of this.rain) {
          const ry = h * 0.1 + ((r.y + this.time * r.speed * 0.45) % 1) * (h * 0.58);
          const rx = w * 0.1 + r.x * (w * 0.8);
          ctx.strokeStyle = 'rgba(255, 214, 140, 0.3)';
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx, ry + 10); ctx.stroke();
        }
        this.drawPianistRig(w * 0.54, h * 0.92, sc, { grand: false });
      } else if (v === 2) {
        // Variant 2: Moonlit Rooftop Grand Piano
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#0d0912');
        bg.addColorStop(0.6, '#2a180d');
        bg.addColorStop(1, '#120a06');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        this.drawStars(h * 0.7, '255, 232, 190', 48);
        ctx.fillStyle = '#f8d58a';
        ctx.beginPath(); ctx.arc(w * 0.74, h * 0.32, this.compact ? 22 : 48, 0, Math.PI * 2); ctx.fill();
        this.drawPianistRig(w * 0.5, h * 0.9, sc, { grand: true });
      } else if (v === 3) {
        // Variant 3: Candlelit Vintage Salon
        const bg = ctx.createRadialGradient(w * 0.62, h * 0.5, 8, w * 0.5, h * 0.5, w * 0.85);
        bg.addColorStop(0, '#44230e');
        bg.addColorStop(1, '#0e0704');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        this.drawPianistRig(w * 0.52, h * 0.9, sc, { grand: false });
        // Warm flickering candles atop the upright piano
        if (!this.compact) {
          this.drawFlames(w * 0.62, h * 0.9 - 84, 0.34);
          this.drawFlames(w * 0.69, h * 0.9 - 84, 0.28);
        }
      } else {
        // Variant 4: Starry Bay Terrace Jazz Piano
        const waterY = h * 0.68;
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#0c0910');
        bg.addColorStop(0.68, '#28170e');
        bg.addColorStop(1, '#0c0705');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        this.drawStars(waterY, '255, 224, 168', 46);
        for (let i = 0; i < 14; i++) {
          ctx.fillStyle = 'rgba(245, 194, 107, 0.16)';
          ctx.fillRect((i / 14) * w + Math.sin(this.time * 2 + i) * 4, waterY + 6 + (i % 3) * 8, 18, 2);
        }
        this.drawPianistRig(w * 0.5, h * 0.92, sc, { grand: true });
      }
    }

    // ==================== 7. DANS EDEN MAYOLU KIZLAR (5 VARYANT) ====================
    drawSwimsuitDancer(cx, footY, sc, { phase = 0, suitCol = '#ff4d94', rimCol = '#74f2e8', skinCol = '#2a1632', hairCol = '#140a1f', style = 'two-piece' } = {}) {
      const ctx = this.ctx;
      const t = this.time * 3.6 + phase;
      const hipSway = Math.sin(t) * 7.5;
      const bounce = Math.abs(Math.sin(t)) * 4.5;
      const headTilt = Math.sin(t * 0.5) * 0.14;

      ctx.save();
      ctx.translate(cx, footY);
      ctx.scale(sc, sc);

      // Ground light reflection
      const fg = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
      fg.addColorStop(0, `${suitCol}55`);
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.ellipse(0, 0, 28, 7, 0, 0, Math.PI * 2); ctx.fill();

      const hipX = hipSway * 0.65;
      const hipY = -44 + bounce;
      const waistX = hipSway * 0.2;
      const waistY = -60 + bounce * 0.85;
      const chestX = -hipSway * 0.25;
      const chestY = -74 + bounce * 0.7;

      // Graceful dancing legs
      ctx.strokeStyle = skinCol;
      ctx.lineWidth = 6.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const lKneeX = hipX - 9 + Math.sin(t) * 3;
      const rKneeX = hipX + 9 + Math.sin(t) * 3;
      ctx.beginPath();
      ctx.moveTo(hipX - 5, hipY); ctx.lineTo(lKneeX, -22 + bounce * 0.5); ctx.lineTo(-10, -2);
      ctx.moveTo(hipX + 5, hipY); ctx.lineTo(rKneeX, -22 + bounce * 0.5); ctx.lineTo(10, -2);
      ctx.stroke();

      // Rim highlight along leg silhouette
      ctx.strokeStyle = `${rimCol}66`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(hipX - 5, hipY); ctx.lineTo(lKneeX, -22 + bounce * 0.5); ctx.lineTo(-10, -2);
      ctx.stroke();

      // Torso hourglass silhouette
      ctx.fillStyle = skinCol;
      ctx.beginPath();
      ctx.moveTo(chestX - 10, chestY);
      ctx.quadraticCurveTo(waistX - 6, waistY, hipX - 11, hipY);
      ctx.lineTo(hipX + 11, hipY);
      ctx.quadraticCurveTo(waistX + 6, waistY, chestX + 10, chestY);
      ctx.closePath();
      ctx.fill();

      // Stylish vibrant Swimsuit (Retro One-Piece OR Two-Piece Bikini)
      ctx.fillStyle = suitCol;
      ctx.shadowColor = suitCol;
      ctx.shadowBlur = 7;
      if (style === 'one-piece') {
        ctx.beginPath();
        ctx.moveTo(chestX - 9, chestY + 2);
        ctx.quadraticCurveTo(waistX - 6, waistY, hipX - 10, hipY - 2);
        ctx.lineTo(hipX, hipY + 5);
        ctx.lineTo(hipX + 10, hipY - 2);
        ctx.quadraticCurveTo(waistX + 6, waistY, chestX + 9, chestY + 2);
        ctx.closePath();
        ctx.fill();
      } else {
        // Two-piece bikini top & bottoms
        ctx.beginPath();
        ctx.moveTo(chestX - 9, chestY + 2);
        ctx.lineTo(chestX + 9, chestY + 2);
        ctx.lineTo(chestX + 7, chestY + 10);
        ctx.lineTo(chestX - 7, chestY + 10);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(hipX - 10, hipY - 4);
        ctx.lineTo(hipX + 10, hipY - 4);
        ctx.lineTo(hipX, hipY + 6);
        ctx.closePath();
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // Expressive waving dancing arms
      const drawDancerArm = (side) => {
        const sx = chestX + side * 9.5;
        const sy = chestY + 2;
        const lift = Math.sin(t + (side > 0 ? 0 : 1.7));
        const ex = sx + side * 14;
        const ey = sy - 6 + lift * 12;
        const hx = sx + side * (16 + Math.cos(t) * 6);
        const hy = sy - 24 + lift * 18;
        ctx.strokeStyle = skinCol;
        ctx.lineWidth = 4.6;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.strokeStyle = `${rimCol}66`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
      };
      drawDancerArm(-1);
      drawDancerArm(1);

      // Head + flowing animated long hair
      ctx.save();
      ctx.translate(chestX, chestY - 12);
      ctx.rotate(headTilt);

      // Flowing hair waves behind head
      ctx.fillStyle = hairCol;
      const hairSway = Math.sin(t - 0.5) * 7;
      ctx.beginPath();
      ctx.moveTo(-9, -4);
      ctx.quadraticCurveTo(-16 + hairSway, 10, -12 + hairSway * 1.3, 24);
      ctx.quadraticCurveTo(0 + hairSway, 20, 12 + hairSway * 1.2, 23);
      ctx.quadraticCurveTo(15 + hairSway, 10, 9, -4);
      ctx.closePath();
      ctx.fill();

      // Head circle with sunset rim light
      ctx.fillStyle = skinCol;
      ctx.strokeStyle = `${rimCol}88`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, 0, 8.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();

      ctx.restore();
    }

    drawSwimsuitDancersVariant(v) {
      const ctx = this.ctx, w = this.w, h = this.h;
      const sc = this.compact ? 0.52 : 1.0;

      if (v === 0) {
        // Variant 0: Miami Sunset Beach Party
        const seaY = h * 0.62, sandY = h * 0.78;
        const sky = ctx.createLinearGradient(0, 0, 0, seaY);
        sky.addColorStop(0, '#160d32');
        sky.addColorStop(0.5, '#68256a');
        sky.addColorStop(1, '#ff85a2');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);

        this.drawStripedSun(w * 0.5, seaY - 10, this.compact ? 24 : 52, '#fff0a8', '#ff8787', '#ff4d94');

        // Shimmering ocean & sandy shore
        const sea = ctx.createLinearGradient(0, seaY, 0, sandY);
        sea.addColorStop(0, '#461a52');
        sea.addColorStop(1, '#1d1236');
        ctx.fillStyle = sea;
        ctx.fillRect(0, seaY, w, sandY - seaY);
        for (let i = 0; i < 10; i++) {
          ctx.fillStyle = 'rgba(255, 198, 168, 0.32)';
          ctx.fillRect(w * 0.5 - 38 + Math.sin(this.time * 2.5 + i) * 10, seaY + 4 + i * 4, 76 - i * 5, 2);
        }

        ctx.fillStyle = '#1b112c';
        ctx.fillRect(0, sandY, w, h - sandY);
        this.drawPalm(w * 0.08, sandY + 12, this.compact ? 0.6 : 1.15, 1, '#120a21');
        this.drawPalm(w * 0.92, sandY + 12, this.compact ? 0.6 : 1.15, -1, '#120a21');

        this.drawSwimsuitDancer(w * 0.3, h * 0.92, sc * 0.9, { phase: 0, suitCol: '#ff529a', rimCol: '#ffe29c', style: 'two-piece' });
        this.drawSwimsuitDancer(w * 0.5, h * 0.94, sc * 1.02, { phase: 1.4, suitCol: '#74f2e8', rimCol: '#ff94c2', style: 'one-piece' });
        this.drawSwimsuitDancer(w * 0.7, h * 0.92, sc * 0.9, { phase: 2.8, suitCol: '#ffb347', rimCol: '#74f2e8', style: 'two-piece' });
      } else if (v === 1) {
        // Variant 1: Neon Midnight Poolside Party
        const poolY = h * 0.66;
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#100d28');
        bg.addColorStop(0.65, '#1d1846');
        bg.addColorStop(1, '#092638');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Glowing turquoise pool with animated water caustics
        const pool = ctx.createLinearGradient(0, poolY, 0, h);
        pool.addColorStop(0, 'rgba(64, 232, 232, 0.42)');
        pool.addColorStop(1, 'rgba(20, 88, 128, 0.55)');
        ctx.fillStyle = pool;
        ctx.fillRect(0, poolY, w, h - poolY);
        ctx.strokeStyle = 'rgba(180, 255, 255, 0.32)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.ellipse(w * (0.12 + i * 0.16), poolY + 16 + (i % 2) * 14, 24 + Math.sin(this.time * 2 + i) * 6, 6, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Poolside palms & neon string lights
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath(); ctx.moveTo(0, h * 0.16); ctx.quadraticCurveTo(w * 0.5, h * 0.28, w, h * 0.16); ctx.stroke();
        for (let i = 1; i < 9; i++) {
          const lx = (i / 9) * w;
          const ly = h * 0.16 + Math.sin((i / 9) * Math.PI) * (h * 0.06);
          ctx.fillStyle = i % 2 === 0 ? '#ff7eb6' : '#74f2e8';
          ctx.beginPath(); ctx.arc(lx, ly, 3, 0, Math.PI * 2); ctx.fill();
        }

        this.drawSwimsuitDancer(w * 0.36, h * 0.88, sc, { phase: 0.4, suitCol: '#ff7eb6', rimCol: '#74f2e8', style: 'two-piece' });
        this.drawSwimsuitDancer(w * 0.64, h * 0.88, sc, { phase: 2.1, suitCol: '#74f2e8', rimCol: '#ff7eb6', style: 'one-piece' });
      } else if (v === 2) {
        // Variant 2: Moonlit Yacht Deck Cruise
        const seaY = h * 0.64, deckY = h * 0.82;
        const sky = ctx.createLinearGradient(0, 0, 0, seaY);
        sky.addColorStop(0, '#0c0d24');
        sky.addColorStop(1, '#261b48');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);
        this.drawStars(seaY, '230, 245, 255', 52);

        // Full pastel moon
        ctx.fillStyle = '#fff3d6';
        ctx.beginPath(); ctx.arc(w * 0.78, h * 0.26, this.compact ? 16 : 32, 0, Math.PI * 2); ctx.fill();

        // Sparkling sea & sleek yacht railing
        ctx.fillStyle = '#111634';
        ctx.fillRect(0, seaY, w, deckY - seaY);
        ctx.fillStyle = '#1b1636';
        ctx.fillRect(0, deckY, w, h - deckY);
        ctx.strokeStyle = 'rgba(116, 242, 232, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(0, deckY - 18); ctx.lineTo(w, deckY - 18); ctx.stroke();

        this.drawSwimsuitDancer(w * 0.34, deckY + 10, sc, { phase: 0, suitCol: '#c09bff', rimCol: '#74f2e8', style: 'one-piece' });
        this.drawSwimsuitDancer(w * 0.62, deckY + 10, sc * 0.96, { phase: 1.8, suitCol: '#ff7eb6', rimCol: '#fff0c8', style: 'two-piece' });
      } else if (v === 3) {
        // Variant 3: Vaporwave Neon Beach Club
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#190f36');
        bg.addColorStop(0.5, '#3b1556');
        bg.addColorStop(1, '#122640');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        this.drawSpotlight(w * 0.2, 0, 0.35 + Math.sin(this.time * 1.4) * 0.18, 52, h * 1.1, 'rgba(255, 126, 182, 0.22)');
        this.drawSpotlight(w * 0.8, 0, -0.35 - Math.sin(this.time * 1.4) * 0.18, 52, h * 1.1, 'rgba(116, 242, 232, 0.22)');

        // Glowing neon arch frame behind dancers
        ctx.strokeStyle = '#ff7eb6';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(w * 0.5, h * 0.78, this.compact ? 42 : 96, Math.PI, Math.PI * 2); ctx.stroke();

        this.drawSwimsuitDancer(w * 0.28, h * 0.92, sc * 0.9, { phase: 0, suitCol: '#74f2e8', rimCol: '#ff7eb6', style: 'two-piece' });
        this.drawSwimsuitDancer(w * 0.5, h * 0.94, sc * 1.04, { phase: 1.1, suitCol: '#ff529a', rimCol: '#74f2e8', style: 'one-piece' });
        this.drawSwimsuitDancer(w * 0.72, h * 0.92, sc * 0.9, { phase: 2.2, suitCol: '#c09bff', rimCol: '#74f2e8', style: 'two-piece' });
      } else {
        // Variant 4: Tropical Beach Bonfire Cove
        const shoreY = h * 0.72;
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#100d26');
        bg.addColorStop(0.65, '#2b183d');
        bg.addColorStop(1, '#1a1026');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        this.drawStars(shoreY * 0.75, '255, 240, 220', 55);
        this.drawPalm(w * 0.1, shoreY + 18, this.compact ? 0.55 : 1.05, 1, '#10091c');
        this.drawPalm(w * 0.9, shoreY + 18, this.compact ? 0.55 : 1.05, -1, '#10091c');

        // Beach bonfire in center + dancing girls flanking it
        this.drawFlames(w * 0.5, h * 0.92, this.compact ? 0.55 : 0.95);
        this.drawSwimsuitDancer(w * 0.3, h * 0.92, sc * 0.96, { phase: 0.3, suitCol: '#ff7eb6', rimCol: '#ffd080', style: 'two-piece' });
        this.drawSwimsuitDancer(w * 0.7, h * 0.92, sc * 0.96, { phase: 1.9, suitCol: '#74f2e8', rimCol: '#ffd080', style: 'one-piece' });
      }
    }
  }

  window.SpotiDeckVariantCounts = GENRE_VARIANT_COUNTS;
  window.SpotiDeckCanvas = SpotiDeckCanvas;
})();
