// Auto-bundled Toy Battle Core (Browser)
(function (global) {
'use strict';
// Official Toy Battle (Repos Production) Troop Definitions
// Each player has 24 tiles: 3 copies each of 1..7 and Wild (Kwak)

const TROOP_TYPES = {
  1: {
    id: 1,
    value: 1,
    isWild: false,
    code: 'skully',
    name: '骷髅兵 Skully',
    shortName: '骷髅兵',
    emoji: '💀',
    copies: 3,
    abilityTitle: '增援抽2',
    abilityDesc: '放置后立刻从牌库抽 2 枚部队到手牌架（不超过上限 8）。',
    badgeColor: '#64748b',
  },
  2: {
    id: 2,
    value: 2,
    isWild: false,
    code: 'capn',
    name: "绿兵队长 Cap'n",
    shortName: '绿兵队长',
    emoji: '🪖',
    copies: 3,
    abilityTitle: '连续行动',
    abilityDesc: '放置后立刻获得 1 次额外「放置部队」机会（可继续触发新牌技能）。',
    badgeColor: '#0ea5e9',
  },
  3: {
    id: 3,
    value: 3,
    isWild: false,
    code: 'jumbo',
    name: '玩具骑士 Jumbo',
    shortName: '玩具骑士',
    emoji: '🛡️',
    copies: 3,
    abilityTitle: '近战清除',
    abilityDesc: '放置后可选 1 枚相邻的敌方顶层部队，将其弃入对手弃牌堆。',
    badgeColor: '#8b5cf6',
  },
  4: {
    id: 4,
    value: 4,
    isWild: false,
    code: 'hook',
    name: '海盗猴 Hook',
    shortName: '海盗猴',
    emoji: '🐵',
    copies: 3,
    abilityTitle: '无视连路空降',
    abilityDesc: '可无视连路限制，空降到任意合法的普通基地（攻占敌方总部仍需连路）。',
    badgeColor: '#f97316',
  },
  5: {
    id: 5,
    value: 5,
    isWild: false,
    code: 'xb42',
    name: '发条机甲 XB-42',
    shortName: '发条机甲',
    emoji: '🤖',
    copies: 3,
    abilityTitle: '破坏手牌',
    abilityDesc: '放置后迫使对手从手牌架中随机弃掉 1 枚部队（明置进弃牌堆）。',
    badgeColor: '#ec4899',
  },
  6: {
    id: 6,
    value: 6,
    isWild: false,
    code: 'star',
    name: '独角兽 Star',
    shortName: '独角兽',
    emoji: '🦄',
    copies: 3,
    abilityTitle: '精锐补牌',
    abilityDesc: '高战力且放置后立刻从牌库抽 1 枚部队到手牌架。',
    badgeColor: '#a855f7',
  },
  7: {
    id: 7,
    value: 7,
    isWild: false,
    code: 'roxy',
    name: '霸王龙 Roxy',
    shortName: '霸王龙',
    emoji: '🦖',
    copies: 3,
    abilityTitle: '绝对力量',
    abilityDesc: '最高战力 7！无额外技能，但除维京鸭外无人可正面压制。',
    badgeColor: '#16a34a',
  },
  0: {
    id: 0,
    value: 0,
    isWild: true,
    code: 'kwak',
    name: '维京鸭 Kwak',
    shortName: '维京鸭',
    emoji: '🦆',
    copies: 3,
    abilityTitle: '万能王牌',
    abilityDesc: '可压制任意敌方部队（含 7 霸王龙）；但也会被任意敌方部队反压！',
    badgeColor: '#eab308',
  },
};

const TROOP_ORDER = [1, 2, 3, 4, 5, 6, 7, 0];

const RULES = {
  RACK_LIMIT: 8,
  REMOVE_AT_SETUP: 4,
  START_HAND_P0: 3,
  START_HAND_P1: 4,
};

function createArmyDeck(owner) {
  const deck = [];
  let seq = 1;
  for (const typeId of TROOP_ORDER) {
    const def = TROOP_TYPES[typeId];
    for (let i = 0; i < def.copies; i++) {
      deck.push({
        uid: `p${owner}_${def.code}_${seq++}`,
        owner,
        typeId,
      });
    }
  }
  return deck;
}


// 8 Official Terrains of Toy Battle (Repos Production)
// Virtual SVG board coordinate space: 920 x 580
// Player 0 = Red (left side HQ), Player 1 = Blue (right side HQ)

const TERRAINS = [
  {
    id: 'battlefield',
    name: '经典战场',
    enName: 'Battlefield',
    icon: '⚔️',
    recommended: true,
    targetMedals: 8,
    theme: {
      bg1: '#d9f0c7',
      bg2: '#a8d58c',
      road: '#e8d7b0',
      roadBorder: '#9b7e4c',
      accent: '#2f855a',
      regionFill: 'rgba(255, 248, 214, 0.55)',
    },
    specialDesc: '原版 1:1 对称拓扑（14基地+2总部，目标8徽章）！🗼 哨塔特殊基地：放置部队后可封锁对手手牌架中 1 枚部队，使其下回合无法出战！',
    bases: [
      // Col 0: Red HQ col
      { id: 'r_top', x: 108, y: 120 },
      { id: 'hq_r', x: 86, y: 290, hq: 0 },
      { id: 'r_bot', x: 108, y: 460 },
      // Col 1: Red front col
      { id: 'r_ft', x: 288, y: 120 },
      { id: 'r_fc', x: 288, y: 290, special: 'watchtower_freeze', specialLabel: '🗼封锁' },
      { id: 'r_fb', x: 288, y: 460 },
      // Col 2: Center fold col (4 nodes, no vertical edges between them)
      { id: 'm_tt', x: 460, y: 66, special: 'watchtower_freeze', specialLabel: '🗼封锁' },
      { id: 'm_mt', x: 460, y: 210 },
      { id: 'm_mb', x: 460, y: 370 },
      { id: 'm_bt', x: 460, y: 514, special: 'watchtower_freeze', specialLabel: '🗼封锁' },
      // Col 3: Blue front col (exact mirror of Col 1)
      { id: 'b_ft', x: 632, y: 120 },
      { id: 'b_fc', x: 632, y: 290, special: 'watchtower_freeze', specialLabel: '🗼封锁' },
      { id: 'b_fb', x: 632, y: 460 },
      // Col 4: Blue HQ col (exact mirror of Col 0)
      { id: 'b_top', x: 812, y: 120 },
      { id: 'hq_b', x: 834, y: 290, hq: 1 },
      { id: 'b_bot', x: 812, y: 460 },
    ],
    edges: [
      // Red half (12 edges)
      ['hq_r', 'r_top'], ['hq_r', 'r_bot'],
      ['r_top', 'r_ft'], ['r_bot', 'r_fb'],
      ['r_ft', 'r_fc'], ['r_fc', 'r_fb'],
      ['r_ft', 'm_tt'], ['r_ft', 'm_mt'],
      ['r_fc', 'm_mt'], ['r_fc', 'm_mb'],
      ['r_fb', 'm_mb'], ['r_fb', 'm_bt'],
      // Blue half (12 edges, exact mirror)
      ['m_tt', 'b_ft'], ['m_mt', 'b_ft'],
      ['m_mt', 'b_fc'], ['m_mb', 'b_fc'],
      ['m_mb', 'b_fb'], ['m_bt', 'b_fb'],
      ['b_ft', 'b_fc'], ['b_fc', 'b_fb'],
      ['b_ft', 'b_top'], ['b_fb', 'b_bot'],
      ['b_top', 'hq_b'], ['b_bot', 'hq_b'],
    ],
    regions: [
      // 9 regions = 16 medals total, 100% Red<->Blue & Top<->Bottom symmetric!
      { id: 'bf_r_hq', medals: 3, bases: ['hq_r', 'r_top', 'r_ft', 'r_fc', 'r_fb', 'r_bot'], cx: 192, cy: 290 },
      { id: 'bf_r_up', medals: 1, bases: ['r_ft', 'm_mt', 'r_fc'], cx: 348, cy: 205 },
      { id: 'bf_r_lo', medals: 1, bases: ['r_fc', 'm_mb', 'r_fb'], cx: 348, cy: 375 },
      { id: 'bf_c_top', medals: 2, bases: ['m_tt', 'b_ft', 'm_mt', 'r_ft'], cx: 460, cy: 134 },
      { id: 'bf_c_mid', medals: 2, bases: ['m_mt', 'b_fc', 'm_mb', 'r_fc'], cx: 460, cy: 290 },
      { id: 'bf_c_bot', medals: 2, bases: ['m_mb', 'b_fb', 'm_bt', 'r_fb'], cx: 460, cy: 446 },
      { id: 'bf_b_up', medals: 1, bases: ['b_ft', 'b_fc', 'm_mt'], cx: 572, cy: 205 },
      { id: 'bf_b_lo', medals: 1, bases: ['b_fc', 'b_fb', 'm_mb'], cx: 572, cy: 375 },
      { id: 'bf_b_hq', medals: 3, bases: ['hq_b', 'b_top', 'b_ft', 'b_fc', 'b_fb', 'b_bot'], cx: 728, cy: 290 },
    ],
  },

  {
    id: 'castle',
    name: '城堡战场',
    enName: 'Castle Field',
    icon: '🏰',
    recommended: true,
    targetMedals: 7,
    theme: {
      bg1: '#f4e6c8',
      bg2: '#d9c096',
      road: '#cfc7b8',
      roadBorder: '#6e6253',
      accent: '#9c4221',
      regionFill: 'rgba(255, 241, 198, 0.58)',
    },
    specialDesc: '官方规则书推荐首局地图（15基地+2总部，目标7徽章）！🏰 城堡高塔特殊基地：放置部队后可召回场上任意 1 枚其他己方顶层部队回手牌架！',
    bases: [
      // Col 0: Red HQ col
      { id: 'r_fl', x: 108, y: 120 },
      { id: 'hq_r', x: 84, y: 290, hq: 0 },
      { id: 'r_fr', x: 108, y: 460 },
      // Col 1: Red inner col
      { id: 'r_il', x: 274, y: 196 },
      { id: 'r_ir', x: 274, y: 384 },
      // Col 2: Red flank special towers
      { id: 'r_tl', x: 356, y: 74, special: 'castle_recall', specialLabel: '🏰召回' },
      { id: 'r_tr', x: 356, y: 506, special: 'castle_recall', specialLabel: '🏰召回' },
      // Col 3: Center river bridges (3 nodes, no vertical edges between them)
      { id: 'm_l', x: 460, y: 140 },
      { id: 'm_c', x: 460, y: 290 },
      { id: 'm_r', x: 460, y: 440 },
      // Col 4: Blue flank special towers (exact mirror)
      { id: 'b_tl', x: 564, y: 74, special: 'castle_recall', specialLabel: '🏰召回' },
      { id: 'b_tr', x: 564, y: 506, special: 'castle_recall', specialLabel: '🏰召回' },
      // Col 5: Blue inner col (exact mirror)
      { id: 'b_il', x: 646, y: 196 },
      { id: 'b_ir', x: 646, y: 384 },
      // Col 6: Blue HQ col (exact mirror)
      { id: 'b_fl', x: 812, y: 120 },
      { id: 'hq_b', x: 836, y: 290, hq: 1 },
      { id: 'b_fr', x: 812, y: 460 },
    ],
    edges: [
      // Red half (12 edges)
      ['hq_r', 'r_fl'], ['hq_r', 'r_fr'],
      ['r_fl', 'r_il'], ['r_fr', 'r_ir'],
      ['r_il', 'r_tl'], ['r_ir', 'r_tr'],
      ['r_tl', 'm_l'], ['r_tr', 'm_r'],
      ['r_il', 'm_l'], ['r_il', 'm_c'], ['r_ir', 'm_c'], ['r_ir', 'm_r'],
      // Blue half (12 edges, exact mirror)
      ['m_l', 'b_tl'], ['m_r', 'b_tr'],
      ['m_l', 'b_il'], ['m_c', 'b_il'], ['m_c', 'b_ir'], ['m_r', 'b_ir'],
      ['b_il', 'b_tl'], ['b_ir', 'b_tr'],
      ['b_il', 'b_fl'], ['b_ir', 'b_fr'],
      ['b_fl', 'hq_b'], ['b_fr', 'hq_b'],
    ],
    regions: [
      // 8 regions = 14 medals total, 100% Red<->Blue & Top<->Bottom symmetric!
      { id: 'cf_r_hq', medals: 3, bases: ['hq_r', 'r_fl', 'r_il', 'm_c', 'r_ir', 'r_fr'], cx: 224, cy: 290 },
      { id: 'cf_r_top', medals: 1, bases: ['r_tl', 'm_l', 'r_il'], cx: 364, cy: 138 },
      { id: 'cf_r_bot', medals: 1, bases: ['r_tr', 'r_ir', 'm_r'], cx: 364, cy: 442 },
      { id: 'cf_mid_up', medals: 2, bases: ['m_l', 'b_il', 'm_c', 'r_il'], cx: 460, cy: 210 },
      { id: 'cf_mid_lo', medals: 2, bases: ['m_c', 'b_ir', 'm_r', 'r_ir'], cx: 460, cy: 370 },
      { id: 'cf_b_top', medals: 1, bases: ['b_tl', 'b_il', 'm_l'], cx: 556, cy: 138 },
      { id: 'cf_b_bot', medals: 1, bases: ['b_tr', 'm_r', 'b_ir'], cx: 556, cy: 442 },
      { id: 'cf_b_hq', medals: 3, bases: ['hq_b', 'b_fl', 'b_il', 'm_c', 'b_ir', 'b_fr'], cx: 696, cy: 290 },
    ],
  },

  {
    id: 'clouds',
    name: '云中之城',
    enName: 'City of Clouds',
    icon: '☁️',
    targetMedals: 7,
    theme: {
      bg1: '#e0f2fe',
      bg2: '#93c5fd',
      road: '#ffffff',
      roadBorder: '#60a5fa',
      accent: '#0284c7',
      regionFill: 'rgba(255, 255, 255, 0.56)',
    },
    specialDesc: '☁️ 云端补给基地：在云朵特殊基地放置部队后，立刻从牌库额外抽 1 枚部队到手牌架！',
    bases: [
      { id: 'hq_r', x: 86, y: 290, hq: 0 },
      { id: 'cl1', x: 215, y: 145 },
      { id: 'cl2', x: 215, y: 290 },
      { id: 'cl3', x: 215, y: 435 },
      { id: 'cl4', x: 350, y: 100, special: 'cloud_draw', specialLabel: '☁️抽1' },
      { id: 'cl5', x: 350, y: 290 },
      { id: 'cl6', x: 350, y: 480, special: 'cloud_draw', specialLabel: '☁️抽1' },
      { id: 'cl7', x: 460, y: 195 },
      { id: 'cl8', x: 460, y: 385 },
      { id: 'cl9', x: 570, y: 100, special: 'cloud_draw', specialLabel: '☁️抽1' },
      { id: 'cl10', x: 570, y: 290 },
      { id: 'cl11', x: 570, y: 480, special: 'cloud_draw', specialLabel: '☁️抽1' },
      { id: 'cl12', x: 705, y: 145 },
      { id: 'cl13', x: 705, y: 290 },
      { id: 'cl14', x: 705, y: 435 },
      { id: 'hq_b', x: 834, y: 290, hq: 1 },
    ],
    edges: [
      ['hq_r', 'cl1'], ['hq_r', 'cl2'], ['hq_r', 'cl3'],
      ['cl1', 'cl2'], ['cl2', 'cl3'],
      ['cl1', 'cl4'], ['cl1', 'cl5'], ['cl2', 'cl5'], ['cl3', 'cl5'], ['cl3', 'cl6'],
      ['cl4', 'cl7'], ['cl5', 'cl7'], ['cl5', 'cl8'], ['cl6', 'cl8'],
      ['cl4', 'cl9'], ['cl6', 'cl11'], ['cl7', 'cl8'],
      ['cl7', 'cl9'], ['cl7', 'cl10'], ['cl8', 'cl10'], ['cl8', 'cl11'],
      ['cl9', 'cl12'], ['cl10', 'cl12'], ['cl10', 'cl13'], ['cl10', 'cl14'], ['cl11', 'cl14'],
      ['cl12', 'cl13'], ['cl13', 'cl14'],
      ['cl12', 'hq_b'], ['cl13', 'hq_b'], ['cl14', 'hq_b'],
    ],
    regions: [
      { id: 'clr1', medals: 1, bases: ['cl1', 'cl2', 'cl5'], cx: 264, cy: 242 },
      { id: 'clr2', medals: 1, bases: ['cl2', 'cl3', 'cl5'], cx: 264, cy: 338 },
      { id: 'clr3', medals: 2, bases: ['cl1', 'cl4', 'cl7', 'cl5'], cx: 344, cy: 185 },
      { id: 'clr4', medals: 2, bases: ['cl3', 'cl5', 'cl8', 'cl6'], cx: 344, cy: 395 },
      { id: 'clr5', medals: 2, bases: ['cl4', 'cl9', 'cl7'], cx: 460, cy: 132 },
      { id: 'clr6', medals: 3, bases: ['cl5', 'cl7', 'cl10', 'cl8'], cx: 460, cy: 290 },
      { id: 'clr7', medals: 2, bases: ['cl6', 'cl8', 'cl11'], cx: 460, cy: 448 },
      { id: 'clr8', medals: 2, bases: ['cl7', 'cl9', 'cl12', 'cl10'], cx: 576, cy: 185 },
      { id: 'clr9', medals: 2, bases: ['cl8', 'cl10', 'cl14', 'cl11'], cx: 576, cy: 395 },
      { id: 'clr10', medals: 1, bases: ['cl10', 'cl12', 'cl13'], cx: 656, cy: 242 },
      { id: 'clr11', medals: 1, bases: ['cl10', 'cl13', 'cl14'], cx: 656, cy: 338 },
    ],
  },

  {
    id: 'metal_x',
    name: '金属X空间站',
    enName: 'Station Metal-X',
    icon: '🛰️',
    targetMedals: 7,
    useBackdropRoads: true,
    theme: {
      bg1: '#1e293b',
      bg2: '#0f172a',
      road: '#475569',
      roadBorder: '#38bdf8',
      accent: '#38bdf8',
      regionFill: 'rgba(56, 189, 248, 0.14)',
      dark: true,
    },
    specialDesc: '原版 1:1 旋转对称拓扑（13基地+2总部，14枚单星区，目标7徽章）！⚡ 中央电弧通道 3 个基地为静音区：部署部队时技能效果不会触发！',
    bases: [
      // Red half (Top-Left HQ + 5 bases)
      { id: 'hq_r', x: 74, y: 68, hq: 0 },
      { id: 'r_top', x: 272, y: 56 },
      { id: 'r_out', x: 152, y: 250 },
      { id: 'r_in', x: 326, y: 286 },
      { id: 'r_bl', x: 68, y: 510 },
      { id: 'r_bot', x: 268, y: 512 },
      // Center plasma beam column (3 anti-effect bases)
      { id: 'c_top', x: 460, y: 166, special: 'anti_effect', specialLabel: '🛡️静音' },
      { id: 'c_mid', x: 460, y: 286, special: 'anti_effect', specialLabel: '🛡️静音' },
      { id: 'c_bot', x: 460, y: 404, special: 'anti_effect', specialLabel: '🛡️静音' },
      // Blue half (exact 180° rotational mirror: 5 bases + Bottom-Right HQ)
      { id: 'b_top', x: 648, y: 62 },
      { id: 'b_tr', x: 848, y: 64 },
      { id: 'b_in', x: 594, y: 286 },
      { id: 'b_out', x: 768, y: 322 },
      { id: 'b_bot', x: 646, y: 518 },
      { id: 'hq_b', x: 848, y: 504, hq: 1 },
    ],
    edges: [
      // Red half (8 edges)
      ['hq_r', 'r_bl'], ['hq_r', 'r_out'],
      ['r_out', 'r_top'], ['r_out', 'r_in'], ['r_top', 'r_in'],
      ['r_bl', 'r_in'], ['r_bl', 'r_bot'], ['r_bot', 'r_in'],
      // Red-to-Center (5 edges)
      ['r_top', 'c_top'], ['r_in', 'c_top'], ['r_in', 'c_mid'], ['r_in', 'c_bot'], ['r_bot', 'c_bot'],
      // Center vertical plasma track (2 edges)
      ['c_top', 'c_mid'], ['c_mid', 'c_bot'],
      // Center-to-Blue (5 edges)
      ['c_top', 'b_top'], ['c_top', 'b_in'], ['c_mid', 'b_in'], ['c_bot', 'b_in'], ['c_bot', 'b_bot'],
      // Blue half (8 edges)
      ['b_top', 'b_tr'], ['b_top', 'b_in'], ['b_tr', 'b_in'], ['b_tr', 'hq_b'],
      ['b_out', 'hq_b'], ['b_out', 'b_in'], ['b_out', 'b_bot'], ['b_bot', 'b_in'],
    ],
    edgePaths: {
      'r_top|c_top': [[374, 56], [390, 74], [390, 152], [408, 166]],
      'r_in|c_top': [[336, 222], [380, 178]],
      'r_in|c_bot': [[336, 350], [380, 394]],
      'r_bot|c_bot': [[372, 512], [388, 494], [388, 422], [406, 404]],
      'c_top|b_top': [[514, 166], [532, 150], [532, 80], [548, 62]],
      'c_top|b_in': [[540, 178], [584, 222]],
      'c_bot|b_in': [[540, 394], [584, 350]],
      'c_bot|b_bot': [[512, 404], [530, 422], [530, 500], [546, 518]],
    },
    regions: [
      // 14 bounded regions × 1 medal = 14 medals total (Target 7), 100% 180° symmetric
      { id: 'mx_r_quad', medals: 1, bases: ['hq_r', 'r_out', 'r_in', 'r_bl'], cx: 133, cy: 334 },
      { id: 'mx_r_tri_top', medals: 1, bases: ['r_out', 'r_top', 'r_in'], cx: 248, cy: 200 },
      { id: 'mx_r_tri_bot', medals: 1, bases: ['r_bl', 'r_in', 'r_bot'], cx: 214, cy: 406 },
      { id: 'mx_lc_top', medals: 1, bases: ['r_top', 'c_top', 'r_in'], cx: 320, cy: 149 },
      { id: 'mx_lc_up', medals: 1, bases: ['r_in', 'c_top', 'c_mid'], cx: 389, cy: 230 },
      { id: 'mx_lc_lo', medals: 1, bases: ['r_in', 'c_mid', 'c_bot'], cx: 384, cy: 344 },
      { id: 'mx_lc_bot', medals: 1, bases: ['r_bot', 'r_in', 'c_bot'], cx: 320, cy: 430 },
      { id: 'mx_rc_top', medals: 1, bases: ['c_top', 'b_top', 'b_in'], cx: 598, cy: 148 },
      { id: 'mx_rc_up', medals: 1, bases: ['c_top', 'b_in', 'c_mid'], cx: 536, cy: 229 },
      { id: 'mx_rc_lo', medals: 1, bases: ['c_mid', 'b_in', 'c_bot'], cx: 541, cy: 348 },
      { id: 'mx_rc_bot', medals: 1, bases: ['c_bot', 'b_in', 'b_bot'], cx: 589, cy: 426 },
      { id: 'mx_b_tri_top', medals: 1, bases: ['b_top', 'b_tr', 'b_in'], cx: 695, cy: 169 },
      { id: 'mx_b_tri_bot', medals: 1, bases: ['b_in', 'b_out', 'b_bot'], cx: 681, cy: 372 },
      { id: 'mx_b_quad', medals: 1, bases: ['b_tr', 'hq_b', 'b_out', 'b_in'], cx: 787, cy: 256 },
    ],
  },

  {
    id: 'cemetery',
    name: '诅咒墓地',
    enName: 'Cursed Cemetery',
    icon: '🪦',
    targetMedals: 7,
    theme: {
      bg1: '#3b2458',
      bg2: '#1f1433',
      road: '#6b5b7b',
      roadBorder: '#c084fc',
      accent: '#a855f7',
      regionFill: 'rgba(192, 132, 252, 0.22)',
      dark: true,
    },
    specialDesc: '🪦 墓地复活基地：在此基地放置部队后，可从己方弃牌堆挑选 1 枚部队复活回手牌架！',
    bases: [
      { id: 'hq_r', x: 86, y: 290, hq: 0 },
      { id: 'g1', x: 220, y: 150 },
      { id: 'g2', x: 220, y: 290 },
      { id: 'g3', x: 220, y: 430 },
      { id: 'g4', x: 365, y: 105 },
      { id: 'g5', x: 365, y: 290, special: 'cemetery_revive', specialLabel: '🪦复活' },
      { id: 'g6', x: 365, y: 475 },
      { id: 'g7', x: 460, y: 195, special: 'cemetery_revive', specialLabel: '🪦复活' },
      { id: 'g8', x: 460, y: 385, special: 'cemetery_revive', specialLabel: '🪦复活' },
      { id: 'g9', x: 555, y: 105 },
      { id: 'g10', x: 555, y: 290, special: 'cemetery_revive', specialLabel: '🪦复活' },
      { id: 'g11', x: 555, y: 475 },
      { id: 'g12', x: 700, y: 150 },
      { id: 'g13', x: 700, y: 290 },
      { id: 'g14', x: 700, y: 430 },
      { id: 'hq_b', x: 834, y: 290, hq: 1 },
    ],
    edges: [
      ['hq_r', 'g1'], ['hq_r', 'g2'], ['hq_r', 'g3'],
      ['g1', 'g2'], ['g2', 'g3'],
      ['g1', 'g4'], ['g1', 'g5'], ['g2', 'g5'], ['g3', 'g5'], ['g3', 'g6'],
      ['g4', 'g7'], ['g5', 'g7'], ['g5', 'g8'], ['g6', 'g8'],
      ['g4', 'g9'], ['g6', 'g11'], ['g7', 'g8'],
      ['g7', 'g9'], ['g7', 'g10'], ['g8', 'g10'], ['g8', 'g11'],
      ['g9', 'g12'], ['g10', 'g12'], ['g10', 'g13'], ['g10', 'g14'], ['g11', 'g14'],
      ['g12', 'g13'], ['g13', 'g14'],
      ['g12', 'hq_b'], ['g13', 'hq_b'], ['g14', 'hq_b'],
    ],
    regions: [
      { id: 'gr1', medals: 1, bases: ['g1', 'g2', 'g5'], cx: 270, cy: 242 },
      { id: 'gr2', medals: 1, bases: ['g2', 'g3', 'g5'], cx: 270, cy: 338 },
      { id: 'gr3', medals: 2, bases: ['g1', 'g4', 'g7', 'g5'], cx: 350, cy: 185 },
      { id: 'gr4', medals: 2, bases: ['g3', 'g5', 'g8', 'g6'], cx: 350, cy: 395 },
      { id: 'gr5', medals: 2, bases: ['g4', 'g9', 'g7'], cx: 460, cy: 136 },
      { id: 'gr6', medals: 3, bases: ['g5', 'g7', 'g10', 'g8'], cx: 460, cy: 290 },
      { id: 'gr7', medals: 2, bases: ['g6', 'g8', 'g11'], cx: 460, cy: 444 },
      { id: 'gr8', medals: 2, bases: ['g7', 'g9', 'g12', 'g10'], cx: 570, cy: 185 },
      { id: 'gr9', medals: 2, bases: ['g8', 'g10', 'g14', 'g11'], cx: 570, cy: 395 },
      { id: 'gr10', medals: 1, bases: ['g10', 'g12', 'g13'], cx: 650, cy: 242 },
      { id: 'gr11', medals: 1, bases: ['g10', 'g13', 'g14'], cx: 650, cy: 338 },
    ],
  },

  {
    id: 'pool',
    name: '热带泳池',
    enName: 'Tropical Pool',
    icon: '🛟',
    targetMedals: 7,
    theme: {
      bg1: '#a5f3fc',
      bg2: '#22d3ee',
      road: '#fef9c3',
      roadBorder: '#0284c7',
      accent: '#0891b2',
      regionFill: 'rgba(255, 255, 255, 0.5)',
    },
    specialDesc: '🛟 浮标限值基地：浮标上标有允许进驻的战力范围（如「1-4」或「5-7/鸭」），只有符合条件的部队才能放置！',
    bases: [
      { id: 'hq_r', x: 86, y: 290, hq: 0 },
      { id: 'p1', x: 225, y: 150 },
      { id: 'p2', x: 225, y: 290, special: 'buoy_low', specialLabel: '🛟1-4' },
      { id: 'p3', x: 225, y: 430 },
      { id: 'p4', x: 375, y: 100, special: 'buoy_high', specialLabel: '🛟5-7/鸭' },
      { id: 'p5', x: 375, y: 235 },
      { id: 'p6', x: 375, y: 345 },
      { id: 'p7', x: 375, y: 480, special: 'buoy_high', specialLabel: '🛟5-7/鸭' },
      { id: 'p8', x: 545, y: 100, special: 'buoy_high', specialLabel: '🛟5-7/鸭' },
      { id: 'p9', x: 545, y: 235 },
      { id: 'p10', x: 545, y: 345 },
      { id: 'p11', x: 545, y: 480, special: 'buoy_high', specialLabel: '🛟5-7/鸭' },
      { id: 'p12', x: 695, y: 150 },
      { id: 'p13', x: 695, y: 290, special: 'buoy_low', specialLabel: '🛟1-4' },
      { id: 'p14', x: 695, y: 430 },
      { id: 'hq_b', x: 834, y: 290, hq: 1 },
    ],
    edges: [
      ['hq_r', 'p1'], ['hq_r', 'p2'], ['hq_r', 'p3'],
      ['p1', 'p2'], ['p2', 'p3'],
      ['p1', 'p4'], ['p1', 'p5'], ['p2', 'p5'], ['p2', 'p6'], ['p3', 'p6'], ['p3', 'p7'],
      ['p4', 'p5'], ['p5', 'p6'], ['p6', 'p7'],
      ['p4', 'p8'], ['p5', 'p9'], ['p6', 'p10'], ['p7', 'p11'],
      ['p8', 'p9'], ['p9', 'p10'], ['p10', 'p11'],
      ['p8', 'p12'], ['p9', 'p12'], ['p9', 'p13'], ['p10', 'p13'], ['p10', 'p14'], ['p11', 'p14'],
      ['p12', 'p13'], ['p13', 'p14'],
      ['p12', 'hq_b'], ['p13', 'hq_b'], ['p14', 'hq_b'],
    ],
    regions: [
      { id: 'pr1', medals: 2, bases: ['p1', 'p4', 'p5'], cx: 322, cy: 162 },
      { id: 'pr2', medals: 1, bases: ['p1', 'p2', 'p5'], cx: 274, cy: 225 },
      { id: 'pr3', medals: 1, bases: ['p2', 'p3', 'p6'], cx: 274, cy: 355 },
      { id: 'pr4', medals: 2, bases: ['p3', 'p6', 'p7'], cx: 322, cy: 418 },
      { id: 'pr5', medals: 2, bases: ['p4', 'p8', 'p9', 'p5'], cx: 460, cy: 168 },
      { id: 'pr6', medals: 2, bases: ['p5', 'p9', 'p10', 'p6'], cx: 460, cy: 290 },
      { id: 'pr7', medals: 2, bases: ['p6', 'p10', 'p11', 'p7'], cx: 460, cy: 412 },
      { id: 'pr8', medals: 2, bases: ['p8', 'p12', 'p9'], cx: 598, cy: 162 },
      { id: 'pr9', medals: 1, bases: ['p9', 'p12', 'p13'], cx: 646, cy: 225 },
      { id: 'pr10', medals: 1, bases: ['p10', 'p13', 'p14'], cx: 646, cy: 355 },
      { id: 'pr11', medals: 2, bases: ['p10', 'p11', 'p14'], cx: 598, cy: 418 },
    ],
  },

  {
    id: 'volcano',
    name: '火山丛林',
    enName: 'Volcanic Jungle',
    icon: '🌋',
    targetMedals: 8,
    theme: {
      bg1: '#fed7aa',
      bg2: '#86efac',
      road: '#fde68a',
      roadBorder: '#c2410c',
      accent: '#ea580c',
      regionFill: 'rgba(255, 237, 213, 0.56)',
    },
    specialDesc: '🌋 火山喷发基地：放置部队到火山格后，可将相邻 1 枚敌方顶层部队震退至它相邻的另一普通基地！',
    bases: [
      { id: 'hq_r', x: 86, y: 290, hq: 0 },
      { id: 'v1', x: 215, y: 145 },
      { id: 'v2', x: 215, y: 290 },
      { id: 'v3', x: 215, y: 435 },
      { id: 'v4', x: 355, y: 95 },
      { id: 'v5', x: 355, y: 230, special: 'volcano_push', specialLabel: '🌋震退' },
      { id: 'v6', x: 355, y: 350, special: 'volcano_push', specialLabel: '🌋震退' },
      { id: 'v7', x: 355, y: 485 },
      { id: 'v8', x: 460, y: 290, special: 'volcano_push', specialLabel: '🌋震退' },
      { id: 'v9', x: 565, y: 95 },
      { id: 'v10', x: 565, y: 230, special: 'volcano_push', specialLabel: '🌋震退' },
      { id: 'v11', x: 565, y: 350, special: 'volcano_push', specialLabel: '🌋震退' },
      { id: 'v12', x: 565, y: 485 },
      { id: 'v13', x: 705, y: 145 },
      { id: 'v14', x: 705, y: 290 },
      { id: 'v15', x: 705, y: 435 },
      { id: 'hq_b', x: 834, y: 290, hq: 1 },
    ],
    edges: [
      ['hq_r', 'v1'], ['hq_r', 'v2'], ['hq_r', 'v3'],
      ['v1', 'v2'], ['v2', 'v3'],
      ['v1', 'v4'], ['v1', 'v5'], ['v2', 'v5'], ['v2', 'v6'], ['v3', 'v6'], ['v3', 'v7'],
      ['v4', 'v5'], ['v5', 'v6'], ['v6', 'v7'],
      ['v4', 'v9'], ['v5', 'v8'], ['v6', 'v8'], ['v5', 'v10'], ['v6', 'v11'], ['v7', 'v12'],
      ['v8', 'v10'], ['v8', 'v11'],
      ['v9', 'v10'], ['v10', 'v11'], ['v11', 'v12'],
      ['v9', 'v13'], ['v10', 'v13'], ['v10', 'v14'], ['v11', 'v14'], ['v11', 'v15'], ['v12', 'v15'],
      ['v13', 'v14'], ['v14', 'v15'],
      ['v13', 'hq_b'], ['v14', 'hq_b'], ['v15', 'hq_b'],
    ],
    regions: [
      { id: 'vr1', medals: 1, bases: ['v1', 'v4', 'v5'], cx: 308, cy: 158 },
      { id: 'vr2', medals: 1, bases: ['v1', 'v2', 'v5'], cx: 262, cy: 222 },
      { id: 'vr3', medals: 1, bases: ['v2', 'v3', 'v6'], cx: 262, cy: 358 },
      { id: 'vr4', medals: 1, bases: ['v3', 'v6', 'v7'], cx: 308, cy: 422 },
      { id: 'vr5', medals: 2, bases: ['v4', 'v9', 'v10', 'v5'], cx: 460, cy: 162 },
      { id: 'vr6', medals: 2, bases: ['v5', 'v8', 'v6'], cx: 392, cy: 290 },
      { id: 'vr7', medals: 2, bases: ['v8', 'v10', 'v11'], cx: 528, cy: 290 },
      { id: 'vr8', medals: 2, bases: ['v6', 'v11', 'v12', 'v7'], cx: 460, cy: 418 },
      { id: 'vr9', medals: 1, bases: ['v9', 'v13', 'v10'], cx: 612, cy: 158 },
      { id: 'vr10', medals: 1, bases: ['v10', 'v13', 'v14'], cx: 658, cy: 222 },
      { id: 'vr11', medals: 1, bases: ['v11', 'v14', 'v15'], cx: 658, cy: 358 },
      { id: 'vr12', medals: 1, bases: ['v11', 'v12', 'v15'], cx: 612, cy: 422 },
    ],
  },

  {
    id: 'caribbean',
    name: '加勒比海',
    enName: 'Caribbean Sea',
    icon: '🏴‍☠️',
    targetMedals: 8,
    theme: {
      bg1: '#7dd3fc',
      bg2: '#0284c7',
      road: '#fde68a',
      roadBorder: '#b45309',
      accent: '#0369a1',
      regionFill: 'rgba(254, 243, 199, 0.56)',
    },
    specialDesc: '⚓ 非对称双子总部：蓝方拥有 2 座海盗总部（双线同时出击）！红方只需攻占任意 1 座蓝方总部即可获胜！',
    bases: [
      { id: 'hq_r', x: 88, y: 290, hq: 0 },
      { id: 'cb1', x: 225, y: 150 },
      { id: 'cb2', x: 225, y: 290 },
      { id: 'cb3', x: 225, y: 430 },
      { id: 'cb4', x: 375, y: 100 },
      { id: 'cb5', x: 375, y: 230 },
      { id: 'cb6', x: 375, y: 350 },
      { id: 'cb7', x: 375, y: 480 },
      { id: 'cb8', x: 540, y: 100 },
      { id: 'cb9', x: 540, y: 230 },
      { id: 'cb10', x: 540, y: 350 },
      { id: 'cb11', x: 540, y: 480 },
      { id: 'cb12', x: 695, y: 290 },
      { id: 'hq_b1', x: 810, y: 145, hq: 1 },
      { id: 'hq_b2', x: 810, y: 435, hq: 1 },
    ],
    edges: [
      ['hq_r', 'cb1'], ['hq_r', 'cb2'], ['hq_r', 'cb3'],
      ['cb1', 'cb2'], ['cb2', 'cb3'],
      ['cb1', 'cb4'], ['cb1', 'cb5'], ['cb2', 'cb5'], ['cb2', 'cb6'], ['cb3', 'cb6'], ['cb3', 'cb7'],
      ['cb4', 'cb5'], ['cb5', 'cb6'], ['cb6', 'cb7'],
      ['cb4', 'cb8'], ['cb5', 'cb9'], ['cb6', 'cb10'], ['cb7', 'cb11'],
      ['cb8', 'cb9'], ['cb9', 'cb10'], ['cb10', 'cb11'],
      ['cb8', 'hq_b1'], ['cb9', 'hq_b1'], ['cb9', 'cb12'],
      ['cb10', 'cb12'], ['cb10', 'hq_b2'], ['cb11', 'hq_b2'],
      ['cb12', 'hq_b1'], ['cb12', 'hq_b2'],
    ],
    regions: [
      { id: 'cbr1', medals: 1, bases: ['cb1', 'cb4', 'cb5'], cx: 325, cy: 160 },
      { id: 'cbr2', medals: 1, bases: ['cb1', 'cb2', 'cb5'], cx: 274, cy: 225 },
      { id: 'cbr3', medals: 1, bases: ['cb2', 'cb3', 'cb6'], cx: 274, cy: 355 },
      { id: 'cbr4', medals: 1, bases: ['cb3', 'cb6', 'cb7'], cx: 325, cy: 420 },
      { id: 'cbr5', medals: 2, bases: ['cb4', 'cb8', 'cb9', 'cb5'], cx: 458, cy: 165 },
      { id: 'cbr6', medals: 3, bases: ['cb5', 'cb9', 'cb10', 'cb6'], cx: 458, cy: 290 },
      { id: 'cbr7', medals: 2, bases: ['cb6', 'cb10', 'cb11', 'cb7'], cx: 458, cy: 415 },
      { id: 'cbr8', medals: 2, bases: ['cb9', 'cb12', 'cb10'], cx: 594, cy: 290 },
    ],
  },
];

function getTerrainById(id) {
  return TERRAINS.find((t) => t.id === id) || TERRAINS[0];
}




function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

class ToyBattleEngine {
  constructor(terrainId = 'battlefield', playerNames = ['红方司令', '蓝方司令']) {
    this.init(terrainId, playerNames);
  }

  init(terrainId = 'battlefield', playerNames = ['红方司令', '蓝方司令']) {
    this.terrain = getTerrainById(terrainId);
    this.baseMap = new Map();
    this.adj = new Map();

    for (const b of this.terrain.bases) {
      this.baseMap.set(b.id, b);
      this.adj.set(b.id, []);
    }
    for (const [u, v] of this.terrain.edges) {
      if (this.adj.has(u) && this.adj.has(v)) {
        this.adj.get(u).push(v);
        this.adj.get(v).push(u);
      }
    }

    // Stacks on each base: baseId -> [{ uid, owner, typeId }]
    this.stacks = {};
    for (const b of this.terrain.bases) {
      this.stacks[b.id] = [];
    }

    // Region claim status: regionId -> { claimedBy: -1 | 0 | 1, medals, bases, cx, cy }
    this.regions = this.terrain.regions.map((r) => ({
      ...r,
      claimedBy: -1,
    }));

    // Build decks (24 each, remove 4 secretly, P0 draws 3, P1 draws 4)
    this.players = [0, 1].map((idx) => {
      const full = shuffle(createArmyDeck(idx));
      const removed = full.splice(0, RULES.REMOVE_AT_SETUP);
      const startHand = idx === 0 ? RULES.START_HAND_P0 : RULES.START_HAND_P1;
      const rack = full.splice(0, startHand);
      return {
        index: idx,
        name: playerNames[idx] || (idx === 0 ? '红方司令' : '蓝方司令'),
        color: idx === 0 ? 'red' : 'blue',
        medals: 0,
        rack,
        reserve: full,
        discard: [],
        removedCount: removed.length,
      };
    });

    this.currentPlayer = 0;
    this.turnNumber = 1;
    this.winner = -1; // -1 ongoing, 0 red, 1 blue
    this.winReason = '';
    this.pending = null;
    this.pendingQueue = [];
    this.lastMove = null;
    this.logs = [];
    this.log(`⚔️ 战场【${this.terrain.name}】部署完毕！目标：攻占敌方总部 或 集齐 ${this.terrain.targetMedals} 枚徽章。`);
    this.log(`🎲 双方各暗移 4 枚部队，红方先手（初始3枚），蓝方后手（初始4枚）。`);
  }

  log(text) {
    this.logs.push({ id: this.logs.length + 1, turn: this.turnNumber, text });
    if (this.logs.length > 60) this.logs.shift();
  }

  clone() {
    const copy = Object.create(ToyBattleEngine.prototype);
    copy.terrain = this.terrain;
    copy.baseMap = this.baseMap;
    copy.adj = this.adj;
    copy.stacks = {};
    for (const k of Object.keys(this.stacks)) {
      copy.stacks[k] = this.stacks[k].map((t) => ({ ...t }));
    }
    copy.regions = this.regions.map((r) => ({ ...r }));
    copy.players = this.players.map((p) => ({
      ...p,
      rack: p.rack.map((t) => ({ ...t })),
      reserve: p.reserve.map((t) => ({ ...t })),
      discard: p.discard.map((t) => ({ ...t })),
    }));
    copy.currentPlayer = this.currentPlayer;
    copy.turnNumber = this.turnNumber;
    copy.winner = this.winner;
    copy.winReason = this.winReason;
    copy.pending = this.pending ? JSON.parse(JSON.stringify(this.pending)) : null;
    copy.pendingQueue = JSON.parse(JSON.stringify(this.pendingQueue));
    copy.lastMove = this.lastMove ? { ...this.lastMove } : null;
    copy.logs = [];
    return copy;
  }

  getTopTile(baseId) {
    const st = this.stacks[baseId];
    return st && st.length > 0 ? st[st.length - 1] : null;
  }

  getController(baseId) {
    const b = this.baseMap.get(baseId);
    if (!b) return -1;
    if (b.hq === 0 || b.hq === 1) {
      const top = this.getTopTile(baseId);
      return top ? top.owner : b.hq;
    }
    const top = this.getTopTile(baseId);
    return top ? top.owner : -1;
  }

  // BFS from player's HQ(s) through bases controlled by playerIdx
  getSupplyNetwork(playerIdx) {
    const ownedConnected = new Set();
    const reachable = new Set();
    const queue = [];

    for (const b of this.terrain.bases) {
      if (b.hq === playerIdx) {
        ownedConnected.add(b.id);
        queue.push(b.id);
      }
    }

    while (queue.length > 0) {
      const cur = queue.shift();
      for (const nb of this.adj.get(cur) || []) {
        reachable.add(nb);
        const nbBase = this.baseMap.get(nb);
        if (nbBase && nbBase.hq === undefined && !ownedConnected.has(nb)) {
          const top = this.getTopTile(nb);
          if (top && top.owner === playerIdx) {
            ownedConnected.add(nb);
            queue.push(nb);
          }
        }
      }
    }

    return { ownedConnected, reachable };
  }

  canPlaceTileOnBase(playerIdx, tile, baseId, cachedReachable = null) {
    if (!tile || tile.frozen) return false;
    const base = this.baseMap.get(baseId);
    if (!base) return false;

    // Never place on own HQ
    if (base.hq === playerIdx) return false;

    // Tropical Pool buoy restrictions
    if (base.special === 'buoy_low') {
      if (tile.typeId < 1 || tile.typeId > 4) return false;
    } else if (base.special === 'buoy_high') {
      if (tile.typeId !== 0 && tile.typeId < 5) return false;
    }

    // Connection rule
    const isEnemyHQ = base.hq === 1 - playerIdx;
    const reachable = cachedReachable || this.getSupplyNetwork(playerIdx).reachable;

    if (isEnemyHQ) {
      // Capturing Enemy HQ ALWAYS requires a valid supply connection!
      if (!reachable.has(baseId)) return false;
      return true;
    }

    // Hook (4) ignores connection rule on non-HQ bases!
    if (tile.typeId !== 4 && !reachable.has(baseId)) {
      return false;
    }

    // Combat / stacking check
    const top = this.getTopTile(baseId);
    if (!top) return true; // empty base
    if (top.owner === playerIdx) return true; // stack on own base

    // Enemy-controlled base:
    if (tile.typeId === 0) return true; // Kwak (Wild) beats any enemy troop
    if (top.typeId === 0) return true; // Any troop beats Kwak (Wild)
    return tile.typeId > top.typeId; // Strictly higher strength
  }

  getLegalTargetsForTile(playerIdx, tileUid) {
    const p = this.players[playerIdx];
    const tile = p.rack.find((t) => t.uid === tileUid);
    if (!tile) return [];
    const { reachable } = this.getSupplyNetwork(playerIdx);
    const targets = [];
    for (const b of this.terrain.bases) {
      if (this.canPlaceTileOnBase(playerIdx, tile, b.id, reachable)) {
        targets.push(b.id);
      }
    }
    return targets;
  }

  canDraw(playerIdx) {
    const p = this.players[playerIdx];
    return p.reserve.length > 0 && p.rack.length < RULES.RACK_LIMIT;
  }

  getAllLegalPlacements(playerIdx) {
    const p = this.players[playerIdx];
    const { reachable } = this.getSupplyNetwork(playerIdx);
    const moves = [];
    for (const tile of p.rack) {
      for (const b of this.terrain.bases) {
        if (this.canPlaceTileOnBase(playerIdx, tile, b.id, reachable)) {
          moves.push({ tileUid: tile.uid, typeId: tile.typeId, baseId: b.id });
        }
      }
    }
    return moves;
  }

  drawTiles(playerIdx, count) {
    const p = this.players[playerIdx];
    let drawn = 0;
    while (drawn < count && p.reserve.length > 0 && p.rack.length < RULES.RACK_LIMIT) {
      p.rack.push(p.reserve.pop());
      drawn++;
    }
    return drawn;
  }

  // Action 1: Draw 2 Troops
  actionDraw(playerIdx) {
    if (this.winner !== -1) return { ok: false, error: '对局已结束' };
    if (this.pending) return { ok: false, error: '请先完成当前效果选择' };
    if (this.currentPlayer !== playerIdx) return { ok: false, error: '还没轮到你的回合' };
    if (!this.canDraw(playerIdx)) return { ok: false, error: '手牌已满（8枚）或牌库已空，无法抽牌' };

    const drawn = this.drawTiles(playerIdx, 2);
    const p = this.players[playerIdx];
    this.lastMove = { player: playerIdx, type: 'draw', count: drawn };
    this.log(`${playerIdx === 0 ? '🔴' : '🔵'} ${p.name} 从牌库抽取了 ${drawn} 枚部队（当前手牌 ${p.rack.length}）。`);
    this.finishTurn();
    return { ok: true, drawn };
  }

  // Action 2: Place 1 Troop (also handles Cap'n extra placement!)
  actionPlace(playerIdx, tileUid, baseId) {
    if (this.winner !== -1) return { ok: false, error: '对局已结束' };
    if (this.currentPlayer !== playerIdx) return { ok: false, error: '还没轮到你的回合' };

    const isExtraPlace = this.pending && this.pending.type === 'capn_extra_place' && this.pending.player === playerIdx;
    if (this.pending && !isExtraPlace) {
      return { ok: false, error: '请先完成当前触发的效果选择' };
    }

    const p = this.players[playerIdx];
    const tileIdx = p.rack.findIndex((t) => t.uid === tileUid);
    if (tileIdx === -1) return { ok: false, error: '手牌中找不到该部队' };
    const tile = p.rack[tileIdx];

    if (!this.canPlaceTileOnBase(playerIdx, tile, baseId)) {
      return { ok: false, error: '该位置不符合连路或压制规则' };
    }

    if (isExtraPlace) {
      this.pending = null;
    }

    // Place tile on top of stack
    p.rack.splice(tileIdx, 1);
    const prevTop = this.getTopTile(baseId);
    this.stacks[baseId].push(tile);

    const def = TROOP_TYPES[tile.typeId];
    const base = this.baseMap.get(baseId);
    const sideIcon = playerIdx === 0 ? '🔴' : '🔵';
    this.lastMove = { player: playerIdx, type: 'place', baseId, typeId: tile.typeId };

    if (base.hq === 1 - playerIdx) {
      this.log(`${sideIcon} ${p.name} 派出【${def.emoji}${def.shortName}】直捣黄龙，攻占敌方总部！`);
      this.winner = playerIdx;
      this.winReason = '攻占敌方总部（斩首胜利）！';
      this.pending = null;
      this.pendingQueue = [];
      return { ok: true, win: true };
    }

    if (prevTop && prevTop.owner !== playerIdx) {
      const prevDef = TROOP_TYPES[prevTop.typeId];
      this.log(`${sideIcon} ${p.name} 派出【${def.emoji}${def.shortName}(${def.isWild ? '鸭' : def.value})】强势压制了敌方的【${prevDef.shortName}】！`);
    } else if (prevTop && prevTop.owner === playerIdx) {
      this.log(`${sideIcon} ${p.name} 将【${def.emoji}${def.shortName}(${def.isWild ? '鸭' : def.value})】增援叠加在己方基地。`);
    } else {
      this.log(`${sideIcon} ${p.name} 部署了【${def.emoji}${def.shortName}(${def.isWild ? '鸭' : def.value})】。`);
    }

    // Check region medals immediately
    if (this.checkRegionsAndMedalWin()) {
      return { ok: true, win: true };
    }

    // Trigger troop ability (unless Station Metal-X anti-effect shield base!)
    let grantCapnExtra = false;
    if (base.special === 'anti_effect') {
      if (tile.typeId !== 7 && tile.typeId !== 0 && tile.typeId !== 4) {
        this.log(`🛡️ 金属X护盾生效！【${def.shortName}】的技能被静音屏蔽。`);
      }
    } else {
      if (tile.typeId === 1) {
        // Skully: draw 2
        const d = this.drawTiles(playerIdx, 2);
        this.log(`💀 骷髅兵技能触发：额外抽取 ${d} 枚部队！`);
      } else if (tile.typeId === 2) {
        // Cap'n: extra placement
        grantCapnExtra = true;
      } else if (tile.typeId === 3) {
        // Jumbo: discard adjacent enemy top tile
        const targets = (this.adj.get(baseId) || []).filter((nb) => {
          const nbBase = this.baseMap.get(nb);
          const top = this.getTopTile(nb);
          return nbBase && nbBase.hq === undefined && top && top.owner === 1 - playerIdx;
        });
        if (targets.length > 0) {
          this.pendingQueue.push({
            type: 'jumbo_discard',
            player: playerIdx,
            sourceBaseId: baseId,
            targets,
            prompt: '🛡️ 玩具骑士技能：选择 1 个相邻敌方基地，弃掉其顶层部队（或跳过）',
          });
        }
      } else if (tile.typeId === 5) {
        // XB-42: opponent randomly discards 1 from rack
        const opp = this.players[1 - playerIdx];
        if (opp.rack.length > 0) {
          const rIdx = Math.floor(Math.random() * opp.rack.length);
          const [disc] = opp.rack.splice(rIdx, 1);
          opp.discard.push(disc);
          const dDef = TROOP_TYPES[disc.typeId];
          this.log(`🤖 发条机甲技能触发：迫使对手随机弃掉了【${dDef.emoji}${dDef.shortName}】！`);
        } else {
          this.log(`🤖 发条机甲技能触发，但对手手牌架已空。`);
        }
      } else if (tile.typeId === 6) {
        // Star: draw 1
        const d = this.drawTiles(playerIdx, 1);
        this.log(`🦄 独角兽技能触发：额外抽取 ${d} 枚部队！`);
      }
    }

    // Trigger Terrain Special Base Effect
    if (base.special === 'watchtower_freeze') {
      const opp = this.players[1 - playerIdx];
      const unfrozen = opp.rack.filter((t) => !t.frozen);
      if (unfrozen.length > 0) {
        const pick = unfrozen[Math.floor(Math.random() * unfrozen.length)];
        pick.frozen = true;
        this.log(`🗼 哨塔封锁生效！对手手牌架中 1 枚部队被封锁（下回合无法出战）！`);
      }
    } else if (base.special === 'cloud_draw') {
      const d = this.drawTiles(playerIdx, 1);
      if (d > 0) this.log(`☁️ 云端基地效果：额外补抽 1 枚部队！`);
    } else if (base.special === 'castle_recall') {
      if (p.rack.length < RULES.RACK_LIMIT) {
        const targets = this.terrain.bases
          .filter((b) => {
            if (b.id === baseId || b.hq !== undefined) return false;
            const top = this.getTopTile(b.id);
            return top && top.owner === playerIdx;
          })
          .map((b) => b.id);
        if (targets.length > 0) {
          this.pendingQueue.push({
            type: 'castle_recall',
            player: playerIdx,
            sourceBaseId: baseId,
            targets,
            prompt: '🏰 城堡基地效果：可选择召回场上 1 枚其他己方顶层部队回手牌架（或跳过）',
          });
        }
      }
    } else if (base.special === 'cemetery_revive') {
      if (p.rack.length < RULES.RACK_LIMIT && p.discard.length > 0) {
        this.pendingQueue.push({
          type: 'cemetery_revive',
          player: playerIdx,
          sourceBaseId: baseId,
          prompt: '🪦 墓地基地效果：可从己方弃牌堆挑选 1 枚部队复活回手牌架（或跳过）',
        });
      }
    } else if (base.special === 'volcano_push') {
      const targets = (this.adj.get(baseId) || []).filter((nb) => {
        const nbBase = this.baseMap.get(nb);
        const top = this.getTopTile(nb);
        if (!nbBase || nbBase.hq !== undefined || !top || top.owner !== 1 - playerIdx) return false;
        const dests = (this.adj.get(nb) || []).filter((d) => {
          const db = this.baseMap.get(d);
          return db && db.hq === undefined && d !== nb;
        });
        return dests.length > 0;
      });
      if (targets.length > 0) {
        this.pendingQueue.push({
          type: 'volcano_push_pick',
          player: playerIdx,
          sourceBaseId: baseId,
          targets,
          prompt: '🌋 火山基地效果：选择 1 枚相邻的敌方顶层部队将其震退（或跳过）',
        });
      }
    }

    if (grantCapnExtra) {
      this.pendingQueue.push({
        type: 'capn_extra_place',
        player: playerIdx,
        prompt: '🏴‍☠️ 海盗船长技能：你获得 1 次额外「放置部队」机会！（或点击跳过结束回合）',
      });
    }

    this.advanceQueueOrTurn();
    return { ok: true };
  }

  // Resolve interactive pending effects
  actionResolvePending(playerIdx, payload = {}) {
    if (this.winner !== -1) return { ok: false, error: '对局已结束' };
    if (!this.pending || this.pending.player !== playerIdx) {
      return { ok: false, error: '当前没有需要你处理的效果' };
    }

    const pend = this.pending;

    if (payload.skip) {
      this.pending = null;
      this.log(`⏭️ ${this.players[playerIdx].name} 选择跳过【${pend.type === 'capn_extra_place' ? '额外放置' : '特殊效果'}】。`);
      this.advanceQueueOrTurn();
      return { ok: true };
    }

    if (pend.type === 'jumbo_discard') {
      const targetBaseId = payload.baseId;
      if (!pend.targets.includes(targetBaseId)) return { ok: false, error: '无效的清除目标' };
      const removed = this.stacks[targetBaseId].pop();
      if (removed) {
        this.players[removed.owner].discard.push(removed);
        const dDef = TROOP_TYPES[removed.typeId];
        this.log(`🛡️ 玩具骑士清除成功！敌方【${dDef.emoji}${dDef.shortName}】被弃入弃牌堆！`);
      }
      this.pending = null;
      if (this.checkRegionsAndMedalWin()) return { ok: true, win: true };
      this.advanceQueueOrTurn();
      return { ok: true };
    }

    if (pend.type === 'castle_recall') {
      const targetBaseId = payload.baseId;
      if (!pend.targets.includes(targetBaseId)) return { ok: false, error: '无效的召回目标' };
      const p = this.players[playerIdx];
      if (p.rack.length < RULES.RACK_LIMIT) {
        const recalled = this.stacks[targetBaseId].pop();
        if (recalled) {
          p.rack.push(recalled);
          const dDef = TROOP_TYPES[recalled.typeId];
          this.log(`🏰 城堡召回成功！【${dDef.emoji}${dDef.shortName}】返回手牌架。`);
        }
      }
      this.pending = null;
      if (this.checkRegionsAndMedalWin()) return { ok: true, win: true };
      this.advanceQueueOrTurn();
      return { ok: true };
    }

    if (pend.type === 'cemetery_revive') {
      const tileUid = payload.tileUid;
      const p = this.players[playerIdx];
      const dIdx = p.discard.findIndex((t) => t.uid === tileUid);
      if (dIdx === -1) return { ok: false, error: '弃牌堆中找不到该部队' };
      if (p.rack.length < RULES.RACK_LIMIT) {
        const [revived] = p.discard.splice(dIdx, 1);
        p.rack.push(revived);
        const dDef = TROOP_TYPES[revived.typeId];
        this.log(`🪦 墓地复活成功！【${dDef.emoji}${dDef.shortName}】重返手牌架！`);
      }
      this.pending = null;
      this.advanceQueueOrTurn();
      return { ok: true };
    }

    if (pend.type === 'volcano_push_pick') {
      const fromBaseId = payload.baseId;
      if (!pend.targets.includes(fromBaseId)) return { ok: false, error: '无效的震退目标' };
      const dests = (this.adj.get(fromBaseId) || []).filter((d) => {
        const db = this.baseMap.get(d);
        return db && db.hq === undefined && d !== fromBaseId;
      });
      this.pending = {
        type: 'volcano_push_dest',
        player: playerIdx,
        fromBaseId,
        targets: dests,
        prompt: '🌋 选择将该敌方部队震退到的相邻基地：',
      };
      return { ok: true };
    }

    if (pend.type === 'volcano_push_dest') {
      const destBaseId = payload.baseId;
      if (!pend.targets.includes(destBaseId)) return { ok: false, error: '无效的震退目的地' };
      const moved = this.stacks[pend.fromBaseId].pop();
      if (moved) {
        this.stacks[destBaseId].push(moved);
        const dDef = TROOP_TYPES[moved.typeId];
        this.log(`🌋 火山震退！敌方【${dDef.emoji}${dDef.shortName}】被推至相邻基地！`);
      }
      this.pending = null;
      if (this.checkRegionsAndMedalWin()) return { ok: true, win: true };
      this.advanceQueueOrTurn();
      return { ok: true };
    }

    return { ok: false, error: '未知的待处理操作' };
  }

  advanceQueueOrTurn() {
    while (this.pendingQueue.length > 0) {
      const next = this.pendingQueue.shift();
      // Re-validate queued choice in case board changed
      if (next.type === 'capn_extra_place') {
        const legal = this.getAllLegalPlacements(next.player);
        if (legal.length === 0) {
          this.log(`🏴‍☠️ 海盗船长额外行动：当前无合法可放部队，自动跳过。`);
          continue;
        }
      } else if (next.type === 'castle_recall') {
        if (this.players[next.player].rack.length >= RULES.RACK_LIMIT) continue;
        next.targets = this.terrain.bases
          .filter((b) => b.id !== next.sourceBaseId && b.hq === undefined && this.getTopTile(b.id)?.owner === next.player)
          .map((b) => b.id);
        if (next.targets.length === 0) continue;
      } else if (next.type === 'cemetery_revive') {
        if (this.players[next.player].rack.length >= RULES.RACK_LIMIT || this.players[next.player].discard.length === 0) {
          continue;
        }
      }
      this.pending = next;
      return;
    }

    this.pending = null;
    this.finishTurn();
  }

  checkRegionsAndMedalWin() {
    for (const r of this.regions) {
      if (r.claimedBy !== -1) continue;
      const firstOwner = this.getController(r.bases[0]);
      if (firstOwner === -1) continue;
      const allSame = r.bases.every((bid) => this.getController(bid) === firstOwner);
      if (allSame) {
        r.claimedBy = firstOwner;
        this.players[firstOwner].medals += r.medals;
        const p = this.players[firstOwner];
        this.log(`🏅 ${firstOwner === 0 ? '🔴' : '🔵'} ${p.name} 完整合围区域，永久获得 ${r.medals} 枚徽章！（累计 ${p.medals}/${this.terrain.targetMedals}）`);
        if (p.medals >= this.terrain.targetMedals) {
          this.winner = firstOwner;
          this.winReason = `率先集齐 ${p.medals} 枚徽章（领地掌控胜利）！`;
          this.pending = null;
          this.pendingQueue = [];
          return true;
        }
      }
    }
    return false;
  }

  finishTurn() {
    if (this.winner !== -1) return;
    // Unfreeze any frozen tiles of the player who just finished their turn
    for (const t of this.players[this.currentPlayer].rack) {
      if (t.frozen) delete t.frozen;
    }
    this.currentPlayer = 1 - this.currentPlayer;
    if (this.currentPlayer === 0) this.turnNumber++;

    // Official Stalemate / Supply Depletion End Rule:
    // If the active player can neither draw nor place any tile, game ends immediately!
    const canD = this.canDraw(this.currentPlayer);
    const canP = this.getAllLegalPlacements(this.currentPlayer).length > 0;
    if (!canD && !canP) {
      const m0 = this.players[0].medals;
      const m1 = this.players[1].medals;
      if (m0 > m1) {
        this.winner = 0;
        this.winReason = `对手无计可施，红方以 ${m0} : ${m1} 徽章获胜！`;
      } else if (m1 > m0) {
        this.winner = 1;
        this.winReason = `对手无计可施，蓝方以 ${m1} : ${m0} 徽章获胜！`;
      } else {
        // Tie-breaker: the player who could not act loses!
        this.winner = 1 - this.currentPlayer;
        this.winReason = `徽章战平（${m0}:${m1}），因 ${this.players[this.currentPlayer].name} 无法行动而判负！`;
      }
      this.log(`🏁 对局结束：${this.winReason}`);
    }
  }

  // Produce viewer-safe state (hides opponent's private rack tiles in online multiplayer!)
  getStateFor(viewerIdx, revealAll = false) {
    const net0 = this.getSupplyNetwork(0);
    const net1 = this.getSupplyNetwork(1);

    const legalByTile = {};
    if (this.winner === -1 && (revealAll || viewerIdx === this.currentPlayer)) {
      const activeP = this.currentPlayer;
      if (!this.pending || this.pending.type === 'capn_extra_place') {
        for (const t of this.players[activeP].rack) {
          legalByTile[t.uid] = this.getLegalTargetsForTile(activeP, t.uid);
        }
      }
    }

    return {
      terrain: this.terrain,
      currentPlayer: this.currentPlayer,
      turnNumber: this.turnNumber,
      winner: this.winner,
      winReason: this.winReason,
      pending: this.pending,
      lastMove: this.lastMove,
      canDraw: this.winner === -1 && !this.pending && this.canDraw(this.currentPlayer),
      legalByTile,
      connectedOwned: [Array.from(net0.ownedConnected), Array.from(net1.ownedConnected)],
      reachable: [Array.from(net0.reachable), Array.from(net1.reachable)],
      stacks: this.stacks,
      regions: this.regions,
      players: this.players.map((p) => {
        const showRack = revealAll || viewerIdx === p.index || this.winner !== -1;
        return {
          index: p.index,
          name: p.name,
          color: p.color,
          medals: p.medals,
          rackCount: p.rack.length,
          rack: showRack
            ? p.rack
            : p.rack.map((t, i) => ({ hidden: true, frozen: !!t.frozen, uid: `hidden_${p.index}_${i}` })),
          reserveCount: p.reserve.length,
          discard: p.discard,
          removedCount: p.removedCount,
        };
      }),
      logs: this.logs,
    };
  }
}


// Tactical AI for Toy Battle (easy / normal / hard)

function bfsDistanceToEnemyHQ(engine, playerIdx) {
  const opp = 1 - playerIdx;
  const dist = new Map();
  const q = [];
  for (const b of engine.terrain.bases) {
    if (b.hq === opp) {
      dist.set(b.id, 0);
      q.push(b.id);
    }
  }
  while (q.length > 0) {
    const cur = q.shift();
    const d = dist.get(cur);
    for (const nb of engine.adj.get(cur) || []) {
      if (!dist.has(nb)) {
        dist.set(nb, d + 1);
        q.push(nb);
      }
    }
  }
  return dist;
}

function evaluateBoard(engine, aiIdx) {
  const oppIdx = 1 - aiIdx;
  if (engine.winner === aiIdx) return 100000;
  if (engine.winner === oppIdx) return -100000;

  let score = 0;
  const me = engine.players[aiIdx];
  const opp = engine.players[oppIdx];

  // 1. Medals (huge priority, scales as closer to target)
  const target = engine.terrain.targetMedals;
  score += (me.medals - opp.medals) * 850;
  if (me.medals >= target - 1) score += 700;
  if (opp.medals >= target - 1) score -= 750;

  // 2. Supply networks & HQ threat!
  const myNet = engine.getSupplyNetwork(aiIdx);
  const oppNet = engine.getSupplyNetwork(oppIdx);

  // Check if enemy can capture OUR HQ right now!
  const myHQs = engine.terrain.bases.filter((b) => b.hq === aiIdx).map((b) => b.id);
  const oppHQs = engine.terrain.bases.filter((b) => b.hq === oppIdx).map((b) => b.id);

  const oppThreatensMyHQ = myHQs.some((id) => oppNet.reachable.has(id));
  const iThreatenOppHQ = oppHQs.some((id) => myNet.reachable.has(id));

  // If it's opponent's turn and they threaten our HQ and have >=1 tile in rack -> HUGE danger!
  if (oppThreatensMyHQ && opp.rack.length > 0) {
    score -= engine.currentPlayer === oppIdx ? 9500 : 1200;
  }
  if (iThreatenOppHQ && me.rack.length > 0) {
    score += engine.currentPlayer === aiIdx ? 2500 : 850;
  }

  // 3. Region progress
  for (const r of engine.regions) {
    if (r.claimedBy !== -1) continue;
    let mine = 0;
    let theirs = 0;
    for (const bid of r.bases) {
      const ctrl = engine.getController(bid);
      if (ctrl === aiIdx) mine++;
      else if (ctrl === oppIdx) theirs++;
    }
    const n = r.bases.length;
    if (theirs === 0 && mine > 0) {
      score += mine * 36 * r.medals;
      if (mine === n - 1) score += 170 * r.medals;
    } else if (mine === 0 && theirs > 0) {
      score -= theirs * 40 * r.medals;
      if (theirs === n - 1) score -= 210 * r.medals;
    } else {
      score += (mine - theirs) * 18 * r.medals;
    }
  }

  // 4. Connected territory, strength, and HQ advance
  const distToOppHQ = bfsDistanceToEnemyHQ(engine, aiIdx);
  const distToMyHQ = bfsDistanceToEnemyHQ(engine, oppIdx);

  for (const b of engine.terrain.bases) {
    if (b.hq !== undefined) continue;
    const top = engine.getTopTile(b.id);
    if (!top) continue;
    const valScore = top.typeId === 0 ? 3.5 : top.typeId;
    if (top.owner === aiIdx) {
      const connected = myNet.ownedConnected.has(b.id);
      score += connected ? 55 : 15;
      score += valScore * 6;
      const d = distToOppHQ.get(b.id) ?? 5;
      if (connected) score += Math.max(0, 6 - d) * 18;
    } else {
      const connected = oppNet.ownedConnected.has(b.id);
      score -= connected ? 55 : 15;
      score -= valScore * 6;
      const d = distToMyHQ.get(b.id) ?? 5;
      if (connected) score -= Math.max(0, 6 - d) * 20;
    }
  }

  // 5. Card economy & quality
  const handQuality = (rack) =>
    rack.reduce((sum, t) => sum + (t.typeId === 0 ? 7.5 : t.typeId === 7 ? 7 : t.typeId === 2 ? 6.5 : t.typeId === 4 ? 6 : t.typeId === 3 ? 5.8 : t.typeId === 6 ? 6.2 : 5), 0);

  score += (me.rack.length - opp.rack.length) * 32;
  score += (handQuality(me.rack) - handQuality(opp.rack)) * 6;
  score += (me.reserve.length - opp.reserve.length) * 12;

  return score;
}

function chooseBestPending(engine, aiIdx, difficulty) {
  const pend = engine.pending;
  if (!pend || pend.player !== aiIdx) return null;

  const candidates = [];

  if (pend.type === 'capn_extra_place') {
    const placements = engine.getAllLegalPlacements(aiIdx);
    for (const mv of placements) {
      const sim = engine.clone();
      const res = sim.actionPlace(aiIdx, mv.tileUid, mv.baseId);
      if (res.ok) {
        candidates.push({ action: { kind: 'place', tileUid: mv.tileUid, baseId: mv.baseId }, score: evaluateBoard(sim, aiIdx) });
      }
    }
    const simSkip = engine.clone();
    simSkip.actionResolvePending(aiIdx, { skip: true });
    candidates.push({ action: { kind: 'resolve', payload: { skip: true } }, score: evaluateBoard(simSkip, aiIdx) - 10 });
  } else if (pend.type === 'jumbo_discard' || pend.type === 'castle_recall' || pend.type === 'volcano_push_dest') {
    for (const baseId of pend.targets) {
      const sim = engine.clone();
      const res = sim.actionResolvePending(aiIdx, { baseId });
      if (res.ok) {
        candidates.push({ action: { kind: 'resolve', payload: { baseId } }, score: evaluateBoard(sim, aiIdx) });
      }
    }
    const simSkip = engine.clone();
    simSkip.actionResolvePending(aiIdx, { skip: true });
    candidates.push({ action: { kind: 'resolve', payload: { skip: true } }, score: evaluateBoard(simSkip, aiIdx) });
  } else if (pend.type === 'volcano_push_pick') {
    for (const fromBaseId of pend.targets) {
      const sim1 = engine.clone();
      sim1.actionResolvePending(aiIdx, { baseId: fromBaseId });
      let bestDestScore = -999999;
      if (sim1.pending && sim1.pending.type === 'volcano_push_dest') {
        for (const destId of sim1.pending.targets) {
          const sim2 = sim1.clone();
          sim2.actionResolvePending(aiIdx, { baseId: destId });
          bestDestScore = Math.max(bestDestScore, evaluateBoard(sim2, aiIdx));
        }
      }
      candidates.push({ action: { kind: 'resolve', payload: { baseId: fromBaseId } }, score: bestDestScore });
    }
    const simSkip = engine.clone();
    simSkip.actionResolvePending(aiIdx, { skip: true });
    candidates.push({ action: { kind: 'resolve', payload: { skip: true } }, score: evaluateBoard(simSkip, aiIdx) });
  } else if (pend.type === 'cemetery_revive') {
    const disc = engine.players[aiIdx].discard;
    for (const t of disc) {
      const sim = engine.clone();
      sim.actionResolvePending(aiIdx, { tileUid: t.uid });
      candidates.push({ action: { kind: 'resolve', payload: { tileUid: t.uid } }, score: evaluateBoard(sim, aiIdx) });
    }
    const simSkip = engine.clone();
    simSkip.actionResolvePending(aiIdx, { skip: true });
    candidates.push({ action: { kind: 'resolve', payload: { skip: true } }, score: evaluateBoard(simSkip, aiIdx) });
  }

  candidates.sort((a, b) => b.score - a.score);
  if (difficulty === 'easy' && candidates.length > 1 && Math.random() < 0.35) {
    return candidates[1].action;
  }
  return candidates[0]?.action || { kind: 'resolve', payload: { skip: true } };
}

function chooseAIMove(engine, aiIdx, difficulty = 'normal') {
  if (engine.winner !== -1) return null;
  if (engine.pending) {
    if (engine.pending.player === aiIdx) {
      return chooseBestPending(engine, aiIdx, difficulty);
    }
    return null;
  }
  if (engine.currentPlayer !== aiIdx) return null;

  const candidates = [];

  // Option A: Draw 2
  if (engine.canDraw(aiIdx)) {
    const sim = engine.clone();
    sim.actionDraw(aiIdx);
    let sc = evaluateBoard(sim, aiIdx);
    // Encourage drawing when hand is small (<= 2)
    if (engine.players[aiIdx].rack.length <= 2) sc += 120;
    else if (engine.players[aiIdx].rack.length <= 3) sc += 45;
    candidates.push({ action: { kind: 'draw' }, score: sc });
  }

  // Option B: Place 1 troop (deduplicate identical typeId in rack to save CPU)
  const seenTypes = new Set();
  const placements = engine.getAllLegalPlacements(aiIdx);

  for (const mv of placements) {
    const key = `${mv.typeId}_${mv.baseId}`;
    if (seenTypes.has(key)) continue;
    seenTypes.add(key);

    const sim = engine.clone();
    const prevTop = sim.getTopTile(mv.baseId);
    const res = sim.actionPlace(aiIdx, mv.tileUid, mv.baseId);
    if (!res.ok) continue;

    // If this triggers a pending effect for AI, greedily resolve it in simulation!
    let guard = 0;
    while (sim.winner === -1 && sim.pending && sim.pending.player === aiIdx && guard < 3) {
      guard++;
      const sub = chooseBestPending(sim, aiIdx, 'hard');
      if (!sub) break;
      if (sub.kind === 'place') sim.actionPlace(aiIdx, sub.tileUid, sub.baseId);
      else sim.actionResolvePending(aiIdx, sub.payload);
    }

    let sc = evaluateBoard(sim, aiIdx);

    // Tactical finesse adjustments:
    // Don't waste Kwak (0) on empty or low-value base when not winning
    if (sim.winner === -1) {
      if (mv.typeId === 0) {
        if (!prevTop) sc -= 110;
        else if (prevTop.owner !== aiIdx && prevTop.typeId >= 6) sc += 130; // great snipe!
        else if (prevTop.owner !== aiIdx && prevTop.typeId <= 3) sc -= 55;
      }
      if (mv.typeId === 7 && !prevTop) {
        sc -= 40; // slightly prefer saving 7 for frontline clash
      }
    }

    // Hard AI: 1-ply opponent win-threat lookahead (avoid giving opponent an instant HQ or medal win!)
    if (difficulty === 'hard' && sim.winner === -1 && sim.currentPlayer === 1 - aiIdx) {
      const oppIdx = 1 - aiIdx;
      const oppMoves = sim.getAllLegalPlacements(oppIdx);
      const seenOpp = new Set();
      let oppCanInstantWin = false;
      for (const om of oppMoves) {
        const ok = `${om.typeId}_${om.baseId}`;
        if (seenOpp.has(ok)) continue;
        seenOpp.add(ok);
        const sim2 = sim.clone();
        sim2.actionPlace(oppIdx, om.tileUid, om.baseId);
        if (sim2.winner === oppIdx) {
          oppCanInstantWin = true;
          break;
        }
      }
      if (oppCanInstantWin) sc -= 8000;
    }

    // Add small randomness based on difficulty
    const noise = difficulty === 'easy' ? (Math.random() - 0.5) * 260 : difficulty === 'normal' ? (Math.random() - 0.5) * 45 : (Math.random() - 0.5) * 8;
    candidates.push({ action: { kind: 'place', tileUid: mv.tileUid, baseId: mv.baseId }, score: sc + noise });
  }

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.score - a.score);

  if (difficulty === 'easy' && candidates.length >= 3) {
    const pick = Math.floor(Math.random() * Math.min(3, candidates.length));
    return candidates[pick].action;
  }
  return candidates[0].action;
}


global.ToyBattleCore = {
  TROOP_TYPES,
  TROOP_ORDER,
  RULES,
  TERRAINS,
  getTerrainById,
  ToyBattleEngine,
  chooseAIMove,
};
})(window);
