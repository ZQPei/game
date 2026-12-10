/* ForgeTax 2D · 铸剑纳贡 (Authentic 5-Outcome Odds Bar Engine) */

const SWORD_TIERS = [
  { id: 'blank',      minLevel: 0,  min: 0,     name: '粗铁坯',         tierLabel: 'Tier 0 · 毛坯', color: '#94a3b8', glow: '#64748b', flavor: '刚从炉里夹出来的铁条，一切奇迹的起点。' },
  { id: 'shortsword', minLevel: 2,  min: 100,   name: '铁匠短剑',       tierLabel: 'Tier 1 · 凡铁', color: '#cbd5e1', glow: '#94a3b8', flavor: '中规中矩的防身短剑，巨龙勉强塞牙缝。' },
  { id: 'longsword',  minLevel: 4,  min: 260,   name: '精钢长剑',       tierLabel: 'Tier 2 · 精良', color: '#60a5fa', glow: '#3b82f6', flavor: '经过反复锻打的精钢，寒光凛冽。' },
  { id: 'runeblade',  minLevel: 7,  min: 700,   name: '符文重剑',       tierLabel: 'Tier 3 · 稀有', color: '#a78bfa', glow: '#8b5cf6', flavor: '剑身浮现古老符文，隐约传来低鸣。' },
  { id: 'chainsaw',   minLevel: 10, min: 1800,  name: '链锯魔剑',       tierLabel: 'Tier 4 · 史诗', color: '#fb923c', glow: '#ea580c', flavor: '不知道为什么铁匠铺能敲出带齿轮的剑，但它确实很贵。' },
  { id: 'holy',       minLevel: 13, min: 4500,  name: '圣光裁决剑',     tierLabel: 'Tier 5 · 传说', color: '#fde047', glow: '#eab308', flavor: '圣洁的金光照亮了阴暗的龙巢铁匠铺。' },
  { id: 'tuna',       minLevel: 16, min: 11000, name: '冰冻金枪鱼',     tierLabel: 'Tier 6 · 彩蛋', color: '#38bdf8', glow: '#0284c7', flavor: '敲着敲着它变成了海鲜……但巨龙竟然非常喜欢！' },
  { id: 'dragonbane', minLevel: 19, min: 28000, name: '弑龙星陨剑',     tierLabel: 'Tier 7 · 神话', color: '#f43f5e', glow: '#e11d48', flavor: '以星辰余烬锻造，足以令贪婪的巨龙胆寒。' },
  { id: 'universe',   minLevel: 22, min: 70000, name: '全宇宙最贵的剑', tierLabel: 'Tier 8 · 终极', color: '#facc15', glow: '#f472b6', flavor: '一锤入魂，估值突破天际，连巨龙都买不起！' },
];

// Authentic ForgeTax 5-outcome base ticket weights by Enhancement Level (+0, +1, +2 ...)
// +0 ~ +2 have 0% Break so early forging builds momentum; Break ramps up smoothly from +3 onward.
const BASE_ODDS_BY_LEVEL = [
  { great: 20, success: 75, hold: 5,  damage: 0,  break: 0  }, // +0 (0% Break)
  { great: 17, success: 68, hold: 10, damage: 5,  break: 0  }, // +1 (0% Break)
  { great: 15, success: 60, hold: 12, damage: 13, break: 0  }, // +2 (0% Break)
  { great: 12, success: 52, hold: 14, damage: 18, break: 4  }, // +3 (4% Break)
  { great: 11, success: 46, hold: 15, damage: 21, break: 7  }, // +4 (7% Break)
  { great: 10, success: 40, hold: 16, damage: 23, break: 11 }, // +5 (11% Break)
  { great: 9,  success: 36, hold: 16, damage: 24, break: 15 }, // +6 (15% Break)
  { great: 8,  success: 32, hold: 16, damage: 24, break: 20 }, // +7 (20% Break)
  { great: 7,  success: 28, hold: 15, damage: 25, break: 25 }, // +8 (25% Break)
  { great: 6,  success: 25, hold: 14, damage: 25, break: 30 }, // +9 (30% Break)
  { great: 5,  success: 22, hold: 14, damage: 25, break: 34 }, // +10 (34% Break)
  { great: 5,  success: 20, hold: 13, damage: 24, break: 38 }, // +11 (38% Break)
  { great: 4,  success: 18, hold: 13, damage: 24, break: 41 }, // +12 (41% Break)
  { great: 4,  success: 17, hold: 12, damage: 23, break: 44 }, // +13 (44% Break)
  { great: 4,  success: 16, hold: 11, damage: 22, break: 47 }, // +14 (47% Break)
];

const OUTCOME_META = [
  { key: 'great',   icon: '⭐', name: '大成功', sub: '+2级 · ×1.35', cls: 'oc-great'   },
  { key: 'success', icon: '✅', name: '成功',   sub: '+1级',         cls: 'oc-success' },
  { key: 'hold',    icon: '⏸️', name: '维持',   sub: '等级不变',      cls: 'oc-hold'    },
  { key: 'damage',  icon: '⬇️', name: '受损',   sub: '-1级 (不碎)',   cls: 'oc-damage'  },
  { key: 'break',   icon: '💀', name: '碎裂',   sub: '毁成废铁',      cls: 'oc-break'   },
];

