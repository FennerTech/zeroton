/**
 * ZeroToN — Firebase Realtime Database Data Access Layer (Spark-Plan Optimized)
 *
 * Architecture highlights:
 * - Live onValue() ONLY on /state/c (~8 bytes per click)
 * - Short-key cloud nodes: /state, /hallOfFame, /players/{uid}, /eras
 * - One-time bounded get() queries with 20s client cache & "Load older" pagination
 * - Conflict-free runTransaction() on /state and atomic increment(1) on /players/{uid}
 * - Automatic standby via goOffline(db) / goOnline(db) to stay well within 100 connections
 * - Personal progression (codex, daily quests, streak, themes, lucky number, time stars cycle)
 *   stored locally in localStorage at 0 bytes of Firebase bandwidth
 */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js';
import {
  getDatabase,
  ref,
  get,
  set,
  update,
  push,
  remove,
  runTransaction,
  onValue,
  query,
  orderByChild,
  limitToLast,
  endBefore,
  increment,
  goOffline,
  goOnline,
} from 'https://www.gstatic.com/firebasejs/11.0.0/firebase-database.js';

const firebaseConfig = {
  apiKey: 'AIzaSyDcUZR9yoV5NswqzBqD7EIueaygN58MJNo',
  authDomain: 'zeroton-954a0.firebaseapp.com',
  databaseURL: 'https://zeroton-954a0-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'zeroton-954a0',
  storageBucket: 'zeroton-954a0.firebasestorage.app',
  messagingSenderId: '644972894362',
  appId: '1:644972894362:web:403eaf0dfa3560ba0c2723',
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getDatabase(firebaseApp);

// ---------------------------------------------------------------------------
// Constants & LocalStorage Keys
// ---------------------------------------------------------------------------

const KEYS = {
  USER: 'zeroton_user_profile_v1',
  PERSONAL: 'zeroton_personal_progress_v1',
  COOLDOWN: 'zeroton_cooldown_v1',
  LANG: 'zeroton_lang_v1',
  THEME: 'zeroton_theme_v1',
  SOUND: 'zeroton_sound_enabled_v1',
  FX: 'zeroton_fx_enabled_v1',
  CONSENT: 'zeroton_consent_timestamp_v1',
  CONSENT_PREFS: 'zeroton_consent_v2',
  NAME_HINT: 'zeroton_name_hint_seen_v1',
  NAME_HINT_REASKED: 'zeroton_name_hint_reasked_v1',
  NAME_CUSTOMIZED: 'zeroton_name_customized_v1',
  NAME_CHANGED_AT: 'zeroton_name_changed_at_v1',
  NAME_LOCKED: 'zeroton_name_locked_v1',
  NAME_RESERVED: 'zeroton_name_reserved_v1',
  ACTIVITY_CYCLE: 'zeroton_activity_cycle_v1',
};

const STANDARD_COOLDOWN_MS = 1000;
const CELEBRATION_COOLDOWN_MS = 5000;
const NAME_CHANGE_COOLDOWN_MS = 7 * 24 * 3600 * 1000; // 7 days between custom name changes
const MYSTERY_MIN_STEP = 200;
const MYSTERY_MAX_STEP = 500;

const HOUR_MS = 3600 * 1000;
const STAR_DURATION_MS = 60 * 1000; // 1 minute catch window for daily stars (Iron, Copper, Silver, Gold)
const RHODIUM_DURATION_MS = 10 * 60 * 1000; // 10 minutes catch window for cross-day Rhodium star
const CYCLE_DURATION_MS = 24 * HOUR_MS; // 24h cumulative open-page time for Rhodium star

const CACHE_TTL_MS = 60 * 1000; // 60s cache for lists (saves ~70% Firebase download traffic)
const ERAS_CACHE_TTL_MS = 5 * 60 * 1000; // 5m cache for rare global eras
const HOF_PAGE_SIZE = 50;
const LEADERBOARD_LIMIT = 50;
const LEADERBOARD_MIN_CLICKS = 42; // One-time qualification threshold to appear on the Leaderboard
const LUCKY_MIN_AHEAD = 30; // Lucky Number ending must be at least 30 clicks ahead of current counter
const SEVEN_DAYS_MS = 7 * 24 * 3600 * 1000;
const LAUNCH_WEEK_KEY = '2026-W53'; // Launch week (Mon Dec 28, 2026) — existing day-1 totals count toward this week

const STAR_TIERS = [
  { id: 'iron', shortKey: 'i', hours: 1, thresholdMs: 1 * HOUR_MS },
  { id: 'copper', shortKey: 'co', hours: 3, thresholdMs: 3 * HOUR_MS },
  { id: 'silver', shortKey: 's', hours: 6, thresholdMs: 6 * HOUR_MS },
  { id: 'gold', shortKey: 'g', hours: 12, thresholdMs: 12 * HOUR_MS },
  { id: 'rhodium', shortKey: 'r', hours: 24, thresholdMs: 24 * HOUR_MS },
];

// Noble priority order for Leaderboard sorting & left-to-right display
const STAR_TIERS_NOBLE = STAR_TIERS.slice().reverse();

const STAR_SHORT_MAP = {
  iron: 'i',
  copper: 'co',
  silver: 's',
  gold: 'g',
  rhodium: 'r',
};

const VALID_STAR_TYPES = new Set(STAR_TIERS.map((t) => t.id));
const BASE_THEMES = ['cyan', 'amber', 'emerald', 'violet', 'light'];
const PRESTIGE_THEMES = ['matrix', 'plasma', 'solar', 'rhodium'];
const VALID_THEMES = new Set(BASE_THEMES.concat(PRESTIGE_THEMES));

const WORLD_ERAS = [1000, 10000, 100000, 1000000, 10000000];
const CLICK_MILESTONES = [25, 100, 250, 500, 1000, 2500, 5000, 10000];
const DAILY_TARGETS = { clicks: 25, hits: 1, stars: 1 };

// ---------------------------------------------------------------------------
// In-Memory Cache & Live Connection State
// ---------------------------------------------------------------------------

const cache = {
  counter: 0,
  counterLoaded: false,
  hofEntries: [], // Descending by timestamp (newest first)
  hofFetchedAt: 0,
  hofOldestTimestamp: null,
  hofHasMore: false,
  leaderboardRaw: null,
  leaderboardFetchedAt: 0,
  eras: {},
  erasFetchedAt: 0,
  liveClickEvents: [], // In-memory timestamps of global counter increments in last 60s
  isStandby: false,
  suppressNextTempoDelta: false,
  verifiedNameSessionKey: null,
};

function getRulesEngine() {
  if (window.ZeroToN && window.ZeroToN.Rules) {
    return window.ZeroToN.Rules;
  }
  throw new Error('ZeroToN.Rules must be loaded before storage.js');
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateUserId() {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return 'usr_' + hex;
  }
  return 'usr_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function sanitizeName(rawName, fallback) {
  // Enforce max 20 chars and strip Firebase forbidden key chars (. # $ [ ] /) so name.toLowerCase() is always a valid RTDB key
  const cleaned = String(rawName || '')
    .replace(/[.#$\[\]\/]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 20);
  return cleaned || (fallback ? String(fallback).replace(/[.#$\[\]\/]/g, '').slice(0, 20) : 'Player');
}

function normalizeUsernameKey(name) {
  return sanitizeName(name, '').toLowerCase();
}

// ---------------------------------------------------------------------------
// Content Moderation Filter (DE + EN profanity, hate speech, leetspeak, URLs)
// ---------------------------------------------------------------------------

// Unambiguous severe stems checked after leetspeak & separator normalization
const BLOCKED_STEMS = [
  'hitler',
  'adolfhitler',
  'nazi',
  'neonazi',
  'heilhitler',
  'siegheil',
  'holocaust',
  'auschwitz',
  'swastika',
  'hakenkreuz',
  'judensau',
  'untermensch',
  'kanake',
  'nigger',
  'nigga',
  'neger',
  'faggot',
  'retard',
  'spast',
  'behindert',
  'missgeburt',
  'hurensohn',
  'hurentochter',
  'nutte',
  'schlampe',
  'fotze',
  'wichser',
  'wixer',
  'arschloch',
  'arschkriecher',
  'drecksau',
  'scheiss',
  'scheiß',
  'bastard',
  'vollidiot',
  'pimmel',
  'penis',
  'vagina',
  'schwanzlutscher',
  'fickdich',
  'ficken',
  'ficker',
  'vergewaltig',
  'fuck',
  'motherfuck',
  'shithead',
  'bullshit',
  'bitch',
  'asshole',
  'cunt',
  'whore',
  'slut',
  'dickhead',
  'cocksuck',
  'blowjob',
  'handjob',
  'pornhub',
  'xvideos',
  'onlyfans',
  'pedophil',
  'paedophil',
  'pädophil',
  'rapist',
  'kys',
];

// Shorter terms checked strictly on whole-word boundaries to avoid false positives (e.g. "Classic", "Kassel")
const BLOCKED_EXACT_WORDS = new Set([
  'fick',
  'fuck',
  'shit',
  'cunt',
  'dick',
  'cock',
  'porn',
  'porno',
  'sex',
  'sexy',
  'anal',
  'rape',
  'nude',
  'nudes',
  'tits',
  'titten',
  'boobs',
  'milf',
  'fag',
  'nazi',
  'nsdap',
  'ss',
  'sa',
  'kz',
  'hh',
  'ah',
  '88',
  '1488',
  'acab',
  'idiot',
  'depp',
  'trottel',
  'opfer',
  'hure',
  'arsch',
  'kacke',
  'pisse',
  'fotz',
  'wix',
  'cum',
  'jizz',
  'whore',
  'bitch',
  'slut',
  'ass',
]);

const URL_SPAM_REGEX =
  /(https?:\/\/|www\.|discord\.gg|t\.me\/|\b[a-z0-9-]+\.(com|de|net|org|io|gg|xyz|ru|cn|info|biz|shop|tk)\b)/i;

function normalizeForFilter(raw) {
  const lower = String(raw || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u');

  const deLeet = lower
    .replace(/0/g, 'o')
    .replace(/[1!|]/g, 'i')
    .replace(/3/g, 'e')
    .replace(/[4@]/g, 'a')
    .replace(/[5$]/g, 's')
    .replace(/7/g, 't')
    .replace(/8/g, 'b')
    .replace(/9/g, 'g');

  const compact = deLeet.replace(/[^a-z]/g, '').replace(/(.)\1{2,}/g, '$1$1');
  const ultraCompact = deLeet.replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1');

  return { lower, deLeet, compact, ultraCompact };
}

function isTextAppropriate(rawText) {
  const str = String(rawText || '').trim();
  if (!str) return true;

  if (URL_SPAM_REGEX.test(str)) {
    return false;
  }

  const { lower, deLeet, compact, ultraCompact } = normalizeForFilter(str);

  const rawTokens = lower.split(/[^a-z0-9äöüß]+/).filter(Boolean);
  for (let i = 0; i < rawTokens.length; i++) {
    if (BLOCKED_EXACT_WORDS.has(rawTokens[i])) {
      return false;
    }
  }
  const leetTokens = deLeet.split(/[^a-z0-9]+/).filter(Boolean);
  for (let i = 0; i < leetTokens.length; i++) {
    if (BLOCKED_EXACT_WORDS.has(leetTokens[i])) {
      return false;
    }
  }

  for (let i = 0; i < BLOCKED_STEMS.length; i++) {
    const stem = BLOCKED_STEMS[i];
    if (compact.includes(stem) || ultraCompact.includes(stem.replace(/(.)\1+/g, '$1'))) {
      return false;
    }
  }

  return true;
}

function getLastNameChangedAt() {
  try {
    const raw = Number(localStorage.getItem(KEYS.NAME_CHANGED_AT));
    return Number.isFinite(raw) && raw > 0 ? raw : 0;
  } catch (_err) {
    return 0;
  }
}

function saveLastNameChangedAt(ts) {
  const val = Number(ts) || Date.now();
  try {
    localStorage.setItem(KEYS.NAME_CHANGED_AT, String(val));
  } catch (_err) {
    // ignore
  }
  return val;
}

function getNameChangeCooldownRemainingMs() {
  const lastAt = getLastNameChangedAt();
  if (!lastAt) return 0;
  return Math.max(0, lastAt + NAME_CHANGE_COOLDOWN_MS - Date.now());
}

function isLocalNameLocked() {
  try {
    return localStorage.getItem(KEYS.NAME_LOCKED) === '1';
  } catch (_err) {
    return false;
  }
}

function setLocalNameLocked(locked) {
  try {
    if (locked) {
      localStorage.setItem(KEYS.NAME_LOCKED, '1');
    } else {
      localStorage.removeItem(KEYS.NAME_LOCKED);
    }
  } catch (_err) {
    // ignore
  }
}

function createEmptyStars() {
  return { iron: 0, copper: 0, silver: 0, gold: 0, rhodium: 0 };
}

function parseCloudStars(raw) {
  const base = createEmptyStars();
  if (!raw || typeof raw !== 'object') return base;
  base.iron = Math.max(0, Math.floor(Number(raw.i ?? raw.iron) || 0));
  base.copper = Math.max(0, Math.floor(Number(raw.co ?? raw.copper) || 0));
  base.silver = Math.max(0, Math.floor(Number(raw.s ?? raw.silver) || 0));
  base.gold = Math.max(0, Math.floor(Number(raw.g ?? raw.gold) || 0));
  base.rhodium = Math.max(0, Math.floor(Number(raw.r ?? raw.rhodium) || 0));
  return base;
}

const GAME_TIMEZONE = 'Europe/Berlin'; // MEZ (UTC+1) / MESZ (UTC+2) automatic DST

function getBerlinDateParts(dateObj) {
  const d = dateObj || new Date();
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: GAME_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(d);
    const map = {};
    for (let i = 0; i < parts.length; i++) {
      map[parts[i].type] = parts[i].value;
    }
    const y = Number(map.year);
    const m = Number(map.month);
    const day = Number(map.day);
    if (Number.isFinite(y) && Number.isFinite(m) && Number.isFinite(day)) {
      return { y, m, day };
    }
  } catch (_err) {
    // Fallback below if Intl timeZone is unavailable
  }
  return { y: d.getFullYear(), m: d.getMonth() + 1, day: d.getDate() };
}

/**
 * Returns the current calendar date key (YYYY-MM-DD) in Europe/Berlin (MEZ/MESZ, automatic DST).
 */
function getLocalDateKey(dateObj) {
  const { y, m, day } = getBerlinDateParts(dateObj);
  return y + '-' + String(m).padStart(2, '0') + '-' + String(day).padStart(2, '0');
}

/**
 * Returns yesterday's calendar date key (YYYY-MM-DD) in Europe/Berlin (DST-safe).
 */
function getYesterdayDateKey(dateObj) {
  const { y, m, day } = getBerlinDateParts(dateObj);
  const prev = new Date(Date.UTC(y, m - 1, day - 1));
  return (
    prev.getUTCFullYear() +
    '-' +
    String(prev.getUTCMonth() + 1).padStart(2, '0') +
    '-' +
    String(prev.getUTCDate()).padStart(2, '0')
  );
}

function getUtcDateKey(dateObj) {
  return getLocalDateKey(dateObj);
}

/**
 * Returns the ISO-8601 week key (Monday 00:00 MEZ/MESZ -> Sunday 23:59 MEZ/MESZ), e.g. "2026-W53".
 */
function getIsoWeekKey(dateObj) {
  const { y, m, day } = getBerlinDateParts(dateObj);
  const utc = new Date(Date.UTC(y, m - 1, day));
  const dayNum = utc.getUTCDay() || 7; // Mon=1 .. Sun=7
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc - yearStart) / 86400000 + 1) / 7);
  return utc.getUTCFullYear() + '-W' + String(weekNo).padStart(2, '0');
}

function getIsoWeekNumber(weekKey) {
  const match = String(weekKey || '').match(/-W(\d{2})$/);
  return match ? Number(match[1]) : 1;
}

function sortPlayersStrict(list) {
  list.sort((a, b) => {
    if (b.hofCount !== a.hofCount) return b.hofCount - a.hofCount;
    if ((b.activeDays || 0) !== (a.activeDays || 0)) {
      return (b.activeDays || 0) - (a.activeDays || 0);
    }
    if (b.stars.rhodium !== a.stars.rhodium) return b.stars.rhodium - a.stars.rhodium;
    if (b.stars.gold !== a.stars.gold) return b.stars.gold - a.stars.gold;
    if (b.stars.silver !== a.stars.silver) return b.stars.silver - a.stars.silver;
    if (b.stars.copper !== a.stars.copper) return b.stars.copper - a.stars.copper;
    if (b.stars.iron !== a.stars.iron) return b.stars.iron - a.stars.iron;
    if (b.clicks !== a.clicks) return b.clicks - a.clicks;
    return a.name.localeCompare(b.name);
  });
  for (let i = 0; i < list.length; i++) {
    list[i].rank = i + 1;
  }
  return list;
}

function hasAnyStar(stars) {
  if (!stars) return false;
  return Boolean(stars.iron || stars.copper || stars.silver || stars.gold || stars.rhodium);
}

function classifyFirebaseError(err) {
  const code = String((err && (err.code || err.message)) || '').toLowerCase();
  if (code.includes('permission_denied') || code.includes('permission-denied')) {
    return 'permission';
  }
  if (
    code.includes('quota') ||
    code.includes('limit') ||
    code.includes('max_connections') ||
    code.includes('too_many')
  ) {
    return 'quota';
  }
  if (
    code.includes('network') ||
    code.includes('disconnected') ||
    code.includes('offline') ||
    code.includes('unavailable') ||
    !navigator.onLine
  ) {
    return 'offline';
  }
  return 'unknown';
}

// ---------------------------------------------------------------------------
// Standby Connection Control (Protects 100-connection Spark limit)
// ---------------------------------------------------------------------------

function enterStandby() {
  if (cache.isStandby) return;
  cache.isStandby = true;
  try {
    goOffline(db);
  } catch (_err) {
    // ignore
  }
}

function exitStandby() {
  if (!cache.isStandby) return;
  cache.isStandby = false;
  cache.suppressNextTempoDelta = true;
  // Prune stale tempo events accumulated before standby
  const cutoff = Date.now() - 60000;
  cache.liveClickEvents = cache.liveClickEvents.filter((ts) => ts >= cutoff);
  try {
    goOnline(db);
  } catch (_err) {
    // ignore
  }
}

function isStandby() {
  return cache.isStandby;
}

function invalidateListCaches() {
  cache.hofFetchedAt = 0;
  cache.leaderboardFetchedAt = 0;
}

function recordLiveCounterDelta(delta) {
  const now = Date.now();
  const cutoff = now - 60000;
  cache.liveClickEvents = cache.liveClickEvents.filter((ts) => ts >= cutoff);
  const clamped = Math.min(30, Math.max(0, delta));
  for (let i = 0; i < clamped; i++) {
    cache.liveClickEvents.push(now);
  }
  if (cache.liveClickEvents.length > 300) {
    cache.liveClickEvents = cache.liveClickEvents.slice(-300);
  }
}

function getLiveKpm() {
  const cutoff = Date.now() - 60000;
  let count = 0;
  for (let i = cache.liveClickEvents.length - 1; i >= 0; i--) {
    if (cache.liveClickEvents[i] >= cutoff) count++;
    else break;
  }
  return count;
}

// ---------------------------------------------------------------------------
// Local Personal Progression & Preferences (0 Firebase traffic)
// ---------------------------------------------------------------------------

function createDefaultPersonalProgress() {
  return {
    clicks: 0,
    hofCount: 0,
    stars: createEmptyStars(),
    discoveredRules: {},
    bestCombo: 0,
    bestRarity: null,
    signatureHit: null,
    totalActiveMs: 0,
    streak: { current: 0, best: 0, lastActiveDate: null },
    daily: {
      date: getLocalDateKey(),
      clicks: 0,
      hits: 0,
      stars: 0,
      done: { clicks: false, hits: false, stars: false },
      completedTotal: 0,
    },
    unlockedThemes: [],
    eraBadges: [],
    eventBadges: [],
    assists: 0,
    luckyHits: 0,
    luckyDaily: { date: null, ending: null },
    lastClickMilestone: 0,
    weekKey: null,
    totalActiveDays: 0,
    lastCloudDay: null,
  };
}

function loadPersonalProgress() {
  const base = createDefaultPersonalProgress();
  try {
    const raw = localStorage.getItem(KEYS.PERSONAL);
    if (!raw) return base;
    const p = JSON.parse(raw);
    if (!p || typeof p !== 'object') return base;
    return {
      ...base,
      ...p,
      stars: parseCloudStars(p.stars),
      discoveredRules:
        p.discoveredRules && typeof p.discoveredRules === 'object' ? p.discoveredRules : {},
      streak: p.streak && typeof p.streak === 'object' ? p.streak : base.streak,
      daily: p.daily && typeof p.daily === 'object' ? p.daily : base.daily,
      unlockedThemes: Array.isArray(p.unlockedThemes) ? p.unlockedThemes : [],
      eraBadges: Array.isArray(p.eraBadges) ? p.eraBadges : [],
      eventBadges: Array.isArray(p.eventBadges) ? p.eventBadges : [],
      luckyDaily: p.luckyDaily && typeof p.luckyDaily === 'object' ? p.luckyDaily : base.luckyDaily,
    };
  } catch (_err) {
    return base;
  }
}

function savePersonalProgress(prog) {
  try {
    localStorage.setItem(KEYS.PERSONAL, JSON.stringify(prog));
  } catch (_err) {
    // ignore storage quota errors
  }
}

function syncPersonalDailyAndStreak(prog, opts) {
  const today = getLocalDateKey();
  if (!prog.daily || prog.daily.date !== today) {
    prog.daily = {
      date: today,
      clicks: 0,
      hits: 0,
      stars: 0,
      done: { clicks: false, hits: false, stars: false },
      completedTotal: Number(prog.daily && prog.daily.completedTotal) || 0,
    };
  }
  if (!prog.daily.done) {
    prog.daily.done = { clicks: false, hits: false, stars: false };
  }

  if (opts && opts.touchStreak) {
    // Only infer a prior active day for legacy pre-v1.08 players who already had a recorded streak date.
    // Never infer from prog.clicks > 0 because prog.clicks is incremented BEFORE calling this on click #1!
    const hadRecordedDayBefore = Boolean(prog.streak && prog.streak.lastActiveDate);
    const minExistingDays = Math.max(
      prog.totalActiveDays || 0,
      (prog.streak && prog.streak.best) || 0,
      (prog.streak && prog.streak.current) || 0,
      hadRecordedDayBefore ? 1 : 0
    );
    if (minExistingDays > (prog.totalActiveDays || 0)) {
      prog.totalActiveDays = minExistingDays;
    }
    const last = prog.streak.lastActiveDate;
    if (last !== today) {
      if (last === getYesterdayDateKey()) {
        prog.streak.current = (prog.streak.current || 0) + 1;
      } else {
        prog.streak.current = 1;
      }
      prog.streak.lastActiveDate = today;
      prog.totalActiveDays = Math.max(prog.streak.current, (prog.totalActiveDays || 0) + 1);
      if (prog.streak.current > (prog.streak.best || 0)) {
        prog.streak.best = prog.streak.current;
      }
    } else if (!prog.totalActiveDays) {
      prog.totalActiveDays = Math.max(1, prog.streak.best || prog.streak.current || 1);
    }
  }

  const newlyCompletedQuests = [];
  if (opts && opts.addClicks) prog.daily.clicks += opts.addClicks;
  if (opts && opts.addHits) prog.daily.hits += opts.addHits;
  if (opts && opts.addStars) prog.daily.stars += opts.addStars;

  if (!prog.daily.done.clicks && prog.daily.clicks >= DAILY_TARGETS.clicks) {
    prog.daily.done.clicks = true;
    prog.daily.completedTotal = (prog.daily.completedTotal || 0) + 1;
    newlyCompletedQuests.push('clicks');
  }
  if (!prog.daily.done.hits && prog.daily.hits >= DAILY_TARGETS.hits) {
    prog.daily.done.hits = true;
    prog.daily.completedTotal = (prog.daily.completedTotal || 0) + 1;
    newlyCompletedQuests.push('hits');
  }
  if (!prog.daily.done.stars && prog.daily.stars >= DAILY_TARGETS.stars) {
    prog.daily.done.stars = true;
    prog.daily.completedTotal = (prog.daily.completedTotal || 0) + 1;
    newlyCompletedQuests.push('stars');
  }

  return newlyCompletedQuests;
}

function unlockPrestigeTheme(prog, themeId) {
  if (!PRESTIGE_THEMES.includes(themeId)) return false;
  if (!prog.unlockedThemes.includes(themeId)) {
    prog.unlockedThemes.push(themeId);
    return true;
  }
  return false;
}

function getLocalCooldown() {
  try {
    const raw = localStorage.getItem(KEYS.COOLDOWN);
    if (!raw) return { remainingMs: 0, totalMs: 0, isCelebration: false };
    const parsed = JSON.parse(raw);
    const remainingMs = Math.max(0, (Number(parsed.until) || 0) - Date.now());
    if (remainingMs <= 0) return { remainingMs: 0, totalMs: 0, isCelebration: false };
    return {
      remainingMs,
      totalMs: Number(parsed.durationMs) || STANDARD_COOLDOWN_MS,
      isCelebration: Boolean(parsed.isCelebration),
    };
  } catch (_err) {
    return { remainingMs: 0, totalMs: 0, isCelebration: false };
  }
}

function setLocalCooldown(durationMs, isCelebration) {
  try {
    localStorage.setItem(
      KEYS.COOLDOWN,
      JSON.stringify({
        until: Date.now() + durationMs,
        durationMs,
        isCelebration: Boolean(isCelebration),
      })
    );
  } catch (_err) {
    // ignore
  }
}

function getOrCreateLocalUser() {
  try {
    const raw = localStorage.getItem(KEYS.USER);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.userId) {
        return {
          userId: String(parsed.userId),
          name: sanitizeName(parsed.name, 'Zero-' + String(parsed.userId).slice(-4).toUpperCase()),
        };
      }
    }
  } catch (_err) {
    // ignore and regenerate
  }

  const userId = generateUserId();
  const shortTag = userId.slice(-4).toUpperCase();
  const user = {
    userId,
    name: 'Zero-' + shortTag,
  };
  localStorage.setItem(KEYS.USER, JSON.stringify(user));
  return user;
}

function getSavedLanguage() {
  try {
    const lang = localStorage.getItem(KEYS.LANG);
    return lang === 'de' || lang === 'en' ? lang : null;
  } catch (_err) {
    return null;
  }
}

function saveLanguage(lang) {
  const normalized = lang === 'de' ? 'de' : 'en';
  localStorage.setItem(KEYS.LANG, normalized);
  return normalized;
}

function getSavedTheme() {
  try {
    const theme = localStorage.getItem(KEYS.THEME);
    return VALID_THEMES.has(theme) ? theme : 'cyan';
  } catch (_err) {
    return 'cyan';
  }
}

function saveTheme(theme) {
  const normalized = VALID_THEMES.has(theme) ? theme : 'cyan';
  localStorage.setItem(KEYS.THEME, normalized);
  return normalized;
}

function getSoundEnabled() {
  try {
    const raw = localStorage.getItem(KEYS.SOUND);
    return raw === null ? true : raw === '1';
  } catch (_err) {
    return true;
  }
}

function saveSoundEnabled(enabled) {
  localStorage.setItem(KEYS.SOUND, enabled ? '1' : '0');
  return Boolean(enabled);
}

function getFxEnabled() {
  try {
    const raw = localStorage.getItem(KEYS.FX);
    return raw === null ? true : raw === '1';
  } catch (_err) {
    return true;
  }
}

function saveFxEnabled(enabled) {
  localStorage.setItem(KEYS.FX, enabled ? '1' : '0');
  return Boolean(enabled);
}

function getConsentRecord() {
  try {
    const raw = localStorage.getItem(KEYS.CONSENT_PREFS);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.timestamp !== 'string') return null;
    return {
      version: 2,
      necessary: true,
      visitorCounter: Boolean(parsed.visitorCounter),
      timestamp: parsed.timestamp,
    };
  } catch (_err) {
    return null;
  }
}

