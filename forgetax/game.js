/* ForgeTax 2D · 铸剑纳贡 (4 Materials, 52 Weapon Evolutions, 5-Outcome Odds Bar, Dragon Boss Fight, Mobile Tabs, Local & Cloud Save) */

// Authentic ForgeTax 5-outcome base weights by Enhancement Level (+0, +1, +2 ...)
const BASE_ODDS_BY_LEVEL = [
  { break: 0,  damage: 0,  hold: 5,  success: 75, great: 20 }, // +0 (0% Break)
  { break: 0,  damage: 5,  hold: 10, success: 68, great: 17 }, // +1 (0% Break)
  { break: 0,  damage: 13, hold: 12, success: 60, great: 15 }, // +2 (0% Break)
  { break: 4,  damage: 18, hold: 14, success: 52, great: 12 }, // +3
  { break: 7,  damage: 21, hold: 15, success: 46, great: 11 }, // +4
  { break: 11, damage: 23, hold: 16, success: 40, great: 10 }, // +5
  { break: 15, damage: 24, hold: 16, success: 36, great: 9  }, // +6
  { break: 20, damage: 24, hold: 16, success: 32, great: 8  }, // +7
  { break: 25, damage: 25, hold: 15, success: 28, great: 7  }, // +8
  { break: 30, damage: 25, hold: 14, success: 25, great: 6  }, // +9
  { break: 34, damage: 25, hold: 14, success: 22, great: 5  }, // +10
  { break: 38, damage: 24, hold: 13, success: 20, great: 5  }, // +11
  { break: 41, damage: 24, hold: 13, success: 18, great: 4  }, // +12
  { break: 44, damage: 23, hold: 12, success: 17, great: 4  }, // +13
  { break: 47, damage: 22, hold: 11, success: 16, great: 4  }, // +14
];

// Left (Loss/Break) -> Right (Great Success)
const OUTCOME_META = [
  { key: 'break',   icon: '💀', name: '碎裂',   sub: '毁成废铁',      cls: 'oc-break'   },
  { key: 'damage',  icon: '⬇️', name: '受损',   sub: '-1级 (不碎)',   cls: 'oc-damage'  },
  { key: 'hold',    icon: '⏸️', name: '维持',   sub: '等级不变',      cls: 'oc-hold'    },
  { key: 'success', icon: '✅', name: '成功',   sub: '+1级',         cls: 'oc-success' },
  { key: 'great',   icon: '⭐', name: '大成功', sub: '+2级 · ×1.35', cls: 'oc-great'   },
];

const RELICS = [
  { id: 'bent_nail',      name: '弯钉',       icon: '🔩', cost: 160,  desc: '每把新武器初始基础价值 +35 G（所有强化倍率均可放大此值）。' },
  { id: 'warding_anvil',  name: '稳健铁砧',   icon: '🛡️', cost: 240,  desc: '所有武器的 💀碎裂 权重乘算 -25%（实时体现在概率条上）。' },
  { id: 'lucky_coal',     name: '幸运炭块',   icon: '🪨', cost: 220,  desc: '✅成功 与 ⭐大成功 的基础权重各 +25%。' },
  { id: 'cracked_splice', name: '裂纹护符',   icon: '🩹', cost: 260,  desc: '每次触发 ⬇️受损 时，本把武器 💀碎裂 权重乘算 -20%（可叠加）。' },
  { id: 'patched_apron',  name: '补丁围裙',   icon: '🥋', cost: 200,  desc: '每次触发 ⬇️受损 或 ⏸️维持，直接向贡台补贴 15% 当前估值（决战时转为金币）。' },
  { id: 'dragon_scale',   name: '龙鳞护盾',   icon: '🐉', cost: 300,  desc: '每把新武器自带 +1 层护盾，直接抵挡 1 次 💀碎裂。' },
  { id: 'refined_ore',    name: '精炼秘银',   icon: '💎', cost: 280,  desc: '每把新武器初始基础价值翻倍（50 G → 100 G）。' },
  { id: 'quench_oil',     name: '淬火秘油',   icon: '🧪', cost: 250,  desc: '点击「回炉加热」后，本把武器的 💀碎裂 权重永久乘算 -30%。' },
  { id: 'scrap_melter',   name: '碎铁回收炉', icon: '♻️', cost: 220,  desc: '即使触发 💀碎裂，也会把碎前价值的 30% 折算进贡台（决战时转为金币）。' },
  { id: 'midas_glove',    name: '点金手套',   icon: '🧤', cost: 380,  desc: '摆上贡台或斩龙伤害 +35%。' },
  { id: 'frenzy_bellows', name: '狂热风箱',   icon: '💨', cost: 420,  desc: '入神触发所需充能降至 7 次，且入神持续次数 +2。' },
  { id: 'crit_hammer',    name: '暴击重锤',   icon: '⚒️', cost: 480,  desc: '⭐大成功 权重 +50%，且大成功品质倍率从 ×1.35 升至 ×1.6。' },
  { id: 'double_anvil',   name: '双面铁砧',   icon: '🔔', cost: 540,  desc: '触发 ✅成功 或 ⭐大成功 时，30% 概率额外再升 +1 级。' },
  { id: 'phoenix_ash',    name: '凤凰灰烬',   icon: '🪶', cost: 600,  desc: '每轮纳贡周期可免疫 1 次 💀碎裂，并反手强化 +1 级。' },
  { id: 'master_stamp',   name: '大师印记',   icon: '💮', cost: 650,  desc: '每把新武器刚出炉即自带 +2 强化等级！' },
  { id: 'greedy_scale',   name: '贪婪天平',   icon: '⚖️', cost: 520,  desc: '强化等级达到 +6 及以上的武器，结算价值与伤害额外 ×1.5。' },
  { id: 'usury_pact',     name: '铁匠契约',   icon: '📜', cost: 350,  desc: '每轮额外获得 +2 粗铁坯，让你有更多容错与赌局机会。' },
  { id: 'vendor_coupon',  name: '售货机黑卡', icon: '🎫', cost: 450,  desc: '遗物售货机所有商品需求价值降低 25%。' },
  { id: 'slayer_soul',    name: '弑龙之魂',   icon: '👑', cost: 1100, desc: '你每拥有 1 件遗物，所有锻造出的武器最终价值与伤害 +15%（乘算）。' },
];

const CYCLE_QUOTAS = [300, 750, 1800, 4200, 9500, 22000, 50000];
const MAX_RACK = 3;
const META_KEY = 'forgetax_2d_meta_v2';
const SAVE_KEY = 'forgetax_2d_save_v2';
const CLOUD_GAME_SLUG = 'forgetax';
const MATERIAL_ORDER = ['iron', 'branch', 'nail', 'fish'];