const RELICS = [
  { id: 'bent_nail',      name: '弯钉',       icon: '🔩', cost: 160,  desc: '每把新剑的初始基础价值 +35 G（所有强化倍率均可放大此值）。' },
  { id: 'warding_anvil',  name: '稳健铁砧',   icon: '🛡️', cost: 240,  desc: '所有长剑的 💀碎裂 权重乘算 -25%（实时体现在概率条上）。' },
  { id: 'lucky_coal',     name: '幸运炭块',   icon: '🪨', cost: 220,  desc: '✅成功 与 ⭐大成功 的基础权重各 +25%。' },
  { id: 'cracked_splice', name: '裂纹护符',   icon: '🩹', cost: 260,  desc: '每次触发 ⬇️受损 时，本把剑的 💀碎裂 权重乘算 -20%（可叠加）。' },
  { id: 'patched_apron',  name: '补丁围裙',   icon: '🥋', cost: 200,  desc: '每次触发 ⬇️受损 或 ⏸️维持，直接向贡台补贴 15% 当前剑价。' },
  { id: 'dragon_scale',   name: '龙鳞护盾',   icon: '🐉', cost: 300,  desc: '每把新剑自带 1 层护盾，直接抵挡 1 次 💀碎裂。' },
  { id: 'refined_ore',    name: '精炼秘银',   icon: '💎', cost: 280,  desc: '每把新剑的初始基础价值翻倍（50 G → 100 G）。' },
  { id: 'quench_oil',     name: '淬火秘油',   icon: '🧪', cost: 250,  desc: '点击「回炉加热」后，本把剑的 💀碎裂 权重永久乘算 -30%。' },
  { id: 'scrap_melter',   name: '碎铁回收炉', icon: '♻️', cost: 220,  desc: '即使触发 💀碎裂，也会把碎前价值的 30% 折算进贡台。' },
  { id: 'midas_glove',    name: '点金手套',   icon: '🧤', cost: 380,  desc: '所有摆上贡台的剑，最终纳贡价值 +35%。' },
  { id: 'frenzy_bellows', name: '狂热风箱',   icon: '💨', cost: 420,  desc: '入神触发所需充能降至 7 次，且入神持续次数 +2。' },
  { id: 'crit_hammer',    name: '暴击重锤',   icon: '⚒️', cost: 480,  desc: '⭐大成功 权重 +50%，且大成功品质倍率从 ×1.35 升至 ×1.6。' },
  { id: 'double_anvil',   name: '双面铁砧',   icon: '🔔', cost: 540,  desc: '触发 ✅成功 或 ⭐大成功 时，30% 概率额外再升 +1 级。' },
  { id: 'phoenix_ash',    name: '凤凰灰烬',   icon: '🪶', cost: 600,  desc: '每轮纳贡周期可免疫 1 次 💀碎裂，并反手强化 +1 级。' },
  { id: 'master_stamp',   name: '大师印记',   icon: '💮', cost: 650,  desc: '每把新剑刚出炉即自带 +2 强化等级！' },
  { id: 'greedy_scale',   name: '贪婪天平',   icon: '⚖️', cost: 520,  desc: '强化等级达到 +6 及以上的剑，结算价值额外 ×1.5。' },
  { id: 'usury_pact',     name: '铁匠契约',   icon: '📜', cost: 350,  desc: '每轮额外获得 +2 铁坯，让你有更多容错与赌局机会。' },
  { id: 'vendor_coupon',  name: '售货机黑卡', icon: '🎫', cost: 450,  desc: '遗物售货机所有商品需求价值降低 25%。' },
  { id: 'slayer_soul',    name: '弑龙之魂',   icon: '👑', cost: 1100, desc: '你每拥有 1 件遗物，所有锻造出的剑最终价值 +15%（乘算）。' },
];

const CYCLE_QUOTAS = [300, 750, 1800, 4200, 9500, 22000, 50000];
const MAX_RACK = 3;
const STORAGE_KEY = 'forgetax_2d_meta_v1';

// Simple Web Audio Synth
const AudioSFX = {
  ctx: null,
  enabled: true,
  init() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },
  playTone(freq, type, duration, gainVal = 0.12, slideTo = null) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  },
  clang(pitch = 1) {
    this.playTone(520 * pitch, 'triangle', 0.14, 0.15, 240 * pitch);
    this.playTone(1180 * pitch, 'sine', 0.18, 0.08, 900 * pitch);
  },
  heat() {
    this.playTone(180, 'sawtooth', 0.18, 0.06, 360);
  },
  shatter() {
    this.playTone(200, 'sawtooth', 0.35, 0.18, 45);
    this.playTone(110, 'square', 0.25, 0.12, 35);
  },
  bell() {
    this.playTone(880, 'sine', 0.5, 0.14, 860);
    this.playTone(1320, 'sine', 0.35, 0.08, 1300);
  },
  relic() {
    this.playTone(523, 'sine', 0.12, 0.1);
    setTimeout(() => this.playTone(659, 'sine', 0.12, 0.1), 80);
    setTimeout(() => this.playTone(784, 'sine', 0.2, 0.12), 160);
  },
  storyCue(tone) {
    if (tone === 'danger') {
      this.playTone(130, 'sawtooth', 0.5, 0.09, 92);
      setTimeout(() => this.playTone(98, 'triangle', 0.55, 0.1, 73), 160);
    } else if (tone === 'victory') {
      this.playTone(392, 'triangle', 0.22, 0.1);
      setTimeout(() => this.playTone(523, 'triangle', 0.22, 0.1), 120);
      setTimeout(() => this.playTone(659, 'triangle', 0.3, 0.12), 240);
      setTimeout(() => this.playTone(784, 'sine', 0.55, 0.14), 380);
    } else if (tone === 'heroic') {
      this.playTone(293, 'triangle', 0.25, 0.09);
      setTimeout(() => this.playTone(440, 'triangle', 0.35, 0.1), 130);
    } else {
      this.playTone(165, 'sine', 0.45, 0.08, 146);
    }
  },
};

// Persistent Meta
let meta = loadMeta();
function loadMeta() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return { unlocked: ['blank'], bestValue: 0 };
}
function saveMeta() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(meta));
  } catch (_) {}
}

let state = {};

function createInitialState() {
  return {
    cycle: 1,
    endless: false,
    blanks: 5,
    patience: 3,
    phoenixUsedThisCycle: false,
    altarSwords: [],
    altarBonusValue: 0,
    rack: [],
    ownedRelics: [],
    shopRelics: [],
    frenzyCharge: 0,
    frenzyLeft: 0,
    currentSword: null, // { baseValue, level, greatMult, strikes, heat, reheatLeft, shields, breakFactor }
    stats: { forged: 0, shattered: 0, bestThisRun: 0 },
    gameOver: false,
  };
}

function hasRelic(id) {
  return state.ownedRelics.includes(id);
}

function getQuota(cycle) {
  if (cycle <= CYCLE_QUOTAS.length) return CYCLE_QUOTAS[cycle - 1];
  const extra = cycle - CYCLE_QUOTAS.length;
  return Math.round(CYCLE_QUOTAS[CYCLE_QUOTAS.length - 1] * Math.pow(2.2, extra));
}

function getFrenzyMax() {
  return hasRelic('frenzy_bellows') ? 7 : 10;
}

function getSwordTier(value) {
  let matched = SWORD_TIERS[0];
  for (const t of SWORD_TIERS) {
    if (value >= t.min) matched = t;
  }
  return matched;
}

// Compute live normalized 5-outcome probabilities for the current sword
function getLiveOdds(sword) {
  if (!sword) return null;
  const lvl = Math.max(0, sword.level);
  let base;
  if (lvl < BASE_ODDS_BY_LEVEL.length) {
    base = { ...BASE_ODDS_BY_LEVEL[lvl] };
  } else {
    const extra = lvl - (BASE_ODDS_BY_LEVEL.length - 1);
    const brk = Math.min(58, 47 + extra * 1.5);
    base = { great: 4, success: 15, hold: 10, damage: Math.max(13, 24 - extra), break: brk };
  }

  // Heat bonus: White-hot boosts Great/Success slightly
  if (sword.heat >= 3) {
    base.great *= 1.15;
    base.success *= 1.1;
  }

  // Relic modifiers (multiplicative, just like original ForgeTax)
  if (hasRelic('lucky_coal')) {
    base.success *= 1.25;
    base.great *= 1.25;
  }
  if (hasRelic('crit_hammer')) {
    base.great *= 1.5;
  }
  if (hasRelic('warding_anvil')) {
    base.break *= 0.75;
  }
  // Per-sword multiplicative break reduction (Quench Oil, Cracked Splice)
  base.break *= sword.breakFactor;

  // Frenzy mode: 0% Break! All break weight converts into Great & Success
  if (state.frenzyLeft > 0) {
    const shift = base.break;
    base.break = 0;
    base.success += shift * 0.65;
    base.great += shift * 0.35;
  }

  const total = base.great + base.success + base.hold + base.damage + base.break;
  return {
    great:   (base.great / total) * 100,
    success: (base.success / total) * 100,
    hold:    (base.hold / total) * 100,
    damage:  (base.damage / total) * 100,
    break:   (base.break / total) * 100,
  };
}

