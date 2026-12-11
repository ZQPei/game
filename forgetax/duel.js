/* ForgeTax 2D · Interactive Turn-Based Dragon Duel Arena */

const DUEL_INTENTS = {
  claw: {
    id: 'claw',
    name: '龙爪横扫',
    icon: '🐾',
    dmg: 1,
    desc: '巨龙抬起利爪，下回合造成 1 ❤️ 伤害（可格挡反击或硬拼输出）。',
  },
  breath: {
    id: 'breath',
    name: '焚金吐息',
    icon: '🔥',
    dmg: 2,
    desc: '危险！巨龙正在深吸烈焰，下回合造成 2 ❤️ 重伤！用「🛡️格挡」完美防御，或用「💥必杀」打断！',
  },
  scales: {
    id: 'scales',
    name: '龙鳞硬化',
    icon: '🛡️',
    dmg: 0,
    desc: '巨龙收紧赤金龙鳞，获得 2 回合 50% 减伤！立刻用「🔨战锤破甲」砸碎护甲使其眩晕！',
  },
  stunned: {
    id: 'stunned',
    name: '眩晕破绽',
    icon: '💫',
    dmg: 0,
    desc: '巨龙陷入眩晕！本回合不会攻击，且你造成的所有伤害翻倍（×2.0）！',
  },
};

