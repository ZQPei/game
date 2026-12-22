// Toy Battle (玩具大乱斗) - Static GitHub Pages Client + Cloudflare Durable Object 1v1 Multiplayer

const SVG_NS = 'http://www.w3.org/2000/svg';
const CUSTOM_STORAGE_KEY = 'toy-battle.custom-pack.v1';
const ORIENT_STORAGE_KEY = 'toy-battle.board-orientation.v1';

const SKILL_ICONS = {
  1: '+2',
  2: '×2',
  3: '⚔',
  4: '🪂',
  5: '🎲',
  6: '+1',
  7: '',
  0: '★',
};

const Core = window.ToyBattleCore;

const app = {
  custom: loadCustomStorage(),
  boardOrientation: loadBoardOrientation(), // 'vertical' (default) | 'horizontal'
  transport: 'local', // 'local' | 'online'
  // Local engine state (for AI & Hotseat)
  localEngine: null,
  localAITimer: null,
  // Online WebSocket state
  ws: null,
  clientId: 'local_host',
  room: null,
  game: null,
  yourSeat: -1,
  selectedTerrain: 'battlefield',
  selectedTileUid: null,
  hotseatAckTurnKey: null,
  prevMedalSum: 0,
  prevWinner: -1,
  toastTimer: null,
  calibMode: false,
  calibDraft: null,
  draggingNode: null,
};

function loadBoardOrientation() {
  try {
    const saved = localStorage.getItem(ORIENT_STORAGE_KEY);
    if (saved === 'horizontal' || saved === 'vertical') return saved;
  } catch {}
  return 'vertical';
}

function setBoardOrientation(orient, silent = false) {
  app.boardOrientation = orient === 'horizontal' ? 'horizontal' : 'vertical';
  try {
    localStorage.setItem(ORIENT_STORAGE_KEY, app.boardOrientation);
  } catch {}
  syncOrientationUI();
  if (app.game) renderGame();
  if (!silent) {
    showToast(
      app.boardOrientation === 'vertical'
        ? '↕️ 已切换为竖直地图（己方总部朝向自己）'
        : '↔️ 已切换为横向经典地图',
      1800
    );
  }
}

function syncOrientationUI() {
  const isVert = app.boardOrientation === 'vertical';
  const arena = $('tabletop-arena');
  if (arena) {
    arena.classList.toggle('orient-vertical', isVert);
    arena.classList.toggle('orient-horizontal', !isVert);
  }
  const btn = $('btn-toggle-orientation');
  if (btn) {
    btn.innerHTML = isVert ? '↔️ <span class="btn-lbl">横图</span>' : '↕️ <span class="btn-lbl">竖图</span>';
    btn.title = isVert ? '切换为横向经典地图' : '切换为竖直地图（基地朝己）';
  }
  document.querySelectorAll('.orient-opt').forEach((el) => {
    el.classList.toggle('active', el.dataset.orient === app.boardOrientation);
  });
}

// Transform canonical 920x580 board coordinates (Red HQ left, Blue HQ right)
// so each player's HQ faces themselves (Bottom in vertical mode, Left in horizontal mode)
function getBoardTransform(orientation, viewerSeat) {
  const seat = viewerSeat === 1 ? 1 : 0;
  if (orientation === 'vertical') {
    if (seat === 0) {
      return {
        vw: 580,
        vh: 920,
        rotDeg: -90,
        backdropTransform: 'translate(0 920) rotate(-90)',
        toView: (x, y) => ({ x: y, y: 920 - x }),
        toCanonical: (vx, vy) => ({ x: 920 - vy, y: vx }),
      };
    }
    return {
      vw: 580,
      vh: 920,
      rotDeg: 90,
      backdropTransform: 'translate(580 0) rotate(90)',
      toView: (x, y) => ({ x: 580 - y, y: x }),
      toCanonical: (vx, vy) => ({ x: vy, y: 580 - vx }),
    };
  }
  if (seat === 1) {
    return {
      vw: 920,
      vh: 580,
      rotDeg: 180,
      backdropTransform: 'translate(920 580) rotate(180)',
      toView: (x, y) => ({ x: 920 - x, y: 580 - y }),
      toCanonical: (vx, vy) => ({ x: 920 - vx, y: 580 - vy }),
    };
  }
  return {
    vw: 920,
    vh: 580,
    rotDeg: 0,
    backdropTransform: '',
    toView: (x, y) => ({ x, y }),
    toCanonical: (vx, vy) => ({ x: vx, y: vy }),
  };
}

const $ = (id) => document.getElementById(id);

function getRoomServerOrigin() {
  const meta = document.querySelector('meta[name="room-server"]');
  const configured = meta && meta.content ? meta.content.trim().replace(/\/+$/, '') : '';
  if (configured) return configured;
  if (location.hostname.endsWith('zqlab.top') || location.hostname.endsWith('github.io')) {
    return 'https://toy-battle-api.zqlab.top';
  }
  return '';
}

function loadCustomStorage() {
  try {
    const raw = localStorage.getItem(CUSTOM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        troops: parsed.troops || {},
        maps: parsed.maps || {},
        backs: parsed.backs || {},
        layouts: parsed.layouts || {},
      };
    }
  } catch {}
  return { troops: {}, maps: {}, backs: {}, layouts: {} };
}

function saveCustomStorage() {
  try {
    localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(app.custom));
    return true;
  } catch {
    showToast('图片总大小超出浏览器存储上限，请先压缩图片后重试！', 3000);
    return false;
  }
}

function showToast(msg, dur = 2400) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(app.toastTimer);
  app.toastTimer = setTimeout(() => el.classList.add('hidden'), dur);
}

function showScreen(name) {
  ['home', 'lobby', 'game'].forEach((s) => {
    $(`screen-${s}`).classList.toggle('active', s === name);
  });
  const isGame = name === 'game';
  const homeRow = $('topbar-home-row');
  const gameRow = $('topbar-game-row');
  if (homeRow) homeRow.classList.toggle('hidden', isGame);
  if (gameRow) gameRow.classList.toggle('hidden', !isGame);
  window.scrollTo(0, 0);
}

// ==================== CUSTOM ASSET HELPERS ====================
function getTroopImg(code) {
  return app.custom?.troops?.[code] || `assets/troops/${code}.webp?v=2`;
}

function getMapCustomImg(terrainId) {
  return app.custom?.maps?.[terrainId] || null;
}

function getBackImg(ownerIdx) {
  return app.custom?.backs?.[ownerIdx === 0 ? 'red' : 'blue'] || null;
}

function getResolvedTerrain(terrain) {
  const saved = app.calibMode && app.calibDraft ? app.calibDraft : app.custom?.layouts?.[terrain.id];
  if (!saved) return terrain;
  return {
    ...terrain,
    bases: terrain.bases.map((b) => {
      const ov = saved.bases?.[b.id];
      return ov ? { ...b, x: ov.x, y: ov.y } : b;
    }),
    regions: terrain.regions.map((r) => {
      const ov = saved.regions?.[r.id];
      return ov ? { ...r, cx: ov.cx, cy: ov.cy } : r;
    }),
  };
}

// ==================== BOOT ====================
function boot() {
  renderHomeMeta();
  syncOrientationUI();
  bindUI();
  bindCalibDrag();

  // Auto-join online room if URL contains ?room=XXXX
  const params = new URLSearchParams(location.search);
  const roomParam = (params.get('room') || '').trim();
  if (/^\d{4}$/.test(roomParam)) {
    $('join-code').value = roomParam;
    setTimeout(() => joinOnlineRoom(roomParam), 160);
  }
}