function getEffectiveSwordValue(sword, forAltar = false) {
  if (!sword) return 0;
  // Exponential scaling per enhancement level + Great quality multiplier
  let val = sword.baseValue * Math.pow(1.48, sword.level) * sword.greatMult;
  if (hasRelic('greedy_scale') && sword.level >= 6) {
    val *= 1.5;
  }
  if (hasRelic('slayer_soul') && state.ownedRelics.length > 0) {
    val *= Math.pow(1.15, state.ownedRelics.length);
  }
  if (forAltar && hasRelic('midas_glove')) {
    val *= 1.35;
  }
  return Math.round(val);
}

function getRelicCost(relic) {
  let c = relic.cost;
  if (hasRelic('vendor_coupon')) c = Math.round(c * 0.75);
  return c;
}

function getAltarTotal() {
  const swordsSum = state.altarSwords.reduce((acc, s) => acc + s.finalValue, 0);
  return swordsSum + state.altarBonusValue;
}

function unlockTierIfNeeded(val) {
  const tier = getSwordTier(val);
  if (!meta.unlocked.includes(tier.id)) {
    meta.unlocked.push(tier.id);
    addLog(`📖 解锁新图鉴：【${tier.name}】！`, 'log-gold');
  }
  if (val > meta.bestValue) {
    meta.bestValue = val;
  }
  if (val > state.stats.bestThisRun) {
    state.stats.bestThisRun = val;
  }
  saveMeta();
}

function rollShopRelics() {
  const pool = RELICS.filter((r) => !hasRelic(r.id));
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  state.shopRelics = shuffled.slice(0, 3).map((r) => r.id);
}

function startNewRun() {
  state = createInitialState();
  rollShopRelics();
  clearLog();
  addLog('🐉 巨龙咆哮着锁上了铁匠铺大门：“按时交出够格的长剑，否则把你烤了！”', 'log-gold');
  addLog('💡 原版规则：+0 ~ +2 级碎裂率为 0%，随着等级升高风险与收益同步暴涨！');
  hideModal('modal-result');
  render();
}

// Forge Actions
function startForging() {
  if (state.gameOver || state.currentSword) return;
  if (state.blanks <= 0) {
    addLog('⚠️ 本轮铁坯已耗尽！请敲响纳贡铃结算，或用剑架上的剑凑数。', 'log-bad');
    return;
  }
  state.blanks -= 1;
  const baseVal = (hasRelic('refined_ore') ? 100 : 50) + (hasRelic('bent_nail') ? 35 : 0);
  const startLvl = hasRelic('master_stamp') ? 2 : 0;
  state.currentSword = {
    baseValue: baseVal,
    level: startLvl,
    greatMult: 1.0,
    strikes: 0,
    heat: 3, // 3 = 白热, 2 = 红热, 1 = 温热
    reheatLeft: 1,
    shields: hasRelic('dragon_scale') ? 1 : 0,
    breakFactor: 1.0,
  };
  AudioSFX.heat();
  addLog(`🔥 投入新铁坯并加热至白热（基础 ${baseVal} G，起始 +${startLvl} 级）。`);
  render();
}

function reheatSword() {
  const sword = state.currentSword;
  if (!sword || sword.reheatLeft <= 0) return;
  sword.reheatLeft -= 1;
  sword.heat = 3;
  AudioSFX.heat();
  let msg = '🔥 回炉加热成功！炉温恢复至白热（成功/大成功权重提升）。';
  if (hasRelic('quench_oil')) {
    sword.breakFactor *= 0.7;
    msg += ' 🧪 淬火秘油生效：本剑碎裂权重乘算 -30%！';
  }
  spawnFloat('🔥 白热回炉！', '#fb923c');
  addLog(msg, 'log-good');
  render();
}

function rollOutcome(odds) {
  const r = Math.random() * 100;
  let acc = 0;
  for (const key of ['great', 'success', 'hold', 'damage', 'break']) {
    acc += odds[key];
    if (r < acc) return key;
  }
  return 'hold';
}

