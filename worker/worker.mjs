import { DurableObject } from 'cloudflare:workers';
import {
  ALL_SHOP_IDS,
  DEFAULT_AVATAR,
  DEFAULT_FRAME,
  DEFAULT_OWNED,
  DEFAULT_TITLE,
  SHOP_ITEMS,
  SHOP_MAP,
} from './shop-catalog.mjs';

const HUB_DO_NAME = '__BOARD_BREW_MEMBERS__';
const OWNER_USERNAMES = new Set(['zqlab', 'zqqq']);
const VIP_USERNAMES = new Set(['超级会员']);
const SESSION_TTL_MS = 90 * 24 * 3600 * 1000;
const DAILY_GAME_CAP = 300;
const MAX_SINGLE_AWARD = 120;
const MAX_GUEST_IMPORT = 80;
const USERNAME_RE = /^[\u4e00-\u9fa5a-zA-Z0-9_-]{2,20}$/;

function json(body, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

function allowedOrigin(request, env) {
  const origin = request.headers.get('Origin') || '';
  if (!origin) return null;
  const list = String(env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  if (list.includes(origin)) return origin;
  if (/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) return origin;
  return null;
}

function withCors(response, origin) {
  const headers = new Headers(response.headers);
  if (origin) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Vary', 'Origin');
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

function randomHex(bytes = 24) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password, saltHex) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(saltHex), iterations: 100000, hash: 'SHA-256' },
    key,
    256,
  );
  return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, '0')).join('');
}