function renderHomeMeta() {
  const terrains = Core.TERRAINS;

  const tg = $('home-terrains');
  tg.innerHTML = terrains
    .map(
      (t) => `
      <div class="terrain-tile ${t.id === app.selectedTerrain ? 'selected' : ''}" data-tid="${t.id}">
        <div class="terrain-tile-left">
          <span class="t-ico">${t.icon}</span>
          <div>
            <span class="t-name">${t.name} ${t.recommended ? '<span style="background:#16a34a;color:#fff;font-size:10px;padding:1px 5px;border-radius:6px;margin-left:3px;">推荐</span>' : ''}</span>
            <span class="t-en">${t.enName}</span>
          </div>
        </div>
        <span class="t-medals">★ ${t.targetMedals}章</span>
      </div>`
    )
    .join('');

  const updateTerrainDesc = () => {
    const t = Core.getTerrainById(app.selectedTerrain);
    $('home-terrain-desc').innerHTML = `<strong>${t.icon} ${t.name}（目标 ${t.targetMedals} 徽章）</strong>：${t.specialDesc}`;
  };
  updateTerrainDesc();

  tg.querySelectorAll('.terrain-tile').forEach((el) => {
    el.addEventListener('click', () => {
      app.selectedTerrain = el.dataset.tid;
      tg.querySelectorAll('.terrain-tile').forEach((x) => x.classList.toggle('selected', x.dataset.tid === app.selectedTerrain));
      updateTerrainDesc();
    });
  });

  const tOpts = terrains.map((t) => `<option value="${t.id}">${t.icon} ${t.name} (目标${t.targetMedals}章)</option>`).join('');
  $('lobby-terrain-select').innerHTML = tOpts;
  $('rematch-terrain').innerHTML = tOpts;

  renderTroopAidGrids();
}

function renderTroopAidGrids() {
  const aidHtml = Core.TROOP_ORDER.map((tid) => {
    const tr = Core.TROOP_TYPES[tid];
    return `
      <div class="aid-item">
        <div class="aid-thumb-wrap">
          <img class="aid-thumb" src="${getTroopImg(tr.code)}" alt="${tr.shortName}" />
          <span class="aid-val-corner" style="background:${tr.badgeColor}">${tr.isWild ? '★' : tr.value}</span>
        </div>
        <div class="aid-body">
          <span class="aid-name">${tr.name}</span>
          <p class="aid-desc"><strong>${tr.abilityTitle}</strong>：${tr.abilityDesc}</p>
        </div>
      </div>
    `;
  }).join('');
  $('home-troop-aid').innerHTML = aidHtml;
  $('modal-troop-aid').innerHTML = aidHtml;
}

// ==================== LOCAL ENGINE TRANSPORT (AI & HOTSEAT) ====================
function clearLocalAI() {
  if (app.localAITimer) {
    clearTimeout(app.localAITimer);
    app.localAITimer = null;
  }
}

function closeOnlineWS() {
  if (app.ws) {
    try { app.ws.close(); } catch {}
    app.ws = null;
  }
}

function startLocalMatch(mode) {
  closeOnlineWS();
  clearLocalAI();
  app.transport = 'local';
  app.clientId = 'local_host';
  app.selectedTileUid = null;
  app.hotseatAckTurnKey = null;
  app.prevMedalSum = 0;
  app.prevWinner = -1;

  const playerName = $('player-name').value.trim() || '红方司令';
  const terrainId = app.selectedTerrain;
  const aiDifficulty = $('ai-diff').value;
  const sideChoice = $('ai-side').value;

  let seats;
  let humanSeat = 0;

  if (mode === 'ai') {
    humanSeat = sideChoice === 'blue' ? 1 : sideChoice === 'random' ? (Math.random() < 0.5 ? 0 : 1) : 0;
    const aiSeat = 1 - humanSeat;
    const diffNames = { easy: '休闲AI', normal: '战术AI', hard: '大师AI' };
    seats = [0, 1].map((idx) =>
      idx === humanSeat
        ? { index: idx, occupied: true, isAI: false, clientId: 'local_host', name: playerName }
        : { index: idx, occupied: false, isAI: true, clientId: null, name: `🤖 ${diffNames[aiDifficulty] || '战术AI'}` }
    );
  } else {
    seats = [
      { index: 0, occupied: true, isAI: false, clientId: 'local_host', name: `${playerName} (红方)` },
      { index: 1, occupied: true, isAI: false, clientId: 'local_host', name: '玩家2 (蓝方)' },
    ];
  }

  app.room = {
    code: 'LOCAL',
    mode,
    hostId: 'local_host',
    phase: 'playing',
    terrainId,
    aiDifficulty,
    seats,
  };
  app.yourSeat = humanSeat;
  app.localEngine = new Core.ToyBattleEngine(terrainId, [seats[0].name, seats[1].name]);
  syncFromLocalEngine();
}

function syncFromLocalEngine() {
  if (!app.localEngine || !app.room) return;
  const viewer =
    app.room.mode === 'hotseat'
      ? app.localEngine.pending
        ? app.localEngine.pending.player
        : app.localEngine.currentPlayer
      : app.yourSeat;

  const prevMove = app.game?.lastMove;
  app.yourSeat = viewer;
  app.game = app.localEngine.getStateFor(viewer, false);
  showScreen('game');
  playSoundDiff(prevMove);
  renderGame();
  scheduleLocalAIIfNeeded();
}

function scheduleLocalAIIfNeeded() {
  clearLocalAI();
  if (app.transport !== 'local' || !app.localEngine || !app.room || app.localEngine.winner !== -1) return;
  const acting = app.localEngine.pending ? app.localEngine.pending.player : app.localEngine.currentPlayer;
  if (!app.room.seats[acting]?.isAI) return;

  const delay = app.localEngine.pending ? 680 : 820;
  app.localAITimer = setTimeout(() => {
    if (!app.localEngine || app.localEngine.winner !== -1) return;
    const mv = Core.chooseAIMove(app.localEngine, acting, app.room.aiDifficulty);
    if (!mv) return;
    if (mv.kind === 'draw') app.localEngine.actionDraw(acting);
    else if (mv.kind === 'place') app.localEngine.actionPlace(acting, mv.tileUid, mv.baseId);
    else app.localEngine.actionResolvePending(acting, mv.payload);
    syncFromLocalEngine();
  }, delay);
}

function handleLocalAction(msg) {
  if (!app.localEngine) return;
  const actor =
    app.room.mode === 'hotseat'
      ? app.localEngine.pending
        ? app.localEngine.pending.player
        : app.localEngine.currentPlayer
      : app.yourSeat;

  let res = { ok: false, error: '无效操作' };
  if (msg.type === 'act_draw') res = app.localEngine.actionDraw(actor);
  else if (msg.type === 'act_place') res = app.localEngine.actionPlace(actor, msg.tileUid, msg.baseId);
  else if (msg.type === 'act_resolve') res = app.localEngine.actionResolvePending(actor, msg.payload || {});

  if (!res.ok) {
    window.TableAudio.playError();
    showToast(res.error || '操作无效');
    return;
  }
  syncFromLocalEngine();
}

// ==================== ONLINE CLOUDFLARE DURABLE OBJECT TRANSPORT ====================
async function createOnlineRoom() {
  const origin = getRoomServerOrigin();
  if (!origin) {
    showToast('当前环境未配置公网联机服务地址，请先使用单人 AI 或热座模式。', 3000);
    return;
  }
  try {
    showToast('正在创建在线房间...', 1500);
    const res = await fetch(`${origin}/api/rooms`, { method: 'POST' });
    const data = await res.json();
    if (!res.ok || !data.code) throw new Error(data.error || '创建房间失败');
    connectOnlineRoom(origin, data.code, true);
  } catch (err) {
    window.TableAudio.playError();
    showToast(`联机服务连接失败：${err.message}`, 3200);
  }
}

function joinOnlineRoom(code) {
  const origin = getRoomServerOrigin();
  if (!origin) {
    showToast('当前环境未配置公网联机服务地址。', 3000);
    return;
  }
  const clean = String(code || '').trim();
  if (!/^\d{4}$/.test(clean)) {
    showToast('请输入 4 位数字房间号');
    return;
  }
  connectOnlineRoom(origin, clean, false);
}