function strikeSword() {
  const sword = state.currentSword;
  if (!sword || state.gameOver) return;

  const inFrenzy = state.frenzyLeft > 0;
  const odds = getLiveOdds(sword);
  const outcome = rollOutcome(odds);

  triggerShake();

  // Handle Break
  if (outcome === 'break') {
    if (sword.shields > 0) {
      sword.shields -= 1;
      AudioSFX.clang(0.85);
      spawnFloat('🛡️ 护盾挡下碎裂！', '#38bdf8');
      addLog('🛡️ 龙鳞护盾抵挡了本次 💀碎裂，保住了这把剑！', 'log-good');
      render();
      return;
    }

    if (hasRelic('phoenix_ash') && !state.phoenixUsedThisCycle) {
      state.phoenixUsedThisCycle = true;
      sword.level += 1;
      sword.strikes += 1;
      AudioSFX.relic();
      spawnFloat('🪶 凤凰涅槃 +1级！', '#f472b6');
      addLog(`🪶 凤凰灰烬触发！免疫碎裂并反手强化至 +${sword.level} 级（${getEffectiveSwordValue(sword).toLocaleString()} G）！`, 'log-gold');
      unlockTierIfNeeded(getEffectiveSwordValue(sword));
      render();
      return;
    }

    const lostVal = getEffectiveSwordValue(sword);
    const lostLvl = sword.level;
    state.stats.shattered += 1;
    state.currentSword = null;
    state.frenzyCharge = 0;
    AudioSFX.shatter();
    spawnFloat('💥 碎裂！化作废铁！', '#ef4444');
    let msg = `💥 触发 💀碎裂（当时概率 ${odds.break.toFixed(1)}%）！+${lostLvl} 级、价值 ${lostVal.toLocaleString()} G 的长剑当场碎裂！`;
    if (hasRelic('scrap_melter')) {
      const scrap = Math.round(lostVal * 0.3);
      state.altarBonusValue += scrap;
      msg += ` ♻️ 碎铁回收炉挽回了 ${scrap.toLocaleString()} G 贡品值。`;
    }
    addLog(msg, 'log-bad');
    render();
    return;
  }

  // Non-break strike!
  sword.strikes += 1;
  if (inFrenzy) {
    state.frenzyLeft -= 1;
  }

  let popText = '';
  let popColor = '#86efac';
  let logCls = 'log-good';
  let detailMsg = '';

  if (outcome === 'great') {
    const gBonus = hasRelic('crit_hammer') ? 1.6 : 1.35;
    let lvlGain = 2;
    let dblText = '';
    if (hasRelic('double_anvil') && Math.random() < 0.3) {
      lvlGain += 1;
      dblText = '（双面铁砧再+1级！）';
    }
    sword.level += lvlGain;
    sword.greatMult *= gBonus;
    AudioSFX.clang(1.4);
    popText = `⭐ 大成功 +${lvlGain}级 (×${gBonus})!`;
    popColor = '#e9d5ff';
    logCls = 'log-gold';
    detailMsg = `⭐ 大成功${dblText}，强化至 +${sword.level} 级`;
  } else if (outcome === 'success') {
    let lvlGain = 1;
    let dblText = '';
    if (hasRelic('double_anvil') && Math.random() < 0.3) {
      lvlGain += 1;
      dblText = '（双面铁砧再+1级！）';
    }
    sword.level += lvlGain;
    AudioSFX.clang(1.1);
    popText = `✅ 成功 +${lvlGain}级`;
    popColor = '#86efac';
    detailMsg = `✅ 成功${dblText}，强化至 +${sword.level} 级`;
  } else if (outcome === 'hold') {
    AudioSFX.clang(0.9);
    popText = '⏸️ 维持（安全）';
    popColor = '#cbd5e1';
    logCls = 'log-item';
    detailMsg = `⏸️ 维持，保持 +${sword.level} 级`;
    if (hasRelic('patched_apron')) {
      const tip = Math.round(getEffectiveSwordValue(sword) * 0.15);
      state.altarBonusValue += tip;
      detailMsg += `（🥋补丁围裙补贴贡台 +${tip} G）`;
    }
  } else if (outcome === 'damage') {
    sword.level = Math.max(0, sword.level - 1);
    AudioSFX.clang(0.7);
    popText = '⬇️ 受损 -1级';
    popColor = '#fde68a';
    logCls = 'log-item';
    detailMsg = `⬇️ 受损，降至 +${sword.level} 级（未碎裂）`;
    if (hasRelic('cracked_splice')) {
      sword.breakFactor *= 0.8;
      detailMsg += '（🩹裂纹护符：本剑碎裂权重 -20%！）';
    }
    if (hasRelic('patched_apron')) {
      const tip = Math.round(getEffectiveSwordValue(sword) * 0.15);
      state.altarBonusValue += tip;
      detailMsg += `（🥋补丁围裙补贴贡台 +${tip} G）`;
    }
  }

  // Heat cools gradually
  if (sword.heat > 1) sword.heat -= 1;

  // Charge Frenzy if not already in Frenzy
  if (!inFrenzy) {
    state.frenzyCharge = Math.min(getFrenzyMax(), state.frenzyCharge + 1);
    if (state.frenzyCharge >= getFrenzyMax()) {
      state.frenzyCharge = 0;
      state.frenzyLeft = hasRelic('frenzy_bellows') ? 7 : 5;
      addLog(`🔥 充能满格！进入【入神 FRENZY】状态（接下来 ${state.frenzyLeft} 次挥锤碎裂率归零且成功率飙升）！`, 'log-gold');
    }
  }

  const effVal = getEffectiveSwordValue(sword);
  unlockTierIfNeeded(effVal);
  spawnFloat(popText, popColor);
  addLog(`🔨 第 ${sword.strikes} 锤：${detailMsg}，当前估值 ${effVal.toLocaleString()} G。`, logCls);

  render();
}

function sendCurrentToAltar() {
  const sword = state.currentSword;
  if (!sword || sword.strikes === 0) return;
  const finalValue = getEffectiveSwordValue(sword, true);
  const tier = getSwordTier(finalValue);
  state.altarSwords.push({
    name: `${tier.name} +${sword.level}`,
    tierLabel: tier.tierLabel,
    strikes: sword.strikes,
    finalValue,
  });
  state.stats.forged += 1;
  state.currentSword = null;
  unlockTierIfNeeded(finalValue);
  AudioSFX.bell();
  addLog(`🐉 将【${tier.name} +${sword.level}】（${finalValue.toLocaleString()} G）摆上了巨龙贡台！`, 'log-gold');
  render();
}

function sendCurrentToRack() {
  const sword = state.currentSword;
  if (!sword || sword.strikes === 0) return;
  if (state.rack.length >= MAX_RACK) {
    addLog('⚠️ 暂存剑架已满（最多 3 把），请先清理剑架。', 'log-bad');
    return;
  }
  const baseVal = getEffectiveSwordValue(sword, false);
  const tier = getSwordTier(baseVal);
  state.rack.push({
    id: Date.now() + Math.random(),
    name: `${tier.name} +${sword.level}`,
    strikes: sword.strikes,
    rawSword: {
      baseValue: sword.baseValue,
      level: sword.level,
      greatMult: sword.greatMult,
      strikes: sword.strikes,
    },
  });
  state.stats.forged += 1;
  state.currentSword = null;
  addLog(`🗡️ 将【${tier.name} +${sword.level}】（${baseVal.toLocaleString()} G）暂存到了剑架。`);
  render();
}

function moveRackToAltar(index) {
  const item = state.rack[index];
  if (!item) return;
  const finalValue = getEffectiveSwordValue(item.rawSword, true);
  const tier = getSwordTier(finalValue);
  state.altarSwords.push({
    name: item.name,
    tierLabel: tier.tierLabel,
    strikes: item.strikes,
    finalValue,
  });
  state.rack.splice(index, 1);
  unlockTierIfNeeded(finalValue);
  AudioSFX.bell();
  addLog(`🐉 将剑架上的【${item.name}】（${finalValue.toLocaleString()} G）摆上了巨龙贡台！`, 'log-gold');
  render();
}

function buyRelic(relicId, source, rackIndex = -1) {
  const relic = RELICS.find((r) => r.id === relicId);
  if (!relic || hasRelic(relicId)) return;
  const cost = getRelicCost(relic);

  if (source === 'current') {
    if (!state.currentSword || state.currentSword.strikes === 0) return;
    const val = getEffectiveSwordValue(state.currentSword, false);
    if (val < cost) return;
    state.stats.forged += 1;
    state.currentSword = null;
  } else if (source === 'rack') {
    const item = state.rack[rackIndex];
    if (!item) return;
    const val = getEffectiveSwordValue(item.rawSword, false);
    if (val < cost) return;
    state.rack.splice(rackIndex, 1);
  }

  state.ownedRelics.push(relicId);
  state.shopRelics = state.shopRelics.filter((id) => id !== relicId);
  const remaining = RELICS.filter((r) => !hasRelic(r.id) && !state.shopRelics.includes(r.id));
  if (remaining.length > 0) {
    const pick = remaining[Math.floor(Math.random() * remaining.length)];
    state.shopRelics.push(pick.id);
  }

  if (relicId === 'usury_pact') {
    state.blanks += 2;
  }

  AudioSFX.relic();
  addLog(`🎰 献祭长剑成功！获得遗物【${relic.icon} ${relic.name}】：${relic.desc}`, 'log-gold');
  render();
}

