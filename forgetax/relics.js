/* ForgeTax 2D · Authentic 42-Relic Synergy Catalog (Design Reference Architecture)
 *
 * Design Pillars mirrored from original ForgeTax:
 *  1. ticket   - Direct 1,000-ticket pool manipulation & outcome conversion
 *  2. damage   - Negative-feedback inversion (Damage charges protection, value & reverse-leveling)
 *  3. hold     - Hold accumulation engines (Hold charges Great leaps, Frenzy & safety)
 *  4. protect  - Break prevention & Break Inheritance (including Broken Holy Sword + Dawn Scabbard fusion)
 *  5. frenzy   - Frenzy window scaling & extension
 *  6. economy  - Base value, flat bonuses & exponential relic multipliers (drives scientific-notation scaling)
 */

const RARITY_META = {
  common:    { id: 'common',    label: '普通', color: '#94a3b8', bg: 'rgba(148,163,184,0.14)', border: 'rgba(148,163,184,0.38)' },
  rare:      { id: 'rare',      label: '稀有', color: '#60a5fa', bg: 'rgba(96,165,250,0.15)',  border: 'rgba(96,165,250,0.5)' },
  legendary: { id: 'legendary', label: '传说', color: '#facc15', bg: 'rgba(250,204,21,0.16)',  border: 'rgba(250,204,21,0.65)' },
};

const RELIC_ARCHETYPES = {
  ticket:  { label: '票池改命', icon: '🎯' },
  damage:  { label: '受损引擎', icon: '🔄' },
  hold:    { label: '维持蓄力', icon: '⏸️' },
  protect: { label: '保底继承', icon: '🛡️' },
  frenzy:  { label: '入神爆发', icon: '🔥' },
  economy: { label: '经济指数', icon: '💰' },
};