// Web Audio Synth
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
  slash() {
    this.playTone(720, 'sawtooth', 0.16, 0.15, 180);
    setTimeout(() => this.playTone(320, 'triangle', 0.22, 0.14, 120), 60);
  },
  roar() {
    this.playTone(145, 'sawtooth', 0.45, 0.16, 55);
    this.playTone(90, 'square', 0.4, 0.1, 40);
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
  evolve() {
    this.playTone(587, 'triangle', 0.14, 0.12);
    setTimeout(() => this.playTone(880, 'sine', 0.25, 0.14), 90);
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

// Meta & Save State
let meta = loadMeta();
let localSavedAt = 0;
let cloudUpdatedAt = 0;
let cloudSyncTimer = null;
let activeCodexFilter = 'all';

function loadMeta() {
  try {
    const raw = localStorage.getItem(META_KEY) || localStorage.getItem('forgetax_2d_meta_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        unlocked: Array.isArray(parsed.unlocked) ? parsed.unlocked : ['iron_0'],
        bestValue: Number(parsed.bestValue) || 0,
      };
    }
  } catch (_) {}
  return { unlocked: ['iron_0'], bestValue: 0 };
}

function saveMeta() {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch (_) {}
}

let state = {};

function createInitialState() {
  return {
    cycle: 1,
    endless: false,
    materials: { iron: 5, branch: 1, nail: 1, fish: 0 },
    selectedMaterial: 'iron',
    gold: 120,
    blanksBoughtThisCycle: 0,
    patience: 3,
    phoenixUsedThisCycle: false,
    altarSwords: [],
    altarBonusValue: 0,
    rack: [],
    ownedRelics: [],
    shopRelics: [],
    frenzyCharge: 0,
    frenzyLeft: 0,
    currentSword: null,
    boss: null,
    stats: { forged: 0, shattered: 0, bestThisRun: 0, dragonSlain: false },
    gameOver: false,
  };
}

function normalizeState(raw) {
  const def = createInitialState();
  const s = {
    ...def,
    ...raw,
    stats: { ...def.stats, ...(raw.stats || {}) },
  };
  // Migrate older saves that only had numeric `blanks`
  if (!raw.materials) {
    s.materials = { iron: Math.max(0, Number(raw.blanks) || 5), branch: 1, nail: 1, fish: 0 };
  } else {
    s.materials = {
      iron: Number(raw.materials.iron) || 0,
      branch: Number(raw.materials.branch) || 0,
      nail: Number(raw.materials.nail) || 0,
      fish: Number(raw.materials.fish) || 0,
    };
  }
  if (!MATERIALS[s.selectedMaterial]) s.selectedMaterial = 'iron';
  if (s.currentSword) {
    if (!s.currentSword.material) s.currentSword.material = 'iron';
    if (!s.currentSword.family) s.currentSword.family = MATERIALS[s.currentSword.material].family;
  }
  return s;
}

function hasRelic(id) {
  return state.ownedRelics.includes(id);
}

function isBossActive() {
  return !!(state.boss && state.boss.active);
}

function getTotalMaterials() {
  const m = state.materials;
  return (m.iron || 0) + (m.branch || 0) + (m.nail || 0) + (m.fish || 0);
}

function getQuota(cycle) {
  if (cycle <= CYCLE_QUOTAS.length) return CYCLE_QUOTAS[cycle - 1];
  const extra = cycle - CYCLE_QUOTAS.length;
  return Math.round(CYCLE_QUOTAS[CYCLE_QUOTAS.length - 1] * Math.pow(2.2, extra));
}

function getMaterialPrice(matId = 'iron') {
  const mat = MATERIALS[matId] || MATERIALS.iron;
  const base = isBossActive()
    ? 400
    : Math.max(80, Math.round(getQuota(state.cycle) * 0.25));
  return Math.round(base * mat.priceMult * Math.pow(1.22, state.blanksBoughtThisCycle));
}

function getRefreshPrice() {
  if (isBossActive()) return 200;
  return Math.max(60, Math.round(getQuota(state.cycle) * 0.15));
}

function getFrenzyMax() {
  return hasRelic('frenzy_bellows') ? 7 : 10;
}

function getSwordForm(sword) {
  if (!sword) return null;
  return resolveWeaponForm(sword.family || 'iron', sword.level || 0);
}

function getLiveOdds(sword) {
  if (!sword) return null;
  const lvl = Math.max(0, sword.level);
  let base;
  if (lvl < BASE_ODDS_BY_LEVEL.length) {
    base = { ...BASE_ODDS_BY_LEVEL[lvl] };
  } else {
    const extra = lvl - (BASE_ODDS_BY_LEVEL.length - 1);
    const brk = Math.min(58, 47 + extra * 1.5);
    base = { break: brk, damage: Math.max(13, 24 - extra), hold: 10, success: 15, great: 4 };
  }

  // Heat bonus
  if (sword.heat >= 3) {
    base.great *= 1.15;
    base.success *= 1.1;
  }

  // Material & Family passive traits
  if (sword.family === 'funerary') {
    base.great *= 1.3;
  }
  if (sword.family === 'holy') {
    base.great *= 1.15;
  }
  if (sword.family === 'fish') {
    base.break *= 0.85;
  }

  // Relic modifiers (multiplicative)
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
  base.break *= sword.breakFactor;

  // Frenzy: 0% Break!
  if (state.frenzyLeft > 0) {
    const shift = base.break;
    base.break = 0;
    base.success += shift * 0.65;
    base.great += shift * 0.35;
  }

  const total = base.break + base.damage + base.hold + base.success + base.great;
  return {
    break:   (base.break / total) * 100,
    damage:  (base.damage / total) * 100,
    hold:    (base.hold / total) * 100,
    success: (base.success / total) * 100,
    great:   (base.great / total) * 100,
  };
}

function getEffectiveSwordValue(sword, forCombatOrAltar = false, forBoss = false) {
  if (!sword) return 0;
  let val = sword.baseValue * Math.pow(1.48, sword.level) * sword.greatMult;
  if (sword.family === 'citadel' && forCombatOrAltar) {
    val *= 1.25;
  }
  if (sword.family === 'funerary' && forBoss) {
    val *= 1.25;
  }
  if (hasRelic('greedy_scale') && sword.level >= 6) {
    val *= 1.5;
  }
  if (hasRelic('slayer_soul') && state.ownedRelics.length > 0) {
    val *= Math.pow(1.15, state.ownedRelics.length);
  }
  if (forCombatOrAltar && hasRelic('midas_glove')) {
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

function unlockFormAndRecord(sword, val) {
  const form = getSwordForm(sword);
  if (form && !meta.unlocked.includes(form.id)) {
    meta.unlocked.push(form.id);
    addLog(`📖 图鉴收录新形态：【${form.name}】（${FAMILY_META[form.family].name}）！`, 'log-gold');
  }
  if (val > meta.bestValue) meta.bestValue = val;
  if (val > state.stats.bestThisRun) state.stats.bestThisRun = val;
  saveMeta();
}

function rollShopRelics() {
  const pool = RELICS.filter((r) => !hasRelic(r.id));
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  state.shopRelics = shuffled.slice(0, 3).map((r) => r.id);
}

/* ==================== LOCAL & CLOUD SAVE SYSTEM ==================== */

function buildSavePayload() {
  return {
    version: 3,
    savedAt: Date.now(),
    state,
    meta,
  };
}

function applySavePayload(payload, sourceLabel = '本地') {
  if (!payload || !payload.state) return false;
  state = normalizeState(payload.state);
  if (payload.meta && Array.isArray(payload.meta.unlocked)) {
    const validIds = new Set(ALL_WEAPON_FORMS.map((w) => w.id));
    const merged = new Set([...meta.unlocked, ...payload.meta.unlocked].filter((id) => validIds.has(id)));
    if (merged.size === 0) merged.add('iron_0');
    meta.unlocked = [...merged];
    meta.bestValue = Math.max(meta.bestValue || 0, Number(payload.meta.bestValue) || 0);
    saveMeta();
  }
  localSavedAt = Number(payload.savedAt) || Date.now();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(buildSavePayload()));
  } catch (_) {}
  addLog(`💾 已恢复${sourceLabel}存档（第 ${state.cycle} 轮${isBossActive() ? ' · 斩龙决战中' : ''}）。`, 'log-gold');
  render();
  return true;
}

function persistProgress(immediateCloud = false) {
  const payload = buildSavePayload();
  localSavedAt = payload.savedAt;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch (_) {}
  saveMeta();

  if (window.HubMember && window.HubMember.getState().isMember) {
    if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
    if (immediateCloud) {
      void uploadCloudSave(true);
    } else {
      cloudSyncTimer = setTimeout(() => { void uploadCloudSave(true); }, 1800);
    }
  }
  updateSaveUI();
}

function loadLocalSaveFromStorage() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.state && !parsed.state.gameOver) {
      localSavedAt = Number(parsed.savedAt) || 0;
      return parsed;
    }
  } catch (_) {}
  return null;
}

async function uploadCloudSave(silent = false) {
  if (!window.HubMember || !window.HubMember.getState().isMember) {
    if (!silent) addLog('⚠️ 请先登录桌游小馆会员后再使用云存档。', 'log-bad');
    return false;
  }
  const res = await window.HubMember.saveCloudSave(CLOUD_GAME_SLUG, buildSavePayload());
  if (res && res.ok) {
    cloudUpdatedAt = res.updatedAt || Date.now();
    if (!silent) addLog('☁️ 会员云存档上传成功！', 'log-good');
    updateSaveUI();
    return true;
  }
  if (!silent) addLog(`⚠️ 云存档上传失败：${(res && res.error) || '网络异常'}`, 'log-bad');
  return false;
}