function refreshShop() {
  if (state.gameOver) return;
  if (state.blanks <= 0) {
    addLog('⚠️ 没有多余铁坯可以刷新遗物售货机！', 'log-bad');
    return;
  }
  state.blanks -= 1;
  rollShopRelics();
  AudioSFX.relic();
  addLog('🔄 消耗 1 块铁坯，刷新了遗物售货机商品。');
  render();
}

function ringTributeBell() {
  if (state.gameOver) return;
  if (state.currentSword) {
    addLog('⚠️ 铁砧上还有正在锻造的剑！请先决定把它摆上贡台、暂存剑架或换遗物。', 'log-bad');
    return;
  }

  const total = getAltarTotal();
  const quota = getQuota(state.cycle);
  AudioSFX.bell();

  if (total >= quota) {
    addLog(`🔔 纳贡成功！本轮进贡 ${total.toLocaleString()} G（目标 ${quota.toLocaleString()} G），巨龙满意地点了点头。`, 'log-gold');

    if (!state.endless && state.cycle >= CYCLE_QUOTAS.length) {
      showResultModal(true);
      return;
    }

    state.cycle += 1;
    state.altarSwords = [];
    state.altarBonusValue = 0;
    state.phoenixUsedThisCycle = false;
    state.blanks = 5 + (hasRelic('usury_pact') ? 2 : 0);
    rollShopRelics();
    addLog(`📅 进入第 ${state.cycle} 轮纳贡！新目标：${getQuota(state.cycle).toLocaleString()} G，补充铁坯至 ${state.blanks} 块。`, 'log-good');
  } else {
    state.patience -= 1;
    addLog(`🐉 贡品不足！（${total.toLocaleString()} G / ${quota.toLocaleString()} G）巨龙喷出怒火，耐心 -1！`, 'log-bad');
    if (state.patience <= 0) {
      state.gameOver = true;
      showResultModal(false);
      return;
    }
    state.altarSwords = [];
    state.altarBonusValue = 0;
    state.phoenixUsedThisCycle = false;
    state.blanks = 5 + (hasRelic('usury_pact') ? 2 : 0);
    addLog(`🔥 巨龙给了你最后的机会：重新挑战第 ${state.cycle} 轮，已补充 ${state.blanks} 块铁坯！`, 'log-bad');
  }

  render();
}

function showResultModal(isWin) {
  playCutscene(isWin ? 'win' : 'lose');
}

function enterEndlessMode() {
  state.endless = true;
  state.cycle += 1;
  state.altarSwords = [];
  state.altarBonusValue = 0;
  state.phoenixUsedThisCycle = false;
  state.blanks = 5 + (hasRelic('usury_pact') ? 2 : 0);
  rollShopRelics();
  closeCutscene();
  hideModal('modal-result');
  addLog(`🔥 进入无尽模式！第 ${state.cycle} 轮目标：${getQuota(state.cycle).toLocaleString()} G，去锻造全宇宙最贵的剑吧！`, 'log-gold');
  render();
}

/* Storybook Cutscene Controller */
const cutsceneState = {
  active: false,
  type: null,
  index: 0,
  typingTimer: null,
  fullText: '',
  isTyping: false,
};

function playCutscene(type) {
  const slides = CUTSCENES[type];
  if (!slides || !slides.length) return;
  cutsceneState.active = true;
  cutsceneState.type = type;
  cutsceneState.index = 0;
  document.getElementById('cutscene-overlay').classList.remove('hidden');
  renderCutsceneSlide();
}

function closeCutscene() {
  if (cutsceneState.typingTimer) {
    clearInterval(cutsceneState.typingTimer);
    cutsceneState.typingTimer = null;
  }
  cutsceneState.active = false;
  document.getElementById('cutscene-overlay').classList.add('hidden');
}

function finishTypingImmediately() {
  if (!cutsceneState.isTyping) return false;
  clearInterval(cutsceneState.typingTimer);
  cutsceneState.typingTimer = null;
  cutsceneState.isTyping = false;
  document.getElementById('cs-text').textContent = cutsceneState.fullText;
  return true;
}

function renderCutsceneSlide() {
  const slides = CUTSCENES[cutsceneState.type];
  const slide = slides[cutsceneState.index];
  const isLast = cutsceneState.index === slides.length - 1;
  const isEnding = cutsceneState.type === 'win' || cutsceneState.type === 'lose';

  document.getElementById('cs-dots').innerHTML = slides
    .map((_, i) => `<span class="cs-dot ${i === cutsceneState.index ? 'active' : i < cutsceneState.index ? 'done' : ''}"></span>`)
    .join('');

  const skipBtn = document.getElementById('btn-cs-skip');
  if (isEnding && isLast) {
    skipBtn.classList.add('hidden');
  } else {
    skipBtn.classList.remove('hidden');
    skipBtn.textContent = isEnding ? '直达结算 ⏭' : '跳过开场 ⏭';
  }

  const artEl = document.getElementById('cs-art');
  artEl.style.animation = 'none';
  artEl.innerHTML = STORY_SCENES[slide.scene] || '';
  void artEl.offsetWidth;
  artEl.style.animation = '';

  document.getElementById('cs-tag').textContent = slide.tag;
  document.getElementById('cs-title').textContent = slide.title;

  if (cutsceneState.typingTimer) clearInterval(cutsceneState.typingTimer);
  const textEl = document.getElementById('cs-text');
  textEl.textContent = '';
  cutsceneState.fullText = slide.text;
  cutsceneState.isTyping = true;
  let charPos = 0;
  cutsceneState.typingTimer = setInterval(() => {
    charPos += 1;
    textEl.textContent = cutsceneState.fullText.slice(0, charPos);
    if (charPos >= cutsceneState.fullText.length) {
      clearInterval(cutsceneState.typingTimer);
      cutsceneState.typingTimer = null;
      cutsceneState.isTyping = false;
    }
  }, 24);

  const summaryEl = document.getElementById('cs-summary');
  const endlessBtn = document.getElementById('btn-cs-endless');
  if (slide.showSummary) {
    summaryEl.classList.remove('hidden');
    summaryEl.innerHTML = `
      <div>最终到达轮次：<strong>第 ${state.cycle} 轮</strong></div>
      <div>本局最高剑价：<strong class="gold-text">${state.stats.bestThisRun.toLocaleString()} G</strong></div>
      <div>成功锻造 / 碎裂：<strong>${state.stats.forged} 把 / ${state.stats.shattered} 把</strong></div>
      <div>收集遗物数量：<strong>${state.ownedRelics.length} 件</strong></div>
    `;
    if (cutsceneState.type === 'win') {
      endlessBtn.classList.remove('hidden');
    } else {
      endlessBtn.classList.add('hidden');
    }
  } else {
    summaryEl.classList.add('hidden');
    endlessBtn.classList.add('hidden');
  }

  document.getElementById('btn-cs-prev').disabled = cutsceneState.index === 0;
  const nextBtn = document.getElementById('btn-cs-next');
  if (!isLast) {
    nextBtn.textContent = '下一幕 →';
  } else if (cutsceneState.type === 'intro') {
    nextBtn.textContent = slide.finalBtn || '🔥 开始铸剑';
  } else {
    nextBtn.textContent = '🔄 重新开始新的一局';
  }

  AudioSFX.storyCue(slide.tone);
}