function todayCn() {
  // UTC+8 date string YYYY-MM-DD
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

function yesterdayCn() {
  return new Date(Date.now() + 8 * 3600 * 1000 - 86400 * 1000).toISOString().slice(0, 10);
}

export class MemberHub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.schemaReady = false;
  }

  ensureSchema() {
    if (this.schemaReady) return;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT NOT NULL,
        username_lower TEXT UNIQUE NOT NULL,
        nickname TEXT NOT NULL,
        pw_salt TEXT NOT NULL,
        pw_hash TEXT NOT NULL,
        points INTEGER NOT NULL DEFAULT 0,
        lifetime_points INTEGER NOT NULL DEFAULT 0,
        avatar_id TEXT NOT NULL DEFAULT 'av_dice',
        frame_id TEXT NOT NULL DEFAULT 'fr_none',
        title_id TEXT NOT NULL DEFAULT 'ti_guest',
        owned_items TEXT NOT NULL,
        last_checkin TEXT NOT NULL DEFAULT '',
        checkin_streak INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      )
    `);
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        expires_at INTEGER NOT NULL
      )
    `);
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS point_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        delta INTEGER NOT NULL,
        game TEXT NOT NULL,
        reason TEXT NOT NULL,
        dedup_key TEXT,
        day_cn TEXT NOT NULL DEFAULT '',
        created_at INTEGER NOT NULL
      )
    `);
    this.sql.exec('CREATE INDEX IF NOT EXISTS idx_logs_user_day ON point_logs(user_id, day_cn)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS idx_logs_user_dedup ON point_logs(user_id, dedup_key)');
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS game_saves (
        user_id TEXT NOT NULL,
        game TEXT NOT NULL,
        payload TEXT NOT NULL,
        updated_at INTEGER NOT NULL,
        PRIMARY KEY (user_id, game)
      )
    `);
    try {
      this.sql.exec("ALTER TABLE users ADD COLUMN bio TEXT NOT NULL DEFAULT ''");
    } catch {
      // Column already exists.
    }
    try {
      this.sql.exec("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT ''");
    } catch {
      // Column already exists.
    }
    this.schemaReady = true;
  }

  serializeUser(row) {
    const lower = String(row.username_lower || row.username || '').toLowerCase();
    const isOwner = OWNER_USERNAMES.has(lower);
    const isVip = !isOwner && (VIP_USERNAMES.has(lower) || String(row.role || '') === 'vip');
    const isPrivileged = isOwner || isVip;
    const role = isOwner ? 'owner' : isVip ? 'vip' : 'member';
    let owned = DEFAULT_OWNED.slice();
    if (isPrivileged) {
      owned = ALL_SHOP_IDS.slice();
    } else {
      try {
        const parsed = JSON.parse(row.owned_items);
        if (Array.isArray(parsed)) owned = [...new Set([...DEFAULT_OWNED, ...parsed.filter(id => SHOP_MAP[id])])];
      } catch {}
    }
    const today = todayCn();
    return {
      id: row.id,
      username: row.username,
      nickname: row.nickname,
      bio: String(row.bio || ''),
      role,
      isOwner,
      isPrivileged,
      canViewAdmin: isPrivileged,
      canManageAdmin: isOwner,
      points: row.points,
      lifetimePoints: row.lifetime_points,
      avatarId: SHOP_MAP[row.avatar_id] ? row.avatar_id : DEFAULT_AVATAR,
      frameId: SHOP_MAP[row.frame_id] ? row.frame_id : DEFAULT_FRAME,
      titleId: SHOP_MAP[row.title_id] ? row.title_id : DEFAULT_TITLE,
      owned,
      checkedInToday: row.last_checkin === today,
      checkinStreak: row.checkin_streak || 0,
      createdAt: row.created_at,
    };
  }

  getMemberStats(userId, row) {
    const today = todayCn();
    const todayRow = this.sql.exec(
      "SELECT COALESCE(SUM(delta), 0) AS total FROM point_logs WHERE user_id = ? AND day_cn = ? AND delta > 0 AND game != 'hub'",
      userId,
      today,
    ).toArray()[0];
    const winsRow = this.sql.exec(
      "SELECT COUNT(*) AS cnt FROM point_logs WHERE user_id = ? AND delta > 0 AND game != 'hub'",
      userId,
    ).toArray()[0];
    const userObj = this.serializeUser(row);
    const joinedDays = Math.max(1, Math.floor((Date.now() - (Number(row.created_at) || Date.now())) / 86400000) + 1);
    return {
      todayEarned: Number(todayRow?.total ?? 0),
      dailyCap: DAILY_GAME_CAP,
      totalMatchesRewarded: Number(winsRow?.cnt ?? 0),
      ownedCount: userObj.owned.length,
      totalShopCount: SHOP_ITEMS.length,
      joinedDays,
    };
  }

  getRecentLogs(userId, limit = 20) {
    return this.sql.exec(
      'SELECT delta, game, reason, created_at FROM point_logs WHERE user_id = ? ORDER BY id DESC LIMIT ?',
      userId,
      limit,
    ).toArray().map(r => ({
      delta: r.delta,
      game: r.game,
      reason: r.reason,
      createdAt: r.created_at,
    }));
  }

  getUserByToken(request) {
    const auth = request.headers.get('Authorization') || '';
    const m = /^Bearer\s+([a-f0-9]{32,128})$/i.exec(auth.trim());
    if (!m) return null;
    const token = m[1];
    const now = Date.now();
    const sess = this.sql.exec('SELECT user_id, expires_at FROM sessions WHERE token = ?', token).toArray()[0];
    if (!sess) return null;
    if (sess.expires_at < now) {
      this.sql.exec('DELETE FROM sessions WHERE token = ?', token);
      return null;
    }
    const user = this.sql.exec('SELECT * FROM users WHERE id = ?', sess.user_id).toArray()[0];
    if (!user) return null;
    return { token, row: user };
  }

  createSession(userId) {
    const token = randomHex(32);
    const expiresAt = Date.now() + SESSION_TTL_MS;
    this.sql.exec('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)', token, userId, expiresAt);
    return token;
  }

  async readBody(request) {
    try {
      const data = await request.json();
      return data && typeof data === 'object' ? data : {};
    } catch {
      return {};
    }
  }

  async handleRegister(request) {
    const body = await this.readBody(request);
    const username = String(body.username || '').trim();
    const password = String(body.password || '');
    const nickname = String(body.nickname || username).trim().slice(0, 16) || username;
    const guestPoints = Math.min(MAX_GUEST_IMPORT, Math.max(0, Math.floor(Number(body.guestPoints) || 0)));

    if (!USERNAME_RE.test(username)) {
      return json({ error: '用户名需为 2–20 位中文、字母、数字或下划线。' }, 400);
    }
    if (password.length < 4 || password.length > 64) {
      return json({ error: '密码长度需在 4–64 位之间。' }, 400);
    }

    const lower = username.toLowerCase();
    const existing = this.sql.exec('SELECT id FROM users WHERE username_lower = ?', lower).toArray()[0];
    if (existing) {
      return json({ error: '该用户名已被注册，请换一个或直接登录。' }, 409);
    }

    const id = 'u_' + randomHex(12);
    const salt = randomHex(16);
    const hash = await hashPassword(password, salt);
    const now = Date.now();
    const welcomeBonus = 30;
    const initPoints = welcomeBonus + guestPoints;

    this.sql.exec(
      `INSERT INTO users (id, username, username_lower, nickname, pw_salt, pw_hash, points, lifetime_points,
        avatar_id, frame_id, title_id, owned_items, last_checkin, checkin_streak, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', 0, ?)`,
      id, username, lower, nickname, salt, hash, initPoints, initPoints,
      DEFAULT_AVATAR, DEFAULT_FRAME, DEFAULT_TITLE, JSON.stringify(DEFAULT_OWNED), now,
    );

    const day = todayCn();
    this.sql.exec(
      'INSERT INTO point_logs (user_id, delta, game, reason, dedup_key, day_cn, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      id, welcomeBonus, 'hub', '新会员注册礼', 'welcome:' + id, day, now,
    );
    if (guestPoints > 0) {
      this.sql.exec(
        'INSERT INTO point_logs (user_id, delta, game, reason, dedup_key, day_cn, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        id, guestPoints, 'hub', '合并游客暂存积分', 'guest-import:' + id, day, now,
      );
    }

    const token = this.createSession(id);
    const row = this.sql.exec('SELECT * FROM users WHERE id = ?', id).toArray()[0];
    return json({
      token,
      user: this.serializeUser(row),
      logs: this.getRecentLogs(id),
      welcomeBonus,
      importedGuestPoints: guestPoints,
    }, 201);
  }

  async handleLogin(request) {
    const body = await this.readBody(request);
    const username = String(body.username || '').trim();
    const password = String(body.password || '');
    if (!username || !password) return json({ error: '请输入用户名和密码。' }, 400);

    const row = this.sql.exec('SELECT * FROM users WHERE username_lower = ?', username.toLowerCase()).toArray()[0];
    if (!row) return json({ error: '用户名或密码错误。' }, 401);
    const hash = await hashPassword(password, row.pw_salt);
    if (hash !== row.pw_hash) return json({ error: '用户名或密码错误。' }, 401);

    const token = this.createSession(row.id);
    return json({
      token,
      user: this.serializeUser(row),
      logs: this.getRecentLogs(row.id),
    });
  }

  async handleLogout(request) {
    const auth = this.getUserByToken(request);
    if (auth) {
      this.sql.exec('DELETE FROM sessions WHERE token = ?', auth.token);
    }
    return json({ ok: true });
  }

  async handleMe(request) {
    const auth = this.getUserByToken(request);
    if (!auth) return json({ error: '未登录或登录已过期。' }, 401);
    return json({
      user: this.serializeUser(auth.row),
      logs: this.getRecentLogs(auth.row.id, 30),
      stats: this.getMemberStats(auth.row.id, auth.row),
      shop: SHOP_ITEMS,
    });
  }

  async handleCheckin(request) {
    const auth = this.getUserByToken(request);
    if (!auth) return json({ error: '请先登录会员后再签到。' }, 401);
    const row = auth.row;
    const today = todayCn();
    if (row.last_checkin === today) {
      return json({ error: '今天已经签到过了，明天再来吧！', user: this.serializeUser(row) }, 409);
    }
    const streak = row.last_checkin === yesterdayCn() ? (row.checkin_streak || 0) + 1 : 1;
    const bonus = streak % 7 === 0 ? 15 : 0;
    const delta = 10 + bonus;
    const reason = bonus ? `每日签到（连续 ${streak} 天额外 +${bonus}）` : `每日签到（连续 ${streak} 天）`;
    const now = Date.now();

    this.sql.exec(
      'UPDATE users SET points = points + ?, lifetime_points = lifetime_points + ?, last_checkin = ?, checkin_streak = ? WHERE id = ?',
      delta, delta, today, streak, row.id,
    );
    this.sql.exec(
      'INSERT INTO point_logs (user_id, delta, game, reason, dedup_key, day_cn, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      row.id, delta, 'hub', reason, 'checkin:' + today, today, now,
    );

    const updated = this.sql.exec('SELECT * FROM users WHERE id = ?', row.id).toArray()[0];
    return json({ delta, streak, reason, user: this.serializeUser(updated), logs: this.getRecentLogs(row.id) });
  }

  async handleAward(request) {
    const auth = this.getUserByToken(request);
    if (!auth) return json({ error: '请先登录会员。' }, 401);
    const body = await this.readBody(request);
    const game = String(body.game || '').trim().toLowerCase().slice(0, 32);
    const reason = String(body.reason || '对局奖励').trim().slice(0, 64);
    const rawDelta = Math.floor(Number(body.delta) || 0);
    const dedupKey = body.dedupKey ? String(body.dedupKey).trim().slice(0, 80) : null;

    if (!/^[a-z0-9-]{1,32}$/.test(game)) return json({ error: '无效的游戏标识。' }, 400);
    if (rawDelta <= 0 || rawDelta > MAX_SINGLE_AWARD) return json({ error: '单次积分奖励超出合理范围。' }, 400);

    const userId = auth.row.id;
    if (dedupKey) {
      const dup = this.sql.exec(
        'SELECT id FROM point_logs WHERE user_id = ? AND dedup_key = ?',
        userId, dedupKey,
      ).toArray()[0];
      if (dup) {
        return json({ awarded: 0, duplicate: true, user: this.serializeUser(auth.row) });
      }
    }

    const today = todayCn();
    const earnedTodayRow = this.sql.exec(
      "SELECT COALESCE(SUM(delta), 0) AS total FROM point_logs WHERE user_id = ? AND day_cn = ? AND delta > 0 AND game != 'hub'",
      userId, today,
    ).toArray()[0];
    const earnedToday = Number(earnedTodayRow?.total || 0);
    const remaining = Math.max(0, DAILY_GAME_CAP - earnedToday);
    const actualDelta = Math.min(rawDelta, remaining);

    if (actualDelta <= 0) {
      return json({
        awarded: 0,
        capped: true,
        dailyCap: DAILY_GAME_CAP,
        user: this.serializeUser(auth.row),
      });
    }

    const now = Date.now();
    this.sql.exec(
      'UPDATE users SET points = points + ?, lifetime_points = lifetime_points + ? WHERE id = ?',
      actualDelta, actualDelta, userId,
    );
    this.sql.exec(
      'INSERT INTO point_logs (user_id, delta, game, reason, dedup_key, day_cn, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      userId, actualDelta, game, reason, dedupKey, today, now,
    );

    const updated = this.sql.exec('SELECT * FROM users WHERE id = ?', userId).toArray()[0];
    return json({
      awarded: actualDelta,
      capped: actualDelta < rawDelta,
      dailyCap: DAILY_GAME_CAP,
      user: this.serializeUser(updated),
      logs: this.getRecentLogs(userId),
    });
  }

  async handleBuy(request) {
    const auth = this.getUserByToken(request);
    if (!auth) return json({ error: '请先登录会员后再兑换装扮。' }, 401);
    const body = await this.readBody(request);
    const itemId = String(body.itemId || '').trim();
    const item = SHOP_MAP[itemId];
    if (!item) return json({ error: '该商城装扮不存在。' }, 404);

    const row = auth.row;
    const userObj = this.serializeUser(row);
    if (userObj.owned.includes(itemId)) {
      return json({ error: '你已经拥有这项装扮了。', user: userObj }, 409);
    }
    if (row.points < item.price) {
      return json({ error: `积分不足，还差 ${item.price - row.points} 积分。`, user: userObj }, 400);
    }

    const nextOwned = [...new Set([...userObj.owned, itemId])];
    const nextAvatar = item.type === 'avatar' ? itemId : userObj.avatarId;
    const nextFrame = item.type === 'frame' ? itemId : userObj.frameId;
    const nextTitle = item.type === 'title' ? itemId : userObj.titleId;
    const now = Date.now();

    this.sql.exec(
      'UPDATE users SET points = points - ?, owned_items = ?, avatar_id = ?, frame_id = ?, title_id = ? WHERE id = ?',
      item.price, JSON.stringify(nextOwned), nextAvatar, nextFrame, nextTitle, row.id,
    );
    this.sql.exec(
      'INSERT INTO point_logs (user_id, delta, game, reason, dedup_key, day_cn, created_at) VALUES (?, ?, ?, ?, NULL, ?, ?)',
      row.id, -item.price, 'shop', `兑换装扮：${item.name}`, todayCn(), now,
    );

    const updated = this.sql.exec('SELECT * FROM users WHERE id = ?', row.id).toArray()[0];
    return json({
      item,
      user: this.serializeUser(updated),
      logs: this.getRecentLogs(row.id),
    });
  }

  async handleEquip(request) {
    const auth = this.getUserByToken(request);
    if (!auth) return json({ error: '请先登录会员。' }, 401);
    const body = await this.readBody(request);
    const userObj = this.serializeUser(auth.row);

    let nextAvatar = userObj.avatarId;
    let nextFrame = userObj.frameId;
    let nextTitle = userObj.titleId;
    let nextNick = userObj.nickname;
    let nextBio = userObj.bio;

    if (body.avatarId !== undefined) {
      const id = String(body.avatarId);
      if (SHOP_MAP[id]?.type !== 'avatar' || !userObj.owned.includes(id)) {
        return json({ error: '尚未拥有该头像。' }, 400);
      }
      nextAvatar = id;
    }
    if (body.frameId !== undefined) {
      const id = String(body.frameId);
      if (SHOP_MAP[id]?.type !== 'frame' || !userObj.owned.includes(id)) {
        return json({ error: '尚未拥有该头像边框。' }, 400);
      }
      nextFrame = id;
    }
    if (body.titleId !== undefined) {
      const id = String(body.titleId);
      if (SHOP_MAP[id]?.type !== 'title' || !userObj.owned.includes(id)) {
        return json({ error: '尚未拥有该称号。' }, 400);
      }
      nextTitle = id;
    }
    if (body.nickname !== undefined) {
      const n = String(body.nickname).trim().slice(0, 16);
      if (n.length < 1) return json({ error: '昵称不能为空。' }, 400);
      nextNick = n;
    }
    if (body.bio !== undefined) {
      nextBio = String(body.bio).replace(/\s+/g, ' ').trim().slice(0, 48);
    }

    this.sql.exec(
      'UPDATE users SET avatar_id = ?, frame_id = ?, title_id = ?, nickname = ?, bio = ? WHERE id = ?',
      nextAvatar, nextFrame, nextTitle, nextNick, nextBio, auth.row.id,
    );
    const updated = this.sql.exec('SELECT * FROM users WHERE id = ?', auth.row.id).toArray()[0];
    return json({
      user: this.serializeUser(updated),
      stats: this.getMemberStats(auth.row.id, updated),
    });
  }

  async handlePassword(request) {
    const auth = this.getUserByToken(request);
    if (!auth) return json({ error: '请先登录会员。' }, 401);
    const body = await this.readBody(request);
    const oldPassword = String(body.oldPassword || '');
    const newPassword = String(body.newPassword || '');
    if (!oldPassword || newPassword.length < 4 || newPassword.length > 64) {
      return json({ error: '请输入当前密码，且新密码长度需在 4–64 位之间。' }, 400);
    }
    const oldHash = await hashPassword(oldPassword, auth.row.pw_salt);
    if (oldHash !== auth.row.pw_hash) {
      return json({ error: '当前密码不正确。' }, 401);
    }
    const nextSalt = randomHex(16);
    const nextHash = await hashPassword(newPassword, nextSalt);
    this.sql.exec('UPDATE users SET pw_salt = ?, pw_hash = ? WHERE id = ?', nextSalt, nextHash, auth.row.id);
    // Invalidate previous sessions and issue a fresh token
    this.sql.exec('DELETE FROM sessions WHERE user_id = ?', auth.row.id);
    const token = this.createSession(auth.row.id);
    const updated = this.sql.exec('SELECT * FROM users WHERE id = ?', auth.row.id).toArray()[0];
    return json({ ok: true, token, user: this.serializeUser(updated) });
  }

  async handleGetSave(request, url) {
    const auth = this.getUserByToken(request);
    if (!auth) return json({ error: '请先登录会员。' }, 401);
    const game = String(url.searchParams.get('game') || '').trim().toLowerCase();
    if (!/^[a-z0-9-]{1,32}$/.test(game)) {
      return json({ error: '无效的游戏标识。' }, 400);
    }
    const row = this.sql.exec(
      'SELECT payload, updated_at FROM game_saves WHERE user_id = ? AND game = ?',
      auth.row.id,
      game,
    ).toArray()[0];
    if (!row) return json({ save: null, updatedAt: 0 });
    let save = null;
    try { save = JSON.parse(row.payload); } catch {}
    return json({ save, updatedAt: Number(row.updated_at) || 0 });
  }

  async handlePutSave(request) {
    const auth = this.getUserByToken(request);
    if (!auth) return json({ error: '请先登录会员。' }, 401);
    const body = await this.readBody(request);
    const game = String(body.game || '').trim().toLowerCase();
    if (!/^[a-z0-9-]{1,32}$/.test(game)) {
      return json({ error: '无效的游戏标识。' }, 400);
    }
    if (!body.payload || typeof body.payload !== 'object') {
      return json({ error: '存档内容无效。' }, 400);
    }
    const serialized = JSON.stringify(body.payload);
    if (serialized.length > 200000) {
      return json({ error: '存档数据过大。' }, 413);
    }
    const now = Date.now();
    this.sql.exec(
      'INSERT OR REPLACE INTO game_saves (user_id, game, payload, updated_at) VALUES (?, ?, ?, ?)',
      auth.row.id,
      game,
      serialized,
      now,
    );
    return json({ ok: true, updatedAt: now });
  }

  requireAdminViewer(request) {
    const auth = this.getUserByToken(request);
    if (!auth) return { error: json({ error: '请先使用特权或馆主账号登录。' }, 401) };
    const viewer = this.serializeUser(auth.row);
    if (!viewer.canViewAdmin) {
      return { error: json({ error: '仅限馆主或特权账号查看后台数据。' }, 403) };
    }
    return { auth, viewer };
  }

  requireOwner(request) {
    const auth = this.getUserByToken(request);
    if (!auth) return { error: json({ error: '请先使用馆主账号登录。' }, 401) };
    const viewer = this.serializeUser(auth.row);
    if (!viewer.isOwner) {
      return { error: json({ error: '仅限馆主账号执行此管理操作。' }, 403) };
    }
    return { auth, viewer };
  }

  handleAdminOverview(request) {
    const gate = this.requireAdminViewer(request);
    if (gate.error) return gate.error;

    const today = todayCn();
    const now = Date.now();
    const sevenDaysAgo = now - 7 * 86400 * 1000;

    // 1. All users
    const userRows = this.sql.exec('SELECT * FROM users ORDER BY created_at DESC').toArray();
    const userMap = new Map(userRows.map(r => [r.id, r]));

    // 2. Per-user active sessions, saves, and last activity
    const sessCounts = new Map();
    for (const r of this.sql.exec('SELECT user_id, COUNT(*) AS cnt FROM sessions WHERE expires_at > ? GROUP BY user_id', now).toArray()) {
      sessCounts.set(r.user_id, Number(r.cnt));
    }
    const saveCounts = new Map();
    const saveGamesMap = new Map();
    try {
      for (const r of this.sql.exec('SELECT user_id, game, updated_at FROM game_saves').toArray()) {
        saveCounts.set(r.user_id, (saveCounts.get(r.user_id) || 0) + 1);
        if (!saveGamesMap.has(r.user_id)) saveGamesMap.set(r.user_id, []);
        saveGamesMap.get(r.user_id).push(r.game);
      }
    } catch {}
    const lastLogMap = new Map();
    for (const r of this.sql.exec('SELECT user_id, MAX(created_at) AS last_at, COUNT(*) AS cnt FROM point_logs GROUP BY user_id').toArray()) {
      lastLogMap.set(r.user_id, { lastAt: Number(r.last_at) || 0, logCount: Number(r.cnt) || 0 });
    }

    // 3. Build member list + KPI aggregates
    let totalPointsPool = 0;
    let totalLifetimePoints = 0;
    let todayNewUsers = 0;
    let last7dNewUsers = 0;
    let todayCheckins = 0;
    const itemPopularity = new Map();

    const members = userRows.map(row => {
      const ser = this.serializeUser(row);
      totalPointsPool += Number(row.points) || 0;
      totalLifetimePoints += Number(row.lifetime_points) || 0;
      const createdDay = new Date((Number(row.created_at) || 0) + 8 * 3600 * 1000).toISOString().slice(0, 10);
      if (createdDay === today) todayNewUsers += 1;
      if ((Number(row.created_at) || 0) >= sevenDaysAgo) last7dNewUsers += 1;
      if (row.last_checkin === today) todayCheckins += 1;

      // Track equipped items popularity
      for (const eqId of [ser.frameId, ser.avatarId, ser.titleId]) {
        if (!eqId) continue;
        const cur = itemPopularity.get(eqId) || { id: eqId, equippedCount: 0, boughtCount: 0 };
        cur.equippedCount += 1;
        itemPopularity.set(eqId, cur);
      }
      // Track actual purchased paid items (excluding privileged virtual ownership)
      let rawOwned = [];
      try { rawOwned = JSON.parse(row.owned_items) || []; } catch {}
      for (const oid of rawOwned) {
        if (SHOP_MAP[oid] && SHOP_MAP[oid].price > 0) {
          const cur = itemPopularity.get(oid) || { id: oid, equippedCount: 0, boughtCount: 0 };
          cur.boughtCount += 1;
          itemPopularity.set(oid, cur);
        }
      }

      const logMeta = lastLogMap.get(row.id) || { lastAt: 0, logCount: 0 };
      return {
        ...ser,
        paidOwnedCount: rawOwned.filter(id => SHOP_MAP[id]?.price > 0).length,
        activeSessions: sessCounts.get(row.id) || 0,
        cloudSavesCount: saveCounts.get(row.id) || 0,
        cloudSaveGames: saveGamesMap.get(row.id) || [],
        logCount: logMeta.logCount,
        lastActiveAt: Math.max(Number(row.created_at) || 0, logMeta.lastAt),
      };
    });

    // 4. Last 14 days daily trend (registrations + points earned + shop spend)
    const days = [];
    const dayIndex = new Map();
    for (let i = 13; i >= 0; i--) {
      const dStr = new Date(now + 8 * 3600 * 1000 - i * 86400 * 1000).toISOString().slice(0, 10);
      const entry = { day: dStr, label: dStr.slice(5), registrations: 0, earned: 0, spent: 0, activeUsers: 0 };
      dayIndex.set(dStr, entry);
      days.push(entry);
    }
    for (const row of userRows) {
      const dStr = new Date((Number(row.created_at) || 0) + 8 * 3600 * 1000).toISOString().slice(0, 10);
      const entry = dayIndex.get(dStr);
      if (entry) entry.registrations += 1;
    }
    const dayActiveSets = new Map();
    const allLogs = this.sql.exec('SELECT user_id, delta, game, reason, day_cn, created_at FROM point_logs ORDER BY id DESC').toArray();
    let totalShopSpent = 0;
    let totalShopPurchases = 0;
    let todayAwardedUsers = new Set();
    const byGame = new Map();

    for (const l of allLogs) {
      const delta = Number(l.delta) || 0;
      const g = String(l.game || 'hub');
      const dStr = l.day_cn || new Date((Number(l.created_at) || 0) + 8 * 3600 * 1000).toISOString().slice(0, 10);
      if (delta < 0 && g === 'shop') {
        totalShopSpent += Math.abs(delta);
        totalShopPurchases += 1;
      }
      if (dStr === today && delta > 0 && g !== 'hub') {
        todayAwardedUsers.add(l.user_id);
      }
      const dEntry = dayIndex.get(dStr);
      if (dEntry) {
        if (delta > 0) dEntry.earned += delta;
        else if (delta < 0) dEntry.spent += Math.abs(delta);
        if (!dayActiveSets.has(dStr)) dayActiveSets.set(dStr, new Set());
        dayActiveSets.get(dStr).add(l.user_id);
      }
      const gCur = byGame.get(g) || { game: g, count: 0, earned: 0, spent: 0 };
      gCur.count += 1;
      if (delta > 0) gCur.earned += delta;
      else gCur.spent += Math.abs(delta);
      byGame.set(g, gCur);
    }
    for (const [dStr, set] of dayActiveSets) {
      const e = dayIndex.get(dStr);
      if (e) e.activeUsers = set.size;
    }

    const recentLogs = allLogs.slice(0, 60).map(l => {
      const u = userMap.get(l.user_id);
      return {
        userId: l.user_id,
        username: u?.username || '已删除',
        nickname: u?.nickname || '已删除用户',
        delta: Number(l.delta) || 0,
        game: l.game,
        reason: l.reason,
        createdAt: Number(l.created_at) || 0,
      };
    });

    const popularItems = [...itemPopularity.values()]
      .map(x => {
        const meta = SHOP_MAP[x.id];
        return meta ? { ...x, name: meta.name, type: meta.type, price: meta.price, rarity: meta.rarity } : null;
      })
      .filter(Boolean)
      .sort((a, b) => (b.boughtCount * 3 + b.equippedCount) - (a.boughtCount * 3 + a.equippedCount))
      .slice(0, 10);

    return json({
      generatedAt: now,
      today,
      viewerRole: gate.viewer.role,
      canManage: gate.viewer.canManageAdmin,
      kpis: {
        totalMembers: userRows.length,
        todayNewUsers,
        last7dNewUsers,
        todayCheckins,
        todayActiveGamers: todayAwardedUsers.size,
        totalPointsPool,
        totalLifetimePoints,
        totalShopSpent,
        totalShopPurchases,
        totalCloudSaves: [...saveCounts.values()].reduce((s, v) => s + v, 0),
      },
      dailyTrend: days,
      byGame: [...byGame.values()].sort((a, b) => (b.earned + b.spent) - (a.earned + a.spent)),
      popularItems,
      members,
      recentLogs,
      shop: SHOP_ITEMS,
    });
  }

  async handleAdminAdjustPoints(request) {
    const gate = this.requireOwner(request);
    if (gate.error) return gate.error;
    const body = await this.readBody(request);
    const userId = String(body.userId || '').trim();
    const delta = Math.trunc(Number(body.delta) || 0);
    const reason = String(body.reason || '').trim().slice(0, 60) || (delta >= 0 ? '馆主后台发放积分' : '馆主后台扣除积分');
    if (!userId || delta === 0 || Math.abs(delta) > 100000) {
      return json({ error: '请填写有效的会员与非零积分调整值。' }, 400);
    }
    const target = this.sql.exec('SELECT * FROM users WHERE id = ?', userId).toArray()[0];
    if (!target) return json({ error: '未找到该会员。' }, 404);
    const nextPoints = Math.max(0, (Number(target.points) || 0) + delta);
    const actualDelta = nextPoints - (Number(target.points) || 0);
    const nextLifetime = (Number(target.lifetime_points) || 0) + Math.max(0, actualDelta);
    this.sql.exec('UPDATE users SET points = ?, lifetime_points = ? WHERE id = ?', nextPoints, nextLifetime, userId);
    this.sql.exec(
      'INSERT INTO point_logs (user_id, delta, game, reason, dedup_key, day_cn, created_at) VALUES (?, ?, ?, ?, NULL, ?, ?)',
      userId, actualDelta, 'admin', reason, todayCn(), Date.now(),
    );
    const updated = this.sql.exec('SELECT * FROM users WHERE id = ?', userId).toArray()[0];
    return json({ ok: true, user: this.serializeUser(updated) });
  }

  async handleAdminResetPassword(request) {
    const gate = this.requireOwner(request);
    if (gate.error) return gate.error;
    const body = await this.readBody(request);
    const userId = String(body.userId || '').trim();
    const newPassword = String(body.newPassword || '');
    if (!userId || newPassword.length < 4 || newPassword.length > 64) {
      return json({ error: '新密码长度需在 4–64 位之间。' }, 400);
    }
    const target = this.sql.exec('SELECT * FROM users WHERE id = ?', userId).toArray()[0];
    if (!target) return json({ error: '未找到该会员。' }, 404);
    const nextSalt = randomHex(16);
    const nextHash = await hashPassword(newPassword, nextSalt);
    this.sql.exec('UPDATE users SET pw_salt = ?, pw_hash = ? WHERE id = ?', nextSalt, nextHash, userId);
    this.sql.exec('DELETE FROM sessions WHERE user_id = ?', userId);
    return json({ ok: true, username: target.username });
  }

  async handleAdminSetRole(request) {
    const gate = this.requireOwner(request);
    if (gate.error) return gate.error;
    const body = await this.readBody(request);
    const userId = String(body.userId || '').trim();
    const role = body.role === 'vip' ? 'vip' : '';
    if (!userId) return json({ error: '缺少用户 ID。' }, 400);
    const target = this.sql.exec('SELECT * FROM users WHERE id = ?', userId).toArray()[0];
    if (!target) return json({ error: '未找到该会员。' }, 404);
    const lower = String(target.username_lower || target.username || '').toLowerCase();
    if (OWNER_USERNAMES.has(lower)) {
      return json({ error: '馆主账号角色不可修改。' }, 400);
    }
    this.sql.exec('UPDATE users SET role = ? WHERE id = ?', role, userId);
    const updated = this.sql.exec('SELECT * FROM users WHERE id = ?', userId).toArray()[0];
    return json({ ok: true, user: this.serializeUser(updated) });
  }

  async handleAdminDeleteUser(request) {
    const gate = this.requireOwner(request);
    if (gate.error) return gate.error;
    const body = await this.readBody(request);
    const userId = String(body.userId || '').trim();
    if (!userId) return json({ error: '缺少用户 ID。' }, 400);
    const target = this.sql.exec('SELECT * FROM users WHERE id = ?', userId).toArray()[0];
    if (!target) return json({ error: '未找到该会员。' }, 404);
    const lower = String(target.username_lower || target.username || '').toLowerCase();
    if (OWNER_USERNAMES.has(lower) || target.id === gate.auth.row.id) {
      return json({ error: '为防止误操作，禁止删除馆主账号。' }, 400);
    }
    this.sql.exec('DELETE FROM sessions WHERE user_id = ?', userId);
    this.sql.exec('DELETE FROM point_logs WHERE user_id = ?', userId);
    try { this.sql.exec('DELETE FROM game_saves WHERE user_id = ?', userId); } catch {}
    this.sql.exec('DELETE FROM users WHERE id = ?', userId);
    return json({ ok: true, deletedUsername: target.username });
  }

  async fetch(request) {
    const url = new URL(request.url);
    const { method } = request;
    try {
      this.ensureSchema();
      if (method === 'GET' && url.pathname === '/api/shop') return json({ items: SHOP_ITEMS });
      if (method === 'GET' && url.pathname === '/api/stats') {
        const row = this.sql.exec('SELECT COUNT(*) AS cnt FROM users').toArray()[0];
        return json({ memberCount: Number(row?.cnt ?? 0) });
      }
      if (method === 'POST' && url.pathname === '/api/auth/register') return await this.handleRegister(request);
      if (method === 'POST' && url.pathname === '/api/auth/login') return await this.handleLogin(request);
      if (method === 'POST' && url.pathname === '/api/auth/logout') return await this.handleLogout(request);
      if (method === 'GET' && url.pathname === '/api/member/me') return await this.handleMe(request);
      if (method === 'POST' && url.pathname === '/api/member/checkin') return await this.handleCheckin(request);
      if (method === 'POST' && url.pathname === '/api/member/award') return await this.handleAward(request);
      if (method === 'POST' && url.pathname === '/api/member/buy') return await this.handleBuy(request);
      if (method === 'POST' && url.pathname === '/api/member/equip') return await this.handleEquip(request);
      if (method === 'POST' && url.pathname === '/api/member/password') return await this.handlePassword(request);
      if (method === 'GET' && url.pathname === '/api/member/save') return await this.handleGetSave(request, url);
      if (method === 'POST' && url.pathname === '/api/member/save') return await this.handlePutSave(request);
      if (method === 'GET' && url.pathname === '/api/admin/overview') return this.handleAdminOverview(request);
      if (method === 'POST' && url.pathname === '/api/admin/user/adjust-points') return await this.handleAdminAdjustPoints(request);
      if (method === 'POST' && url.pathname === '/api/admin/user/reset-password') return await this.handleAdminResetPassword(request);
      if (method === 'POST' && url.pathname === '/api/admin/user/set-role') return await this.handleAdminSetRole(request);
      if (method === 'POST' && url.pathname === '/api/admin/user/delete') return await this.handleAdminDeleteUser(request);
      return json({ error: '接口不存在。' }, 404);
    } catch (err) {
      console.error('MemberHub error:', err?.message || err);
      return json({ error: '会员服务暂时不可用，请稍后重试。' }, 500);
    }
  }
}

export default {
  async fetch(request, env) {
    const origin = allowedOrigin(request, env);
    if (request.method === 'OPTIONS') {
      const headers = new Headers();
      if (origin) {
        headers.set('Access-Control-Allow-Origin', origin);
        headers.set('Vary', 'Origin');
      }
      headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
      headers.set('Access-Control-Max-Age', '86400');
      return new Response(null, { status: 204, headers });
    }

    const url = new URL(request.url);
    if (request.method === 'GET' && url.pathname === '/api/health') {
      return withCors(json({ ok: true, service: 'board-brew-hub' }), origin);
    }

    const stub = env.HUB.get(env.HUB.idFromName(HUB_DO_NAME));
    const response = await stub.fetch(request);
    return withCors(response, origin);
  },
};
