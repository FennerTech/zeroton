/**
 * ZeroToN — Special Number Rule Engine (All 31 Categories)
 * Pure, deterministic evaluation functions keyed by fixed technical rule IDs (r01–r31).
 */
(function (global) {
  'use strict';

  const RARITY_RANK = {
    bronze: 1,
    silver: 2,
    gold: 3,
    legendary: 4,
  };

  // Fixed lookup sets
  const CLOCK_TIMES = new Set([700, 1200, 1800, 2000, 2222, 2359]);
  const HISTORIC_YEARS = new Set([1969, 1984, 1989, 1999, 2000, 2026, 2027, 2077, 2100]);
  const PERFECT_NUMBERS = new Set([28, 496, 8128, 33550336, 8589869056, 137438691328]);
  const MATH_CONSTANTS = new Set([314, 1618, 2718, 3141, 31415, 27182]);
  const SPECIAL_VAULT = new Set([1337, 2026, 4242, 6464, 9001]);

  const CALCULATOR_WORDS = {
    707: 'LOL',
    710: 'OIL',
    7353: 'ESEL',
    38317: 'LIEBE',
    77345: 'SHELL',
  };

  const MATH_CONSTANT_LABELS = {
    314: 'π',
    1618: 'φ',
    2718: 'e',
    3141: 'π',
    31415: 'π',
    27182: 'e',
  };

  // Precompute all Fibonacci numbers >= 89 up to Number.MAX_SAFE_INTEGER (exact, O(1) lookup)
  const FIBONACCI_SET = (function buildFibonacciSet() {
    const set = new Set();
    let a = 1;
    let b = 1;
    while (b <= Number.MAX_SAFE_INTEGER) {
      if (b >= 89) set.add(b);
      const next = a + b;
      a = b;
      b = next;
    }
    return set;
  })();

  // Precompute all Factorials >= 120 (5!) up to Number.MAX_SAFE_INTEGER
  const FACTORIAL_SET = (function buildFactorialSet() {
    const set = new Set();
    let fact = 1;
    for (let i = 1; i <= 20; i++) {
      fact *= i;
      if (fact > Number.MAX_SAFE_INTEGER) break;
      if (fact >= 120) set.add(fact);
    }
    return set;
  })();

  const STROBO_MAP = {
    '0': '0',
    '1': '1',
    '6': '9',
    '8': '8',
    '9': '6',
  };

  function isTriangular(n) {
    if (n < 55) return false;
    const disc = 8 * n + 1;
    const root = Math.round(Math.sqrt(disc));
    if (root * root !== disc) return false;
    const k = (root - 1) / 2;
    return Number.isInteger(k) && (k * (k + 1)) / 2 === n;
  }

  function isSquare(n) {
    if (n < 100) return false;
    const r = Math.round(Math.sqrt(n));
    return r * r === n;
  }

  function isCube(n) {
    if (n < 125) return false;
    const r = Math.round(Math.cbrt(n));
    return r * r * r === n;
  }

  function isStrobogrammatic(s) {
    if (s.length < 2) return false;
    for (let i = 0, j = s.length - 1; i <= j; i++, j--) {
      if (STROBO_MAP[s[i]] !== s[j]) return false;
    }
    return true;
  }

  function isPowerOfTwo(n) {
    if (n < 128) return false;
    const bn = BigInt(n);
    return (bn & (bn - 1n)) === 0n;
  }

  function isBitLimit(n) {
    if (n < 127) return false;
    const bn = BigInt(n) + 1n;
    return (bn & (bn - 1n)) === 0n;
  }

  function isArmstrong(n, s) {
    if (n < 153) return false;
    const len = s.length;
    let sum = 0;
    for (let i = 0; i < len; i++) {
      sum += Math.pow(Number(s[i]), len);
      if (sum > n) return false;
    }
    return sum === n;
  }

  function countTrailingIdentical(s) {
    if (!s.length) return 0;
    const last = s[s.length - 1];
    let count = 1;
    for (let i = s.length - 2; i >= 0; i--) {
      if (s[i] === last) count++;
      else break;
    }
    return count;
  }

  /**
   * All 31 rules in exact specification order.
   * - displayRarity: shown in Rules overview (includes dual tiers like 'bronze-silver')
   * - resolveRarity(n, s): returns concrete rarity ('bronze' | 'silver' | 'gold' | 'legendary') for a hit
   * - check(n, s, ctx): returns boolean
   */
  const RULE_DEFINITIONS = [
    // Bronze
    {
      id: 'r01',
      displayRarity: 'bronze',
      resolveRarity: () => 'bronze',
      check: (n) => n >= 100 && n % 100 === 0,
    },
    {
      id: 'r02',
      displayRarity: 'bronze',
      resolveRarity: () => 'bronze',
      check: (n) => n >= 50 && n % 100 === 50,
    },
    {
      id: 'r03',
      displayRarity: 'bronze',
      resolveRarity: () => 'bronze',
      check: (n) => n % 100 === 42 || n % 100 === 64,
    },
    {
      id: 'r04',
      displayRarity: 'bronze',
      resolveRarity: () => 'bronze',
      baton: true,
      check: (n) => n % 100 === 99,
    },
    {
      id: 'r05',
      displayRarity: 'bronze',
      resolveRarity: () => 'bronze',
      baton: true,
      check: (n, _s, ctx) => {
        if (n < 101 || n % 100 !== 1) return false;
        // Baton Rule: Fresh Start (01) only awarded if a DIFFERENT player clicked 01 than 00 right before
        if (
          ctx &&
          ctx.lastCentury &&
          ctx.lastCentury.number === n - 1 &&
          ctx.lastCentury.userId &&
          ctx.userId &&
          ctx.lastCentury.userId === ctx.userId
        ) {
          return false;
        }
        return true;
      },
    },

    // Bronze / Silver
    {
      id: 'r06',
      displayRarity: 'bronze-silver',
      resolveRarity: (_n, s) => (countTrailingIdentical(s) >= 4 ? 'silver' : 'bronze'),
      check: (_n, s) => countTrailingIdentical(s) >= 3,
    },

    // Silver
    {
      id: 'r07',
      displayRarity: 'silver',
      resolveRarity: () => 'silver',
      check: (n) => n >= 500 && n % 500 === 0,
    },
    {
      id: 'r08',
      displayRarity: 'silver',
      resolveRarity: () => 'silver',
      check: (_n, s) => {
        if (s.length < 3) return false;
        const a = Number(s[s.length - 3]);
        const b = Number(s[s.length - 2]);
        const c = Number(s[s.length - 1]);
        return (b - a === 1 && c - b === 1) || (b - a === -1 && c - b === -1);
      },
    },
    {
      id: 'r09',
      displayRarity: 'silver',
      resolveRarity: () => 'silver',
      check: (_n, s) => {
        if (s.length < 4) return false;
        const t = s.slice(-4);
        return t[0] === t[1] && t[2] === t[3] && t[0] !== t[2];
      },
    },
    {
      id: 'r10',
      displayRarity: 'silver',
      resolveRarity: () => 'silver',
      check: (_n, s) => {
        if (s.length < 4) return false;
        const t = s.slice(-4);
        return t[0] === t[2] && t[1] === t[3] && t[0] !== t[1];
      },
    },
    {
      id: 'r11',
      displayRarity: 'silver',
      resolveRarity: () => 'silver',
      check: (n) => isTriangular(n),
    },
    {
      id: 'r12',
      displayRarity: 'silver',
      resolveRarity: () => 'silver',
      check: (n) => CLOCK_TIMES.has(n),
    },

    // Silver / Gold
    {
      id: 'r13',
      displayRarity: 'silver-gold',
      resolveRarity: (_n, s) => (s.length >= 5 ? 'gold' : 'silver'),
      check: (_n, s) => {
        if (s.length < 3) return false;
        for (let i = 0, j = s.length - 1; i < j; i++, j--) {
          if (s[i] !== s[j]) return false;
        }
        return true;
      },
    },
    {
      id: 'r14',
      displayRarity: 'silver-gold',
      resolveRarity: (n) => (n >= 1000 ? 'gold' : 'silver'),
      check: (n, _s, ctx) => Boolean(ctx && typeof ctx.mysteryTarget === 'number' && n === ctx.mysteryTarget),
    },

    // Gold
    {
      id: 'r15',
      displayRarity: 'gold',
      resolveRarity: () => 'gold',
      check: (_n, s) => s.length >= 3 && /^[01]+$/.test(s),
    },
    {
      id: 'r16',
      displayRarity: 'gold',
      resolveRarity: () => 'gold',
      check: (n) => isSquare(n),
    },
    {
      id: 'r17',
      displayRarity: 'gold',
      resolveRarity: () => 'gold',
      check: (_n, s) => isStrobogrammatic(s),
    },
    {
      id: 'r18',
      displayRarity: 'gold',
      resolveRarity: () => 'gold',
      check: (_n, s) => /[1-9]0{3,}[1-9]/.test(s),
    },
    {
      id: 'r19',
      displayRarity: 'gold',
      resolveRarity: () => 'gold',
      check: (n) => HISTORIC_YEARS.has(n),
    },

    // Gold / Legendary
    {
      id: 'r20',
      displayRarity: 'gold-legendary',
      resolveRarity: (n) => (n >= 1000 ? 'legendary' : 'gold'),
      check: (n) => isCube(n),
    },
    {
      id: 'r21',
      displayRarity: 'gold-legendary',
      resolveRarity: (_n, s) => (s.length >= 8 ? 'legendary' : 'gold'),
      check: (_n, s) => {
        if (s.length < 6 || s.length % 2 !== 0) return false;
        const half = s.length / 2;
        return s.slice(0, half) === s.slice(half);
      },
    },

    // Legendary
    {
      id: 'r22',
      displayRarity: 'legendary',
      resolveRarity: () => 'legendary',
      check: (_n, s) => s.length >= 3 && /^(\d)\1+$/.test(s),
    },
    {
      id: 'r23',
      displayRarity: 'legendary',
      resolveRarity: () => 'legendary',
      check: (n) => isPowerOfTwo(n),
    },
    {
      id: 'r24',
      displayRarity: 'legendary',
      resolveRarity: () => 'legendary',
      check: (n) => isBitLimit(n),
    },
    {
      id: 'r25',
      displayRarity: 'legendary',
      resolveRarity: () => 'legendary',
      check: (n) => FIBONACCI_SET.has(n),
    },
    {
      id: 'r26',
      displayRarity: 'legendary',
      resolveRarity: () => 'legendary',
      check: (n) => FACTORIAL_SET.has(n),
    },
    {
      id: 'r27',
      displayRarity: 'legendary',
      resolveRarity: () => 'legendary',
      check: (n, s) => isArmstrong(n, s),
    },
    {
      id: 'r28',
      displayRarity: 'legendary',
      resolveRarity: () => 'legendary',
      check: (n) => PERFECT_NUMBERS.has(n),
    },
    {
      id: 'r29',
      displayRarity: 'legendary',
      resolveRarity: () => 'legendary',
      check: (n) => MATH_CONSTANTS.has(n),
    },
    {
      id: 'r30',
      displayRarity: 'legendary',
      resolveRarity: () => 'legendary',
      check: (n) => Object.prototype.hasOwnProperty.call(CALCULATOR_WORDS, n),
    },
    {
      id: 'r31',
      displayRarity: 'legendary',
      resolveRarity: () => 'legendary',
      check: (n) => SPECIAL_VAULT.has(n),
    },
  ];

  const RULE_MAP = Object.create(null);
  RULE_DEFINITIONS.forEach((rule) => {
    RULE_MAP[rule.id] = rule;
  });

  function getHighestRarity(ruleIds, number) {
    const s = String(number);
    let highest = 'bronze';
    let highestRank = 0;
    for (let i = 0; i < ruleIds.length; i++) {
      const def = RULE_MAP[ruleIds[i]];
      if (!def) continue;
      const r = def.resolveRarity(number, s);
      const rank = RARITY_RANK[r] || 1;
      if (rank > highestRank) {
        highestRank = rank;
        highest = r;
      }
    }
    return highest;
  }

  /**
   * Evaluates a positive integer against all 31 rules.
   * @param {number} n
   * @param {{ mysteryTarget?: number, lastCentury?: { number: number, userId: string } | null, userId?: string }} ctx
   */
  function evaluateNumber(n, ctx) {
    if (!Number.isInteger(n) || n <= 0) {
      return {
        number: n,
        ruleIds: [],
        rarity: null,
        isCombo: false,
        batonBlocked01: false,
        hitMystery: false,
      };
    }

    const s = String(n);
    const context = ctx || {};
    const matchedIds = [];

    const batonBlocked01 =
      n >= 101 &&
      n % 100 === 1 &&
      Boolean(
        context.lastCentury &&
          context.lastCentury.number === n - 1 &&
          context.lastCentury.userId &&
          context.userId &&
          context.lastCentury.userId === context.userId
      );

    for (let i = 0; i < RULE_DEFINITIONS.length; i++) {
      const rule = RULE_DEFINITIONS[i];
      if (rule.check(n, s, context)) {
        matchedIds.push(rule.id);
      }
    }

    const rarity = matchedIds.length > 0 ? getHighestRarity(matchedIds, n) : null;

    return {
      number: n,
      ruleIds: matchedIds,
      rarity,
      isCombo: matchedIds.length >= 2,
      batonBlocked01,
      hitMystery: matchedIds.includes('r14'),
    };
  }

  function getRuleExtraBadge(ruleId, number) {
    if (ruleId === 'r30' && Object.prototype.hasOwnProperty.call(CALCULATOR_WORDS, number)) {
      return CALCULATOR_WORDS[number];
    }
    if (ruleId === 'r29' && Object.prototype.hasOwnProperty.call(MATH_CONSTANT_LABELS, number)) {
      return MATH_CONSTANT_LABELS[number];
    }
    return null;
  }

  /**
   * Radar helper: checks whether any non-mystery special number lies within `maxLookahead` clicks.
   * Deliberately omits mystery target (r14) and never exposes which number or rule is ahead.
   */
  function getNextSpecialDistance(currentCount, maxLookahead) {
    const base = Math.floor(Number(currentCount) || 0);
    const limit = Math.max(1, Math.min(10, Number(maxLookahead) || 5));
    for (let step = 1; step <= limit; step++) {
      const candidate = base + step;
      if (!Number.isSafeInteger(candidate) || candidate <= 0) break;
      const res = evaluateNumber(candidate, { mysteryTarget: null });
      if (res.ruleIds.length > 0) {
        return step;
      }
    }
    return null;
  }

  /**
   * Assist helper: checks whether `number + 1` hits a Gold or Legendary non-mystery rule,
   * while `number` itself did not hit Gold or Legendary.
   */
  function checkAssistForNext(currentNumber, currentRarity) {
    const n = Math.floor(Number(currentNumber) || 0);
    if (n <= 0 || !Number.isSafeInteger(n + 1)) return null;
    if (currentRarity === 'gold' || currentRarity === 'legendary') return null;

    const nextEval = evaluateNumber(n + 1, { mysteryTarget: null });
    if (nextEval.rarity === 'gold' || nextEval.rarity === 'legendary') {
      return {
        nextNumber: n + 1,
        nextRarity: nextEval.rarity,
      };
    }
    return null;
  }

  const Rules = {
    RARITY_RANK,
    RULE_DEFINITIONS,
    RULE_MAP,
    CALCULATOR_WORDS,
    evaluateNumber,
    getHighestRarity,
    getRuleExtraBadge,
    getNextSpecialDistance,
    checkAssistForNext,
  };

  global.ZeroToN = global.ZeroToN || {};
  global.ZeroToN.Rules = Rules;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Rules;
  }
})(typeof window !== 'undefined' ? window : globalThis);