async function downloadCloudSave(silent = false, onlyIfNewer = false) {
  if (!window.HubMember || !window.HubMember.getState().isMember) {
    if (!silent) addLog('⚠️ 请先登录桌游小馆会员。', 'log-bad');
    return false;
  }
  const res = await window.HubMember.loadCloudSave(CLOUD_GAME_SLUG);
  if (!res || !res.save) {
    cloudUpdatedAt = 0;
    if (!silent) addLog('☁️ 云端暂无该游戏的存档记录。');
    updateSaveUI();
    return false;
  }
  cloudUpdatedAt = Number(res.updatedAt || res.save.savedAt || 0);
  if (onlyIfNewer && cloudUpdatedAt <= localSavedAt + 1000) {
    updateSaveUI();
    return false;
  }
  applySavePayload(res.save, '会员云端');
  updateSaveUI();
  return true;
}

function formatTime(ts) {
  if (!ts) return '暂无';
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function updateSaveUI() {
  const sdkAvailable = !!window.HubMember;
  const snap = sdkAvailable ? window.HubMember.getState() : { isMember: false, user: null };

  const badge = document.getElementById('ui-save-badge');
  if (badge) badge.textContent = snap.isMember ? '云存档' : '本地存';

  const cloudStatus = document.getElementById('ui-cloud-status');
  const cloudDesc = document.getElementById('ui-cloud-desc');
  const cloudTime = document.getElementById('ui-cloud-time');
  const btnLogin = document.getElementById('btn-member-login');
  const btnUp = document.getElementById('btn-cloud-upload');
  const btnDown = document.getElementById('btn-cloud-download');
  const localTime = document.getElementById('ui-local-time');

  if (localTime) {
    localTime.textContent = `本地存档：${localSavedAt ? formatTime(localSavedAt) : '尚未保存'}`;
  }
  if (!cloudStatus) return;

  if (snap.isMember && snap.user) {
    const nick = snap.user.nickname || snap.user.username || '会员';
    cloudStatus.textContent = `已登录 · ${nick}`;
    cloudStatus.className = 'badge safe-badge';
    cloudDesc.textContent = '会员云存档已激活：你的战局进度、遗物和 52 种武器图鉴会自动同步到云端。';
    cloudTime.textContent = `云端记录：${cloudUpdatedAt ? formatTime(cloudUpdatedAt) : '尚未上传（游玩时自动同步）'}`;
    btnLogin.classList.add('hidden');
    btnUp.classList.remove('hidden');
    btnDown.classList.remove('hidden');
  } else if (sdkAvailable) {
    cloudStatus.textContent = '仅会员可用';
    cloudStatus.className = 'badge';
    cloudDesc.textContent = '非会员默认使用下方本地存档；登录桌游小馆会员后即可免费开启跨设备云存档！';
    cloudTime.textContent = '云端记录：未登录会员';
    btnLogin.classList.remove('hidden');
    btnLogin.disabled = false;
    btnUp.classList.add('hidden');
    btnDown.classList.add('hidden');
  } else {
    cloudStatus.textContent = '离线本地模式';
    cloudStatus.className = 'badge';
    cloudDesc.textContent = '当前为离线本地预览模式，已自动开启本地存档；访问 zqlab.top 登录会员即可同步云存档。';
    cloudTime.textContent = '云端记录：仅 zqlab 线上会员可用';
    btnLogin.classList.add('hidden');
    btnUp.classList.add('hidden');
    btnDown.classList.add('hidden');
  }
}

function initMemberCloudIntegration() {
  if (!window.HubMember) {
    updateSaveUI();
    return;
  }
  const onMemberChange = () => {
    updateSaveUI();
    if (window.HubMember.getState().isMember) {
      void downloadCloudSave(true, true);
    }
  };
  window.HubMember.onChange(onMemberChange);
  void window.HubMember.refresh().then(() => {
    updateSaveUI();
    if (window.HubMember.getState().isMember) {
      void downloadCloudSave(true, true);
    }
  });
}

/* ==================== CORE GAME FLOW ==================== */

function startNewRun() {
  state = createInitialState();
  rollShopRelics();
  clearLog();
  addLog('🐉 巨龙锁上了铁匠铺大门：“按时交出够格的神兵，否则把你烤了！”', 'log-gold');
  addLog('🎁 开局赠送：⚔️粗铁坯 ×5、🌿枯落树枝 ×1、⚰️生锈棺材钉 ×1！不同胚料拥有独立 52 种奇葩进化路线！');
  persistProgress(true);
  render();
}

function selectMaterial(matId) {
  if (!MATERIALS[matId]) return;
  state.selectedMaterial = matId;
  render();
}

function buyMaterial(matId = 'iron') {
  if (state.gameOver || !MATERIALS[matId]) return;
  const mat = MATERIALS[matId];
  const price = getMaterialPrice(matId);
  if (state.gold < price) {
    addLog(`⚠️ 金币不足！购买【${mat.icon}${mat.name}】需要 ${price.toLocaleString()} G，当前只有 ${state.gold.toLocaleString()} G。`, 'log-bad');
    return;
  }
  state.gold -= price;
  state.materials[matId] = (state.materials[matId] || 0) + 1;
  state.selectedMaterial = matId;
  state.blanksBoughtThisCycle += 1;
  AudioSFX.relic();
  addLog(`⛏️ 花费 ${price.toLocaleString()} G 购入 1 个【${mat.icon}${mat.name}】（当前库存 ${state.materials[matId]}）。`, 'log-good');
  persistProgress();
  render();
}

function startForging() {
  if (state.gameOver || state.currentSword) return;
  // Auto-fallback if selected material is out of stock
  let matId = state.selectedMaterial;
  if ((state.materials[matId] || 0) <= 0) {
    const avail = MATERIAL_ORDER.find((id) => (state.materials[id] || 0) > 0);
    if (!avail) {
      addLog('⚠️ 所有胚料已用完！请用金币在「⛏️ 胚料与特殊商人」处购买，或用剑架武器纳贡/斩龙。', 'log-bad');
      return;
    }
    matId = avail;
    state.selectedMaterial = avail;
  }

  state.materials[matId] -= 1;
  const mat = MATERIALS[matId];
  const rawBase = (hasRelic('refined_ore') ? 100 : 50) + (hasRelic('bent_nail') ? 35 : 0);
  const baseVal = Math.round(rawBase * mat.baseMult);
  const startLvl = hasRelic('master_stamp') ? 2 : 0;
  const baseShields = (hasRelic('dragon_scale') ? 1 : 0) + (matId === 'branch' ? 1 : 0);

  state.currentSword = {
    material: matId,
    family: mat.family,
    baseValue: baseVal,
    level: startLvl,
    greatMult: 1.0,
    strikes: 0,
    heat: 3,
    reheatLeft: 1,
    shields: baseShields,
    breakFactor: 1.0,
  };

  const form = getSwordForm(state.currentSword);
  unlockFormAndRecord(state.currentSword, getEffectiveSwordValue(state.currentSword));
  AudioSFX.heat();
  addLog(`🔥 投入【${mat.icon}${mat.name}】加热至白热（基础 ${baseVal} G，起始形态：${form.name} +${startLvl}）。`);
  persistProgress();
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
    msg += ' 🧪 淬火秘油生效：本武器碎裂权重乘算 -30%！';
  }
  spawnFloat('🔥 白热回炉！', '#fb923c');
  addLog(msg, 'log-good');
  persistProgress();
  render();
}

