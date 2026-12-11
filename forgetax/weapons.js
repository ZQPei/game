/* ForgeTax 2D · Multi-Material Weapon Families & 52 Distinct 2D SVG Forms */

const MATERIALS = {
  iron: {
    id: 'iron',
    name: '粗铁坯',
    shortName: '铁坯',
    icon: '⚔️',
    baseMult: 1.0,
    priceMult: 1.0,
    family: 'iron',
    trait: '+6 级时 50% 进化为「要塞重铁系」或「圣剑系」',
  },
  branch: {
    id: 'branch',
    name: '枯落树枝',
    shortName: '树枝',
    icon: '🌿',
    baseMult: 1.35,
    priceMult: 1.45,
    family: 'world_tree',
    trait: '基础值 ×1.35 · 自带 1 层护盾 · +6 以上斩龙回复 1 ❤️',
  },
  nail: {
    id: 'nail',
    name: '生锈棺材钉',
    shortName: '棺材钉',
    icon: '⚰️',
    baseMult: 1.6,
    priceMult: 1.65,
    family: 'funerary',
    trait: '基础值 ×1.6 · 大成功权重 +30% · 斩龙伤害 +25%',
  },
  fish: {
    id: 'fish',
    name: '冰冻咸鱼干',
    shortName: '咸鱼干',
    icon: '🐟',
    baseMult: 1.5,
    priceMult: 1.55,
    family: 'fish',
    trait: '基础值 ×1.5 · 碎裂权重乘算 -15% · 彩蛋深海进化线',
  },
};

const FAMILY_META = {
  iron:       { id: 'iron',       name: '基础铁剑',   icon: '⚔️', badgeColor: '#94a3b8' },
  citadel:    { id: 'citadel',    name: '要塞重铁系', icon: '🏰', badgeColor: '#fb923c' },
  holy:       { id: 'holy',       name: '圣剑系',     icon: '✨', badgeColor: '#fde047' },
  world_tree: { id: 'world_tree', name: '世界树系',   icon: '🌿', badgeColor: '#4ade80' },
  funerary:   { id: 'funerary',   name: '冥葬墓地系', icon: '⚰️', badgeColor: '#c084fc' },
  fish:       { id: 'fish',       name: '深海彩蛋系', icon: '🐟', badgeColor: '#38bdf8' },
};