function connectOnlineRoom(origin, code, isCreate) {
  clearLocalAI();
  closeOnlineWS();
  app.transport = 'online';
  app.localEngine = null;

  const wsOrigin = origin.replace(/^http/, 'ws');
  const ws = new WebSocket(`${wsOrigin}/room/${code}/ws`);
  app.ws = ws;

  ws.addEventListener('open', () => {
    const playerName = $('player-name').value.trim() || (isCreate ? '红方司令' : '蓝方司令');
    if (isCreate) {
      ws.send(
        JSON.stringify({
          type: 'init_room',
          playerName,
          terrainId: app.selectedTerrain,
          aiDifficulty: $('ai-diff').value,
        })
      );
    } else {
      ws.send(JSON.stringify({ type: 'join_room', playerName }));
    }
  });

  ws.addEventListener('message', (ev) => {
    let msg;
    try { msg = JSON.parse(ev.data); } catch { return; }
    if (msg.type === 'welcome') {
      app.clientId = msg.clientId;
    } else if (msg.type === 'error_msg') {
      window.TableAudio.playError();
      showToast(msg.text, 3000);
      if (msg.fatal) {
        closeOnlineWS();
        showScreen('home');
      }
    } else if (msg.type === 'notice') {
      showToast(msg.text, 2800);
    } else if (msg.type === 'room_sync') {
      const prevMove = app.game?.lastMove;
      app.room = msg.room;
      app.yourSeat = msg.yourSeat;
      app.game = msg.game;
      if (app.game && !app.game.terrain && app.game.terrainId) {
        app.game.terrain = Core.getTerrainById(app.game.terrainId);
      }
      if (msg.room.phase === 'lobby') {
        app.selectedTileUid = null;
        app.prevMedalSum = 0;
        app.prevWinner = -1;
        exitCalibMode();
        showScreen('lobby');
        renderLobby();
      } else {
        showScreen('game');
        if (app.selectedTileUid && app.game) {
          const myRack = app.game.players[app.yourSeat]?.rack || [];
          if (!myRack.some((t) => t.uid === app.selectedTileUid)) app.selectedTileUid = null;
        }
        playSoundDiff(prevMove);
        renderGame();
      }
    }
  });

  ws.addEventListener('close', () => {
    if (app.transport === 'online' && app.ws === ws) {
      showToast('联机连接已断开');
    }
  });
}

function sendAction(payload) {
  if (app.transport === 'local') {
    handleLocalAction(payload);
  } else if (app.ws && app.ws.readyState === WebSocket.OPEN) {
    app.ws.send(JSON.stringify(payload));
  }
}

function playSoundDiff(prevMove) {
  if (!app.game) return;
  const medalSum = app.game.players[0].medals + app.game.players[1].medals;
  if (app.game.winner !== -1 && app.prevWinner === -1) {
    window.TableAudio.playVictory();
  } else if (medalSum > app.prevMedalSum) {
    window.TableAudio.playMedal();
  } else if (app.game.lastMove && JSON.stringify(app.game.lastMove) !== JSON.stringify(prevMove)) {
    if (app.game.lastMove.type === 'draw') window.TableAudio.playDraw();
    else if (app.game.lastMove.type === 'place') window.TableAudio.playTilePlace();
  }
  app.prevMedalSum = medalSum;
  app.prevWinner = app.game.winner;
}

// ==================== UI BINDINGS ====================
function bindUI() {
  $('btn-play-ai').addEventListener('click', () => {
    window.TableAudio.ensure();
    startLocalMatch('ai');
  });

  $('btn-play-hotseat').addEventListener('click', () => {
    window.TableAudio.ensure();
    startLocalMatch('hotseat');
  });

  $('btn-create-room').addEventListener('click', () => {
    window.TableAudio.ensure();
    createOnlineRoom();
  });

  $('btn-join-room').addEventListener('click', () => {
    window.TableAudio.ensure();
    joinOnlineRoom($('join-code').value);
  });

  // Lobby
  $('btn-leave-lobby').addEventListener('click', leaveToHome);
  $('btn-swap-sides').addEventListener('click', () => sendAction({ type: 'swap_sides' }));
  $('btn-toggle-ai-seat').addEventListener('click', () => sendAction({ type: 'toggle_ai_seat' }));
  $('btn-start-match').addEventListener('click', () => {
    window.TableAudio.ensure();
    sendAction({ type: 'start_match' });
  });
  $('lobby-terrain-select').addEventListener('change', (e) => sendAction({ type: 'update_room', terrainId: e.target.value }));
  $('lobby-ai-select').addEventListener('change', (e) => sendAction({ type: 'update_room', aiDifficulty: e.target.value }));
  $('btn-copy-invite').addEventListener('click', () => {
    if (!app.room) return;
    const base = `${location.origin}${location.pathname}`;
    const url = `${base}?room=${app.room.code}`;
    copyText(url, `已复制好友邀请链接：${url}`);
  });

  // Game actions
  $('btn-draw-2').addEventListener('click', () => {
    window.TableAudio.ensure();
    app.selectedTileUid = null;
    sendAction({ type: 'act_draw' });
  });
  $('btn-pending-skip').addEventListener('click', () => sendAction({ type: 'act_resolve', payload: { skip: true } }));
  $('btn-revive-skip').addEventListener('click', () => sendAction({ type: 'act_resolve', payload: { skip: true } }));

  $('btn-hotseat-reveal').addEventListener('click', () => {
    if (!app.game) return;
    app.hotseatAckTurnKey = `${app.game.turnNumber}_${app.game.currentPlayer}`;
    $('hotseat-curtain').classList.add('hidden');
  });

  $('btn-rematch').addEventListener('click', () => {
    app.selectedTerrain = $('rematch-terrain').value;
    if (app.transport === 'local') {
      startLocalMatch(app.room.mode);
    } else {
      sendAction({ type: 'rematch', terrainId: $('rematch-terrain').value });
    }
  });
  $('btn-win-lobby').addEventListener('click', () => sendAction({ type: 'back_to_lobby' }));
  $('btn-win-home').addEventListener('click', leaveToHome);
  $('btn-leave-game').addEventListener('click', leaveToHome);

  // Drawers & Modals
  $('btn-toggle-log').addEventListener('click', () => $('log-drawer').classList.toggle('hidden'));
  $('btn-close-log').addEventListener('click', () => $('log-drawer').classList.add('hidden'));

  $('btn-aid-modal').addEventListener('click', () => $('aid-popup').classList.remove('hidden'));
  if ($('btn-top-aid')) $('btn-top-aid').addEventListener('click', () => $('aid-popup').classList.remove('hidden'));
  $('btn-close-aid').addEventListener('click', () => $('aid-popup').classList.add('hidden'));
  $('aid-popup').addEventListener('click', (e) => { if (e.target === $('aid-popup')) $('aid-popup').classList.add('hidden'); });

  $('btn-close-discard').addEventListener('click', () => $('discard-modal').classList.add('hidden'));
  $('discard-modal').addEventListener('click', (e) => { if (e.target === $('discard-modal')) $('discard-modal').classList.add('hidden'); });

  $('btn-home-assets').addEventListener('click', openAssetsModal);
  if ($('btn-top-assets')) $('btn-top-assets').addEventListener('click', openAssetsModal);
  $('btn-open-assets').addEventListener('click', openAssetsModal);
  $('btn-close-assets').addEventListener('click', () => $('assets-modal').classList.add('hidden'));
  $('assets-modal').addEventListener('click', (e) => { if (e.target === $('assets-modal')) $('assets-modal').classList.add('hidden'); });

  $('btn-enter-calib').addEventListener('click', () => {
    if (!app.game) {
      showToast('请先进入任意一场对局后再开启当前棋盘的坐标拖拽校准！', 2600);
      return;
    }
    $('assets-modal').classList.add('hidden');
    enterCalibMode();
  });
  $('btn-calib-exit').addEventListener('click', exitCalibMode);
  $('btn-calib-save').addEventListener('click', saveCalibLayout);
  $('btn-calib-reset').addEventListener('click', resetCalibLayout);

  $('btn-mute').addEventListener('click', () => {
    const muted = window.TableAudio.toggleMute();
    $('btn-mute').innerHTML = muted ? '🔇 <span class="btn-lbl">静音</span>' : '🔊 <span class="btn-lbl">音效</span>';
  });

  // Board Orientation (Vertical default vs Horizontal)
  document.querySelectorAll('.orient-opt').forEach((btn) => {
    btn.addEventListener('click', () => setBoardOrientation(btn.dataset.orient, true));
  });
  $('btn-toggle-orientation').addEventListener('click', () => {
    setBoardOrientation(app.boardOrientation === 'vertical' ? 'horizontal' : 'vertical');
  });

  // Mobile quick access to assets from Aid modal & collapsible rule chip
  const aidAssetsBtn = $('btn-aid-open-assets');
  if (aidAssetsBtn) {
    aidAssetsBtn.addEventListener('click', () => {
      $('aid-popup').classList.add('hidden');
      openAssetsModal();
    });
  }
  $('board-rule-chip').addEventListener('click', () => {
    $('board-rule-chip').classList.toggle('expanded');
  });
}

