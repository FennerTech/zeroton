/**
 * ZeroToN — Application Controller (Firebase Realtime Database Edition)
 * Handles live /state/c streaming, 20s list caching, automatic standby mode,
 * instant DE/EN switching, cooldown animations, celebration overlays, and tabs.
 */

import { Storage } from './storage.js?v=22';

const global = window;
const { I18n, Rules, Extras } = global.ZeroToN;

const RING_CIRCUMFERENCE = 2 * Math.PI * 15; // r=15 -> ~94.2478
const STAR_RING_CIRCUMFERENCE = 2 * Math.PI * 21; // r=21 -> ~131.9469
const IDLE_STANDBY_MS = 3 * 60 * 1000; // 3 minutes inactivity -> goOffline(db)
const STAR_SVG_PATH =
  'M12 2.2l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.1l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.2z';
const VISITOR_COUNTER_SRC =
  'https://www.besucherzaehler-kostenlos.de/js/counter.js.php?count=1&id=fennertech.github.io&start=0&design=6&token=69404b7a8e27577868db76242c40616d0d55bea371ca4db2cb18e8881a21db19';
const VISITOR_COUNTER_SCRIPT_ID = 'zeroton-visitor-counter-script';

const appState = {
  localUser: null,
  activeTab: 'leaderboard',
  hofRarityFilter: 'all',
  leaderboardMode: 'all',
  counterState: { count: 0, totalHoFCount: 0, totalHoFHasMore: false, liveKpm: 0 },
  hofEntries: [],
  hofTotalLoaded: 0,
  hofHasMore: false,
  hofLoadingMore: false,
  leaderboardData: {
    topPlayers: [],
    totalPlayers: 0,
    currentUserStats: null,
    nextRival: null,
    currentUserOutsideTop: null,
  },
  highlights: {
    comboRecord: null,
    weeklyBestHit: null,
    weeklyChampionUserId: null,
  },
  playerProgress: null,
  pendingActiveTimeMs: 0,
  lastActivePersistAt: Date.now(),
  cooldown: {
    endTime: 0,
    totalMs: 0,
    isCelebration: false,
    rafId: null,
  },
  activityCycle: null,
  runtimeLastTickAt: Date.now(),
  lastCyclePersistAt: 0,
  activityIntervalId: null,
  idleTimerId: null,
  lastForegroundRefreshAt: 0,
  counterUnsubscribe: null,
  soundEnabled: true,
  fxEnabled: true,
  lastCountdownBeepKey: null,
  currentTheme: 'cyan',
  activeCelebration: null,
  activeRuleInfo: null,
  helpModalOpen: false,
  changelogModalOpen: false,
  changelogHistoryExpanded: false,
  activeInfoToast: null,
  infoToastTimer: null,
  nameSavedBadgeTimer: null,
  clickBusy: false,
  starCatchBusy: false,
};

  // Cached DOM references
  const dom = {};

  function cacheDom() {
    dom.nameControl = document.getElementById('name-control');
    dom.playerNameInput = document.getElementById('player-name-input');
    dom.nameSavedIndicator = document.getElementById('name-saved-indicator');
    dom.nameHintPopover = document.getElementById('name-hint-popover');
    dom.nameHintEdit = document.getElementById('name-hint-edit');
    dom.nameHintClose = document.getElementById('name-hint-close');
    dom.themeControlWrap = document.getElementById('theme-control-wrap');
    dom.themeMobileToggle = document.getElementById('theme-mobile-toggle');
    dom.themeMobileDot = document.getElementById('theme-mobile-dot');
    dom.themePicker = document.getElementById('theme-picker');
    dom.themeSwatches = Array.from(document.querySelectorAll('.theme-swatch'));
    dom.langSwitch = document.getElementById('lang-switch');
    dom.langButtons = Array.from(document.querySelectorAll('.lang-btn'));

    dom.chronosBezel = document.getElementById('chronos-bezel');
    dom.globalCounter = document.getElementById('global-counter');
    dom.counterWords = document.getElementById('counter-words');
    dom.activityClock = document.getElementById('activity-clock');
    dom.streakPill = document.getElementById('streak-pill');
    dom.streakPillValue = document.getElementById('streak-pill-value');
    dom.daysPill = document.getElementById('days-pill');
    dom.daysPillValue = document.getElementById('days-pill-value');
    dom.tempoPill = document.getElementById('tempo-pill');
    dom.tempoPillValue = document.getElementById('tempo-pill-value');
    dom.eventPill = document.getElementById('event-pill');
    dom.eventPillIcon = document.getElementById('event-pill-icon');
    dom.eventPillName = document.getElementById('event-pill-name');
    dom.radarBanner = document.getElementById('radar-banner');
    dom.radarText = document.getElementById('radar-text');
    dom.chronosStarDock = document.getElementById('chronos-star-dock');
    dom.chronosStarBtn = document.getElementById('chronos-star-btn');
    dom.starRingProgress = document.getElementById('star-ring-progress');
    dom.chronosStarName = document.getElementById('chronos-star-name');
    dom.chronosStarCountdown = document.getElementById('chronos-star-countdown');
    dom.fxToggleBtn = document.getElementById('fx-toggle-btn');
    dom.fxToggleIcon = document.getElementById('fx-toggle-icon');
    dom.fxToggleText = document.getElementById('fx-toggle-text');
    dom.mascotToggleBtn = document.getElementById('mascot-toggle-btn');
    dom.mascotToggleIcon = document.getElementById('mascot-toggle-icon');
    dom.mascotToggleText = document.getElementById('mascot-toggle-text');
    dom.soundToggleBtn = document.getElementById('sound-toggle-btn');
    dom.soundToggleIcon = document.getElementById('sound-toggle-icon');
    dom.soundToggleText = document.getElementById('sound-toggle-text');
    dom.starScheduleGrid = document.getElementById('star-schedule-grid');
    dom.starSlots = Object.create(null);

    dom.statUserClicks = document.getElementById('stat-user-clicks');
    dom.statUserHits = document.getElementById('stat-user-hits');
    dom.statTotalHof = document.getElementById('stat-total-hof');
    dom.standbyBanner = document.getElementById('standby-banner');

    dom.clickBtn = document.getElementById('click-btn');
    dom.clickBtnLabel = document.getElementById('click-btn-label');
    dom.clickBtnSub = document.getElementById('click-btn-sub');
    dom.btnRingProgress = document.getElementById('btn-ring-progress');
    dom.btnProgressBar = document.getElementById('btn-progress-bar');

    dom.tabButtons = Array.from(document.querySelectorAll('.tab-btn'));
    dom.tabPanels = {
      hof: document.getElementById('panel-hof'),
      leaderboard: document.getElementById('panel-leaderboard'),
      rules: document.getElementById('panel-rules'),
      progress: document.getElementById('panel-progress'),
    };
    dom.tabCountHof = document.getElementById('tab-count-hof');
    dom.tabCountPlayers = document.getElementById('tab-count-players');
    dom.tabCountCodex = document.getElementById('tab-count-codex');
    dom.tabCountQuests = document.getElementById('tab-count-quests');

    dom.hofHighlights = document.getElementById('hof-highlights');
    dom.hofFilterButtons = Array.from(document.querySelectorAll('#hof-filters .filter-pill'));
    dom.hofList = document.getElementById('hof-list');
    dom.hofLoadMoreWrap = document.getElementById('hof-load-more-wrap');
    dom.hofLoadMoreBtn = document.getElementById('hof-load-more-btn');
    dom.lbModeSwitch = document.getElementById('lb-mode-switch');
    dom.lbModeButtons = Array.from(document.querySelectorAll('#lb-mode-switch [data-lb-mode]'));
    dom.lbWeekBadge = document.getElementById('lb-week-badge');
    dom.lbQualCard = document.getElementById('lb-qual-card');
    dom.rivalTracker = document.getElementById('rival-tracker');
    dom.leaderboardContainer = document.getElementById('leaderboard-container');
    dom.codexCounter = document.getElementById('codex-counter');
    dom.codexFill = document.getElementById('codex-fill');
    dom.rulesGrid = document.getElementById('rules-grid');

    dom.seasonalEventBlock = document.getElementById('seasonal-event-block');
    dom.seasonalEventCard = document.getElementById('seasonal-event-card');
    dom.questsCompletedTotal = document.getElementById('quests-completed-total');
    dom.dailyQuestsGrid = document.getElementById('daily-quests-grid');
    dom.luckyHitsTotal = document.getElementById('lucky-hits-total');
    dom.luckyNumberBox = document.getElementById('lucky-number-box');
    dom.personalStatsGrid = document.getElementById('personal-stats-grid');
    dom.worldErasList = document.getElementById('world-eras-list');
    dom.backupCopyBtn = document.getElementById('backup-copy-btn');
    dom.backupDownloadBtn = document.getElementById('backup-download-btn');
    dom.backupImportInput = document.getElementById('backup-import-input');
    dom.backupImportBtn = document.getElementById('backup-import-btn');

    dom.celebrationToast = document.getElementById('celebration-toast');
    dom.celebrationRarityBadge = document.getElementById('celebration-rarity-badge');
    dom.celebrationComboBadge = document.getElementById('celebration-combo-badge');
    dom.celebrationClose = document.getElementById('celebration-close');
    dom.celebrationNumber = document.getElementById('celebration-number');
    dom.celebrationRules = document.getElementById('celebration-rules');
    dom.celebrationNote = document.getElementById('celebration-note');
    dom.celebrationShareText = document.getElementById('celebration-share-text');
    dom.celebrationSharePng = document.getElementById('celebration-share-png');
    dom.celebrationEngraveBtn = document.getElementById('celebration-engrave-btn');
    dom.celebrationCountdownText = document.getElementById('celebration-countdown-text');
    dom.celebrationBarFill = document.getElementById('celebration-bar-fill');

    dom.infoToast = document.getElementById('info-toast');
    dom.infoToastTitle = document.getElementById('info-toast-title');
    dom.infoToastBody = document.getElementById('info-toast-body');
    dom.infoToastClose = document.getElementById('info-toast-close');

    dom.helpOpenBtn = document.getElementById('help-open-btn');
    dom.helpModal = document.getElementById('help-modal');
    dom.helpModalBody = document.getElementById('help-modal-body');
    dom.helpModalClose = document.getElementById('help-modal-close');
    dom.helpModalDone = document.getElementById('help-modal-done');

    dom.versionOpenBtn = document.getElementById('version-open-btn');
    dom.changelogModal = document.getElementById('changelog-modal');
    dom.changelogVersionBadge = document.getElementById('changelog-version-badge');
    dom.changelogHeadline = document.getElementById('changelog-headline');
    dom.changelogDate = document.getElementById('changelog-date');
    dom.changelogList = document.getElementById('changelog-list');
    dom.changelogModalClose = document.getElementById('changelog-modal-close');
    dom.changelogModalDone = document.getElementById('changelog-modal-done');

    dom.consentBanner = document.getElementById('consent-banner');
    dom.consentAcceptBtn = document.getElementById('consent-accept-btn');
    dom.consentEssentialBtn = document.getElementById('consent-essential-btn');
    dom.privacySettingsBtn = document.getElementById('privacy-settings-btn');
    dom.visitorCounterBar = document.getElementById('visitor-counter-bar');
    dom.vcLiveFields = document.getElementById('vc-live-fields');
    dom.vcLocalNote = document.getElementById('vc-local-note');
    dom.promoBannerImg = document.getElementById('promo-banner-img');
    dom.sisterThumbImg = document.getElementById('sister-thumb-img');

    dom.ruleInfoModal = document.getElementById('rule-info-modal');
    dom.ruleModalId = document.getElementById('rule-modal-id');
    dom.ruleModalRarity = document.getElementById('rule-modal-rarity');
    dom.ruleModalTitle = document.getElementById('rule-modal-title');
    dom.ruleModalHitContext = document.getElementById('rule-modal-hit-context');
    dom.ruleModalHitNumber = document.getElementById('rule-modal-hit-number');
    dom.ruleModalExplain = document.getElementById('rule-modal-explain');
    dom.ruleModalExamples = document.getElementById('rule-modal-examples');
    dom.ruleModalClose = document.getElementById('rule-modal-close');
  }

  function getActiveActor() {
    return appState.localUser;
  }

  // ---------------------------------------------------------------------------
  // Translation & Full UI Refresh
  // ---------------------------------------------------------------------------

  function updateDocumentTitle(now) {
    const ts = now || Date.now();
    const cycle = appState.activityCycle;
    const hasLiveStar = Boolean(cycle && cycle.activeStar && ts < cycle.activeStar.expiresAt);
    const isForegroundActive =
      document.visibilityState === 'visible' && !Storage.isStandby();

    if (!isForegroundActive) {
      document.title = hasLiveStar ? '★ ZeroToN' : 'ZeroToN';
      return;
    }

    const countVal = appState.counterState ? appState.counterState.count : 0;
    const formatted = I18n.formatNumber(countVal);
    document.title = (hasLiveStar ? '★ ' : '') + formatted + ' · ZeroToN';
  }

  function applyStaticTranslations() {
    updateDocumentTitle();

    const elements = document.querySelectorAll('[data-i18n]');
    for (let i = 0; i < elements.length; i++) {
      const el = elements[i];
      const key = el.getAttribute('data-i18n');
      el.textContent = I18n.t(key);
    }

    dom.playerNameInput.placeholder = I18n.t('header.namePlaceholder');
    dom.playerNameInput.title = I18n.t('header.nameTooltip');
    if (dom.nameSavedIndicator) {
      dom.nameSavedIndicator.textContent = I18n.t('header.nameSaved');
    }
    dom.langSwitch.setAttribute('aria-label', I18n.t('header.langSwitchAria'));
    const helpLangSwitch = document.querySelector('.help-lang-switch');
    if (helpLangSwitch) {
      helpLangSwitch.setAttribute('aria-label', I18n.t('header.langSwitchAria'));
    }
    if (dom.visitorCounterBar) {
      dom.visitorCounterBar.setAttribute('aria-label', I18n.t('footer.vcLabel'));
    }
    dom.themePicker.setAttribute('aria-label', I18n.t('header.themeSwitchAria'));
    if (dom.themeMobileToggle) {
      dom.themeMobileToggle.title = I18n.t('header.themeSwitchAria');
    }
    if (dom.lbModeSwitch) {
      dom.lbModeSwitch.setAttribute('aria-label', I18n.t('leaderboard.modeAria'));
    }
    if (dom.helpOpenBtn) {
      dom.helpOpenBtn.title = I18n.t('header.helpBtnTitle');
    }
    dom.celebrationClose.setAttribute('aria-label', I18n.t('celebration.close'));
    if (dom.infoToastClose) {
      dom.infoToastClose.setAttribute('aria-label', I18n.t('celebration.close'));
    }
    if (dom.helpModalClose) {
      dom.helpModalClose.setAttribute('aria-label', I18n.t('helpModal.closeAria'));
    }
    if (dom.versionOpenBtn) {
      dom.versionOpenBtn.textContent = I18n.t('changelog.version');
      dom.versionOpenBtn.title = I18n.t('changelog.versionBtnTitle');
    }
    if (dom.changelogModalClose) {
      dom.changelogModalClose.setAttribute('aria-label', I18n.t('changelog.close'));
    }
    dom.ruleModalClose.setAttribute('aria-label', I18n.t('ruleInfo.close'));
    dom.soundToggleBtn.title = I18n.t('stars.soundToggleTitle');
    dom.fxToggleBtn.title = I18n.t('stars.fxToggleTitle');
    if (dom.mascotToggleBtn) {
      dom.mascotToggleBtn.title = I18n.t('stars.mascotsToggleTitle');
    }
    if (dom.backupImportInput) {
      dom.backupImportInput.placeholder = I18n.t('progressView.backupImportPlaceholder');
    }
    if (dom.promoBannerImg) {
      dom.promoBannerImg.alt = I18n.t('promo.imgAlt');
    }
    if (dom.sisterThumbImg) {
      dom.sisterThumbImg.alt = I18n.t('sister.imgAlt');
    }

    // Update theme swatch localized labels (including unlock requirement for locked prestige themes)
    syncThemeSwatchTooltips();

    updateSoundToggleUI();
    updateFxToggleUI();
    updateMascotToggleUI();

    // Update active state on language buttons
    const lang = I18n.getLanguage();
    dom.langButtons.forEach((btn) => {
      const isCurrent = btn.dataset.lang === lang;
      btn.classList.toggle('active', isCurrent);
      btn.setAttribute('aria-pressed', String(isCurrent));
    });
  }

  function renderWordsWithSoftBreaks(container, wordsText) {
    container.textContent = '';
    if (!wordsText) return;
    // Allow clean natural breaks after "tausend" / "hundert" on narrow screens without adding visible chars
    const parts = wordsText.split(/(tausend|hundert)/g);
    for (let i = 0; i < parts.length; i++) {
      const segment = parts[i];
      if (!segment) continue;
      container.appendChild(document.createTextNode(segment));
      if ((segment === 'tausend' || segment === 'hundert') && i < parts.length - 1) {
        container.appendChild(document.createElement('wbr'));
      }
    }
  }

  function renderCounterAndStats() {
    const state = appState.counterState;
    if (!state) return;

    dom.globalCounter.textContent = I18n.formatNumber(state.count);
    renderWordsWithSoftBreaks(dom.counterWords, I18n.numberToWords(state.count));
    updateDocumentTitle();
    const hofCountText =
      I18n.formatNumber(state.totalHoFCount) + (state.totalHoFHasMore ? '+' : '');
    dom.statTotalHof.textContent = hofCountText;
    dom.tabCountHof.textContent = hofCountText;
    dom.tabCountPlayers.textContent = I18n.formatNumber(appState.leaderboardData.totalPlayers);

    // Current local user's stats (instant sync on every click via patched cache + local progress)
    const localStats = appState.leaderboardData.currentUserStats;
    const prog = appState.playerProgress;
    const userClicks = Math.max(
      localStats ? localStats.clicks : 0,
      prog ? prog.clicks : 0
    );
    const userHits = localStats
      ? localStats.hofCount
      : prog
        ? prog.hofCount
        : 0;
    dom.statUserClicks.textContent = I18n.formatNumber(userClicks);
    dom.statUserHits.textContent = I18n.formatNumber(userHits);

    // Next-Special Radar (<= 5 clicks to a non-mystery special number)
    const dist = Rules.getNextSpecialDistance(state.count, 5);
    if (dist !== null) {
      const imminent = dist <= 2;
      dom.radarBanner.classList.toggle('is-imminent', imminent);
      dom.radarText.textContent = I18n.t(imminent ? 'hero.radarImminent' : 'hero.radarSignal');
      dom.radarBanner.classList.remove('hidden');
    } else {
      dom.radarBanner.classList.add('hidden');
    }

    // Daily Streak Pill & Total Active Days Pill
    const streak = appState.playerProgress ? appState.playerProgress.streak.current : 0;
    if (streak > 0) {
      const unit = I18n.t(streak === 1 ? 'hero.streakDaySingular' : 'hero.streakDayPlural');
      dom.streakPillValue.textContent = I18n.formatNumber(streak) + ' ' + unit;
      dom.streakPill.classList.remove('hidden');
    } else {
      dom.streakPill.classList.add('hidden');
    }

    const totalDays = Math.max(
      appState.playerProgress ? appState.playerProgress.totalActiveDays || 0 : 0,
      localStats ? localStats.activeDays || 0 : 0
    );
    if (dom.daysPill && dom.daysPillValue) {
      if (totalDays > 0) {
        const dUnit = I18n.t(totalDays === 1 ? 'hero.streakDaySingular' : 'hero.streakDayPlural');
        dom.daysPillValue.textContent =
          I18n.formatNumber(totalDays) +
          ' ' +
          dUnit +
          ' ' +
          I18n.t('hero.activeDaysTotalSuffix');
        dom.daysPill.classList.remove('hidden');
      } else {
        dom.daysPill.classList.add('hidden');
      }
    }

    // Live Tempo Pill (Clicks Per Minute + Overdrive glow at >= 20/min)
    const kpm = state.liveKpm || 0;
    if (kpm > 0) {
      dom.tempoPillValue.textContent =
        I18n.formatNumber(kpm) +
        I18n.t('hero.tempoUnit') +
        (kpm >= 20 ? ' · ' + I18n.t('hero.overdriveLabel') : '');
      dom.tempoPill.classList.remove('hidden');
    } else {
      dom.tempoPill.classList.add('hidden');
    }
    if (dom.chronosBezel) {
      dom.chronosBezel.classList.toggle('is-overdrive', kpm >= 20);
    }

    // Active Seasonal Event Pill
    const activeEvent = Extras.getActiveSeasonalEvent();
    if (activeEvent) {
      dom.eventPillIcon.textContent = activeEvent.icon;
      dom.eventPillName.textContent = I18n.t('progressView.events.' + activeEvent.id + '.name');
      dom.eventPill.classList.remove('hidden');
    } else {
      dom.eventPill.classList.add('hidden');
    }

    // Tab counters for Codex & Daily Quests
    if (appState.playerProgress) {
      const prog = appState.playerProgress;
      dom.tabCountCodex.textContent = prog.discoveredCount + '/31';
      const doneQuests =
        (prog.daily.done.clicks ? 1 : 0) +
        (prog.daily.done.hits ? 1 : 0) +
        (prog.daily.done.stars ? 1 : 0);
      dom.tabCountQuests.textContent = doneQuests + '/3';
    }
  }

  function createRuleChipElement(ruleId, number) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'rule-chip';
    const ruleName = I18n.t('rules.' + ruleId + '.name');
    chip.setAttribute('aria-label', ruleName + ' ' + I18n.t('ruleInfo.chipAriaSuffix'));
    chip.title = I18n.t('rulesView.moreInfo');

    const labelSpan = document.createElement('span');
    labelSpan.textContent = ruleName;
    chip.appendChild(labelSpan);

    const extra = Rules.getRuleExtraBadge(ruleId, number);
    if (extra) {
      const extraSpan = document.createElement('span');
      extraSpan.className = 'rule-chip-extra';
      extraSpan.textContent = '(' + extra + ')';
      chip.appendChild(extraSpan);
    }

    const infoIcon = document.createElement('span');
    infoIcon.className = 'rule-chip-info';
    infoIcon.setAttribute('aria-hidden', 'true');
    infoIcon.textContent = 'ⓘ';
    chip.appendChild(infoIcon);

    chip.addEventListener('click', () => {
      openRuleInfoModal(ruleId, typeof number === 'number' ? number : null);
    });

    return chip;
  }

  function renderRuleInfoModal() {
    const info = appState.activeRuleInfo;
    if (!info) return;
    const def = Rules.RULE_MAP[info.ruleId];
    if (!def) return;

    dom.ruleModalId.textContent = info.ruleId.toUpperCase();

    const rarityKey =
      typeof info.number === 'number'
        ? def.resolveRarity(info.number, String(info.number))
        : def.displayRarity;
    dom.ruleModalRarity.className = 'rarity-badge rarity-' + rarityKey;
    dom.ruleModalRarity.textContent = I18n.t('rarities.' + rarityKey);

    dom.ruleModalTitle.textContent = I18n.t('rules.' + info.ruleId + '.name');

    if (typeof info.number === 'number') {
      const extra = Rules.getRuleExtraBadge(info.ruleId, info.number);
      dom.ruleModalHitNumber.textContent =
        I18n.formatNumber(info.number) + (extra ? ' (' + extra + ')' : '');
      dom.ruleModalHitContext.classList.remove('hidden');
    } else {
      dom.ruleModalHitContext.classList.add('hidden');
    }

    dom.ruleModalExplain.textContent = I18n.t('rules.' + info.ruleId + '.explain');
    dom.ruleModalExamples.textContent = I18n.t('rules.' + info.ruleId + '.examples');
  }

  function openRuleInfoModal(ruleId, number) {
    appState.activeRuleInfo = {
      ruleId,
      number: typeof number === 'number' ? number : null,
    };
    renderRuleInfoModal();
    dom.ruleInfoModal.classList.remove('hidden');
    dom.ruleModalClose.focus();
  }

  function closeRuleInfoModal() {
    appState.activeRuleInfo = null;
    dom.ruleInfoModal.classList.add('hidden');
  }

  function showNameHint() {
    if (!dom.nameHintPopover || !dom.nameControl) return;
    if (Storage.hasCustomizedName(appState.localUser && appState.localUser.name)) return;
    dom.nameHintPopover.classList.remove('hidden');
    dom.nameControl.classList.add('has-hint');
  }

  function dismissNameHint(persistChoice) {
    if (persistChoice) {
      Storage.markNameHintSeen();
    }
    if (!dom.nameHintPopover.classList.contains('hidden')) {
      dom.nameHintPopover.classList.add('hidden');
      dom.nameControl.classList.remove('has-hint');
    }
  }

  function maybeReaskNameHintOnMilestone() {
    if (!appState.localUser) return;
    if (Storage.hasCustomizedName(appState.localUser.name)) return;
    if (!Storage.hasSeenNameHint()) return; // Still visible or never dismissed yet
    if (Storage.hasReaskedNameHint()) return; // Only politely re-ask once on a big milestone
    Storage.markNameHintReasked();
    showNameHint();
  }

  function renderHallHighlights() {
    const hl = appState.highlights;
    dom.hofHighlights.innerHTML = '';

    if (!hl || (!hl.comboRecord && !hl.weeklyBestHit)) {
      dom.hofHighlights.classList.add('hidden');
      return;
    }

    const fragment = document.createDocumentFragment();

    if (hl.comboRecord) {
      const rec = hl.comboRecord;
      const card = document.createElement('div');
      card.className = 'highlight-card is-combo-rec';

      const kicker = document.createElement('span');
      kicker.className = 'highlight-kicker';
      kicker.textContent = '🏆 ' + I18n.t('hallOfFame.comboRecordLabel');

      const main = document.createElement('div');
      main.className = 'highlight-main';

      const comboSpan = document.createElement('span');
      comboSpan.className = 'combo-badge';
      comboSpan.textContent = 'x' + rec.comboCount;

      const textSpan = document.createElement('span');
      textSpan.textContent =
        I18n.t('hallOfFame.atNumber') + ' ' + I18n.formatNumber(rec.number);

      main.appendChild(comboSpan);
      main.appendChild(textSpan);

      const sub = document.createElement('div');
      sub.className = 'highlight-sub';
      sub.textContent =
        I18n.t('hallOfFame.byPlayer') +
        ' ' +
        rec.userName +
        ' · ' +
        I18n.t('rarities.' + rec.rarity);

      card.appendChild(kicker);
      card.appendChild(main);
      card.appendChild(sub);
      fragment.appendChild(card);
    }

    if (hl.weeklyBestHit) {
      const hit = hl.weeklyBestHit;
      const card = document.createElement('div');
      card.className = 'highlight-card is-weekly';

      const kicker = document.createElement('span');
      kicker.className = 'highlight-kicker';
      kicker.textContent = '⭐ ' + I18n.t('hallOfFame.weeklyHighlightLabel');

      const main = document.createElement('div');
      main.className = 'highlight-main';

      const numSpan = document.createElement('span');
      numSpan.textContent = I18n.formatNumber(hit.number);

      const rarBadge = document.createElement('span');
      rarBadge.className = 'rarity-badge rarity-' + hit.rarity;
      rarBadge.textContent = I18n.t('rarities.' + hit.rarity);

      main.appendChild(numSpan);
      main.appendChild(rarBadge);

      const sub = document.createElement('div');
      sub.className = 'highlight-sub';
      const ruleNames = hit.ruleIds.map((rid) => I18n.t('rules.' + rid + '.name')).join(' · ');
      sub.textContent = I18n.t('hallOfFame.byPlayer') + ' ' + hit.userName + ' — ' + ruleNames;

      card.appendChild(kicker);
      card.appendChild(main);
      card.appendChild(sub);
      fragment.appendChild(card);
    }

    dom.hofHighlights.appendChild(fragment);
    dom.hofHighlights.classList.remove('hidden');
  }

  function renderHallOfFame() {
    renderHallHighlights();

    const list = appState.hofEntries;
    dom.hofList.innerHTML = '';

    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent =
        appState.hofRarityFilter === 'all'
          ? I18n.t('hallOfFame.empty')
          : I18n.t('hallOfFame.emptyFilter');
      dom.hofList.appendChild(empty);
      return;
    }

    const currentSigNum =
      appState.playerProgress && appState.playerProgress.signatureHit
        ? appState.playerProgress.signatureHit.number
        : null;

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < list.length; i++) {
      const entry = list[i];
      const rarity = entry.rarity || Rules.getHighestRarity(entry.ruleIds, entry.number);

      const row = document.createElement('article');
      row.className = 'hof-entry tier-' + rarity;

      // Left: formatted number
      const numEl = document.createElement('div');
      numEl.className = 'hof-number';
      numEl.textContent = I18n.formatNumber(entry.number);

      // Middle: rule chips + player/time meta
      const detailsEl = document.createElement('div');
      detailsEl.className = 'hof-details';

      const tagsEl = document.createElement('div');
      tagsEl.className = 'hof-rule-tags';

      if (entry.isCombo || entry.ruleIds.length >= 2) {
        const combo = document.createElement('span');
        combo.className = 'combo-badge';
        combo.textContent = I18n.t('hallOfFame.comboTag') + ' (x' + entry.ruleIds.length + ')';
        tagsEl.appendChild(combo);
      }

      for (let r = 0; r < entry.ruleIds.length; r++) {
        tagsEl.appendChild(createRuleChipElement(entry.ruleIds[r], entry.number));
      }

      const metaEl = document.createElement('div');
      metaEl.className = 'hof-meta';

      const playerSpan = document.createElement('span');
      playerSpan.className = 'hof-player';
      playerSpan.textContent = entry.userName;

      const timeSpan = document.createElement('span');
      timeSpan.className = 'hof-time';
      timeSpan.textContent = I18n.formatTime(entry.timestamp);

      metaEl.appendChild(document.createTextNode(I18n.t('hallOfFame.byPlayer') + ' '));
      metaEl.appendChild(playerSpan);
      metaEl.appendChild(document.createTextNode(' · '));
      metaEl.appendChild(timeSpan);

      // Optional Milestone Engraving display
      if (entry.engraving) {
        const engEl = document.createElement('div');
        engEl.className = 'hof-engraving';
        engEl.textContent = '„' + entry.engraving + '“';
        detailsEl.appendChild(tagsEl);
        detailsEl.appendChild(engEl);
        detailsEl.appendChild(metaEl);
      } else {
        detailsEl.appendChild(tagsEl);
        detailsEl.appendChild(metaEl);
      }

      // Action row: Share text, Download PNG, Pin Signature (own), Engrave (own Gold/Legendary)
      const actionsRow = document.createElement('div');
      actionsRow.className = 'hof-actions-row';

      const shareBtn = document.createElement('button');
      shareBtn.type = 'button';
      shareBtn.className = 'pin-sig-btn';
      shareBtn.textContent = '📋 ' + I18n.t('hallOfFame.shareTextBtn');
      shareBtn.addEventListener('click', async () => {
        const text = Extras.buildShareText(entry, I18n, Rules);
        await Extras.copyToClipboard(text);
        showInfoToast('hallOfFame.shareCopiedTitle', 'hallOfFame.shareCopiedBody');
      });
      actionsRow.appendChild(shareBtn);

      const pngBtn = document.createElement('button');
      pngBtn.type = 'button';
      pngBtn.className = 'pin-sig-btn';
      pngBtn.textContent = '🖼 ' + I18n.t('hallOfFame.sharePngBtn');
      pngBtn.addEventListener('click', () => {
        if (Extras.downloadTrophyPng(entry, I18n, Rules)) {
          showInfoToast('hallOfFame.sharePngDoneTitle', 'hallOfFame.sharePngDoneBody');
        }
      });
      actionsRow.appendChild(pngBtn);

      if (entry.userId === appState.localUser.userId) {
        const isPinned = currentSigNum === entry.number;
        const pinBtn = document.createElement('button');
        pinBtn.type = 'button';
        pinBtn.className = 'pin-sig-btn' + (isPinned ? ' is-pinned' : '');
        pinBtn.textContent =
          '📌 ' + I18n.t(isPinned ? 'hallOfFame.pinnedSignature' : 'hallOfFame.pinSignature');
        pinBtn.addEventListener('click', async () => {
          const res = await Storage.setSignatureHit(appState.localUser.userId, entry.number, rarity);
          if (res.errorType) {
            handleFirebaseError(res.errorType);
            return;
          }
          await refreshAllData({ force: true });
          if (res.signatureHit) {
            showInfoToast(
              I18n.t('hallOfFame.signatureToastTitle'),
              I18n.formatNumber(res.signatureHit.number) +
                ' ' +
                I18n.t('hallOfFame.signatureToastSet'),
              true
            );
          } else {
            showInfoToast(
              'hallOfFame.signatureToastTitle',
              'hallOfFame.signatureToastCleared'
            );
          }
        });
        actionsRow.appendChild(pinBtn);

        if (rarity === 'gold' || rarity === 'legendary') {
          const engraveBtn = document.createElement('button');
          engraveBtn.type = 'button';
          engraveBtn.className = 'pin-sig-btn';
          engraveBtn.textContent =
            '✍ ' + I18n.t(entry.engraving ? 'hallOfFame.engraveEditBtn' : 'hallOfFame.engraveBtn');
          engraveBtn.addEventListener('click', async () => {
            await promptAndSaveEngraving(entry);
          });
          actionsRow.appendChild(engraveBtn);
        }
      }

      detailsEl.appendChild(actionsRow);

      // Right: rarity badge
      const rightEl = document.createElement('div');
      rightEl.className = 'hof-right';

      const badge = document.createElement('span');
      badge.className = 'rarity-badge rarity-' + rarity;
      badge.textContent = I18n.t('rarities.' + rarity);
      rightEl.appendChild(badge);

      row.appendChild(numEl);
      row.appendChild(detailsEl);
      row.appendChild(rightEl);
      fragment.appendChild(row);
    }

    dom.hofList.appendChild(fragment);

    if (dom.hofLoadMoreWrap) {
      const showMore = appState.hofHasMore && appState.hofRarityFilter === 'all';
      dom.hofLoadMoreWrap.classList.toggle('hidden', !showMore);
      if (dom.hofLoadMoreBtn) {
        dom.hofLoadMoreBtn.disabled = appState.hofLoadingMore;
        dom.hofLoadMoreBtn.textContent = I18n.t(
          appState.hofLoadingMore ? 'hallOfFame.loadingOlder' : 'hallOfFame.loadOlderBtn'
        );
      }
    }
  }

  function createStarBadgesCell(stars) {
    const wrap = document.createElement('div');
    wrap.className = 'lb-stars-list';
    let hasAny = false;

    // Display stars strictly in noble ranking priority: Rhodium -> Gold -> Silver -> Copper -> Iron
    Storage.STAR_TIERS_NOBLE.forEach((tier) => {
      const count = stars && stars[tier.id] ? stars[tier.id] : 0;
      if (count <= 0) return;
      hasAny = true;

      const badge = document.createElement('span');
      badge.className = 'lb-star-badge star-' + tier.id;
      const starLabel = I18n.t('stars.' + tier.id);
      badge.title = starLabel + ' (' + I18n.formatNumber(count) + ')';
      badge.setAttribute('aria-label', starLabel + ': ' + count);

      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('class', 'lb-star-svg');
      svg.setAttribute('aria-hidden', 'true');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', STAR_SVG_PATH);
      svg.appendChild(path);
      badge.appendChild(svg);

      // Show small number next to star only when count > 1
      if (count > 1) {
        const countEl = document.createElement('span');
        countEl.className = 'lb-star-count';
        countEl.textContent = I18n.formatNumber(count);
        badge.appendChild(countEl);
      }

      wrap.appendChild(badge);
    });

    if (!hasAny) {
      const empty = document.createElement('span');
      empty.className = 'lb-star-empty';
      empty.textContent = I18n.t('leaderboard.noStarsYet');
      wrap.appendChild(empty);
    }

    return wrap;
  }

  function createLeaderboardRow(player, isOutsideTop) {
    const rank = player.rank;
    const isYou = player.userId === appState.localUser.userId;

    const tr = document.createElement('tr');
    if (isYou) tr.classList.add('is-you');
    if (isOutsideTop) tr.classList.add('lb-outside-row');

    const tdRank = document.createElement('td');
    tdRank.className = 'lb-col-rank';
    const rankSpan = document.createElement('span');
    rankSpan.className = 'rank-num' + (rank <= 3 ? ' rank-' + rank : '');
    rankSpan.textContent = '#' + I18n.formatNumber(rank);
    tdRank.appendChild(rankSpan);

    const tdName = document.createElement('td');
    tdName.className = 'lb-col-name';
    tdName.textContent = player.name;
    if (isYou) {
      const tag = document.createElement('span');
      tag.className = 'you-tag';
      tag.textContent = I18n.t('leaderboard.youBadge');
      tdName.appendChild(tag);
    }
    if (
      appState.highlights &&
      appState.highlights.weeklyChampionUserId &&
      appState.highlights.weeklyChampionUserId === player.userId
    ) {
      const champ = document.createElement('span');
      champ.className = 'weekly-champ-tag';
      champ.textContent = '👑 ' + I18n.t('leaderboard.weeklyChampBadge');
      tdName.appendChild(champ);
    }
    if (player.signatureHit && typeof player.signatureHit.number === 'number') {
      const sig = document.createElement('span');
      sig.className = 'sig-num-pill rarity-' + (player.signatureHit.rarity || 'bronze');
      sig.textContent = '📌 ' + I18n.formatNumber(player.signatureHit.number);
      tdName.appendChild(sig);
    }

    const tdHof = document.createElement('td');
    tdHof.className = 'num lb-col-hof';
    tdHof.dataset.label = I18n.t('leaderboard.colMilestones');
    tdHof.textContent = I18n.formatNumber(player.hofCount);

    const tdDays = document.createElement('td');
    tdDays.className = 'num lb-col-days';
    tdDays.dataset.label = I18n.t('leaderboard.colDays');
    tdDays.textContent = I18n.formatNumber(player.activeDays || 0);

    const tdStars = document.createElement('td');
    tdStars.className = 'lb-col-stars';
    tdStars.dataset.label = I18n.t('leaderboard.colStars');
    tdStars.appendChild(createStarBadgesCell(player.stars));

    const tdClicks = document.createElement('td');
    tdClicks.className = 'num lb-col-clicks';
    tdClicks.dataset.label = I18n.t('leaderboard.colClicks');
    tdClicks.textContent = I18n.formatNumber(player.clicks);

    tr.appendChild(tdRank);
    tr.appendChild(tdName);
    tr.appendChild(tdHof);
    tr.appendChild(tdDays);
    tr.appendChild(tdStars);
    tr.appendChild(tdClicks);
    return tr;
  }

  async function promptAndSaveEngraving(entry) {
    const answer = global.prompt(I18n.t('hallOfFame.engravePrompt'), entry.engraving || '');
    if (answer === null) return;
    const res = await Storage.setHallEngraving(appState.localUser.userId, entry.id, answer);
    if (res.errorType) {
      handleFirebaseError(res.errorType);
      return;
    }
    if (res.inappropriate) {
      showInfoToast('hallOfFame.engraveBlockedTitle', 'hallOfFame.engraveBlockedBody');
      return;
    }
    if (!res.success) return;
    entry.engraving = res.engraving;
    await refreshAllData({ force: false });
    showInfoToast(
      I18n.t('hallOfFame.engraveSavedTitle'),
      res.engraving ? '„' + res.engraving + '“' : I18n.t('hallOfFame.engraveClearedBody'),
      true
    );
  }

  function getActiveLeaderboardSlice() {
    if (appState.leaderboardMode === 'weekly' && appState.leaderboardData.weekly) {
      return appState.leaderboardData.weekly;
    }
    return appState.leaderboardData;
  }

  function renderLeaderboardQualificationBanner() {
    if (!dom.lbQualCard) return;
    const minClicks = Storage.LEADERBOARD_MIN_CLICKS || 42;
    const allTimeStats = appState.leaderboardData.currentUserStats;
    const prog = appState.playerProgress;
    const totalClicks = Math.max(
      allTimeStats ? allTimeStats.clicks : 0,
      prog ? prog.clicks : 0
    );

    if (totalClicks >= minClicks) {
      dom.lbQualCard.classList.add('hidden');
      return;
    }

    const remaining = Math.max(0, minClicks - totalClicks);
    const pct = Math.min(100, (totalClicks / minClicks) * 100);

    dom.lbQualCard.innerHTML = '';

    const head = document.createElement('div');
    head.className = 'lb-qual-head';

    const title = document.createElement('span');
    title.className = 'lb-qual-title';
    title.textContent = I18n.t('leaderboard.qualTitle');

    const count = document.createElement('span');
    count.className = 'lb-qual-count';
    count.textContent = I18n.formatNumber(totalClicks) + ' / ' + I18n.formatNumber(minClicks);

    head.appendChild(title);
    head.appendChild(count);

    const desc = document.createElement('p');
    desc.className = 'lb-qual-desc';
    desc.textContent = I18n.t('leaderboard.qualDesc').replace(
      '{remaining}',
      I18n.formatNumber(remaining)
    );

    const track = document.createElement('div');
    track.className = 'lb-qual-track';
    const fill = document.createElement('div');
    fill.className = 'lb-qual-fill';
    fill.style.width = pct.toFixed(1) + '%';
    track.appendChild(fill);

    dom.lbQualCard.appendChild(head);
    dom.lbQualCard.appendChild(desc);
    dom.lbQualCard.appendChild(track);
    dom.lbQualCard.classList.remove('hidden');
  }

  function renderRivalTracker() {
    const isWeekly = appState.leaderboardMode === 'weekly';
    const { currentUserStats, nextRival } = getActiveLeaderboardSlice();
    if (!currentUserStats || !currentUserStats.qualified || !currentUserStats.rank) {
      dom.rivalTracker.classList.add('hidden');
      return;
    }

    if (currentUserStats.rank === 1) {
      dom.rivalTracker.textContent = I18n.t(
        isWeekly ? 'leaderboard.rivalLeadWeekly' : 'leaderboard.rivalLead'
      );
      dom.rivalTracker.classList.remove('hidden');
      return;
    }

    if (!nextRival) {
      dom.rivalTracker.classList.add('hidden');
      return;
    }

    const hofDiff = Math.max(0, nextRival.hofCount - currentUserStats.hofCount);
    const daysDiff = Math.max(0, (nextRival.activeDays || 0) - (currentUserStats.activeDays || 0));
    let msg;
    if (hofDiff > 0) {
      msg = I18n.t('leaderboard.rivalNeedHof')
        .replace('{rank}', I18n.formatNumber(currentUserStats.rank))
        .replace('{diff}', I18n.formatNumber(hofDiff))
        .replace('{targetRank}', I18n.formatNumber(nextRival.rank))
        .replace('{name}', nextRival.name);
    } else if (daysDiff > 0) {
      msg = I18n.t('leaderboard.rivalNeedDays')
        .replace('{rank}', I18n.formatNumber(currentUserStats.rank))
        .replace('{diff}', I18n.formatNumber(daysDiff))
        .replace('{targetRank}', I18n.formatNumber(nextRival.rank))
        .replace('{name}', nextRival.name);
    } else {
      // Tied on special numbers & active days — determine which noble star tier breaks the tie (Rhodium -> Iron)
      const order = ['rhodium', 'gold', 'silver', 'copper', 'iron'];
      let decisiveStar = null;
      for (let i = 0; i < order.length; i++) {
        const key = order[i];
        if ((nextRival.stars[key] || 0) > (currentUserStats.stars[key] || 0)) {
          decisiveStar = key;
          break;
        }
      }
      if (decisiveStar) {
        msg = I18n.t('leaderboard.rivalNeedStar')
          .replace('{rank}', I18n.formatNumber(currentUserStats.rank))
          .replace('{star}', I18n.t('stars.' + decisiveStar))
          .replace('{targetRank}', I18n.formatNumber(nextRival.rank))
          .replace('{name}', nextRival.name);
      } else {
        msg = I18n.t('leaderboard.rivalNeedClicks')
          .replace('{rank}', I18n.formatNumber(currentUserStats.rank))
          .replace('{targetRank}', I18n.formatNumber(nextRival.rank))
          .replace('{name}', nextRival.name);
      }
    }

    dom.rivalTracker.textContent = msg;
    dom.rivalTracker.classList.remove('hidden');
  }

  function renderLeaderboard() {
    const isWeekly = appState.leaderboardMode === 'weekly';
    const slice = getActiveLeaderboardSlice();

    if (dom.lbModeButtons && dom.lbModeButtons.length) {
      dom.lbModeButtons.forEach((btn) => {
        const isActive = btn.dataset.lbMode === appState.leaderboardMode;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
    }

    if (dom.lbWeekBadge) {
      if (isWeekly && slice && slice.weekNumber) {
        dom.lbWeekBadge.textContent = I18n.t('leaderboard.weekBadge').replace(
          '{week}',
          String(slice.weekNumber)
        );
        dom.lbWeekBadge.classList.remove('hidden');
      } else {
        dom.lbWeekBadge.classList.add('hidden');
      }
    }

    renderLeaderboardQualificationBanner();
    renderRivalTracker();
    const { topPlayers, currentUserOutsideTop } = slice;
    dom.leaderboardContainer.innerHTML = '';

    if (!topPlayers || !topPlayers.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = I18n.t(isWeekly ? 'leaderboard.emptyWeekly' : 'leaderboard.empty');
      dom.leaderboardContainer.appendChild(empty);
      return;
    }

    const table = document.createElement('table');
    table.className = 'leaderboard-table';

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');

    const cols = [
      { key: 'leaderboard.colRank', cls: '' },
      { key: 'leaderboard.colPlayer', cls: '' },
      { key: 'leaderboard.colMilestones', cls: 'num' },
      { key: 'leaderboard.colDays', cls: 'num' },
      { key: 'leaderboard.colStars', cls: '' },
      { key: 'leaderboard.colClicks', cls: 'num' },
    ];
    cols.forEach((c) => {
      const th = document.createElement('th');
      th.textContent = I18n.t(c.key);
      if (c.cls) th.className = c.cls;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    topPlayers.forEach((player) => {
      tbody.appendChild(createLeaderboardRow(player, false));
    });

    // If current user is outside Top 50, append separator + their ranked row at the bottom
    if (currentUserOutsideTop) {
      const sepRow = document.createElement('tr');
      sepRow.className = 'lb-separator-row';
      const sepCell = document.createElement('td');
      sepCell.colSpan = 6;
      sepCell.textContent =
        '··· ' +
        I18n.t(isWeekly ? 'leaderboard.outsideTopNoteWeekly' : 'leaderboard.outsideTopNote') +
        ' ···';
      sepRow.appendChild(sepCell);
      tbody.appendChild(sepRow);

      tbody.appendChild(createLeaderboardRow(currentUserOutsideTop, true));
    }

    table.appendChild(tbody);
    dom.leaderboardContainer.appendChild(table);
  }

  function renderRulesOverview() {
    const discovered =
      (appState.playerProgress && appState.playerProgress.discoveredRules) || {};
    const discCount = Object.keys(discovered).length;

    dom.codexCounter.textContent =
      discCount + ' / ' + Rules.RULE_DEFINITIONS.length + ' ' + I18n.t('rulesView.codexDiscovered');
    dom.codexFill.style.width =
      ((discCount / Rules.RULE_DEFINITIONS.length) * 100).toFixed(1) + '%';

    dom.rulesGrid.innerHTML = '';
    const fragment = document.createDocumentFragment();

    Rules.RULE_DEFINITIONS.forEach((rule) => {
      const hitCount = discovered[rule.id] || 0;
      const isDiscovered = hitCount > 0;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'rule-card' + (isDiscovered ? ' is-discovered' : '');

      const head = document.createElement('div');
      head.className = 'rule-card-head';

      const idEl = document.createElement('span');
      idEl.className = 'rule-id';
      idEl.textContent = rule.id.toUpperCase();

      const badge = document.createElement('span');
      badge.className = 'rarity-badge rarity-' + rule.displayRarity;
      badge.textContent = I18n.t('rarities.' + rule.displayRarity);

      head.appendChild(idEl);
      head.appendChild(badge);

      const title = document.createElement('h3');
      title.className = 'rule-title';
      title.textContent = I18n.t('rules.' + rule.id + '.name');

      const desc = document.createElement('p');
      desc.className = 'rule-desc';
      desc.textContent = I18n.t('rules.' + rule.id + '.desc');

      const footRow = document.createElement('div');
      footRow.className = 'rule-card-foot-row';

      const foot = document.createElement('span');
      foot.className = 'rule-card-foot';
      foot.textContent = 'ⓘ ' + I18n.t('rulesView.moreInfo');

      const codexBadge = document.createElement('span');
      codexBadge.className =
        'codex-status-pill ' + (isDiscovered ? 'discovered' : 'undiscovered');
      codexBadge.textContent = isDiscovered
        ? '✓ ' + I18n.t('rulesView.cardDiscovered') + (hitCount > 1 ? ' (' + hitCount + '×)' : '')
        : I18n.t('rulesView.cardUndiscovered');

      footRow.appendChild(foot);
      footRow.appendChild(codexBadge);

      card.appendChild(head);
      card.appendChild(title);
      card.appendChild(desc);
      card.appendChild(footRow);

      card.addEventListener('click', () => {
        openRuleInfoModal(rule.id, null);
      });

      fragment.appendChild(card);
    });

    dom.rulesGrid.appendChild(fragment);
  }

  function renderProgressTab() {
    const prog = appState.playerProgress;
    if (!prog) return;

    // 0. Seasonal Calendar Event Banner & Collected Event Badges
    const activeEvent = Extras.getActiveSeasonalEvent();
    const badges = prog.eventBadges || [];
    if (activeEvent || badges.length > 0) {
      dom.seasonalEventCard.innerHTML = '';

      if (activeEvent) {
        const head = document.createElement('div');
        head.className = 'seasonal-event-head';

        const title = document.createElement('div');
        title.className = 'seasonal-event-title';
        title.textContent =
          activeEvent.icon +
          ' ' +
          I18n.t('progressView.eventTitle') +
          ': ' +
          I18n.t('progressView.events.' + activeEvent.id + '.name');
        head.appendChild(title);

        const earned = badges.includes(activeEvent.badgeId);
        const statusBadge = document.createElement('span');
        statusBadge.className = earned ? 'era-badge' : 'codex-status-pill undiscovered';
        statusBadge.textContent = I18n.t(
          earned ? 'progressView.eventBadgeEarned' : 'progressView.eventBadgeHint'
        );
        head.appendChild(statusBadge);

        const desc = document.createElement('p');
        desc.className = 'seasonal-event-desc';
        desc.textContent = I18n.t('progressView.events.' + activeEvent.id + '.desc');

        dom.seasonalEventCard.appendChild(head);
        dom.seasonalEventCard.appendChild(desc);
      }

      if (badges.length > 0) {
        const row = document.createElement('div');
        row.className = 'event-badges-row';
        const lbl = document.createElement('span');
        lbl.className = 'dev-presets-label';
        lbl.textContent = I18n.t('progressView.eventCollectionLabel');
        row.appendChild(lbl);

        badges.forEach((bid) => {
          const parts = bid.split('_');
          const year = parts.pop();
          const eid = parts.join('_');
          const chip = document.createElement('span');
          chip.className = 'event-badge-chip';
          chip.textContent = '★ ' + I18n.t('progressView.events.' + eid + '.name') + ' ' + year;
          row.appendChild(chip);
        });
        dom.seasonalEventCard.appendChild(row);
      }

      dom.seasonalEventBlock.classList.remove('hidden');
    } else {
      dom.seasonalEventBlock.classList.add('hidden');
    }

    // 1. Daily Mini-Quests
    dom.questsCompletedTotal.textContent = I18n.formatNumber(prog.daily.completedTotal || 0);
    dom.dailyQuestsGrid.innerHTML = '';

    const questItems = [
      {
        key: 'clicks',
        title: I18n.t('progressView.questClicksTitle'),
        desc: I18n.t('progressView.questClicksDesc'),
        current: prog.daily.clicks,
        target: prog.dailyTargets.clicks,
        done: prog.daily.done.clicks,
      },
      {
        key: 'hits',
        title: I18n.t('progressView.questHitTitle'),
        desc: I18n.t('progressView.questHitDesc'),
        current: prog.daily.hits,
        target: prog.dailyTargets.hits,
        done: prog.daily.done.hits,
      },
      {
        key: 'stars',
        title: I18n.t('progressView.questStarTitle'),
        desc: I18n.t('progressView.questStarDesc'),
        current: prog.daily.stars,
        target: prog.dailyTargets.stars,
        done: prog.daily.done.stars,
      },
    ];

    questItems.forEach((q) => {
      const card = document.createElement('article');
      card.className = 'quest-card' + (q.done ? ' is-done' : '');

      const top = document.createElement('div');
      top.className = 'quest-top';

      const title = document.createElement('span');
      title.className = 'quest-title';
      title.textContent = q.title;

      const status = document.createElement('span');
      status.className = 'quest-status';
      status.textContent = q.done
        ? I18n.t('progressView.questDone')
        : Math.min(q.current, q.target) + ' / ' + q.target;

      top.appendChild(title);
      top.appendChild(status);

      const desc = document.createElement('p');
      desc.className = 'quest-desc';
      desc.textContent = q.desc;

      const bar = document.createElement('div');
      bar.className = 'quest-bar';
      const fill = document.createElement('div');
      fill.className = 'quest-bar-fill';
      fill.style.width = Math.min(100, (q.current / q.target) * 100).toFixed(1) + '%';
      bar.appendChild(fill);

      card.appendChild(top);
      card.appendChild(desc);
      card.appendChild(bar);
      dom.dailyQuestsGrid.appendChild(card);
    });

    // 1b. Personal Lucky Number of the Day (00-99)
    dom.luckyHitsTotal.textContent = I18n.formatNumber(prog.luckyHits || 0);
    dom.luckyNumberBox.innerHTML = '';

    if (prog.luckyToday !== null) {
      const pill = document.createElement('div');
      pill.className = 'lucky-active-pill';
      pill.appendChild(document.createTextNode('🍀 ' + I18n.t('progressView.luckyActiveLabel') + ' '));
      const val = document.createElement('span');
      val.className = 'lucky-active-val';
      val.textContent = '••' + prog.luckyToday;
      pill.appendChild(val);
      dom.luckyNumberBox.appendChild(pill);
    } else {
      const group = document.createElement('div');
      group.className = 'lucky-input-group';

      const input = document.createElement('input');
      input.type = 'number';
      input.min = '0';
      input.max = '99';
      input.step = '1';
      input.id = 'lucky-ending-input';
      input.className = 'dev-input lucky-input';
      input.placeholder = I18n.t('progressView.luckyInputPlaceholder');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'lucky-lock-btn';
      btn.className = 'dev-btn';
      btn.textContent = I18n.t('progressView.luckyLockBtn');

      const submitLucky = async () => {
        const res = await Storage.setLuckyEnding(appState.localUser.userId, input.value);
        if (res.success) {
          await refreshAllData();
          showInfoToast(
            '🍀 ' + I18n.t('progressView.luckySetToastTitle'),
            I18n.t('progressView.luckySetToastBody').replace('{end}', res.ending),
            true
          );
        } else if (res.reason === 'too_close') {
          showInfoToast(
            I18n.t('progressView.luckyTooCloseTitle'),
            I18n.t('progressView.luckyTooCloseBody')
              .replace('{min}', String(res.minAhead || Storage.LUCKY_MIN_AHEAD || 30))
              .replace('{end}', res.ending || '')
              .replace('{ahead}', String(res.clicksAhead || 0)),
            true
          );
        } else if (res.reason === 'invalid') {
          showInfoToast(
            'progressView.luckyInvalidTitle',
            'progressView.luckyInvalidBody'
          );
        }
      };

      btn.addEventListener('click', submitLucky);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          submitLucky();
        }
      });

      group.appendChild(input);
      group.appendChild(btn);
      dom.luckyNumberBox.appendChild(group);
    }

    // 2. Personal Stats Profile
    dom.personalStatsGrid.innerHTML = '';

    const hitRateText =
      prog.hofCount > 0 && prog.clicks > 0
        ? I18n.t('progressView.statHitRateVal').replace(
            '{n}',
            I18n.formatNumber(Math.max(1, Math.round(prog.clicks / prog.hofCount)))
          )
        : I18n.t('progressView.statHitRateNone');

    const worldSharePct =
      prog.totalWorldClicks > 0
        ? ((prog.clicks / prog.totalWorldClicks) * 100).toFixed(1) + ' %'
        : '0.0 %';

    const streakUnit = I18n.t(
      prog.streak.current === 1 ? 'hero.streakDaySingular' : 'hero.streakDayPlural'
    );

    const liveActiveMs = (prog.totalActiveMs || 0) + (appState.pendingActiveTimeMs || 0);

    const totalDaysCount = Math.max(
      prog.totalActiveDays || 0,
      appState.leaderboardData.currentUserStats
        ? appState.leaderboardData.currentUserStats.activeDays || 0
        : 0
    );
    const totalDaysUnit = I18n.t(
      totalDaysCount === 1 ? 'hero.streakDaySingular' : 'hero.streakDayPlural'
    );

    const statsCards = [
      { label: I18n.t('progressView.statHitRate'), val: hitRateText },
      {
        label: I18n.t('progressView.statBestCombo'),
        val: prog.bestCombo >= 2 ? 'x' + prog.bestCombo : I18n.t('progressView.statNone'),
      },
      {
        label: I18n.t('progressView.statStreak'),
        val:
          '🔥 ' +
          I18n.formatNumber(prog.streak.current) +
          ' ' +
          streakUnit +
          ' (' +
          I18n.formatNumber(prog.streak.best) +
          ')',
      },
      {
        label: I18n.t('progressView.statTotalDays'),
        val: '📅 ' + I18n.formatNumber(totalDaysCount) + ' ' + totalDaysUnit,
      },
      { label: I18n.t('progressView.statActiveTime'), val: formatElapsedHMS(liveActiveMs) },
      { label: I18n.t('progressView.statWorldShare'), val: worldSharePct },
      {
        label: I18n.t('progressView.statBestRarity'),
        val: prog.bestRarity ? I18n.t('rarities.' + prog.bestRarity) : I18n.t('progressView.statNone'),
      },
      { label: I18n.t('progressView.statAssists'), val: I18n.formatNumber(prog.assists || 0) },
      { label: I18n.t('progressView.statLuckyHits'), val: I18n.formatNumber(prog.luckyHits || 0) },
    ];

    if (global.ZeroToN && global.ZeroToN.Mascots) {
      const mStats = global.ZeroToN.Mascots.getStats();
      statsCards.push({
        label: I18n.t('progressView.statMascots'),
        val:
          '✨ ' +
          I18n.formatNumber(mStats.nova || 0) +
          ' · 🤖 ' +
          I18n.formatNumber(mStats.piko || 0),
        crewBadge: global.ZeroToN.Mascots.hasCrewBadge(),
      });
    }

    statsCards.forEach((sc) => {
      const card = document.createElement('div');
      card.className = 'profile-stat-card';
      const lbl = document.createElement('span');
      lbl.className = 'profile-stat-label';
      lbl.textContent = sc.label;
      const val = document.createElement('span');
      val.className = 'profile-stat-val';
      val.textContent = sc.val;
      card.appendChild(lbl);
      card.appendChild(val);
      if (sc.crewBadge) {
        const badge = document.createElement('span');
        badge.className = 'mascot-crew-badge';
        badge.textContent = I18n.t('progressView.statMascotsCrewBadge');
        card.appendChild(badge);
      }
      dom.personalStatsGrid.appendChild(card);
    });

    // 3. World Eras Chronicle
    dom.worldErasList.innerHTML = '';
    prog.eras.forEach((era) => {
      const card = document.createElement('article');
      card.className = 'era-card' + (era.reached ? ' is-reached' : '');

      const head = document.createElement('div');
      head.className = 'era-head';

      const num = document.createElement('span');
      num.className = 'era-number';
      num.textContent = I18n.formatNumber(era.number);
      head.appendChild(num);

      if (era.badgeOwned) {
        const badge = document.createElement('span');
        badge.className = 'era-badge';
        badge.textContent = I18n.t('progressView.eraBadgeOwned');
        head.appendChild(badge);
      }

      const meta = document.createElement('div');
      meta.className = 'era-meta';

      if (era.reached) {
        meta.textContent =
          I18n.t('progressView.eraReachedBy') +
          ' ' +
          era.reached.reachedByName +
          ' · ' +
          I18n.formatTime(era.reached.reachedAt);
      } else {
        const pct = Math.min(100, (era.currentCount / era.number) * 100);
        meta.textContent =
          I18n.t('progressView.eraInProgress') +
          ' ' +
          I18n.formatNumber(Math.min(era.currentCount, era.number)) +
          ' / ' +
          I18n.formatNumber(era.number) +
          ' (' +
          pct.toFixed(1) +
          '\u00A0%)';

        const bar = document.createElement('div');
        bar.className = 'quest-bar';
        const fill = document.createElement('div');
        fill.className = 'quest-bar-fill';
        fill.style.width = pct.toFixed(1) + '%';
        bar.appendChild(fill);

        card.appendChild(head);
        card.appendChild(meta);
        card.appendChild(bar);
        dom.worldErasList.appendChild(card);
        return;
      }

      card.appendChild(head);
      card.appendChild(meta);
      dom.worldErasList.appendChild(card);
    });
  }

  function renderCelebrationContent() {
    const cel = appState.activeCelebration;
    if (!cel) return;

    dom.celebrationToast.className = 'celebration-toast tier-' + cel.rarity;

    dom.celebrationRarityBadge.className = 'rarity-badge rarity-' + cel.rarity;
    dom.celebrationRarityBadge.textContent = I18n.t('rarities.' + cel.rarity);

    if (cel.isCombo) {
      dom.celebrationComboBadge.classList.remove('hidden');
      dom.celebrationComboBadge.textContent =
        I18n.t('celebration.comboBadge') + ' (x' + cel.ruleIds.length + ')';
    } else {
      dom.celebrationComboBadge.classList.add('hidden');
    }

    dom.celebrationNumber.textContent = I18n.formatNumber(cel.number);

    dom.celebrationRules.innerHTML = '';
    cel.ruleIds.forEach((rid) => {
      dom.celebrationRules.appendChild(createRuleChipElement(rid, cel.number));
    });

    if (cel.batonOverwrote99) {
      const details = cel.baton99Details;
      if (details && !details.removed) {
        const key =
          details.remainingCount >= 2
            ? 'celebration.batonTrimmed99Combo'
            : 'celebration.batonTrimmed99Single';
        dom.celebrationNote.textContent = I18n.t(key)
          .replace('{num}', I18n.formatNumber(details.number))
          .replace('{count}', String(details.remainingCount));
      } else {
        dom.celebrationNote.textContent = I18n.t('celebration.batonOverwrote99');
      }
      dom.celebrationNote.classList.remove('hidden');
    } else if (cel.batonBlocked01) {
      dom.celebrationNote.textContent = I18n.t('celebration.batonBlocked01');
      dom.celebrationNote.classList.remove('hidden');
    } else {
      dom.celebrationNote.classList.add('hidden');
    }

    const canEngrave =
      cel.hofEntry &&
      cel.hofEntry.userId === appState.localUser.userId &&
      (cel.rarity === 'gold' || cel.rarity === 'legendary');
    dom.celebrationEngraveBtn.classList.toggle('hidden', !canEngrave);
  }

  function showCelebration(data) {
    appState.activeCelebration = data;
    renderCelebrationContent();
    dom.celebrationToast.classList.remove('hidden');
  }

  function hideCelebration() {
    appState.activeCelebration = null;
    dom.celebrationToast.classList.add('hidden');
  }

  function hideInfoToast() {
    if (appState.infoToastTimer) {
      clearTimeout(appState.infoToastTimer);
      appState.infoToastTimer = null;
    }
    appState.activeInfoToast = null;
    if (dom.infoToast) {
      dom.infoToast.classList.add('hidden');
    }
  }

  function showInfoToast(titleText, bodyText, isRawText) {
    if (appState.infoToastTimer) {
      clearTimeout(appState.infoToastTimer);
    }
    appState.activeInfoToast = isRawText
      ? { isRaw: true }
      : { isRaw: false, titleKey: titleText, bodyKey: bodyText };
    dom.infoToastTitle.textContent = isRawText ? titleText : I18n.t(titleText);
    dom.infoToastBody.textContent = isRawText ? bodyText : I18n.t(bodyText);
    dom.infoToast.classList.remove('hidden');

    appState.infoToastTimer = setTimeout(() => {
      hideInfoToast();
    }, 5500);
  }

  // ---------------------------------------------------------------------------
  // Game Guide / Help Modal (Scrollable, Bilingual DE / EN)
  // ---------------------------------------------------------------------------

  function renderHelpModal() {
    if (!dom.helpModalBody) return;
    const guide = I18n.t('helpModal');
    if (!guide || typeof guide !== 'object') return;

    dom.helpModalBody.innerHTML = '';

    // Purpose & Goal intro box
    const goalBox = document.createElement('section');
    goalBox.className = 'help-goal-box';

    const goalTitle = document.createElement('h3');
    goalTitle.className = 'help-goal-title';
    goalTitle.textContent = guide.goalTitle;
    goalBox.appendChild(goalTitle);

    if (Array.isArray(guide.goalParagraphs)) {
      guide.goalParagraphs.forEach((pText) => {
        const p = document.createElement('p');
        p.className = 'help-goal-text';
        p.textContent = pText;
        goalBox.appendChild(p);
      });
    }
    dom.helpModalBody.appendChild(goalBox);

    // Prominent Profile Backup & Name Safety callout right at the top
    if (guide.backupCallout && typeof guide.backupCallout === 'object') {
      const backupBox = document.createElement('section');
      backupBox.className = 'help-backup-callout';

      const backupTitle = document.createElement('h3');
      backupTitle.className = 'help-backup-title';
      backupTitle.textContent = guide.backupCallout.title;
      backupBox.appendChild(backupTitle);

      if (Array.isArray(guide.backupCallout.paragraphs)) {
        guide.backupCallout.paragraphs.forEach((pText) => {
          const p = document.createElement('p');
          p.className = 'help-backup-text';
          p.textContent = pText;
          backupBox.appendChild(p);
        });
      }

      if (guide.backupCallout.cta) {
        const jumpBtn = document.createElement('button');
        jumpBtn.type = 'button';
        jumpBtn.className = 'help-backup-cta';
        jumpBtn.textContent = guide.backupCallout.cta;
        jumpBtn.addEventListener('click', () => {
          closeHelpModal();
          const progressTabBtn = dom.tabButtons.find((b) => b.dataset.tab === 'progress');
          if (progressTabBtn) {
            progressTabBtn.click();
          }
          requestAnimationFrame(() => {
            const block = document.getElementById('progress-backup-block');
            if (block) {
              block.scrollIntoView({ behavior: 'smooth', block: 'center' });
              const card = block.querySelector('.backup-card');
              if (card) {
                card.classList.remove('is-highlighted');
                void card.offsetWidth;
                card.classList.add('is-highlighted');
                setTimeout(() => card.classList.remove('is-highlighted'), 2600);
              }
            }
          });
        });
        backupBox.appendChild(jumpBtn);
      }

      dom.helpModalBody.appendChild(backupBox);
    }

    // Structured sections
    if (Array.isArray(guide.sections)) {
      guide.sections.forEach((sec) => {
        const secEl = document.createElement('section');
        secEl.className = 'help-section';

        const h3 = document.createElement('h3');
        h3.className = 'help-section-title';
        h3.textContent = sec.title;
        secEl.appendChild(h3);

        const list = document.createElement('div');
        list.className = 'help-item-list';

        if (Array.isArray(sec.items)) {
          sec.items.forEach((item) => {
            const row = document.createElement('div');
            row.className = 'help-item';

            const badge = document.createElement('span');
            badge.className = 'help-item-badge';
            badge.textContent = item.badge;

            const desc = document.createElement('p');
            desc.className = 'help-item-desc';
            desc.textContent = item.desc;

            row.appendChild(badge);
            row.appendChild(desc);
            list.appendChild(row);
          });
        }

        secEl.appendChild(list);

        if (sec.isMascotSection && global.ZeroToN && global.ZeroToN.Mascots) {
          const testBox = document.createElement('div');
          testBox.className = 'help-mascot-test-box';

          const btnRow = document.createElement('div');
          btnRow.className = 'help-mascot-test-row';

          const novaBtn = document.createElement('button');
          novaBtn.type = 'button';
          novaBtn.id = 'help-test-nova-btn';
          novaBtn.className = 'help-mascot-test-btn is-nova';
          novaBtn.textContent = I18n.t('mascots.testNovaBtn');
          novaBtn.addEventListener('click', () => {
            closeHelpModal();
            setTimeout(() => {
              if (global.ZeroToN && global.ZeroToN.Mascots) {
                global.ZeroToN.Mascots.triggerTest('nova');
              }
            }, 120);
          });

          const pikoBtn = document.createElement('button');
          pikoBtn.type = 'button';
          pikoBtn.id = 'help-test-piko-btn';
          pikoBtn.className = 'help-mascot-test-btn is-piko';
          pikoBtn.textContent = I18n.t('mascots.testPikoBtn');
          pikoBtn.addEventListener('click', () => {
            closeHelpModal();
            setTimeout(() => {
              if (global.ZeroToN && global.ZeroToN.Mascots) {
                global.ZeroToN.Mascots.triggerTest('piko');
              }
            }, 120);
          });

          btnRow.appendChild(novaBtn);
          btnRow.appendChild(pikoBtn);
          testBox.appendChild(btnRow);

          const testNote = document.createElement('p');
          testNote.className = 'help-mascot-test-note';
          testNote.textContent = I18n.t('mascots.testNote');
          testBox.appendChild(testNote);

          const mobileNote = document.createElement('p');
          mobileNote.className = 'help-mascot-mobile-note';
          mobileNote.textContent = I18n.t('mascots.mobileNote');
          testBox.appendChild(mobileNote);

          secEl.appendChild(testBox);
        }

        dom.helpModalBody.appendChild(secEl);
      });
    }
  }

  function openHelpModal() {
    if (!dom.helpModal) return;
    appState.helpModalOpen = true;
    renderHelpModal();
    dom.helpModal.classList.remove('hidden');
    if (dom.helpModalBody) {
      dom.helpModalBody.scrollTop = 0;
    }
    if (dom.helpModalClose) {
      dom.helpModalClose.focus();
    }
  }

  function closeHelpModal() {
    if (!dom.helpModal) return;
    appState.helpModalOpen = false;
    dom.helpModal.classList.add('hidden');
  }

  // ---------------------------------------------------------------------------
  // Version / Changelog Modal (Footer v1.08 button)
  // ---------------------------------------------------------------------------

  function createChangelogThanksElement(entry) {
    if (!entry || !entry.thanksLinkText || !entry.thanksUrl) return null;
    const thanksEl = document.createElement('p');
    thanksEl.className = 'changelog-thanks';
    if (entry.thanksPrefix) {
      thanksEl.appendChild(document.createTextNode(entry.thanksPrefix));
    }
    const link = document.createElement('a');
    link.href = entry.thanksUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'changelog-thanks-link';
    link.textContent = entry.thanksLinkText;
    thanksEl.appendChild(link);
    if (entry.thanksSuffix) {
      thanksEl.appendChild(document.createTextNode(entry.thanksSuffix));
    }
    return thanksEl;
  }

  function renderChangelogModal() {
    const cl = I18n.t('changelog');
    if (!cl || typeof cl !== 'object') return;

    if (dom.changelogVersionBadge) {
      dom.changelogVersionBadge.textContent = cl.version;
    }
    if (dom.changelogHeadline) {
      dom.changelogHeadline.textContent = cl.headline;
    }
    if (dom.changelogDate) {
      dom.changelogDate.textContent = cl.updatedLabel + ' ' + cl.date;
    }
    if (dom.changelogList) {
      dom.changelogList.innerHTML = '';
      if (Array.isArray(cl.changes)) {
        cl.changes.forEach((item) => {
          const li = document.createElement('li');
          li.textContent = item;
          dom.changelogList.appendChild(li);
        });
      }

      const modalInner = dom.changelogList.parentNode;
      if (modalInner) {
        modalInner
          .querySelectorAll('.changelog-thanks-current, .changelog-history-wrap')
          .forEach((el) => el.remove());

        const thanksEl = createChangelogThanksElement(cl);
        if (thanksEl) {
          thanksEl.classList.add('changelog-thanks-current');
          modalInner.insertBefore(thanksEl, dom.changelogList.nextSibling);
        }

        if (Array.isArray(cl.history) && cl.history.length > 0) {
          const wrap = document.createElement('div');
          wrap.className = 'changelog-history-wrap';

          const toggleBtn = document.createElement('button');
          toggleBtn.type = 'button';
          toggleBtn.id = 'changelog-history-toggle';
          toggleBtn.className = 'changelog-history-toggle';
          toggleBtn.setAttribute('aria-expanded', String(appState.changelogHistoryExpanded));
          toggleBtn.textContent = (
            appState.changelogHistoryExpanded ? cl.historyHide : cl.historyShow
          ).replace('{count}', String(cl.history.length));

          const histList = document.createElement('div');
          histList.className =
            'changelog-history-list' + (appState.changelogHistoryExpanded ? '' : ' hidden');

          cl.history.forEach((entry) => {
            const card = document.createElement('article');
            card.className = 'changelog-history-entry';

            const head = document.createElement('div');
            head.className = 'changelog-history-head';

            const verBadge = document.createElement('span');
            verBadge.className = 'changelog-version-badge';
            verBadge.textContent = entry.version;

            const dt = document.createElement('span');
            dt.className = 'changelog-date';
            dt.textContent = entry.date;

            head.appendChild(verBadge);
            head.appendChild(dt);
            card.appendChild(head);

            if (entry.headline) {
              const hl = document.createElement('div');
              hl.className = 'changelog-history-headline';
              hl.textContent = entry.headline;
              card.appendChild(hl);
            }

            if (Array.isArray(entry.changes) && entry.changes.length > 0) {
              const ul = document.createElement('ul');
              ul.className = 'changelog-list changelog-history-items';
              entry.changes.forEach((cText) => {
                const li = document.createElement('li');
                li.textContent = cText;
                ul.appendChild(li);
              });
              card.appendChild(ul);
            }

            const entryThanks = createChangelogThanksElement(entry);
            if (entryThanks) {
              card.appendChild(entryThanks);
            }

            histList.appendChild(card);
          });

          toggleBtn.addEventListener('click', () => {
            appState.changelogHistoryExpanded = !appState.changelogHistoryExpanded;
            toggleBtn.setAttribute('aria-expanded', String(appState.changelogHistoryExpanded));
            toggleBtn.textContent = (
              appState.changelogHistoryExpanded ? cl.historyHide : cl.historyShow
            ).replace('{count}', String(cl.history.length));
            histList.classList.toggle('hidden', !appState.changelogHistoryExpanded);
          });

          wrap.appendChild(toggleBtn);
          wrap.appendChild(histList);

          const foot = modalInner.querySelector('.changelog-foot');
          modalInner.insertBefore(wrap, foot || null);
        }
      }
    }
  }

  function openChangelogModal() {
    if (!dom.changelogModal) return;
    appState.changelogModalOpen = true;
    appState.changelogHistoryExpanded = false;
    renderChangelogModal();
    dom.changelogModal.classList.remove('hidden');
    if (dom.changelogModalClose) {
      dom.changelogModalClose.focus();
    }
  }

  function closeChangelogModal() {
    if (!dom.changelogModal) return;
    appState.changelogModalOpen = false;
    dom.changelogModal.classList.add('hidden');
  }

  // ---------------------------------------------------------------------------
  // Visitor Counter (Strict Opt-In per Art. 6 (1)(a) GDPR & § 25 (1) TDDDG)
  // Paused automatically on localhost / 127.0.0.1 / file:// so local tests don't inflate live counts
  // ---------------------------------------------------------------------------

  function isLocalPreviewHost() {
    const proto = global.location && global.location.protocol;
    const host = (global.location && global.location.hostname) || '';
    return (
      proto === 'file:' ||
      host === '' ||
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '[::1]'
    );
  }

  function enableVisitorCounter() {
    if (dom.visitorCounterBar) {
      dom.visitorCounterBar.classList.remove('hidden');
    }

    if (isLocalPreviewHost()) {
      if (dom.vcLiveFields) dom.vcLiveFields.classList.add('hidden');
      if (dom.vcLocalNote) dom.vcLocalNote.classList.remove('hidden');
      return;
    }

    if (dom.vcLiveFields) dom.vcLiveFields.classList.remove('hidden');
    if (dom.vcLocalNote) dom.vcLocalNote.classList.add('hidden');

    if (document.getElementById(VISITOR_COUNTER_SCRIPT_ID)) {
      return;
    }
    const script = document.createElement('script');
    script.id = VISITOR_COUNTER_SCRIPT_ID;
    script.src = VISITOR_COUNTER_SRC;
    script.referrerPolicy = 'no-referrer';
    script.async = true;
    // Per provider guide: insert directly after opening <body> tag
    if (document.body.firstChild) {
      document.body.insertBefore(script, document.body.firstChild);
    } else {
      document.body.appendChild(script);
    }
  }

  function disableVisitorCounter() {
    const existing = document.getElementById(VISITOR_COUNTER_SCRIPT_ID);
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
    if (dom.visitorCounterBar) {
      dom.visitorCounterBar.classList.add('hidden');
      const spans = dom.visitorCounterBar.querySelectorAll(
        '.BZonline, .BZheute, .BZgestern, .BZgesamt, .BZseit'
      );
      spans.forEach((el) => {
        el.textContent = '—';
      });
    }
  }

  function applyConsentState(record) {
    if (record && record.visitorCounter) {
      enableVisitorCounter();
    } else {
      disableVisitorCounter();
    }
  }

  // ---------------------------------------------------------------------------
  // Audio / Particle Controls & Theme Switcher
  // ---------------------------------------------------------------------------

  function updateSoundToggleUI() {
    if (!dom.soundToggleBtn) return;
    dom.soundToggleBtn.classList.toggle('is-on', appState.soundEnabled);
    dom.soundToggleBtn.setAttribute('aria-pressed', String(appState.soundEnabled));
    dom.soundToggleIcon.textContent = appState.soundEnabled ? '🔊' : '🔇';
    dom.soundToggleText.textContent = I18n.t(
      appState.soundEnabled ? 'stars.soundOnLabel' : 'stars.soundOffLabel'
    );
  }

  function updateFxToggleUI() {
    if (!dom.fxToggleBtn) return;
    dom.fxToggleBtn.classList.toggle('is-on', appState.fxEnabled);
    dom.fxToggleBtn.setAttribute('aria-pressed', String(appState.fxEnabled));
    dom.fxToggleIcon.textContent = appState.fxEnabled ? '✨' : '○';
    dom.fxToggleText.textContent = I18n.t(
      appState.fxEnabled ? 'stars.fxOnLabel' : 'stars.fxOffLabel'
    );
  }

  function updateMascotToggleUI() {
    if (!dom.mascotToggleBtn) return;
    const Mascots = global.ZeroToN && global.ZeroToN.Mascots;
    if (!Mascots) {
      dom.mascotToggleBtn.classList.add('hidden');
      return;
    }
    const enabled = Mascots.isEnabled();
    dom.mascotToggleBtn.classList.toggle('is-on', enabled);
    dom.mascotToggleBtn.setAttribute('aria-pressed', String(enabled));
    dom.mascotToggleIcon.textContent = enabled ? '🤖' : '○';
    dom.mascotToggleText.textContent = I18n.t(
      enabled ? 'stars.mascotsOnLabel' : 'stars.mascotsOffLabel'
    );
  }

  function initMascotsModule() {
    const Mascots = global.ZeroToN && global.ZeroToN.Mascots;
    if (!Mascots) return;
    Mascots.init({
      isSoundEnabled: () => appState.soundEnabled,
      isFxEnabled: () => appState.fxEnabled,
      isModalOpen: () =>
        Boolean(
          appState.helpModalOpen ||
            appState.changelogModalOpen ||
            appState.activeRuleInfo ||
            appState.activeCelebration ||
            (dom.consentBanner && !dom.consentBanner.classList.contains('hidden'))
        ),
      onRealCatch: ({ who, boostMs, unlockedCrewBadge }) => {
        // Apply +15 min Time-Star Turbo to daily Time Stars & cross-day 24h Rhodium timer
        if (appState.activityCycle && boostMs > 0) {
          const cycle = appState.activityCycle;
          cycle.elapsedMs = (cycle.elapsedMs || 0) + boostMs;
          if (!cycle.spawnedInCycle || !cycle.spawnedInCycle.rhodium) {
            cycle.rhodiumElapsedMs = Math.min(
              Storage.CYCLE_DURATION_MS,
              (cycle.rhodiumElapsedMs || 0) + boostMs
            );
          }
          Storage.saveActivityCycle(cycle);
          appState.lastCyclePersistAt = Date.now();
          tickActivityEngine({ fromBoost: true });
        }
        renderProgressTab();

        const charName = who === 'nova' ? 'Nova' : 'Piko';
        const charIcon = who === 'nova' ? '✨' : '🤖';
        const title = I18n.t('mascots.catchToastTitle')
          .replace('{icon}', charIcon)
          .replace('{name}', charName);
        const body =
          I18n.t('mascots.catchToastBody') +
          (unlockedCrewBadge ? I18n.t('mascots.catchToastCrewSuffix') : '');
        showInfoToast(title, body, true);
      },
      onTestCatch: ({ who }) => {
        const charName = who === 'nova' ? 'Nova' : 'Piko';
        const title = I18n.t('mascots.testToastTitle').replace('{name}', charName);
        const body = I18n.t('mascots.testToastBody');
        showInfoToast(title, body, true);
      },
    });
    updateMascotToggleUI();
  }

  function isThemeUnlocked(themeId) {
    if (!Storage.PRESTIGE_THEMES.includes(themeId)) return true;
    const unlocked =
      (appState.playerProgress && appState.playerProgress.unlockedThemes) || [];
    return unlocked.includes(themeId);
  }

  function syncThemeSwatchTooltips() {
    dom.themeSwatches.forEach((swatch) => {
      const key = swatch.dataset.themeChoice;
      const isPrestige = swatch.dataset.prestige === 'true';
      const unlocked = isThemeUnlocked(key);
      swatch.classList.toggle('is-locked', isPrestige && !unlocked);

      const baseLabel = I18n.t('header.themes.' + key);
      const fullLabel =
        isPrestige && !unlocked
          ? baseLabel + ' — ' + I18n.t('header.themeUnlockReq.' + key)
          : baseLabel;
      swatch.title = fullLabel;
      swatch.setAttribute('aria-label', fullLabel);
    });
  }

  function closeMobileThemePicker() {
    if (!dom.themeControlWrap || !dom.themeMobileToggle) return;
    dom.themeControlWrap.classList.remove('is-open');
    dom.themeMobileToggle.setAttribute('aria-expanded', 'false');
  }

  function applyTheme(theme) {
    const requested = theme || 'cyan';
    if (Storage.PRESTIGE_THEMES.includes(requested) && appState.playerProgress && !isThemeUnlocked(requested)) {
      closeMobileThemePicker();
      showInfoToast(
        I18n.t('header.themeLockedTitle'),
        I18n.t('header.themeUnlockReq.' + requested),
        true
      );
      return;
    }

    const normalized = Storage.saveTheme(requested);
    appState.currentTheme = normalized;
    document.documentElement.dataset.theme = normalized;

    if (dom.themeMobileDot) {
      dom.themeMobileDot.className = 'theme-mobile-dot swatch-' + normalized;
    }

    dom.themeSwatches.forEach((swatch) => {
      const isCurrent = swatch.dataset.themeChoice === normalized;
      swatch.classList.toggle('active', isCurrent);
      swatch.setAttribute('aria-pressed', String(isCurrent));
    });

    closeMobileThemePicker();
  }

  // ---------------------------------------------------------------------------
  // Chronos Stars: 24h Open-Page Activity Engine & 60s Catch Window
  // ---------------------------------------------------------------------------

  function formatDurationHMS(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return (
      String(hrs).padStart(2, '0') +
      ':' +
      String(mins).padStart(2, '0') +
      ':' +
      String(secs).padStart(2, '0')
    );
  }

  function formatElapsedHMS(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return (
      String(hrs).padStart(2, '0') +
      ':' +
      String(mins).padStart(2, '0') +
      ':' +
      String(secs).padStart(2, '0')
    );
  }

  function getStarShortKey(tierId) {
    return 'stars.short' + tierId.charAt(0).toUpperCase() + tierId.slice(1);
  }

  function initStarScheduleGrid() {
    dom.starScheduleGrid.innerHTML = '';
    dom.starSlots = Object.create(null);

    Storage.STAR_TIERS.forEach((tier) => {
      const slot = document.createElement('div');
      slot.className = 'star-slot star-' + tier.id;
      slot.dataset.starSlot = tier.id;

      const top = document.createElement('div');
      top.className = 'star-slot-top';

      const ident = document.createElement('span');
      ident.className = 'star-slot-ident';

      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('class', 'star-slot-svg');
      svg.setAttribute('aria-hidden', 'true');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', STAR_SVG_PATH);
      svg.appendChild(path);

      const nameEl = document.createElement('span');
      nameEl.className = 'star-slot-name';

      ident.appendChild(svg);
      ident.appendChild(nameEl);

      const tagEl = document.createElement('span');
      tagEl.className = 'star-slot-tag tag-hours';

      top.appendChild(ident);
      top.appendChild(tagEl);

      const timeEl = document.createElement('div');
      timeEl.className = 'star-slot-time';
      timeEl.textContent = '--:--:--';

      const bar = document.createElement('div');
      bar.className = 'star-slot-bar';
      const barFill = document.createElement('span');
      barFill.className = 'star-slot-bar-fill';
      bar.appendChild(barFill);

      slot.appendChild(top);
      slot.appendChild(timeEl);
      slot.appendChild(bar);
      dom.starScheduleGrid.appendChild(slot);

      dom.starSlots[tier.id] = {
        slot,
        nameEl,
        tagEl,
        timeEl,
        barFill,
      };
    });
  }

  function formatStarCatchRemaining(remMs) {
    const totalSec = Math.max(0, Math.ceil(remMs / 1000));
    if (totalSec > 60) {
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
    }
    return totalSec + 's';
  }

  function renderStarSchedule(now) {
    const cycle = appState.activityCycle;
    if (!cycle) return;

    const activeStar = cycle.activeStar && now < cycle.activeStar.expiresAt ? cycle.activeStar : null;
    const hoursShort = I18n.t('stars.hoursShort');

    // Determine the very next upcoming daily star (or Rhodium if all 4 daily stars have spawned today)
    let nextUpcomingId = null;
    for (let i = 0; i < Storage.STAR_TIERS.length; i++) {
      const tier = Storage.STAR_TIERS[i];
      if (!cycle.spawnedInCycle[tier.id]) {
        nextUpcomingId = tier.id;
        break;
      }
    }

    for (let i = 0; i < Storage.STAR_TIERS.length; i++) {
      const tier = Storage.STAR_TIERS[i];
      const refs = dom.starSlots[tier.id];
      if (!refs) continue;

      const isRhodium = tier.id === 'rhodium';
      const prevThreshold = isRhodium || i === 0 ? 0 : Storage.STAR_TIERS[i - 1].thresholdMs;
      const trackElapsedMs = isRhodium ? cycle.rhodiumElapsedMs || 0 : cycle.elapsedMs || 0;
      const isLive = Boolean(activeStar && activeStar.type === tier.id);
      const isSpawned = Boolean(cycle.spawnedInCycle[tier.id]);
      const isCaught = Boolean(cycle.caughtInCycle && cycle.caughtInCycle[tier.id]);
      const isNext = !isLive && tier.id === nextUpcomingId;

      refs.nameEl.textContent = I18n.t(getStarShortKey(tier.id));
      refs.slot.title = isRhodium
        ? I18n.t('stars.rhodiumTooltip')
        : I18n.t('stars.' + tier.id) +
          ' (' +
          I18n.t('stars.tooltipSuffix') +
          ' ' +
          tier.hours +
          ' ' +
          hoursShort +
          ')';

      refs.slot.classList.toggle('is-live', isLive);
      refs.slot.classList.toggle('is-next', isNext);
      refs.slot.classList.toggle('is-done', !isLive && isSpawned);
      refs.slot.classList.toggle('is-caught', !isLive && isSpawned && isCaught);
      refs.slot.classList.toggle('is-missed', !isLive && isSpawned && !isCaught);

      if (isLive) {
        const remMs = Math.max(0, activeStar.expiresAt - now);
        const totalWindowMs =
          activeStar.durationMs ||
          (isRhodium ? Storage.RHODIUM_DURATION_MS : Storage.STAR_DURATION_MS);
        const pct = Math.min(100, Math.max(0, (remMs / totalWindowMs) * 100));
        refs.tagEl.className = 'star-slot-tag tag-live';
        refs.tagEl.textContent = I18n.t('stars.liveBadge');
        refs.timeEl.textContent = formatStarCatchRemaining(remMs);
        refs.barFill.style.width = pct.toFixed(1) + '%';
      } else if (!isSpawned) {
        const remMs = Math.max(0, tier.thresholdMs - trackElapsedMs);
        refs.timeEl.textContent = formatDurationHMS(remMs);

        if (isNext) {
          refs.tagEl.className = 'star-slot-tag tag-next';
          refs.tagEl.textContent = I18n.t('stars.nextBadge');
          const segLen = Math.max(1, tier.thresholdMs - prevThreshold);
          const segProgress = Math.min(
            100,
            Math.max(0, ((trackElapsedMs - prevThreshold) / segLen) * 100)
          );
          refs.barFill.style.width = segProgress.toFixed(1) + '%';
        } else {
          refs.tagEl.className = 'star-slot-tag tag-hours';
          refs.tagEl.textContent = isRhodium
            ? I18n.t('stars.rhodiumTotalTag')
            : tier.hours + 'h';
          const totalPct = Math.min(100, Math.max(0, (trackElapsedMs / tier.thresholdMs) * 100));
          refs.barFill.style.width = totalPct.toFixed(1) + '%';
        }
      } else {
        refs.tagEl.className = 'star-slot-tag tag-hours';
        refs.tagEl.textContent = isRhodium ? I18n.t('stars.rhodiumTotalTag') : tier.hours + 'h';
        refs.timeEl.textContent = isCaught
          ? '✓ ' + I18n.t('stars.caughtShort')
          : I18n.t('stars.missedShort');
        refs.barFill.style.width = isCaught ? '100%' : '0%';
      }
    }
  }

  function renderChronosStarUI(now) {
    const cycle = appState.activityCycle;
    if (!cycle) return;

    // Top activity pill shows today's open-page duration (resets at 00:00 MEZ/MESZ)
    dom.activityClock.textContent = formatElapsedHMS(cycle.elapsedMs || 0);
    renderStarSchedule(now);

    const star = cycle.activeStar;
    if (!star || now >= star.expiresAt) {
      dom.chronosStarDock.classList.add('hidden');
      updateDocumentTitle(now);
      return;
    }

    const totalWindowMs =
      star.durationMs ||
      (star.type === 'rhodium' ? Storage.RHODIUM_DURATION_MS : Storage.STAR_DURATION_MS);
    const remainingMs = Math.max(0, star.expiresAt - now);
    const ratioRemaining = Math.min(1, remainingMs / totalWindowMs);
    const starLabel = I18n.t('stars.' + star.type);

    dom.chronosStarBtn.className = 'chronos-star-btn star-' + star.type;
    dom.chronosStarName.textContent = starLabel;
    dom.chronosStarCountdown.textContent = formatStarCatchRemaining(remainingMs);
    dom.starRingProgress.style.strokeDashoffset = String(
      STAR_RING_CIRCUMFERENCE * (1 - ratioRemaining)
    );
    dom.chronosStarDock.classList.remove('hidden');
    updateDocumentTitle(now);
  }

  function spawnOrQueueStar(cycle, starType, now, overshootMs) {
    const durationMs =
      starType === 'rhodium' ? Storage.RHODIUM_DURATION_MS : Storage.STAR_DURATION_MS;
    if (cycle.activeStar && now < cycle.activeStar.expiresAt) {
      cycle.queuedStars = Array.isArray(cycle.queuedStars) ? cycle.queuedStars : [];
      if (!cycle.queuedStars.includes(starType) && cycle.activeStar.type !== starType) {
        cycle.queuedStars.push(starType);
      }
      return;
    }
    const spawnedAt = now - Math.min(Math.max(0, overshootMs || 0), durationMs - 1000);
    const expiresAt = spawnedAt + durationMs;
    if (now < expiresAt) {
      cycle.activeStar = {
        type: starType,
        spawnedAt,
        expiresAt,
        durationMs,
        isDevTest: false,
      };
      Extras.playStarSpawnChime(appState.soundEnabled);
    }
  }

  function activateNextQueuedStar(cycle, now) {
    if (cycle.activeStar && now < cycle.activeStar.expiresAt) return false;
    if (!Array.isArray(cycle.queuedStars) || cycle.queuedStars.length === 0) return false;
    const nextType = cycle.queuedStars.shift();
    if (!nextType) return false;
    spawnOrQueueStar(cycle, nextType, now, 0);
    return true;
  }

  function tickActivityEngine(options) {
    const fromBoost = Boolean(options && options.fromBoost);
    const cycle = appState.activityCycle;
    if (!cycle) return;

    const now = Date.now();
    const delta = Math.max(0, now - appState.runtimeLastTickAt);
    appState.runtimeLastTickAt = now;

    // 0. Check MEZ/MESZ midnight rollover for the daily track (Iron, Copper, Silver, Gold)
    //    If a daily star's 60s window is mid-flight across 00:00, let it finish before resetting!
    const todayKey = Storage.getLocalDateKey();
    let shouldPersist = now - appState.lastCyclePersistAt >= 5000;

    if (cycle.cycleDate !== todayKey) {
      const dailyStarCurrentlyLive = Boolean(
        cycle.activeStar && cycle.activeStar.type !== 'rhodium' && now < cycle.activeStar.expiresAt
      );
      if (!dailyStarCurrentlyLive) {
        cycle.cycleDate = todayKey;
        cycle.elapsedMs = 0;
        cycle.spawnedInCycle.iron = false;
        cycle.spawnedInCycle.copper = false;
        cycle.spawnedInCycle.silver = false;
        cycle.spawnedInCycle.gold = false;
        cycle.caughtInCycle.iron = false;
        cycle.caughtInCycle.copper = false;
        cycle.caughtInCycle.silver = false;
        cycle.caughtInCycle.gold = false;
        if (Array.isArray(cycle.queuedStars)) {
          cycle.queuedStars = cycle.queuedStars.filter((t) => t === 'rhodium');
        }
        shouldPersist = true;
      }
    }

    // Both tracks count whenever the page stays open (foreground or background)
    cycle.elapsedMs = (cycle.elapsedMs || 0) + delta;
    // Pause Rhodium's 24h accumulator while Rhodium is already live/queued awaiting click
    if (!cycle.spawnedInCycle.rhodium) {
      cycle.rhodiumElapsedMs = Math.min(
        Storage.CYCLE_DURATION_MS,
        (cycle.rhodiumElapsedMs || 0) + delta
      );
    }
    cycle.lastHeartbeatAt = now;

    // Accumulate cumulative active online time for player stats profile
    appState.pendingActiveTimeMs += delta;
    if (now - appState.lastActivePersistAt >= 15000 && appState.pendingActiveTimeMs > 0) {
      const chunk = appState.pendingActiveTimeMs;
      appState.pendingActiveTimeMs = 0;
      appState.lastActivePersistAt = now;
      if (appState.localUser) {
        Storage.recordActiveTime(appState.localUser.userId, chunk);
      }
    }

    // 1. Check if active star expired (60s for daily stars, 10 min for Rhodium)
    if (cycle.activeStar && now >= cycle.activeStar.expiresAt) {
      const expiredType = cycle.activeStar.type;
      cycle.activeStar = null;
      shouldPersist = true;

      if (expiredType === 'rhodium') {
        // Rhodium missed after 10 min -> restart cross-day 24h Rhodium counter from 00:00:00
        cycle.rhodiumElapsedMs = 0;
        cycle.spawnedInCycle.rhodium = false;
        cycle.caughtInCycle.rhodium = false;
        showInfoToast('stars.missedTitle', 'stars.missedRhodiumBody');
      } else {
        showInfoToast('stars.missedTitle', 'stars.missedBody');
      }

      activateNextQueuedStar(cycle, now);
    }

    // 2. Check each star threshold:
    //    - Iron (1h), Copper (3h), Silver (6h), Gold (12h) against today's MEZ/MESZ elapsedMs
    //    - Rhodium (24h) against cross-day cumulative rhodiumElapsedMs
    for (let i = 0; i < Storage.STAR_TIERS.length; i++) {
      const tier = Storage.STAR_TIERS[i];
      if (!cycle.spawnedInCycle[tier.id]) {
        const trackElapsed = tier.id === 'rhodium' ? cycle.rhodiumElapsedMs : cycle.elapsedMs;
        const remainingToSpawnMs = tier.thresholdMs - trackElapsed;

        // Play short acoustic countdown beep once per second for the final 3 seconds (3, 2, 1)
        if (remainingToSpawnMs > 0 && remainingToSpawnMs <= 3000) {
          const secLeft = Math.ceil(remainingToSpawnMs / 1000);
          if (secLeft >= 1 && secLeft <= 3) {
            const beepKey = tier.id + '_' + secLeft;
            if (appState.lastCountdownBeepKey !== beepKey) {
              appState.lastCountdownBeepKey = beepKey;
              Extras.playCountdownBeep(secLeft, appState.soundEnabled);
            }
          }
        }

        if (trackElapsed >= tier.thresholdMs) {
          cycle.spawnedInCycle[tier.id] = true;
          appState.lastCountdownBeepKey = null;
          const overshootMs = fromBoost ? 0 : trackElapsed - tier.thresholdMs;
          spawnOrQueueStar(cycle, tier.id, now, overshootMs);
          shouldPersist = true;
        }
      }
    }

    if (shouldPersist) {
      Storage.saveActivityCycle(cycle);
      appState.lastCyclePersistAt = now;
    }

    renderChronosStarUI(now);
  }

  async function handleStarCatch() {
    if (appState.starCatchBusy) return;
    const cycle = appState.activityCycle;
    if (!cycle || !cycle.activeStar) return;

    const now = Date.now();
    if (now >= cycle.activeStar.expiresAt) {
      tickActivityEngine();
      return;
    }

    appState.starCatchBusy = true;
    try {
      const caughtStar = cycle.activeStar;
      const actor = getActiveActor();
      const result = await Storage.registerStarCatch({
        userId: actor.userId,
        userName: actor.name,
        starType: caughtStar.type,
      });

      if (!result.success) {
        if (result.errorType) handleFirebaseError(result.errorType);
        return;
      }

      cycle.activeStar = null;

      if (caughtStar.type === 'rhodium') {
        // Rhodium caught! Restart the independent cross-day 24h Rhodium counter from 00:00:00
        cycle.rhodiumElapsedMs = 0;
        cycle.spawnedInCycle.rhodium = false;
        cycle.caughtInCycle.rhodium = false;
      } else if (!caughtStar.isDevTest) {
        cycle.caughtInCycle = cycle.caughtInCycle || {};
        cycle.caughtInCycle[caughtStar.type] = true;
      }

      activateNextQueuedStar(cycle, Date.now());
      Storage.saveActivityCycle(cycle);
      appState.lastCyclePersistAt = Date.now();

      renderChronosStarUI(Date.now());
      await refreshAllData();

      const starName = I18n.t('stars.' + caughtStar.type);
      if (result.newlyUnlockedThemes && result.newlyUnlockedThemes.length > 0) {
        const themeName = I18n.t('header.themes.' + result.newlyUnlockedThemes[0]);
        showInfoToast(
          '✨ ' + I18n.t('header.themeUnlockedTitle'),
          themeName + ' (' + starName + ')',
          true
        );
      } else {
        showInfoToast(
          '★ ' + I18n.t('stars.caughtTitle'),
          starName + ' ' + I18n.t('stars.caughtBody'),
          true
        );
      }
    } finally {
      appState.starCatchBusy = false;
    }
  }

  function startActivityEngine() {
    appState.activityCycle = Storage.getActivityCycle();
    appState.runtimeLastTickAt = Date.now();
    appState.lastCyclePersistAt = Date.now();

    // Clear any stale expired star from an earlier closed session before ticking
    if (
      appState.activityCycle.activeStar &&
      Date.now() >= appState.activityCycle.activeStar.expiresAt
    ) {
      appState.activityCycle.activeStar = null;
      Storage.saveActivityCycle(appState.activityCycle);
    }

    renderChronosStarUI(Date.now());

    if (appState.activityIntervalId) {
      clearInterval(appState.activityIntervalId);
    }
    appState.activityIntervalId = setInterval(tickActivityEngine, 250);

    document.addEventListener('visibilitychange', () => {
      tickActivityEngine();
    });

    window.addEventListener('beforeunload', () => {
      if (appState.activityCycle) {
        Storage.saveActivityCycle(appState.activityCycle);
      }
      if (appState.localUser && appState.pendingActiveTimeMs > 0) {
        Storage.recordActiveTime(appState.localUser.userId, appState.pendingActiveTimeMs);
        appState.pendingActiveTimeMs = 0;
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Cooldown Visuals (1s standard / 5s celebration)
  // ---------------------------------------------------------------------------

  function resetButtonReadyState() {
    dom.clickBtn.disabled = false;
    dom.clickBtn.classList.remove('is-celebration');
    dom.clickBtnLabel.textContent = I18n.t('hero.clickButton');
    dom.clickBtnSub.textContent = I18n.t('hero.clickHint');
    dom.btnRingProgress.style.strokeDashoffset = '0';
    dom.btnProgressBar.style.width = '0%';
  }

  function stopCooldownAnimation() {
    if (appState.cooldown.rafId) {
      cancelAnimationFrame(appState.cooldown.rafId);
      appState.cooldown.rafId = null;
    }
    appState.cooldown.endTime = 0;
    appState.cooldown.totalMs = 0;
    appState.cooldown.isCelebration = false;
    resetButtonReadyState();
  }

  function startCooldownAnimation(remainingMs, totalMs, isCelebration) {
    if (appState.cooldown.rafId) {
      cancelAnimationFrame(appState.cooldown.rafId);
      appState.cooldown.rafId = null;
    }

    if (remainingMs <= 0) {
      resetButtonReadyState();
      return;
    }

    appState.cooldown.endTime = Date.now() + remainingMs;
    appState.cooldown.totalMs = Math.max(totalMs || remainingMs, 100);
    appState.cooldown.isCelebration = Boolean(isCelebration);

    dom.clickBtn.disabled = true;
    dom.clickBtn.classList.toggle('is-celebration', appState.cooldown.isCelebration);

    function frame() {
      const leftMs = appState.cooldown.endTime - Date.now();
      if (leftMs <= 0) {
        const wasCelebration = appState.cooldown.isCelebration;
        stopCooldownAnimation();
        if (wasCelebration && appState.activeCelebration) {
          hideCelebration();
        }
        return;
      }

      const ratioRemaining = Math.min(1, Math.max(0, leftMs / appState.cooldown.totalMs));
      const ratioElapsed = 1 - ratioRemaining;
      const secs = (leftMs / 1000).toFixed(1) + 's';

      // Ring fills smoothly back to ready; bottom bar sweeps from 0% to 100%
      dom.btnRingProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE * ratioRemaining);
      dom.btnProgressBar.style.width = (ratioElapsed * 100).toFixed(1) + '%';

      if (appState.cooldown.isCelebration) {
        dom.clickBtnLabel.textContent = I18n.t('hero.celebrationWait') + ' · ' + secs;
        dom.clickBtnSub.textContent = I18n.t('celebration.cooldownNote');

        if (appState.activeCelebration) {
          dom.celebrationCountdownText.textContent =
            I18n.t('celebration.cooldownNote') + ': ' + secs;
          dom.celebrationBarFill.style.width = (ratioRemaining * 100).toFixed(1) + '%';
        }
      } else {
        dom.clickBtnLabel.textContent = I18n.t('hero.cooldownWait') + ' ' + secs;
        dom.clickBtnSub.textContent = I18n.t('hero.clickHint');
      }

      appState.cooldown.rafId = requestAnimationFrame(frame);
    }

    appState.cooldown.rafId = requestAnimationFrame(frame);
  }

  async function syncActiveActorCooldown() {
    const actor = getActiveActor();
    const cd = await Storage.getPlayerCooldown(actor.userId);
    if (cd.remainingMs > 0) {
      startCooldownAnimation(cd.remainingMs, cd.totalMs, cd.isCelebration);
    } else {
      stopCooldownAnimation();
    }
  }

  // ---------------------------------------------------------------------------
  // Firebase Error Handling & Automatic Standby Mode (Spark Plan Protection)
  // ---------------------------------------------------------------------------

  function handleFirebaseError(errorType) {
    if (errorType === 'permission') {
      showInfoToast('hero.errorPermissionTitle', 'hero.errorPermissionBody');
    } else if (errorType === 'quota') {
      showInfoToast('hero.errorQuotaTitle', 'hero.errorQuotaBody');
    } else if (errorType === 'offline') {
      showInfoToast('hero.errorOfflineTitle', 'hero.errorOfflineBody');
    } else {
      showInfoToast('hero.errorGenericTitle', 'hero.errorGenericBody');
    }
  }

  function enterStandbyMode(showBanner) {
    if (appState.idleTimerId) {
      clearTimeout(appState.idleTimerId);
      appState.idleTimerId = null;
    }
    Storage.enterStandby();
    if (showBanner && dom.standbyBanner) {
      dom.standbyBanner.classList.remove('hidden');
    }
    updateDocumentTitle();
  }

  function resetIdleStandbyTimer() {
    if (appState.idleTimerId) {
      clearTimeout(appState.idleTimerId);
    }
    if (document.visibilityState === 'hidden') return;
    appState.idleTimerId = setTimeout(() => {
      enterStandbyMode(true);
    }, IDLE_STANDBY_MS);
  }

  function wakeFromStandby(options) {
    const opts = options || {};
    const wasStandby = Storage.isStandby();
    Storage.exitStandby();
    if (dom.standbyBanner) {
      dom.standbyBanner.classList.add('hidden');
    }
    updateDocumentTitle();
    resetIdleStandbyTimer();
    if (wasStandby || opts.forceRefresh) {
      const now = Date.now();
      if (now - appState.lastForegroundRefreshAt >= 1500) {
        appState.lastForegroundRefreshAt = now;
        // Always refresh tiny 8-byte /state/c immediately; refresh 50-item lists only after real standby or cache expiry
        refreshAllData({ force: wasStandby, forceCounter: true }).catch(() => {});
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Data Loading & Click Handling
  // ---------------------------------------------------------------------------

  async function refreshAllData(options) {
    const opts = options || {};
    const force = Boolean(opts.force);
    const forceCounter = Boolean(opts.forceCounter);
    try {
      const [counterState, hofResult, leaderboardData, playerProgress] = await Promise.all([
        Storage.getCounterState({ force: force || forceCounter }),
        Storage.getHallOfFame({ rarity: appState.hofRarityFilter, force }),
        Storage.getLeaderboard({ currentUserId: appState.localUser.userId, force }),
        Storage.getPlayerProgress(appState.localUser.userId),
      ]);

      const highlights = await Storage.getHighlights();

      // Compute true total Hall of Fame count across ALL players (including < 42 clicks)
      const sumPlayerHits =
        typeof leaderboardData.allPlayersHofSum === 'number'
          ? leaderboardData.allPlayersHofSum
          : (leaderboardData.topPlayers || []).reduce(
              (acc, p) => acc + (Number(p.hofCount) || 0),
              0
            );
      const totalHoFCount = Math.max(hofResult.totalLoaded, sumPlayerHits);
      const totalHoFHasMore = Boolean(
        hofResult.hasMore && (leaderboardData.totalFetchedPlayers || 0) >= 50
      );

      appState.counterState = {
        ...counterState,
        totalHoFCount,
        totalHoFHasMore,
      };
      appState.hofEntries = hofResult.entries;
      appState.hofTotalLoaded = hofResult.totalLoaded;
      appState.hofHasMore = hofResult.hasMore;
      appState.leaderboardData = leaderboardData;
      appState.highlights = highlights;
      appState.playerProgress = playerProgress;

      syncThemeSwatchTooltips();
      // If an admin renamed this player in Firebase (locked: true), sync header input immediately
      if (
        leaderboardData.currentUserStats &&
        leaderboardData.currentUserStats.nameLocked &&
        leaderboardData.currentUserStats.name &&
        leaderboardData.currentUserStats.name !== appState.localUser.name
      ) {
        appState.localUser.name = leaderboardData.currentUserStats.name;
        dom.playerNameInput.value = appState.localUser.name;
        dismissNameHint();
      }
      renderCounterAndStats();
      renderHallOfFame();
      renderLeaderboard();
      renderRulesOverview();
      renderProgressTab();
    } catch (err) {
      handleFirebaseError(
        err && err.code && String(err.code).toLowerCase().includes('permission')
          ? 'permission'
          : !navigator.onLine
            ? 'offline'
            : 'unknown'
      );
    }
  }

  function triggerCounterFlash(rarity) {
    dom.globalCounter.classList.remove(
      'tick-pop',
      'hit-bronze',
      'hit-silver',
      'hit-gold',
      'hit-legendary'
    );
    // Force reflow so rapid animations restart cleanly
    void dom.globalCounter.offsetWidth;
    dom.globalCounter.classList.add('tick-pop');
    if (rarity) {
      dom.globalCounter.classList.add('hit-' + rarity);
    }

    setTimeout(() => {
      dom.globalCounter.classList.remove('tick-pop');
    }, 170);

    if (rarity) {
      setTimeout(() => {
        dom.globalCounter.classList.remove('hit-' + rarity);
      }, 2400);
    }
  }

  async function handleClick() {
    if (appState.clickBusy || dom.clickBtn.disabled) return;
    wakeFromStandby();
    appState.clickBusy = true;

    try {
      const actor = getActiveActor();
      const result = await Storage.registerClick({
        userId: actor.userId,
        userName: actor.name,
      });

      if (!result.success) {
        if (result.reason === 'cooldown') {
          startCooldownAnimation(result.remainingMs, result.totalMs, result.isCelebration);
        } else if (result.errorType) {
          handleFirebaseError(result.errorType);
        }
        return;
      }

      await refreshAllData({
        force: Boolean(result.justQualifiedLeaderboard),
      });
      triggerCounterFlash(result.rarity);

      // Audio & Particle feedback
      if (result.hofEntry) {
        Extras.playRarityChord(result.rarity, result.isCombo, appState.soundEnabled);
        Extras.burstParticles(result.rarity, result.isCombo, appState.fxEnabled, dom.globalCounter);
      } else {
        Extras.playClickTick(appState.soundEnabled);
        if (result.luckyHitEnding) {
          Extras.playLuckySpark(appState.soundEnabled);
          Extras.burstParticles('lucky', false, appState.fxEnabled, dom.globalCounter);
        }
      }

      if (result.hofEntry) {
        showCelebration({
          number: result.number,
          ruleIds: result.matchedRuleIds,
          rarity: result.rarity,
          isCombo: result.isCombo,
          batonOverwrote99: result.batonOverwrote99,
          baton99Details: result.baton99Details,
          batonBlocked01: result.batonBlocked01,
          hofEntry: result.hofEntry,
        });
        // Politely re-ask default-name players once after their first Hall of Fame milestone
        if (
          appState.playerProgress &&
          appState.playerProgress.hofCount <= 1 &&
          !Storage.hasCustomizedName(appState.localUser.name)
        ) {
          setTimeout(() => maybeReaskNameHintOnMilestone(), 5300);
        }
      } else if (result.justQualifiedLeaderboard) {
        showInfoToast('leaderboard.qualToastTitle', 'leaderboard.qualToastBody');
        setTimeout(() => maybeReaskNameHintOnMilestone(), 1200);
      } else if (result.batonBlocked01) {
        showInfoToast('batonNotice.blocked01Title', 'batonNotice.blocked01Body');
      } else if (result.luckyHitEnding) {
        showInfoToast(
          I18n.t('progressView.luckyHitToastTitle'),
          I18n.t('progressView.luckyHitToastBody')
            .replace('{end}', result.luckyHitEnding)
            .replace('{n}', I18n.formatNumber(result.number)),
          true
        );
      } else if (result.assistFor) {
        showInfoToast(
          I18n.t('progressView.assistToastTitle'),
          I18n.t('progressView.assistToastBody').replace(
            '{n}',
            I18n.formatNumber(result.assistFor.nextNumber)
          ),
          true
        );
      } else if (result.unlockedEventBadge) {
        showInfoToast(
          result.unlockedEventBadge.icon + ' ' + I18n.t('progressView.eventUnlockedTitle'),
          I18n.t('progressView.events.' + result.unlockedEventBadge.id + '.name'),
          true
        );
      } else if (result.reachedWorldEra) {
        showInfoToast(
          '🌍 ' + I18n.t('progressView.eraUnlockedToastTitle'),
          I18n.t('progressView.eraUnlockedToastBody').replace(
            '{n}',
            I18n.formatNumber(result.reachedWorldEra)
          ),
          true
        );
      } else if (result.newlyUnlockedThemes && result.newlyUnlockedThemes.length > 0) {
        showInfoToast(
          '✨ ' + I18n.t('header.themeUnlockedTitle'),
          I18n.t('header.themes.' + result.newlyUnlockedThemes[0]),
          true
        );
      } else if (result.reachedClickMilestone) {
        const fact = I18n.t('progressView.milestoneFacts.' + result.reachedClickMilestone);
        showInfoToast('🎯 ' + I18n.t('progressView.milestoneToastTitle'), fact, true);
      } else if (result.newlyCompletedQuests && result.newlyCompletedQuests.length > 0) {
        const qKeyMap = {
          clicks: 'progressView.questClicksTitle',
          hits: 'progressView.questHitTitle',
          stars: 'progressView.questStarTitle',
        };
        showInfoToast(
          '✓ ' + I18n.t('progressView.questDoneToastTitle'),
          I18n.t(qKeyMap[result.newlyCompletedQuests[0]] || 'progressView.questClicksTitle'),
          true
        );
      }

      // If a prestige theme or World Era unlocked alongside a special number, also show toast right after or note it
      if (result.hofEntry && result.newlyUnlockedThemes && result.newlyUnlockedThemes.length > 0) {
        const names = result.newlyUnlockedThemes
          .map((tid) => I18n.t('header.themes.' + tid))
          .join(', ');
        setTimeout(() => {
          showInfoToast('✨ ' + I18n.t('header.themeUnlockedTitle'), names, true);
        }, 1200);
      } else if (result.hofEntry && result.reachedWorldEra) {
        setTimeout(() => {
          showInfoToast(
            '🌍 ' + I18n.t('progressView.eraUnlockedToastTitle'),
            I18n.t('progressView.eraUnlockedToastBody').replace(
              '{n}',
              I18n.formatNumber(result.reachedWorldEra)
            ),
            true
          );
        }, 1200);
      }

      startCooldownAnimation(result.cooldownMs, result.cooldownMs, result.isCelebration);
    } finally {
      appState.clickBusy = false;
    }
  }

  // ---------------------------------------------------------------------------
  // Event Binding
  // ---------------------------------------------------------------------------

  function switchLanguage(lang) {
    const normalized = Storage.saveLanguage(lang);
    I18n.setLanguage(normalized);
    // Clear ?lang= query param so a subsequent reload keeps the user's newly picked language
    try {
      if (global.location && global.location.search && global.history && global.history.replaceState) {
        const params = new URLSearchParams(global.location.search);
        if (params.has('lang')) {
          params.delete('lang');
          const nextSearch = params.toString();
          const nextUrl =
            global.location.pathname +
            (nextSearch ? '?' + nextSearch : '') +
            (global.location.hash || '');
          global.history.replaceState(null, '', nextUrl);
        }
      }
    } catch (_err) {
      // ignore history errors
    }
    applyStaticTranslations();
    renderCounterAndStats();
    renderHallOfFame();
    renderLeaderboard();
    renderRulesOverview();
    renderProgressTab();
    if (appState.activeCelebration) {
      renderCelebrationContent();
    }
    if (appState.activeRuleInfo) {
      renderRuleInfoModal();
    }
    if (appState.helpModalOpen) {
      renderHelpModal();
    }
    if (appState.changelogModalOpen) {
      renderChangelogModal();
    }
    if (appState.activeInfoToast && !dom.infoToast.classList.contains('hidden')) {
      if (!appState.activeInfoToast.isRaw) {
        dom.infoToastTitle.textContent = I18n.t(appState.activeInfoToast.titleKey);
        dom.infoToastBody.textContent = I18n.t(appState.activeInfoToast.bodyKey);
      } else {
        hideInfoToast();
      }
    }
    renderChronosStarUI(Date.now());
    if (appState.cooldown.endTime <= Date.now()) {
      resetButtonReadyState();
    }
  }

  function formatNameCooldownDuration(ms) {
    const totalMins = Math.max(1, Math.ceil(ms / 60000));
    const days = Math.floor(totalMins / (60 * 24));
    const hours = Math.floor((totalMins % (60 * 24)) / 60);
    const mins = totalMins % 60;
    const isDe = I18n.getLanguage() === 'de';

    if (days > 0) {
      const dLabel = isDe ? (days === 1 ? 'Tag' : 'Tagen') : days === 1 ? 'day' : 'days';
      const hLabel = isDe ? 'Std.' : 'h';
      return hours > 0 ? days + ' ' + dLabel + ', ' + hours + ' ' + hLabel : days + ' ' + dLabel;
    }
    if (hours > 0) {
      const hLabel = isDe ? 'Std.' : 'h';
      const mLabel = isDe ? 'Min.' : 'm';
      return mins > 0 ? hours + ' ' + hLabel + ', ' + mins + ' ' + mLabel : hours + ' ' + hLabel;
    }
    return mins + ' ' + (isDe ? 'Min.' : 'min');
  }

  async function commitPlayerName() {
    const raw = dom.playerNameInput.value;
    const trimmed = String(raw || '').replace(/\s+/g, ' ').trim().slice(0, 20);
    if (!trimmed || trimmed === appState.localUser.name) {
      dom.playerNameInput.value = appState.localUser.name;
      return;
    }
    const updated = await Storage.updatePlayerName(appState.localUser.userId, trimmed);
    if (updated.locked) {
      appState.localUser.name = updated.name;
      dom.playerNameInput.value = updated.name;
      showInfoToast('header.nameLockedTitle', 'header.nameLockedBody');
      return;
    }

    if (updated.inappropriate) {
      dom.playerNameInput.value = appState.localUser.name;
      showInfoToast('header.nameBlockedTitle', 'header.nameBlockedBody');
      return;
    }

    if (updated.cooldown) {
      dom.playerNameInput.value = appState.localUser.name;
      const waitText = formatNameCooldownDuration(updated.remainingMs);
      const bodyMsg = I18n.t('header.nameCooldownBody')
        .replace('{time}', waitText)
        .replace(/\.\.$/, '.');
      showInfoToast(I18n.t('header.nameCooldownTitle'), bodyMsg, true);
      return;
    }

    if (updated.taken) {
      dom.playerNameInput.value = appState.localUser.name;
      showInfoToast(
        I18n.t('header.nameTakenTitle'),
        I18n.t('header.nameTakenBody').replace('{name}', updated.attemptedName || trimmed),
        true
      );
      return;
    }

    if (updated.errorType) {
      dom.playerNameInput.value = appState.localUser.name;
      handleFirebaseError(updated.errorType);
      return;
    }

    appState.localUser.name = updated.name;
    dom.playerNameInput.value = updated.name;

    dom.nameSavedIndicator.textContent = I18n.t('header.nameSaved');
    dom.nameSavedIndicator.classList.add('visible');
    if (appState.nameSavedBadgeTimer) clearTimeout(appState.nameSavedBadgeTimer);
    appState.nameSavedBadgeTimer = setTimeout(() => {
      dom.nameSavedIndicator.classList.remove('visible');
    }, 1600);

    await refreshAllData({ force: true });
  }

  function bindEvents() {
    // Central click button, Chronos Star catcher, and Standby resume banner
    dom.clickBtn.addEventListener('click', handleClick);
    dom.chronosStarBtn.addEventListener('click', handleStarCatch);
    if (dom.standbyBanner) {
      dom.standbyBanner.addEventListener('click', wakeFromStandby);
    }

    // Automatic Standby on tab hidden / 3-min inactivity + immediate live refresh on foreground return
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        enterStandbyMode(false);
      } else {
        wakeFromStandby({ forceRefresh: true });
      }
    });

    window.addEventListener('focus', () => {
      if (document.visibilityState === 'visible') {
        wakeFromStandby({ forceRefresh: true });
      }
    });

    window.addEventListener('pageshow', () => {
      if (document.visibilityState === 'visible') {
        wakeFromStandby({ forceRefresh: true });
      }
    });

    const onUserInteraction = () => {
      if (Storage.isStandby()) {
        wakeFromStandby();
      } else {
        resetIdleStandbyTimer();
      }
    };
    document.addEventListener('pointerdown', onUserInteraction, { passive: true });
    document.addEventListener('keydown', onUserInteraction, { passive: true });

    // Spacebar shortcut when not typing in an input + Escape to close modals & toasts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMobileThemePicker();
        if (appState.changelogModalOpen) {
          closeChangelogModal();
        }
        if (appState.helpModalOpen) {
          closeHelpModal();
        }
        if (appState.activeRuleInfo) {
          closeRuleInfoModal();
        }
        hideInfoToast();
        dismissNameHint(true);
        return;
      }
      if (e.code !== 'Space' && e.key !== ' ') return;
      if (appState.activeRuleInfo || appState.helpModalOpen || appState.changelogModalOpen) return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'SELECT') {
        return;
      }
      e.preventDefault();
      handleClick();
    });

    // Rule info modal closing
    dom.ruleModalClose.addEventListener('click', closeRuleInfoModal);
    dom.ruleInfoModal.addEventListener('click', (e) => {
      if (e.target === dom.ruleInfoModal) {
        closeRuleInfoModal();
      }
    });

    // Help / Guide modal opening & closing
    if (dom.helpOpenBtn) {
      dom.helpOpenBtn.addEventListener('click', openHelpModal);
    }
    if (dom.helpModalClose) {
      dom.helpModalClose.addEventListener('click', closeHelpModal);
    }
    if (dom.helpModalDone) {
      dom.helpModalDone.addEventListener('click', closeHelpModal);
    }
    if (dom.helpModal) {
      dom.helpModal.addEventListener('click', (e) => {
        if (e.target === dom.helpModal) {
          closeHelpModal();
        }
      });
    }

    // Version / Changelog modal opening & closing
    if (dom.versionOpenBtn) {
      dom.versionOpenBtn.addEventListener('click', openChangelogModal);
    }
    if (dom.changelogModalClose) {
      dom.changelogModalClose.addEventListener('click', closeChangelogModal);
    }
    if (dom.changelogModalDone) {
      dom.changelogModalDone.addEventListener('click', closeChangelogModal);
    }
    if (dom.changelogModal) {
      dom.changelogModal.addEventListener('click', (e) => {
        if (e.target === dom.changelogModal) {
          closeChangelogModal();
        }
      });
    }

    // Manual close button on bottom info toast
    if (dom.infoToastClose) {
      dom.infoToastClose.addEventListener('click', hideInfoToast);
    }

    // Player name hint: "Namen eingeben" focuses input; "Später" remembers choice across reloads until a milestone
    if (dom.nameHintEdit) {
      dom.nameHintEdit.addEventListener('click', () => {
        dismissNameHint(true);
        dom.playerNameInput.focus();
        dom.playerNameInput.select();
      });
    }
    dom.nameHintClose.addEventListener('click', () => dismissNameHint(true));
    dom.playerNameInput.addEventListener('focus', () => dismissNameHint(true));

    // Unlock Web Audio silently on first user interaction so background-tab alerts work reliably
    const unlockAudioOnce = () => {
      Extras.ensureAudioContext();
    };
    document.addEventListener('pointerdown', unlockAudioOnce, { once: true });
    document.addEventListener('keydown', unlockAudioOnce, { once: true });

    // Mobile Theme Picker toggle + outside-click dismissal
    if (dom.themeMobileToggle && dom.themeControlWrap) {
      dom.themeMobileToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !dom.themeControlWrap.classList.contains('is-open');
        dom.themeControlWrap.classList.toggle('is-open', willOpen);
        dom.themeMobileToggle.setAttribute('aria-expanded', String(willOpen));
      });
      document.addEventListener('click', (e) => {
        if (
          dom.themeControlWrap.classList.contains('is-open') &&
          !dom.themeControlWrap.contains(e.target)
        ) {
          closeMobileThemePicker();
        }
      });
    }

    // Theme color swatches
    dom.themeSwatches.forEach((swatch) => {
      swatch.addEventListener('click', () => {
        applyTheme(swatch.dataset.themeChoice);
      });
    });

    // Sound toggle (click ticks + rarity chords + 3-2-1 alert)
    dom.soundToggleBtn.addEventListener('click', () => {
      appState.soundEnabled = Storage.saveSoundEnabled(!appState.soundEnabled);
      updateSoundToggleUI();
      if (appState.soundEnabled) {
        Extras.playTone(784, 0.09, 0.11, 0);
      }
    });

    // Particle / Confetti FX toggle
    dom.fxToggleBtn.addEventListener('click', () => {
      appState.fxEnabled = Storage.saveFxEnabled(!appState.fxEnabled);
      updateFxToggleUI();
      if (appState.fxEnabled) {
        Extras.burstParticles('silver', false, true, dom.fxToggleBtn);
      }
    });

    // Cameo Mascots (Nova & Piko) toggle — Desktop & Tablet only
    if (dom.mascotToggleBtn) {
      dom.mascotToggleBtn.addEventListener('click', () => {
        const Mascots = global.ZeroToN && global.ZeroToN.Mascots;
        if (!Mascots) return;
        Mascots.setEnabled(!Mascots.isEnabled());
        updateMascotToggleUI();
      });
    }

    // Celebration Share Text / PNG / Engrave buttons
    dom.celebrationShareText.addEventListener('click', async () => {
      if (!appState.activeCelebration || !appState.activeCelebration.hofEntry) return;
      const text = Extras.buildShareText(appState.activeCelebration.hofEntry, I18n, Rules);
      await Extras.copyToClipboard(text);
      showInfoToast('hallOfFame.shareCopiedTitle', 'hallOfFame.shareCopiedBody');
    });

    dom.celebrationSharePng.addEventListener('click', () => {
      if (!appState.activeCelebration || !appState.activeCelebration.hofEntry) return;
      if (Extras.downloadTrophyPng(appState.activeCelebration.hofEntry, I18n, Rules)) {
        showInfoToast('hallOfFame.sharePngDoneTitle', 'hallOfFame.sharePngDoneBody');
      }
    });

    dom.celebrationEngraveBtn.addEventListener('click', async () => {
      if (!appState.activeCelebration || !appState.activeCelebration.hofEntry) return;
      await promptAndSaveEngraving(appState.activeCelebration.hofEntry);
    });

    // Profile Backup & Device Transfer buttons
    dom.backupCopyBtn.addEventListener('click', async () => {
      const backup = await Storage.exportProfileBackup();
      const code = Extras.encodeTransferCode(backup);
      await Extras.copyToClipboard(code);
      showInfoToast('progressView.backupCopiedTitle', 'progressView.backupCopiedBody');
    });

    dom.backupDownloadBtn.addEventListener('click', async () => {
      const backup = await Storage.exportProfileBackup();
      const fname = 'zeroton-backup-' + backup.user.name.replace(/[^a-z0-9_-]/gi, '') + '.json';
      if (Extras.downloadJsonFile(fname, backup)) {
        showInfoToast('progressView.backupExportDoneTitle', 'progressView.backupExportDoneBody');
      }
    });

    dom.backupImportBtn.addEventListener('click', async () => {
      try {
        const decoded = Extras.decodeTransferCode(dom.backupImportInput.value);
        const restored = await Storage.importProfileBackup(decoded);
        appState.localUser = restored.user;
        dom.playerNameInput.value = restored.user.name;
        if (restored.prefs && restored.prefs.lang) {
          I18n.setLanguage(restored.prefs.lang);
        }
        appState.soundEnabled = Storage.getSoundEnabled();
        appState.fxEnabled = Storage.getFxEnabled();
        appState.activityCycle = Storage.getActivityCycle();
        appState.runtimeLastTickAt = Date.now();
        renderChronosStarUI(Date.now());
        await refreshAllData({ force: true });
        applyStaticTranslations();
        applyTheme(Storage.getSavedTheme());
        dom.backupImportInput.value = '';
        showInfoToast('progressView.backupImportOkTitle', 'progressView.backupImportOkBody');
      } catch (_err) {
        showInfoToast('progressView.backupImportErrTitle', 'progressView.backupImportErrBody');
      }
    });

    // Language toggle
    dom.langButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        switchLanguage(btn.dataset.lang);
      });
    });

    // Player name editing (STRICTLY on blur or Enter — never on every keystroke!)
    dom.playerNameInput.addEventListener('blur', () => {
      commitPlayerName();
    });
    dom.playerNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        dom.playerNameInput.blur();
      }
    });

    // Tabs (uses 20s cache — no redundant Firebase downloads on rapid tab switching)
    dom.tabButtons.forEach((btn) => {
      btn.addEventListener('click', async () => {
        const target = btn.dataset.tab;
        appState.activeTab = target;

        dom.tabButtons.forEach((b) => {
          const isTarget = b.dataset.tab === target;
          b.classList.toggle('active', isTarget);
          b.setAttribute('aria-selected', String(isTarget));
        });

        Object.keys(dom.tabPanels).forEach((key) => {
          dom.tabPanels[key].classList.toggle('active', key === target);
        });

        if (target === 'hof' || target === 'leaderboard' || target === 'progress') {
          await refreshAllData({ force: false });
        }
      });
    });

    // Leaderboard timeframe switch (All-Time vs This Week — 0 extra Firebase reads)
    if (dom.lbModeButtons && dom.lbModeButtons.length) {
      dom.lbModeButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const mode = btn.dataset.lbMode === 'weekly' ? 'weekly' : 'all';
          if (appState.leaderboardMode === mode) return;
          appState.leaderboardMode = mode;
          renderLeaderboard();
        });
      });
    }

    // Hall of Fame rarity filters (filters cached entries with 0 extra Firebase reads)
    dom.hofFilterButtons.forEach((btn) => {
      btn.addEventListener('click', async () => {
        appState.hofRarityFilter = btn.dataset.rarity;
        dom.hofFilterButtons.forEach((b) => {
          b.classList.toggle('active', b.dataset.rarity === appState.hofRarityFilter);
        });
        const hofResult = await Storage.getHallOfFame({
          rarity: appState.hofRarityFilter,
        });
        appState.hofEntries = hofResult.entries;
        appState.hofTotalLoaded = hofResult.totalLoaded;
        appState.hofHasMore = hofResult.hasMore;
        renderHallOfFame();
      });
    });

    // Hall of Fame "Load older entries" pagination
    if (dom.hofLoadMoreBtn) {
      dom.hofLoadMoreBtn.addEventListener('click', async () => {
        if (appState.hofLoadingMore || !appState.hofHasMore) return;
        appState.hofLoadingMore = true;
        renderHallOfFame();
        try {
          const hofResult = await Storage.getHallOfFame({
            rarity: appState.hofRarityFilter,
            loadOlder: true,
          });
          appState.hofEntries = hofResult.entries;
          appState.hofTotalLoaded = hofResult.totalLoaded;
          appState.hofHasMore = hofResult.hasMore;
          appState.highlights = await Storage.getHighlights();
          appState.counterState.totalHoFCount = Math.max(
            appState.counterState.totalHoFCount || 0,
            hofResult.totalLoaded
          );
          renderCounterAndStats();
        } catch (_err) {
          handleFirebaseError(!navigator.onLine ? 'offline' : 'unknown');
        } finally {
          appState.hofLoadingMore = false;
          renderHallOfFame();
        }
      });
    }

    // Celebration close button
    dom.celebrationClose.addEventListener('click', hideCelebration);

    // Privacy / Consent banner actions (DSGVO Opt-In & Revocation)
    dom.consentAcceptBtn.addEventListener('click', () => {
      const rec = Storage.saveConsentRecord(true);
      dom.consentBanner.classList.add('hidden');
      applyConsentState(rec);
      showInfoToast('footer.vcEnabledTitle', 'footer.vcEnabledBody');
    });

    dom.consentEssentialBtn.addEventListener('click', () => {
      const hadCounter = Boolean(Storage.getConsentRecord() && Storage.getConsentRecord().visitorCounter);
      const rec = Storage.saveConsentRecord(false);
      dom.consentBanner.classList.add('hidden');
      applyConsentState(rec);
      if (hadCounter) {
        showInfoToast('footer.vcRevokedTitle', 'footer.vcRevokedBody');
      }
    });

    dom.privacySettingsBtn.addEventListener('click', () => {
      dom.consentBanner.classList.remove('hidden');
    });
  }

  // ---------------------------------------------------------------------------
  // Device Detection (Smartphone / Tablet / Desktop)
  // ---------------------------------------------------------------------------

  function detectDeviceMode() {
    const ua = (navigator.userAgent || '').toLowerCase();
    const width = window.innerWidth || document.documentElement.clientWidth || 1280;
    const isCoarsePointer =
      typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    const hasTouch = (navigator.maxTouchPoints || 0) > 0 || isCoarsePointer;

    // Detect iPadOS 13+ reporting Macintosh UA with multi-touch
    const isIpad =
      ua.includes('ipad') || (ua.includes('macintosh') && (navigator.maxTouchPoints || 0) > 1);
    const isAndroidTablet = ua.includes('android') && !ua.includes('mobile');
    const isPhoneUA = /iphone|ipod|android.*mobile|windows phone|mobile/.test(ua);

    if (isPhoneUA || (hasTouch && width <= 640) || width <= 640) {
      return 'mobile';
    }
    if (isIpad || isAndroidTablet || ua.includes('tablet') || (hasTouch && width <= 1180)) {
      return 'tablet';
    }
    return 'desktop';
  }

  function applyDeviceMode() {
    const mode = detectDeviceMode();
    const root = document.documentElement;
    root.dataset.device = mode;
    root.classList.toggle('device-mobile', mode === 'mobile');
    root.classList.toggle('device-tablet', mode === 'tablet');
    root.classList.toggle('device-desktop', mode === 'desktop');
  }

  // ---------------------------------------------------------------------------
  // Bootstrap
  // ---------------------------------------------------------------------------

  async function init() {
    applyDeviceMode();
    window.addEventListener('resize', applyDeviceMode);
    window.addEventListener('orientationchange', applyDeviceMode);

    cacheDom();
    initStarScheduleGrid();

    // 1. Language, Theme & Sound initialization
    //    Priority: 1) URL ?lang=en|de -> 2) saved localStorage -> 3) browser primary language (strictly de* -> de, all else -> en)
    const urlLang = I18n.getUrlLanguage();
    let lang = urlLang || Storage.getSavedLanguage();
    if (!lang) {
      lang = I18n.detectBrowserLanguage();
    }
    Storage.saveLanguage(lang);
    I18n.setLanguage(lang);

    appState.soundEnabled = Storage.getSoundEnabled();
    appState.fxEnabled = Storage.getFxEnabled();
    applyTheme(Storage.getSavedTheme());

    // 2. Local anonymous user profile (+ strict unique name check against /usernames)
    appState.localUser = Storage.getOrCreateLocalUser();
    dom.playerNameInput.value = appState.localUser.name;
    Storage.ensureOwnUsernameReserved(appState.localUser.userId, appState.localUser.name).then(
      (res) => {
        if (res && res.conflict) {
          appState.localUser.name = res.name;
          dom.playerNameInput.value = res.name;
          showInfoToast(
            I18n.t('header.nameTakenTitle'),
            I18n.t('header.nameTakenBody').replace('{name}', res.takenName || ''),
            true
          );
        }
      }
    );

    // 3. Apply translations & static rule overview
    applyStaticTranslations();
    renderRulesOverview();

    // 4. Privacy / consent banner (DSGVO Opt-In) + smart name hint (shown once on first visit, remembers "Later", re-asks once on first milestone)
    const consentRecord = Storage.getConsentRecord();
    if (!consentRecord) {
      dom.consentBanner.classList.remove('hidden');
    } else {
      applyConsentState(consentRecord);
    }
    if (!Storage.hasCustomizedName(appState.localUser.name) && !Storage.hasSeenNameHint()) {
      showNameHint();
    }

    // 5. Subscribe EXCLUSIVELY to /state/c for ultra-lean real-time counter updates
    appState.counterUnsubscribe = Storage.subscribeCounter(
      ({ count, liveKpm }) => {
        const prev = appState.counterState ? appState.counterState.count : 0;
        appState.counterState = {
          ...(appState.counterState || { totalHoFCount: 0 }),
          count,
          liveKpm,
        };
        renderCounterAndStats();
        if (count > prev && !appState.clickBusy) {
          triggerCounterFlash(null);
        }
      },
      (errorType) => {
        handleFirebaseError(errorType);
      }
    );

    // 6. Load initial lists & personal progress (cached 20s) + start standby, activity & mascot engines
    await refreshAllData({ force: true });
    await syncActiveActorCooldown();
    startActivityEngine();
    initMascotsModule();
    resetIdleStandbyTimer();

    // 7. Wire up UI listeners
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