function saveConsentRecord(visitorCounterAllowed) {
  const nowIso = new Date().toISOString();
  const record = {
    version: 2,
    necessary: true,
    visitorCounter: Boolean(visitorCounterAllowed),
    timestamp: nowIso,
  };
  localStorage.setItem(KEYS.CONSENT_PREFS, JSON.stringify(record));
  localStorage.setItem(KEYS.CONSENT, nowIso);
  return record;
}

function isDefaultGeneratedName(name) {
  return /^Zero-[0-9A-F]{4}$/i.test(String(name || '').trim());
}

function hasCustomizedName(currentName) {
  try {
    if (localStorage.getItem(KEYS.NAME_CUSTOMIZED)) {
      return true;
    }
    const candidate = currentName || (getOrCreateLocalUser().name || '');
    if (candidate && !isDefaultGeneratedName(candidate)) {
      localStorage.setItem(KEYS.NAME_CUSTOMIZED, new Date().toISOString());
      return true;
    }
    return false;
  } catch (_err) {
    return false;
  }
}

function markNameCustomized() {
  const nowIso = new Date().toISOString();
  try {
    localStorage.setItem(KEYS.NAME_CUSTOMIZED, nowIso);
  } catch (_err) {
    // ignore
  }
  return nowIso;
}

function hasSeenNameHint() {
  try {
    return Boolean(localStorage.getItem(KEYS.NAME_HINT));
  } catch (_err) {
    return false;
  }
}