function leaveToHome() {
  clearLocalAI();
  closeOnlineWS();
  app.room = null;
  app.game = null;
  app.localEngine = null;
  app.selectedTileUid = null;
  exitCalibMode();
  $('log-drawer').classList.add('hidden');
  // Clear ?room= query param cleanly
  if (location.search) {
    try { history.replaceState(null, '', location.pathname); } catch {}
  }
  showScreen('home');
}

function copyText(text, msg) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => showToast(msg, 2800)).catch(() => showToast(text, 3500));
  } else {
    showToast(text, 3500);
  }
}

// ==================== LOBBY RENDER ====================
function renderLobby() {
  const room = app.room;
  if (!room) return;
  const isHost = room.hostId === app.clientId;
  const curTerrain = Core.getTerrainById(room.terrainId);

  $('lobby-code').textContent = room.code;
  const inviteUrl = `${location.origin}${location.pathname}?room=${room.code}`;
  $('lobby-invite-banner').innerHTML = `🔗 将此链接发给好友（手机/电脑浏览器直接打开即可入房）：<strong>${inviteUrl}</strong>`;

  [0, 1].forEach((idx) => {
    const s = room.seats[idx];
    const isMe = s.clientId === app.clientId;
    const color = idx === 0 ? '#dc2626' : '#2563eb';
    const label = idx === 0 ? '🔴 红方（先手 · 3牌）' : '🔵 蓝方（后手 · 4牌）';
    const status = s.occupied ? (s.clientId === room.hostId ? '👑 房主 (真人)' : '🧑 好友 (真人)') : s.isAI ? '🤖 智能 AI 补位' : '⏳ 等待好友加入';
    $(`seat-card-${idx}`).innerHTML = `
      <span class="seat-tag" style="background:${color}">${label}</span>
      <div class="seat-name-big">${s.name} ${isMe ? '(你)' : ''}</div>
      <div class="seat-meta">${status}</div>
    `;
  });

  $('lobby-terrain-select').value = room.terrainId;
  $('lobby-ai-select').value = room.aiDifficulty;
  $('lobby-terrain-select').disabled = !isHost;
  $('lobby-ai-select').disabled = !isHost;
  $('btn-swap-sides').classList.toggle('hidden', !isHost);
  $('btn-toggle-ai-seat').classList.toggle('hidden', !isHost || (room.seats[0].occupied && room.seats[1].occupied));
  $('btn-start-match').classList.toggle('hidden', !isHost);
  $('lobby-wait-text').classList.toggle('hidden', isHost);
  $('lobby-terrain-note').innerHTML = `<strong>${curTerrain.icon} ${curTerrain.name}（目标 ${curTerrain.targetMedals} 徽章）</strong>：${curTerrain.specialDesc}`;
}

// ==================== 1:1 TABLETOP GAME RENDER ====================
function renderGame() {
  const g = app.game;
  const r = app.room;
  if (!g || !r) return;

  const mySeat = app.yourSeat >= 0 ? app.yourSeat : 0;
  const oppSeat = 1 - mySeat;
  const me = g.players[mySeat];
  const opp = g.players[oppSeat];
  const isSpectator = app.yourSeat === -1;
  const activePlayer = g.pending ? g.pending.player : g.currentPlayer;
  const myTurn = g.winner === -1 && !isSpectator && activePlayer === mySeat;

  // Hotseat privacy curtain
  if (r.mode === 'hotseat' && g.winner === -1 && !g.pending) {
    const turnKey = `${g.turnNumber}_${g.currentPlayer}`;
    if (app.hotseatAckTurnKey !== turnKey && !(g.turnNumber === 1 && g.currentPlayer === 0 && !g.lastMove)) {
      $('hotseat-title').textContent = `请将屏幕交给 ${g.currentPlayer === 0 ? '🔴 红方司令' : '🔵 蓝方司令'}`;
      $('hotseat-curtain').classList.remove('hidden');
    } else {
      $('hotseat-curtain').classList.add('hidden');
    }
  } else {
    $('hotseat-curtain').classList.add('hidden');
  }

  $('tb-terrain-pill').textContent = `${g.terrain.icon} ${g.terrain.name}`;
  $('tb-target-pill').textContent = `胜负：集齐 ${g.terrain.targetMedals} 徽章 或 攻占总部`;
  $('tb-turn-pill').textContent = `第 ${g.turnNumber} 回合`;

  const tb = $('tb-status-banner');
  if (g.winner !== -1) {
    tb.textContent = `🏆 ${g.players[g.winner].name} 获胜！`;
    tb.className = `turn-banner ${g.winner === 0 ? 'turn-red' : 'turn-blue'}`;
  } else {
    tb.textContent = `${activePlayer === 0 ? '🔴' : '🔵'} ${g.players[activePlayer].name}${g.pending ? ' 结算技能' : activePlayer === app.yourSeat ? ' · 轮到你' : ' 思考中'}`;
    tb.className = `turn-banner ${activePlayer === 0 ? 'turn-red' : 'turn-blue'}`;
  }

  $('board-rule-chip').textContent = g.terrain.specialDesc;

  // TOP SHELF (Opponent)
  const oppShelf = $('opp-shelf');
  oppShelf.className = `player-shelf opp-shelf ${g.winner === -1 && activePlayer === oppSeat ? (oppSeat === 0 ? 'active-red' : 'active-blue') : ''}`;
  $('opp-name-tag').textContent = `${oppSeat === 0 ? '🔴' : '🔵'} ${opp.name}`;
  $('opp-hand-count').textContent = `手牌 ${opp.rackCount} / 8`;
  $('opp-medal-num').textContent = `${opp.medals} / ${g.terrain.targetMedals}`;
  renderMedalTray($('opp-medal-tray'), opp.medals, g.terrain.targetMedals);
  renderReserveSlot($('opp-reserve-stack'), oppSeat, opp.reserveCount);
  $('opp-removed-pill').innerHTML = `📦<br/>暗移 ${opp.removedCount ?? 4}`;
  renderDiscardSlot($('opp-discard-stack'), oppSeat, opp.discard, () => openDiscardModal(opp));

  // Compact mobile opponent HUD
  $('opp-mob-name').textContent = `${oppSeat === 0 ? '🔴' : '🔵'} ${opp.name}`;
  $('opp-mob-hand').textContent = `🃏${opp.rackCount}/8`;
  $('opp-mob-res').textContent = `牌${opp.reserveCount}`;
  $('opp-mob-rem').textContent = `📦${opp.removedCount ?? 4}`;
  const oppMobDisc = $('opp-mob-disc-btn');
  oppMobDisc.textContent = `弃${opp.discard.length}`;
  oppMobDisc.onclick = () => openDiscardModal(opp);
  $('opp-mob-medal').textContent = `★${opp.medals}/${g.terrain.targetMedals}`;

  const oppBackUrl = getBackImg(oppSeat);
  $('opp-rack').innerHTML =
    opp.rackCount === 0
      ? `<span style="font-size:11.5px;color:#fef3c7;opacity:0.7;">空手牌架</span>`
      : opp.rack
          .map(
            (t) =>
              `<div class="card-back-tile owner-${oppSeat} ${t.frozen ? 'is-frozen' : ''}" ${oppBackUrl ? `style="background-image:url('${oppBackUrl}')"` : ''}>${t.frozen ? '❄️' : oppBackUrl ? '' : '★'}</div>`
          )
          .join('');

  // BOTTOM SHELF (You)
  const myShelf = $('my-shelf');
  myShelf.className = `player-shelf my-shelf ${g.winner === -1 && activePlayer === mySeat ? (mySeat === 0 ? 'active-red' : 'active-blue') : ''}`;
  $('my-medal-num').textContent = `${me.medals} / ${g.terrain.targetMedals}`;
  renderMedalTray($('my-medal-tray'), me.medals, g.terrain.targetMedals);
  renderReserveSlot($('my-reserve-visual'), mySeat, me.reserveCount);
  $('my-removed-pill').innerHTML = `📦<br/>暗移 ${me.removedCount ?? 4}`;
  renderDiscardSlot($('my-discard-stack'), mySeat, me.discard, () => openDiscardModal(me));

  // Compact mobile my-shelf chips
  $('my-mob-medal').textContent = `★${me.medals}/${g.terrain.targetMedals}`;
  $('my-mob-rem').textContent = `📦暗移${me.removedCount ?? 4}`;
  const myMobDisc = $('my-mob-disc-btn');
  myMobDisc.textContent = `弃${me.discard.length}`;
  myMobDisc.onclick = () => openDiscardModal(me);

  const drawBtn = $('btn-draw-2');
  const canDrawNow = myTurn && g.canDraw && !g.pending && !app.calibMode;
  drawBtn.disabled = !canDrawNow || isSpectator;
  drawBtn.classList.toggle('can-draw-pulse', canDrawNow);

  renderMyRack(g, myTurn, mySeat, isSpectator);

  // Pending bar
  const pb = $('pending-bar');
  if (g.winner === -1 && g.pending && g.pending.player === app.yourSeat && g.pending.type !== 'cemetery_revive') {
    pb.classList.remove('hidden');
    $('pending-text').textContent = g.pending.prompt;
  } else {
    pb.classList.add('hidden');
  }

  // Cemetery revive modal
  if (g.winner === -1 && g.pending && g.pending.type === 'cemetery_revive' && g.pending.player === app.yourSeat) {
    $('revive-modal').classList.remove('hidden');
    const myDisc = g.players[app.yourSeat].discard || [];
    $('revive-list').innerHTML = myDisc.map((t) => renderTileCardHTML(t, app.yourSeat, false, false)).join('');
    $('revive-list')
      .querySelectorAll('.troop-tile')
      .forEach((card) => {
        card.addEventListener('click', () => sendAction({ type: 'act_resolve', payload: { tileUid: card.dataset.uid } }));
      });
  } else {
    $('revive-modal').classList.add('hidden');
  }

  // Victory modal
  if (g.winner !== -1) {
    $('victory-modal').classList.remove('hidden');
    const w = g.players[g.winner];
    $('win-title').textContent = `${g.winner === 0 ? '🔴' : '🔵'} ${w.name} 赢得胜利！`;
    $('win-reason').textContent = g.winReason;
    $('win-summary').innerHTML = `🔴 ${g.players[0].name}：★ ${g.players[0].medals} 徽章 &nbsp;｜&nbsp; 🔵 ${g.players[1].name}：★ ${g.players[1].medals} 徽章`;
    const isHost = r.hostId === app.clientId;
    $('rematch-terrain').value = r.terrainId;
    $('rematch-terrain').classList.toggle('hidden', !isHost);
    $('btn-rematch').classList.toggle('hidden', !isHost);
    $('btn-win-lobby').classList.toggle('hidden', !isHost || r.mode !== 'online');
  } else {
    $('victory-modal').classList.add('hidden');
  }

  $('battle-log').innerHTML = [...g.logs]
    .reverse()
    .map((l) => `<div class="log-entry"><strong>T${l.turn}</strong> ${l.text}</div>`)
    .join('');

  renderBoardSVG(g, myTurn);
  restoreInspectorState();
}

