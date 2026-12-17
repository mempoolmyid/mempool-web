// Chat with us: pengunjung -> D1 -> Telegram (admin) -> balasan admin -> D1 -> pengunjung.
// Sesi dibuat sekali setelah captcha Turnstile lolos (nama wajib, username Telegram opsional, tanpa email).
// Admin mengatur Online/Offline lewat /chatsetting. Auto offline 00:00-09:00 WIB. Pengingat jika offline terlalu lama.
// Hemat kuota: tabel kecil, long-poll (bukan polling cepat), status di-cache 15 detik, polling berhenti saat sepi.
const SID = /^[0-9a-f]{16}$/;
const NOSTORE = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clean = (v, n) => String(v || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u2028\u2029]+/g, ' ').trim().slice(0, n);
const now = () => Math.floor(Date.now() / 1000);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Netralkan URL: dibungkus <code> (mono, tap untuk salin) agar Telegram tidak membuat tautan yang bisa diklik.
const ZW = /[\u200b-\u200f\u2060\ufeff]/g;
const URL_RE = /(?:(?:https?|ftp|tg|wss?):\/\/|www\.)[^\s<>"']+|(?<![\p{L}\p{N}_-])(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+(?:com|net|org|info|biz|edu|gov|mil|int|io|co|id|xyz|top|site|online|shop|store|app|dev|me|tv|cc|ly|gl|gd|to|in|us|uk|de|fr|ru|cn|jp|kr|au|ca|nl|br|my|sg|th|vn|ph|tk|ml|ga|cf|gq|pw|club|vip|live|link|click|work|tech|cloud|page|fun|icu|cyou|buzz|sbs|one|pro|mobi|name|asia|eu|ws|su|xxx|sex|bet|win|loan|gift|zip|mov|rest|lol|today|world|space|website|digital|network|email|support|help|finance|money|cash|bank|crypto|casino|game|games|bid|stream|download|review|trade|party|science|country|kim|monster|quest|cam|ink|art|ai|gg|sh|so|im|is|it|es|pl|ro|ua|tr|ir|pk|bd|lk|np|za|ng|ke|mx|ar|cl|pe|ve|co\.id|or\.id|go\.id|ac\.id|web\.id|my\.id|sch\.id)(?![\p{L}\p{N}-])(?::\d{2,5})?(?:[\/?#][^\s<>"']*)?/giu;
const defang = (raw) => {
  const s = String(raw).replace(ZW, '');
  let out = '', i = 0, n = 0, m;
  URL_RE.lastIndex = 0;
  while ((m = URL_RE.exec(s))) {
    let u = m[0];
    const tr = /[.,;:!?)\]}]+$/.exec(u);
    if (tr) u = u.slice(0, -tr[0].length);
    if (!u) continue;
    out += esc(s.slice(i, m.index)) + '<code>' + esc(u) + '</code>';
    i = m.index + u.length;
    n++;
    URL_RE.lastIndex = i;
  }
  return { html: out + esc(s.slice(i)), n };
};

const WIB_MS = 7 * 3600 * 1000;
const NIGHT_END_HOUR = 9; // auto offline 00:00 sampai 09:00 WIB
const REMIND_AFTER = 2 * 3600; // pengingat pertama setelah offline 2 jam
const REMIND_EVERY = 3 * 3600; // lalu diulang tiap 3 jam
const wibDay = (ms) => new Date(ms + WIB_MS).toISOString().slice(0, 10);
const wibClock = (sec) => new Date(sec * 1000 + WIB_MS).toISOString().slice(11, 16);