function markNameHintSeen() {
  const nowIso = new Date().toISOString();
  try {
    localStorage.setItem(KEYS.NAME_HINT, nowIso);
  } catch (_err) {
    // ignore
  }
  return nowIso;
}

function hasReaskedNameHint() {
  try {
    return Boolean(localStorage.getItem(KEYS.NAME_HINT_REASKED));
  } catch (_err) {
    return false;
  }
}

function markNameHintReasked() {
  const nowIso = new Date().toISOString();
  try {
    localStorage.setItem(KEYS.NAME_HINT_REASKED, nowIso);
  } catch (_err) {
    // ignore
  }
  return nowIso;
}

function createFreshActivityCycle(preserveRhodiumMs) {
  return {
    cycleDate: getLocalDateKey(),
    elapsedMs: 0,
    rhodiumElapsedMs: Math.max(0, Math.min(CYCLE_DURATION_MS, Number(preserveRhodiumMs) || 0)),
    spawnedInCycle: { iron: false, copper: false, silver: false, gold: false, rhodium: false },
    caughtInCycle: { iron: false, copper: false, silver: false, gold: false, rhodium: false },
    activeStar: null,
    queuedStars: [],
    lastHeartbeatAt: Date.now(),
  };
}

function getActivityCycle() {
  const todayKey = getLocalDateKey();
  try {
    const raw = localStorage.getItem(KEYS.ACTIVITY_CYCLE);
    if (!raw) return createFreshActivityCycle(0);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.elapsedMs !== 'number') return createFreshActivityCycle(0);

    // Migrate pre-v1.11 cycle seamlessly: carry existing open-page time into cross-day Rhodium progress!
    const hasExplicitRhodium = typeof parsed.rhodiumElapsedMs === 'number';
    const rhodiumElapsedMs = hasExplicitRhodium
      ? Math.max(0, Math.min(CYCLE_DURATION_MS, parsed.rhodiumElapsedMs))
      : Math.max(0, Math.min(CYCLE_DURATION_MS, parsed.elapsedMs));

    const storedDate = typeof parsed.cycleDate === 'string' ? parsed.cycleDate : null;
    const isSameDay = storedDate === todayKey;

    const spawned = isSameDay
      ? {
          iron: Boolean(parsed.spawnedInCycle && parsed.spawnedInCycle.iron),
          copper: Boolean(parsed.spawnedInCycle && parsed.spawnedInCycle.copper),
          silver: Boolean(parsed.spawnedInCycle && parsed.spawnedInCycle.silver),
          gold: Boolean(parsed.spawnedInCycle && parsed.spawnedInCycle.gold),
          rhodium: Boolean(parsed.spawnedInCycle && parsed.spawnedInCycle.rhodium),
        }
      : {
          iron: false,
          copper: false,
          silver: false,
          gold: false,
          rhodium: Boolean(parsed.spawnedInCycle && parsed.spawnedInCycle.rhodium),
        };

    const caught = isSameDay
      ? {
          iron: Boolean(parsed.caughtInCycle && parsed.caughtInCycle.iron),
          copper: Boolean(parsed.caughtInCycle && parsed.caughtInCycle.copper),
          silver: Boolean(parsed.caughtInCycle && parsed.caughtInCycle.silver),
          gold: Boolean(parsed.caughtInCycle && parsed.caughtInCycle.gold),
          rhodium: false,
        }
      : {
          iron: false,
          copper: false,
          silver: false,
          gold: false,
          rhodium: false,
        };

    let activeStar = null;
    if (
      parsed.activeStar &&
      VALID_STAR_TYPES.has(parsed.activeStar.type) &&
      typeof parsed.activeStar.expiresAt === 'number'
    ) {
      const isRhodiumStar = parsed.activeStar.type === 'rhodium';
      if (isSameDay || isRhodiumStar) {
        activeStar = {
          type: parsed.activeStar.type,
          spawnedAt: Number(parsed.activeStar.spawnedAt) || Date.now(),
          expiresAt: Number(parsed.activeStar.expiresAt),
          durationMs:
            Number(parsed.activeStar.durationMs) ||
            (isRhodiumStar ? RHODIUM_DURATION_MS : STAR_DURATION_MS),
          isDevTest: Boolean(parsed.activeStar.isDevTest),
        };
      }
    }

    const queuedStars = Array.isArray(parsed.queuedStars)
      ? parsed.queuedStars.filter(
          (t) => VALID_STAR_TYPES.has(t) && (isSameDay || t === 'rhodium')
        )
      : [];

    // If Rhodium was marked spawned but no active Rhodium star remains (e.g. closed tab), reset Rhodium cleanly
    let finalRhodiumMs = rhodiumElapsedMs;
    if (spawned.rhodium && (!activeStar || activeStar.type !== 'rhodium') && !queuedStars.includes('rhodium')) {
      spawned.rhodium = false;
      if (finalRhodiumMs >= CYCLE_DURATION_MS) {
        finalRhodiumMs = 0;
      }
    }

    return {
      cycleDate: todayKey,
      elapsedMs: isSameDay ? Math.max(0, parsed.elapsedMs) : 0,
      rhodiumElapsedMs: finalRhodiumMs,
      spawnedInCycle: spawned,
      caughtInCycle: caught,
      activeStar,
      queuedStars,
      lastHeartbeatAt: Number(parsed.lastHeartbeatAt) || Date.now(),
    };
  } catch (_err) {
    return createFreshActivityCycle(0);
  }
}

function saveActivityCycle(cycle) {
  localStorage.setItem(KEYS.ACTIVITY_CYCLE, JSON.stringify(cycle));
}

function resetActivityCycle(preserveRhodiumMs) {
  const fresh = createFreshActivityCycle(preserveRhodiumMs);
  saveActivityCycle(fresh);
  return fresh;
}

// ---------------------------------------------------------------------------
// Firebase Realtime Database API
// ---------------------------------------------------------------------------

/**
 * Subscribe ONLY to /state/c (tiny scalar counter) for real-time updates.
 * Returns an unsubscribe function.
 */
function subscribeCounter(onCountUpdate, onError) {
  const counterRef = ref(db, 'state/c');
  return onValue(
    counterRef,
    (snapshot) => {
      const val = snapshot.exists() ? Number(snapshot.val()) || 0 : 0;
      // Guard against transient backward dips so the live display can never flicker backward
      if (cache.counterLoaded && val < cache.counter) {
        return;
      }
      if (cache.counterLoaded && val > cache.counter) {
        if (cache.suppressNextTempoDelta) {
          cache.suppressNextTempoDelta = false;
        } else {
          recordLiveCounterDelta(val - cache.counter);
        }
      } else if (cache.suppressNextTempoDelta) {
        cache.suppressNextTempoDelta = false;
      }
      cache.counter = val;
      cache.counterLoaded = true;
      if (typeof onCountUpdate === 'function') {
        onCountUpdate({
          count: val,
          liveKpm: getLiveKpm(),
        });
      }
    },
    (err) => {
      if (typeof onError === 'function') {
        onError(classifyFirebaseError(err), err);
      }
    }
  );
}

async function getCounterState(options) {
  const force = Boolean(options && options.force);
  if (force || !cache.counterLoaded) {
    exitStandby();
    const snap = await get(ref(db, 'state/c'));
    cache.counter = snap.exists() ? Number(snap.val()) || 0 : 0;
    cache.counterLoaded = true;
  }
  return {
    count: cache.counter,
    totalHoFCount: cache.hofEntries.length,
    liveKpm: getLiveKpm(),
  };
}

async function getPlayerCooldown() {
  return getLocalCooldown();
}

/**
 * Ensures the local user's username is uniquely reserved in /usernames/{key}.
 * If another player already owns this name (e.g. stale localStorage on a 2nd device),
 * automatically falls back to a unique Zero-XXXX name and reports { conflict: true }.
 */