function renderMedalTray(el, count, target) {
  const totalSlots = Math.max(target, count);
  el.innerHTML = Array.from({ length: totalSlots })
    .map((_, i) => `<span class="medal-pip ${i < count ? 'filled' : ''}">${i < count ? '★' : ''}</span>`)
    .join('');
}

function renderReserveSlot(el, ownerIdx, reserveCount) {
  if (reserveCount <= 0) {
    el.innerHTML = `<div class="pile-empty">牌库<br/>已空</div>`;
    return;
  }
  const backUrl = getBackImg(ownerIdx);
  el.innerHTML = `
    <div class="pile-card-top back-${ownerIdx}" ${backUrl ? `style="background-image:url('${backUrl}')"` : ''}>
      <span class="pile-tag-top">牌库</span>
      ${backUrl ? '' : '<span style="font-size:20px;color:rgba(255,255,255,0.85);">★</span>'}
      <span class="pile-count-badge">${reserveCount}</span>
    </div>
  `;
}

function renderDiscardSlot(el, ownerIdx, discardArr, onClick) {
  el.onclick = onClick;
  if (!discardArr || discardArr.length === 0) {
    el.innerHTML = `<div class="pile-empty">弃牌<br/>0</div>`;
    return;
  }
  const top = discardArr[discardArr.length - 1];
  const def = Core.TROOP_TYPES[top.typeId];
  el.innerHTML = `
    <div class="pile-card-top back-${ownerIdx}">
      <img class="pile-art-img" src="${getTroopImg(def.code)}" alt="${def.shortName}" />
      <span class="pile-tag-top">弃牌</span>
      <span class="pile-count-badge">${discardArr.length}</span>
    </div>
  `;
}

function openDiscardModal(player) {
  $('discard-modal-title').textContent = `${player.index === 0 ? '🔴' : '🔵'} ${player.name} 的明置弃牌堆（共 ${player.discard.length} 枚）`;
  const grid = $('discard-modal-grid');
  if (!player.discard.length) {
    grid.innerHTML = `<div class="muted-empty" style="padding:18px;">弃牌堆目前为空</div>`;
  } else {
    grid.innerHTML = player.discard.map((t) => renderTileCardHTML(t, player.index, false, false)).join('');
  }
  $('discard-modal').classList.remove('hidden');
}

function renderTileCardHTML(tile, ownerIdx, selected, disabled) {
  const def = Core.TROOP_TYPES[tile.typeId];
  const icon = SKILL_ICONS[tile.typeId];
  return `
    <div class="troop-tile owner-${ownerIdx} ${selected ? 'selected' : ''} ${disabled ? 'disabled' : ''} ${tile.frozen ? 'is-frozen' : ''}" data-uid="${tile.uid}">
      <img class="tile-art-img" src="${getTroopImg(def.code)}" alt="${def.shortName}" />
      <span class="tile-val-badge">${def.isWild ? '★' : def.value}</span>
      ${icon ? `<span class="tile-icon-badge">${icon}</span>` : ''}
      ${tile.frozen ? `<span class="tile-frozen-veil">❄️ 封锁</span>` : ''}
    </div>
  `;
}

function renderMyRack(g, myTurn, seat, isSpectator) {
  const me = g.players[seat];
  $('rack-owner-label').textContent = isSpectator
    ? '👀 观战模式（双方手牌保密）'
    : `${seat === 0 ? '🔴' : '🔵'} ${me.name}的木质牌架`;
  $('rack-count-pill').textContent = `${me.rackCount} / 8`;

  const canPlaceNow = myTurn && !app.calibMode && (!g.pending || g.pending.type === 'capn_extra_place');
  const rackEl = $('my-rack');

  if (isSpectator || me.rack.length === 0) {
    rackEl.innerHTML = `<div style="color:#fef3c7;font-size:13px;font-weight:700;padding:8px;">${isSpectator ? '观战中，实时同步双方落子' : '牌架为空，请点击左侧暗置牌库抽 2 枚部队！'}</div>`;
    return;
  }

  rackEl.innerHTML = me.rack
    .map((t) => {
      if (t.hidden) return '';
      const targets = g.legalByTile[t.uid] || [];
      const disabled = !canPlaceNow || targets.length === 0;
      return renderTileCardHTML(t, seat, t.uid === app.selectedTileUid, disabled);
    })
    .join('');

  rackEl.querySelectorAll('.troop-tile').forEach((card) => {
    const uid = card.dataset.uid;
    const tile = me.rack.find((t) => t.uid === uid);
    card.addEventListener('mouseenter', () => {
      if (tile && !tile.hidden) showTroopTooltip(tile.typeId, g.legalByTile[uid]?.length || 0);
    });
    card.addEventListener('mouseleave', hideTooltip);
    card.addEventListener('click', () => {
      if (card.classList.contains('disabled')) {
        window.TableAudio.playError();
        if (tile?.frozen) showToast('❄️ 该部队本回合已被敌方哨塔封锁，下回合自动解封！');
        else showToast(canPlaceNow ? '该部队当前没有符合连路或压制规则的基地！' : '当前不是放置时机');
        return;
      }
      window.TableAudio.playTileSelect();
      app.selectedTileUid = app.selectedTileUid === uid ? null : uid;
      if (app.selectedTileUid && tile) showTroopTooltip(tile.typeId, g.legalByTile[uid]?.length || 0);
      renderGame();
    });
  });
}