export function createChat({ db, json, hitLimited, verify, getState, setState }) {
  const reply = (o, s) => json(o, s || 200, NOSTORE);
  const sendHits = new Map(), pollHits = new Map(), startHits = new Map(), endHits = new Map();
  let ready = null, sc = null;
  const init = (d) => ready || (ready = d.batch([
    d.prepare('CREATE TABLE IF NOT EXISTS chat_msg (id INTEGER PRIMARY KEY AUTOINCREMENT, sid TEXT NOT NULL, role TEXT NOT NULL, body TEXT NOT NULL, ts INTEGER NOT NULL)'),
    d.prepare('CREATE INDEX IF NOT EXISTS chat_sid ON chat_msg (sid, id)'),
    d.prepare('CREATE TABLE IF NOT EXISTS chat_sess (sid TEXT PRIMARY KEY, name TEXT NOT NULL, tg TEXT NOT NULL, ts INTEGER NOT NULL)'),
    d.prepare('CREATE TABLE IF NOT EXISTS admin_state (k TEXT PRIMARY KEY, v TEXT)'),
    d.prepare('CREATE TABLE IF NOT EXISTS chat_tg (sid TEXT NOT NULL, mid INTEGER NOT NULL)'),
    d.prepare('CREATE INDEX IF NOT EXISTS chat_tg_sid ON chat_tg (sid)'),
  ]).catch((e) => { ready = null; throw e; }));
  const ipOf = (r) => r.headers.get('CF-Connecting-IP') || 'x';
  const readBody = async (request) => { const raw = await request.text(); if (raw.length > 3000) return null; return JSON.parse(raw) || {}; };

  // ---- Telegram ----
  async function tg(env, method, body) {
    try {
      const r = await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/' + method, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000),
      });
      return await r.json().catch(() => ({}));
    } catch (e) { return {}; }
  }
  const tgSend = async (env, text, extra) => !!(await tg(env, 'sendMessage', { chat_id: env.ADMINGRAM, text, parse_mode: 'HTML', disable_web_page_preview: true, ...(extra || {}) })).ok;

  // Kirim ke admin dan kembalikan message_id (0 jika gagal). Id dicatat agar pesan bisa dihapus saat chat diakhiri.
  const tgSendId = async (env, text, extra) => {
    const r = await tg(env, 'sendMessage', { chat_id: env.ADMINGRAM, text, parse_mode: 'HTML', disable_web_page_preview: true, ...(extra || {}) });
    return r && r.ok && r.result ? r.result.message_id || 0 : 0;
  };
  const track = async (d, sid, mid) => { if (mid) { try { await d.prepare('INSERT INTO chat_tg (sid, mid) VALUES (?, ?)').bind(sid, mid).run(); } catch (e) {} } };
  // Hapus semua pesan Telegram milik sesi ini (Telegram: hanya pesan < 48 jam; yang lain dilewati).
  async function purgeTg(env, d, sid, extraIds) {
    try {
      const rs = (await d.prepare('SELECT mid FROM chat_tg WHERE sid = ?').bind(sid).all()).results || [];
      const ids = rs.map((r) => r.mid).concat(extraIds || []);
      for (let i = 0; i < ids.length; i += 100) await tg(env, 'deleteMessages', { chat_id: env.ADMINGRAM, message_ids: ids.slice(i, i + 100) });
      await d.prepare('DELETE FROM chat_tg WHERE sid = ?').bind(sid).run();
    } catch (e) {}
  }

  // ---- Status Online / Offline ----
  // manual 'chat_on' ('0' = offline). Malam 00:00-09:00 WIB otomatis offline, kecuali admin menekan Online (override sampai pagi).
  async function status(env, fresh) {
    const t = Date.now();
    if (!fresh && sc && t - sc.t < 15000) return sc.v;
    const manual = (await getState(env, 'chat_on')) !== '0';
    const w = new Date(t + WIB_MS), night = w.getUTCHours() < NIGHT_END_HOUR;
    let v;
    if (!manual) v = { on: false, auto: false };
    else if (night && (await getState(env, 'chat_ov')) !== wibDay(t)) v = { on: false, auto: true };
    else v = { on: true, auto: false };
    sc = { t, v };
    return v;
  }

  async function setOnline(env, on) {
    const t = Date.now(), night = new Date(t + WIB_MS).getUTCHours() < NIGHT_END_HOUR;
    await setState(env, 'chat_on', on ? '1' : '0');
    await setState(env, 'chat_ov', on && night ? wibDay(t) : '');
    await setState(env, 'chat_off_since', on ? '' : String(now()));
    await setState(env, 'chat_rem', '0');
    sc = null;
  }

  async function menuView(env) {
    const st = await status(env, true);
    let line;
    if (st.on) line = '\u{1F7E2} <b>Online</b>';
    else if (st.auto) line = '\u{1F319} <b>Offline otomatis</b>';
    else {
      const since = Number(await getState(env, 'chat_off_since')) || 0;
      line = '\u{1F534} <b>Offline</b>' + (since ? ' sejak ' + wibClock(since) + ' WIB' : '');
    }
    const text = '\u2699\uFE0F <b>Chat Setting</b>\nStatus: ' + line + '\nAuto offline: 00.00\u201309.00 WIB' +
      (st.auto ? '\nTekan Online untuk tetap aktif sampai auto offline berikutnya (00.00 WIB), atau sampai Anda menekan Offline.' : '');
    const kb = { inline_keyboard: [[
      st.on ? { text: '\u{1F534} Offline', callback_data: 'chat:off' } : { text: '\u{1F7E2} Online', callback_data: 'chat:on' },
      { text: '\u2716\uFE0F Cancel', callback_data: 'chat:x' },
    ]] };
    return { text, kb };
  }

  // Perintah /chatsetting dari admin.
  async function menu(env) {
    await init(db(env));
    const v = await menuView(env);
    await tgSend(env, v.text, { reply_markup: v.kb });
  }

  // Tombol inline (Online / Offline / Cancel).
  async function callback(cq, env) {
    const act = String(cq.data || ''), msg = cq.message || {};
    const target = { chat_id: msg.chat && msg.chat.id, message_id: msg.message_id };
    const ack = (text) => tg(env, 'answerCallbackQuery', text ? { callback_query_id: cq.id, text } : { callback_query_id: cq.id });
    if (act === 'chat:x') {
      await tg(env, 'editMessageText', { ...target, text: '\u2699\uFE0F Chat Setting ditutup.', reply_markup: { inline_keyboard: [] } });
      return ack();
    }
    if (act === 'chat:on' || act === 'chat:off') {
      await init(db(env));
      await setOnline(env, act === 'chat:on');
      const v = await menuView(env);
      await tg(env, 'editMessageText', { ...target, text: v.text, parse_mode: 'HTML', reply_markup: v.kb });
      return ack(act === 'chat:on' ? 'Chat Online' : 'Chat Offline');
    }
    return ack();
  }

  // Dipanggil cron tiap 10 menit: ingatkan admin jika Offline (manual) terlalu lama. Tidak mengganggu 00.00-09.00 WIB.
  async function remind(env) {
    if (!env.TELEGRAM_BOT_TOKEN || !env.ADMINGRAM) return;
    if ((await getState(env, 'chat_on')) !== '0') return;
    const t = now();
    if (new Date(t * 1000 + WIB_MS).getUTCHours() < NIGHT_END_HOUR) return;
    const since = Number(await getState(env, 'chat_off_since')) || 0;
    if (!since) { await setState(env, 'chat_off_since', String(t)); return; }
    const last = Number(await getState(env, 'chat_rem')) || 0;
    if (t - since < REMIND_AFTER || (last && t - last < REMIND_EVERY)) return;
    const hrs = Math.max(1, Math.floor((t - since) / 3600));
    if (await tgSend(env, '\u23F0 <b>Pengingat</b>\nChat masih <b>Offline</b> sejak ' + wibClock(since) + ' WIB (\u00b1' + hrs + ' jam). Pengunjung tidak bisa chat.\nKetik /chatsetting lalu tekan Online.')) await setState(env, 'chat_rem', String(t));
  }

  // Status untuk widget (publik, ringan).
  async function statusApi(request, env) {
    if (request.method !== 'GET') return reply({ error: 'method' }, 405);
    if (hitLimited(pollHits, ipOf(request), 60000, 40)) return reply({ error: 'slow' }, 429);
    try { return reply({ o: (await status(env)).on ? 1 : 0 }); } catch (e) { return reply({ o: 1 }); }
  }

  // ---- Pengunjung ----
  // Mulai sesi: nama wajib, Telegram opsional, captcha wajib.
  async function start(request, env, url) {
    if (request.method !== 'POST') return reply({ error: 'method' }, 405);
    if (request.headers.get('Origin') !== url.origin) return reply({ error: 'forbidden' }, 403);
    const ip = ipOf(request);
    if (hitLimited(startHits, ip, 600000, 5)) return reply({ error: 'rate_limited' }, 429);
    if (!(await status(env)).on) return reply({ error: 'offline' }, 503);
    let b;
    try { b = await readBody(request); if (!b) return reply({ error: 'big' }, 413); } catch (e) { return reply({ error: 'bad' }, 400); }
    const name = clean(b.name, 40).replace(/[#\r\n]+/g, ' ').trim();
    if (!name) return reply({ error: 'invalid_input' }, 400);
    let tgu = clean(b.tg, 40).replace(/^(https?:\/\/)?(t\.me\/)?@?/i, '');
    if (tgu && !/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(tgu)) return reply({ error: 'bad_tg' }, 400);
    tgu = tgu ? '@' + tgu : '';
    if (!env.TURNSTILE_SECRET) return reply({ error: 'not_configured' }, 500);
    if (!(await verify(clean(b.token, 2048), ip, env, url.hostname.toLowerCase()))) return reply({ error: 'captcha_failed' }, 400);
    const sid = Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) => x.toString(16).padStart(2, '0')).join('');
    const d = db(env);
    try {
      await init(d);
      await d.prepare('INSERT INTO chat_sess (sid, name, tg, ts) VALUES (?, ?, ?, ?)').bind(sid, name, tgu, now()).run();
      return reply({ sid });
    } catch (e) { return reply({ error: 'db' }, 500); }
  }

  async function send(request, env, url) {
    if (request.method !== 'POST') return reply({ error: 'method' }, 405);
    if (request.headers.get('Origin') !== url.origin) return reply({ error: 'forbidden' }, 403);
    if (hitLimited(sendHits, ipOf(request), 60000, 6)) return reply({ error: 'slow' }, 429);
    if (!(await status(env)).on) return reply({ error: 'offline' }, 503);
    let b;
    try { b = await readBody(request); if (!b) return reply({ error: 'big' }, 413); } catch (e) { return reply({ error: 'bad' }, 400); }
    const text = clean(b.text, 500);
    if (!text) return reply({ error: 'empty' }, 400);
    const sid = String(b.sid || '');
    if (!SID.test(sid)) return reply({ error: 'sess' }, 401);
    const d = db(env), t = now();
    try {
      await init(d);
      const s = await d.prepare('SELECT name, tg FROM chat_sess WHERE sid = ?').bind(sid).first();
      if (!s) return reply({ error: 'sess' }, 401);
      const row = await d.prepare("INSERT INTO chat_msg (sid, role, body, ts) SELECT ?1, 'u', ?2, ?3 WHERE (SELECT COUNT(*) FROM chat_msg WHERE sid = ?1 AND role = 'u' AND ts > ?4) < 20 RETURNING id").bind(sid, text, t, t - 3600).first();
      if (!row) return reply({ error: 'slow' }, 429);
      if (Math.random() < 0.01) {
        await d.prepare('DELETE FROM chat_msg WHERE ts < ?').bind(t - 7 * 86400).run();
        await d.prepare('DELETE FROM chat_sess WHERE ts < ? AND sid NOT IN (SELECT DISTINCT sid FROM chat_msg)').bind(t - 7 * 86400).run();
        await d.prepare('DELETE FROM chat_tg WHERE sid NOT IN (SELECT sid FROM chat_sess)').run();
      }
      let ok = false;
      try {
        const dn = defang(s.name), dt = defang(text);
        const warn = dn.n + dt.n ? '\n<blockquote>\u{1F6A8}\u{1F534} <b>AWAS, JANGAN ASAL BUKA LINK!</b>\nPesan ini berisi tautan yang belum tentu aman. Tautan sengaja dibuat mono (tap untuk salin), jangan langsung dibuka. Cek dulu di <a href="https://www.virustotal.com/gui/home/url">VirusTotal</a> sebelum dikunjungi.</blockquote>' : '';
        const mid = await tgSendId(env, '\u{1F4AC} <b>Pesan Baru Diterima</b>\nNama: ' + dn.html + '\nTelegram: ' + esc(s.tg || '-') + '\nID Chat: <code>#' + sid.slice(0, 8) + '</code>\nIsi Pesan:\n<blockquote>' + dt.html + '</blockquote>' + warn);
        ok = !!mid;
        await track(d, sid, mid);
      } catch (e) {}
      if (!ok) return reply({ error: 'tg' }, 502);
      return reply({ sid, id: row.id });
    } catch (e) { return reply({ error: 'db' }, 500); }
  }

  async function poll(request, env, url) {
    if (request.method !== 'GET') return reply({ error: 'method' }, 405);
    if (hitLimited(pollHits, ipOf(request), 60000, 40)) return reply({ error: 'slow' }, 429);
    const sid = url.searchParams.get('sid') || '', after = Number(url.searchParams.get('after')) || 0, wait = url.searchParams.get('wait') === '1';
    if (!SID.test(sid)) return reply({ error: 'sid' }, 400);
    const d = db(env), t0 = Date.now();
    try {
      await init(d);
      for (;;) {
        const rs = after
          ? (await d.prepare('SELECT id, role, body, ts FROM chat_msg WHERE sid = ? AND id > ? ORDER BY id LIMIT 30').bind(sid, after).all()).results
          : (await d.prepare('SELECT id, role, body, ts FROM (SELECT id, role, body, ts FROM chat_msg WHERE sid = ? ORDER BY id DESC LIMIT 50) ORDER BY id').bind(sid).all()).results;
        if (rs.length || !wait || Date.now() - t0 > 16000) {
          if (!rs.length && !(await d.prepare('SELECT 1 FROM chat_sess WHERE sid = ?').bind(sid).first())) return reply({ gone: 1 });
          return reply({ m: rs.map((r) => ({ i: r.id, r: r.role, t: r.body, s: r.ts })) });
        }
        await sleep(4000);
      }
    } catch (e) { return reply({ error: 'db' }, 500); }
  }

  async function wipe(d, sid) {
    await d.batch([d.prepare('DELETE FROM chat_msg WHERE sid = ?').bind(sid), d.prepare('DELETE FROM chat_sess WHERE sid = ?').bind(sid)]);
  }

  // Pengunjung mengakhiri chat: semua pesan dan data sesi dihapus.
  async function end(request, env, url) {
    if (request.method !== 'POST') return reply({ error: 'method' }, 405);
    if (request.headers.get('Origin') !== url.origin) return reply({ error: 'forbidden' }, 403);
    if (hitLimited(endHits, ipOf(request), 60000, 10)) return reply({ error: 'slow' }, 429);
    let b;
    try { b = await readBody(request); if (!b) return reply({ error: 'big' }, 413); } catch (e) { return reply({ error: 'bad' }, 400); }
    const sid = String(b.sid || '');
    if (!SID.test(sid)) return reply({ error: 'sess' }, 401);
    const d = db(env);
    try {
      await init(d);
      const s = await d.prepare('SELECT name FROM chat_sess WHERE sid = ?').bind(sid).first();
      await purgeTg(env, d, sid);
      await wipe(d, sid);
      if (!s) return reply({ error: 'sess' }, 401);
      try { await tgSend(env, '\u{1F9F9} <b>Chat Diakhiri</b>\nNama: ' + esc(s.name) + '\nID Chat: <code>#' + sid.slice(0, 8) + '</code>\nSemua data sesi dan pesan chat dihapus.'); } catch (e) {}
      return reply({ ok: 1 });
    } catch (e) { return reply({ error: 'db' }, 500); }
  }

  // ---- Admin (Telegram) ----
  // Balas (reply) pesan chat, atau tulis "#kode pesan".
  async function admin(m, env) {
    const txt = String(m.text || '').trim();
    const src = String((m.reply_to_message && (m.reply_to_message.text || m.reply_to_message.caption)) || '');
    let tag = (/ID Chat: #([0-9a-f]{8})\b/.exec(src) || /#([0-9a-f]{8})\b/.exec(src) || [])[1], body = txt;
    if (!tag) { const x = /^#([0-9a-f]{8})\s+([\s\S]+)$/.exec(txt); if (x) { tag = x[1]; body = x[2]; } }
    if (!tag || !body) return tgSend(env, 'Balas (reply) pesan chat pengunjung untuk menjawab, atau tulis: <code>#kode</code> pesan');
    const d = db(env);
    await init(d);
    const row = await d.prepare('SELECT sid, name FROM chat_sess WHERE sid >= ?1 AND sid < ?2 LIMIT 1').bind(tag, tag + 'g').first();
    if (!row) return tgSend(env, 'Sesi <code>#' + tag + '</code> tidak ditemukan atau sudah kedaluwarsa (disimpan 7 hari).');
    await d.prepare("INSERT INTO chat_msg (sid, role, body, ts) VALUES (?, 'a', ?, ?)").bind(row.sid, clean(body, 1000), now()).run();
    await track(d, row.sid, m.message_id);
    await track(d, row.sid, await tgSendId(env, '\u2705 <b>Balasan terkirim</b>\nNama: ' + esc(row.name) + '\nID Chat: <code>#' + tag + '</code>'));
  }

  // /clear (reply pesan chat) atau /clear #kode -> hapus sesi itu.
  async function clear(m, env) {
    const txt = String(m.text || '');
    const src = String((m.reply_to_message && (m.reply_to_message.text || m.reply_to_message.caption)) || '');
    const tag = (/#([0-9a-f]{8})\b/.exec(txt) || /ID Chat: #([0-9a-f]{8})\b/.exec(src) || /#([0-9a-f]{8})\b/.exec(src) || [])[1];
    if (!tag) return tgSend(env, 'Reply pesan chat pengunjung lalu kirim /clear, atau tulis: /clear <code>#kode</code>');
    const d = db(env);
    await init(d);
    const row = await d.prepare('SELECT sid FROM chat_sess WHERE sid >= ?1 AND sid < ?2 LIMIT 1').bind(tag, tag + 'g').first();
    if (!row) return tgSend(env, 'Sesi <code>#' + tag + '</code> tidak ditemukan atau sudah dihapus.');
    await purgeTg(env, d, row.sid, m.message_id ? [m.message_id] : []);
    await wipe(d, row.sid);
    return tgSend(env, '\u{1F9F9} Sesi <code>#' + tag + '</code> dihapus. Jika pengunjung chat lagi, harus mulai dari awal.');
  }

  // Status untuk dipasang server di HTML awal (true = online). Gagal baca = anggap online.
  async function online(env) { try { return !!(await status(env)).on; } catch (e) { return true; } }

  return { start, send, poll, end, status: statusApi, online, admin, clear, menu, callback, remind };
}

// Dipakai juga oleh form Contact (index.js) untuk menetralkan URL.
export { defang, esc };