async function ensureOwnUsernameReserved(userId, currentName) {
  const localUser = getOrCreateLocalUser();
  const uid = userId || localUser.userId;
  const safeName = sanitizeName(currentName || localUser.name, 'Zero-' + uid.slice(-4).toUpperCase());
  const key = normalizeUsernameKey(safeName);
  if (!key || !uid) return { name: safeName, conflict: false };

  const sessionToken = uid + ':' + key;
  if (cache.verifiedNameSessionKey === sessionToken) {
    return { name: safeName, conflict: false };
  }

  try {
    exitStandby();
    const nameRef = ref(db, 'usernames/' + key);
    const snap = await get(nameRef);

    if (snap.exists() && snap.val() !== uid) {
      // Name is already owned by another account -> switch this device to its unique default name
      const fallbackName = 'Zero-' + uid.slice(-4).toUpperCase();
      const fallbackKey = normalizeUsernameKey(fallbackName);
      localUser.name = fallbackName;
      localStorage.setItem(KEYS.USER, JSON.stringify(localUser));
      try {
        await runTransaction(ref(db, 'usernames/' + fallbackKey), (cur) => {
          if (cur && cur !== uid) return;
          return uid;
        });
        localStorage.setItem(KEYS.NAME_RESERVED, uid + ':' + fallbackKey);
        cache.verifiedNameSessionKey = uid + ':' + fallbackKey;
      } catch (_e) {
        // non-fatal
      }
      return { name: fallbackName, conflict: true, takenName: safeName };
    }

    if (!snap.exists()) {
      const tx = await runTransaction(nameRef, (currentOwner) => {
        if (currentOwner && currentOwner !== uid) return;
        return uid;
      });
      if (!tx.committed) {
        const fallbackName = 'Zero-' + uid.slice(-4).toUpperCase();
        localUser.name = fallbackName;
        localStorage.setItem(KEYS.USER, JSON.stringify(localUser));
        return { name: fallbackName, conflict: true, takenName: safeName };
      }
    }

    localStorage.setItem(KEYS.NAME_RESERVED, sessionToken);
    cache.verifiedNameSessionKey = sessionToken;
    return { name: safeName, conflict: false };
  } catch (_err) {
    return { name: safeName, conflict: false };
  }
}

async function updatePlayerName(userId, newName) {
  const localUser = getOrCreateLocalUser();
  const uid = userId || localUser.userId;
  const oldName = localUser.name;
  const safeName = sanitizeName(newName, 'Zero-' + String(uid).slice(-4).toUpperCase());
  const newKey = normalizeUsernameKey(safeName);
  const oldKey = normalizeUsernameKey(oldName);

  if (!newKey) {
    return { userId: uid, name: oldName, reason: 'invalid' };
  }
  if (newKey === oldKey && safeName === oldName) {
    return { userId: uid, name: oldName };
  }

  // 0a. Admin moderation lock check
  if (isLocalNameLocked()) {
    return { userId: uid, name: oldName, locked: true };
  }

  // 0b. Content moderation filter on BOTH raw input (catches URLs with dots/slashes) and sanitized text
  if (!isTextAppropriate(newName) || !isTextAppropriate(safeName)) {
    return {
      userId: uid,
      name: oldName,
      inappropriate: true,
      attemptedName: safeName,
    };
  }

  // 0c. 7-day cooldown check (first change away from auto-generated Zero-XXXX is always free!)
  const isFirstCustomChange = isDefaultGeneratedName(oldName) && getLastNameChangedAt() === 0;
  if (!isFirstCustomChange) {
    const remainingMs = getNameChangeCooldownRemainingMs();
    if (remainingMs > 0) {
      return {
        userId: uid,
        name: oldName,
        cooldown: true,
        remainingMs,
      };
    }
  }

  // 1. Fresh server check (admin lock + cloud cooldown + unique claim in /usernames/{normalizedKey})
  try {
    exitStandby();

    try {
      const ownSnap = await get(ref(db, 'players/' + uid));
      if (ownSnap.exists()) {
        const ownVal = ownSnap.val();
        if (ownVal && ownVal.locked === true) {
          setLocalNameLocked(true);
          if (typeof ownVal.nm === 'string' && ownVal.nm.trim()) {
            localUser.name = ownVal.nm.trim();
            localStorage.setItem(KEYS.USER, JSON.stringify(localUser));
          }
          return { userId: uid, name: localUser.name, locked: true };
        }
        if (ownVal && typeof ownVal.nc === 'number' && ownVal.nc > getLastNameChangedAt()) {
          saveLastNameChangedAt(ownVal.nc);
          if (!isFirstCustomChange) {
            const cloudRem = Math.max(0, ownVal.nc + NAME_CHANGE_COOLDOWN_MS - Date.now());
            if (cloudRem > 0) {
              return { userId: uid, name: oldName, cooldown: true, remainingMs: cloudRem };
            }
          }
        }
      }
    } catch (_checkErr) {
      // Proceed to reservation check if read failed
    }

    const targetRef = ref(db, 'usernames/' + newKey);
    const existingSnap = await get(targetRef);
    if (existingSnap.exists() && existingSnap.val() !== uid) {
      return {
        userId: uid,
        name: oldName,
        taken: true,
        attemptedName: safeName,
      };
    }

    const tx = await runTransaction(targetRef, (currentOwner) => {
      if (currentOwner && currentOwner !== uid) {
        return; // Abort: already taken by another player
      }
      return uid;
    });

    if (!tx.committed) {
      return {
        userId: uid,
        name: oldName,
        taken: true,
        attemptedName: safeName,
      };
    }

    const changedAt = Date.now();

    // 2. Write display name + cooldown timestamp to /players/{uid}
    await update(ref(db, 'players/' + uid), { nm: safeName, nc: changedAt });

    // 3. Release old username key if it belonged to this user and changed
    if (oldKey && oldKey !== newKey) {
      try {
        const oldRef = ref(db, 'usernames/' + oldKey);
        const oldSnap = await get(oldRef);
        if (oldSnap.exists() && oldSnap.val() === uid) {
          await remove(oldRef);
        }
      } catch (_err) {
        // Non-fatal cleanup
      }
    }

    if (localUser.userId === uid) {
      localUser.name = safeName;
      localStorage.setItem(KEYS.USER, JSON.stringify(localUser));
      localStorage.setItem(KEYS.NAME_RESERVED, uid + ':' + newKey);
      cache.verifiedNameSessionKey = uid + ':' + newKey;
      saveLastNameChangedAt(changedAt);
      if (!isDefaultGeneratedName(safeName)) {
        markNameCustomized();
      }
    }

    invalidateListCaches();
  } catch (err) {
    return {
      userId: uid,
      name: oldName,
      errorType: classifyFirebaseError(err),
    };
  }

  return { userId: uid, name: safeName };
}

/**
 * Conflict-free global click via runTransaction(/state) + atomic increment(1) on /players/{uid}.
 */