function createDuelWeaponFromRaw(name, rawSword) {
  const normalized = normalizeSword(rawSword);
  const power = Math.max(500, getEffectiveSwordValue(normalized, true, true));
  const form = getSwordForm(normalized);
  const maxDur = Math.max(3, Math.min(6, 3 + Math.floor((normalized.level || 0) / 5)));
  return {
    id: `dw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name,
    form,
    family: normalized.family || 'iron',
    level: normalized.level || 0,
    power,
    durability: maxDur,
    maxDurability: maxDur,
  };
}

function collectArsenalForDuel() {
  const arsenal = [];
  if (state.currentSword && state.currentSword.strikes > 0) {
    const f = getSwordForm(state.currentSword);
    arsenal.push(createDuelWeaponFromRaw(`${f.name} +${state.currentSword.level}`, snapshotSword(state.currentSword)));
    state.currentSword = null;
  }
  for (const s of state.altarSwords) {
    if (s.rawSword) {
      arsenal.push(createDuelWeaponFromRaw(s.name, s.rawSword));
    } else {
      arsenal.push(createDuelWeaponFromRaw(s.name, { baseValue: Math.max(200, s.finalValue), level: 4, strikes: s.strikes || 2 }));
    }
  }
  for (const r of state.rack) {
    arsenal.push(createDuelWeaponFromRaw(r.name, r.rawSword));
  }
  state.altarSwords = [];
  state.altarBonusValue = 0;
  state.rack = [];

  // Always include a sturdy Blacksmith Backup Hammer-Blade so player is never softlocked
  if (arsenal.length === 0) {
    const fallbackBase = Math.max(1200, Math.round(getQuota(state.cycle) * 0.25));
    arsenal.push(createDuelWeaponFromRaw('铁匠传家重剑 +6', {
      material: 'iron',
      family: 'citadel',
      baseValue: fallbackBase,
      level: 6,
      greatMult: 1.2,
      strikes: 6,
    }));
  }
  // Sort strongest first
  arsenal.sort((a, b) => b.power - a.power);
  return arsenal;
}

function startInteractiveDragonDuel(fromEarlyChallenge = false) {
  if (state.gameOver) return;
  const arsenal = collectArsenalForDuel();
  const maxHp = 3 + Math.max(1, state.patience);
  // Scale dragon HP cleanly: 100,000 for Cycle 7+ final boss, or fair ~6-10 turn duel if challenged early
  const totalPower = arsenal.reduce((acc, w) => acc + w.power, 0);
  const bossMaxHp = fromEarlyChallenge
    ? Math.max(2400, Math.min(100000, Math.round(totalPower * 2.4)))
    : 100000;

  state.materials.iron += 3;
  state.gold += 300;
  state.boss = {
    active: true,
    duelOpen: true,
    turn: 1,
    maxHp: bossMaxHp,
    hp: bossMaxHp,
    playerHp: maxHp,
    maxPlayerHp: maxHp,
    rage: 1, // 0..3; 3 unlocks Ultimate Finisher without breaking weapon (or sacrifice weapon anytime!)
    maxRage: 3,
    dragonArmorTurns: 0,
    dragonVulnerableTurns: 0,
    intent: 'claw',
    arsenal,
    selectedIdx: 0,
    logs: [
      `🔥 决战开始！焚金赤龙（${formatNum(bossMaxHp)} HP）震碎铁门扑面而来！`,
      `⚔️ 你携带了 ${arsenal.length} 把神兵迎战，拥有 ${maxHp} ❤️ 生命值！观察巨龙意图并选择攻防策略！`,
    ],
  };

  AudioSFX.roar();
  persistProgress(true);
  render();
  openDuelArena();
  playCutscene('boss_intro');
}

function openDuelArena() {
  if (!isBossActive()) return;
  state.boss.duelOpen = true;
  document.getElementById('duel-overlay').classList.remove('hidden');
  renderDuelArena();
}

function minimizeDuelToForge() {
  if (!isBossActive()) return;
  state.boss.duelOpen = false;
  document.getElementById('duel-overlay').classList.add('hidden');
  addLog('🔥 已返回铁砧进行「战地急锻」：锻出新神兵后点击「⚔️ 带入决斗场」即可重返决战！', 'log-gold');
  setMobileTab('forge');
  render();
}

function bringForgedWeaponToDuel(sword) {
  if (!isBossActive() || !sword) return;
  const form = getSwordForm(sword);
  const fullName = `${form.name} +${sword.level}`;
  const dw = createDuelWeaponFromRaw(fullName, snapshotSword(sword));
  state.boss.arsenal.unshift(dw);
  state.boss.selectedIdx = 0;
  duelAddLog(`🔥 战地急锻完成！带着全新的【${fullName}】（战力 ${formatNum(dw.power)}）重返决斗场！`, 'log-gold');
  openDuelArena();
  persistProgress(true);
  render();
}

function selectDuelWeapon(idx) {
  if (!isBossActive()) return;
  if (idx < 0 || idx >= state.boss.arsenal.length) return;
  state.boss.selectedIdx = idx;
  renderDuelArena();
}

function duelAddLog(text, cls = 'log-item') {
  if (!state.boss) return;
  state.boss.logs.unshift({ text, cls });
  if (state.boss.logs.length > 20) state.boss.logs.pop();
}

function duelFloat(targetId, text, color = '#fde047') {
  const stage = document.getElementById(targetId);
  if (!stage) return;
  const el = document.createElement('div');
  el.className = 'duel-float';
  el.style.color = color;
  el.textContent = text;
  stage.appendChild(el);
  setTimeout(() => el.remove(), 950);
}

function duelAnimate(elId, cls) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

function getCurrentDuelWeapon() {
  const b = state.boss;
  if (!b || !b.arsenal || b.arsenal.length === 0) return null;
  if (b.selectedIdx >= b.arsenal.length) b.selectedIdx = 0;
  return b.arsenal[b.selectedIdx];
}

function computeDuelDamage(weapon, multiplier = 1.0, ignoreArmor = false) {
  const b = state.boss;
  let dmg = weapon.power * multiplier;
  if (b.intent === 'stunned') dmg *= 2.0;
  if (b.dragonVulnerableTurns > 0) dmg *= 1.6;
  if (b.dragonArmorTurns > 0 && !ignoreArmor && weapon.family !== 'funerary') {
    dmg *= 0.5;
  }
  return Math.max(100, Math.round(dmg));
}

function rollNextDragonIntent() {
  const b = state.boss;
  // Deterministic-feeling dramatic cycle with variety
  const r = Math.random();
  if (b.turn % 3 === 0) return 'breath';
  if (b.dragonArmorTurns <= 0 && r < 0.35) return 'scales';
  if (r < 0.72) return 'claw';
  return 'breath';
}

function consumeWeaponDurability(weapon, destroyCompletely = false) {
  const b = state.boss;
  if (destroyCompletely) {
    b.arsenal.splice(b.selectedIdx, 1);
    b.selectedIdx = Math.max(0, Math.min(b.selectedIdx, b.arsenal.length - 1));
    return true;
  }
  weapon.durability -= 1;
  if (weapon.durability <= 0) {
    b.arsenal.splice(b.selectedIdx, 1);
    b.selectedIdx = Math.max(0, Math.min(b.selectedIdx, b.arsenal.length - 1));
    duelAddLog(`💥【${weapon.name}】耐久耗尽，在激战中光荣崩碎！`, 'log-bad');
    return true;
  }
  return false;
}

function checkDuelOutcome() {
  const b = state.boss;
  if (!b) return true;
  if (b.hp <= 0) {
    b.hp = 0;
    b.active = false;
    b.duelOpen = false;
    state.stats.dragonSlain = true;
    AudioSFX.bell();
    document.getElementById('duel-overlay').classList.add('hidden');
    addLog('🏆 焚金赤龙在决斗场中轰然倒下！你用亲手锻造的神兵斩断了暴政！', 'log-gold');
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
    return true;
  }

  if (b.playerHp <= 0) {
    b.playerHp = 0;
    b.active = false;
    b.duelOpen = false;
    state.gameOver = true;
    document.getElementById('duel-overlay').classList.add('hidden');
    persistProgress(true);
    render();
    playCutscene('lose');
    return true;
  }
  return false;
}

function resolveDragonTurn(playerBlocked = false, stunApplied = false) {
  const b = state.boss;
  if (!b || !b.active) return;

  if (b.dragonArmorTurns > 0) b.dragonArmorTurns -= 1;
  if (b.dragonVulnerableTurns > 0) b.dragonVulnerableTurns -= 1;

  if (stunApplied) {
    b.intent = 'stunned';
    b.turn += 1;
    duelAddLog('💫 巨龙被强行震晕！下回合露出巨大破绽（所有伤害 ×2.0）！', 'log-gold');
    return;
  }

  const intent = b.intent;
  if (intent === 'stunned') {
    duelAddLog('🐉 巨龙从眩晕中晃过神来，发出愤怒的咆哮！', 'log-item');
  } else if (intent === 'scales') {
    b.dragonArmorTurns = 2;
    AudioSFX.clang(0.6);
    duelFloat('duel-dragon-side', '🛡️ 龙鳞硬化！', '#fbbf24');
    duelAddLog('🛡️ 焚金赤龙硬化龙鳞（2 回合 50% 减伤）！快用「🔨战锤破甲」击碎它！', 'log-bad');
  } else if (intent === 'claw' || intent === 'breath') {
    const incoming = DUEL_INTENTS[intent].dmg;
    if (playerBlocked) {
      AudioSFX.clang(1.3);
      duelAnimate('duel-hero-side', 'duel-shake');
      const bonusRage = intent === 'breath' ? 2 : 1;
      b.rage = Math.min(b.maxRage, b.rage + bonusRage);
      duelFloat('duel-hero-side', `🛡️ 完美格挡！+${bonusRage}⚡`, '#38bdf8');
      duelAddLog(`🛡️ 你架起神兵完美挡下【${DUEL_INTENTS[intent].name}】，无伤并积攒 +${bonusRage} ⚡ 怒气！`, 'log-good');
    } else {
      b.playerHp = Math.max(0, b.playerHp - incoming);
      AudioSFX.roar();
      duelAnimate('duel-hero-side', 'duel-hit');
      duelFloat('duel-hero-side', `🔥 -${incoming} ❤️`, '#ef4444');
      duelAddLog(`🔥 巨龙发动【${DUEL_INTENTS[intent].name}】，对你造成 ${incoming} ❤️ 伤害！`, 'log-bad');
    }
  }

  b.turn += 1;
  if (!checkDuelOutcome()) {
    b.intent = rollNextDragonIntent();
  }
}

// ---- 4 Interactive Player Duel Actions ----

function duelActionSlash() {
  const b = state.boss;
  const w = getCurrentDuelWeapon();
  if (!b || !b.active || !w) return;

  const dmg = computeDuelDamage(w, 0.75, false);
  b.hp = Math.max(0, b.hp - dmg);
  b.rage = Math.min(b.maxRage, b.rage + 1);
  AudioSFX.slash();
  duelAnimate('duel-dragon-side', 'duel-hit');
  duelFloat('duel-dragon-side', `⚔️ -${formatNum(dmg)}`, '#fde047');

  let extra = '';
  if (w.family === 'world_tree' && w.level >= 6 && b.playerHp < b.maxPlayerHp) {
    b.playerHp += 1;
    extra = ' 🌿世界树生机 +1 ❤️！';
  }
  if (w.family === 'funerary' && b.dragonArmorTurns > 0) {
    extra += ' ⚰️冥葬无视护甲！';
  }
  duelAddLog(`⚔️ 挥舞【${w.name}】斩击巨龙，造成 ${formatNum(dmg)} 伤害（+1⚡怒气）。${extra}`, 'log-good');
  consumeWeaponDurability(w, false);

  if (checkDuelOutcome()) return;
  resolveDragonTurn(false, false);
  persistProgress(true);
  renderDuelArena();
  render();
}

function duelActionGuard() {
  const b = state.boss;
  const w = getCurrentDuelWeapon();
  if (!b || !b.active) return;

  // Counter-slash damage when blocking an attack!
  let counterDmg = 0;
  if (w && (b.intent === 'claw' || b.intent === 'breath')) {
    counterDmg = computeDuelDamage(w, 0.4, false);
    b.hp = Math.max(0, b.hp - counterDmg);
    duelAnimate('duel-dragon-side', 'duel-hit');
    duelFloat('duel-dragon-side', `⚡反击 -${formatNum(counterDmg)}`, '#38bdf8');
    duelAddLog(`⚡ 格挡反击！顺势斩伤巨龙 -${formatNum(counterDmg)} HP！`, 'log-good');
  } else {
    b.rage = Math.min(b.maxRage, b.rage + 1);
    duelAddLog('🛡️ 你严阵以待，调整呼吸积攒 +1 ⚡ 怒气。', 'log-item');
  }

  if (checkDuelOutcome()) return;
  resolveDragonTurn(true, false);
  persistProgress(true);
  renderDuelArena();
  render();
}

function duelActionHammerBreak() {
  const b = state.boss;
  if (!b || !b.active) return;

  const w = getCurrentDuelWeapon();
  const baseDmg = w ? Math.round(w.power * 0.18) : 1500;
  b.hp = Math.max(0, b.hp - baseDmg);
  b.dragonVulnerableTurns = 2;
  b.rage = Math.min(b.maxRage, b.rage + 1);
  AudioSFX.clang(1.25);
  duelAnimate('duel-dragon-side', 'duel-hit');

  const brokeScales = b.dragonArmorTurns > 0 || b.intent === 'scales';
  b.dragonArmorTurns = 0;

  if (brokeScales) {
    duelFloat('duel-dragon-side', `🔨 碎甲眩晕！-${formatNum(baseDmg)}`, '#fb923c');
    duelAddLog(`🔨 铸剑重锤砸碎龙鳞！造成 ${formatNum(baseDmg)} 伤害、施加 2 回合易伤（×1.6）并打晕巨龙！`, 'log-gold');
  } else {
    duelFloat('duel-dragon-side', `🔨 破甲易伤 -${formatNum(baseDmg)}`, '#fb923c');
    duelAddLog(`🔨 挥动重锤敲裂龙甲，造成 ${formatNum(baseDmg)} 伤害并附加 2 回合易伤（后续伤害 ×1.6）！`, 'log-good');
  }

  if (checkDuelOutcome()) return;
  resolveDragonTurn(false, brokeScales);
  persistProgress(true);
  renderDuelArena();
  render();
}

function duelActionUltimate() {
  const b = state.boss;
  const w = getCurrentDuelWeapon();
  if (!b || !b.active || !w) return;

  const useRage = b.rage >= b.maxRage;
  const mult = useRage ? 1.8 : 2.2; // Sacrificing weapon deals even higher burst!
  const dmg = computeDuelDamage(w, mult, true);
  b.hp = Math.max(0, b.hp - dmg);
  AudioSFX.slash();
  AudioSFX.clang(1.45);
  duelAnimate('duel-dragon-side', 'duel-hit');

  if (useRage) {
    b.rage = 0;
    duelFloat('duel-dragon-side', `💥 怒气奥义 -${formatNum(dmg)}!`, '#facc15');
    duelAddLog(`💥 消耗满格怒气释放【炉心奥义 · ${w.name}】！无视护甲造成 ${formatNum(dmg)} 毁灭伤害并震晕巨龙！`, 'log-gold');
    consumeWeaponDurability(w, false);
  } else {
    duelFloat('duel-dragon-side', `💥 舍身投剑 -${formatNum(dmg)}!`, '#f43f5e');
    duelAddLog(`💥 舍身掷出【${w.name}】引爆余烬！无视护甲造成 ${formatNum(dmg)} 毁灭伤害并强行震晕巨龙！`, 'log-gold');
    consumeWeaponDurability(w, true);
  }

  if (checkDuelOutcome()) return;
  resolveDragonTurn(false, true);
  persistProgress(true);
  renderDuelArena();
  render();
}

function renderDuelArena() {
  const b = state.boss;
  if (!b || !b.active) return;

  const w = getCurrentDuelWeapon();
  const intentInfo = DUEL_INTENTS[b.intent] || DUEL_INTENTS.claw;

  // Header & HP bars
  document.getElementById('duel-turn-badge').textContent = `第 ${b.turn} 回合`;
  const bossPct = Math.max(0, Math.round((b.hp / b.maxHp) * 100));
  document.getElementById('duel-boss-hp-text').textContent = `${formatNum(b.hp)} / ${formatNum(b.maxHp)}`;
  document.getElementById('duel-boss-hp-bar').style.width = `${bossPct}%`;

  const heroPct = Math.max(0, Math.round((b.playerHp / b.maxPlayerHp) * 100));
  document.getElementById('duel-hero-hp-text').textContent =
    `${'❤️'.repeat(Math.max(0, b.playerHp))}${'🖤'.repeat(Math.max(0, b.maxPlayerHp - b.playerHp))} (${b.playerHp}/${b.maxPlayerHp})`;
  document.getElementById('duel-hero-hp-bar').style.width = `${heroPct}%`;
  document.getElementById('duel-rage-text').textContent =
    `${'⚡'.repeat(b.rage)}${'▫️'.repeat(b.maxRage - b.rage)} (${b.rage}/${b.maxRage})`;

  // Dragon Status Tags
  const statusTags = [];
  if (b.dragonArmorTurns > 0) statusTags.push(`<span class="duel-tag tag-armor">🛡️ 硬化 (${b.dragonArmorTurns}回合)</span>`);
  if (b.dragonVulnerableTurns > 0) statusTags.push(`<span class="duel-tag tag-vuln">🔨 破甲易伤 ×1.6 (${b.dragonVulnerableTurns}回合)</span>`);
  if (b.intent === 'stunned') statusTags.push('<span class="duel-tag tag-stun">💫 眩晕 ×2.0</span>');
  document.getElementById('duel-dragon-tags').innerHTML = statusTags.join('');

  // Intent Box
  const intentBox = document.getElementById('duel-intent-box');
  intentBox.className = `duel-intent-box intent-${b.intent}`;
  intentBox.innerHTML = `<strong>${intentInfo.icon} 巨龙下回合意图：【${intentInfo.name}】</strong><span>${intentInfo.desc}</span>`;

  // Hero & Dragon Visuals
  document.getElementById('duel-hero-art').innerHTML = w
    ? renderWeaponArtSVG(w.form, false)
    : '<div class="empty-hint">武器已耗尽！请点击下方「🔥 战地急锻」现场打一把新剑！</div>';
  document.getElementById('duel-hero-weapon-label').textContent = w
    ? `当前手持：${w.name}（耐久 ${w.durability}/${w.maxDurability}）`
    : '空手（需战地急锻）';

  document.getElementById('duel-dragon-art').innerHTML = renderBossSVG();

  // Action Buttons with Live Damage Previews
  const btnSlash = document.getElementById('btn-duel-slash');
  const btnGuard = document.getElementById('btn-duel-guard');
  const btnHammer = document.getElementById('btn-duel-hammer');
  const btnUlt = document.getElementById('btn-duel-ult');

  if (w) {
    const slashDmg = computeDuelDamage(w, 0.75, false);
    const guardDmg = (b.intent === 'claw' || b.intent === 'breath') ? computeDuelDamage(w, 0.4, false) : 0;
    const useRage = b.rage >= b.maxRage;
    const ultDmg = computeDuelDamage(w, useRage ? 1.8 : 2.2, true);

    btnSlash.disabled = false;
    btnSlash.innerHTML = `⚔️ 挥剑斩击<span class="btn-sub">预计 ${formatNum(slashDmg)} 伤 · +1⚡</span>`;

    btnGuard.innerHTML = guardDmg > 0
      ? `🛡️ 格挡反击<span class="btn-sub">免伤 · 反击 ${formatNum(guardDmg)}</span>`
      : `🛡️ 举剑格挡<span class="btn-sub">免伤蓄势 · +1⚡</span>`;

    btnHammer.innerHTML = (b.dragonArmorTurns > 0 || b.intent === 'scales')
      ? `🔨 重锤碎甲！<span class="btn-sub">打断硬化并眩晕！</span>`
      : `🔨 战锤破甲<span class="btn-sub">施加 2 回合 ×1.6 易伤</span>`;

    btnUlt.disabled = false;
    btnUlt.innerHTML = useRage
      ? `💥 满怒奥义斩！<span class="btn-sub">耗3⚡ · ${formatNum(ultDmg)}伤 + 眩晕</span>`
      : `💥 舍身投剑！<span class="btn-sub">献祭此剑 · ${formatNum(ultDmg)}伤 + 眩晕</span>`;
  } else {
    btnSlash.disabled = true;
    btnSlash.innerHTML = '⚔️ 挥剑斩击<span class="btn-sub">暂无武器</span>';
    btnUlt.disabled = true;
    btnUlt.innerHTML = '💥 必杀斩<span class="btn-sub">暂无武器</span>';
  }

  // Arsenal Switcher Bar
  const arsenalEl = document.getElementById('duel-arsenal-list');
  if (b.arsenal.length === 0) {
    arsenalEl.innerHTML = '<div class="empty-hint">背包武器已全部战损！点击右侧「🔥 战地急锻」回铁砧现打一把！</div>';
  } else {
    arsenalEl.innerHTML = b.arsenal.map((item, idx) => `
      <button class="duel-weapon-chip ${idx === b.selectedIdx ? 'active' : ''}" onclick="selectDuelWeapon(${idx})">
        <span class="dw-name">${item.name}</span>
        <span class="dw-meta">战力 ${formatNum(item.power)} · 耐久 ${item.durability}/${item.maxDurability}</span>
      </button>
    `).join('');
  }

  // Combat Log
  document.getElementById('duel-log').innerHTML = b.logs
    .map((entry) => `<div class="log-item ${entry.cls || 'log-item'}">${typeof entry === 'string' ? entry : entry.text}</div>`)
    .join('');
}