function rollOutcome(odds) {
  const r = Math.random() * 100;
  let acc = 0;
  for (const key of ['break', 'damage', 'hold', 'success', 'great']) {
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
  const prevForm = getSwordForm(sword);
  const outcome = rollOutcome(odds);

  triggerShake();

  if (outcome === 'break') {
    if (sword.shields > 0) {
      sword.shields -= 1;
      AudioSFX.clang(0.85);
      spawnFloat('🛡️ 护盾挡下碎裂！', '#38bdf8');
      addLog('🛡️ 护盾破碎一层，挡下了本次 💀碎裂，保住了这把武器！', 'log-good');
      persistProgress();
      render();
      return;
    }

    if (hasRelic('phoenix_ash') && !state.phoenixUsedThisCycle) {
      state.phoenixUsedThisCycle = true;
      sword.level += 1;
      sword.strikes += 1;
      AudioSFX.relic();
      spawnFloat('🪶 凤凰涅槃 +1级！', '#f472b6');
      addLog(`🪶 凤凰灰烬触发！免疫碎裂并反手强化至 +${sword.level} 级！`, 'log-gold');
      checkEvolutionAndBranch(sword, prevForm);
      persistProgress();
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
    let msg = `💥 触发 💀碎裂（当时概率 ${odds.break.toFixed(1)}%）！【${prevForm.name} +${lostLvl}】（${lostVal.toLocaleString()} G）当场碎裂！`;
    if (hasRelic('scrap_melter')) {
      const scrap = Math.round(lostVal * 0.3);
      if (isBossActive()) {
        state.gold += scrap;
        msg += ` ♻️ 碎铁回收炉变现 +${scrap.toLocaleString()} 金币。`;
      } else {
        state.altarBonusValue += scrap;
        msg += ` ♻️ 碎铁回收炉挽回了 ${scrap.toLocaleString()} G 贡品值。`;
      }
    }
    addLog(msg, 'log-bad');

    if (isBossActive()) {
      advanceBossTurn(false);
    }

    persistProgress();
    render();
    return;
  }

  sword.strikes += 1;
  if (inFrenzy) state.frenzyLeft -= 1;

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
      if (isBossActive()) {
        state.gold += tip;
        detailMsg += `（🥋补丁围裙 +${tip} 金币）`;
      } else {
        state.altarBonusValue += tip;
        detailMsg += `（🥋补丁围裙补贴贡台 +${tip} G）`;
      }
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
      detailMsg += '（🩹裂纹护符：碎裂权重 -20%！）';
    }
    if (hasRelic('patched_apron')) {
      const tip = Math.round(getEffectiveSwordValue(sword) * 0.15);
      if (isBossActive()) {
        state.gold += tip;
        detailMsg += `（🥋补丁围裙 +${tip} 金币）`;
      } else {
        state.altarBonusValue += tip;
        detailMsg += `（🥋补丁围裙补贴贡台 +${tip} G）`;
      }
    }
  }

  if (sword.heat > 1) sword.heat -= 1;

  if (!inFrenzy) {
    state.frenzyCharge = Math.min(getFrenzyMax(), state.frenzyCharge + 1);
    if (state.frenzyCharge >= getFrenzyMax()) {
      state.frenzyCharge = 0;
      state.frenzyLeft = hasRelic('frenzy_bellows') ? 7 : 5;
      addLog(`🔥 充能满格！进入【入神 FRENZY】状态（接下来 ${state.frenzyLeft} 次挥锤 0% 碎裂且成功率飙升）！`, 'log-gold');
    }
  }

  checkEvolutionAndBranch(sword, prevForm);
  const effVal = getEffectiveSwordValue(sword);
  spawnFloat(popText, popColor);
  addLog(`🔨 第 ${sword.strikes} 锤：${detailMsg}，当前估值 ${effVal.toLocaleString()} G。`, logCls);

  persistProgress();
  render();
}

function checkEvolutionAndBranch(sword, prevForm) {
  // Authentic ForgeTax Iron Branching at +6: 50% Citadel / 50% Holy!
  if (sword.family === 'iron' && sword.level >= 6) {
    const branch = Math.random() < 0.5 ? 'citadel' : 'holy';
    sword.family = branch;
    const fMeta = FAMILY_META[branch];
    AudioSFX.evolve();
    addLog(
      branch === 'citadel'
        ? `🏰 铁剑觉醒分支 → 【${fMeta.name}】（纳贡与斩龙伤害 +25%）！`
        : `✨ 铁剑觉醒分支 → 【${fMeta.name}】（大成功权重 +15%）！`,
      'log-gold'
    );
  }
  const newForm = getSwordForm(sword);
  const val = getEffectiveSwordValue(sword);
  unlockFormAndRecord(sword, val);
  if (prevForm && newForm && newForm.id !== prevForm.id && sword.level > prevForm.minLevel) {
    AudioSFX.evolve();
    addLog(`✨ 形态进化：【${prevForm.name}】→【${newForm.name}】！`, 'log-gold');
  }
}

/* ==================== FINAL DRAGON BOSS BATTLE ==================== */

function startDragonBossFight() {
  const playerHp = 2 + Math.max(1, state.patience);
  state.altarSwords = [];
  state.altarBonusValue = 0;
  state.phoenixUsedThisCycle = false;
  state.materials.iron += 4;
  state.materials.branch += 1;
  state.materials.nail += 1;
  state.gold += 500;
  state.blanksBoughtThisCycle = 0;
  state.boss = {
    active: true,
    maxHp: 100000,
    hp: 100000,
    breathIn: 2,
    playerHp,
    maxPlayerHp: playerHp,
    staggerThreshold: 25000,
  };
  AudioSFX.roar();
  addLog(`🔥 最终决战开启！焚金赤龙（100,000 HP）扑向铁匠铺！补给铁坯×4、树枝×1、棺材钉×1与 500 金币，你拥有 ${playerHp} ❤️ 生命！`, 'log-bad');
  persistProgress(true);
  render();
  playCutscene('boss_intro');
}

function slashDragonWithSword(dmg, swordName, family, level) {
  if (!isBossActive() || state.gameOver) return;
  const boss = state.boss;
  boss.hp = Math.max(0, boss.hp - dmg);
  AudioSFX.slash();
  triggerShake();

  // World Tree +6 heals 1 HP on attack!
  let healMsg = '';
  if (family === 'world_tree' && level >= 6 && boss.playerHp < boss.maxPlayerHp) {
    boss.playerHp += 1;
    healMsg = ' 🌿 世界树生机回复 +1 ❤️！';
  }

  const staggered = dmg >= boss.staggerThreshold;
  if (staggered) {
    spawnFloat(`⚔️ 重斩打断！-${dmg.toLocaleString()} HP!`, '#fde047');
    addLog(`⚔️ 挥出【${swordName}】造成 ${dmg.toLocaleString()} 点巨额伤害，强行打断龙息！${healMsg}`, 'log-gold');
  } else {
    spawnFloat(`⚔️ 斩击 -${dmg.toLocaleString()} HP`, '#fb923c');
    addLog(`⚔️ 挥出【${swordName}】对焚金赤龙造成 ${dmg.toLocaleString()} 点伤害（剩余 ${boss.hp.toLocaleString()} HP）。${healMsg}`, 'log-good');
  }

  if (boss.hp <= 0) {
    boss.active = false;
    state.stats.dragonSlain = true;
    AudioSFX.bell();
    addLog('🏆 焚金赤龙轰然倒下！你用亲手锻造的神兵终结了它的暴政！', 'log-gold');
    if (window.HubMember) {
      void window.HubMember.awardPoints({
        game: CLOUD_GAME_SLUG,
        delta: 25,
        reason: '斩杀焚金赤龙通关',
        dedupKey: `forgetax-win-${new Date().toISOString().slice(0, 10)}`,
      });
    }
    persistProgress(true);
    render();
    playCutscene('win');
    return;
  }

  advanceBossTurn(staggered);
  persistProgress(true);
  render();
}

function advanceBossTurn(staggered) {
  const boss = state.boss;
  if (!boss || !boss.active) return;

  if (staggered) {
    boss.breathIn = 2;
    return;
  }

  boss.breathIn -= 1;
  if (boss.breathIn <= 0) {
    boss.playerHp -= 1;
    boss.breathIn = 2;
    AudioSFX.roar();
    spawnFloat('🔥 巨龙吐息！生命 -1 ❤️', '#ef4444');
    addLog(`🔥 焚金赤龙喷出毁灭龙息！你的生命值降至 ${boss.playerHp} / ${boss.maxPlayerHp} ❤️！`, 'log-bad');
    if (boss.playerHp <= 0) {
      boss.active = false;
      state.gameOver = true;
      persistProgress(true);
      render();
      playCutscene('lose');
      return;
    }
  }

  if (getTotalMaterials() <= 0 && !state.currentSword && state.rack.length === 0 && state.gold < getMaterialPrice('iron')) {
    boss.active = false;
    state.gameOver = true;
    addLog('💀 胚料与金币彻底耗尽，你已无兵可挥……', 'log-bad');
    persistProgress(true);
    render();
    playCutscene('lose');
  }
}