async function registerClick(payload) {
  const Rules = getRulesEngine();
  const localUser = getOrCreateLocalUser();
  const userId = payload && payload.userId ? String(payload.userId) : localUser.userId;
  const userName = sanitizeName(payload && payload.userName, localUser.name);

  // 1. Strict client-side cooldown check BEFORE any Firebase request
  const cd = getLocalCooldown();
  if (cd.remainingMs > 0) {
    return {
      success: false,
      reason: 'cooldown',
      remainingMs: cd.remainingMs,
      totalMs: cd.totalMs,
      isCelebration: cd.isCelebration,
    };
  }

  exitStandby();

  // Guarantee this user's name is uniquely reserved before writing to /players or /hallOfFame
  const nameCheck = await ensureOwnUsernameReserved(userId, userName);
  const verifiedUserName = nameCheck.name;

  // Pre-generate push key locally (0 network) so 99-entries store their exact key atomically in /state
  const hofListRef = ref(db, 'hallOfFame');
  const preHofRef = push(hofListRef);
  const preHofKey = preHofRef.key;

  let txMeta = {
    prevMysteryTarget: null,
    prevLast99User: '',
    prevLast99Key: '',
    prevLast00User: '',
    nextNumber: 0,
    newMysteryTarget: null,
  };

  try {
    const txResult = await runTransaction(ref(db, 'state'), (current) => {
      const cur =
        current && typeof current === 'object'
          ? current
          : { c: 0, m: randomInt(MYSTERY_MIN_STEP, MYSTERY_MAX_STEP), last99User: '', last99Key: '', last00User: '' };

      const prevC = typeof cur.c === 'number' && Number.isFinite(cur.c) ? cur.c : 0;
      const nextC = prevC + 1;

      const prevM =
        typeof cur.m === 'number' && cur.m > prevC
          ? cur.m
          : prevC + randomInt(MYSTERY_MIN_STEP, MYSTERY_MAX_STEP);

      let nextM = prevM;
      if (nextC === prevM) {
        nextM = nextC + randomInt(MYSTERY_MIN_STEP, MYSTERY_MAX_STEP);
      }

      const prevLast99User = typeof cur.last99User === 'string' ? cur.last99User : '';
      const prevLast99Key = typeof cur.last99Key === 'string' ? cur.last99Key : '';
      const prevLast00User = typeof cur.last00User === 'string' ? cur.last00User : '';

      let nextLast99User = prevLast99User;
      let nextLast99Key = prevLast99Key;
      let nextLast00User = prevLast00User;

      if (nextC % 100 === 99) {
        nextLast99User = userId;
        nextLast99Key = preHofKey;
      } else if (nextC >= 100 && nextC % 100 === 0) {
        nextLast00User = userId;
        nextLast99User = '';
        nextLast99Key = '';
      }

      // Capture exact pre-commit values for the winning attempt
      txMeta = {
        prevMysteryTarget: prevM,
        prevLast99User,
        prevLast99Key,
        prevLast00User,
        nextNumber: nextC,
        newMysteryTarget: nextC === prevM ? nextM : null,
      };

      return {
        c: nextC,
        m: nextM,
        last99User: nextLast99User,
        last99Key: nextLast99Key,
        last00User: nextLast00User,
      };
    }, { applyLocally: false });

    if (!txResult.committed) {
      return { success: false, reason: 'error', errorType: 'unknown' };
    }

    const prevCachedCounter = cache.counter;
    const nextNumber = txMeta.nextNumber;
    const now = Date.now();
    if (cache.counterLoaded && nextNumber > prevCachedCounter) {
      recordLiveCounterDelta(nextNumber - prevCachedCounter);
    }
    cache.counter = nextNumber;
    cache.counterLoaded = true;

    // 2. Evaluate all 31 rules locally against the committed number
    const evaluation = Rules.evaluateNumber(nextNumber, {
      mysteryTarget: txMeta.prevMysteryTarget,
      lastCentury:
        nextNumber >= 101 && nextNumber % 100 === 1 && txMeta.prevLast00User
          ? { number: nextNumber - 1, userId: txMeta.prevLast00User }
          : null,
      userId,
    });

    // 3. Baton Rule 99 -> 00 overwrite (same player)
    let batonOverwrote99 = false;
    let baton99Patch = null;
    let baton99Details = null;
    let hofDelta = 0;

    if (
      nextNumber >= 100 &&
      nextNumber % 100 === 0 &&
      txMeta.prevLast99User === userId &&
      txMeta.prevLast99Key
    ) {
      try {
        const prev99Ref = ref(db, 'hallOfFame/' + txMeta.prevLast99Key);
        const snap99 = await get(prev99Ref);
        if (snap99.exists()) {
          const val99 = snap99.val();
          if (val99 && val99.u === userId && val99.n === nextNumber - 1 && Array.isArray(val99.r)) {
            const remaining = val99.r.filter((id) => id !== 'r04');
            if (remaining.length === 0) {
              await remove(prev99Ref);
              hofDelta -= 1;
              baton99Patch = { key: txMeta.prevLast99Key, removed: true };
              baton99Details = { number: nextNumber - 1, removed: true, remainingCount: 0 };
            } else {
              const nextRar = Rules.getHighestRarity(remaining, val99.n);
              await update(prev99Ref, {
                r: remaining,
                rar: nextRar,
              });
              baton99Patch = {
                key: txMeta.prevLast99Key,
                removed: false,
                ruleIds: remaining,
                rarity: nextRar,
              };
              baton99Details = {
                number: nextNumber - 1,
                removed: false,
                remainingCount: remaining.length,
              };
            }
            batonOverwrote99 = true;
          }
        }
      } catch (_err) {
        // Non-fatal if 99 entry was already cleaned
      }
    }

    // 4. Write compact Hall of Fame entry if any rule matched (ONLY technical rule IDs!)
    let hofEntry = null;
    if (evaluation.ruleIds.length > 0) {
      const cloudRecord = {
        n: nextNumber,
        u: userId,
        nm: verifiedUserName,
        r: evaluation.ruleIds.slice(),
        rar: evaluation.rarity,
        t: now,
      };
      await set(preHofRef, cloudRecord);
      hofDelta += 1;
      hofEntry = {
        id: preHofKey,
        number: nextNumber,
        userId,
        userName: verifiedUserName,
        ruleIds: evaluation.ruleIds.slice(),
        rarity: evaluation.rarity,
        isCombo: evaluation.isCombo,
        engraving: null,
        timestamp: new Date(now).toISOString(),
        tsMs: now,
      };
    }

    // 5. Atomic player counter update (NO prior download!) + UTC ISO weekly stats + active days (1x/day)
    const currentWeekKey = getIsoWeekKey();
    const todayUtcKey = getUtcDateKey();
    const todayLocalKey = getLocalDateKey();
    const progBefore = loadPersonalProgress();
    const playerPatch = {
      c: increment(1),
    };
    // Never overwrite an admin-moderated name in Firebase
    if (!isLocalNameLocked()) {
      playerPatch.nm = verifiedUserName;
    }
    if (hofDelta !== 0) {
      playerPatch.h = increment(hofDelta);
    }

    const sameWeekTracked = progBefore.weekKey === currentWeekKey;
    const isNewCloudDay = progBefore.lastCloudDay !== todayUtcKey;
    const hadPreviousLocalDay = Boolean(
      !progBefore.lastCloudDay &&
        (progBefore.clicks || 0) > 0 &&
        progBefore.streak &&
        progBefore.streak.lastActiveDate &&
        progBefore.streak.lastActiveDate !== todayLocalKey
    );
    const localMinDays = Math.max(
      progBefore.totalActiveDays || 0,
      (progBefore.streak && progBefore.streak.best) || 0,
      (progBefore.streak && progBefore.streak.current) || 0,
      progBefore.clicks > 0 ? 1 : 0
    );
    const migratedDays = Math.max(1, localMinDays + (hadPreviousLocalDay ? 1 : 0));
    const cachedCloudDays =
      cache.leaderboardRaw &&
      cache.leaderboardRaw.currentUserStats &&
      cache.leaderboardRaw.currentUserStats.userId === userId
        ? cache.leaderboardRaw.currentUserStats.activeDays || 0
        : 0;
    const needsCloudDaysHeal = cachedCloudDays > 0 && localMinDays > cachedCloudDays;

    if (sameWeekTracked) {
      playerPatch.wk = currentWeekKey;
      playerPatch.wc = increment(1);
      if (hofDelta !== 0) {
        playerPatch.wh = increment(hofDelta);
      }
      if (isNewCloudDay) {
        playerPatch.ld = todayUtcKey;
        playerPatch.d = progBefore.lastCloudDay ? increment(1) : migratedDays;
        playerPatch.wd = progBefore.lastCloudDay ? increment(1) : Math.min(7, migratedDays);
      } else if (needsCloudDaysHeal) {
        // Heal cloud activeDays if player already had a higher local streak before v1.08 rollout
        playerPatch.ld = todayUtcKey;
        playerPatch.d = localMinDays;
        if (currentWeekKey === LAUNCH_WEEK_KEY) {
          playerPatch.wd = Math.min(7, localMinDays);
        }
      }
    } else if (currentWeekKey === LAUNCH_WEEK_KEY && (progBefore.clicks || 0) > 0) {
      // Seamless launch-week continuity: preserve earlier clicks/hits/stars/days in 2026-W53
      playerPatch.wk = currentWeekKey;
      playerPatch.wc = (progBefore.clicks || 0) + 1;
      playerPatch.wh = Math.max(0, (progBefore.hofCount || 0) + hofDelta);
      playerPatch.d = migratedDays;
      playerPatch.wd = Math.min(7, migratedDays);
      playerPatch.ld = todayUtcKey;
      playerPatch.wst = {
        i: (progBefore.stars && progBefore.stars.iron) || 0,
        co: (progBefore.stars && progBefore.stars.copper) || 0,
        s: (progBefore.stars && progBefore.stars.silver) || 0,
        g: (progBefore.stars && progBefore.stars.gold) || 0,
        r: (progBefore.stars && progBefore.stars.rhodium) || 0,
      };
    } else {
      // Fresh weekly start (every Monday 00:00 UTC or new player)
      playerPatch.wk = currentWeekKey;
      playerPatch.wc = 1;
      playerPatch.wh = Math.max(0, hofDelta);
      playerPatch.wd = 1;
      playerPatch.ld = todayUtcKey;
      playerPatch.d = progBefore.lastCloudDay
        ? isNewCloudDay
          ? increment(1)
          : Math.max(1, localMinDays)
        : migratedDays;
      playerPatch.wst = { i: 0, co: 0, s: 0, g: 0, r: 0 };
    }
    await update(ref(db, 'players/' + userId), playerPatch);

    // 6. World Era milestone write (once per era in history)
    let reachedWorldEra = null;
    if (WORLD_ERAS.includes(nextNumber)) {
      reachedWorldEra = nextNumber;
      try {
        await set(ref(db, 'eras/' + nextNumber), {
          n: nextNumber,
          t: now,
          u: userId,
          nm: verifiedUserName,
        });
        cache.erasFetchedAt = 0;
      } catch (_err) {
        // Already recorded
      }
    }

    // 7. Set local cooldown immediately
    const isCelebration = Boolean(hofEntry);
    const cooldownMs = isCelebration ? CELEBRATION_COOLDOWN_MS : STANDARD_COOLDOWN_MS;
    setLocalCooldown(cooldownMs, isCelebration);

    // 8. Update local personal progression (0 Firebase bytes!)
    const prog = loadPersonalProgress();
    const prevClicksTotal = Math.max(
      prog.clicks || 0,
      cache.leaderboardRaw &&
        cache.leaderboardRaw.currentUserStats &&
        cache.leaderboardRaw.currentUserStats.userId === userId
        ? cache.leaderboardRaw.currentUserStats.clicks || 0
        : 0
    );
    prog.weekKey = currentWeekKey;
    prog.lastCloudDay = todayUtcKey;
    prog.clicks = prevClicksTotal + 1;
    const justQualifiedLeaderboard =
      prevClicksTotal < LEADERBOARD_MIN_CLICKS && prog.clicks >= LEADERBOARD_MIN_CLICKS;
    if (hofDelta !== 0) {
      prog.hofCount = Math.max(0, (prog.hofCount || 0) + hofDelta);
    }

    const newlyCompletedQuests = syncPersonalDailyAndStreak(prog, {
      touchStreak: true,
      addClicks: 1,
      addHits: hofEntry ? 1 : 0,
    });

    const newlyUnlockedThemes = [];
    if (hofEntry) {
      for (let i = 0; i < hofEntry.ruleIds.length; i++) {
        const rid = hofEntry.ruleIds[i];
        prog.discoveredRules[rid] = (prog.discoveredRules[rid] || 0) + 1;
      }
      if (hofEntry.ruleIds.length > prog.bestCombo) {
        prog.bestCombo = hofEntry.ruleIds.length;
      }
      const curBestRank = prog.bestRarity ? Rules.RARITY_RANK[prog.bestRarity] || 0 : 0;
      const hitRank = Rules.RARITY_RANK[hofEntry.rarity] || 0;
      if (hitRank > curBestRank) {
        prog.bestRarity = hofEntry.rarity;
      }
      if (hofEntry.ruleIds.includes('r15') && unlockPrestigeTheme(prog, 'matrix')) {
        newlyUnlockedThemes.push('matrix');
      }
      if (hofEntry.ruleIds.length >= 2 && unlockPrestigeTheme(prog, 'plasma')) {
        newlyUnlockedThemes.push('plasma');
      }
    }
    if (prog.clicks >= 100 && unlockPrestigeTheme(prog, 'solar')) {
      newlyUnlockedThemes.push('solar');
    }

    let reachedClickMilestone = null;
    for (let i = 0; i < CLICK_MILESTONES.length; i++) {
      const m = CLICK_MILESTONES[i];
      if (prog.clicks >= m && prog.lastClickMilestone < m) {
        prog.lastClickMilestone = m;
        reachedClickMilestone = m;
      }
    }

    // Track local era badge participation for active era
    for (let i = 0; i < WORLD_ERAS.length; i++) {
      const eraNum = WORLD_ERAS[i];
      if (nextNumber >= eraNum && !prog.eraBadges.includes(eraNum)) {
        prog.eraBadges.push(eraNum);
      }
    }

    // Assist check (1 click before Gold/Legendary)
    let assistFor = null;
    if (typeof Rules.checkAssistForNext === 'function') {
      assistFor = Rules.checkAssistForNext(nextNumber, evaluation.rarity);
      if (assistFor) {
        prog.assists = (prog.assists || 0) + 1;
      }
    }

    // Lucky Number of the Day
    let luckyHitEnding = null;
    const todayKey = getLocalDateKey();
    if (
      prog.luckyDaily &&
      prog.luckyDaily.date === todayKey &&
      typeof prog.luckyDaily.ending === 'string' &&
      prog.luckyDaily.ending.length === 2
    ) {
      const targetMod = Number(prog.luckyDaily.ending);
      if (Number.isInteger(targetMod) && nextNumber % 100 === targetMod) {
        prog.luckyHits = (prog.luckyHits || 0) + 1;
        luckyHitEnding = prog.luckyDaily.ending;
      }
    }

    // Seasonal Event Badge
    let unlockedEventBadge = null;
    const activeEvent =
      window.ZeroToN &&
      window.ZeroToN.Extras &&
      typeof window.ZeroToN.Extras.getActiveSeasonalEvent === 'function'
        ? window.ZeroToN.Extras.getActiveSeasonalEvent()
        : null;
    if (activeEvent && !prog.eventBadges.includes(activeEvent.badgeId)) {
      prog.eventBadges.push(activeEvent.badgeId);
      unlockedEventBadge = activeEvent;
    }

    savePersonalProgress(prog);

    // Patch in-memory leaderboard cache immediately so "Your Clicks", "Your Hits" & "Hall of Fame" update on every click at 0 extra Firebase reads
    if (cache.leaderboardRaw) {
      const lb = cache.leaderboardRaw;
      if (hofDelta !== 0) {
        lb.allPlayersHofSum = Math.max(0, (lb.allPlayersHofSum || 0) + hofDelta);
      }

      const nextAllTimeClicks = Math.max(1, prog.clicks || 1);
      const isQualifiedNow = nextAllTimeClicks >= LEADERBOARD_MIN_CLICKS;

      if (!isQualifiedNow) {
        // Not yet qualified (< 42 total clicks): update private currentUserStats only, keep out of public table
        const prevHits =
          lb.currentUserStats && lb.currentUserStats.userId === userId
            ? lb.currentUserStats.hofCount || 0
            : prog.hofCount || 0;
        const nextHits = Math.max(0, prevHits + hofDelta);
        lb.currentUserStats = {
          userId,
          name: verifiedUserName,
          clicks: nextAllTimeClicks,
          hofCount: nextHits,
          activeDays: Math.max(1, prog.totalActiveDays || 1),
          stars: { ...prog.stars },
          signatureHit: prog.signatureHit ? { ...prog.signatureHit } : null,
          rank: null,
          qualified: false,
        };
        if (lb.weekly) {
          lb.weekly.currentUserStats = null;
        }
      } else {
        const list = Array.isArray(lb.topPlayers) ? lb.topPlayers : [];
        let target = list.find((p) => p.userId === userId);
        if (!target && lb.currentUserOutsideTop && lb.currentUserOutsideTop.userId === userId) {
          target = lb.currentUserOutsideTop;
        }
        if (target) {
          target.name = verifiedUserName;
          target.clicks = Math.max((target.clicks || 0) + 1, nextAllTimeClicks);
          target.activeDays = Math.max(
            (target.activeDays || 0) + (isNewCloudDay ? 1 : 0),
            prog.totalActiveDays || 1
          );
          target.qualified = true;
          if (hofDelta !== 0) {
            target.hofCount = Math.max(0, (target.hofCount || 0) + hofDelta);
          }
        } else {
          target = {
            userId,
            name: verifiedUserName,
            clicks: nextAllTimeClicks,
            hofCount: Math.max(0, prog.hofCount || 0),
            activeDays: Math.max(1, prog.totalActiveDays || 1),
            stars: { ...prog.stars },
            signatureHit: prog.signatureHit ? { ...prog.signatureHit } : null,
            rank: list.length + 1,
            qualified: true,
          };
          list.push(target);
        }

        sortPlayersStrict(list);
        const idx = list.findIndex((p) => p.userId === userId);
        if (idx !== -1) {
          lb.currentUserStats = list[idx];
          lb.currentUserOutsideTop = null;
          lb.nextRival = idx > 0 ? list[idx - 1] : null;
        } else if (lb.currentUserOutsideTop && lb.currentUserOutsideTop.userId === userId) {
          lb.currentUserStats = lb.currentUserOutsideTop;
        }
        lb.totalPlayers = list.length + (lb.currentUserOutsideTop ? 1 : 0);

        // Also patch weekly view in memory immediately (qualified players only)
        if (lb.weekly && lb.weekly.weekKey === currentWeekKey) {
          const wlb = lb.weekly;
          const wList = Array.isArray(wlb.topPlayers) ? wlb.topPlayers : [];
          let wTarget = wList.find((p) => p.userId === userId);
          if (!wTarget && wlb.currentUserOutsideTop && wlb.currentUserOutsideTop.userId === userId) {
            wTarget = wlb.currentUserOutsideTop;
          }
          if (wTarget) {
            wTarget.name = verifiedUserName;
            wTarget.clicks = (wTarget.clicks || 0) + 1;
            if (isNewCloudDay) {
              wTarget.activeDays = Math.min(7, Math.max((wTarget.activeDays || 0) + 1, prog.totalActiveDays || 1));
            } else if (needsCloudDaysHeal && currentWeekKey === LAUNCH_WEEK_KEY) {
              wTarget.activeDays = Math.min(7, Math.max(wTarget.activeDays || 0, localMinDays));
            }
            wTarget.qualified = true;
            if (hofDelta !== 0) {
              wTarget.hofCount = Math.max(0, (wTarget.hofCount || 0) + hofDelta);
            }
          } else {
            wTarget = {
              userId,
              name: verifiedUserName,
              clicks:
                currentWeekKey === LAUNCH_WEEK_KEY
                  ? nextAllTimeClicks
                  : sameWeekTracked
                    ? nextAllTimeClicks
                    : 1,
              hofCount:
                currentWeekKey === LAUNCH_WEEK_KEY
                  ? Math.max(0, prog.hofCount || 0)
                  : Math.max(0, hofDelta),
              activeDays:
                currentWeekKey === LAUNCH_WEEK_KEY
                  ? Math.min(7, Math.max(1, prog.totalActiveDays || 1))
                  : 1,
              stars:
                currentWeekKey === LAUNCH_WEEK_KEY
                  ? { ...prog.stars }
                  : createEmptyStars(),
              signatureHit: prog.signatureHit ? { ...prog.signatureHit } : null,
              rank: wList.length + 1,
              qualified: true,
            };
            wList.push(wTarget);
          }
          sortPlayersStrict(wList);
          const wIdx = wList.findIndex((p) => p.userId === userId);
          if (wIdx !== -1) {
            wlb.currentUserStats = wList[wIdx];
            wlb.currentUserOutsideTop = null;
            wlb.nextRival = wIdx > 0 ? wList[wIdx - 1] : null;
          } else if (wlb.currentUserOutsideTop && wlb.currentUserOutsideTop.userId === userId) {
            wlb.currentUserStats = wlb.currentUserOutsideTop;
          }
          wlb.totalPlayers = wList.length + (wlb.currentUserOutsideTop ? 1 : 0);
        }
      }
    }

    // Patch in-memory Hall of Fame cache locally (0 extra Firebase reads on special hits!)
    if (baton99Patch && Array.isArray(cache.hofEntries) && cache.hofEntries.length > 0) {
      if (baton99Patch.removed) {
        cache.hofEntries = cache.hofEntries.filter((e) => e.id !== baton99Patch.key);
      } else {
        const target99 = cache.hofEntries.find((e) => e.id === baton99Patch.key);
        if (target99) {
          target99.ruleIds = baton99Patch.ruleIds.slice();
          target99.rarity = baton99Patch.rarity;
          target99.isCombo = baton99Patch.ruleIds.length >= 2;
        }
      }
    }
    if (hofEntry && cache.hofFetchedAt > 0) {
      cache.hofEntries = [
        hofEntry,
        ...cache.hofEntries.filter((e) => e.id !== hofEntry.id),
      ];
    }

    // Only invalidate caches when a player crosses the one-time 42-click qualification threshold
    if (justQualifiedLeaderboard) {
      invalidateListCaches();
    }

    return {
      success: true,
      number: nextNumber,
      hofEntry,
      matchedRuleIds: evaluation.ruleIds.slice(),
      rarity: evaluation.rarity,
      isCombo: evaluation.isCombo,
      cooldownMs,
      isCelebration,
      batonOverwrote99,
      baton99Details,
      batonBlocked01: evaluation.batonBlocked01,
      newMysteryTarget: txMeta.newMysteryTarget,
      newlyCompletedQuests,
      newlyUnlockedThemes,
      reachedClickMilestone,
      reachedWorldEra,
      assistFor,
      luckyHitEnding,
      unlockedEventBadge,
      justQualifiedLeaderboard,
      state: {
        count: nextNumber,
        totalHoFCount: cache.hofEntries.length + (hofEntry ? 1 : 0),
        liveKpm: getLiveKpm(),
      },
    };
  } catch (err) {
    return {
      success: false,
      reason: 'error',
      errorType: classifyFirebaseError(err),
      error: err,
    };
  }
}

