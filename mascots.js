/**
 * ZeroToN — Datenschrauber Cameo Mascots Module (Nova & Piko)
 *
 * Self-contained, 100% removable module:
 * - Renders rare, animated appearances of Nova (nova.png) and Piko (piko.png)
 *   flying across the safe viewport zone (14vh..78vh) on Desktop & Tablet (> 680px).
 * - Uses CSS variables (--mx0/--my0 -> --mx1/--my1) for varied horizontal & diagonal paths.
 * - Strictly disabled on smartphones, hidden tabs, or while modal dialogs are open.
 * - Random interval: 35–65 minutes (~1x/hour), alternating Nova & Piko (never both at once).
 * - Safe test mode (triggerTest) shows full animation, speech bubble & FX with ZERO reward/stats.
 * - Bilingual DE/EN via ZeroToN.I18n; reuses ZeroToN.Extras canvas particles & Web Audio synth.
 */
(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    ENABLED: 'zeroton_mascots_enabled_v1',
    STATS: 'zeroton_mascots_stats_v1',
  };

  const MOBILE_MAX_WIDTH = 680;
  const MIN_INTERVAL_MS = 35 * 60 * 1000; // 35 minutes
  const MAX_INTERVAL_MS = 65 * 60 * 1000; // 65 minutes
  const DEFER_MIN_MS = 45 * 1000; // Retry after 45–90s if blocked by hidden tab / open modal
  const DEFER_MAX_MS = 90 * 1000;
  const FLIGHT_MIN_MS = 11000; // 11–14 seconds crossing duration
  const FLIGHT_MAX_MS = 14000;
  const BOOST_MINUTES = 15;
  const BOOST_MS = BOOST_MINUTES * 60 * 1000;

  const state = {
    initialized: false,
    enabled: true,
    stats: { nova: 0, piko: 0 },
    lastSpawned: null,
    lastQuoteIdx: { nova: -1, piko: -1 },
    spawnTimerId: null,
    activeActor: null, // { el, who, isTest, cleanupTimerId }
    stageEl: null,
    hooks: {
      isSoundEnabled: () => true,
      isFxEnabled: () => true,
      isModalOpen: () => false,
      onRealCatch: null,
      onTestCatch: null,
    },
  };

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function randomFloat(min, max) {
    return Math.random() * (max - min) + min;
  }

  function getI18n() {
    return global.ZeroToN && global.ZeroToN.I18n ? global.ZeroToN.I18n : null;
  }

  function getExtras() {
    return global.ZeroToN && global.ZeroToN.Extras ? global.ZeroToN.Extras : null;
  }

  function t(path, fallback) {
    const I18n = getI18n();
    if (I18n && typeof I18n.t === 'function') {
      const val = I18n.t(path);
      if (val && val !== path) return val;
    }
    return fallback;
  }

  function loadEnabled() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ENABLED);
      if (raw === null) return true;
      return raw === '1' || raw === 'true';
    } catch (_err) {
      return true;
    }
  }

  function saveEnabled(val) {
    state.enabled = Boolean(val);
    try {
      localStorage.setItem(STORAGE_KEYS.ENABLED, state.enabled ? '1' : '0');
    } catch (_err) {
      // ignore storage errors
    }
    return state.enabled;
  }

  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.STATS);
      if (!raw) return { nova: 0, piko: 0 };
      const parsed = JSON.parse(raw);
      return {
        nova: Math.max(0, Math.floor(Number(parsed && parsed.nova) || 0)),
        piko: Math.max(0, Math.floor(Number(parsed && parsed.piko) || 0)),
      };
    } catch (_err) {
      return { nova: 0, piko: 0 };
    }
  }

  function saveStats(nextStats) {
    state.stats = {
      nova: Math.max(0, Math.floor(Number(nextStats && nextStats.nova) || 0)),
      piko: Math.max(0, Math.floor(Number(nextStats && nextStats.piko) || 0)),
    };
    try {
      localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(state.stats));
    } catch (_err) {
      // ignore storage errors
    }
    return { ...state.stats };
  }

  function isDesktopOrTablet() {
    const width = global.innerWidth || document.documentElement.clientWidth || 0;
    if (width <= MOBILE_MAX_WIDTH) return false;
    if (document.documentElement.dataset.device === 'mobile') return false;
    return true;
  }

  function ensureStage() {
    if (state.stageEl && document.body.contains(state.stageEl)) {
      return state.stageEl;
    }
    let stage = document.getElementById('mascot-stage');
    if (!stage) {
      stage = document.createElement('div');
      stage.id = 'mascot-stage';
      stage.className = 'mascot-stage';
      stage.setAttribute('aria-live', 'off');
      document.body.appendChild(stage);
    }
    state.stageEl = stage;
    return stage;
  }

  function clearActiveActor() {
    if (!state.activeActor) return;
    if (state.activeActor.cleanupTimerId) {
      clearTimeout(state.activeActor.cleanupTimerId);
    }
    if (state.activeActor.el && state.activeActor.el.parentNode) {
      state.activeActor.el.parentNode.removeChild(state.activeActor.el);
    }
    state.activeActor = null;
  }

  function pickQuote(who) {
    const quotes = t('mascots.quotes.' + who, null);
    if (!Array.isArray(quotes) || quotes.length === 0) {
      return who === 'nova' ? 'Stay sharp in the data stream!' : 'Beep-boop! +1!';
    }
    let idx = randomInt(0, quotes.length - 1);
    if (quotes.length > 1 && idx === state.lastQuoteIdx[who]) {
      idx = (idx + 1) % quotes.length;
    }
    state.lastQuoteIdx[who] = idx;
    return quotes[idx];
  }

  function playMascotSynth(who) {
    if (!state.hooks.isSoundEnabled()) return;
    const Extras = getExtras();
    if (!Extras || typeof Extras.playTone !== 'function') return;

    if (who === 'nova') {
      // Airy futuristic cyan-violet shimmer triad
      Extras.playTone(659.25, 0.14, 0.09, 0, 'sine', 783.99);
      Extras.playTone(880.0, 0.16, 0.09, 0.065, 'triangle');
      Extras.playTone(1318.5, 0.24, 0.1, 0.13, 'sine');
    } else {
      // Playful friendly robot bleep-bloop motif
      Extras.playTone(523.25, 0.08, 0.09, 0, 'triangle', 659.25);
      Extras.playTone(783.99, 0.09, 0.09, 0.075, 'triangle', 987.77);
      Extras.playTone(659.25, 0.08, 0.08, 0.15, 'sine');
      Extras.playTone(1046.5, 0.2, 0.1, 0.21, 'triangle');
    }
  }

  function spawnParticlesAt(who, x, y) {
    if (!state.hooks.isFxEnabled()) return;
    const Extras = getExtras();
    if (!Extras || typeof Extras.burstParticles !== 'function') return;
    const virtualOrigin = {
      getBoundingClientRect() {
        return { left: x, top: y, width: 0, height: 0 };
      },
    };
    Extras.burstParticles(who === 'nova' ? 'legendary' : 'gold', false, true, virtualOrigin);
  }

  function showSpeechBubble(who, x, y, isTest, unlockedCrewBadge) {
    const stage = ensureStage();
    const quote = pickQuote(who);
    const nameLabel = who === 'nova' ? '✨ NOVA' : '🤖 PIKO';

    const bubble = document.createElement('div');
    bubble.className = 'mascot-bubble mascot-bubble-' + who + (isTest ? ' is-test' : '');
    bubble.setAttribute('role', 'status');

    const head = document.createElement('div');
    head.className = 'mascot-bubble-head';
    head.textContent = nameLabel;
    bubble.appendChild(head);

    const text = document.createElement('p');
    text.className = 'mascot-bubble-quote';
    text.textContent = '„' + quote + '“';
    const I18n = getI18n();
    if (I18n && typeof I18n.getLanguage === 'function' && I18n.getLanguage() === 'en') {
      text.textContent = '“' + quote + '”';
    }
    bubble.appendChild(text);

    const badge = document.createElement('span');
    badge.className = 'mascot-bubble-reward';
    if (isTest) {
      badge.textContent = t('mascots.bubbleTestTag', '🧪 Test-Vorschau · Keine Belohnung');
    } else if (unlockedCrewBadge) {
      badge.textContent = t(
        'mascots.bubbleRewardCrew',
        '⚡ +15 Min. Zeit-Sterne & 🏅 Crew-Abzeichen!'
      );
    } else {
      badge.textContent = t('mascots.bubbleRewardTag', '⚡ +15 Min. Zeit-Sterne & Rhodium!');
    }
    bubble.appendChild(badge);

    // Clamp cleanly inside visible viewport
    const vw = global.innerWidth || 1200;
    const vh = global.innerHeight || 800;
    const safeX = Math.max(150, Math.min(vw - 150, x));
    const safeY = Math.max(110, Math.min(vh - 95, y - 22));
    bubble.style.left = safeX + 'px';
    bubble.style.top = safeY + 'px';

    stage.appendChild(bubble);

    setTimeout(() => {
      bubble.classList.add('is-fading');
      setTimeout(() => {
        if (bubble.parentNode) bubble.parentNode.removeChild(bubble);
      }, 360);
    }, 3600);
  }

  /**
   * Builds a randomized safe-zone trajectory (14vh..78vh) across the viewport:
   * - Horizontal left -> right
   * - Horizontal right -> left
   * - Diagonal upward (either direction)
   * - Diagonal downward (either direction)
   */
  function pickTrajectory() {
    const mode = randomInt(0, 3); // 0: L->R, 1: R->L, 2: Diag up, 3: Diag down
    const leftToRight = mode === 0 ? true : mode === 1 ? false : Math.random() < 0.5;

    let y0;
    let y1;
    if (mode === 0 || mode === 1) {
      const base = randomFloat(18, 72);
      const drift = randomFloat(-10, 10);
      y0 = Math.max(14, Math.min(78, base));
      y1 = Math.max(14, Math.min(78, base + drift));
    } else if (mode === 2) {
      // Diagonal upward
      y0 = randomFloat(58, 78);
      y1 = randomFloat(14, 34);
    } else {
      // Diagonal downward
      y0 = randomFloat(14, 34);
      y1 = randomFloat(58, 78);
    }

    return {
      x0: leftToRight ? '-120px' : 'calc(100vw + 120px)',
      x1: leftToRight ? 'calc(100vw + 120px)' : '-120px',
      y0: y0.toFixed(1) + 'vh',
      y1: y1.toFixed(1) + 'vh',
      durationMs: randomInt(FLIGHT_MIN_MS, FLIGHT_MAX_MS),
      facingLeft: !leftToRight,
    };
  }

  function spawnMascot(who, isTest) {
    if (!isDesktopOrTablet()) return false;
    if (!isTest && (!state.enabled || document.hidden || state.hooks.isModalOpen())) {
      return false;
    }

    // Guarantee never two mascots on screen at once
    clearActiveActor();

    const normalizedWho = who === 'piko' ? 'piko' : 'nova';
    if (!isTest) {
      state.lastSpawned = normalizedWho;
    }

    const stage = ensureStage();
    const traj = pickTrajectory();

    const actor = document.createElement('button');
    actor.type = 'button';
    actor.className =
      'mascot-actor mascot-' +
      normalizedWho +
      (traj.facingLeft ? ' is-going-left' : ' is-going-right') +
      (isTest ? ' is-test-mode' : '');
    actor.style.setProperty('--mx0', traj.x0);
    actor.style.setProperty('--my0', traj.y0);
    actor.style.setProperty('--mx1', traj.x1);
    actor.style.setProperty('--my1', traj.y1);
    actor.style.setProperty('--mascot-duration', traj.durationMs + 'ms');

    const ariaLabel = t(
      'mascots.actorAria.' + normalizedWho,
      normalizedWho === 'nova' ? 'Nova fangen' : 'Piko fangen'
    );
    actor.setAttribute('aria-label', ariaLabel);
    actor.title = ariaLabel;

    const body = document.createElement('span');
    body.className = 'mascot-body';

    const img = document.createElement('img');
    img.src = normalizedWho === 'nova' ? 'nova.png' : 'piko.png';
    img.alt = normalizedWho === 'nova' ? 'Nova' : 'Piko';
    img.className = 'mascot-img';
    img.setAttribute('draggable', 'false');
    body.appendChild(img);

    if (normalizedWho === 'nova') {
      const hoverRing = document.createElement('span');
      hoverRing.className = 'mascot-hover-ring';
      hoverRing.setAttribute('aria-hidden', 'true');
      body.appendChild(hoverRing);
    } else {
      const jets = document.createElement('span');
      jets.className = 'mascot-thrusters';
      jets.setAttribute('aria-hidden', 'true');
      const jetL = document.createElement('span');
      jetL.className = 'mascot-thruster mascot-thruster-left';
      const jetR = document.createElement('span');
      jetR.className = 'mascot-thruster mascot-thruster-right';
      jets.appendChild(jetL);
      jets.appendChild(jetR);
      body.appendChild(jets);
    }

    actor.appendChild(body);

    let caught = false;
    actor.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (caught) return;
      caught = true;

      const rect = actor.getBoundingClientRect();
      const clickX = ev.clientX || rect.left + rect.width / 2;
      const clickY = ev.clientY || rect.top + rect.height / 2;

      actor.classList.add('is-caught');
      playMascotSynth(normalizedWho);
      spawnParticlesAt(normalizedWho, clickX, clickY);

      let unlockedCrewBadge = false;
      if (!isTest) {
        const hadCrewBefore = state.stats.nova >= 1 && state.stats.piko >= 1;
        state.stats[normalizedWho] = (state.stats[normalizedWho] || 0) + 1;
        saveStats(state.stats);
        const hasCrewNow = state.stats.nova >= 1 && state.stats.piko >= 1;
        unlockedCrewBadge = !hadCrewBefore && hasCrewNow;

        if (typeof state.hooks.onRealCatch === 'function') {
          state.hooks.onRealCatch({
            who: normalizedWho,
            boostMs: BOOST_MS,
            boostMinutes: BOOST_MINUTES,
            stats: { ...state.stats },
            unlockedCrewBadge,
          });
        }
      } else if (typeof state.hooks.onTestCatch === 'function') {
        state.hooks.onTestCatch({ who: normalizedWho });
      }

      showSpeechBubble(normalizedWho, clickX, clickY, isTest, unlockedCrewBadge);

      setTimeout(() => {
        if (state.activeActor && state.activeActor.el === actor) {
          clearActiveActor();
        } else if (actor.parentNode) {
          actor.parentNode.removeChild(actor);
        }
      }, 240);
    });

    stage.appendChild(actor);

    const cleanupTimerId = setTimeout(() => {
      if (state.activeActor && state.activeActor.el === actor) {
        clearActiveActor();
      }
    }, traj.durationMs + 400);

    state.activeActor = {
      el: actor,
      who: normalizedWho,
      isTest: Boolean(isTest),
      cleanupTimerId,
    };

    return true;
  }

  function scheduleNextSpawn(delayMs) {
    if (state.spawnTimerId) {
      clearTimeout(state.spawnTimerId);
      state.spawnTimerId = null;
    }
    if (!state.enabled) return;

    const waitMs =
      typeof delayMs === 'number' ? delayMs : randomInt(MIN_INTERVAL_MS, MAX_INTERVAL_MS);

    state.spawnTimerId = setTimeout(() => {
      state.spawnTimerId = null;
      if (!state.enabled) return;

      if (!isDesktopOrTablet() || document.hidden || state.hooks.isModalOpen() || state.activeActor) {
        scheduleNextSpawn(randomInt(DEFER_MIN_MS, DEFER_MAX_MS));
        return;
      }

      // Alternate cleanly between Nova and Piko (random on first appearance)
      const nextWho =
        state.lastSpawned === 'nova'
          ? 'piko'
          : state.lastSpawned === 'piko'
            ? 'nova'
            : Math.random() < 0.5
              ? 'nova'
              : 'piko';

      spawnMascot(nextWho, false);
      scheduleNextSpawn();
    }, waitMs);
  }

  function triggerTest(who) {
    if (!isDesktopOrTablet()) return false;
    return spawnMascot(who === 'piko' ? 'piko' : 'nova', true);
  }

  function setEnabled(nextEnabled) {
    const val = saveEnabled(nextEnabled);
    if (!val) {
      clearActiveActor();
      if (state.spawnTimerId) {
        clearTimeout(state.spawnTimerId);
        state.spawnTimerId = null;
      }
    } else if (state.initialized && !state.spawnTimerId) {
      scheduleNextSpawn();
    }
    return val;
  }

  function isEnabled() {
    return state.enabled;
  }

  function getStats() {
    return { ...state.stats };
  }

  function setStats(nextStats) {
    return saveStats(nextStats);
  }

  function hasCrewBadge() {
    return state.stats.nova >= 1 && state.stats.piko >= 1;
  }

  function init(hooks) {
    state.enabled = loadEnabled();
    state.stats = loadStats();
    if (hooks && typeof hooks === 'object') {
      state.hooks = { ...state.hooks, ...hooks };
    }
    state.initialized = true;

    global.addEventListener('resize', () => {
      if (!isDesktopOrTablet() && state.activeActor) {
        clearActiveActor();
      }
    });

    if (state.enabled) {
      scheduleNextSpawn();
    }
  }

  global.ZeroToN = global.ZeroToN || {};
  global.ZeroToN.Mascots = {
    BOOST_MINUTES,
    BOOST_MS,
    init,
    isEnabled,
    setEnabled,
    getStats,
    setStats,
    hasCrewBadge,
    isDesktopOrTablet,
    triggerTest,
    clearActiveActor,
  };
})(window);