/* ==================== CASHOUT / RACK / SHOP / BELL ==================== */

function sendCurrentToAltarOrSlash() {
  const sword = state.currentSword;
  if (!sword || sword.strikes === 0) return;
  const bossMode = isBossActive();
  const finalValue = getEffectiveSwordValue(sword, true, bossMode);
  const form = getSwordForm(sword);
  const fMeta = FAMILY_META[form.family];
  const fullName = `${form.name} +${sword.level}`;
  const lvl = sword.level;
  const fam = sword.family;
  state.stats.forged += 1;
  state.currentSword = null;
  unlockFormAndRecord(sword, finalValue);

  if (bossMode) {
    slashDragonWithSword(finalValue, fullName, fam, lvl);
    return;
  }

  state.altarSwords.push({
    name: fullName,
    tierLabel: `${fMeta.icon} ${fMeta.name}`,
    strikes: sword.strikes,
    finalValue,
  });
  AudioSFX.bell();
  addLog(`🐉 将【${fullName}】（${finalValue.toLocaleString()} G）摆上了巨龙贡台！`, 'log-gold');
  persistProgress();
  render();
}

function sellCurrentForGold() {
  const sword = state.currentSword;
  if (!sword || sword.strikes === 0) return;
  const sellVal = getEffectiveSwordValue(sword, false);
  const form = getSwordForm(sword);
  state.gold += sellVal;
  state.stats.forged += 1;
  state.currentSword = null;
  unlockFormAndRecord(sword, sellVal);
  AudioSFX.relic();
  spawnFloat(`💰 +${sellVal.toLocaleString()} 金币`, '#34d399');
  addLog(`💰 将【${form.name} +${sword.level}】卖给黑市商人，获得 ${sellVal.toLocaleString()} 金币！`, 'log-good');
  persistProgress();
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
  const form = getSwordForm(sword);
  state.rack.push({
    id: Date.now() + Math.random(),
    name: `${form.name} +${sword.level}`,
    strikes: sword.strikes,
    rawSword: {
      material: sword.material,
      family: sword.family,
      baseValue: sword.baseValue,
      level: sword.level,
      greatMult: sword.greatMult,
      strikes: sword.strikes,
    },
  });
  state.stats.forged += 1;
  state.currentSword = null;
  addLog(`🗡️ 将【${form.name} +${sword.level}】（${baseVal.toLocaleString()} G）暂存到了剑架。`);
  persistProgress();
  render();
}

function useRackSword(index) {
  const item = state.rack[index];
  if (!item) return;
  const bossMode = isBossActive();
  const finalValue = getEffectiveSwordValue(item.rawSword, true, bossMode);
  const form = getSwordForm(item.rawSword);
  const fMeta = FAMILY_META[form.family];
  state.rack.splice(index, 1);
  unlockFormAndRecord(item.rawSword, finalValue);

  if (bossMode) {
    slashDragonWithSword(finalValue, item.name, item.rawSword.family, item.rawSword.level);
    return;
  }

  state.altarSwords.push({
    name: item.name,
    tierLabel: `${fMeta.icon} ${fMeta.name}`,
    strikes: item.strikes,
    finalValue,
  });
  AudioSFX.bell();
  addLog(`🐉 将剑架上的【${item.name}】（${finalValue.toLocaleString()} G）摆上了巨龙贡台！`, 'log-gold');
  persistProgress();
  render();
}

function sellRackSword(index) {
  const item = state.rack[index];
  if (!item) return;
  const sellVal = getEffectiveSwordValue(item.rawSword, false);
  state.rack.splice(index, 1);
  state.gold += sellVal;
  AudioSFX.relic();
  addLog(`💰 售出剑架上的【${item.name}】，获得 ${sellVal.toLocaleString()} 金币！`, 'log-good');
  persistProgress();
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
    state.materials.iron += 2;
  }

  AudioSFX.relic();
  addLog(`🎰 献祭成功！获得遗物【${relic.icon} ${relic.name}】：${relic.desc}`, 'log-gold');
  persistProgress(true);
  render();
}

function refreshShop() {
  if (state.gameOver) return;
  const cost = getRefreshPrice();
  if (state.gold < cost) {
    addLog(`⚠️ 金币不足！刷新遗物售货机需要 ${cost.toLocaleString()} 金币。`, 'log-bad');
    return;
  }
  state.gold -= cost;
  rollShopRelics();
  AudioSFX.relic();
  addLog(`🔄 花费 ${cost.toLocaleString()} 金币刷新了遗物售货机商品。`);
  persistProgress();
  render();
}

function ringTributeBell() {
  if (state.gameOver || isBossActive()) return;
  if (state.currentSword) {
    addLog('⚠️ 铁砧上还有正在锻造的武器！请先摆上贡台、卖换金币、暂存或换遗物。', 'log-bad');
    return;
  }

  const total = getAltarTotal();
  const quota = getQuota(state.cycle);
  AudioSFX.bell();

  if (total >= quota) {
    const excess = total - quota;
    const clearBonus = 100 * state.cycle;
    const earnedGold = excess + clearBonus;
    state.gold += earnedGold;
    addLog(
      `🔔 纳贡成功！本轮进贡 ${total.toLocaleString()} G（超额结余 + 周期赏金 = +${earnedGold.toLocaleString()} 金币）！`,
      'log-gold'
    );

    if (!state.endless && state.cycle >= CYCLE_QUOTAS.length) {
      startDragonBossFight();
      return;
    }

    state.cycle += 1;
    state.altarSwords = [];
    state.altarBonusValue = 0;
    state.phoenixUsedThisCycle = false;
    state.blanksBoughtThisCycle = 0;
    state.materials.iron += 5 + (hasRelic('usury_pact') ? 2 : 0);
    // Bonus random special material each cycle!
    const specials = ['branch', 'nail', 'fish'];
    const gift = specials[(state.cycle - 2) % specials.length];
    state.materials[gift] += 1;
    rollShopRelics();
    addLog(
      `📅 进入第 ${state.cycle} 轮！新目标 ${getQuota(state.cycle).toLocaleString()} G，补给铁坯 +${5 + (hasRelic('usury_pact') ? 2 : 0)} 及【${MATERIALS[gift].icon}${MATERIALS[gift].name} ×1】！`,
      'log-good'
    );
  } else {
    state.patience -= 1;
    addLog(`🐉 贡品不足！（${total.toLocaleString()} G / ${quota.toLocaleString()} G）巨龙喷出怒火，耐心 -1！`, 'log-bad');
    if (state.patience <= 0) {
      state.gameOver = true;
      persistProgress(true);
      render();
      playCutscene('lose');
      return;
    }
    state.altarSwords = [];
    state.altarBonusValue = 0;
    state.phoenixUsedThisCycle = false;
    state.blanksBoughtThisCycle = 0;
    state.materials.iron = Math.max(state.materials.iron, 5 + (hasRelic('usury_pact') ? 2 : 0));
    addLog(`🔥 巨龙给了你最后的机会：重新挑战第 ${state.cycle} 轮，已补充粗铁坯！`, 'log-bad');
  }

  persistProgress(true);
  render();
}

function enterEndlessMode() {
  state.endless = true;
  state.boss = null;
  state.cycle += 1;
  state.altarSwords = [];
  state.altarBonusValue = 0;
  state.phoenixUsedThisCycle = false;
  state.blanksBoughtThisCycle = 0;
  state.materials.iron += 5 + (hasRelic('usury_pact') ? 2 : 0);
  state.materials.fish += 1;
  rollShopRelics();
  closeCutscene();
  addLog(`🔥 进入无尽模式！第 ${state.cycle} 轮目标：${getQuota(state.cycle).toLocaleString()} G，赠送 🐟冰冻咸鱼干 ×1！`, 'log-gold');
  persistProgress(true);
  render();
}

/* ==================== MOBILE TAB SWITCHING ==================== */

function setMobileTab(tabName) {
  const grid = document.querySelector('.main-grid');
  if (grid) grid.setAttribute('data-active-tab', tabName);
  document.querySelectorAll('.mobile-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
  });
}