function mapCloudHofEntry(key, val) {
  const ruleIds = Array.isArray(val.r) ? val.r.slice() : [];
  const tsMs = typeof val.t === 'number' ? val.t : Date.now();
  return {
    id: key,
    number: Number(val.n) || 0,
    userId: String(val.u || ''),
    userName: String(val.nm || 'Player'),
    ruleIds,
    rarity: String(val.rar || 'bronze'),
    isCombo: ruleIds.length >= 2,
    engraving: typeof val.e === 'string' && val.e.trim() ? val.e.trim() : null,
    timestamp: new Date(tsMs).toISOString(),
    tsMs,
  };
}

/**
 * Fetches latest 50 Hall of Fame entries with 20s cache, plus optional pagination ("Load older").
 */
async function getHallOfFame(options) {
  const opts = options || {};
  const rarity = opts.rarity || 'all';
  const force = Boolean(opts.force);
  const loadOlder = Boolean(opts.loadOlder);
  const now = Date.now();

  if (loadOlder && cache.hofOldestTimestamp !== null) {
    exitStandby();
    const olderQuery = query(
      ref(db, 'hallOfFame'),
      orderByChild('t'),
      endBefore(cache.hofOldestTimestamp),
      limitToLast(HOF_PAGE_SIZE)
    );
    const snap = await get(olderQuery);
    const batch = [];
    if (snap.exists()) {
      snap.forEach((child) => {
        batch.push(mapCloudHofEntry(child.key, child.val()));
      });
    }
    batch.sort((a, b) => b.tsMs - a.tsMs || b.number - a.number);
    const seen = new Set(cache.hofEntries.map((e) => e.id));
    batch.forEach((item) => {
      if (!seen.has(item.id)) {
        cache.hofEntries.push(item);
        seen.add(item.id);
      }
    });
    cache.hofEntries.sort((a, b) => b.tsMs - a.tsMs || b.number - a.number);
    if (batch.length > 0) {
      cache.hofOldestTimestamp = batch[batch.length - 1].tsMs;
    }
    cache.hofHasMore = batch.length >= HOF_PAGE_SIZE;
  } else if (force || now - cache.hofFetchedAt > CACHE_TTL_MS || cache.hofFetchedAt === 0) {
    exitStandby();
    const latestQuery = query(
      ref(db, 'hallOfFame'),
      orderByChild('t'),
      limitToLast(HOF_PAGE_SIZE)
    );
    const snap = await get(latestQuery);
    const list = [];
    if (snap.exists()) {
      snap.forEach((child) => {
        list.push(mapCloudHofEntry(child.key, child.val()));
      });
    }
    list.sort((a, b) => b.tsMs - a.tsMs || b.number - a.number);
    cache.hofEntries = list;
    cache.hofFetchedAt = now;
    cache.hofOldestTimestamp = list.length > 0 ? list[list.length - 1].tsMs : null;
    cache.hofHasMore = list.length >= HOF_PAGE_SIZE;
  }

  const filtered =
    rarity === 'all'
      ? cache.hofEntries
      : cache.hofEntries.filter((item) => item.rarity === rarity);

  return {
    entries: filtered.map((item) => ({ ...item, ruleIds: item.ruleIds.slice() })),
    totalLoaded: cache.hofEntries.length,
    hasMore: cache.hofHasMore,
  };
}

function mapCloudPlayer(uid, val, currentWeekKey) {
  const sigRaw = val && val.sig && typeof val.sig === 'object' ? val.sig : null;
  const clicks = Math.max(0, Math.floor(Number(val && val.c) || 0));
  const hofCount = Math.max(0, Math.floor(Number(val && val.h) || 0));
  const stars = parseCloudStars(val && val.st);
  const signatureHit =
    sigRaw && typeof sigRaw.n === 'number'
      ? { number: sigRaw.n, rarity: String(sigRaw.rar || 'bronze') }
      : null;

  const storedWk = val && typeof val.wk === 'string' ? val.wk : null;
  const lastCloudDay = val && typeof val.ld === 'string' ? val.ld : null;
  const activeDays =
    val && typeof val.d === 'number'
      ? Math.max(0, Math.floor(val.d))
      : clicks > 0
        ? 1
        : 0;

  let weeklyClicks = 0;
  let weeklyHofCount = 0;
  let weeklyActiveDays = 0;
  let weeklyStars = createEmptyStars();

  if (storedWk === currentWeekKey) {
    weeklyClicks = Math.max(0, Math.floor(Number(val.wc) || 0));
    weeklyHofCount = Math.max(0, Math.floor(Number(val.wh) || 0));
    weeklyActiveDays =
      typeof val.wd === 'number'
        ? Math.max(0, Math.floor(val.wd))
        : weeklyClicks > 0
          ? 1
          : 0;
    weeklyStars = parseCloudStars(val.wst);
  } else if (!storedWk && currentWeekKey === LAUNCH_WEEK_KEY) {
    // Launch week continuity: all day-1 activity occurred in 2026-W53
    weeklyClicks = clicks;
    weeklyHofCount = hofCount;
    weeklyActiveDays = clicks > 0 ? Math.max(1, activeDays) : 0;
    weeklyStars = { ...stars };
  }

  return {
    userId: uid,
    name: String((val && val.nm) || 'Player'),
    clicks,
    hofCount,
    activeDays,
    lastCloudDay,
    nameLocked: Boolean(val && val.locked === true),
    nameChangedAt: val && typeof val.nc === 'number' ? val.nc : 0,
    stars,
    signatureHit,
    weekKey: storedWk,
    weeklyClicks,
    weeklyHofCount,
    weeklyActiveDays,
    weeklyStars,
  };
}

/**
 * Fetches Top 50 players using orderByChild('c') + limitToLast(50) with 20s cache,
 * then builds both All-Time and Weekly leaderboards (0 extra Firebase reads!)
 * with strict ZeroToN ranking (Special Numbers -> Iron -> Copper -> Silver -> Gold -> Rhodium -> Clicks).
 */