// ==================== NON-OCCLUDING INSPECTOR BAR ====================
function showTroopTooltip(typeId, targetCount) {
  const def = Core.TROOP_TYPES[typeId];
  const tt = $('hover-tooltip');
  tt.innerHTML = `
    <div class="insp-card">
      <img class="insp-img" src="${getTroopImg(def.code)}" alt="${def.shortName}" />
      <div class="insp-body">
        <div class="insp-title">${def.name}（战力 ${def.isWild ? '万能★' : def.value}）<span class="insp-target-badge">可放 ${targetCount} 处</span></div>
        <div class="insp-desc"><strong>${def.abilityTitle}</strong>：${def.abilityDesc}</div>
      </div>
    </div>
  `;
}

function showBaseTooltip(g, base) {
  const stack = g.stacks[base.id] || [];
  const mySeat = app.yourSeat >= 0 ? app.yourSeat : 0;
  let title =
    base.hq === 0
      ? `🔴 红方总部${mySeat === 0 ? ' (我方)' : ' (敌方)'}`
      : base.hq === 1
      ? `🔵 蓝方总部${mySeat === 1 ? ' (我方)' : ' (敌方)'}`
      : `基地 ${base.id.toUpperCase()}`;
  if (base.specialLabel) title += ` · ${base.specialLabel}`;

  const tt = $('hover-tooltip');
  if (stack.length === 0) {
    tt.innerHTML = `<div class="insp-idle"><strong>${title}</strong> — 当前为空基地</div>`;
  } else {
    const top = stack[stack.length - 1];
    const topDef = Core.TROOP_TYPES[top.typeId];
    const pills = [...stack]
      .reverse()
      .map((t, idx) => {
        const d = Core.TROOP_TYPES[t.typeId];
        const bg = t.owner === 0 ? '#ffe4e6' : '#dbeafe';
        const col = t.owner === 0 ? '#b91c1c' : '#1d4ed8';
        return `<span class="stack-pill" style="background:${bg};color:${col}">${idx === 0 ? '顶:' : ''}${d.shortName}(${d.isWild ? '★' : d.value})</span>`;
      })
      .join('');
    tt.innerHTML = `
      <div class="insp-card">
        <img class="insp-img" src="${getTroopImg(topDef.code)}" alt="${topDef.shortName}" />
        <div class="insp-body">
          <div class="insp-title">${title}（共 ${stack.length} 层）</div>
          <div>${pills}</div>
        </div>
      </div>
    `;
  }
}

function restoreInspectorState() {
  const g = app.game;
  const tt = $('hover-tooltip');
  if (!g || !tt) return;
  const mySeat = app.yourSeat >= 0 ? app.yourSeat : 0;
  if (app.selectedTileUid) {
    const tile = g.players[mySeat]?.rack?.find((t) => t.uid === app.selectedTileUid);
    if (tile && !tile.hidden) {
      showTroopTooltip(tile.typeId, g.legalByTile[tile.uid]?.length || 0);
      return;
    }
  }
  const activePlayer = g.pending ? g.pending.player : g.currentPlayer;
  const isMyTurn = g.winner === -1 && app.yourSeat >= 0 && activePlayer === mySeat;
  if (g.winner !== -1) {
    tt.innerHTML = `<div class="insp-idle">🏆 对局已结束，点击地图基地可复盘查看堆叠详情</div>`;
  } else if (isMyTurn) {
    tt.innerHTML = `<div class="insp-idle">💡 点选下方部队再点发光基地部署，或点击「抽2枚」补牌；轻点任意基地可查堆叠</div>`;
  } else {
    tt.innerHTML = `<div class="insp-idle">⏳ 等待对手行动… 轻点地图任意基地可查看堆叠详情</div>`;
  }
}

function hideTooltip() {
  restoreInspectorState();
}

// ==================== SVG BOARD RENDERER ====================
function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

function medalOffsets(count) {
  if (count === 1) return [[0, 0]];
  if (count === 2) return [[-15, 0], [15, 0]];
  return [[0, -13], [-15, 11], [15, 11]];
}