// 52 Distinct Weapon Forms across 6 Families (evolves every +2 levels!)
const WEAPON_FORMS = {
  iron: [
    { id: 'iron_0', minLevel: 0, name: '磨损铁剑',     art: 'sword_worn',   color: '#94a3b8', glow: '#64748b', flavor: '刚出炉的铁胚，满是锤印，一切奇迹的起点。' },
    { id: 'iron_2', minLevel: 2, name: '精炼铁剑',     art: 'sword_basic',  color: '#cbd5e1', glow: '#94a3b8', flavor: '初具剑形，挥起来总算不那么硌手了。' },
    { id: 'iron_4', minLevel: 4, name: '像样的精钢剑', art: 'sword_steel',  color: '#60a5fa', glow: '#3b82f6', flavor: '寒光初现，再往上敲就要觉醒特殊派系了！' },
  ],
  citadel: [
    { id: 'cit_6',  minLevel: 6,  name: '厚重铁剑',           art: 'cit_thick',    color: '#94a3b8', glow: '#64748b', flavor: '比起切开敌人，更擅长直接把人拍扁。' },
    { id: 'cit_8',  minLevel: 8,  name: '便携式铁门',         art: 'cit_door',     color: '#78716c', glow: '#a8a29e', flavor: '敲着敲着把门把手都敲出来了，巨龙表示很迷惑。' },
    { id: 'cit_10', minLevel: 10, name: '愤怒的铁块',         art: 'cit_angry',    color: '#fb923c', glow: '#dc2626', flavor: '一块散发暴躁气息的巨型生铁，仿佛随时要咬人。' },
    { id: 'cit_12', minLevel: 12, name: '嗜咬锯刃',           art: 'cit_saw',      color: '#f97316', glow: '#ea580c', flavor: '不知道为什么铁砧能敲出链锯齿，但它卖价极高。' },
    { id: 'cit_14', minLevel: 14, name: '魔力碎片巨刃',       art: 'cit_shard',    color: '#a78bfa', glow: '#7c3aed', flavor: '嵌入了火山晶核的巨剑，隐约嗡鸣。' },
    { id: 'cit_16', minLevel: 16, name: '觉醒重刃',           art: 'cit_awaken',   color: '#fb7185', glow: '#e11d48', flavor: '钢铁觉醒了自我意识，剑身浮现炽烈熔纹。' },
    { id: 'cit_18', minLevel: 18, name: '这把大剑有点不对劲', art: 'cit_weird',    color: '#f43f5e', glow: '#be123c', flavor: '宽到离谱、重到离谱，剑身上还长出了监视之眼。' },
    { id: 'cit_20', minLevel: 20, name: '裂陆铁要塞',         art: 'cit_fortress', color: '#facc15', glow: '#ea580c', flavor: '你literally把整座钢铁城堡锻在了剑柄上！' },
  ],
  holy: [
    { id: 'holy_6',  minLevel: 6,  name: '光缚银剑',       art: 'holy_silver',  color: '#e2e8f0', glow: '#38bdf8', flavor: '缠绕微弱圣光的白银长剑，令龙鳞微颤。' },
    { id: 'holy_8',  minLevel: 8,  name: '祝福之刃',       art: 'holy_blessed', color: '#bae6fd', glow: '#60a5fa', flavor: '仿佛听见了远方圣堂的祈祷声。' },
    { id: 'holy_10', minLevel: 10, name: '破晓之刃',       art: 'holy_dawn',    color: '#fde68a', glow: '#f59e0b', flavor: '第一缕晨光凝聚于锋刃之上。' },
    { id: 'holy_12', minLevel: 12, name: '骑士誓约剑',     art: 'holy_oath',    color: '#fef08a', glow: '#eab308', flavor: '剑格化作黄金双翼，象征不屈誓言。' },
    { id: 'holy_14', minLevel: 14, name: '王者之剑',       art: 'holy_king',    color: '#facc15', glow: '#f97316', flavor: '唯有真正的铸剑之王方能举起此剑。' },
    { id: 'holy_16', minLevel: 16, name: '晨曦圣裁剑',     art: 'holy_judge',   color: '#fef9c3', glow: '#f59e0b', flavor: '审判贪婪与黑暗的辉煌圣剑。' },
    { id: 'holy_18', minLevel: 18, name: '炽天使圣光剑',   art: 'holy_seraph',  color: '#ffffff', glow: '#facc15', flavor: '六翼圣光环绕剑身，亮得铁匠铺不用点灯。' },
    { id: 'holy_20', minLevel: 20, name: '誓约胜利之剑 · Excalibur', art: 'holy_excalibur', color: '#fef9c3', glow: '#f59e0b', flavor: '传说中的终极圣剑，一击足以劈开龙巢天穹！' },
  ],
  world_tree: [
    { id: 'wt_0',  minLevel: 0,  name: '枯落树枝',         art: 'wt_twig',      color: '#a16207', glow: '#78350f', flavor: '从后院捡来的干树枝，真能拿来打铁吗？' },
    { id: 'wt_2',  minLevel: 2,  name: '意外结实的树枝',   art: 'wt_sturdy',    color: '#b45309', glow: '#65a30d', flavor: '敲了两锤竟然没断，还冒出了一片嫩芽。' },
    { id: 'wt_4',  minLevel: 4,  name: '死活敲不断的木棒', art: 'wt_club',      color: '#92400e', glow: '#84cc16', flavor: '铁锤震得手麻，木棒反而越敲越硬。' },
    { id: 'wt_6',  minLevel: 6,  name: '大器晚成的开花木棒', art: 'wt_bloom',   color: '#84cc16', glow: '#f472b6', flavor: '在熔炉高温下奇迹般绽放出了粉色花朵！' },
    { id: 'wt_8',  minLevel: 8,  name: '蠢蠢欲动的种子',   art: 'wt_seed',      color: '#4ade80', glow: '#16a34a', flavor: '木棒顶端孕育出了一枚脉动的翡翠神种。' },
    { id: 'wt_10', minLevel: 10, name: '这曾经是根树枝',   art: 'wt_was_branch',color: '#22c55e', glow: '#15803d', flavor: '藤蔓与叶刃交织，谁还看得出它曾是枯枝？' },
    { id: 'wt_12', minLevel: 12, name: '花蕾里的森林',     art: 'wt_bud',       color: '#34d399', glow: '#059669', flavor: '每一片花瓣中都倒映着一整片翠绿林海。' },
    { id: 'wt_14', minLevel: 14, name: '千年古树',         art: 'wt_ancient',   color: '#10b981', glow: '#facc15', flavor: '盘根错节的古树剑身，散发厚重的生命威压。' },
    { id: 'wt_16', minLevel: 16, name: '源泉之树',         art: 'wt_spring',    color: '#2dd4bf', glow: '#0ea5e9', flavor: '生命之泉顺着树干流淌，连龙焰也难以焚毁。' },
    { id: 'wt_18', minLevel: 18, name: '支撑世界之树',     art: 'wt_world',     color: '#4ade80', glow: '#fde047', flavor: '枝叶间托起浮空群岛，铁砧差点承受不住。' },
    { id: 'wt_20', minLevel: 20, name: '世界树 · 尤克特拉希尔', art: 'wt_yggdrasil', color: '#86efac', glow: '#facc15', flavor: '贯穿九界的宇宙神树，挥动之间星辰叶落！' },
  ],
  funerary: [
    { id: 'fn_0',  minLevel: 0,  name: '生锈棺材钉',     art: 'fn_nail',      color: '#78716c', glow: '#57534e', flavor: '一枚阴森森的弯锈铁钉，摸上去冰凉刺骨。' },
    { id: 'fn_2',  minLevel: 2,  name: '裹尸布墓刀',     art: 'fn_knife',     color: '#d6d3d1', glow: '#7c3aed', flavor: '缠满泛黄绷带的短刃，散发淡淡檀香。' },
    { id: 'fn_4',  minLevel: 4,  name: '掘墓铁铲',       art: 'fn_shovel',    color: '#94a3b8', glow: '#6366f1', flavor: '挖坑埋龙两不误的实用专业铁铲。' },
    { id: 'fn_6',  minLevel: 6,  name: '断碑大剑',       art: 'fn_tombstone', color: '#a8a29e', glow: '#8b5cf6', flavor: '把整块刻着 RIP 的石碑安上了剑柄。' },
    { id: 'fn_8',  minLevel: 8,  name: '棺材板巨剑',     art: 'fn_coffin',    color: '#7c2d12', glow: '#a855f7', flavor: '牛顿和巨龙的棺材板都快按不住了！' },
    { id: 'fn_10', minLevel: 10, name: '唤魂丧钟',       art: 'fn_bell',      color: '#a78bfa', glow: '#6d28d9', flavor: '敲响时全铁匠铺的废铁都跟着轻颤。' },
    { id: 'fn_12', minLevel: 12, name: '游魂火炬',       art: 'fn_torch',     color: '#2dd4bf', glow: '#8b5cf6', flavor: '燃烧着幽蓝冥火的引导之炬。' },
    { id: 'fn_14', minLevel: 14, name: '守墓人死神镰刀', art: 'fn_scythe',    color: '#c084fc', glow: '#9333ea', flavor: '优雅而致命的弯月冥镰，专收巨龙性命。' },
    { id: 'fn_16', minLevel: 16, name: '连根拔起的坟墓', art: 'fn_grave',     color: '#a855f7', glow: '#ec4899', flavor: '连泥带碑整座拔起来当武器挥舞！' },
    { id: 'fn_18', minLevel: 18, name: '亡者墓园',       art: 'fn_cemetery',  color: '#e879f9', glow: '#7e22ce', flavor: '剑格化作墓园铁门，亡魂列阵随你冲锋。' },
    { id: 'fn_20', minLevel: 20, name: '冥界之钥',       art: 'fn_key',       color: '#f0abfc', glow: '#facc15', flavor: '开启冥府大门的终极神匙，连不朽巨龙都畏惧三分！' },
  ],
  fish: [
    { id: 'fs_0',  minLevel: 0,  name: '冰冻咸鱼干',       art: 'fs_sardine',    color: '#93c5fd', glow: '#3b82f6', flavor: '硬邦邦的咸鱼，闻起来还有点海风味。' },
    { id: 'fs_2',  minLevel: 2,  name: '冻硬的秋刀鱼',     art: 'fs_saury',      color: '#7dd3fc', glow: '#0284c7', flavor: '银亮细长，握在手里意外地像一把太刀。' },
    { id: 'fs_4',  minLevel: 4,  name: '寒霜鲭鱼棒',       art: 'fs_mackerel',   color: '#38bdf8', glow: '#0ea5e9', flavor: '表面结满冰晶，挥起来带阵阵冷风。' },
    { id: 'fs_6',  minLevel: 6,  name: '冰封大马哈鱼',     art: 'fs_salmon',     color: '#fb7185', glow: '#38bdf8', flavor: '通体粉红晶莹，巨龙看了都流口水。' },
    { id: 'fs_8',  minLevel: 8,  name: '冰冻金枪鱼',       art: 'fs_tuna',       color: '#38bdf8', glow: '#0284c7', flavor: '原版名场面彩蛋！敲着敲着它变成了顶级海鲜！' },
    { id: 'fs_10', minLevel: 10, name: '极光旗鱼枪',       art: 'fs_swordfish',  color: '#22d3ee', glow: '#818cf8', flavor: '天然自带刺剑长吻的深海极速猎手。' },
    { id: 'fs_12', minLevel: 12, name: '深海电鳗鞭刃',     art: 'fs_eel',        color: '#facc15', glow: '#38bdf8', flavor: '噼啪作响的高压雷电鳗，铁砧都带静电了。' },
    { id: 'fs_14', minLevel: 14, name: '寒冰巨齿鲨',       art: 'fs_shark',      color: '#60a5fa', glow: '#1d4ed8', flavor: '把史前巨鲨冻成冰雕扛在肩上挥舞。' },
    { id: 'fs_16', minLevel: 16, name: '沧海利维坦',       art: 'fs_leviathan',  color: '#2dd4bf', glow: '#0f766e', flavor: '深海霸主的凝缩形态，巨浪在剑刃翻涌。' },
    { id: 'fs_18', minLevel: 18, name: '星海鲲鹏剑',       art: 'fs_kunpeng',    color: '#c084fc', glow: '#38bdf8', flavor: '北冥有鱼，一锤化剑，横跨星河！' },
    { id: 'fs_20', minLevel: 20, name: '全宇宙最贵的剑鱼', art: 'fs_cosmic',     color: '#facc15', glow: '#f472b6', flavor: '全宇宙最贵的神鱼圣剑，估值突破天际！' },
  ],
};