async function getLeaderboard(options) {
  const opts = options || {};
  const currentUserId = opts.currentUserId || null;
  const force = Boolean(opts.force);
  const now = Date.now();
  const currentWeekKey = getIsoWeekKey();

  if (
    force ||
    !cache.leaderboardRaw ||
    cache.leaderboardRaw.weekKey !== currentWeekKey ||
    now - cache.leaderboardFetchedAt > CACHE_TTL_MS
  ) {
    exitStandby();
    const topQuery = query(ref(db, 'players'), orderByChild('c'), limitToLast(LEADERBOARD_LIMIT));
    const snap = await get(topQuery);
    const list = [];
    const seen = new Set();

    if (snap.exists()) {
      snap.forEach((child) => {
        seen.add(child.key);
        list.push(mapCloudPlayer(child.key, child.val(), currentWeekKey));
      });
    }

    // Fetch current user's own node if not in the Top 50 slice
    let extraCurrentUser = null;
    if (currentUserId && !seen.has(currentUserId)) {
      try {
        const ownSnap = await get(ref(db, 'players/' + currentUserId));
        if (ownSnap.exists()) {
          extraCurrentUser = mapCloudPlayer(currentUserId, ownSnap.val(), currentWeekKey);
        }
      } catch (_err) {
        // ignore
      }
    }

    // Track total Hall of Fame hits across ALL players (even < 42 clicks) for accurate RUHMESHALLE count
    const allCandidates = extraCurrentUser ? list.concat([extraCurrentUser]) : list;
    const allPlayersHofSum = allCandidates.reduce((acc, p) => acc + (Number(p.hofCount) || 0), 0);
    const totalFetchedPlayers = allCandidates.length;

    // 1. All-Time Leaderboard: strictly players with >= 42 total clicks (one-time qualification)
    const qualifiedAllTime = list
      .filter((p) => p.clicks >= LEADERBOARD_MIN_CLICKS)
      .map((p) => ({ ...p, qualified: true }));
    sortPlayersStrict(qualifiedAllTime);

    let currentUserEntry = null;
    let nextRival = null;
    let currentUserOutsideTop = null;

    if (currentUserId) {
      const qIdx = qualifiedAllTime.findIndex((p) => p.userId === currentUserId);
      if (qIdx !== -1) {
        currentUserEntry = qualifiedAllTime[qIdx];
        if (qIdx > 0) nextRival = qualifiedAllTime[qIdx - 1];
      } else {
        // Check if current user exists in raw snapshot (either outside Top 50 OR < 42 clicks)
        const rawOwn =
          extraCurrentUser || list.find((p) => p.userId === currentUserId) || null;
        if (rawOwn) {
          if (rawOwn.clicks >= LEADERBOARD_MIN_CLICKS) {
            const outside = { ...rawOwn, rank: qualifiedAllTime.length + 1, qualified: true };
            currentUserEntry = outside;
            currentUserOutsideTop = outside;
            if (qualifiedAllTime.length > 0) {
              nextRival = qualifiedAllTime[qualifiedAllTime.length - 1];
            }
          } else {
            // Below 42 clicks: return stats for Hero / progress bar, but NOT on the public Leaderboard
            currentUserEntry = { ...rawOwn, rank: null, qualified: false };
          }
        }
      }
    }

    // 2. Weekly Leaderboard: qualified players (>= 42 all-time clicks) with activity in the current week
    const weeklyPool = [];
    for (let i = 0; i < allCandidates.length; i++) {
      const p = allCandidates[i];
      if (
        p.clicks >= LEADERBOARD_MIN_CLICKS &&
        (p.weeklyClicks > 0 || p.weeklyHofCount > 0 || hasAnyStar(p.weeklyStars))
      ) {
        weeklyPool.push({
          userId: p.userId,
          name: p.name,
          clicks: p.weeklyClicks,
          hofCount: p.weeklyHofCount,
          activeDays: p.weeklyActiveDays,
          stars: { ...p.weeklyStars },
          signatureHit: p.signatureHit ? { ...p.signatureHit } : null,
          rank: 0,
          qualified: true,
        });
      }
    }
    sortPlayersStrict(weeklyPool);

    const weeklyTop = weeklyPool.slice(0, LEADERBOARD_LIMIT);
    let weeklyCurrentUser = null;
    let weeklyNextRival = null;
    let weeklyOutsideTop = null;

    if (currentUserId) {
      const wIdx = weeklyPool.findIndex((p) => p.userId === currentUserId);
      if (wIdx !== -1) {
        weeklyCurrentUser = weeklyPool[wIdx];
        if (wIdx > 0) weeklyNextRival = weeklyPool[wIdx - 1];
        if (wIdx >= LEADERBOARD_LIMIT) {
          weeklyOutsideTop = weeklyPool[wIdx];
        }
      }
    }

    // Sync local personal click/hof totals, activeDays, admin moderation lock & weekKey with cloud truth
    if (currentUserEntry) {
      if (currentUserEntry.nameLocked) {
        setLocalNameLocked(true);
        const lu = getOrCreateLocalUser();
        if (currentUserEntry.name && currentUserEntry.name !== lu.name) {
          lu.name = currentUserEntry.name;
          localStorage.setItem(KEYS.USER, JSON.stringify(lu));
          markNameCustomized();
        }
      } else {
        setLocalNameLocked(false);
      }
      if (currentUserEntry.nameChangedAt && currentUserEntry.nameChangedAt > getLastNameChangedAt()) {
        saveLastNameChangedAt(currentUserEntry.nameChangedAt);
      }

      const prog = loadPersonalProgress();
      if (currentUserEntry.clicks > prog.clicks) prog.clicks = currentUserEntry.clicks;
      prog.hofCount = currentUserEntry.hofCount;
      if ((currentUserEntry.activeDays || 0) > (prog.totalActiveDays || 0)) {
        prog.totalActiveDays = currentUserEntry.activeDays;
      }
      if (currentUserEntry.lastCloudDay) {
        prog.lastCloudDay = currentUserEntry.lastCloudDay;
      }
      prog.stars = { ...currentUserEntry.stars };
      prog.signatureHit = currentUserEntry.signatureHit ? { ...currentUserEntry.signatureHit } : null;
      if (currentUserEntry.weekKey === currentWeekKey) {
        prog.weekKey = currentWeekKey;
      }
      savePersonalProgress(prog);
    }

    cache.leaderboardRaw = {
      weekKey: currentWeekKey,
      topPlayers: qualifiedAllTime,
      totalPlayers: qualifiedAllTime.length + (currentUserOutsideTop ? 1 : 0),
      totalFetchedPlayers,
      allPlayersHofSum,
      currentUserStats: currentUserEntry,
      nextRival,
      currentUserOutsideTop,
      weekly: {
        weekKey: currentWeekKey,
        weekNumber: getIsoWeekNumber(currentWeekKey),
        topPlayers: weeklyTop,
        totalPlayers: weeklyPool.length,
        currentUserStats: weeklyCurrentUser,
        nextRival: weeklyNextRival,
        currentUserOutsideTop: weeklyOutsideTop,
      },
    };
    cache.leaderboardFetchedAt = now;
  }

  return cache.leaderboardRaw;
}

async function registerStarCatch(payload) {
  const starType = payload && payload.starType;
  if (!VALID_STAR_TYPES.has(starType)) {
    return { success: false, reason: 'invalid_star' };
  }
  const localUser = getOrCreateLocalUser();
  const userId = payload && payload.userId ? String(payload.userId) : localUser.userId;
  const userName = sanitizeName(payload && payload.userName, localUser.name);
  const shortKey = STAR_SHORT_MAP[starType];

  exitStandby();

  const nameCheck = await ensureOwnUsernameReserved(userId, userName);
  const verifiedUserName = nameCheck.name;

  const currentWeekKey = getIsoWeekKey();
  const progBefore = loadPersonalProgress();

  try {
    const patch = {};
    if (!isLocalNameLocked()) {
      patch.nm = verifiedUserName;
    }
    patch['st/' + shortKey] = increment(1);

    if (progBefore.weekKey === currentWeekKey) {
      patch.wk = currentWeekKey;
      patch['wst/' + shortKey] = increment(1);
    } else if (currentWeekKey === LAUNCH_WEEK_KEY && (progBefore.clicks || 0) > 0) {
      patch.wk = currentWeekKey;
      patch.wc = progBefore.clicks || 0;
      patch.wh = progBefore.hofCount || 0;
      const wst = {
        i: (progBefore.stars && progBefore.stars.iron) || 0,
        co: (progBefore.stars && progBefore.stars.copper) || 0,
        s: (progBefore.stars && progBefore.stars.silver) || 0,
        g: (progBefore.stars && progBefore.stars.gold) || 0,
        r: (progBefore.stars && progBefore.stars.rhodium) || 0,
      };
      wst[shortKey] = (wst[shortKey] || 0) + 1;
      patch.wst = wst;
    } else {
      const wst = { i: 0, co: 0, s: 0, g: 0, r: 0 };
      wst[shortKey] = 1;
      patch.wk = currentWeekKey;
      patch.wc = 0;
      patch.wh = 0;
      patch.wd = 0;
      patch.wst = wst;
    }

    await update(ref(db, 'players/' + userId), patch);
    invalidateListCaches();
  } catch (err) {
    return {
      success: false,
      reason: 'error',
      errorType: classifyFirebaseError(err),
    };
  }

  // Update local personal progress
  const prog = loadPersonalProgress();
  prog.weekKey = currentWeekKey;
  prog.stars[starType] = (prog.stars[starType] || 0) + 1;

  const newlyCompletedQuests = syncPersonalDailyAndStreak(prog, {
    touchStreak: true,
    addStars: 1,
  });

  const newlyUnlockedThemes = [];
  if (starType === 'rhodium' && unlockPrestigeTheme(prog, 'rhodium')) {
    newlyUnlockedThemes.push('rhodium');
  }

  savePersonalProgress(prog);

  return {
    success: true,
    starType,
    stars: { ...prog.stars },
    newlyCompletedQuests,
    newlyUnlockedThemes,
  };
}

async function setHallEngraving(userId, entryId, rawText) {
  const uid = userId || getOrCreateLocalUser().userId;
  const cleaned = String(rawText || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);

  if (cleaned && !isTextAppropriate(cleaned)) {
    return { success: false, inappropriate: true };
  }

  exitStandby();
  try {
    const entryRef = ref(db, 'hallOfFame/' + entryId);
    const snap = await get(entryRef);
    if (!snap.exists()) return { success: false };
    const val = snap.val();
    if (!val || val.u !== uid || (val.rar !== 'gold' && val.rar !== 'legendary')) {
      return { success: false };
    }
    await update(entryRef, { e: cleaned || null });
    const cachedEntry = cache.hofEntries.find((e) => e.id === entryId);
    if (cachedEntry) {
      cachedEntry.engraving = cleaned || null;
    }
    return { success: true, engraving: cleaned || null };
  } catch (err) {
    return { success: false, errorType: classifyFirebaseError(err) };
  }
}

async function setSignatureHit(userId, entryNumber, entryRarity) {
  const localUser = getOrCreateLocalUser();
  const uid = userId || localUser.userId;
  const prog = loadPersonalProgress();

  let nextSig = null;
  if (
    entryNumber !== null &&
    entryNumber !== undefined &&
    !(prog.signatureHit && prog.signatureHit.number === Number(entryNumber))
  ) {
    const cachedMatch = cache.hofEntries.find(
      (e) => e.number === Number(entryNumber) && e.userId === uid
    );
    nextSig = {
      number: Number(entryNumber),
      rarity: entryRarity || (cachedMatch && cachedMatch.rarity) || 'bronze',
    };
  }

  exitStandby();
  try {
    const sigPatch = {
      sig: nextSig ? { n: nextSig.number, rar: nextSig.rarity } : null,
    };
    if (!isLocalNameLocked()) {
      sigPatch.nm = localUser.name;
    }
    await update(ref(db, 'players/' + uid), sigPatch);
    prog.signatureHit = nextSig;
    savePersonalProgress(prog);
    invalidateListCaches();
    return { signatureHit: nextSig };
  } catch (err) {
    return { signatureHit: prog.signatureHit, errorType: classifyFirebaseError(err) };
  }
}

async function setLuckyEnding(_userId, rawEnding) {
  const trimmed = String(rawEnding === undefined || rawEnding === null ? '' : rawEnding).trim();
  if (!trimmed || !/^\d{1,2}$/.test(trimmed)) {
    return { success: false, reason: 'invalid' };
  }
  const num = Number(trimmed);
  if (!Number.isInteger(num) || num < 0 || num > 99) {
    return { success: false, reason: 'invalid' };
  }
  const ending = String(num).padStart(2, '0');
  const today = getLocalDateKey();
  const prog = loadPersonalProgress();

  if (prog.luckyDaily && prog.luckyDaily.date === today) {
    return { success: false, reason: 'already_set', ending: prog.luckyDaily.ending };
  }

  // Require the chosen ending to be at least LUCKY_MIN_AHEAD (30) clicks ahead of the current counter
  const currentCount = Math.max(0, Math.floor(Number(cache.counter) || 0));
  let clicksAhead = (num - (currentCount % 100) + 100) % 100;
  if (clicksAhead === 0) clicksAhead = 100;
  if (clicksAhead < LUCKY_MIN_AHEAD) {
    return {
      success: false,
      reason: 'too_close',
      ending,
      clicksAhead,
      minAhead: LUCKY_MIN_AHEAD,
    };
  }

  prog.luckyDaily = { date: today, ending };
  savePersonalProgress(prog);
  return { success: true, ending, clicksAhead };
}

async function recordActiveTime(_userId, deltaMs) {
  if (!Number.isFinite(deltaMs) || deltaMs <= 0) return;
  const prog = loadPersonalProgress();
  prog.totalActiveMs = (prog.totalActiveMs || 0) + Math.floor(deltaMs);
  savePersonalProgress(prog);
}

/**
 * Derives Combo Record & Hit of the Week from the already-cached Hall of Fame (0 extra Firebase reads!).
 */
async function getHighlights() {
  const Rules = getRulesEngine();
  const entries = cache.hofEntries;
  const cutoff = Date.now() - SEVEN_DAYS_MS;

  let comboRecord = null;
  let weeklyBestHit = null;
  let weeklyBestHitScore = -1;
  const weeklyHitsByUser = Object.create(null);

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const ruleCount = Array.isArray(entry.ruleIds) ? entry.ruleIds.length : 0;

    if (
      ruleCount >= 2 &&
      (!comboRecord ||
        ruleCount > comboRecord.comboCount ||
        (ruleCount === comboRecord.comboCount && entry.number > comboRecord.number))
    ) {
      comboRecord = {
        comboCount: ruleCount,
        number: entry.number,
        userId: entry.userId,
        userName: entry.userName,
        rarity: entry.rarity,
        ruleIds: entry.ruleIds.slice(),
      };
    }

    if (entry.tsMs >= cutoff) {
      weeklyHitsByUser[entry.userId] = (weeklyHitsByUser[entry.userId] || 0) + 1;
      const rarityScore = (Rules.RARITY_RANK[entry.rarity] || 1) * 100 + ruleCount * 10;
      if (rarityScore > weeklyBestHitScore) {
        weeklyBestHitScore = rarityScore;
        weeklyBestHit = {
          number: entry.number,
          userId: entry.userId,
          userName: entry.userName,
          rarity: entry.rarity,
          ruleIds: entry.ruleIds.slice(),
          isCombo: ruleCount >= 2,
        };
      }
    }
  }

  let weeklyChampionUserId =
    cache.leaderboardRaw &&
    cache.leaderboardRaw.weekly &&
    cache.leaderboardRaw.weekly.topPlayers &&
    cache.leaderboardRaw.weekly.topPlayers.length > 0
      ? cache.leaderboardRaw.weekly.topPlayers[0].userId
      : null;
  if (!weeklyChampionUserId) {
    let maxWeeklyHits = 0;
    Object.keys(weeklyHitsByUser).forEach((uid) => {
      if (weeklyHitsByUser[uid] > maxWeeklyHits) {
        maxWeeklyHits = weeklyHitsByUser[uid];
        weeklyChampionUserId = uid;
      }
    });
  }

  return {
    comboRecord,
    weeklyBestHit,
    weeklyChampionUserId,
  };
}