function renderBoardSVG(g, myTurn) {
  const svg = $('board-svg');
  svg.innerHTML = '';

  const viewerSeat = app.yourSeat >= 0 ? app.yourSeat : 0;
  const xform = getBoardTransform(app.boardOrientation, viewerSeat);
  svg.setAttribute('viewBox', `0 0 ${xform.vw} ${xform.vh}`);

  const t = getResolvedTerrain(g.terrain);
  const posById = new Map(t.bases.map((b) => [b.id, xform.toView(b.x, b.y)]));
  const conn0 = new Set(g.connectedOwned[0]);
  const conn1 = new Set(g.connectedOwned[1]);

  let highlightTargets = new Set();
  let highlightKind = 'place';
  if (!app.calibMode) {
    if (myTurn && g.pending && ['jumbo_discard', 'castle_recall', 'volcano_push_pick', 'volcano_push_dest'].includes(g.pending.type)) {
      highlightTargets = new Set(g.pending.targets || []);
      highlightKind = 'pending';
    } else if (myTurn && app.selectedTileUid && (!g.pending || g.pending.type === 'capn_extra_place')) {
      highlightTargets = new Set(g.legalByTile[app.selectedTileUid] || []);
      highlightKind = 'place';
    }
  }

  window.ToyBattleMapArt.renderBackdrop(svg, svgEl, t, getMapCustomImg(t.id), xform.backdropTransform, xform.rotDeg);

  // Regions & physical medals
  const regionStateMap = new Map(g.regions.map((r) => [r.id, r]));
  for (const rGeo of t.regions) {
    const r = regionStateMap.get(rGeo.id) || rGeo;
    const pts = rGeo.bases.map((bid) => posById.get(bid)).filter(Boolean);
    const ptStr = pts.map((p) => `${p.x},${p.y}`).join(' ');
    let fill = t.theme.dark ? 'rgba(255,255,255,0.06)' : 'rgba(255, 250, 232, 0.22)';
    let stroke = t.theme.dark ? 'rgba(250,204,21,0.34)' : 'rgba(146, 64, 14, 0.3)';
    if (r.claimedBy === 0) {
      fill = 'rgba(220, 38, 38, 0.24)';
      stroke = 'rgba(220, 38, 38, 0.72)';
    } else if (r.claimedBy === 1) {
      fill = 'rgba(37, 99, 235, 0.24)';
      stroke = 'rgba(37, 99, 235, 0.72)';
    }

    svg.appendChild(
      svgEl('polygon', {
        points: ptStr,
        fill: r.claimedBy === -1 && t.useBackdropRoads ? 'transparent' : fill,
        stroke: r.claimedBy === -1 && t.useBackdropRoads ? 'none' : stroke,
        'stroke-width': 2,
        'stroke-dasharray': r.claimedBy === -1 ? '6,5' : 'none',
      })
    );

    const rc = xform.toView(rGeo.cx, rGeo.cy);
    const mg = svgEl('g', {
      class: app.calibMode ? 'base-node calib-draggable' : '',
      transform: `translate(${rc.x}, ${rc.y})`,
    });
    const offs = medalOffsets(r.medals);

    for (const [ox, oy] of offs) {
      if (r.claimedBy === -1) {
        const coin = svgEl('g', { transform: `translate(${ox}, ${oy})`, filter: 'url(#medalShadow)' });
        coin.appendChild(svgEl('circle', { cy: 2.5, r: 14.5, fill: '#78350f' }));
        coin.appendChild(svgEl('circle', { r: 14.5, fill: 'url(#goldMedalGrad)', stroke: '#78350f', 'stroke-width': 2 }));
        coin.appendChild(svgEl('circle', { r: 10.5, fill: 'none', stroke: '#fef9c3', 'stroke-width': 1.2, 'stroke-dasharray': '2.5,2' }));
        const st = svgEl('text', { y: 5, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 900, fill: '#78350f' });
        st.textContent = '★';
        coin.appendChild(st);
        mg.appendChild(coin);
      } else {
        const col = r.claimedBy === 0 ? '#ef4444' : '#3b82f6';
        mg.appendChild(
          svgEl('circle', {
            cx: ox,
            cy: oy,
            r: 14.5,
            fill: t.useBackdropRoads ? 'rgba(15, 23, 42, 0.88)' : 'rgba(255,255,255,0.2)',
            stroke: col,
            'stroke-width': 2.2,
            'stroke-dasharray': '4,3',
          })
        );
        const ck = svgEl('text', { x: ox, y: oy + 4.5, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 900, fill: col });
        ck.textContent = '✓';
        mg.appendChild(ck);
      }
    }

    if (app.calibMode) {
      mg.addEventListener('pointerdown', (ev) => startCalibDrag(ev, 'region', rGeo.id));
    }
    svg.appendChild(mg);
  }

  // Edges & Supply Lines (supports optional curved/bent waypoints for official photo maps!)
  const customMapActive = !!getMapCustomImg(t.id);
  const usePrintedTracks = !!t.useBackdropRoads && !customMapActive && !app.calibMode;
  for (const [u, v] of t.edges) {
    const a = posById.get(u);
    const b = posById.get(v);
    if (!a || !b) continue;

    const rawWaypoints =
      t.edgePaths?.[`${u}|${v}`] ||
      (t.edgePaths?.[`${v}|${u}`] ? [...t.edgePaths[`${v}|${u}`]].reverse() : null);
    const pts = rawWaypoints
      ? [a, ...rawWaypoints.map(([wx, wy]) => xform.toView(wx, wy)), b]
      : [a, b];
    const ptsStr = pts.map((p) => `${p.x},${p.y}`).join(' ');

    if (!usePrintedTracks) {
      svg.appendChild(svgEl('polyline', { points: ptsStr, fill: 'none', stroke: 'rgba(43, 29, 20, 0.72)', 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      svg.appendChild(svgEl('polyline', { points: ptsStr, fill: 'none', stroke: t.theme.road, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      svg.appendChild(svgEl('polyline', { points: ptsStr, fill: 'none', stroke: 'rgba(120, 80, 40, 0.35)', 'stroke-width': 2, 'stroke-dasharray': '5,7', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    }

    if (conn0.has(u) && conn0.has(v)) {
      svg.appendChild(svgEl('polyline', { points: ptsStr, fill: 'none', stroke: '#ef4444', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      svg.appendChild(svgEl('polyline', { points: ptsStr, fill: 'none', stroke: '#fecaca', 'stroke-width': 2.2, 'stroke-dasharray': '8,6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    } else if (conn1.has(u) && conn1.has(v)) {
      svg.appendChild(svgEl('polyline', { points: ptsStr, fill: 'none', stroke: '#2563eb', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      svg.appendChild(svgEl('polyline', { points: ptsStr, fill: 'none', stroke: '#bfdbfe', 'stroke-width': 2.2, 'stroke-dasharray': '8,6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    }
  }

  // Bases, HQs & Troop Tiles
  for (const base of t.bases) {
    const stack = g.stacks[base.id] || [];
    const top = stack.length > 0 ? stack[stack.length - 1] : null;
    const isHQ = base.hq === 0 || base.hq === 1;
    const isTarget = highlightTargets.has(base.id);
    const isLast = g.lastMove && g.lastMove.baseId === base.id;
    const bp = posById.get(base.id);

    const grp = svgEl('g', {
      class: `base-node ${isTarget ? 'legal-target' : ''} ${app.calibMode ? 'calib-draggable' : ''}`,
      transform: `translate(${bp.x}, ${bp.y})`,
    });

    const radius = isHQ ? 40 : 30;
    // Generous transparent touch hit area for mobile fingers
    grp.appendChild(svgEl('circle', { r: radius + 10, fill: 'transparent' }));
    if (isLast && !app.calibMode) {
      grp.appendChild(svgEl('circle', { r: radius + 10, fill: 'none', stroke: '#facc15', 'stroke-width': 4, 'stroke-dasharray': '7,4' }));
    }
    if (isTarget) {
      const ringColor = isHQ ? '#facc15' : highlightKind === 'pending' ? '#f97316' : '#22c55e';
      grp.appendChild(svgEl('circle', { class: 'legal-ring', r: radius + 8, fill: isHQ ? 'rgba(250,204,21,0.22)' : 'rgba(34,197,94,0.22)', stroke: ringColor, 'stroke-width': 5.5 }));
    }

    const useHdBackdrop = !!t.hdBackdrop && !customMapActive;
    if (isHQ) {
      window.ToyBattleMapArt.renderFortressHQ(svgEl, grp, base.hq, useHdBackdrop);
      if (base.specialLabel && !top) {
        grp.appendChild(svgEl('rect', { x: -24, y: -36, width: 48, height: 15, rx: 7.5, fill: '#fef3c7', stroke: '#b45309', 'stroke-width': 1.5 }));
        const spHq = svgEl('text', { y: -25, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 900, fill: '#78350f' });
        spHq.textContent = base.specialLabel;
        grp.appendChild(spHq);
      }
    } else {
      window.ToyBattleMapArt.renderBasePad(svgEl, grp, base, t, useHdBackdrop);
      if (base.specialLabel && !top) {
        if (useHdBackdrop) {
          grp.appendChild(svgEl('rect', { x: -25, y: 18, width: 50, height: 16, rx: 8, fill: 'rgba(24, 15, 10, 0.86)', stroke: '#fde047', 'stroke-width': 1.4 }));
          const sp = svgEl('text', { y: 29.5, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 900, fill: '#fef3c7' });
          sp.textContent = base.specialLabel;
          grp.appendChild(sp);
        } else {
          const sp = svgEl('text', {
            y: 4,
            'text-anchor': 'middle',
            'font-size': 11,
            'font-weight': 900,
            fill: base.special === 'anti_effect' || base.special === 'cemetery_revive' ? '#e0f2fe' : '#14532d',
          });
          sp.textContent = base.specialLabel;
          grp.appendChild(sp);
        }
      }
    }

    if (top) {
      const def = Core.TROOP_TYPES[top.typeId];
      const ownerColor = top.owner === 0 ? '#dc2626' : '#2563eb';
      const ownerDark = top.owner === 0 ? '#7f1d1d' : '#1e3a8a';
      const tileGroup = svgEl('g', { filter: 'url(#tileShadow)' });

      if (stack.length > 1) {
        const showCount = Math.min(3, stack.length - 1);
        for (let k = showCount; k >= 1; k--) {
          const buried = stack[stack.length - 1 - k];
          const bCol = buried && buried.owner === 0 ? '#b91c1c' : '#1d4ed8';
          tileGroup.appendChild(svgEl('rect', { x: -26, y: -26 + k * 4.5, width: 52, height: 52, rx: 12, fill: bCol, stroke: '#1c1917', 'stroke-width': 2 }));
        }
      }

      tileGroup.appendChild(svgEl('rect', { x: -27, y: -24, width: 54, height: 54, rx: 12, fill: ownerDark }));
      tileGroup.appendChild(svgEl('rect', { x: -27, y: -27, width: 54, height: 54, rx: 12, fill: ownerColor, stroke: '#1c1917', 'stroke-width': 2.5 }));
      tileGroup.appendChild(svgEl('rect', { x: -24, y: -24, width: 48, height: 48, rx: 9, fill: top.owner === 0 ? 'url(#redTileBg)' : 'url(#blueTileBg)' }));
      tileGroup.appendChild(
        svgEl('image', {
          href: getTroopImg(def.code),
          x: -23,
          y: -23,
          width: 46,
          height: 46,
          'clip-path': 'url(#tileArtClip)',
          preserveAspectRatio: 'xMidYMid meet',
        })
      );
      tileGroup.appendChild(svgEl('rect', { x: -24, y: -24, width: 48, height: 48, rx: 9, fill: 'none', stroke: ownerColor, 'stroke-width': 1.8 }));

      tileGroup.appendChild(svgEl('circle', { cx: -23, cy: -23, r: 12.5, fill: ownerColor, stroke: '#ffffff', 'stroke-width': 2.2 }));
      const valTxt = svgEl('text', { x: -23, y: -18.5, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 900, fill: '#ffffff' });
      valTxt.textContent = def.isWild ? '★' : String(def.value);
      tileGroup.appendChild(valTxt);

      const mini = SKILL_ICONS[top.typeId];
      if (mini) {
        tileGroup.appendChild(svgEl('rect', { x: 8, y: -30, width: 22, height: 15, rx: 7, fill: '#1c1917', stroke: '#fde047', 'stroke-width': 1.5 }));
        const mTxt = svgEl('text', { x: 19, y: -19, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 900, fill: '#fde047' });
        mTxt.textContent = mini;
        tileGroup.appendChild(mTxt);
      }

      if (stack.length > 1) {
        tileGroup.appendChild(svgEl('rect', { x: 9, y: 13, width: 23, height: 16, rx: 8, fill: '#1c1917', stroke: '#ffffff', 'stroke-width': 1.6 }));
        const stTxt = svgEl('text', { x: 20.5, y: 24.5, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 900, fill: '#facc15' });
        stTxt.textContent = `×${stack.length}`;
        tileGroup.appendChild(stTxt);
      }

      grp.appendChild(tileGroup);

      if (base.specialLabel) {
        grp.appendChild(svgEl('rect', { x: -25, y: 29, width: 50, height: 15, rx: 7, fill: '#fef3c7', stroke: '#b45309', 'stroke-width': 1.5 }));
        const sp2 = svgEl('text', { y: 40, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 900, fill: '#78350f' });
        sp2.textContent = base.specialLabel;
        grp.appendChild(sp2);
      }
    }

    if (app.calibMode) {
      grp.addEventListener('pointerdown', (ev) => startCalibDrag(ev, 'base', base.id));
    } else {
      grp.addEventListener('mouseenter', () => showBaseTooltip(g, base));
      grp.addEventListener('mouseleave', hideTooltip);
      grp.addEventListener('click', () => {
        if (isTarget) {
          window.TableAudio.ensure();
          if (highlightKind === 'pending') {
            sendAction({ type: 'act_resolve', payload: { baseId: base.id } });
          } else if (app.selectedTileUid) {
            sendAction({ type: 'act_place', tileUid: app.selectedTileUid, baseId: base.id });
            app.selectedTileUid = null;
          }
        } else if (myTurn && app.selectedTileUid) {
          showBaseTooltip(g, base);
          window.TableAudio.playError();
          showToast('该基地无法放置选中的部队（需满足连路与战力压制规则）', 1800);
        } else {
          showBaseTooltip(g, base);
        }
      });
    }

    svg.appendChild(grp);
  }
}

// ==================== LOCAL ASSET PACK & CALIBRATOR (localStorage) ====================
function openAssetsModal() {
  renderAssetsModal();
  $('assets-modal').classList.remove('hidden');
}

function renderAssetsModal() {
  const makeSlot = (category, key, label, previewUrl, isMap = false) => {
    const isCustom = !!app.custom?.[category]?.[key];
    return `
      <div class="asset-slot ${isCustom ? 'customized' : ''}">
        ${previewUrl ? `<img class="asset-preview ${isMap ? 'map-prev' : ''}" src="${previewUrl}" alt="${label}" />` : `<div class="asset-preview ${isMap ? 'map-prev' : ''}" style="display:flex;align-items:center;justify-content:center;font-size:11px;color:#64748b;">默认SVG</div>`}
        <span class="asset-slot-name">${label} ${isCustom ? '✓' : ''}</span>
        <div class="asset-slot-btns">
          <label class="file-pick-lbl">替换<input type="file" accept="image/png,image/jpeg,image/webp" data-cat="${category}" data-key="${key}" /></label>
          ${isCustom ? `<button class="tiny-btn" data-reset-cat="${category}" data-reset-key="${key}">恢复</button>` : ''}
        </div>
      </div>
    `;
  };

  $('asset-troops-grid').innerHTML = Core.TROOP_ORDER.map((tid) => {
    const tr = Core.TROOP_TYPES[tid];
    return makeSlot('troops', tr.code, `${tr.isWild ? '★' : tr.value} ${tr.shortName}`, getTroopImg(tr.code));
  }).join('');

  $('asset-backs-grid').innerHTML = [
    makeSlot('backs', 'red', '🔴 红方卡背', getBackImg(0)),
    makeSlot('backs', 'blue', '🔵 蓝方卡背', getBackImg(1)),
  ].join('');

  $('asset-maps-grid').innerHTML = Core.TERRAINS.map((t) => {
    const builtIn = t.id === 'metal_x' ? 'assets/maps/metal_x.jpg' : `assets/maps/${t.id}.jpg?v=2`;
    return makeSlot('maps', t.id, `${t.icon} ${t.name}`, getMapCustomImg(t.id) || builtIn, true);
  }).join('');

  $('assets-modal').querySelectorAll('input[type="file"]').forEach((inp) => {
    inp.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        app.custom[inp.dataset.cat][inp.dataset.key] = reader.result;
        if (saveCustomStorage()) {
          renderTroopAidGrids();
          renderAssetsModal();
          if (app.game) renderGame();
          showToast('✅ 已保存自定义素材！');
        }
      };
      reader.readAsDataURL(file);
    });
  });

  $('assets-modal').querySelectorAll('[data-reset-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      delete app.custom[btn.dataset.resetCat][btn.dataset.resetKey];
      saveCustomStorage();
      renderTroopAidGrids();
      renderAssetsModal();
      if (app.game) renderGame();
      showToast('已恢复默认素材');
    });
  });
}

function enterCalibMode() {
  if (!app.game) return;
  const resolved = getResolvedTerrain(app.game.terrain);
  app.calibDraft = {
    bases: Object.fromEntries(resolved.bases.map((b) => [b.id, { x: Math.round(b.x), y: Math.round(b.y) }])),
    regions: Object.fromEntries(resolved.regions.map((r) => [r.id, { cx: Math.round(r.cx), cy: Math.round(r.cy) }])),
  };
  app.calibMode = true;
  app.selectedTileUid = null;
  $('calib-bar').classList.remove('hidden');
  renderGame();
}

function exitCalibMode() {
  app.calibMode = false;
  app.calibDraft = null;
  app.draggingNode = null;
  $('calib-bar').classList.add('hidden');
  if (app.game) renderGame();
}

function startCalibDrag(ev, kind, id) {
  ev.preventDefault();
  app.draggingNode = { kind, id };
}

function bindCalibDrag() {
  window.addEventListener('pointermove', (ev) => {
    if (!app.calibMode || !app.draggingNode || !app.calibDraft) return;
    const svg = $('board-svg');
    const rect = svg.getBoundingClientRect();
    const viewerSeat = app.yourSeat >= 0 ? app.yourSeat : 0;
    const xform = getBoardTransform(app.boardOrientation, viewerSeat);
    const vx = ((ev.clientX - rect.left) / rect.width) * xform.vw;
    const vy = ((ev.clientY - rect.top) / rect.height) * xform.vh;
    const c = xform.toCanonical(vx, vy);
    const x = Math.max(30, Math.min(890, Math.round(c.x)));
    const y = Math.max(30, Math.min(550, Math.round(c.y)));
    if (app.draggingNode.kind === 'base') app.calibDraft.bases[app.draggingNode.id] = { x, y };
    else app.calibDraft.regions[app.draggingNode.id] = { cx: x, cy: y };
    if (app.game) renderBoardSVG(app.game, false);
  });
  window.addEventListener('pointerup', () => { app.draggingNode = null; });
}

function saveCalibLayout() {
  if (!app.game || !app.calibDraft) return;
  app.custom.layouts[app.game.terrain.id] = app.calibDraft;
  if (saveCustomStorage()) {
    showToast('✅ 已保存当前地图基地与徽章坐标！');
    exitCalibMode();
  }
}

function resetCalibLayout() {
  if (!app.game) return;
  delete app.custom.layouts[app.game.terrain.id];
  saveCustomStorage();
  showToast('已恢复该地图默认坐标');
  exitCalibMode();
}

boot();