const RELICS = [
  // ==================== 1. TICKET POOL MODIFIERS (9) ====================
  {
    id: 'bent_nail', name: '弯钉', en: 'Bent Nail', icon: '🔩',
    rarity: 'common', archetype: 'ticket', cost: 140,
    desc: '向铁砧 1000 票池注入 +45 成功票，直接拉高成功占比并稀释碎裂率。',
  },
  {
    id: 'blunt_mallet', name: '钝木槌', en: 'Blunt Mallet', icon: '🔨',
    rarity: 'common', archetype: 'ticket', cost: 180,
    desc: '将铁砧池中 25% 的「⬇️受损」票直接转化为「✅成功」票。',
  },
  {
    id: 'double_knot', name: '双结绳', en: 'Double Knot', icon: '🪢',
    rarity: 'common', archetype: 'ticket', cost: 180,
    desc: '将铁砧池中 30% 的「⏸️维持」票直接转化为「✅成功」票。',
  },
  {
    id: 'black_knot', name: '黑结', en: 'Black Knot', icon: '🖤',
    rarity: 'common', archetype: 'ticket', cost: 220,
    desc: '所有武器的基础「💀碎裂」票数乘算 -15%。',
  },
  {
    id: 'bronze_cog', name: '青铜齿轮', en: 'Bronze Cog', icon: '⚙️',
    rarity: 'rare', archetype: 'ticket', cost: 340,
    desc: '同一把武器每触发 2 次「✅成功」，永久为本武器额外注入 +28 成功票（可叠加）。',
  },
  {
    id: 'first_brand', name: '初锻烙印', en: 'First Brand', icon: '🔖',
    rarity: 'rare', archetype: 'ticket', cost: 360,
    desc: '每把武器的第 1 锤若抽到「✅成功」或「⭐大成功」，额外直接 +2 强化等级！',
  },
  {
    id: 'dragonscale_tongs', name: '龙鳞铁钳', en: 'Dragonscale Tongs', icon: '🗜️',
    rarity: 'rare', archetype: 'ticket', cost: 420,
    desc: '当武器强化等级 ≥ +6 时，「💀碎裂」票数乘算大幅 -35%。',
  },
  {
    id: 'golden_nail', name: '黄金钉', en: 'Golden Nail', icon: '✨',
    rarity: 'legendary', archetype: 'ticket', cost: 720,
    desc: '向铁砧池注入 +45「⭐大成功」票，且大成功品质倍率额外 +0.25。',
  },
  {
    id: 'thrice_crown', name: '三锻王冠', en: 'Thrice-Forged Crown', icon: '👑',
    rarity: 'legendary', archetype: 'ticket', cost: 880,
    desc: '触发「✅成功」或「⭐大成功」时，有 35% 概率额外再升 +1 强化等级。',
  },

  // ==================== 2. DAMAGE ENGINE (7) ====================
  {
    id: 'patched_apron', name: '补丁围裙', en: 'Patched Apron', icon: '🥋',
    rarity: 'common', archetype: 'damage', cost: 160,
    desc: '每次触发「⬇️受损」，为当前武器永久追加 +300 G 附加估值！',
  },
  {
    id: 'cracked_splice', name: '裂纹接缝', en: 'Cracked Splice', icon: '🩹',
    rarity: 'common', archetype: 'damage', cost: 220,
    desc: '每次触发「⬇️受损」，本武器「💀碎裂」票数乘算 -15%（单剑最高减免 60%）。',
  },
  {
    id: 'blind_die', name: '盲眼骰子', en: 'Blind Die', icon: '🎲',
    rarity: 'rare', archetype: 'damage', cost: 360,
    desc: '每次触发「⬇️受损」或「⏸️维持」，下一锤的「⭐大成功」票数翻倍至 ×2.2！',
  },
  {
    id: 'scarred_anvil', name: '伤痕铁砧', en: 'Scarred Anvil', icon: '🪨',
    rarity: 'rare', archetype: 'damage', cost: 400,
    desc: '当前武器每承受 1 次「⬇️受损」，最终结算估值乘算 +25%（可无限叠加）。',
  },
  {
    id: 'iron_nerve', name: '钢铁神经', en: 'Iron Nerve', icon: '⚡',
    rarity: 'rare', archetype: 'damage', cost: 440,
    desc: '在碎裂率 ≥ 20% 的高压下成功挥锤（未碎且非受损），额外获得 +1 强化等级！',
  },
  {
    id: 'unbroken_oath', name: '不破誓言', en: 'Unbroken Oath', icon: '📜',
    rarity: 'legendary', archetype: 'damage', cost: 780,
    desc: '触发「⬇️受损」时，70% 概率不降反升（改为 +1 级），且仍触发所有受损联动！',
  },
  {
    id: 'giants_spine', name: '巨人脊骨', en: "Giant's Spine", icon: '🦴',
    rarity: 'legendary', archetype: 'damage', cost: 920,
    desc: '累计触发 3 次「⬇️受损」后充能完毕，自动将下一次「💀碎裂」转化为「⬇️受损」保命！',
  },

  // ==================== 3. HOLD ENGINE (5) ====================
  {
    id: 'steady_bellows', name: '稳态风箱', en: 'Steady Bellows', icon: '🌬️',
    rarity: 'common', archetype: 'hold', cost: 170,
    desc: '触发「⏸️维持」时，额外获得 +1 点入神充能（单次维持共充 2 点）。',
  },
  {
    id: 'patience_stone', name: '耐心砥石', en: 'Patience Stone', icon: '🪨',
    rarity: 'common', archetype: 'hold', cost: 200,
    desc: '触发「⏸️维持」时，本武器「💀碎裂」票数乘算 -12%（可叠加）。',
  },
  {
    id: 'sleeping_ember', name: '沉睡余烬', en: 'Sleeping Ember', icon: '🔥',
    rarity: 'rare', archetype: 'hold', cost: 420,
    desc: '触发「⏸️维持」时，有 70% 概率直接强化 +1 级（且仍计为维持触发）！',
  },
  {
    id: 'sealed_heart', name: '封印之心', en: 'Sealed Heart', icon: '💜',
    rarity: 'rare', archetype: 'hold', cost: 460,
    desc: '每次触发「⏸️维持」积攒 +1 层蓄力（最多 4 层），下一次「⭐大成功」释放并额外多升对应等级！',
  },
  {
    id: 'wax_effigy', name: '蜡像偶', en: 'Wax Effigy', icon: '🕯️',
    rarity: 'rare', archetype: 'hold', cost: 480,
    desc: '同一把武器连续两次抽到相同结果时，品质倍率立即 ×1.35！',
  },

  // ==================== 4. BREAK PROTECTION & INHERITANCE (8) ====================
  {
    id: 'wirebound_scabbard', name: '铁丝剑鞘', en: 'Wirebound Scabbard', icon: '🧵',
    rarity: 'common', archetype: 'protect', cost: 210,
    desc: '每轮纳贡周期（及决战中）自动免费抵挡第 1 次「💀碎裂」，改为安全维持。',
  },
  {
    id: 'quench_oil', name: '淬火秘油', en: 'Quench Oil', icon: '🧪',
    rarity: 'common', archetype: 'protect', cost: 230,
    desc: '点击「回炉加热」使本武器「💀碎裂」票数乘算 -30%，且赐予 1 层防碎护盾。',
  },
  {
    id: 'ash_sieve', name: '灰筛', en: 'Ash Sieve', icon: '🧺',
    rarity: 'common', archetype: 'protect', cost: 200,
    desc: '每当有武器碎裂，直接发放 +500 金币抚恤，并将碎前 25% 估值折算进贡台。',
  },
  {
    id: 'phoenix_ash', name: '凤凰灰烬', en: 'Phoenix Ash', icon: '🪶',
    rarity: 'rare', archetype: 'protect', cost: 460,
    desc: '每把武器可免除 1 次「💀碎裂」，代价是当前武器品质估值降低 35%（原版机制）。',
  },
  {
    id: 'broken_holy_sword', name: '断圣剑', en: 'Broken Holy Sword', icon: '🗡️',
    rarity: 'rare', archetype: 'protect', cost: 520,
    desc: '武器碎裂时，将碎前 30% 强化等级存入铁砧，直接继承给下一把新开炉武器！（可与破晓剑鞘合体）',
  },
  {
    id: 'dawn_scabbard', name: '破晓剑鞘', en: 'Dawn Scabbard', icon: '🌅',
    rarity: 'legendary', archetype: 'protect', cost: 820,
    desc: '武器碎裂时继承 40% 等级；与「断圣剑」同时拥有时合体为【破晓重铸圣剑】：继承率 75% 且新剑品质 ×1.5！',
  },
  {
    id: 'unyielding_stone', name: '不屈基石', en: 'Unyielding Cornerstone', icon: '🧱',
    rarity: 'legendary', archetype: 'protect', cost: 860,
    desc: '每当遭遇「💀碎裂」时，有 50% 概率强制保住武器并转为「⏸️维持」！',
  },
  {
    id: 'eternal_seed', name: '永恒之种', en: 'Eternal Seed', icon: '🌱',
    rarity: 'legendary', archetype: 'protect', cost: 760,
    desc: '每把新武器自带 +1 层防碎护盾；若锻造世界树系，额外再 +1 层护盾且基础值 ×1.35！',
  },

  // ==================== 5. FRENZY ENGINE (6) ====================
  {
    id: 'bell_collar', name: '铃铛项圈', en: 'Bell Collar', icon: '🔔',
    rarity: 'common', archetype: 'frenzy', cost: 240,
    desc: '入神（Frenzy）状态期间，每次挥锤使当前武器品质倍率永久 ×1.15！',
  },
  {
    id: 'frenzy_bellows', name: '狂热风箱', en: 'Frenzy Bellows', icon: '💨',
    rarity: 'rare', archetype: 'frenzy', cost: 420,
    desc: '入神触发所需充能从 10 次降至 7 次，且每次入神持续次数 +2。',
  },
  {
    id: 'possessed_bellows', name: '附魔风箱', en: 'Possessed Bellows', icon: '👻',
    rarity: 'rare', archetype: 'frenzy', cost: 460,
    desc: '入神状态期间，「⭐大成功」票数权重直接翻倍（×2.0）！',
  },
  {
    id: 'ember_heart', name: '余烬之心', en: 'Ember Heart', icon: '❤️‍🔥',
    rarity: 'rare', archetype: 'frenzy', cost: 480,
    desc: '进入入神状态的瞬间，当前武器立即免费 +1 级并恢复至 🔥白热！',
  },
  {
    id: 'glass_hourglass', name: '玻璃沙漏', en: 'Glass Hourglass', icon: '⏳',
    rarity: 'legendary', archetype: 'frenzy', cost: 840,
    desc: '入神状态期间触发「⭐大成功」时，额外狂飙 +3 强化等级（单锤直跳 +5 级）！',
  },
  {
    id: 'undying_wick', name: '不灭灯芯', en: 'Undying Wick', icon: '🕯️',
    rarity: 'legendary', archetype: 'frenzy', cost: 900,
    desc: '入神期间每次抽到「⭐大成功」，入神剩余次数 +1（单剑最多延长 3 次）！',
  },

  // ==================== 6. ECONOMY & EXPONENTIAL SCALING (7) ====================
  {
    id: 'charcoal_pouch', name: '木炭袋', en: 'Charcoal Pouch', icon: '🛍️',
    rarity: 'common', archetype: 'economy', cost: 160,
    desc: '每把新武器的初始基础价值 +80 G（所有等级与品质倍率均可放大此值）。',
  },
  {
    id: 'inspection_stamp', name: '检验印章', en: 'Inspection Stamp', icon: '💮',
    rarity: 'common', archetype: 'economy', cost: 190,
    desc: '每次触发「✅成功」或「⭐大成功」，为当前武器追加 +120 G 附加估值。',
  },
  {
    id: 'royal_change', name: '王室找零', en: 'Royal Change', icon: '🪙',
    rarity: 'common', archetype: 'economy', cost: 240,
    desc: '每轮纳贡达标额外返还目标 25% 金币，且遗物售货机需求价值 -20%。',
  },
  {
    id: 'refined_ore', name: '精炼秘银', en: 'Refined Mithril', icon: '💎',
    rarity: 'rare', archetype: 'economy', cost: 380,
    desc: '每把新武器的初始基础价值直接翻倍（×2.0）。',
  },
  {
    id: 'tax_tally', name: '税单记账本', en: 'Tax Tally', icon: '📒',
    rarity: 'rare', archetype: 'economy', cost: 420,
    desc: '所有摆上贡台的武器估值与斩龙决战伤害 +40%。',
  },
  {
    id: 'undertaker_ledger', name: '掘墓账本', en: "Undertaker's Ledger", icon: '⚰️',
    rarity: 'rare', archetype: 'economy', cost: 440,
    desc: '本局每累计碎裂过 1 把武器，所有武器最终估值永久 ×1.12（越碎越富！）。',
  },
  {
    id: 'slayer_soul', name: '弑龙之魂', en: 'Dragonslayer Soul', icon: '🐉',
    rarity: 'legendary', archetype: 'economy', cost: 1100,
    desc: '你每拥有 1 件遗物，所有锻造出的武器最终估值与斩龙伤害乘算 ×1.18（指数爆发核心）！',
  },
];