function advanceCutscene() {
  if (!cutsceneState.active) return;
  if (finishTypingImmediately()) return;
  const slides = CUTSCENES[cutsceneState.type];
  if (cutsceneState.index < slides.length - 1) {
    cutsceneState.index += 1;
    renderCutsceneSlide();
  } else {
    if (cutsceneState.type === 'intro') {
      closeCutscene();
    } else {
      closeCutscene();
      startNewRun();
    }
  }
}

function prevCutscene() {
  if (!cutsceneState.active || cutsceneState.index <= 0) return;
  cutsceneState.index -= 1;
  renderCutsceneSlide();
}

function skipCutscene() {
  if (!cutsceneState.active) return;
  const slides = CUTSCENES[cutsceneState.type];
  if (cutsceneState.type === 'intro') {
    closeCutscene();
  } else {
    cutsceneState.index = slides.length - 1;
    renderCutsceneSlide();
    finishTypingImmediately();
  }
}

// Visual Helpers
function renderSwordSVG(sword) {
  if (!sword) {
    return `
      <svg width="260" height="120" viewBox="0 0 260 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="65" y="74" width="130" height="24" rx="6" fill="#2d2633" stroke="#473c50" stroke-width="2"/>
        <path d="M50 74 L210 74 L195 98 L65 98 Z" fill="#221c27" stroke="#473c50" stroke-width="2"/>
        <text x="130" y="50" text-anchor="middle" fill="#8b7d91" font-size="14" font-weight="700">铁砧空闲中</text>
      </svg>
    `;
  }

  const val = getEffectiveSwordValue(sword);
  const tier = getSwordTier(val);
  const isTuna = tier.id === 'tuna';

  if (isTuna) {
    return `
      <svg width="280" height="120" viewBox="0 0 280 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="glow"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <g filter="url(#glow)">
          <path d="M40 60 Q110 20 205 52 L245 32 L232 60 L245 88 L205 68 Q110 100 40 60 Z" fill="#38bdf8" stroke="#e0f2fe" stroke-width="3"/>
          <circle cx="82" cy="54" r="5" fill="#0f172a"/>
          <path d="M125 46 Q155 60 125 74" stroke="#bae6fd" stroke-width="3" fill="none"/>
        </g>
      </svg>
    `;
  }

  const bladeLen = Math.min(185, 115 + sword.level * 5);
  const tipX = 72 + bladeLen;

  return `
    <svg width="300" height="120" viewBox="0 0 300 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bladeGrad" x1="70" y1="60" x2="${tipX}" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${tier.color}" />
          <stop offset="100%" stop-color="#ffffff" />
        </linearGradient>
        <filter id="swordGlow">
          <feGaussianBlur stdDeviation="${sword.level >= 4 ? 5 : 2}" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#swordGlow)">
        <rect x="24" y="54" width="38" height="12" rx="4" fill="#5c3a21" stroke="#a16207" stroke-width="2"/>
        <circle cx="22" cy="60" r="8" fill="${tier.glow}" stroke="#fde68a" stroke-width="2"/>
        <rect x="60" y="34" width="12" height="52" rx="5" fill="${tier.glow}" stroke="#fef3c7" stroke-width="2"/>
        <path d="M72 47 L${tipX - 22} 47 L${tipX} 60 L${tipX - 22} 73 L72 73 Z" fill="url(#bladeGrad)" stroke="${tier.glow}" stroke-width="2"/>
        <line x1="78" y1="60" x2="${tipX - 26}" y2="60" stroke="${tier.glow}" stroke-width="2" opacity="0.65"/>
      </g>
    </svg>
  `;
}

function triggerShake() {
  const stage = document.getElementById('anvil-stage');
  stage.classList.remove('shake');
  void stage.offsetWidth;
  stage.classList.add('shake');
}

function spawnFloat(text, color = '#fde047') {
  const layer = document.getElementById('floating-layer');
  const el = document.createElement('div');
  el.className = 'float-pop';
  el.style.color = color;
  el.textContent = text;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 920);
}

function addLog(text, cls = 'log-item') {
  const list = document.getElementById('ui-log');
  const item = document.createElement('div');
  item.className = `log-item ${cls}`;
  item.textContent = text;
  list.prepend(item);
  while (list.children.length > 30) {
    list.removeChild(list.lastChild);
  }
}

function clearLog() {
  document.getElementById('ui-log').innerHTML = '';
}

function showModal(id) {
  document.getElementById(id).classList.remove('hidden');
}

function hideModal(id) {
  document.getElementById(id).classList.add('hidden');
}

function renderCodex() {
  const grid = document.getElementById('ui-codex-grid');
  grid.innerHTML = SWORD_TIERS.map((t) => {
    const unlocked = meta.unlocked.includes(t.id);
    return `
      <div class="codex-card ${unlocked ? '' : 'locked'}">
        <div class="tier-badge">${t.tierLabel}</div>
        <div class="codex-name">${unlocked ? t.name : '???'}</div>
        <div class="codex-req">估值 ≥ ${t.min.toLocaleString()} G</div>
        <div class="codex-flavor">${unlocked ? t.flavor : '继续挥锤锻造更高价值的剑以解锁'}</div>
      </div>
    `;
  }).join('');
}

