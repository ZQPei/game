// 桌游小馆 · Board & Brew 全站共享会员与积分商城 SDK
// 可在首页及所有子游戏（如 ../member-sdk.js）直接引入，共享登录态、积分、头像与头像边框。
(function () {
  if (window.HubMember) return;

  const API_BASE = 'https://hub-api.zqlab.top';
  const TOKEN_KEY = 'board-brew.member.token.v1';
  const USER_CACHE_KEY = 'board-brew.member.user.v1';
  const GUEST_PTS_KEY = 'board-brew.guest.points.v1';
  const GUEST_DEDUP_KEY = 'board-brew.guest.dedup.v1';
  const SYNCED_NICK_KEY = 'board-brew.member.synced-nick.v1';
  const SUBGAME_NICK_KEYS = [
    'avalon.nickname',
    'werewolf.nickname',
    'undercover.nickname',
    'gomoku.nickname',
    'liars-bar.nickname',
    'magical-athlete.nickname',
    'chaos-sports.nickname',
    'brass-birmingham-player-name',
    'brass-lancashire-player-name',
    'brass-pittsburgh-player-name',
    'splendor.nickname',
    'castle-combo.nickname',
  ];
  const SUBGAME_PLACEHOLDERS = new Set(['', '伯明翰厂主', '曼彻斯特厂主', '钢铁大亨', '棋友', '酒馆赌徒']);

  function syncNicknameToGames(nick) {
    const clean = String(nick || '').trim();
    if (!clean) return;
    try {
      const prevSynced = localStorage.getItem(SYNCED_NICK_KEY) || '';
      for (const k of SUBGAME_NICK_KEYS) {
        const cur = localStorage.getItem(k);
        if (!cur || cur === prevSynced || SUBGAME_PLACEHOLDERS.has(cur)) {
          localStorage.setItem(k, clean);
        }
      }
      localStorage.setItem(SYNCED_NICK_KEY, clean);
    } catch {}
  }

  const SDK_BASE_URL = (document.currentScript && document.currentScript.src) || location.href;
  function pokemonAvatarUrl(dexId) {
    try {
      return new URL('./splendor-pokemon/assets/' + dexId + '.webp', SDK_BASE_URL).href;
    } catch {
      return '/game/splendor-pokemon/assets/' + dexId + '.webp';
    }
  }

  const FALLBACK_CATALOG = [
    { id: 'fr_none',    type: 'frame', name: '简约素框', rarity: 'free',      price: 0,    desc: '清爽克制的默认圆角边框。' },
    { id: 'fr_leaf',    type: 'frame', name: '森野翠环', rarity: 'common',    price: 60,   desc: '桌游小馆经典祖母绿双层辉环。' },
    { id: 'fr_bronze',  type: 'frame', name: '复古铜章', rarity: 'common',    price: 120,  desc: '工业与木质棋盘风格的暖古铜框。' },
    { id: 'fr_sakura',  type: 'frame', name: '樱花绯云', rarity: 'common',    price: 160,  desc: '柔和樱粉渐变光环，清新灵动。' },
    { id: 'fr_ice',     type: 'frame', name: '极寒冰晶', rarity: 'uncommon',  price: 220,  desc: '晶莹霜蓝冷光与冰棱折射质感。' },
    { id: 'fr_flame',   type: 'frame', name: '炽焰徽环', rarity: 'uncommon',  price: 320,  desc: '热烈熔金赤焰脉动边框。' },
    { id: 'fr_thunder', type: 'frame', name: '十万伏特', rarity: 'uncommon',  price: 380,  desc: '金黄雷电脉冲边框，与电系宝可梦绝配。' },
    { id: 'fr_gold',    type: 'frame', name: '冠军鎏金', rarity: 'rare',      price: 480,  desc: '香槟金流光边框，彰显常胜底气。' },
    { id: 'fr_emerald', type: 'frame', name: '翡翠秘境', rarity: 'rare',      price: 580,  desc: '翠玉宝石流光双环，尊贵沉稳。' },
    { id: 'fr_nebula',  type: 'frame', name: '星渊流光', rarity: 'rare',      price: 680,  desc: '深空星云霓虹渐变，暗夜最吸睛。' },
    { id: 'fr_prism',   type: 'frame', name: '彩虹棱镜', rarity: 'legendary', price: 1000, desc: '全息幻彩缓慢流转的传说级光环。' },
    { id: 'fr_master',  type: 'frame', name: '大师王冠', rarity: 'legendary', price: 1500, desc: '黑金圣殿加冕皇冠徽标与呼吸金芒。' },
    { id: 'pk_25',  type: 'avatar', dexId: 25,  bg: '#fef3c7', name: '皮卡丘',   rarity: 'free', price: 0, desc: '关都人气电系搭档。' },
    { id: 'pk_1',   type: 'avatar', dexId: 1,   bg: '#dcfce7', name: '妙蛙种子', rarity: 'free', price: 0, desc: '温柔可靠的草系初始伙伴。' },
    { id: 'pk_3',   type: 'avatar', dexId: 3,   bg: '#bbf7d0', name: '妙蛙花',   rarity: 'free', price: 0, desc: '盛放巨花的草系霸主。' },
    { id: 'pk_4',   type: 'avatar', dexId: 4,   bg: '#ffedd5', name: '小火龙',   rarity: 'free', price: 0, desc: '尾焰炽热的火系初始伙伴。' },
    { id: 'pk_6',   type: 'avatar', dexId: 6,   bg: '#fed7aa', name: '喷火龙',   rarity: 'free', price: 0, desc: '冠军赤红的王牌烈焰飞龙。' },
    { id: 'pk_7',   type: 'avatar', dexId: 7,   bg: '#e0f2fe', name: '杰尼龟',   rarity: 'free', price: 0, desc: '机灵可爱的水系初始伙伴。' },
    { id: 'pk_9',   type: 'avatar', dexId: 9,   bg: '#bae6fd', name: '水箭龟',   rarity: 'free', price: 0, desc: '双炮齐发的重装水系王者。' },
    { id: 'pk_133', type: 'avatar', dexId: 133, bg: '#f5ead6', name: '伊布',     rarity: 'free', price: 0, desc: '蕴含无限进化可能的人气萌宠。' },
    { id: 'pk_132', type: 'avatar', dexId: 132, bg: '#f3e8ff', name: '百变怪',   rarity: 'free', price: 0, desc: '呆萌治愈的变形大师。' },
    { id: 'pk_143', type: 'avatar', dexId: 143, bg: '#e2ece9', name: '卡比兽',   rarity: 'free', price: 0, desc: '稳如泰山的懒洋洋守护神。' },
    { id: 'pk_131', type: 'avatar', dexId: 131, bg: '#dbeafe', name: '拉普拉斯', rarity: 'free', price: 0, desc: '乘风破浪的温柔海洋之歌。' },
    { id: 'pk_12',  type: 'avatar', dexId: 12,  bg: '#ede9fe', name: '巴大蝶',   rarity: 'free', price: 0, desc: '翩翩起舞的鳞粉蝶影。' },
    { id: 'pk_18',  type: 'avatar', dexId: 18,  bg: '#fef9c3', name: '大比鸟',   rarity: 'free', price: 0, desc: '驰骋长空的疾风之翼。' },
    { id: 'pk_65',  type: 'avatar', dexId: 65,  bg: '#fef08a', name: '胡地',     rarity: 'free', price: 0, desc: '智商超群的超能力谋士。' },
    { id: 'pk_68',  type: 'avatar', dexId: 68,  bg: '#e2e8f0', name: '怪力',     rarity: 'free', price: 0, desc: '四臂连击的格斗系豪杰。' },
    { id: 'pk_94',  type: 'avatar', dexId: 94,  bg: '#ddd6fe', name: '耿鬼',     rarity: 'free', price: 0, desc: '坏笑登场的暗影幽灵之王。' },
    { id: 'pk_142', type: 'avatar', dexId: 142, bg: '#e5e7eb', name: '化石翼龙', rarity: 'free', price: 0, desc: '来自远古天空的迅捷猎手。' },
    { id: 'pk_147', type: 'avatar', dexId: 147, bg: '#dbeafe', name: '迷你龙',   rarity: 'free', price: 0, desc: '优雅神秘的传说幼龙。' },
    { id: 'pk_149', type: 'avatar', dexId: 149, bg: '#ffedd5', name: '快龙',     rarity: 'free', price: 0, desc: '四天王渡的标志性准神龙系。' },
    { id: 'pk_144', type: 'avatar', dexId: 144, bg: '#e0f2fe', name: '急冻鸟',   rarity: 'free', price: 0, desc: '冰封雪原的传说圣鸟。' },
    { id: 'pk_145', type: 'avatar', dexId: 145, bg: '#fef3c7', name: '闪电鸟',   rarity: 'free', price: 0, desc: '掌控雷云的传说圣鸟。' },
    { id: 'pk_146', type: 'avatar', dexId: 146, bg: '#fee2e2', name: '火焰鸟',   rarity: 'free', price: 0, desc: '浴火翱翔的传说圣鸟。' },
    { id: 'pk_150', type: 'avatar', dexId: 150, bg: '#f3e8ff', name: '超梦',     rarity: 'free', price: 0, desc: '最强念力觉醒的传说宝可梦。' },
    { id: 'pk_151', type: 'avatar', dexId: 151, bg: '#fce7f3', name: '梦幻',     rarity: 'free', price: 0, desc: '灵动神秘的幻之宝可梦。' },
    { id: 'av_dice',      type: 'avatar', icon: '🎲', bg: '#2f6549', name: '幸运骰子', rarity: 'free',      price: 0,   desc: '桌游小馆经典开局骰子。' },
    { id: 'av_coffee',    type: 'avatar', icon: '☕', bg: '#6b442a', name: '小馆手冲', rarity: 'free',      price: 0,   desc: '一杯热咖啡，开一盘好桌游。' },
    { id: 'av_cat',       type: 'avatar', icon: '🐱', bg: '#c07b39', name: '驻店橘猫', rarity: 'free',      price: 0,   desc: '爱趴在棋盘边观战的小馆吉祥物。' },
    { id: 'av_pikachu',   type: 'avatar', icon: '⚡', bg: '#d49b1a', name: '雷光徽章', rarity: 'common',    price: 80,  desc: '元气满满的十万伏特闪电徽章。' },
    { id: 'av_wolf',      type: 'avatar', icon: '🐺', bg: '#3c4c6e', name: '银月孤狼', rarity: 'common',    price: 110, desc: '狼人杀与圆桌推理达人专属。' },
    { id: 'av_knight',    type: 'avatar', icon: '⚔️', bg: '#2c5577', name: '圆桌骑士', rarity: 'uncommon',  price: 160, desc: '阿瓦隆忠诚与智谋的象征。' },
    { id: 'av_fox',       type: 'avatar', icon: '🦊', bg: '#b84b2a', name: '绯红灵狐', rarity: 'uncommon',  price: 220, desc: '灵巧多变的策略玩家标志。' },
    { id: 'av_dragon',    type: 'avatar', icon: '🐉', bg: '#8a2d2d', name: '烈焰龙纹', rarity: 'rare',      price: 360, desc: '四天王级气场，震慑全场牌桌。' },
    { id: 'av_astronaut', type: 'avatar', icon: '🌌', bg: '#2d2359', name: '星渊旅人', rarity: 'rare',      price: 450, desc: '游历星河卡牌与未知宇宙的旅者。' },
    { id: 'av_crown',     type: 'avatar', icon: '👑', bg: '#262118', name: '馆长王冠', rarity: 'legendary', price: 750, desc: '桌游小馆殿堂级荣誉象征。' },
    { id: 'ti_guest',      type: 'title', name: '新晋桌客',   rarity: 'free',      price: 0,   desc: '初来乍到，请多指教。' },
    { id: 'ti_regular',    type: 'title', name: '常驻茶客',   rarity: 'common',    price: 80,  desc: '桌游小馆的熟面孔。' },
    { id: 'ti_strategist', type: 'title', name: '关都策略家', rarity: 'uncommon',  price: 180, desc: '步步为营，掌控全场节奏。' },
    { id: 'ti_collector',  type: 'title', name: '宝石收藏家', rarity: 'uncommon',  price: 320, desc: '精挑细选每一张高分收藏。' },
    { id: 'ti_champion',   type: 'title', name: '冠军挑战者', rarity: 'rare',      price: 550, desc: '迎战大师 AI 依然从容破局。' },
    { id: 'ti_legend',     type: 'title', name: '传说驯兽师', rarity: 'legendary', price: 900, desc: '桌游小馆的传奇人物。' },
  ];

  const RARITY_LABELS = { free: '免费', common: '普通', uncommon: '罕见', rare: '稀有', legendary: '传说' };

  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[c]);

  let token = '';
  let user = null;
  let logs = [];
  let stats = null;
  let catalog = FALLBACK_CATALOG.slice();
  let catalogMap = Object.fromEntries(catalog.map(i => [i.id, i]));
  let guestPoints = 0;
  let listeners = new Set();
  let prefHooks = null;
  let modalEl = null;
  let modalState = { tab: 'profile', authMode: 'login', shopType: 'frame', notice: '', error: '', busy: false };

  function loadLocal() {
    try {
      token = localStorage.getItem(TOKEN_KEY) || '';
      const cached = JSON.parse(localStorage.getItem(USER_CACHE_KEY) || 'null');
      if (token && cached && cached.id) user = cached;
      guestPoints = Math.max(0, Math.floor(Number(localStorage.getItem(GUEST_PTS_KEY)) || 0));
    } catch {}
  }

  function saveLocal() {
    try {
      if (token && user) {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
        syncNicknameToGames(user.nickname || user.username);
      } else {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_CACHE_KEY);
      }
      localStorage.setItem(GUEST_PTS_KEY, String(guestPoints));
    } catch {}
  }

  function getState() {
    const isMember = Boolean(token && user);
    const av = catalogMap[user?.avatarId] || catalogMap.av_dice;
    const fr = catalogMap[user?.frameId] || catalogMap.fr_none;
    const ti = catalogMap[user?.titleId] || catalogMap.ti_guest;
    return {
      isMember,
      user,
      logs,
      stats,
      guestPoints,
      points: isMember ? user.points : guestPoints,
      avatar: av,
      frame: fr,
      title: ti,
      catalog,
    };
  }

  function notify() {
    const snap = getState();
    for (const fn of listeners) {
      try { fn(snap); } catch {}
    }
    if (modalEl && !modalEl.hidden) renderModal();
  }

  function setCatalog(items) {
    if (!Array.isArray(items) || !items.length) return;
    catalog = items;
    catalogMap = Object.fromEntries(items.map(i => [i.id, i]));
  }

  async function api(path, opts = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    const res = await fetch(API_BASE + path, {
      method: opts.method || 'GET',
      headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      cache: 'no-store',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || '请求失败，请稍后重试。');
      err.status = res.status;
      throw err;
    }
    return data;
  }

  async function refresh() {
    try {
      if (!token) {
        const shopRes = await api('/api/shop').catch(() => null);
        if (shopRes?.items) setCatalog(shopRes.items);
        notify();
        return getState();
      }
      const data = await api('/api/member/me');
      if (data.shop) setCatalog(data.shop);
      if (data.user) {
        user = data.user;
        logs = Array.isArray(data.logs) ? data.logs : [];
        stats = data.stats || stats;
        saveLocal();
      }
    } catch (err) {
      if (err?.status === 401) {
        token = '';
        user = null;
        logs = [];
        stats = null;
        saveLocal();
      }
    }
    notify();
    return getState();
  }

  async function register({ username, password, nickname }) {
    const data = await api('/api/auth/register', {
      method: 'POST',
      body: { username, password, nickname, guestPoints },
    });
    token = data.token;
    user = data.user;
    logs = Array.isArray(data.logs) ? data.logs : [];
    stats = null;
    guestPoints = 0;
    try { localStorage.removeItem(GUEST_DEDUP_KEY); } catch {}
    saveLocal();
    notify();
    void refresh();
    return data;
  }

  async function login({ username, password }) {
    const data = await api('/api/auth/login', {
      method: 'POST',
      body: { username, password },
    });
    token = data.token;
    user = data.user;
    logs = Array.isArray(data.logs) ? data.logs : [];
    stats = null;
    saveLocal();
    notify();
    void refresh();
    return data;
  }

  async function logout() {
    try { if (token) await api('/api/auth/logout', { method: 'POST', body: {} }); } catch {}
    token = '';
    user = null;
    logs = [];
    stats = null;
    saveLocal();
    notify();
  }

  async function checkin() {
    const data = await api('/api/member/checkin', { method: 'POST', body: {} });
    if (data.user) user = data.user;
    if (data.logs) logs = data.logs;
    saveLocal();
    notify();
    return data;
  }

  async function buy(itemId) {
    const data = await api('/api/member/buy', { method: 'POST', body: { itemId } });
    if (data.user) user = data.user;
    if (data.logs) logs = data.logs;
    if (stats && user) stats = { ...stats, ownedCount: user.owned.length };
    saveLocal();
    notify();
    return data;
  }

  async function equip(patch) {
    const data = await api('/api/member/equip', { method: 'POST', body: patch });
    if (data.user) user = data.user;
    if (data.stats) stats = data.stats;
    saveLocal();
    notify();
    return data;
  }

  async function changePassword({ oldPassword, newPassword }) {
    const data = await api('/api/member/password', {
      method: 'POST',
      body: { oldPassword, newPassword },
    });
    if (data.token) token = data.token;
    if (data.user) user = data.user;
    saveLocal();
    notify();
    return data;
  }

  async function loadCloudSave(game) {
    if (!token || !user) return null;
    try {
      const data = await api('/api/member/save?game=' + encodeURIComponent(game));
      return data && data.save ? { save: data.save, updatedAt: data.updatedAt || 0 } : null;
    } catch {
      return null;
    }
  }

  async function saveCloudSave(game, payload) {
    if (!token || !user) return { ok: false, guest: true };
    try {
      const data = await api('/api/member/save', {
        method: 'POST',
        body: { game, payload },
      });
      return { ok: true, updatedAt: data.updatedAt || Date.now() };
    } catch (err) {
      return { ok: false, error: err?.message || '同步失败' };
    }
  }

  async function awardPoints({ game, delta, reason, dedupKey }) {
    const amount = Math.max(0, Math.floor(Number(delta) || 0));
    if (!amount) return { mode: token && user ? 'member' : 'guest', awarded: 0 };

    if (token && user) {
      try {
        const data = await api('/api/member/award', {
          method: 'POST',
          body: { game, delta: amount, reason, dedupKey },
        });
        if (data.user) user = data.user;
        if (data.logs) logs = data.logs;
        saveLocal();
        notify();
        return { mode: 'member', ...data };
      } catch (err) {
        if (err?.status === 401) {
          token = '';
          user = null;
          saveLocal();
          notify();
        } else {
          return { mode: 'member', awarded: 0, error: err.message };
        }
      }
    }

    // Guest local points accumulation (mergeable on registration up to 80 pts)
    try {
      const seen = new Set(JSON.parse(localStorage.getItem(GUEST_DEDUP_KEY) || '[]'));
      if (dedupKey && seen.has(dedupKey)) return { mode: 'guest', awarded: 0, duplicate: true, guestPoints };
      if (dedupKey) {
        seen.add(dedupKey);
        localStorage.setItem(GUEST_DEDUP_KEY, JSON.stringify([...seen].slice(-40)));
      }
    } catch {}
    guestPoints = Math.min(80, guestPoints + amount);
    saveLocal();
    notify();
    return { mode: 'guest', awarded: amount, guestPoints, cap: 80 };
  }

  function renderAvatarHtml(opts = {}) {
    const size = Number(opts.size) || 34;
    const snap = getState();
    const av = catalogMap[opts.avatarId] || (snap.isMember ? snap.avatar : catalogMap.pk_25 || catalogMap.av_dice);
    const frId = opts.frameId || (snap.isMember ? snap.frame.id : 'fr_none');
    const imgSrc = opts.imgSrc || (av.dexId ? pokemonAvatarUrl(av.dexId) : '');
    const innerImg = imgSrc
      ? `<img class="hub-av-img" src="${esc(imgSrc)}" alt="" loading="lazy">`
      : `<span class="hub-av-icon" aria-hidden="true">${av.icon || '🎲'}</span>`;
    const crown = frId === 'fr_master' ? '<i class="hub-av-crown" aria-hidden="true">👑</i>' : '';
    return `<span class="hub-av-wrap hub-frame-${esc(frId)}" style="--hub-av-size:${size}px;--hub-av-bg:${esc(av.bg || '#2f6549')}">${crown}<span class="hub-av-core">${innerImg}</span></span>`;
  }

  // -------------------- Styles & Unified Member Modal --------------------

  function injectStyles() {
    if (document.getElementById('hub-member-sdk-style')) return;
    const style = document.createElement('style');
    style.id = 'hub-member-sdk-style';
    style.textContent = `
      @keyframes hubPrismSpin { to { transform: rotate(360deg); } }
      @keyframes hubMasterGlow {
        0%, 100% { box-shadow: 0 0 0 2px #facc15, 0 0 10px rgba(250, 204, 21, 0.55); }
        50% { box-shadow: 0 0 0 2.5px #fde047, 0 0 18px rgba(250, 204, 21, 0.9); }
      }
      @keyframes hubFlamePulse {
        0%, 100% { box-shadow: 0 0 0 2px #f97316, 0 0 8px rgba(239, 68, 68, 0.5); }
        50% { box-shadow: 0 0 0 2.5px #fb923c, 0 0 14px rgba(249, 115, 22, 0.8); }
      }

      .hub-av-wrap {
        position: relative;
        display: inline-grid;
        place-items: center;
        width: var(--hub-av-size, 34px);
        height: var(--hub-av-size, 34px);
        border-radius: 50%;
        padding: 2.5px;
        flex-shrink: 0;
        background: rgba(255, 255, 255, 0.25);
        box-sizing: border-box;
      }
      .hub-av-core {
        position: relative;
        z-index: 1;
        width: 100%;
        height: 100%;
        border-radius: 50%;
        background: var(--hub-av-bg, #2f6549);
        display: grid;
        place-items: center;
        overflow: hidden;
      }
      .hub-av-icon {
        font-size: calc(var(--hub-av-size, 34px) * 0.5);
        line-height: 1;
      }
      .hub-av-img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        background: transparent;
        padding: 1px;
      }
      .hub-av-crown {
        position: absolute;
        top: calc(var(--hub-av-size, 34px) * -0.28);
        left: 50%;
        transform: translateX(-50%);
        font-size: calc(var(--hub-av-size, 34px) * 0.34);
        font-style: normal;
        line-height: 1;
        z-index: 3;
        filter: drop-shadow(0 1px 2px rgba(0,0,0,0.45));
        pointer-events: none;
      }

      /* 12 Collectible Avatar Frames */
      .hub-frame-fr_none { background: rgba(148, 163, 154, 0.45); padding: 2px; }
      .hub-frame-fr_leaf {
        background: linear-gradient(135deg, #34d399, #15803d, #86efac);
        box-shadow: 0 0 0 1.5px rgba(52, 211, 153, 0.45), 0 0 8px rgba(34, 197, 94, 0.35);
      }
      .hub-frame-fr_bronze {
        background: linear-gradient(135deg, #f3c18c, #9a5b25, #e2a463, #783f15);
        box-shadow: 0 0 0 1px rgba(180, 108, 45, 0.6), 0 2px 6px rgba(120, 63, 21, 0.35);
      }
      .hub-frame-fr_sakura {
        background: linear-gradient(135deg, #fbcfe8, #f472b6, #fda4af, #fce7f3);
        box-shadow: 0 0 0 1.5px rgba(244, 114, 182, 0.55), 0 0 10px rgba(244, 114, 182, 0.4);
      }
      .hub-frame-fr_ice {
        background: linear-gradient(135deg, #e0f2fe, #38bdf8, #818cf8, #bae6fd);
        box-shadow: 0 0 0 1.5px rgba(125, 211, 252, 0.7), 0 0 11px rgba(56, 189, 248, 0.55);
      }
      .hub-frame-fr_flame {
        background: linear-gradient(135deg, #fde047, #f97316, #dc2626, #fb923c);
        animation: hubFlamePulse 2.4s ease-in-out infinite;
      }
      .hub-frame-fr_thunder {
        background: linear-gradient(135deg, #fef08a, #facc15, #f59e0b, #fef9c3);
        box-shadow: 0 0 0 1.5px rgba(250, 204, 21, 0.8), 0 0 12px rgba(245, 158, 11, 0.65);
      }
      .hub-frame-fr_gold {
        background: linear-gradient(135deg, #fef08a, #eab308, #ca8a04, #fef9c3, #d97706);
        box-shadow: 0 0 0 1.5px #fde047, 0 0 12px rgba(234, 179, 8, 0.6);
      }
      .hub-frame-fr_emerald {
        background: linear-gradient(135deg, #a7f3d0, #10b981, #047857, #34d399, #6ee7b7);
        box-shadow: 0 0 0 1.5px rgba(52, 211, 153, 0.75), 0 0 13px rgba(16, 185, 129, 0.6);
      }
      .hub-frame-fr_nebula {
        background: linear-gradient(135deg, #c084fc, #6366f1, #22d3ee, #ec4899);
        box-shadow: 0 0 0 1.5px rgba(192, 132, 252, 0.7), 0 0 13px rgba(99, 102, 241, 0.65);
      }
      .hub-frame-fr_prism {
        overflow: visible;
        padding: 3px;
        background: transparent;
      }
      .hub-frame-fr_prism::before {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: 50%;
        background: conic-gradient(#f43f5e, #f59e0b, #22c55e, #06b6d4, #6366f1, #ec4899, #f43f5e);
        animation: hubPrismSpin 4s linear infinite;
        box-shadow: 0 0 12px rgba(236, 72, 153, 0.45);
      }
      .hub-frame-fr_master {
        padding: 3px;
        background: linear-gradient(135deg, #fef08a, #ca8a04, #1c1917, #facc15, #fef08a);
        animation: hubMasterGlow 2.4s ease-in-out infinite;
      }

      /* Member Modal Overlay */
      .hub-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 2147483500;
        background: rgba(12, 24, 18, 0.62);
        backdrop-filter: blur(4px);
        display: grid;
        place-items: center;
        padding: 14px;
        font-family: "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
      }
      .hub-modal-backdrop[hidden] { display: none; }
      .hub-modal-card {
        width: min(560px, 100%);
        max-height: 88vh;
        overflow: auto;
        background: #fafbf7;
        color: #1d2822;
        border-radius: 18px;
        border: 1px solid #d4dfd5;
        box-shadow: 0 22px 60px rgba(8, 22, 15, 0.38);
        padding: 18px;
        box-sizing: border-box;
      }
      .hub-modal-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 12px;
      }
      .hub-modal-head h2 { margin: 0; font-size: 19px; font-weight: 800; color: #163024; }
      .hub-close-btn {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 1px solid #d2ddd4;
        background: #eff4ec;
        color: #294034;
        font-size: 18px;
        cursor: pointer;
        display: grid;
        place-items: center;
      }
      .hub-tabs {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 5px;
        margin-bottom: 14px;
        padding: 4px;
        border-radius: 12px;
        background: #ebf0e8;
      }
      .hub-tab {
        border: 0;
        border-radius: 9px;
        padding: 7px 8px;
        background: transparent;
        color: #536459;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
      }
      .hub-tab.active { background: #1f4432; color: #f6faf4; }
      .hub-banner-notice {
        margin: 0 0 10px;
        padding: 8px 11px;
        border-radius: 10px;
        font-size: 12.5px;
        font-weight: 600;
        background: #e6f5e3;
        border: 1px solid #95ca9a;
        color: #195335;
      }
      .hub-banner-error {
        margin: 0 0 10px;
        padding: 8px 11px;
        border-radius: 10px;
        font-size: 12.5px;
        font-weight: 600;
        background: #fdecec;
        border: 1px solid #f2b4b4;
        color: #9e2626;
      }
      .hub-profile-card {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 14px;
        border-radius: 14px;
        background: linear-gradient(135deg, #1b382a 0%, #274f3b 100%);
        color: #f4f8f2;
        margin-bottom: 12px;
      }
      .hub-profile-meta { flex: 1; min-width: 0; }
      .hub-profile-name { font-size: 17px; font-weight: 800; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
      .hub-title-tag {
        display: inline-block;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
        background: rgba(255, 255, 255, 0.16);
        color: #d7f5dc;
      }
      .hub-profile-sub { font-size: 12px; color: #bed6c7; margin-top: 3px; }
      .hub-pts-box {
        text-align: right;
        padding: 6px 11px;
        border-radius: 11px;
        background: rgba(0, 0, 0, 0.22);
      }
      .hub-pts-box b { display: block; font-size: 20px; color: #fde047; font-variant-numeric: tabular-nums; }
      .hub-pts-box small { font-size: 10.5px; color: #cde1d3; }
      .hub-action-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 12px;
      }
      .hub-btn {
        border: 1px solid #c6d5c8;
        border-radius: 9px;
        padding: 8px 13px;
        background: #f1f6ee;
        color: #1f392c;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
      }
      .hub-btn.primary { background: #21573c; border-color: #21573c; color: #ffffff; }
      .hub-btn.primary:hover:not(:disabled) { background: #1a4730; }
      .hub-btn:disabled { opacity: .55; cursor: not-allowed; }
      .hub-form { display: grid; gap: 10px; }
      .hub-form label { display: grid; gap: 4px; font-size: 12.5px; font-weight: 700; color: #2b3c32; }
      .hub-form input {
        width: 100%;
        padding: 9px 11px;
        border: 1px solid #bfd0c2;
        border-radius: 9px;
        font-size: 14px;
        background: #fff;
        color: #1d2822;
        box-sizing: border-box;
      }
      .hub-auth-switch {
        display: flex;
        gap: 8px;
        margin-bottom: 10px;
      }
      .hub-auth-switch button {
        flex: 1;
        padding: 8px;
        border-radius: 9px;
        border: 1px solid #cbd9cd;
        background: #f2f6ef;
        font-weight: 700;
        font-size: 13px;
        cursor: pointer;
      }
      .hub-auth-switch button.active {
        background: #e3f3e6;
        border-color: #286a48;
        color: #194d32;
      }
      .hub-guest-hint {
        padding: 10px 12px;
        border-radius: 10px;
        background: #f3f7ee;
        border: 1px solid #d5e2d2;
        font-size: 12.5px;
        color: #3a5244;
        line-height: 1.5;
        margin-bottom: 12px;
      }
      .hub-shop-filters {
        display: flex;
        gap: 6px;
        margin-bottom: 10px;
      }
      .hub-chip {
        padding: 5px 11px;
        border-radius: 999px;
        border: 1px solid #cbd8cd;
        background: #f3f6f0;
        color: #46584d;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .hub-chip.active { background: #1f4c36; border-color: #1f4c36; color: #fff; }
      .hub-shop-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }
      .hub-item-card {
        display: flex;
        flex-direction: column;
        gap: 7px;
        padding: 10px;
        border-radius: 12px;
        border: 1.5px solid #dbe4da;
        background: #ffffff;
      }
      .hub-item-card.equipped { border-color: #24724a; background: #edf8ea; }
      .hub-item-card.rarity-rare { border-color: #d4a73c; }
      .hub-item-card.rarity-legendary { border-color: #c084fc; background: linear-gradient(180deg, #fffdf8 0%, #f9f3ff 100%); }
      .hub-item-top { display: flex; align-items: center; gap: 10px; }
      .hub-item-info { flex: 1; min-width: 0; }
      .hub-item-info strong { display: block; font-size: 13px; color: #1b2821; }
      .hub-rarity {
        display: inline-block;
        font-size: 10px;
        padding: 1px 6px;
        border-radius: 999px;
        font-weight: 700;
        background: #edf2ea;
        color: #4f6356;
        margin-top: 2px;
      }
      .hub-rarity.rare { background: #fef3c7; color: #92400e; }
      .hub-rarity.legendary { background: #f3e8ff; color: #6b21a8; }
      .hub-item-desc { margin: 0; font-size: 11px; color: #5c6d62; line-height: 1.4; flex: 1; }
      .hub-item-foot { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
      .hub-price { font-size: 12.5px; font-weight: 800; color: #b45309; font-variant-numeric: tabular-nums; }
      .hub-logs { margin-top: 10px; border-top: 1px solid #e1e9e0; padding-top: 10px; }
      .hub-logs h3 { margin: 0 0 6px; font-size: 13px; color: #31473b; }
      .hub-logs ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 4px; max-height: 150px; overflow: auto; }
      .hub-logs li {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        font-size: 12px;
        padding: 5px 8px;
        border-radius: 7px;
        background: #f2f6ef;
      }
      .hub-logs .pos { color: #15803d; font-weight: 800; }
      .hub-logs .neg { color: #b45309; font-weight: 800; }
      .hub-logs .log-meta { display: block; font-size: 10.5px; color: #718176; margin-top: 1px; }
      .hub-profile-bio {
        font-size: 12px;
        color: #c7e0d0;
        margin-top: 4px;
        line-height: 1.4;
      }
      .hub-stats-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 7px;
        margin-bottom: 12px;
      }
      .hub-stat-tile {
        background: #ffffff;
        border: 1px solid #d9e3da;
        border-radius: 10px;
        padding: 8px 6px;
        text-align: center;
      }
      .hub-stat-tile b { display: block; font-size: 15px; font-weight: 800; color: #1c4a34; font-variant-numeric: tabular-nums; }
      .hub-stat-tile small { display: block; font-size: 10.5px; color: #64746a; margin-top: 2px; }
      .hub-cap-box {
        background: #ffffff;
        border: 1px solid #d9e3da;
        border-radius: 10px;
        padding: 9px 11px;
        margin-bottom: 12px;
      }
      .hub-cap-head { display: flex; justify-content: space-between; font-size: 11.5px; color: #47584d; margin-bottom: 6px; }
      .hub-cap-bar { height: 7px; border-radius: 999px; background: #e6eee7; overflow: hidden; }
      .hub-cap-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #2f7d57, #52b788); transition: width .25s ease; }
      .hub-settings-section {
        background: #ffffff;
        border: 1px solid #d9e3da;
        border-radius: 12px;
        padding: 12px;
        margin-bottom: 10px;
      }
      .hub-settings-section h3 { margin: 0 0 9px; font-size: 13.5px; font-weight: 800; color: #1b382a; }
      .hub-pref-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 6px 0;
      }
      .hub-pref-row + .hub-pref-row { border-top: 1px solid #ecf1ec; }
      .hub-pref-label { font-size: 12.5px; font-weight: 700; color: #2b3a31; }
      .hub-pref-seg {
        display: inline-flex;
        gap: 3px;
        padding: 3px;
        border-radius: 999px;
        background: #ebf0e8;
        border: 1px solid #d6e0d7;
      }
      .hub-pref-seg button {
        border: 0;
        border-radius: 999px;
        padding: 4px 10px;
        background: transparent;
        color: #536459;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .hub-pref-seg button.active { background: #1e4231; color: #f4faf5; }
      .hub-nick-row { display: flex; gap: 6px; margin-bottom: 10px; }
      .hub-nick-row input {
        flex: 1;
        padding: 7px 9px;
        border: 1px solid #c5d4c7;
        border-radius: 8px;
        font-size: 13px;
      }
      .hub-danger-btn {
        border: 1px solid #e7b9b9;
        background: #fff3f3;
        color: #a62b2b;
        border-radius: 9px;
        padding: 7px 14px;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .hub-danger-btn:hover { background: #fde4e4; }
      .hub-priv-tag {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 1px 7px;
        border-radius: 999px;
        background: linear-gradient(135deg, #fde047, #f59e0b);
        color: #291a03;
        font-size: 10.5px;
        font-weight: 800;
      }
      .hub-avatar-gallery {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 7px;
      }
      .hub-av-tile {
        display: grid;
        justify-items: center;
        gap: 4px;
        padding: 8px 4px;
        border-radius: 11px;
        border: 1.5px solid #d9e3da;
        background: #ffffff;
        color: #1f2b24;
        cursor: pointer;
        transition: border-color .15s, transform .12s, background .15s;
      }
      .hub-av-tile:hover:not(:disabled) { border-color: #367d57; background: #f2f9f1; transform: translateY(-1px); }
      .hub-av-tile.equipped { border-color: #1f7a4c; background: #e6f5e3; box-shadow: 0 0 0 1px #7bc893; }
      .hub-av-tile strong { font-size: 11.5px; font-weight: 700; line-height: 1.2; text-align: center; }
      .hub-av-tile small { font-size: 10px; color: #15803d; font-weight: 700; }
      :root[data-theme="dark"] .hub-av-tile { background: #242d27; border-color: #35443a; color: #e8f1e9; }
      :root[data-theme="dark"] .hub-av-tile:hover:not(:disabled) { border-color: #5ea37c; background: #2c3830; }
      :root[data-theme="dark"] .hub-av-tile.equipped { border-color: #4ade80; background: #1e3528; }
      :root[data-theme="dark"] .hub-av-tile small { color: #86efac; }
      @media (max-width: 480px) {
        .hub-avatar-gallery { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      }

      /* Dark theme support for Personal Center modal */
      :root[data-theme="dark"] .hub-modal-card { background: #1d241f; color: #ecf3ec; border-color: #35443a; }
      :root[data-theme="dark"] .hub-modal-head h2 { color: #edf7ee; }
      :root[data-theme="dark"] .hub-close-btn { background: #29332c; border-color: #3c4d41; color: #d8e6da; }
      :root[data-theme="dark"] .hub-tabs,
      :root[data-theme="dark"] .hub-auth-switch,
      :root[data-theme="dark"] .hub-pref-seg { background: #252e28; border-color: #35443a; }
      :root[data-theme="dark"] .hub-tab,
      :root[data-theme="dark"] .hub-auth-switch button,
      :root[data-theme="dark"] .hub-pref-seg button { color: #a9bbb0; }
      :root[data-theme="dark"] .hub-tab.active,
      :root[data-theme="dark"] .hub-pref-seg button.active { background: #2f6549; color: #f5fbf6; }
      :root[data-theme="dark"] .hub-auth-switch button.active { background: #334237; color: #edf7ee; }
      :root[data-theme="dark"] .hub-stat-tile,
      :root[data-theme="dark"] .hub-cap-box,
      :root[data-theme="dark"] .hub-settings-section,
      :root[data-theme="dark"] .hub-item-card,
      :root[data-theme="dark"] .hub-logs { background: #242d27; border-color: #35443a; color: #e8f1e9; }
      :root[data-theme="dark"] .hub-stat-tile b,
      :root[data-theme="dark"] .hub-settings-section h3,
      :root[data-theme="dark"] .hub-pref-label,
      :root[data-theme="dark"] .hub-item-info strong { color: #ecf6ee; }
      :root[data-theme="dark"] .hub-stat-tile small,
      :root[data-theme="dark"] .hub-cap-head,
      :root[data-theme="dark"] .hub-item-desc,
      :root[data-theme="dark"] .hub-logs .log-meta { color: #9eb0a3; }
      :root[data-theme="dark"] .hub-cap-bar { background: #313e35; }
      :root[data-theme="dark"] .hub-form label { color: #cfe0d3; }
      :root[data-theme="dark"] .hub-form input,
      :root[data-theme="dark"] .hub-nick-row input { background: #19201b; border-color: #3b4b40; color: #edf5ee; }
      :root[data-theme="dark"] .hub-btn { background: #2a362e; border-color: #3e5245; color: #e2efe4; }
      :root[data-theme="dark"] .hub-btn.primary { background: #2f6c4d; border-color: #3f8a64; color: #fff; }
      :root[data-theme="dark"] .hub-chip { background: #26312a; border-color: #3b4d41; color: #b7c8bc; }
      :root[data-theme="dark"] .hub-chip.active { background: #2f6549; color: #fff; border-color: #468a66; }
      :root[data-theme="dark"] .hub-guest-hint { background: #243028; border-color: #384c3f; color: #d5e4d8; }
      :root[data-theme="dark"] .hub-pref-row + .hub-pref-row,
      :root[data-theme="dark"] .hub-logs li + li { border-color: #313e35; }
      :root[data-theme="dark"] .hub-danger-btn { background: #3a2325; border-color: #6b383b; color: #f7b3b3; }

      @media (max-width: 480px) {
        .hub-shop-grid { grid-template-columns: 1fr; }
        .hub-stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .hub-tabs { gap: 4px; }
        .hub-tab { font-size: 12px; padding: 7px 4px; }
        .hub-profile-card { flex-wrap: wrap; }
      }
    `;
    document.head.appendChild(style);
  }

  function ensureModal() {
    injectStyles();
    if (!modalEl) {
      modalEl = document.createElement('div');
      modalEl.className = 'hub-modal-backdrop';
      modalEl.hidden = true;
      modalEl.addEventListener('click', e => {
        if (e.target === modalEl) closeModal();
        const btn = e.target.closest('[data-hub-act]');
        if (!btn || btn.disabled) return;
        void handleModalAction(btn);
      });
      modalEl.addEventListener('submit', e => {
        if (e.target.matches('#hub-auth-form')) {
          e.preventDefault();
          void handleAuthSubmit(e.target);
        } else if (e.target.matches('#hub-profile-form')) {
          e.preventDefault();
          void handleProfileSubmit(e.target);
        } else if (e.target.matches('#hub-password-form')) {
          e.preventDefault();
          void handlePasswordSubmit(e.target);
        }
      });
      document.body.appendChild(modalEl);
    }
    return modalEl;
  }

  function openModal(tab = 'profile') {
    modalState.tab = tab;
    modalState.error = '';
    modalState.notice = '';
    ensureModal().hidden = false;
    renderModal();
    void refresh();
  }

  function closeModal() {
    if (modalEl) modalEl.hidden = true;
  }

  async function handleAuthSubmit(form) {
    const fd = new FormData(form);
    const username = String(fd.get('username') || '').trim();
    const password = String(fd.get('password') || '');
    const nickname = String(fd.get('nickname') || '').trim();
    modalState.busy = true;
    modalState.error = '';
    modalState.notice = '';
    renderModal();
    try {
      if (modalState.authMode === 'register') {
        const res = await register({ username, password, nickname: nickname || username });
        const extra = res.importedGuestPoints ? `，并合并了 ${res.importedGuestPoints} 游客积分` : '';
        modalState.notice = `🎉 注册成功！赠送 +${res.welcomeBonus} 新人积分${extra}。`;
      } else {
        await login({ username, password });
        modalState.notice = '✓ 欢迎回到桌游小馆！';
      }
    } catch (err) {
      modalState.error = err.message || '操作失败，请重试。';
    } finally {
      modalState.busy = false;
      renderModal();
    }
  }

  async function handleProfileSubmit(form) {
    const fd = new FormData(form);
    const nickname = String(fd.get('nickname') || '').trim();
    const bio = String(fd.get('bio') || '').trim();
    if (!nickname) {
      modalState.error = '展示昵称不能为空。';
      renderModal();
      return;
    }
    modalState.busy = true;
    modalState.error = '';
    modalState.notice = '';
    renderModal();
    try {
      await equip({ nickname, bio });
      modalState.notice = '✓ 个人资料已保存！';
    } catch (err) {
      modalState.error = err.message;
    } finally {
      modalState.busy = false;
      renderModal();
    }
  }

  async function handlePasswordSubmit(form) {
    const fd = new FormData(form);
    const oldPassword = String(fd.get('oldPassword') || '');
    const newPassword = String(fd.get('newPassword') || '');
    const confirmPassword = String(fd.get('confirmPassword') || '');
    if (newPassword !== confirmPassword) {
      modalState.error = '两次输入的新密码不一致。';
      renderModal();
      return;
    }
    modalState.busy = true;
    modalState.error = '';
    modalState.notice = '';
    renderModal();
    try {
      await changePassword({ oldPassword, newPassword });
      form.reset();
      modalState.notice = '✓ 密码已修改成功，其他设备的旧登录已自动失效。';
    } catch (err) {
      modalState.error = err.message;
    } finally {
      modalState.busy = false;
      renderModal();
    }
  }

  function currentThemePref() {
    if (prefHooks?.getTheme) return prefHooks.getTheme();
    try {
      const saved = localStorage.getItem('play-hub-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {}
    return 'auto';
  }

  function applyThemePref(val) {
    if (prefHooks?.setTheme) {
      prefHooks.setTheme(val);
    } else {
      const root = document.documentElement;
      if (val === 'light' || val === 'dark') {
        root.dataset.theme = val;
        try { localStorage.setItem('play-hub-theme', val); } catch {}
      } else {
        delete root.dataset.theme;
        try { localStorage.removeItem('play-hub-theme'); } catch {}
      }
    }
    renderModal();
  }

  function currentLangPref() {
    if (prefHooks?.getLang) return prefHooks.getLang();
    try {
      const saved = localStorage.getItem('play-hub-lang');
      if (saved === 'en' || saved === 'zh') return saved;
    } catch {}
    return 'zh';
  }

  function applyLangPref(val) {
    if (prefHooks?.setLang) prefHooks.setLang(val);
    else { try { localStorage.setItem('play-hub-lang', val); } catch {} }
    renderModal();
  }

  const GAME_LABELS = {
    hub: '小馆签到/活动',
    shop: '积分商城',
    'splendor-pokemon': '璀璨宝石 · 宝可梦',
    splendor: '璀璨宝石 · 原版',
    'castle-combo': '城堡嘉年华',
    forgetax: '铸剑纳贡 · ForgeTax 2D',
    'brass-birmingham': '工业革命：伯明翰',
    'brass-lancashire': '工业革命：兰开夏',
    'brass-pittsburgh': '工业时代：匹兹堡',
    avalon: '阿瓦隆',
    werewolf: '狼人杀',
    undercover: '谁是卧底',
    gomoku: '五子棋',
    'liars-bar': '骗子酒馆',
    'astral-deck': '星渊牌局',
    'magical-athlete': '胡闹运动会',
    'chaos-sports': '派对大乱斗',
  };

  function formatLogTime(ts) {
    if (!ts) return '';
    try {
      const d = new Date(ts);
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const hh = String(d.getHours()).padStart(2, '0');
      const mi = String(d.getMinutes()).padStart(2, '0');
      return `${mm}-${dd} ${hh}:${mi}`;
    } catch { return ''; }
  }

  async function handleModalAction(btn) {
    const act = btn.dataset.hubAct;
    const id = btn.dataset.id;
    modalState.error = '';
    modalState.notice = '';
    if (act === 'close') { closeModal(); return; }
    if (act === 'tab') {
      modalState.tab = id;
      if (btn.dataset.shopType) modalState.shopType = btn.dataset.shopType;
      renderModal();
      return;
    }
    if (act === 'auth-mode') { modalState.authMode = id; renderModal(); return; }
    if (act === 'shop-type') { modalState.shopType = id; renderModal(); return; }
    if (act === 'set-theme') { applyThemePref(id); return; }
    if (act === 'set-lang') { applyLangPref(id); return; }
    if (act === 'logout') {
      await logout();
      modalState.tab = 'profile';
      modalState.notice = '已安全退出登录，切换回游客模式。';
      renderModal();
      return;
    }
    if (act === 'checkin') {
      modalState.busy = true;
      renderModal();
      try {
        const res = await checkin();
        modalState.notice = `✓ ${res.reason}，获得 +${res.delta} 积分！`;
      } catch (err) {
        modalState.error = err.message;
      } finally {
        modalState.busy = false;
        renderModal();
      }
      return;
    }
    if (act === 'buy') {
      if (!token || !user) {
        modalState.tab = 'profile';
        modalState.authMode = 'register';
        modalState.error = '请先注册或登录会员，再使用积分兑换装扮！';
        renderModal();
        return;
      }
      modalState.busy = true;
      renderModal();
      try {
        const res = await buy(id);
        modalState.notice = `🎉 兑换成功并已佩戴「${res.item.name}」！`;
      } catch (err) {
        modalState.error = err.message;
      } finally {
        modalState.busy = false;
        renderModal();
      }
      return;
    }
    if (act === 'equip') {
      const item = catalogMap[id];
      if (!item) return;
      modalState.busy = true;
      renderModal();
      try {
        const patch = item.type === 'avatar' ? { avatarId: id } : item.type === 'frame' ? { frameId: id } : { titleId: id };
        await equip(patch);
        modalState.notice = `✓ 已佩戴「${item.name}」！`;
      } catch (err) {
        modalState.error = err.message;
      } finally {
        modalState.busy = false;
        renderModal();
      }
    }
  }

  function renderItemPreview(item, snap) {
    if (item.type === 'frame') {
      return renderAvatarHtml({ size: 42, avatarId: snap.isMember ? snap.user.avatarId : 'pk_25', frameId: item.id });
    }
    if (item.type === 'avatar') {
      return renderAvatarHtml({ size: 42, avatarId: item.id, frameId: snap.isMember ? snap.user.frameId : 'fr_none' });
    }
    return `<span class="hub-title-tag" style="background:#1f4432;color:#e6f9e8;padding:4px 10px;font-size:12px;">${esc(item.name)}</span>`;
  }

  function renderShopBody(snap, ownedOnly) {
    const types = [['frame', '头像边框'], ['avatar', ownedOnly ? '宝可梦与头像' : '限定头像'], ['title', '专属称号']];
    const freeIds = catalog.filter(i => i.price === 0).map(i => i.id);
    const ownedSet = new Set(snap.isMember ? snap.user.owned : freeIds);
    const list = catalog.filter(item => {
      if (item.type !== modalState.shopType) return false;
      if (ownedOnly) return ownedSet.has(item.id);
      // In shop: for avatar tab show paid badges (free 24 Pokemon avatars live neatly in Wardrobe)
      if (modalState.shopType === 'avatar') return item.price > 0;
      return true;
    });

    const filterRow = `<div class="hub-shop-filters">${types.map(([k, lbl]) =>
      `<button type="button" class="hub-chip${modalState.shopType === k ? ' active' : ''}" data-hub-act="shop-type" data-id="${k}">${lbl}</button>`
    ).join('')}<span style="margin-left:auto;font-size:12px;font-weight:800;color:#b45309;align-self:center;">🪙 ${snap.points} 积分</span></div>`;

    const extraTip = (!ownedOnly && modalState.shopType === 'avatar')
      ? `<div class="hub-guest-hint" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <span>⚡ 已免费开放 <strong>24 只关都宝可梦高清头像</strong>，登录后可在「我的装扮」直接切换！</span>
          <button type="button" class="hub-btn primary" data-hub-act="tab" data-id="wardrobe">去选宝可梦头像 →</button>
        </div>`
      : '';

    // Compact 4-column Pokemon & Avatar picker gallery inside Wardrobe
    if (ownedOnly && modalState.shopType === 'avatar') {
      const tiles = list.map(item => {
        const equipped = snap.isMember && snap.user.avatarId === item.id;
        return `<button type="button" class="hub-av-tile${equipped ? ' equipped' : ''}" data-hub-act="${snap.isMember ? 'equip' : 'tab'}" data-id="${snap.isMember ? item.id : 'profile'}"${modalState.busy ? ' disabled' : ''}>
          ${renderAvatarHtml({ size: 46, avatarId: item.id, frameId: snap.isMember ? snap.user.frameId : 'fr_none' })}
          <strong>${esc(item.name)}</strong>
          ${equipped ? '<small>✓ 使用中</small>' : (item.dexId ? '<small style="color:#6d7d73;">宝可梦</small>' : '')}
        </button>`;
      }).join('');
      const guestNote = !snap.isMember
        ? '<p class="hub-guest-hint">当前为游客预览。免费注册/登录会员后，即可一键佩戴全部 24 只关都宝可梦头像！</p>'
        : '';
      return filterRow + guestNote + `<div class="hub-avatar-gallery">${tiles}</div>`;
    }

    const cards = list.map(item => {
      const owned = ownedSet.has(item.id);
      const equipped = snap.isMember && (
        snap.user.avatarId === item.id || snap.user.frameId === item.id || snap.user.titleId === item.id
      );
      let actionHtml = '';
      if (!snap.isMember) {
        actionHtml = owned
          ? '<span style="font-size:11.5px;color:#5c6d62;">默认自带</span>'
          : `<button type="button" class="hub-btn" data-hub-act="buy" data-id="${item.id}">登录后兑换</button>`;
      } else if (equipped) {
        actionHtml = '<span style="font-size:12px;font-weight:800;color:#15803d;">✓ 佩戴中</span>';
      } else if (owned) {
        actionHtml = `<button type="button" class="hub-btn" data-hub-act="equip" data-id="${item.id}"${modalState.busy ? ' disabled' : ''}>佩戴</button>`;
      } else {
        const canAfford = snap.user.points >= item.price;
        actionHtml = `<button type="button" class="hub-btn primary" data-hub-act="buy" data-id="${item.id}"${modalState.busy || !canAfford ? ' disabled' : ''}>${canAfford ? '兑换' : '积分不足'}</button>`;
      }

      return `<div class="hub-item-card rarity-${item.rarity}${equipped ? ' equipped' : ''}">
        <div class="hub-item-top">
          ${renderItemPreview(item, snap)}
          <div class="hub-item-info">
            <strong>${esc(item.name)}</strong>
            <span class="hub-rarity ${item.rarity}">${RARITY_LABELS[item.rarity] || item.rarity}</span>
          </div>
        </div>
        <p class="hub-item-desc">${esc(item.desc)}</p>
        <div class="hub-item-foot">
          <span class="hub-price">${snap.user?.isPrivileged && item.price > 0 ? '👑 特权免费' : item.price > 0 ? '🪙 ' + item.price : '免费'}</span>
          ${actionHtml}
        </div>
      </div>`;
    }).join('');

    return filterRow + extraTip + `<div class="hub-shop-grid">${cards}</div>`;
  }

  function renderProfileBody(snap) {
    if (!snap.isMember) {
      const isReg = modalState.authMode === 'register';
      return `<div class="hub-guest-hint">
          当前为<strong>游客模式</strong>，可直接畅玩所有桌游。注册桌游小馆会员即送 <strong>+30 积分</strong>，全站游戏赢取的积分均可跨设备永久保存并兑换酷炫头像边框！
          ${snap.guestPoints > 0 ? `<br>🪙 检测到你当前有 <strong>${snap.guestPoints}</strong> 游客暂存积分，现在注册将自动合并进账号！` : ''}
        </div>
        <div class="hub-auth-switch">
          <button type="button" class="${!isReg ? 'active' : ''}" data-hub-act="auth-mode" data-id="login">会员登录</button>
          <button type="button" class="${isReg ? 'active' : ''}" data-hub-act="auth-mode" data-id="register">免费注册会员</button>
        </div>
        <form id="hub-auth-form" class="hub-form">
          <label>用户名（2–20 位中文/字母/数字）
            <input name="username" required minlength="2" maxlength="20" autocomplete="username" placeholder="例如：关都小智">
          </label>
          ${isReg ? '<label>展示昵称（可选，默认同用户名）<input name="nickname" maxlength="16" placeholder="对局与名片显示的名字"></label>' : ''}
          <label>密码（4–64 位）
            <input name="password" type="password" required minlength="4" maxlength="64" autocomplete="${isReg ? 'new-password' : 'current-password'}" placeholder="请设置或输入密码">
          </label>
          <button type="submit" class="hub-btn primary"${modalState.busy ? ' disabled' : ''}>${modalState.busy ? '处理中...' : isReg ? '注册并领取新人积分' : '立即登录'}</button>
        </form>`;
    }

    const u = snap.user;
    const st = snap.stats || {
      todayEarned: 0,
      dailyCap: 300,
      totalMatchesRewarded: 0,
      ownedCount: u.owned.length,
      totalShopCount: catalog.length,
      joinedDays: Math.max(1, Math.floor((Date.now() - (u.createdAt || Date.now())) / 86400000) + 1),
    };
    const capPct = Math.min(100, Math.round((st.todayEarned / Math.max(1, st.dailyCap)) * 100));
    const logsHtml = snap.logs.length
      ? `<div class="hub-logs"><h3>最近积分流水</h3><ul>${snap.logs.slice(0, 15).map(l =>
          `<li><span>${esc(l.reason)}<span class="log-meta">${esc(GAME_LABELS[l.game] || l.game)} · ${formatLogTime(l.createdAt)}</span></span><span class="${l.delta >= 0 ? 'pos' : 'neg'}">${l.delta >= 0 ? '+' : ''}${l.delta}</span></li>`
        ).join('')}</ul></div>`
      : '<div class="hub-logs"><h3>最近积分流水</h3><p style="margin:6px 0 0;font-size:12px;color:#718176;">暂无积分记录，快去赢一局桌游或签到吧！</p></div>';

    return `<div class="hub-profile-card">
        ${renderAvatarHtml({ size: 58 })}
        <div class="hub-profile-meta">
          <div class="hub-profile-name">${esc(u.nickname)} <span class="hub-title-tag">${esc(snap.title.name)}</span>${u.isOwner ? ' <span class="hub-priv-tag">👑 馆主</span>' : u.isPrivileged ? ' <span class="hub-priv-tag">⭐ 特权账号</span>' : ''}</div>
          <div class="hub-profile-sub">@${esc(u.username)} · 入馆第 ${st.joinedDays} 天${u.isPrivileged ? ' · 全商城装扮已解锁' : ''}</div>
          ${u.bio ? `<div class="hub-profile-bio">${esc(u.bio)}</div>` : ''}
        </div>
        <div class="hub-pts-box"><b>🪙 ${u.points}</b><small>可用积分</small></div>
      </div>
      <div class="hub-stats-grid">
        <div class="hub-stat-tile"><b>${u.lifetimePoints}</b><small>累计积分</small></div>
        <div class="hub-stat-tile"><b>${st.ownedCount}/${st.totalShopCount}</b><small>装扮收藏</small></div>
        <div class="hub-stat-tile"><b>${u.checkinStreak} 天</b><small>连续签到</small></div>
        <div class="hub-stat-tile"><b>${st.totalMatchesRewarded}</b><small>获赏对局</small></div>
      </div>
      <div class="hub-cap-box">
        <div class="hub-cap-head"><span>今日对局积分进度</span><strong>${st.todayEarned} / ${st.dailyCap}</strong></div>
        <div class="hub-cap-bar"><div class="hub-cap-fill" style="width:${capPct}%"></div></div>
      </div>
      <div class="hub-action-row">
        <button type="button" class="hub-btn primary" data-hub-act="checkin"${modalState.busy || u.checkedInToday ? ' disabled' : ''}>
          ${u.checkedInToday ? `✓ 今日已签到（连签 ${u.checkinStreak} 天）` : '📅 每日签到 +10 积分'}
        </button>
        <button type="button" class="hub-btn" data-hub-act="tab" data-id="wardrobe" data-shop-type="avatar">⚡ 换宝可梦头像</button>
        <button type="button" class="hub-btn" data-hub-act="tab" data-id="shop" data-shop-type="frame">✨ 边框商城</button>
        <button type="button" class="hub-btn" data-hub-act="tab" data-id="settings">⚙️ 账号设置</button>
        ${(u.canViewAdmin || u.isPrivileged) ? `<a class="hub-btn" href="${esc(new URL('./admin.html', SDK_BASE_URL).href)}" style="text-decoration:none;border-color:#d4a017;color:#92400e;background:#fef9c3;">${u.isOwner ? '📊 馆主后台' : '📊 后台数据'}</a>` : ''}
      </div>
      ${logsHtml}`;
  }

  function renderSettingsBody(snap) {
    const theme = currentThemePref();
    const lang = currentLangPref();
    const showLang = Boolean(prefHooks?.setLang);
    const prefsBlock = `<div class="hub-settings-section">
      <h3>站点显示偏好</h3>
      <div class="hub-pref-row">
        <span class="hub-pref-label">🌗 界面主题</span>
        <div class="hub-pref-seg">
          <button type="button" class="${theme === 'light' ? 'active' : ''}" data-hub-act="set-theme" data-id="light">浅色</button>
          <button type="button" class="${theme === 'dark' ? 'active' : ''}" data-hub-act="set-theme" data-id="dark">深色</button>
          <button type="button" class="${theme === 'auto' ? 'active' : ''}" data-hub-act="set-theme" data-id="auto">自动</button>
        </div>
      </div>
      ${showLang ? `<div class="hub-pref-row">
        <span class="hub-pref-label">🌐 页面语言</span>
        <div class="hub-pref-seg">
          <button type="button" class="${lang === 'zh' ? 'active' : ''}" data-hub-act="set-lang" data-id="zh">简体中文</button>
          <button type="button" class="${lang === 'en' ? 'active' : ''}" data-hub-act="set-lang" data-id="en">English</button>
        </div>
      </div>` : ''}
    </div>`;

    if (!snap.isMember) {
      return prefsBlock + `<div class="hub-settings-section">
        <h3>会员账号</h3>
        <p style="margin:0 0 10px;font-size:12.5px;color:#5c6d62;line-height:1.55;">当前为游客模式，登录或注册桌游小馆账号后即可管理昵称、个性签名、密码并永久保存跨设备积分与头像边框。</p>
        <button type="button" class="hub-btn primary" data-hub-act="tab" data-id="profile">前往登录 / 注册</button>
      </div>`;
    }

    const u = snap.user;
    return prefsBlock + `<div class="hub-settings-section">
      <h3>编辑个人资料</h3>
      <form id="hub-profile-form" class="hub-form">
        <label>展示昵称（最多 16 字）
          <input name="nickname" required maxlength="16" value="${esc(u.nickname)}" placeholder="对局和名片上显示的名字">
        </label>
        <label>个性签名（最多 48 字，展示在个人名片）
          <input name="bio" maxlength="48" value="${esc(u.bio || '')}" placeholder="写一句你的桌游座右铭，例如：只打公平局">
        </label>
        <button type="submit" class="hub-btn primary"${modalState.busy ? ' disabled' : ''}>${modalState.busy ? '保存中...' : '保存个人资料'}</button>
      </form>
    </div>
    <div class="hub-settings-section">
      <h3>修改登录密码</h3>
      <form id="hub-password-form" class="hub-form">
        <label>当前密码
          <input name="oldPassword" type="password" required minlength="4" maxlength="64" autocomplete="current-password" placeholder="请输入当前登录密码">
        </label>
        <label>新密码（4–64 位）
          <input name="newPassword" type="password" required minlength="4" maxlength="64" autocomplete="new-password" placeholder="请输入新密码">
        </label>
        <label>确认新密码
          <input name="confirmPassword" type="password" required minlength="4" maxlength="64" autocomplete="new-password" placeholder="请再次输入新密码">
        </label>
        <button type="submit" class="hub-btn"${modalState.busy ? ' disabled' : ''}>${modalState.busy ? '更新中...' : '更新密码'}</button>
      </form>
    </div>
    <div class="hub-settings-section" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
      <span style="font-size:12.5px;">退出当前账号 <strong>@${esc(u.username)}</strong></span>
      <button type="button" class="hub-danger-btn" data-hub-act="logout"${modalState.busy ? ' disabled' : ''}>退出登录</button>
    </div>`;
  }

  function renderModal() {
    if (!modalEl) return;
    const snap = getState();
    const tabs = [
      ['profile', snap.isMember ? '个人主页' : '登录注册'],
      ['shop', '积分商城'],
      ['wardrobe', '我的装扮'],
      ['settings', '账号设置'],
    ];
    let body = '';
    if (modalState.tab === 'profile') body = renderProfileBody(snap);
    else if (modalState.tab === 'shop') body = renderShopBody(snap, false);
    else if (modalState.tab === 'wardrobe') body = renderShopBody(snap, true);
    else body = renderSettingsBody(snap);

    modalEl.innerHTML = `<div class="hub-modal-card" role="dialog" aria-modal="true" aria-label="桌游小馆个人中心">
      <div class="hub-modal-head">
        <h2>桌游小馆 · 个人中心</h2>
        <button type="button" class="hub-close-btn" data-hub-act="close" aria-label="关闭">×</button>
      </div>
      <div class="hub-tabs">${tabs.map(([id, lbl]) =>
        `<button type="button" class="hub-tab${modalState.tab === id ? ' active' : ''}" data-hub-act="tab" data-id="${id}">${lbl}</button>`
      ).join('')}</div>
      ${modalState.notice ? `<p class="hub-banner-notice">${esc(modalState.notice)}</p>` : ''}
      ${modalState.error ? `<p class="hub-banner-error">${esc(modalState.error)}</p>` : ''}
      ${body}
    </div>`;
  }

  loadLocal();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { injectStyles(); void refresh(); });
  } else {
    injectStyles();
    void refresh();
  }

  window.HubMember = {
    API_BASE,
    getState,
    refresh,
    register,
    login,
    logout,
    checkin,
    buy,
    equip,
    changePassword,
    loadCloudSave,
    saveCloudSave,
    awardPoints,
    renderAvatarHtml,
    openModal,
    closeModal,
    setPreferenceHooks(hooks) {
      prefHooks = hooks;
    },
    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
})();
