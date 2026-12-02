// 桌游小馆全站会员积分商城权威目录（前后端共享数据结构）

export const DEFAULT_AVATAR = 'pk_25';
export const DEFAULT_FRAME = 'fr_none';
export const DEFAULT_TITLE = 'ti_guest';

export const SHOP_ITEMS = [
  // -------------------- 头像边框（积分商城核心兑换） --------------------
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

  // -------------------- 关都高清宝可梦头像（全部免费自由选择） --------------------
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

  // -------------------- 经典桌游徽章头像 --------------------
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

  // -------------------- 会员称号 --------------------
  { id: 'ti_guest',      type: 'title', name: '新晋桌客',   rarity: 'free',      price: 0,   desc: '初来乍到，请多指教。' },
  { id: 'ti_regular',    type: 'title', name: '常驻茶客',   rarity: 'common',    price: 80,  desc: '桌游小馆的熟面孔。' },
  { id: 'ti_strategist', type: 'title', name: '关都策略家', rarity: 'uncommon',  price: 180, desc: '步步为营，掌控全场节奏。' },
  { id: 'ti_collector',  type: 'title', name: '宝石收藏家', rarity: 'uncommon',  price: 320, desc: '精挑细选每一张高分收藏。' },
  { id: 'ti_champion',   type: 'title', name: '冠军挑战者', rarity: 'rare',      price: 550, desc: '迎战大师 AI 依然从容破局。' },
  { id: 'ti_legend',     type: 'title', name: '传说驯兽师', rarity: 'legendary', price: 900, desc: '桌游小馆的传奇人物。' },
];

export const DEFAULT_OWNED = SHOP_ITEMS.filter(item => item.price === 0).map(item => item.id);
export const ALL_SHOP_IDS = SHOP_ITEMS.map(item => item.id);
export const SHOP_MAP = Object.fromEntries(SHOP_ITEMS.map(item => [item.id, item]));