// Main Render
function render() {
  document.getElementById('ui-cycle').textContent = state.endless
    ? `无尽第 ${state.cycle} 轮`
    : `第 ${state.cycle} / ${CYCLE_QUOTAS.length} 轮`;
  document.getElementById('ui-blanks').textContent = state.blanks;
  document.getElementById('ui-patience').textContent = '❤️'.repeat(Math.max(0, state.patience)) + '🖤'.repeat(Math.max(0, 3 - state.patience));
  document.getElementById('ui-best').textContent = `${meta.bestValue.toLocaleString()} G`;
  document.getElementById('ui-codex-count').textContent = meta.unlocked.length;
  document.getElementById('ui-mode-badge').textContent = state.endless ? '无尽模式' : '契约模式';

  // Altar
  const altarTotal = getAltarTotal();
  const quota = getQuota(state.cycle);
  const pct = Math.min(100, Math.round((altarTotal / quota) * 100));
  document.getElementById('ui-altar-value').textContent = `${altarTotal.toLocaleString()} G`;
  document.getElementById('ui-quota').textContent = `${quota.toLocaleString()} G`;
  document.getElementById('ui-quota-bar').style.width = `${pct}%`;

  const statusEl = document.getElementById('ui-quota-status');
  if (altarTotal >= quota) {
    statusEl.textContent = `✅ 已达标！（超出 ${(altarTotal - quota).toLocaleString()} G，可随时敲铃）`;
    statusEl.className = 'progress-caption safe-text';
  } else {
    statusEl.textContent = `还差 ${(quota - altarTotal).toLocaleString()} G 达标`;
    statusEl.className = 'progress-caption';
  }

  const altarList = document.getElementById('ui-altar-list');
  if (state.altarSwords.length === 0 && state.altarBonusValue === 0) {
    altarList.innerHTML = '<div class="empty-hint">贡台空空如也，快把锻好的剑放上来吧</div>';
  } else {
    let html = state.altarSwords.map((s) => `
      <div class="sword-mini-card">
        <div class="sword-mini-info">
          <span class="sword-mini-name">${s.name}</span>
          <span class="sword-mini-meta">${s.strikes} 锤 · ${s.tierLabel}</span>
        </div>
        <span class="sword-mini-val">${s.finalValue.toLocaleString()} G</span>
      </div>
    `).join('');
    if (state.altarBonusValue > 0) {
      html += `
        <div class="sword-mini-card">
          <div class="sword-mini-info">
            <span class="sword-mini-name">♻️ 补贴与废铁折算</span>
            <span class="sword-mini-meta">遗物被动收益</span>
          </div>
          <span class="sword-mini-val">+${state.altarBonusValue.toLocaleString()} G</span>
        </div>
      `;
    }
    altarList.innerHTML = html;
  }

  // Rack
  document.getElementById('ui-rack-count').textContent = `${state.rack.length} / ${MAX_RACK}`;
  const rackList = document.getElementById('ui-rack-list');
  if (state.rack.length === 0) {
    rackList.innerHTML = '<div class="empty-hint">最多暂存 3 把剑，随时决定用来纳贡还是换遗物</div>';
  } else {
    rackList.innerHTML = state.rack.map((item, idx) => {
      const val = getEffectiveSwordValue(item.rawSword, false);
      return `
        <div class="sword-mini-card">
          <div class="sword-mini-info">
            <span class="sword-mini-name">${item.name}</span>
            <span class="sword-mini-meta">${item.strikes} 锤 · ${val.toLocaleString()} G</span>
          </div>
          <div class="rack-card-actions">
            <button class="btn btn-gold btn-xs" onclick="moveRackToAltar(${idx})">纳贡</button>
          </div>
        </div>
      `;
    }).join('');
  }

  // Center Forge
  const sword = state.currentSword;
  const stage = document.getElementById('anvil-stage');
  const frenzyBanner = document.getElementById('ui-frenzy-banner');
  const shieldBadge = document.getElementById('ui-shield-badge');

  if (state.frenzyLeft > 0) {
    stage.classList.add('frenzy-active');
    frenzyBanner.classList.remove('hidden');
    document.getElementById('ui-frenzy-left').textContent = state.frenzyLeft;
  } else {
    stage.classList.remove('frenzy-active');
    frenzyBanner.classList.add('hidden');
  }

  if (sword && sword.shields > 0) {
    shieldBadge.classList.remove('hidden');
    document.getElementById('ui-shield-count').textContent = sword.shields;
  } else {
    shieldBadge.classList.add('hidden');
  }

  document.getElementById('ui-sword-svg').innerHTML = renderSwordSVG(sword);

  const barEl = document.getElementById('ui-odds-bar');
  const gridEl = document.getElementById('ui-odds-grid');
  const safeSumEl = document.getElementById('ui-safe-summary');

  if (!sword) {
    document.getElementById('ui-sword-tier').textContent = '未开炉';
    document.getElementById('ui-sword-name').textContent = '等待铁坯入炉';
    document.getElementById('ui-sword-value').textContent = '0 G';
    document.getElementById('ui-sword-level').textContent = '+0';
    document.getElementById('ui-strikes').textContent = '0';
    document.getElementById('ui-heat-label').textContent = '冷却';
    const crackEl = document.getElementById('ui-crack-chance');
    crackEl.textContent = '0.0%';
    crackEl.className = 'safe-text';

    safeSumEl.textContent = '等待开炉';
    barEl.innerHTML = '<div class="odds-seg seg-hold" style="width:100%; opacity:0.25"></div>';
    gridEl.innerHTML = '<span class="empty-hint" style="grid-column: 1 / -1">投入铁坯后实时显示 5 项锤击精确概率</span>';

    document.getElementById('controls-idle').classList.remove('hidden');
    document.getElementById('controls-forging').classList.add('hidden');
    document.getElementById('btn-start-forge').disabled = state.blanks <= 0 || state.gameOver;
  } else {
    const effVal = getEffectiveSwordValue(sword, false);
    const tier = getSwordTier(effVal);
    const odds = getLiveOdds(sword);

    document.getElementById('ui-sword-tier').textContent = tier.tierLabel;
    document.getElementById('ui-sword-name').textContent = `${tier.name} +${sword.level}`;
    document.getElementById('ui-sword-value').textContent = `${effVal.toLocaleString()} G`;
    document.getElementById('ui-sword-level').textContent = `+${sword.level}`;
    document.getElementById('ui-strikes').textContent = sword.strikes;
    document.getElementById('ui-heat-label').textContent =
      sword.heat >= 3 ? '🔥 白热 (好运↑)' : sword.heat === 2 ? '🟠 红热' : '⚪ 温热';

    const breakPct = odds.break;
    const safePct = Math.max(0, 100 - breakPct);
    const crackEl = document.getElementById('ui-crack-chance');
    crackEl.textContent = state.frenzyLeft > 0 ? '0.0% (入神)' : `${breakPct.toFixed(1)}%`;
    crackEl.className = breakPct === 0 ? 'safe-text' : breakPct < 18 ? 'warn-text' : 'danger-text';

    safeSumEl.textContent = `不碎率 ${safePct.toFixed(1)}% · 升阶率 ${(odds.great + odds.success).toFixed(1)}%`;

    barEl.innerHTML = `
      <div class="odds-seg seg-great" style="width:${odds.great}%" title="大成功 ${odds.great.toFixed(1)}%"></div>
      <div class="odds-seg seg-success" style="width:${odds.success}%" title="成功 ${odds.success.toFixed(1)}%"></div>
      <div class="odds-seg seg-hold" style="width:${odds.hold}%" title="维持 ${odds.hold.toFixed(1)}%"></div>
      <div class="odds-seg seg-damage" style="width:${odds.damage}%" title="受损 ${odds.damage.toFixed(1)}%"></div>
      <div class="odds-seg seg-break" style="width:${odds.break}%" title="碎裂 ${odds.break.toFixed(1)}%"></div>
    `;

    gridEl.innerHTML = OUTCOME_META.map((m) => {
      const valPct = odds[m.key];
      const subText = m.key === 'great' && hasRelic('crit_hammer') ? '+2级 · ×1.6' : m.sub;
      return `
        <div class="odds-card ${m.cls} ${valPct < 0.05 ? 'oc-zero' : ''}">
          <span class="odds-label">${m.icon} ${m.name}</span>
          <span class="odds-pct">${valPct.toFixed(1)}%</span>
          <span class="odds-sub">${subText}</span>
        </div>
      `;
    }).join('');

    document.getElementById('controls-idle').classList.add('hidden');
    document.getElementById('controls-forging').classList.remove('hidden');

    document.getElementById('btn-reheat').disabled = sword.reheatLeft <= 0;
    document.getElementById('ui-reheat-sub').textContent = sword.reheatLeft > 0 ? '本剑可用 1 次' : '本剑已用完';
    document.getElementById('btn-to-altar').disabled = sword.strikes === 0;
    document.getElementById('btn-to-rack').disabled = sword.strikes === 0 || state.rack.length >= MAX_RACK;
  }

  // Frenzy Pips
  const fMax = getFrenzyMax();
  document.getElementById('ui-frenzy-text').textContent =
    state.frenzyLeft > 0 ? `入神中 (${state.frenzyLeft})` : `${state.frenzyCharge} / ${fMax}`;
  const pipsEl = document.getElementById('ui-frenzy-pips');
  let pipsHtml = '';
  for (let i = 0; i < fMax; i++) {
    const filled = state.frenzyLeft > 0 || i < state.frenzyCharge;
    pipsHtml += `<div class="frenzy-pip ${filled ? 'filled' : ''}"></div>`;
  }
  pipsEl.innerHTML = pipsHtml;

  // Shop Relics
  const shopList = document.getElementById('ui-shop-list');
  const currentVal = sword && sword.strikes > 0 ? getEffectiveSwordValue(sword, false) : 0;
  if (state.shopRelics.length === 0) {
    shopList.innerHTML = '<div class="empty-hint">你已经买空了全部遗物！</div>';
  } else {
    shopList.innerHTML = state.shopRelics.map((id) => {
      const r = RELICS.find((x) => x.id === id);
      const cost = getRelicCost(r);
      const canBuyCurrent = currentVal >= cost;
      const affordableRackIdx = state.rack.findIndex((item) => getEffectiveSwordValue(item.rawSword, false) >= cost);
      const canBuyRack = affordableRackIdx !== -1;

      return `
        <div class="relic-card ${canBuyCurrent || canBuyRack ? 'affordable' : ''}">
          <div class="relic-head">
            <span class="relic-name">${r.icon} ${r.name}</span>
            <span class="relic-cost">需剑 ≥ ${cost} G</span>
          </div>
          <div class="relic-desc">${r.desc}</div>
          <div class="relic-buy-row">
            <button class="btn btn-purple btn-xs" ${canBuyCurrent ? '' : 'disabled'} onclick="buyRelic('${r.id}', 'current')">
              投入当前剑兑换
            </button>
            ${canBuyRack ? `<button class="btn btn-ghost btn-xs" onclick="buyRelic('${r.id}', 'rack', ${affordableRackIdx})">用剑架剑兑换</button>` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  // Owned Relics
  document.getElementById('ui-owned-count').textContent = `${state.ownedRelics.length} 件`;
  const ownedEl = document.getElementById('ui-owned-relics');
  if (state.ownedRelics.length === 0) {
    ownedEl.innerHTML = '<div class="empty-hint">暂无遗物，试着用一把好剑去换取强力被动吧！</div>';
  } else {
    ownedEl.innerHTML = state.ownedRelics.map((id) => {
      const r = RELICS.find((x) => x.id === id);
      return `
        <div class="owned-relic-item">
          <div class="relic-name">${r.icon} ${r.name}</div>
          <div class="relic-desc">${r.desc}</div>
        </div>
      `;
    }).join('');
  }

  document.getElementById('btn-refresh-shop').disabled = state.blanks <= 0 || state.gameOver;
  document.getElementById('btn-ring-bell').disabled = !!state.currentSword || state.gameOver;
}

// Event Listeners
document.getElementById('btn-start-forge').addEventListener('click', startForging);
document.getElementById('btn-strike').addEventListener('click', strikeSword);
document.getElementById('btn-reheat').addEventListener('click', reheatSword);
document.getElementById('btn-to-altar').addEventListener('click', sendCurrentToAltar);
document.getElementById('btn-to-rack').addEventListener('click', sendCurrentToRack);
document.getElementById('btn-ring-bell').addEventListener('click', ringTributeBell);
document.getElementById('btn-refresh-shop').addEventListener('click', refreshShop);
document.getElementById('btn-restart').addEventListener('click', startNewRun);
document.getElementById('btn-result-restart').addEventListener('click', startNewRun);
document.getElementById('btn-endless').addEventListener('click', enterEndlessMode);

document.getElementById('btn-story').addEventListener('click', () => playCutscene('intro'));
document.getElementById('btn-cs-next').addEventListener('click', advanceCutscene);
document.getElementById('btn-cs-prev').addEventListener('click', prevCutscene);
document.getElementById('btn-cs-skip').addEventListener('click', skipCutscene);
document.getElementById('btn-cs-endless').addEventListener('click', enterEndlessMode);
document.getElementById('cs-text').addEventListener('click', finishTypingImmediately);

document.getElementById('btn-codex').addEventListener('click', () => {
  renderCodex();
  showModal('modal-codex');
});
document.getElementById('btn-help').addEventListener('click', () => showModal('modal-help'));
document.getElementById('btn-sound').addEventListener('click', (e) => {
  AudioSFX.enabled = !AudioSFX.enabled;
  e.currentTarget.textContent = AudioSFX.enabled ? '🔊' : '🔇';
});

document.querySelectorAll('[data-close]').forEach((btn) => {
  btn.addEventListener('click', () => hideModal(btn.getAttribute('data-close')));
});
document.querySelectorAll('.modal-backdrop').forEach((bg) => {
  bg.addEventListener('click', (e) => {
    if (e.target === bg && bg.id !== 'modal-result') hideModal(bg.id);
  });
});

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (cutsceneState.active) {
    if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight') {
      e.preventDefault();
      advanceCutscene();
    } else if (e.code === 'ArrowLeft') {
      e.preventDefault();
      prevCutscene();
    } else if (e.code === 'Escape' && cutsceneState.type === 'intro') {
      e.preventDefault();
      closeCutscene();
    }
    return;
  }
  if (e.code === 'Space') {
    e.preventDefault();
    if (state.currentSword) strikeSword();
    else startForging();
  } else if (e.key.toLowerCase() === 'h' && state.currentSword) {
    reheatSword();
  }
});

// Boot
startNewRun();
playCutscene('intro');