// Flatten all 52 forms for Codex
const ALL_WEAPON_FORMS = [
  ...WEAPON_FORMS.iron.map((w) => ({ ...w, family: 'iron' })),
  ...WEAPON_FORMS.citadel.map((w) => ({ ...w, family: 'citadel' })),
  ...WEAPON_FORMS.holy.map((w) => ({ ...w, family: 'holy' })),
  ...WEAPON_FORMS.world_tree.map((w) => ({ ...w, family: 'world_tree' })),
  ...WEAPON_FORMS.funerary.map((w) => ({ ...w, family: 'funerary' })),
  ...WEAPON_FORMS.fish.map((w) => ({ ...w, family: 'fish' })),
];

function resolveWeaponForm(family, level) {
  let effectiveFamily = family || 'iron';
  if ((effectiveFamily === 'citadel' || effectiveFamily === 'holy') && level < 6) {
    effectiveFamily = 'iron';
  }
  const list = WEAPON_FORMS[effectiveFamily] || WEAPON_FORMS.iron;
  let matched = list[0];
  for (const form of list) {
    if (level >= form.minLevel) matched = form;
  }
  return { ...matched, family: effectiveFamily };
}

// Distinct 2D SVG Artwork Renderer for every archetype (works in both Anvil & Codex)
function renderWeaponArtSVG(form, compact = false) {
  const uid = `g_${form.id}_${compact ? 'c' : 'm'}`;
  const w = compact ? 150 : 290;
  const h = compact ? 64 : 112;
  const c = form.color || '#cbd5e1';
  const g = form.glow || '#64748b';
  const art = form.art;

  let body = '';

  // --- WORLD TREE FAMILY ---
  if (art === 'wt_twig' || art === 'wt_sturdy') {
    body = `
      <path d="M40 62 Q105 46 165 56 T245 44" stroke="${c}" stroke-width="${art === 'wt_twig' ? 7 : 11}" stroke-linecap="round" fill="none"/>
      <path d="M135 52 L162 32 M182 54 L206 72" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
      ${art === 'wt_sturdy' ? '<ellipse cx="166" cy="27" rx="11" ry="6" transform="rotate(-25 166 27)" fill="#84cc16"/>' : ''}
    `;
  } else if (art === 'wt_club' || art === 'wt_bloom') {
    body = `
      <path d="M44 58 L145 50 Q210 35 238 48 Q244 64 218 74 Q158 76 145 64 L44 64 Z" fill="${c}" stroke="#451a03" stroke-width="2.5"/>
      <circle cx="195" cy="52" r="4" fill="#451a03" opacity="0.5"/>
      ${art === 'wt_bloom' ? `
        <g>
          <circle cx="185" cy="37" r="9" fill="#f472b6"/><circle cx="185" cy="37" r="3.5" fill="#fef08a"/>
          <circle cx="222" cy="40" r="8" fill="#fb7185"/><circle cx="222" cy="40" r="3" fill="#fef08a"/>
          <circle cx="206" cy="70" r="7" fill="#f472b6"/><circle cx="206" cy="70" r="2.5" fill="#fef08a"/>
        </g>` : ''}
    `;
  } else if (art === 'wt_seed' || art === 'wt_was_branch' || art === 'wt_bud') {
    body = `
      <path d="M36 58 Q110 52 175 56" stroke="#78350f" stroke-width="10" stroke-linecap="round" fill="none"/>
      <path d="M168 56 Q200 22 252 56 Q200 90 168 56 Z" fill="${c}" stroke="${g}" stroke-width="2.5"/>
      <path d="M180 56 L236 56" stroke="#ecfccb" stroke-width="2.5"/>
      <circle cx="202" cy="56" r="9" fill="#fef08a" opacity="0.85"/>
    `;
  } else if (art.startsWith('wt_')) {
    // Ancient / Spring / World / Yggdrasil
    body = `
      <path d="M34 56 L120 56" stroke="#78350f" stroke-width="12" stroke-linecap="round"/>
      <path d="M106 34 L124 56 L106 78" stroke="${g}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <ellipse cx="195" cy="56" rx="68" ry="38" fill="${c}" opacity="0.28"/>
      <circle cx="165" cy="42" r="22" fill="${c}" stroke="${g}" stroke-width="2"/>
      <circle cx="205" cy="38" r="26" fill="${c}" stroke="${g}" stroke-width="2"/>
      <circle cx="236" cy="56" r="22" fill="${c}" stroke="${g}" stroke-width="2"/>
      <circle cx="195" cy="72" r="22" fill="${c}" stroke="${g}" stroke-width="2"/>
      <circle cx="200" cy="54" r="10" fill="#fef08a"/>
      ${art === 'wt_yggdrasil' ? '<circle cx="200" cy="54" r="44" fill="none" stroke="#facc15" stroke-width="2" stroke-dasharray="6 4"/>' : ''}
    `;
  }

  // --- FUNERARY FAMILY ---
  else if (art === 'fn_nail') {
    body = `
      <rect x="44" y="38" width="14" height="36" rx="3" fill="${c}" stroke="#44403c" stroke-width="2"/>
      <path d="M58 50 L185 52 L228 58 L185 63 L58 62 Z" fill="${c}" stroke="#44403c" stroke-width="2"/>
      <path d="M110 51 L122 62 M155 52 L162 62" stroke="#9a3412" stroke-width="2.5"/>
    `;
  } else if (art === 'fn_knife') {
    body = `
      <rect x="44" y="48" width="44" height="16" rx="4" fill="#e7e5e4" stroke="#78716c" stroke-width="2"/>
      <path d="M52 48 L60 64 M66 48 L74 64 M78 48 L84 64" stroke="#a8a29e" stroke-width="2"/>
      <path d="M88 46 L208 46 L232 56 L208 66 L88 66 Z" fill="${c}" stroke="${g}" stroke-width="2"/>
    `;
  } else if (art === 'fn_shovel') {
    body = `
      <rect x="34" y="44" width="16" height="24" rx="4" fill="none" stroke="#92400e" stroke-width="5"/>
      <rect x="50" y="51" width="128" height="10" rx="3" fill="#78350f" stroke="#a16207" stroke-width="1.5"/>
      <path d="M174 34 L228 38 Q256 56 228 74 L174 78 Z" fill="${c}" stroke="${g}" stroke-width="2.5"/>
    `;
  } else if (art === 'fn_tombstone') {
    body = `
      <rect x="32" y="50" width="46" height="12" rx="3" fill="#57534e"/>
      <rect x="76" y="34" width="12" height="44" rx="3" fill="#78716c"/>
      <path d="M88 26 L218 26 Q248 26 248 56 Q248 86 218 86 L88 86 Z" fill="${c}" stroke="${g}" stroke-width="2.5"/>
      <text x="164" y="63" text-anchor="middle" fill="#1c1917" font-size="22" font-weight="900">R.I.P</text>
    `;
  } else if (art === 'fn_coffin') {
    body = `
      <rect x="28" y="50" width="42" height="12" rx="3" fill="#451a03"/>
      <polygon points="74,36 122,20 246,34 246,78 122,92 74,76" fill="${c}" stroke="${g}" stroke-width="3"/>
      <line x1="120" y1="56" x2="215" y2="56" stroke="#e9d5ff" stroke-width="5"/>
      <line x1="150" y1="36" x2="150" y2="76" stroke="#e9d5ff" stroke-width="5"/>
    `;
  } else if (art === 'fn_bell') {
    body = `
      <rect x="34" y="51" width="126" height="10" rx="3" fill="#4c1d95" stroke="#a78bfa" stroke-width="2"/>
      <path d="M158 34 L216 22 Q242 56 216 90 L158 78 Z" fill="${c}" stroke="${g}" stroke-width="3"/>
      <circle cx="228" cy="56" r="8" fill="#fef08a"/>
    `;
  } else if (art === 'fn_torch') {
    body = `
      <rect x="36" y="50" width="132" height="12" rx="4" fill="#3b0764" stroke="#a855f7" stroke-width="2"/>
      <rect x="164" y="38" width="16" height="36" rx="4" fill="#6b21a8"/>
      <path d="M180 34 Q225 22 256 56 Q225 90 180 78 Q196 56 180 34 Z" fill="${c}" stroke="#e0f2fe" stroke-width="2"/>
      <path d="M192 44 Q218 40 236 56 Q218 72 192 68 Z" fill="#fef9c3"/>
    `;
  } else if (art === 'fn_scythe') {
    body = `
      <path d="M36 74 Q125 60 225 36" stroke="#4c1d95" stroke-width="9" stroke-linecap="round" fill="none"/>
      <path d="M216 32 Q256 68 184 96 Q212 66 196 42 Z" fill="${c}" stroke="#f3e8ff" stroke-width="2.5"/>
    `;
  } else if (art === 'fn_grave' || art === 'fn_cemetery') {
    body = `
      <rect x="30" y="50" width="48" height="12" rx="3" fill="#3b0764"/>
      <ellipse cx="165" cy="76" rx="78" ry="18" fill="#2e1065" stroke="${c}" stroke-width="2"/>
      <rect x="112" y="28" width="38" height="48" rx="14" fill="#94a3b8" stroke="${c}" stroke-width="2"/>
      <line x1="176" y1="24" x2="176" y2="70" stroke="#e9d5ff" stroke-width="6"/>
      <line x1="158" y1="40" x2="194" y2="40" stroke="#e9d5ff" stroke-width="6"/>
      <rect x="204" y="34" width="30" height="40" rx="10" fill="#cbd5e1" stroke="${g}" stroke-width="2"/>
    `;
  } else if (art === 'fn_key') {
    body = `
      <circle cx="72" cy="56" r="28" fill="none" stroke="${c}" stroke-width="8"/>
      <circle cx="72" cy="56" r="10" fill="${g}"/>
      <rect x="100" y="50" width="142" height="12" rx="4" fill="${c}" stroke="${g}" stroke-width="2"/>
      <rect x="192" y="62" width="12" height="24" rx="2" fill="${c}"/>
      <rect x="216" y="62" width="14" height="30" rx="2" fill="${g}"/>
      <circle cx="242" cy="56" r="8" fill="#fef08a"/>
    `;
  }

  // --- CITADEL FAMILY ---
  else if (art === 'cit_door') {
    body = `
      <rect x="30" y="50" width="44" height="12" rx="3" fill="#57534e"/>
      <rect x="74" y="22" width="172" height="68" rx="8" fill="${c}" stroke="#e7e5e4" stroke-width="3"/>
      <line x1="115" y1="22" x2="115" y2="90" stroke="#44403c" stroke-width="3"/>
      <line x1="205" y1="22" x2="205" y2="90" stroke="#44403c" stroke-width="3"/>
      <circle cx="224" cy="56" r="7" fill="#f59e0b" stroke="#fef08a" stroke-width="2"/>
    `;
  } else if (art === 'cit_angry' || art === 'cit_weird') {
    body = `
      <rect x="28" y="49" width="44" height="14" rx="3" fill="#451a03"/>
      <polygon points="74,26 232,20 256,56 232,92 74,86" fill="${c}" stroke="${g}" stroke-width="3"/>
      <polygon points="122,42 152,50 128,55" fill="#fef08a"/>
      <polygon points="196,42 166,50 190,55" fill="#fef08a"/>
      <path d="M126 70 L142 64 L158 72 L174 64 L190 70" stroke="#1c0a0e" stroke-width="3.5" fill="none"/>
    `;
  } else if (art === 'cit_saw') {
    body = `
      <rect x="26" y="49" width="40" height="14" rx="3" fill="#451a03"/>
      <rect x="64" y="30" width="14" height="52" rx="4" fill="#ea580c"/>
      <path d="M78 36 L100 26 L112 38 L134 26 L146 38 L168 26 L180 38 L202 26 L216 38 L252 56 L216 74 L202 86 L180 74 L168 86 L146 74 L134 86 L112 74 L100 86 L78 76 Z" fill="${c}" stroke="#fef08a" stroke-width="2"/>
    `;
  } else if (art === 'cit_fortress') {
    body = `
      <rect x="22" y="49" width="42" height="14" rx="3" fill="#78350f"/>
      <rect x="64" y="26" width="14" height="60" rx="4" fill="#f59e0b"/>
      <path d="M78 26 L195 26 L195 16 L215 16 L215 28 L230 28 L230 16 L252 16 L252 96 L230 96 L230 84 L215 84 L215 96 L195 96 L195 86 L78 86 Z" fill="${c}" stroke="${g}" stroke-width="3"/>
      <rect x="115" y="42" width="16" height="28" rx="6" fill="#1c1917"/>
      <rect x="155" y="42" width="16" height="28" rx="6" fill="#1c1917"/>
    `;
  }

  // --- FISH / ABYSSAL MEME FAMILY ---
  else if (art.startsWith('fs_')) {
    const isLance = art === 'fs_swordfish' || art === 'fs_cosmic';
    const isEel = art === 'fs_eel';
    if (isEel) {
      body = `
        <path d="M36 56 Q80 22 126 56 T216 56 L252 46" stroke="${c}" stroke-width="14" stroke-linecap="round" fill="none"/>
        <path d="M62 34 L76 22 M148 76 L164 88 M194 34 L212 22" stroke="#fef08a" stroke-width="3"/>
        <circle cx="222" cy="52" r="4" fill="#0f172a"/>
      `;
    } else {
      body = `
        <path d="M${isLance ? '28' : '44'} 56 Q116 14 206 46 L248 26 L234 56 L248 86 L206 66 Q116 98 ${isLance ? '28' : '44'} 56 Z" fill="${c}" stroke="#e0f2fe" stroke-width="3"/>
        ${isLance ? '<line x1="10" y1="56" x2="54" y2="56" stroke="#fef08a" stroke-width="5" stroke-linecap="round"/>' : ''}
        <circle cx="88" cy="49" r="5" fill="#0f172a"/>
        <path d="M132 42 Q158 56 132 70" stroke="#e0f2fe" stroke-width="3" fill="none"/>
        ${art === 'fs_cosmic' ? '<circle cx="150" cy="56" r="46" fill="none" stroke="#facc15" stroke-width="2" stroke-dasharray="7 4"/>' : ''}
      `;
    }
  }

  // --- HOLY & STANDARD SWORDS ---
  else {
    const isWinged = art === 'holy_oath' || art === 'holy_seraph' || art === 'holy_excalibur';
    const isThick = art === 'cit_thick' || art === 'cit_shard' || art === 'cit_awaken';
    const halfH = isThick ? 18 : 12;
    body = `
      <rect x="24" y="49" width="38" height="14" rx="4" fill="#5c3a21" stroke="#b45309" stroke-width="2"/>
      <circle cx="22" cy="56" r="8" fill="${g}" stroke="#fde68a" stroke-width="2"/>
      ${isWinged
        ? `<path d="M62 56 L46 20 L80 34 L68 56 L80 78 L46 92 Z" fill="${g}" stroke="#fef9c3" stroke-width="2"/>`
        : `<rect x="60" y="30" width="13" height="52" rx="5" fill="${g}" stroke="#fef3c7" stroke-width="2"/>`}
      <path d="M73 ${56 - halfH} L226 ${56 - halfH} L260 56 L226 ${56 + halfH} L73 ${56 + halfH} Z" fill="url(#${uid})" stroke="${g}" stroke-width="2"/>
      <line x1="80" y1="56" x2="222" y2="56" stroke="${g}" stroke-width="2.5" opacity="0.7"/>
      ${art === 'holy_excalibur' ? '<circle cx="156" cy="56" r="44" fill="none" stroke="#fef08a" stroke-width="2.5" stroke-dasharray="8 4"/>' : ''}
    `;
  }

  return `
    <svg width="${w}" height="${h}" viewBox="0 0 280 112" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${uid}" x1="70" y1="56" x2="260" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${c}" />
          <stop offset="100%" stop-color="#ffffff" />
        </linearGradient>
        <filter id="f_${uid}">
          <feGaussianBlur stdDeviation="${compact ? 1.5 : 3.5}" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <g filter="url(#f_${uid})">${body}</g>
    </svg>
  `;
}
