/**
 * ZeroToN — Extras Engine (Modular Engagement Utilities)
 * - HTML5 Canvas neon particle / confetti engine
 * - Web Audio tactile click & rarity synth chords
 * - Shareable trophy text & PNG Trophy Card renderer
 * - Automatic Seasonal Event Calendar
 * - Profile Backup / Transfer-Code encoder & decoder
 */
(function (global) {
  'use strict';

  // ---------------------------------------------------------------------------
  // 1. Web Audio Synthesizer (Click Tick, Rarity Chords, Lucky Spark, Star Alert)
  // ---------------------------------------------------------------------------

  let sharedAudioCtx = null;

  function ensureAudioContext() {
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) {
      try {
        sharedAudioCtx = new AudioCtx();
      } catch (_err) {
        return null;
      }
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  }

  function playTone(freq, durationSec, volume, delaySec, waveType, endFreq) {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      const start = ctx.currentTime + (delaySec || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = waveType || 'sine';
      osc.frequency.setValueAtTime(freq, start);
      if (typeof endFreq === 'number') {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + durationSec);
      }

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume || 0.12, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + durationSec + 0.025);
    } catch (_err) {
      // Ignore Web Audio errors prior to gesture unlock
    }
  }

  function playClickTick(enabled) {
    if (!enabled) return;
    // Crisp, subtle futuristic chronometer tick
    playTone(980, 0.032, 0.055, 0, 'triangle', 420);
  }

  function playRarityChord(rarity, isCombo, enabled) {
    if (!enabled) return;
    if (rarity === 'legendary' || (isCombo && rarity === 'gold')) {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((f, idx) => playTone(f, 0.24, 0.11, idx * 0.065, 'triangle'));
      return;
    }
    if (rarity === 'gold') {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((f, idx) => playTone(f, 0.22, 0.1, idx * 0.06, 'sine'));
      return;
    }
    if (rarity === 'silver') {
      const notes = [440, 554.37, 659.25];
      notes.forEach((f, idx) => playTone(f, 0.18, 0.09, idx * 0.055, 'sine'));
      return;
    }
    // Bronze
    playTone(392, 0.16, 0.09, 0, 'sine');
    playTone(523.25, 0.2, 0.09, 0.06, 'sine');
  }

  function playLuckySpark(enabled) {
    if (!enabled) return;
    playTone(784, 0.12, 0.09, 0, 'sine');
    playTone(1174.66, 0.18, 0.09, 0.07, 'sine');
  }

  function playCountdownBeep(secondsLeft, enabled) {
    if (!enabled) return;
    const freqs = { 3: 660, 2: 784, 1: 880 };
    playTone(freqs[secondsLeft] || 740, 0.12, 0.15, 0, 'sine');
  }

  function playStarSpawnChime(enabled) {
    if (!enabled) return;
    playTone(1046.5, 0.14, 0.14, 0, 'sine');
    playTone(1318.5, 0.22, 0.14, 0.11, 'sine');
  }

  // ---------------------------------------------------------------------------
  // 2. Canvas Neon Particle / Confetti Engine
  // ---------------------------------------------------------------------------

  const particleSystem = {
    canvas: null,
    ctx: null,
    particles: [],
    rafId: null,
  };

  const RARITY_PALETTES = {
    bronze: ['#d98845', '#f3b178', '#fb923c', '#fde68a'],
    silver: ['#93c5fd', '#e2e8f0', '#bae6fd', '#ffffff'],
    gold: ['#fbbf24', '#fde047', '#f59e0b', '#ffffff'],
    legendary: ['#00e5ff', '#e83cf7', '#fbbf24', '#ffffff', '#38bdf8'],
    lucky: ['#22c55e', '#4ade80', '#fde047', '#ffffff'],
  };

  function prefersReducedMotion() {
    return (
      typeof global.matchMedia === 'function' &&
      global.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function ensureParticleCanvas() {
    if (!particleSystem.canvas) {
      particleSystem.canvas = document.getElementById('fx-canvas');
      if (particleSystem.canvas) {
        particleSystem.ctx = particleSystem.canvas.getContext('2d');
      }
    }
    if (!particleSystem.canvas || !particleSystem.ctx) return false;
    const dpr = Math.min(global.devicePixelRatio || 1, 2);
    const w = global.innerWidth;
    const h = global.innerHeight;
    if (particleSystem.canvas.width !== Math.floor(w * dpr) || particleSystem.canvas.height !== Math.floor(h * dpr)) {
      particleSystem.canvas.width = Math.floor(w * dpr);
      particleSystem.canvas.height = Math.floor(h * dpr);
      particleSystem.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return true;
  }

  function stepParticles() {
    const ctx = particleSystem.ctx;
    if (!ctx) return;
    const w = global.innerWidth;
    const h = global.innerHeight;
    ctx.clearRect(0, 0, w, h);

    const list = particleSystem.particles;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.life -= 1;
      if (p.life <= 0) {
        list.splice(i, 1);
        continue;
      }
      p.vy += p.gravity;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;

      const alpha = Math.min(1, p.life / (p.maxLife * 0.35));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.shadowBlur = p.glow;
      ctx.shadowColor = p.color;
      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (list.length > 0) {
      particleSystem.rafId = global.requestAnimationFrame(stepParticles);
    } else {
      ctx.clearRect(0, 0, w, h);
      particleSystem.rafId = null;
    }
  }

  function burstParticles(rarity, isCombo, fxEnabled, originEl) {
    if (!fxEnabled || prefersReducedMotion()) return;
    if (!ensureParticleCanvas()) return;

    let originX = global.innerWidth / 2;
    let originY = global.innerHeight * 0.34;
    if (originEl && typeof originEl.getBoundingClientRect === 'function') {
      const rect = originEl.getBoundingClientRect();
      originX = rect.left + rect.width / 2;
      originY = rect.top + rect.height / 2;
    }

    const palette = RARITY_PALETTES[rarity] || RARITY_PALETTES.bronze;
    const baseCounts = {
      bronze: 22,
      silver: 32,
      gold: 50,
      legendary: 82,
      lucky: 28,
    };
    const count = Math.min(110, (baseCounts[rarity] || 24) + (isCombo ? 24 : 0));

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 2.6 + Math.random() * (rarity === 'legendary' || isCombo ? 7.8 : 5.4);
      const maxLife = 44 + Math.floor(Math.random() * 34);
      particleSystem.particles.push({
        x: originX + (Math.random() - 0.5) * 40,
        y: originY + (Math.random() - 0.5) * 16,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (1.8 + Math.random() * 2.4),
        gravity: 0.12 + Math.random() * 0.06,
        size: 4 + Math.random() * 5.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.22,
        color: palette[Math.floor(Math.random() * palette.length)],
        glow: rarity === 'legendary' || rarity === 'gold' ? 10 : 5,
        shape: Math.random() > 0.35 ? 'rect' : 'dot',
        life: maxLife,
        maxLife,
      });
    }

    if (!particleSystem.rafId) {
      particleSystem.rafId = global.requestAnimationFrame(stepParticles);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Shareable Trophy Text & PNG Trophy Card Generator
  // ---------------------------------------------------------------------------

  function buildShareText(entry, I18n, Rules) {
    const lang = I18n.getLanguage();
    const numStr = I18n.formatNumber(entry.number);
    const rarityLabel = I18n.t('rarities.' + entry.rarity);
    const ruleNames = (entry.ruleIds || [])
      .map((rid) => {
        const extra = Rules.getRuleExtraBadge(rid, entry.number);
        return I18n.t('rules.' + rid + '.name') + (extra ? ' (' + extra + ')' : '');
      })
      .join(' + ');
    const comboPart =
      entry.ruleIds && entry.ruleIds.length >= 2
        ? ' · ' + I18n.t('hallOfFame.comboTag') + ' (x' + entry.ruleIds.length + ')'
        : '';
    const engravePart = entry.engraving ? '\n„' + entry.engraving + '“' : '';

    if (lang === 'de') {
      return (
        'ZERO TO N 🏆 ' +
        numStr +
        ' (' +
        rarityLabel +
        comboPart +
        ')\n' +
        ruleNames +
        engravePart +
        '\n— ' +
        entry.userName
      );
    }
    return (
      'ZERO TO N 🏆 ' +
      numStr +
      ' (' +
      rarityLabel +
      comboPart +
      ')\n' +
      ruleNames +
      engravePart +
      '\n— ' +
      entry.userName
    );
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_err) {
        // Fallback below
      }
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_err) {
      return false;
    }
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function downloadTrophyPng(entry, I18n, Rules) {
    const canvas = document.createElement('canvas');
    const W = 900;
    const H = 480;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const rarityColors = {
      bronze: '#d98845',
      silver: '#93c5fd',
      gold: '#fbbf24',
      legendary: '#00e5ff',
    };
    const accent = rarityColors[entry.rarity] || '#00e5ff';

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#05080f');
    bg.addColorStop(1, '#0d1526');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle technical grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Glowing card frame
    drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 20);
    ctx.fillStyle = 'rgba(9, 15, 28, 0.88)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 22;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Header: ZERO TO N
    ctx.font = '800 28px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = '#f1f5f9';
    ctx.fillText('ZERO TO ', 64, 86);
    const prefixW = ctx.measureText('ZERO TO ').width;
    ctx.fillStyle = '#00e5ff';
    ctx.shadowColor = 'rgba(0, 229, 255, 0.7)';
    ctx.shadowBlur = 12;
    ctx.fillText('N', 64 + prefixW, 86);
    ctx.shadowBlur = 0;

    // Rarity badge top-right
    const rarText = I18n.t('rarities.' + entry.rarity).toUpperCase();
    ctx.font = '700 18px "JetBrains Mono", Consolas, monospace';
    const rarW = ctx.measureText(rarText).width + 32;
    drawRoundedRect(ctx, W - 64 - rarW, 58, rarW, 38, 19);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.fillText(rarText, W - 64 - rarW + 16, 83);

    // Big Hero Number
    const numStr = I18n.formatNumber(entry.number);
    const numSize = numStr.length > 10 ? 64 : numStr.length > 7 ? 84 : 108;
    ctx.font = '800 ' + numSize + 'px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 28;
    ctx.textAlign = 'center';
    ctx.fillText(numStr, W / 2, 232);
    ctx.shadowBlur = 0;

    // Combo badge & rule names
    const ruleSummary = (entry.ruleIds || [])
      .map((rid) => {
        const extra = Rules.getRuleExtraBadge(rid, entry.number);
        return I18n.t('rules.' + rid + '.name') + (extra ? ' (' + extra + ')' : '');
      })
      .join('  ·  ');

    if (entry.ruleIds && entry.ruleIds.length >= 2) {
      ctx.font = '800 18px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(
        '★ ' + I18n.t('hallOfFame.comboTag') + ' (x' + entry.ruleIds.length + ')',
        W / 2,
        282
      );
    }

    ctx.font = '600 21px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(ruleSummary.slice(0, 74), W / 2, 322);

    // Optional Milestone Engraving
    if (entry.engraving) {
      ctx.font = 'italic 500 20px Inter, system-ui, sans-serif';
      ctx.fillStyle = '#bae6fd';
      ctx.fillText('„' + entry.engraving + '“', W / 2, 366);
    }

    // Footer: player + date
    ctx.textAlign = 'left';
    ctx.font = '600 17px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(entry.userName, 64, H - 56);

    ctx.textAlign = 'right';
    ctx.fillText(I18n.formatTime(entry.timestamp), W - 64, H - 56);

    // Trigger PNG download
    try {
      const link = document.createElement('a');
      link.download = 'zeroton-' + entry.number + '.png';
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return true;
    } catch (_err) {
      return false;
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Automatic Seasonal Event Calendar
  // ---------------------------------------------------------------------------

  function getBerlinYMD(dateObj) {
    const d = dateObj || new Date();
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Europe/Berlin',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).formatToParts(d);
      const map = {};
      for (let i = 0; i < parts.length; i++) {
        map[parts[i].type] = parts[i].value;
      }
      const year = Number(map.year);
      const month = Number(map.month);
      const day = Number(map.day);
      if (Number.isFinite(year) && Number.isFinite(month) && Number.isFinite(day)) {
        return { year, month, day };
      }
    } catch (_err) {
      // fallback
    }
    return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
  }

  function getDayOfYearYMD(year, month, day) {
    const cur = Date.UTC(year, month - 1, day);
    const start = Date.UTC(year, 0, 0);
    return Math.floor((cur - start) / 86400000);
  }

  function getActiveSeasonalEvent(dateObj) {
    const { year, month: m, day } = getBerlinYMD(dateObj);
    const doy = getDayOfYearYMD(year, m, day);

    let event = null;
    if (m === 1 && day === 1) {
      event = { id: 'new_year', icon: '🎆' };
    } else if (m === 3 && day === 14) {
      event = { id: 'pi_day', icon: '🥧' };
    } else if (m === 5 && day === 4) {
      event = { id: 'may_4th', icon: '✨' };
    } else if (doy === 256) {
      event = { id: 'programmers_day', icon: '💻' };
    } else if (m === 10 && day === 31) {
      event = { id: 'halloween', icon: '🎃' };
    } else if (m === 12 && day >= 24 && day <= 26) {
      event = { id: 'winter', icon: '❄️' };
    } else if (m === 12 && (day === 27 || day === 28)) {
      event = { id: 'launch_days', icon: '🚀' };
    } else if (m === 12 && day === 31) {
      event = { id: 'nye', icon: '🥂' };
    }

    if (!event) return null;
    return {
      id: event.id,
      icon: event.icon,
      year,
      badgeId: event.id + '_' + year,
    };
  }

  // ---------------------------------------------------------------------------
  // 5. Profile Backup / Transfer-Code Encoder & Decoder
  // ---------------------------------------------------------------------------

  const TRANSFER_PREFIX = 'ZTN1-';

  function encodeTransferCode(payloadObj) {
    const json = JSON.stringify(payloadObj);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return TRANSFER_PREFIX + global.btoa(binary);
  }

  function decodeTransferCode(rawCode) {
    const trimmed = String(rawCode || '').trim();
    if (!trimmed.startsWith(TRANSFER_PREFIX)) {
      throw new Error('Invalid prefix');
    }
    const b64 = trimmed.slice(TRANSFER_PREFIX.length);
    const binary = global.atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (!parsed || parsed.v !== 1 || !parsed.user || !parsed.user.userId) {
      throw new Error('Invalid backup structure');
    }
    return parsed;
  }

  function downloadJsonFile(filename, dataObj) {
    try {
      const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return true;
    } catch (_err) {
      return false;
    }
  }

  const Extras = {
    ensureAudioContext,
    playTone,
    playClickTick,
    playRarityChord,
    playLuckySpark,
    playCountdownBeep,
    playStarSpawnChime,
    burstParticles,
    buildShareText,
    copyToClipboard,
    downloadTrophyPng,
    getActiveSeasonalEvent,
    encodeTransferCode,
    decodeTransferCode,
    downloadJsonFile,
  };

  global.ZeroToN = global.ZeroToN || {};
  global.ZeroToN.Extras = Extras;
})(typeof window !== 'undefined' ? window : globalThis);