async function fetchWorldErasCached() {
  const now = Date.now();
  if (now - cache.erasFetchedAt < ERAS_CACHE_TTL_MS && cache.erasFetchedAt > 0) {
    return cache.eras;
  }
  try {
    exitStandby();
    const snap = await get(ref(db, 'eras'));
    const map = {};
    if (snap.exists()) {
      snap.forEach((child) => {
        const v = child.val();
        if (v && typeof v.n === 'number') {
          map[String(v.n)] = {
            number: v.n,
            reachedAt: new Date(Number(v.t) || now).toISOString(),
            reachedByUserId: String(v.u || ''),
            reachedByName: String(v.nm || 'Player'),
          };
        }
      });
    }
    cache.eras = map;
    cache.erasFetchedAt = now;
  } catch (_err) {
    // Keep previous cached eras
  }
  return cache.eras;
}

async function getPlayerProgress(userId) {
  const localUser = getOrCreateLocalUser();
  const uid = userId || localUser.userId;
  const prog = loadPersonalProgress();
  const erasMap = await fetchWorldErasCached();

  const today = getLocalDateKey();
  const daily =
    prog.daily && prog.daily.date === today
      ? {
          ...prog.daily,
          done: { ...(prog.daily.done || { clicks: false, hits: false, stars: false }) },
        }
      : {
          date: today,
          clicks: 0,
          hits: 0,
          stars: 0,
          done: { clicks: false, hits: false, stars: false },
          completedTotal: Number(prog.daily && prog.daily.completedTotal) || 0,
        };

  const yesterday = getYesterdayDateKey();
  const activeStreak =
    prog.streak.lastActiveDate === today || prog.streak.lastActiveDate === yesterday
      ? prog.streak.current || 0
      : 0;

  const eras = WORLD_ERAS.map((num) => ({
    number: num,
    reached: erasMap[String(num)] || null,
    badgeOwned: prog.eraBadges.includes(num),
    currentCount: cache.counter,
  }));

  return {
    userId: uid,
    clicks: prog.clicks || 0,
    hofCount: prog.hofCount || 0,
    totalWorldClicks: cache.counter,
    discoveredRules: { ...prog.discoveredRules },
    discoveredCount: Object.keys(prog.discoveredRules).length,
    bestCombo: prog.bestCombo || 0,
    bestRarity: prog.bestRarity || null,
    signatureHit: prog.signatureHit ? { ...prog.signatureHit } : null,
    totalActiveMs: prog.totalActiveMs || 0,
    totalActiveDays: Math.max(
      prog.totalActiveDays || 0,
      prog.streak.best || 0,
      prog.clicks > 0 ? 1 : 0
    ),
    streak: {
      current: activeStreak,
      best: prog.streak.best || 0,
    },
    daily,
    dailyTargets: { ...DAILY_TARGETS },
    unlockedThemes: prog.unlockedThemes.slice(),
    assists: prog.assists || 0,
    luckyHits: prog.luckyHits || 0,
    luckyToday: prog.luckyDaily && prog.luckyDaily.date === today ? prog.luckyDaily.ending : null,
    eventBadges: prog.eventBadges.slice(),
    eras,
  };
}

async function exportProfileBackup() {
  const localUser = getOrCreateLocalUser();
  const prog = loadPersonalProgress();
  const cycle = getActivityCycle();
  const mascotStats =
    window.ZeroToN &&
    window.ZeroToN.Mascots &&
    typeof window.ZeroToN.Mascots.getStats === 'function'
      ? window.ZeroToN.Mascots.getStats()
      : null;

  return {
    v: 1,
    exportedAt: new Date().toISOString(),
    user: { ...localUser },
    prefs: {
      lang: getSavedLanguage() || 'de',
      theme: getSavedTheme(),
      sound: getSoundEnabled(),
      fx: getFxEnabled(),
    },
    player: {
      clicks: prog.clicks || 0,
      hofCount: prog.hofCount || 0,
      totalActiveDays: prog.totalActiveDays || 0,
      lastCloudDay: prog.lastCloudDay || null,
      weekKey: prog.weekKey || null,
      stars: parseCloudStars(prog.stars),
      discoveredRules: { ...prog.discoveredRules },
      bestCombo: prog.bestCombo || 0,
      bestRarity: prog.bestRarity || null,
      signatureHit: prog.signatureHit ? { ...prog.signatureHit } : null,
      totalActiveMs: prog.totalActiveMs || 0,
      streak: { ...prog.streak },
      unlockedThemes: prog.unlockedThemes.slice(),
      eraBadges: prog.eraBadges.slice(),
      eventBadges: prog.eventBadges.slice(),
      assists: prog.assists || 0,
      luckyHits: prog.luckyHits || 0,
      lastClickMilestone: prog.lastClickMilestone || 0,
      mascots: mascotStats ? { nova: mascotStats.nova || 0, piko: mascotStats.piko || 0 } : undefined,
      activityCycle: cycle
        ? {
            cycleDate: cycle.cycleDate || getLocalDateKey(),
            elapsedMs: Math.max(0, Number(cycle.elapsedMs) || 0),
            rhodiumElapsedMs: Math.max(
              0,
              Math.min(CYCLE_DURATION_MS, Number(cycle.rhodiumElapsedMs) || 0)
            ),
            spawnedInCycle: cycle.spawnedInCycle ? { ...cycle.spawnedInCycle } : undefined,
            caughtInCycle: cycle.caughtInCycle ? { ...cycle.caughtInCycle } : undefined,
          }
        : undefined,
    },
  };
}

async function importProfileBackup(backup) {
  if (!backup || backup.v !== 1 || !backup.user || !backup.user.userId) {
    throw new Error('Invalid backup');
  }
  const restoredUser = {
    userId: String(backup.user.userId).slice(0, 40),
    name: sanitizeName(backup.user.name, 'Zero-User'),
  };
  localStorage.setItem(KEYS.USER, JSON.stringify(restoredUser));
  if (!isDefaultGeneratedName(restoredUser.name)) {
    markNameCustomized();
  }

  if (backup.prefs) {
    if (backup.prefs.lang) saveLanguage(backup.prefs.lang);
    if (backup.prefs.theme) saveTheme(backup.prefs.theme);
    if (typeof backup.prefs.sound === 'boolean') saveSoundEnabled(backup.prefs.sound);
    if (typeof backup.prefs.fx === 'boolean') saveFxEnabled(backup.prefs.fx);
  }

  const base = createDefaultPersonalProgress();
  const p = backup.player || {};
  savePersonalProgress({
    ...base,
    clicks: Number(p.clicks) || 0,
    hofCount: Number(p.hofCount) || 0,
    totalActiveDays: Number(p.totalActiveDays) || 0,
    lastCloudDay: typeof p.lastCloudDay === 'string' ? p.lastCloudDay : null,
    weekKey: typeof p.weekKey === 'string' ? p.weekKey : null,
    stars: parseCloudStars(p.stars),
    discoveredRules: p.discoveredRules && typeof p.discoveredRules === 'object' ? p.discoveredRules : {},
    bestCombo: Number(p.bestCombo) || 0,
    bestRarity: p.bestRarity || null,
    signatureHit: p.signatureHit || null,
    totalActiveMs: Number(p.totalActiveMs) || 0,
    streak: p.streak || base.streak,
    unlockedThemes: Array.isArray(p.unlockedThemes) ? p.unlockedThemes.slice() : [],
    eraBadges: Array.isArray(p.eraBadges) ? p.eraBadges.slice() : [],
    eventBadges: Array.isArray(p.eventBadges) ? p.eventBadges.slice() : [],
    assists: Number(p.assists) || 0,
    luckyHits: Number(p.luckyHits) || 0,
    lastClickMilestone: Number(p.lastClickMilestone) || 0,
  });

  if (p.activityCycle && typeof p.activityCycle === 'object') {
    const todayKey = getLocalDateKey();
    const savedRhodium = Math.max(
      0,
      Math.min(CYCLE_DURATION_MS, Number(p.activityCycle.rhodiumElapsedMs) || 0)
    );
    const freshCycle = createFreshActivityCycle(savedRhodium);
    if (p.activityCycle.cycleDate === todayKey) {
      freshCycle.elapsedMs = Math.max(0, Number(p.activityCycle.elapsedMs) || 0);
      if (p.activityCycle.spawnedInCycle && typeof p.activityCycle.spawnedInCycle === 'object') {
        freshCycle.spawnedInCycle = {
          ...freshCycle.spawnedInCycle,
          iron: Boolean(p.activityCycle.spawnedInCycle.iron),
          copper: Boolean(p.activityCycle.spawnedInCycle.copper),
          silver: Boolean(p.activityCycle.spawnedInCycle.silver),
          gold: Boolean(p.activityCycle.spawnedInCycle.gold),
          rhodium: Boolean(p.activityCycle.spawnedInCycle.rhodium),
        };
      }
      if (p.activityCycle.caughtInCycle && typeof p.activityCycle.caughtInCycle === 'object') {
        freshCycle.caughtInCycle = {
          ...freshCycle.caughtInCycle,
          iron: Boolean(p.activityCycle.caughtInCycle.iron),
          copper: Boolean(p.activityCycle.caughtInCycle.copper),
          silver: Boolean(p.activityCycle.caughtInCycle.silver),
          gold: Boolean(p.activityCycle.caughtInCycle.gold),
          rhodium: Boolean(p.activityCycle.caughtInCycle.rhodium),
        };
      }
    }
    saveActivityCycle(freshCycle);
  }

  if (
    p.mascots &&
    typeof p.mascots === 'object' &&
    window.ZeroToN &&
    window.ZeroToN.Mascots &&
    typeof window.ZeroToN.Mascots.setStats === 'function'
  ) {
    window.ZeroToN.Mascots.setStats(p.mascots);
  }

  invalidateListCaches();
  return { user: restoredUser, prefs: backup.prefs || {} };
}

export const Storage = {
  STANDARD_COOLDOWN_MS,
  CELEBRATION_COOLDOWN_MS,
  NAME_CHANGE_COOLDOWN_MS,
  STAR_TIERS,
  STAR_TIERS_NOBLE,
  STAR_DURATION_MS,
  RHODIUM_DURATION_MS,
  CYCLE_DURATION_MS,
  getLocalDateKey,
  BASE_THEMES,
  PRESTIGE_THEMES,
  WORLD_ERAS,
  DAILY_TARGETS,
  CACHE_TTL_MS,
  HOF_PAGE_SIZE,
  LEADERBOARD_LIMIT,
  LEADERBOARD_MIN_CLICKS,
  LUCKY_MIN_AHEAD,
  createEmptyStars,
  getOrCreateLocalUser,
  ensureOwnUsernameReserved,
  updatePlayerName,
  getSavedLanguage,
  saveLanguage,
  getSavedTheme,
  saveTheme,
  getSoundEnabled,
  saveSoundEnabled,
  getFxEnabled,
  saveFxEnabled,
  getConsentRecord,
  saveConsentRecord,
  hasSeenNameHint,
  markNameHintSeen,
  hasReaskedNameHint,
  markNameHintReasked,
  hasCustomizedName,
  markNameCustomized,
  getNameChangeCooldownRemainingMs,
  isLocalNameLocked,
  isTextAppropriate,
  getActivityCycle,
  saveActivityCycle,
  resetActivityCycle,
  subscribeCounter,
  enterStandby,
  exitStandby,
  isStandby,
  invalidateListCaches,
  getCounterState,
  getPlayerCooldown,
  registerClick,
  registerStarCatch,
  setHallEngraving,
  setLuckyEnding,
  exportProfileBackup,
  importProfileBackup,
  setSignatureHit,
  recordActiveTime,
  getHighlights,
  getPlayerProgress,
  getHallOfFame,
  getLeaderboard,
};

window.ZeroToN = window.ZeroToN || {};
window.ZeroToN.Storage = Storage;
