import { DurableObject } from 'cloudflare:workers';
import { TERRAINS, ToyBattleEngine, chooseAIMove } from './game-core.mjs';

const ALLOWED_ORIGINS = new Set([
  'https://zqlab.top',
  'https://www.zqlab.top',
  'https://board.zqlab.top',
  'https://zqpei.github.io',
]);

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const allow =
    ALLOWED_ORIGINS.has(origin) || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')
      ? origin
      : 'https://zqlab.top';
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}

function jsonResp(request, body, status = 200) {
  return Response.json(body, {
    status,
    headers: {
      ...corsHeaders(request),
      'Cache-Control': 'no-store',
    },
  });
}

export class ToyBattleRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.initialized = false;
    this.code = '';
    this.hostId = null;
    this.phase = 'lobby';
    this.terrainId = 'battlefield';
    this.aiDifficulty = 'normal';
    this.seats = [
      { index: 0, occupied: false, isAI: false, clientId: null, name: '等待红方加入...' },
      { index: 1, occupied: false, isAI: false, clientId: null, name: '等待蓝方加入...' },
    ];
    this.engine = null;
    this.clients = new Map(); // clientId -> { ws, seat }
    this.clientSeq = 1;
    this.aiTimer = null;
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/exists') {
      return Response.json({ active: this.initialized && this.clients.size > 0 });
    }

    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('Expected WebSocket', { status: 426 });
    }

    const match = url.pathname.match(/^\/room\/(\d{4})\/ws$/);
    if (!match) return new Response('Invalid room path', { status: 400 });
    const roomCode = match[1];
    if (!this.code) this.code = roomCode;

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();

    const clientId = `c_${this.clientSeq++}`;
    const session = { ws: server, clientId, seat: -1 };
    this.clients.set(clientId, session);

    this.safeSend(server, { type: 'welcome', clientId });

    server.addEventListener('message', (ev) => {
      let msg;
      try {
        msg = JSON.parse(typeof ev.data === 'string' ? ev.data : '');
      } catch {
        return;
      }
      this.handleMessage(session, msg);
    });

    server.addEventListener('close', () => this.handleClose(session));
    server.addEventListener('error', () => this.handleClose(session));

    return new Response(null, { status: 101, webSocket: client });
  }

  safeSend(ws, obj) {
    try {
      if (ws.readyState === 1) ws.send(JSON.stringify(obj));
    } catch {}
  }

  broadcast(obj) {
    const raw = JSON.stringify(obj);
    for (const s of this.clients.values()) {
      try {
        if (s.ws.readyState === 1) s.ws.send(raw);
      } catch {}
    }
  }

  getRoomPayload() {
    return {
      code: this.code,
      mode: 'online',
      hostId: this.hostId,
      phase: this.phase,
      terrainId: this.terrainId,
      aiDifficulty: this.aiDifficulty,
      seats: this.seats.map((s) => ({
        index: s.index,
        occupied: s.occupied,
        isAI: s.isAI,
        clientId: s.clientId,
        name: s.name,
      })),
    };
  }

  broadcastState() {
    const roomPayload = this.getRoomPayload();
    for (const c of this.clients.values()) {
      const gamePayload = this.phase === 'playing' && this.engine ? this.engine.getStateFor(c.seat, false) : null;
      this.safeSend(c.ws, {
        type: 'room_sync',
        yourSeat: c.seat,
        room: roomPayload,
        game: gamePayload,
      });
    }
  }

  clearAITimer() {
    if (this.aiTimer) {
      clearTimeout(this.aiTimer);
      this.aiTimer = null;
    }
  }

  scheduleAIIfNeeded() {
    this.clearAITimer();
    if (this.phase !== 'playing' || !this.engine || this.engine.winner !== -1) return;
    const actingIdx = this.engine.pending ? this.engine.pending.player : this.engine.currentPlayer;
    if (!this.seats[actingIdx]?.isAI) return;

    const delay = this.engine.pending ? 680 : 850;
    this.aiTimer = setTimeout(() => {
      if (this.phase !== 'playing' || !this.engine || this.engine.winner !== -1) return;
      const mv = chooseAIMove(this.engine, actingIdx, this.aiDifficulty);
      if (!mv) return;
      if (mv.kind === 'draw') this.engine.actionDraw(actingIdx);
      else if (mv.kind === 'place') this.engine.actionPlace(actingIdx, mv.tileUid, mv.baseId);
      else this.engine.actionResolvePending(actingIdx, mv.payload);
      this.broadcastState();
      this.scheduleAIIfNeeded();
    }, delay);
  }

  handleMessage(session, msg) {
    if (msg.type === 'init_room') {
      if (this.initialized && this.clients.size > 1) {
        // Room already exists -> join instead
        this.joinSeat(session, msg.playerName);
        return;
      }
      this.initialized = true;
      this.hostId = session.clientId;
      this.phase = 'lobby';
      this.terrainId = TERRAINS.some((t) => t.id === msg.terrainId) ? msg.terrainId : 'battlefield';
      this.aiDifficulty = msg.aiDifficulty || 'normal';
      this.engine = null;
      this.clearAITimer();
      this.seats = [
        { index: 0, occupied: true, isAI: false, clientId: session.clientId, name: (msg.playerName || '红方司令').slice(0, 12) },
        { index: 1, occupied: false, isAI: false, clientId: null, name: '等待好友加入...' },
      ];
      session.seat = 0;
      this.broadcastState();
      return;
    }

    if (msg.type === 'join_room') {
      if (!this.initialized) {
        this.safeSend(session.ws, { type: 'error_msg', fatal: true, text: `房间 ${this.code} 不存在或已关闭，请核对 4 位房号或新建房间！` });
        return;
      }
      this.joinSeat(session, msg.playerName);
      return;
    }

    if (!this.initialized) return;

    if (msg.type === 'update_room' && session.clientId === this.hostId && this.phase === 'lobby') {
      if (msg.terrainId && TERRAINS.some((t) => t.id === msg.terrainId)) this.terrainId = msg.terrainId;
      if (msg.aiDifficulty) this.aiDifficulty = msg.aiDifficulty;
      this.broadcastState();
      return;
    }

    if (msg.type === 'swap_sides' && session.clientId === this.hostId && this.phase === 'lobby') {
      const s0 = { ...this.seats[0], index: 1 };
      const s1 = { ...this.seats[1], index: 0 };
      this.seats = [s1, s0];
      for (const c of this.clients.values()) {
        const found = this.seats.find((s) => s.clientId === c.clientId);
        c.seat = found ? found.index : -1;
      }
      this.broadcastState();
      return;
    }

    if (msg.type === 'toggle_ai_seat' && session.clientId === this.hostId && this.phase === 'lobby') {
      const target = this.seats.find((s) => !s.occupied);
      if (target) {
        target.isAI = !target.isAI;
        target.name = target.isAI ? '🤖 战术AI' : target.index === 0 ? '等待红方加入...' : '等待蓝方加入...';
        this.broadcastState();
      }
      return;
    }

    if ((msg.type === 'start_match' || msg.type === 'rematch') && session.clientId === this.hostId) {
      if (msg.terrainId && TERRAINS.some((t) => t.id === msg.terrainId)) this.terrainId = msg.terrainId;
      this.clearAITimer();
      if (!this.seats[1].occupied && !this.seats[1].isAI) {
        this.seats[1].isAI = true;
        this.seats[1].name = '🤖 战术AI';
      }
      if (!this.seats[0].occupied && !this.seats[0].isAI) {
        this.seats[0].isAI = true;
        this.seats[0].name = '🤖 战术AI';
      }
      this.phase = 'playing';
      this.engine = new ToyBattleEngine(this.terrainId, [this.seats[0].name, this.seats[1].name]);
      this.broadcastState();
      this.scheduleAIIfNeeded();
      return;
    }

    if (msg.type === 'back_to_lobby' && session.clientId === this.hostId) {
      this.clearAITimer();
      this.phase = 'lobby';
      this.engine = null;
      this.broadcastState();
      return;
    }

    if (this.phase === 'playing' && this.engine && (msg.type === 'act_draw' || msg.type === 'act_place' || msg.type === 'act_resolve')) {
      const actor = session.seat;
      if (actor !== 0 && actor !== 1) return;
      let res = { ok: false, error: '无效操作' };
      if (msg.type === 'act_draw') res = this.engine.actionDraw(actor);
      else if (msg.type === 'act_place') res = this.engine.actionPlace(actor, msg.tileUid, msg.baseId);
      else res = this.engine.actionResolvePending(actor, msg.payload || {});

      if (!res.ok) {
        this.safeSend(session.ws, { type: 'error_msg', text: res.error || '操作无效' });
        return;
      }
      this.broadcastState();
      this.scheduleAIIfNeeded();
    }
  }

  joinSeat(session, playerName) {
    const cleanName = (playerName || '蓝方司令').slice(0, 12);
    const open = this.seats.find((s) => !s.occupied && !s.isAI) || this.seats.find((s) => s.isAI);
    if (open && this.phase === 'lobby') {
      open.occupied = true;
      open.isAI = false;
      open.clientId = session.clientId;
      open.name = cleanName;
      session.seat = open.index;
    } else {
      session.seat = -1;
    }
    this.broadcastState();
  }

  handleClose(session) {
    if (!this.clients.has(session.clientId)) return;
    this.clients.delete(session.clientId);
    const prevSeat = session.seat;

    for (const s of this.seats) {
      if (s.clientId === session.clientId) {
        s.occupied = false;
        s.clientId = null;
        if (this.phase === 'playing') {
          s.isAI = true;
          s.name = '🤖 AI接管';
          if (this.engine) this.engine.players[s.index].name = s.name;
        } else {
          s.isAI = false;
          s.name = s.index === 0 ? '等待红方加入...' : '等待蓝方加入...';
        }
      }
    }

    if (this.clients.size === 0) {
      this.clearAITimer();
      this.initialized = false;
      this.phase = 'lobby';
      this.engine = null;
      return;
    }

    if (this.hostId === session.clientId) {
      const next = this.clients.values().next().value;
      if (next) this.hostId = next.clientId;
    }

    this.broadcast({
      type: 'notice',
      text: this.phase === 'playing' ? `${prevSeat === 0 ? '红方' : '蓝方'}已断线，由战术 AI 自动接管。` : '有玩家离开了房间。',
    });
    this.broadcastState();
    this.scheduleAIIfNeeded();
  }
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    const url = new URL(request.url);

    if (url.pathname === '/health' && request.method === 'GET') {
      return jsonResp(request, { ok: true, service: 'toy-battle-rooms' });
    }

    if (url.pathname === '/api/rooms' && request.method === 'POST') {
      for (let i = 0; i < 8; i++) {
        const code = String(Math.floor(1000 + Math.random() * 9000));
        const stub = env.ROOMS.get(env.ROOMS.idFromName(code));
        const chk = await stub.fetch('https://internal/exists');
        const info = await chk.json();
        if (!info.active) {
          return jsonResp(request, { code });
        }
      }
      const fallback = String(Math.floor(1000 + Math.random() * 9000));
      return jsonResp(request, { code: fallback });
    }

    const wsMatch = url.pathname.match(/^\/room\/(\d{4})\/ws$/);
    if (wsMatch) {
      const code = wsMatch[1];
      const stub = env.ROOMS.get(env.ROOMS.idFromName(code));
      return stub.fetch(request);
    }

    return jsonResp(request, { error: 'Not Found' }, 404);
  },
};