/* ==================== STORYBOOK CUTSCENE CONTROLLER ==================== */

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
  if ((isEnding && isLast) || slides.length === 1) {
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
  }, 22);

  const summaryEl = document.getElementById('cs-summary');
  const endlessBtn = document.getElementById('btn-cs-endless');
  if (slide.showSummary) {
    summaryEl.classList.remove('hidden');
    summaryEl.innerHTML = `
      <div>最终到达阶段：<strong>${state.stats.dragonSlain ? '斩龙通关' : `第 ${state.cycle} 轮`}</strong></div>
      <div>本局最高武器价：<strong class="gold-text">${state.stats.bestThisRun.toLocaleString()} G</strong></div>
      <div>成功锻造 / 碎裂：<strong>${state.stats.forged} 把 / ${state.stats.shattered} 把</strong></div>
      <div>图鉴已收录：<strong>${meta.unlocked.length} / ${ALL_WEAPON_FORMS.length} 种</strong></div>
    `;
    endlessBtn.classList.toggle('hidden', cutsceneState.type !== 'win');
  } else {
    summaryEl.classList.add('hidden');
    endlessBtn.classList.add('hidden');
  }

  document.getElementById('btn-cs-prev').disabled = cutsceneState.index === 0;
  const nextBtn = document.getElementById('btn-cs-next');
  if (!isLast) {
    nextBtn.textContent = '下一幕 →';
  } else if (cutsceneState.type === 'intro' || cutsceneState.type === 'boss_intro') {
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
    if (cutsceneState.type === 'intro' || cutsceneState.type === 'boss_intro') {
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
  if (cutsceneState.type === 'intro' || cutsceneState.type === 'boss_intro') {
    closeCutscene();
  } else {
    cutsceneState.index = slides.length - 1;
    renderCutsceneSlide();
    finishTypingImmediately();
  }
}

/* ==================== VISUAL HELPERS & RENDER ==================== */

function renderBossSVG() {
  return `
    <svg width="240" height="104" viewBox="0 0 240 104" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="bossGlow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <g class="anim-float-slow">
        <path d="M24 20 L85 45 L120 26 L155 45 L216 20 L185 70 L145 86 L120 98 L95 86 L55 70 Z" fill="#17060a" stroke="#ef4444" stroke-width="2.5"/>
        <g filter="url(#bossGlow)" class="anim-pulse">
          <polygon points="78,52 104,61 86,66" fill="#fde047"/>
          <polygon points="162,52 136,61 154,66" fill="#fde047"/>
        </g>
        <path d="M98 78 Q120 68 142 78 Q120 96 98 78 Z" fill="#f97316" class="anim-flicker"/>
      </g>
    </svg>
  `;
}

function renderAnvilSVG(sword) {
  if (!sword) {
    return `
      <svg width="240" height="104" viewBox="0 0 240 104" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="55" y="62" width="130" height="22" rx="6" fill="#2d2633" stroke="#473c50" stroke-width="2"/>
        <path d="M40 62 L200 62 L185 84 L55 84 Z" fill="#221c27" stroke="#473c50" stroke-width="2"/>
        <text x="120" y="42" text-anchor="middle" fill="#8b7d91" font-size="13" font-weight="700">选择下方胚料开始锻造</text>
      </svg>
    `;
  }
  const form = getSwordForm(sword);
  return renderWeaponArtSVG(form, false);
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
  while (list.children.length > 35) {
    list.removeChild(list.lastChild);
  }
}

function clearLog() {
  document.getElementById('ui-log').innerHTML = '';
}

function showModal(id) {
  if (id === 'modal-save') updateSaveUI();
  if (id === 'modal-codex') renderCodex(activeCodexFilter);
  document.getElementById(id).classList.remove('hidden');
}

function hideModal(id) {
  document.getElementById(id).classList.add('hidden');
}

function setCodexFilter(filter) {
  activeCodexFilter = filter;
  renderCodex(filter);
}

function renderCodex(filter = 'all') {
  const tabs = [
    { key: 'all',        label: `全部 (${ALL_WEAPON_FORMS.length})` },
    { key: 'iron_cit',   label: '⚔️ 铁剑/要塞 (11)' },
    { key: 'holy',       label: '✨ 圣剑 (8)' },
    { key: 'world_tree', label: '🌿 世界树 (11)' },
    { key: 'funerary',   label: '⚰️ 冥葬 (11)' },
    { key: 'fish',       label: '🐟 深海彩蛋 (11)' },
  ];

  document.getElementById('ui-codex-modal-count').textContent = `${meta.unlocked.length} / ${ALL_WEAPON_FORMS.length}`;
  document.getElementById('ui-codex-tabs').innerHTML = tabs
    .map((t) => `<button class="codex-tab ${filter === t.key ? 'active' : ''}" onclick="setCodexFilter('${t.key}')">${t.label}</button>`)
    .join('');

  const filtered = ALL_WEAPON_FORMS.filter((w) => {
    if (filter === 'all') return true;
    if (filter === 'iron_cit') return w.family === 'iron' || w.family === 'citadel';
    return w.family === filter;
  });

  document.getElementById('ui-codex-grid').innerHTML = filtered.map((w) => {
    const unlocked = meta.unlocked.includes(w.id);
    const fMeta = FAMILY_META[w.family];
    return `
      <div class="codex-card ${unlocked ? '' : 'locked'}">
        <div class="tier-badge">${fMeta.icon} ${fMeta.name} · +${w.minLevel}</div>
        <div class="codex-art">${unlocked ? renderWeaponArtSVG(w, true) : '<span style="font-size:26px;opacity:0.4">❓</span>'}</div>
        <div class="codex-name">${unlocked ? w.name : '未解锁形态'}</div>
        <div class="codex-flavor">${unlocked ? w.flavor : `用对应胚料强化至 +${w.minLevel} 级解锁`}</div>
      </div>
    `;
  }).join('');
}

function render() {
  const bossActive = isBossActive();
  const totalMats = getTotalMaterials();

  // Header
  document.getElementById('ui-cycle-label').textContent = bossActive ? '当前阶段' : '纳贡周期';
  document.getElementById('ui-cycle').textContent = bossActive
    ? '🔥 斩龙决战'
    : state.endless
      ? `无尽第 ${state.cycle} 轮`
      : `第 ${state.cycle} / ${CYCLE_QUOTAS.length} 轮`;
  document.getElementById('ui-blanks').textContent = totalMats;
  document.getElementById('ui-gold').textContent = `${state.gold.toLocaleString()} G`;

  if (bossActive) {
    const b = state.boss;
    document.getElementById('ui-patience-label').textContent = '铁匠生命';
    document.getElementById('ui-patience').textContent =
      '❤️'.repeat(Math.max(0, b.playerHp)) + '🖤'.repeat(Math.max(0, b.maxPlayerHp - b.playerHp));
  } else {
    document.getElementById('ui-patience-label').textContent = '巨龙耐心';
    document.getElementById('ui-patience').textContent =
      '❤️'.repeat(Math.max(0, state.patience)) + '🖤'.repeat(Math.max(0, 3 - state.patience));
  }

  document.getElementById('ui-best').textContent = `${meta.bestValue.toLocaleString()} G`;
  document.getElementById('ui-codex-count').textContent = meta.unlocked.length;
  document.getElementById('ui-mode-badge').textContent = state.endless ? '无尽模式' : '契约模式';

  // Multi-Material Shop (Left Panel)
  const ironPrice = getMaterialPrice('iron');
  document.getElementById('ui-blank-price-inline').textContent = `${ironPrice.toLocaleString()}G`;
  document.getElementById('btn-buy-blank-inline').disabled = state.gold < ironPrice || state.gameOver;

  document.getElementById('ui-material-shop').innerHTML = MATERIAL_ORDER.map((id) => {
    const m = MATERIALS[id];
    const price = getMaterialPrice(id);
    const stock = state.materials[id] || 0;
    const canAfford = state.gold >= price && !state.gameOver;
    return `
      <div class="mat-shop-row">
        <div class="mat-shop-info">
          <div class="mat-shop-title">${m.icon} ${m.name} <span class="muted-label">(现有 ${stock})</span></div>
          <div class="mat-shop-trait" title="${m.trait}">${m.trait}</div>
        </div>
        <button class="btn btn-gold btn-xs" ${canAfford ? '' : 'disabled'} onclick="buyMaterial('${id}')">
          🛒 ${price.toLocaleString()}G
        </button>
      </div>
    `;
  }).join('');

  const refreshPrice = getRefreshPrice();
  document.getElementById('ui-refresh-cost').textContent = `${refreshPrice.toLocaleString()}G`;
  document.getElementById('btn-refresh-shop').disabled = state.gold < refreshPrice || state.gameOver;

  // Left Panel: Tribute Mode vs Boss Mode
  const tributePanel = document.getElementById('panel-tribute-mode');
  const bossPanel = document.getElementById('panel-boss-mode');
  const altarTotal = getAltarTotal();
  const quota = getQuota(state.cycle);

  if (bossActive) {
    tributePanel.classList.add('hidden');
    bossPanel.classList.remove('hidden');
    const b = state.boss;
    const hpPct = Math.max(0, Math.round((b.hp / b.maxHp) * 100));
    document.getElementById('ui-boss-svg').innerHTML = renderBossSVG();
    document.getElementById('ui-boss-hp-text').textContent = `${b.hp.toLocaleString()} / ${b.maxHp.toLocaleString()}`;
    document.getElementById('ui-boss-hp-bar').style.width = `${hpPct}%`;
    document.getElementById('ui-boss-intent').innerHTML =
      `🔥 蓄力龙息：还剩 <strong>${b.breathIn}</strong> 次行动后喷吐龙焰（单次造成 ≥ ${b.staggerThreshold.toLocaleString()} 伤害可打断！世界树+6斩击回1❤️）`;
    document.getElementById('ui-mobile-goal').textContent = `🔥 赤龙 HP: ${b.hp.toLocaleString()} (龙息 ${b.breathIn})`;
  } else {
    tributePanel.classList.remove('hidden');
    bossPanel.classList.add('hidden');
    const pct = Math.min(100, Math.round((altarTotal / quota) * 100));
    document.getElementById('ui-altar-value').textContent = `${altarTotal.toLocaleString()} G`;
    document.getElementById('ui-quota').textContent = `${quota.toLocaleString()} G`;
    document.getElementById('ui-quota-bar').style.width = `${pct}%`;

    const statusEl = document.getElementById('ui-quota-status');
    if (altarTotal >= quota) {
      statusEl.textContent = `✅ 已达标！（超额 ${(altarTotal - quota).toLocaleString()} G 将转为金币）`;
      statusEl.className = 'progress-caption safe-text';
    } else {
      statusEl.textContent = `还差 ${(quota - altarTotal).toLocaleString()} G 达标`;
      statusEl.className = 'progress-caption';
    }

    document.getElementById('ui-mobile-goal').textContent =
      altarTotal >= quota
        ? `✅ 贡台已达标 (${altarTotal.toLocaleString()}/${quota.toLocaleString()}G)`
        : `🐉 贡台: ${altarTotal.toLocaleString()} / ${quota.toLocaleString()} G`;

    const altarList = document.getElementById('ui-altar-list');
    if (state.altarSwords.length === 0 && state.altarBonusValue === 0) {
      altarList.innerHTML = '<div class="empty-hint">贡台空空如也，快把锻好的武器放上来吧</div>';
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
  }

  // Rack
  document.getElementById('ui-rack-count').textContent = `${state.rack.length} / ${MAX_RACK}`;
  const rackList = document.getElementById('ui-rack-list');
  if (state.rack.length === 0) {
    rackList.innerHTML = '<div class="empty-hint">最多暂存 3 把武器，随时用来纳贡、斩龙、售卖或换遗物</div>';
  } else {
    rackList.innerHTML = state.rack.map((item, idx) => {
      const val = getEffectiveSwordValue(item.rawSword, false);
      const actionLabel = bossActive ? '⚔️斩龙' : '纳贡';
      const actionCls = bossActive ? 'btn-boss-slash' : 'btn-gold';
      return `
        <div class="sword-mini-card">
          <div class="sword-mini-info">
            <span class="sword-mini-name">${item.name}</span>
            <span class="sword-mini-meta">${item.strikes} 锤 · ${val.toLocaleString()} G</span>
          </div>
          <div class="rack-card-actions">
            <button class="btn ${actionCls} btn-xs" onclick="useRackSword(${idx})">${actionLabel}</button>
            <button class="btn btn-emerald btn-xs" onclick="sellRackSword(${idx})">卖</button>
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

  document.getElementById('ui-sword-svg').innerHTML = renderAnvilSVG(sword);

  const barEl = document.getElementById('ui-odds-bar');
  const gridEl = document.getElementById('ui-odds-grid');
  const safeSumEl = document.getElementById('ui-safe-summary');
  const btnToAltar = document.getElementById('btn-to-altar');

  if (!sword) {
    // Auto-select available material if current selection is 0
    if ((state.materials[state.selectedMaterial] || 0) <= 0) {
      const avail = MATERIAL_ORDER.find((id) => (state.materials[id] || 0) > 0);
      if (avail) state.selectedMaterial = avail;
    }

    const selMat = MATERIALS[state.selectedMaterial];
    document.getElementById('ui-sword-tier').textContent = '选择胚料开炉';
    document.getElementById('ui-sword-name').textContent = `待锻：${selMat.icon} ${selMat.name}`;
    document.getElementById('ui-sword-value').textContent = '0 G';
    document.getElementById('ui-sword-level').textContent = '+0';
    document.getElementById('ui-strikes').textContent = '0';
    document.getElementById('ui-heat-label').textContent = '冷却';
    const crackEl = document.getElementById('ui-crack-chance');
    crackEl.textContent = '0.0%';
    crackEl.className = 'safe-text';

    safeSumEl.textContent = '等待开炉';
    barEl.innerHTML = '<div class="odds-seg seg-hold" style="width:100%; opacity:0.25"></div>';
    gridEl.innerHTML = '<span class="empty-hint" style="grid-column: 1 / -1">选择下方胚料投入熔炉后，实时显示 5 项锤击精确概率</span>';

    // Render Material Picker
    document.getElementById('ui-material-picker').innerHTML = MATERIAL_ORDER.map((id) => {
      const m = MATERIALS[id];
      const stock = state.materials[id] || 0;
      const isSel = state.selectedMaterial === id;
      return `
        <button class="mat-pill ${isSel ? 'selected' : ''} ${stock <= 0 ? 'empty' : ''}" onclick="selectMaterial('${id}')">
          <span>${m.icon} ${m.shortName}</span>
          <span class="mat-pill-stock">×${stock}</span>
        </button>
      `;
    }).join('');
    document.getElementById('ui-material-trait').textContent = `${selMat.icon} ${selMat.name}：${selMat.trait}`;

    const startBtn = document.getElementById('btn-start-forge');
    startBtn.textContent = `🔥 投入【${selMat.icon} ${selMat.name}】并加热（剩余 ${state.materials[selMat.id] || 0}）`;
    startBtn.disabled = totalMats <= 0 || state.gameOver;

    document.getElementById('controls-idle').classList.remove('hidden');
    document.getElementById('controls-forging').classList.add('hidden');
  } else {
    const effVal = getEffectiveSwordValue(sword, false);
    const combatVal = getEffectiveSwordValue(sword, true, bossActive);
    const form = getSwordForm(sword);
    const fMeta = FAMILY_META[form.family];
    const odds = getLiveOdds(sword);

    document.getElementById('ui-sword-tier').textContent = `${fMeta.icon} ${fMeta.name} · 形态 +${form.minLevel}`;
    document.getElementById('ui-sword-name').textContent = `${form.name} +${sword.level}`;
    document.getElementById('ui-sword-value').textContent = `${effVal.toLocaleString()} G`;
    document.getElementById('ui-sword-level').textContent = `+${sword.level}`;
    document.getElementById('ui-strikes').textContent = sword.strikes;
    document.getElementById('ui-heat-label').textContent =
      sword.heat >= 3 ? '🔥 白热' : sword.heat === 2 ? '🟠 红热' : '⚪ 温热';

    const breakPct = odds.break;
    const safePct = Math.max(0, 100 - breakPct);
    const crackEl = document.getElementById('ui-crack-chance');
    crackEl.textContent = state.frenzyLeft > 0 ? '0.0% (入神)' : `${breakPct.toFixed(1)}%`;
    crackEl.className = breakPct === 0 ? 'safe-text' : breakPct < 18 ? 'warn-text' : 'danger-text';

    safeSumEl.textContent = `不碎 ${safePct.toFixed(1)}% · 升阶 ${(odds.great + odds.success).toFixed(1)}%`;

    // Left (Loss/Break) -> Right (Great Success)
    barEl.innerHTML = `
      <div class="odds-seg seg-break" style="width:${odds.break}%" title="碎裂 ${odds.break.toFixed(1)}%"></div>
      <div class="odds-seg seg-damage" style="width:${odds.damage}%" title="受损 ${odds.damage.toFixed(1)}%"></div>
      <div class="odds-seg seg-hold" style="width:${odds.hold}%" title="维持 ${odds.hold.toFixed(1)}%"></div>
      <div class="odds-seg seg-success" style="width:${odds.success}%" title="成功 ${odds.success.toFixed(1)}%"></div>
      <div class="odds-seg seg-great" style="width:${odds.great}%" title="大成功 ${odds.great.toFixed(1)}%"></div>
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
    document.getElementById('ui-reheat-sub').textContent = sword.reheatLeft > 0 ? '本武器可用 1 次' : '已用完';

    if (bossActive) {
      btnToAltar.textContent = `⚔️ 斩龙 (${combatVal.toLocaleString()})`;
      btnToAltar.className = 'btn btn-boss-slash';
    } else {
      btnToAltar.textContent = '🐉 摆上贡台';
      btnToAltar.className = 'btn btn-gold';
    }

    btnToAltar.disabled = sword.strikes === 0;
    document.getElementById('btn-sell-gold').disabled = sword.strikes === 0;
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
  let affordableRelicCount = 0;

  if (state.shopRelics.length === 0) {
    shopList.innerHTML = '<div class="empty-hint">你已经买空了全部遗物！</div>';
  } else {
    shopList.innerHTML = state.shopRelics.map((id) => {
      const r = RELICS.find((x) => x.id === id);
      const cost = getRelicCost(r);
      const canBuyCurrent = currentVal >= cost;
      const affordableRackIdx = state.rack.findIndex((item) => getEffectiveSwordValue(item.rawSword, false) >= cost);
      const canBuyRack = affordableRackIdx !== -1;
      if (canBuyCurrent || canBuyRack) affordableRelicCount += 1;

      return `
        <div class="relic-card ${canBuyCurrent || canBuyRack ? 'affordable' : ''}">
          <div class="relic-head">
            <span class="relic-name">${r.icon} ${r.name}</span>
            <span class="relic-cost">需武器 ≥ ${cost} G</span>
          </div>
          <div class="relic-desc">${r.desc}</div>
          <div class="relic-buy-row">
            <button class="btn btn-purple btn-xs" ${canBuyCurrent ? '' : 'disabled'} onclick="buyRelic('${r.id}', 'current')">
              投入当前武器兑换
            </button>
            ${canBuyRack ? `<button class="btn btn-ghost btn-xs" onclick="buyRelic('${r.id}', 'rack', ${affordableRackIdx})">用剑架武器兑换</button>` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  // Owned Relics
  document.getElementById('ui-owned-count').textContent = `${state.ownedRelics.length} 件`;
  const ownedEl = document.getElementById('ui-owned-relics');
  if (state.ownedRelics.length === 0) {
    ownedEl.innerHTML = '<div class="empty-hint">暂无遗物，试着用一把高价武器去换取强力被动吧！</div>';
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

  document.getElementById('btn-ring-bell').disabled = !!state.currentSword || state.gameOver || bossActive;

  // Mobile Tab Badges
  const altarBadge = document.getElementById('tab-altar-badge');
  const altarIcon = document.getElementById('tab-altar-icon');
  const altarLabel = document.getElementById('tab-altar-label');
  if (bossActive) {
    altarIcon.textContent = '⚔️';
    altarLabel.textContent = '巨龙/商人';
    altarBadge.textContent = 'BOSS';
    altarBadge.className = 'tab-badge badge-boss';
  } else if (altarTotal >= quota) {
    altarIcon.textContent = '🐉';
    altarLabel.textContent = '贡台/商人';
    altarBadge.textContent = '达标';
    altarBadge.className = 'tab-badge badge-ready';
  } else {
    altarIcon.textContent = '🐉';
    altarLabel.textContent = '贡台/商人';
    altarBadge.className = 'tab-badge hidden';
  }

  const shopBadge = document.getElementById('tab-shop-badge');
  if (affordableRelicCount > 0) {
    shopBadge.textContent = `可换${affordableRelicCount}`;
    shopBadge.className = 'tab-badge';
  } else {
    shopBadge.className = 'tab-badge hidden';
  }
}

/* ==================== EVENT LISTENERS ==================== */

document.getElementById('btn-start-forge').addEventListener('click', startForging);
document.getElementById('btn-strike').addEventListener('click', strikeSword);
document.getElementById('btn-reheat').addEventListener('click', reheatSword);
document.getElementById('btn-to-altar').addEventListener('click', sendCurrentToAltarOrSlash);
document.getElementById('btn-sell-gold').addEventListener('click', sellCurrentForGold);
document.getElementById('btn-to-rack').addEventListener('click', sendCurrentToRack);
document.getElementById('btn-ring-bell').addEventListener('click', ringTributeBell);
document.getElementById('btn-buy-blank-inline').addEventListener('click', () => buyMaterial('iron'));
document.getElementById('btn-refresh-shop').addEventListener('click', refreshShop);
document.getElementById('btn-restart').addEventListener('click', () => {
  if (confirm('确定要重开一局吗？（当前进度将被重置，图鉴保留）')) {
    startNewRun();
  }
});

document.getElementById('btn-story').addEventListener('click', () => playCutscene('intro'));
document.getElementById('btn-save').addEventListener('click', () => showModal('modal-save'));
document.getElementById('btn-cs-next').addEventListener('click', advanceCutscene);
document.getElementById('btn-cs-prev').addEventListener('click', prevCutscene);
document.getElementById('btn-cs-skip').addEventListener('click', skipCutscene);
document.getElementById('btn-cs-endless').addEventListener('click', enterEndlessMode);
document.getElementById('cs-text').addEventListener('click', finishTypingImmediately);

// Save Modal Buttons
document.getElementById('btn-member-login').addEventListener('click', () => {
  if (window.HubMember) window.HubMember.openModal('login');
});
document.getElementById('btn-cloud-upload').addEventListener('click', () => { void uploadCloudSave(false); });
document.getElementById('btn-cloud-download').addEventListener('click', () => { void downloadCloudSave(false, false); });
document.getElementById('btn-local-save').addEventListener('click', () => {
  persistProgress(false);
  addLog('💾 已手动保存当前战局到本地！', 'log-good');
});
document.getElementById('btn-local-load').addEventListener('click', () => {
  const saved = loadLocalSaveFromStorage();
  if (saved) {
    applySavePayload(saved, '本地');
    hideModal('modal-save');
  } else {
    addLog('⚠️ 本地暂无可读取的进行中存档。', 'log-bad');
  }
});
document.getElementById('btn-local-clear').addEventListener('click', () => {
  if (confirm('确定清空本地战局存档并开始新局吗？（图鉴保留）')) {
    try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
    localSavedAt = 0;
    hideModal('modal-save');
    startNewRun();
  }
});

// Mobile Tabs
document.querySelectorAll('.mobile-tab').forEach((btn) => {
  btn.addEventListener('click', () => setMobileTab(btn.getAttribute('data-tab')));
});

document.getElementById('btn-codex').addEventListener('click', () => showModal('modal-codex'));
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
    if (e.target === bg) hideModal(bg.id);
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
    } else if (e.code === 'Escape' && (cutsceneState.type === 'intro' || cutsceneState.type === 'boss_intro')) {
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
(function boot() {
  const existing = loadLocalSaveFromStorage();
  if (existing && (existing.state.cycle > 1 || existing.state.stats.forged > 0 || existing.state.currentSword || existing.state.boss)) {
    state = createInitialState();
    applySavePayload(existing, '本地');
  } else {
    startNewRun();
    playCutscene('intro');
  }
  initMemberCloudIntegration();
})();
