// 桌游小馆全站会员积分商城权威目录（前后端共享数据结构）

export const DEFAULT_AVATAR = 'av_dice';
export const DEFAULT_FRAME = 'fr_none';
export const DEFAULT_TITLE = 'ti_guest';

export const DEFAULT_OWNED = [
  'av_dice', 'av_coffee', 'av_cat',
  'fr_none',
  'ti_guest',
];

export const SHOP_ITEMS = [
  // -------------------- 头像边框 --------------------
  { id: 'fr_none',   type: 'frame', name: '简约素框', rarity: 'free',      price: 0,    desc: '清爽克制的默认圆角边框。' },
  { id: 'fr_leaf',   type: 'frame', name: '森野翠环', rarity: 'common',    price: 60,   desc: '桌游小馆经典祖母绿双层辉环。' },
  { id: 'fr_bronze', type: 'frame', name: '复古铜章', rarity: 'common',    price: 120,  desc: '工业与木质棋盘风格的暖古铜框。' },
  { id: 'fr_ice',    type: 'frame', name: '极寒冰晶', rarity: 'uncommon',  price: 220,  desc: '晶莹霜蓝冷光与冰棱折射质感。' },
  { id: 'fr_flame',  type: 'frame', name: '炽焰徽环', rarity: 'uncommon',  price: 320,  desc: '热烈熔金赤焰脉动边框。' },
  { id: 'fr_gold',   type: 'frame', name: '冠军鎏金', rarity: 'rare',      price: 480,  desc: '香槟金流光边框，彰显常胜底气。' },
  { id: 'fr_nebula', type: 'frame', name: '星渊流光', rarity: 'rare',      price: 680,  desc: '深空星云霓虹渐变，暗夜最吸睛。' },
  { id: 'fr_prism',  type: 'frame', name: '彩虹棱镜', rarity: 'legendary', price: 1000, desc: '全息幻彩缓慢流转的传说级光环。' },
  { id: 'fr_master', type: 'frame', name: '大师王冠', rarity: 'legendary', price: 1500, desc: '黑金圣殿加冕皇冠徽标与呼吸金芒。' },

  // -------------------- 会员头像 --------------------
  { id: 'av_dice',      type: 'avatar', icon: '🎲', bg: '#2f6549', name: '幸运骰子', rarity: 'free',      price: 0,   desc: '桌游小馆经典开局骰子。' },
  { id: 'av_coffee',    type: 'avatar', icon: '☕', bg: '#6b442a', name: '小馆手冲', rarity: 'free',      price: 0,   desc: '一杯热咖啡，开一盘好桌游。' },
  { id: 'av_cat',       type: 'avatar', icon: '🐱', bg: '#c07b39', name: '驻店橘猫', rarity: 'free',      price: 0,   desc: '爱趴在棋盘边观战的小馆吉祥物。' },
  { id: 'av_pikachu',   type: 'avatar', icon: '⚡', bg: '#d49b1a', name: '雷光伙伴', rarity: 'common',    price: 80,  desc: '元气满满的十万伏特闪电徽章。' },
  { id: 'av_wolf',      type: 'avatar', icon: '🐺', bg: '#3c4c6e', name: '银月孤狼', rarity: 'common',    price: 110, desc: '狼人杀与圆桌推理达人专属。' },
  { id: 'av_knight',    type: 'avatar', icon: '⚔️', bg: '#2c5577', name: '圆桌骑士', rarity: 'uncommon',  price: 160, desc: '阿瓦隆忠诚与智谋的象征。' },
  { id: 'av_fox',       type: 'avatar', icon: '🦊', bg: '#b84b2a', name: '绯红灵狐', rarity: 'uncommon',  price: 220, desc: '灵巧多变的策略玩家标志。' },
  { id: 'av_dragon',    type: 'avatar', icon: '🐉', bg: '#8a2d2d', name: '烈焰飞龙', rarity: 'rare',      price: 360, desc: '四天王级气场，震慑全场牌桌。' },
  { id: 'av_astronaut', type: 'avatar', icon: '🌌', bg: '#2d2359', name: '星渊旅人', rarity: 'rare',      price: 450, desc: '游历星河卡牌与未知宇宙的旅者。' },
  { id: 'av_crown',     type: 'avatar', icon: '👑', bg: '#262118', name: '馆长王冠', rarity: 'legendary', price: 750, desc: '桌游小馆殿堂级荣誉象征。' },

  // -------------------- 会员称号 --------------------
  { id: 'ti_guest',      type: 'title', name: '新晋桌客',   rarity: 'free',      price: 0,   desc: '初来乍到，请多指教。' },
  { id: 'ti_regular',    type: 'title', name: '常驻茶客',   rarity: 'common',    price: 80,  desc: '桌游小馆的熟面孔。' },
  { id: 'ti_strategist', type: 'title', name: '关都策略家', rarity: 'uncommon',  price: 180, desc: '步步为营，掌控全场节奏。' },
  { id: 'ti_collector',  type: 'title', name: '宝石收藏家', rarity: 'uncommon',  price: 320, desc: '精挑细选每一张高分收藏。' },
  { id: 'ti_champion',   type: 'title', name: '冠军挑战者', rarity: 'rare',      price: 550, desc: '迎战大师 AI 依然从容破局。' },
  { id: 'ti_legend',     type: 'title', name: '传说驯兽师', rarity: 'legendary', price: 900, desc: '桌游小馆的传奇人物。' },
];

export const SHOP_MAP = Object.fromEntries(SHOP_ITEMS.map(item => [item.id, item]));
