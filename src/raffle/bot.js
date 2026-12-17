// Bot bukti raffle (/api/raffle/bot).
// Browser membuat gambar pengumuman, Worker hanya meneruskannya ke bot Telegram. Tidak ada database, tidak ada penyimpanan IP
// (pembatas hanya di memori), tidak ada layanan penyimpanan luar. Gambar yang diterima tidak ditulis ke mana pun selain ke Telegram.
// Variable Worker yang dibaca. RAFFLE_BOT berisi token bot, RAFFLE_CHAT_ID berisi id chat atau channel tujuan.
// RAFFLE_BOT juga boleh berisi TOKEN|CHATID sekaligus. Bila salah satunya kosong, hasilnya bot_off dan tidak ada yang dikirim.
// rf5 Token dibaca dari RAFFLE_BOT, bila kosong dari TELEGRAM_BOT_TOKEN. Chat tujuan dari RAFFLE_CHAT_ID (atau RAFFLE_CHAT).
// rf5 TELEGRAM_CHAT_ID sengaja tidak dipakai karena itu chat pribadi admin. Hasil bot_off membawa daftar variable yang kosong.
// Isi keterangan gambar disusun di sini dari raffle code yang dihitung ulang, bukan dari teks kiriman browser.

// rf7 Pesan Telegram. Gambar dikirim sebagai foto (kembali ke dokumen bila ukurannya tidak cocok untuk foto Telegram), disusul teks
// rf7 pengumuman dalam blockquote dan teks mono supaya link tidak ter-klik. Link cek hanya lewat inline button. Isi pesan dihitung ulang
// rf7 di Worker dari raffle code, tidak pernah dari teks kiriman browser.
// rf7 Pemenang (kind=win). Worker mengambil hash blok undian sendiri, mengocok ulang dengan aturan yang sama seperti halaman raffle,
// rf7 lalu mengirim pesan singkat. Nama pemenang tidak pernah diambil dari browser. Dibatasi WIN_MAX peserta karena batas CPU gratisan.
// rf7 Hemat gratisan. Worker gratisan dibatasi 50 subrequest per permintaan (fetch dan query D1) dan 10 ms CPU. Pengumuman memakai
// rf7 2 panggilan per penerima (foto diunggah sekali lalu dipakai ulang lewat file_id), pemenang 1 panggilan per penerima.
// rf8 Pengumuman dikirim sebagai SATU pesan, yaitu foto dengan keterangan (caption) dan inline button. Tidak ada pesan teks kedua.
// rf8 Batas caption Telegram 1024 karakter, jadi daftar peserta tidak ikut di caption (ada di gambar dan di link cek).
// rf8 Teks mono HANYA nilai setelah tanda titik dua. Link cek dan raffle code tidak ada di isi pesan, cukup di inline button.
// rf8 Gambar tetap dikirim sebagai foto. Dokumen hanya cadangan bila Telegram menolak ukuran foto, dan tetap satu pesan.
// rf9 Pesan pemenang dibuat lebih andal. (1) Klaim di tabel meta memakai status p:waktu (sedang dikirim) dan s:waktu (sudah terkirim).
// rf9 Klaim yang macet lebih dari 60 detik boleh diambil alih, supaya percobaan yang mati di tengah jalan tidak memblokir selamanya.
// rf9 (2) Hash blok dicari di semua sumber, 404 dari satu sumber yang belum sinkron tidak langsung dianggap belum ditambang.
// rf9 (3) Raffle dengan peserta lebih dari WIN_MAX tetap mendapat pesan singkat tanpa nama pemenang (nama ada di halaman undian).
// rf9 Penerima pesan pemenang turun ke 35 supaya total panggilan tetap di bawah 50 subrequest gratisan.
// rf10 Penerima bot HANYA dari tabel users (database rafflebot, orang yang kirim /start). Variable RAFFLE_CHAT_ID, RAFFLE_CHAT dan bagian
// rf10 setelah tanda | di RAFFLE_BOT tidak dipakai lagi dan diabaikan. Tanpa baris aktif di tabel users hasilnya bot_off (RAFFLE_USERS).
// rf11 Bot bisa di-/start dari grup, supergrup, dan channel (sebelumnya hanya chat pribadi). Update yang diminta ke Telegram ditambah
// rf11 channel_post dan my_chat_member. Grup hanya terdaftar bila pengirim /start adalah admin grup, channel lewat /start admin channel
// rf11 atau saat bot dijadikan admin channel. Bot keluar atau dikeluarkan dari chat mana pun, barisnya di tabel users dinonaktifkan.
// rf16 Penerima TERKUNCI ke konstanta ALLOW (satu pengguna, satu channel, satu grup). Tidak ada pendaftaran lain, /start dari chat lain dibalas
// rf16 link channel saja. Tabel users hanya mencerminkan ALLOW. Link cek di pesan selalu memakai domain situs (siteOf), bukan domain Worker.
// rf16 Arsip GitHub. Raffle (saat pengumuman) dan pemenang (saat pesan pemenang) ditulis sebagai file BARU lewat API Contents tanpa sha,
// rf16 jadi GitHub menolak bila file sudah ada dan Worker tidak pernah menimpa. Nama file adalah Announcement ID.
// rf18 Link tombol Check the result mengikuti halaman yang dibuka. Dari staging dipakai STAGING_DOMAIN, dari live domain situs (siteOf dan baseOf).
// rf18 Pesan selamat datang hanya bahasa Inggris. Deskripsi bot (tampil sebelum /start) berisi peringatan jangan Start, dipasang sekali oleh botProfile.
// rf19 Batas waktu undian. Pengumuman hanya diterima (dikirim dan diarsipkan) bila blok undian BELUM ditambang, supaya tidak ada pengumuman yang dibuat
// rf19 setelah hasilnya terlihat. Arsip raffles memuat archivedAtTipHeight. Pesan pemenang dari browser ditolak bila blok sudah lewat GRACE blok.
const MAX_PNG = 3000000, MAX_CODE = 400000, MAX_OUT = 4194304, DUP_MS = 6 * 3600000;
const VER = 'fair-raffle-v2';
const hits = new Map();
const seen = new Map();
const HDR = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cross-Origin-Resource-Policy': 'same-origin' };
const out = (data, status) => new Response(JSON.stringify(data), { status: status || 200, headers: HDR });
const fail = (code, status) => out({ ok: false, code }, status || 400);
const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
const sha = async (data) => hex(await crypto.subtle.digest('SHA-256', typeof data === 'string' ? new TextEncoder().encode(data) : data));

// Pembatas di memori saja. 3 kiriman per menit dan 20 per jam untuk satu pengunjung.
function limited(ip) {
  const now = Date.now(), arr = (hits.get(ip) || []).filter((t) => now - t < 3600000);
  if (arr.length >= 20 || arr.filter((t) => now - t < 60000).length >= 3) { hits.set(ip, arr); return true; }
  arr.push(now); hits.delete(ip); hits.set(ip, arr);
  while (hits.size > 2000) hits.delete(hits.keys().next().value);
  return false;
}

function unb64(s) {
  if (!/^[A-Za-z0-9_-]+$/.test(s) || s.length % 4 === 1) throw new Error('data');
  let t = s.replace(/-/g, '+').replace(/_/g, '/');
  while (t.length % 4) t += '=';
  const r = atob(t), b = new Uint8Array(r.length);
  for (let i = 0; i < r.length; i++) b[i] = r.charCodeAt(i);
  return b;
}

async function inflate(u) {
  const ds = new DecompressionStream('deflate-raw'), w = ds.writable.getWriter();
  w.write(u).catch(() => {}); w.close().catch(() => {});
  const rd = ds.readable.getReader(), ch = [];
  let n = 0;
  for (;;) {
    const x = await rd.read();
    if (x.done) break;
    n += x.value.length;
    if (n > MAX_OUT) { await rd.cancel().catch(() => {}); throw new Error('big'); }
    ch.push(x.value);
  }
  const o = new Uint8Array(n);
  let p = 0;
  for (const c of ch) { o.set(c, p); p += c.length; }
  return o;
}

const isI = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
const canon = (x, max) => typeof x === 'string' && x.length >= 1 && x.length <= max && x === x.normalize('NFC').trim();

// Membaca raffle code MMID1 dengan aturan yang sama seperti halaman raffle, lalu menghitung Announcement ID sendiri
async function readCode(code) {
  const s = String(code || '').replace(/\s+/g, '');
  if (s.indexOf('MMID1.') !== 0 || s.length > MAX_CODE) throw new Error('code');
  const body = s.slice(6);
  if (!body.length) throw new Error('code');
  const j = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(await inflate(unb64(body))));
  if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('code');
  const ks = Object.keys(j).sort().join();
  if (['a,d,f,h,p,v,w,z', 'a,d,f,h,p,t,v,w,z', 'a,d,f,h,p,u,v,w,z', 'a,d,f,h,p,t,u,v,w,z'].indexOf(ks) < 0) throw new Error('code');
  if (j.f !== 'MMID1' || j.v !== VER) throw new Error('code');
  if (!Array.isArray(j.p) || j.p.length < 1 || j.p.length > 20000 || !j.p.every((x) => canon(x, 1000))) throw new Error('code');
  if (!isI(j.w, 1, j.p.length)) throw new Error('code');
  if (!Array.isArray(j.z) || j.z.length > 10 || !j.z.every((x) => canon(x, 200)) || (j.z.length && j.z.length !== j.w)) throw new Error('code');
  if (!isI(j.d, 1, 9999999) || !isI(j.a, 0, 9999999) || j.d <= j.a) throw new Error('code');
  if (typeof j.h !== 'string' || !/^[0-9a-f]{64}$/.test(j.h)) throw new Error('code');
  if ('t' in j && !canon(j.t, 80)) throw new Error('code');
  if ('u' in j && !(typeof j.u === 'string' && /^https:\/\/[^\s<>"']{6,300}$/.test(j.u))) throw new Error('code');
  const ph = await sha(JSON.stringify(j.p));
  const cfg = { v: VER, participantsHash: ph, winnersCount: j.w, prizes: j.z, drawBlockHeight: j.d, announcedAtHeight: j.a, announcedAtHash: j.h };
  if (j.t) cfg.title = j.t;
  if (j.u) cfg.postUrl = j.u;
  const can = { f: 'MMID1', v: VER, p: j.p, w: j.w, z: j.z, d: j.d, a: j.a, h: j.h };
  if (j.t) can.t = j.t;
  if (j.u) can.u = j.u;
  return { code: s, commit: await sha(JSON.stringify(cfg)), cfgHash: await sha(JSON.stringify(can)), ph, title: j.t || '', postUrl: j.u || '', winners: j.w, prizes: j.z, parts: j.p, hash: j.h, count: j.p.length, draw: j.d, after: j.a };
}

// rf6 Penerima bukti disimpan di database D1 rafflebot (binding rafflebot), tabel users. Yang disimpan hanya id chat Telegram
// rf6 orang yang mengirim /start ke bot, tanpa IP pengunjung situs. /stop untuk berhenti. RAFFLE_CHAT_ID boleh tetap diisi sebagai penerima tambahan.
// rf6 Bot untuk fitur ini harus bot terpisah lewat RAFFLE_BOT, karena webhook bot situs (TELEGRAM_BOT_TOKEN) dipakai /api/tg.

// Merapikan nilai variable. Spasi, tanda kutip di pinggir, dan awalan bot pada token dibuang
const cv = (v) => String(v == null ? '' : v).trim().replace(/^["'`]+|["'`]+$/g, '').trim();
const MAX_RCP = 20, MAX_RCP_WIN = 35, WIN_MAX = 150, TG_TEXT = 4000, TG_CAP = 1024, BTN_URL = 2000;
const BASES = ['https://mempool.space', 'https://mempool.emzy.de', 'https://mempool.bitmixlist.org'];
let schemaOk = false, harvesting = false;
// rf13 Antrean pemenang di tabel pending. Cron mengirim pesan pemenang sendiri begitu blok undian ditambang, PEND_CH penerima per menit.
// rf13 Baris dihapus setelah semua terkirim, atau setelah PEND_TTL ms, atau PEND_TRIES kali gagal total. Isi tabel dibatasi PEND_MAX baris.
const PEND_MAX = 50, PEND_TTL = 7 * 86400000, PEND_CH = 15, PEND_TRIES = 20;
const HELLO_MAX = 10;
// rf19 Lewat berapa blok sejak blok undian, undian dari browser dibatalkan (sama dengan RF_GRACE di raffle.html).
const GRACE = 6;
// rf16 Tujuan pesan bot, satu-satunya. Mengubah daftar ini berarti mengubah kode.
const ALLOW = ['92736506', '-1005742300271', '-1005937591295'];
const CHANNEL_URL = 'https://t.me/raffleann', SITE_DEF = 'mempool.my.id';
// rf16 Arsip GitHub. Secret RAFFLE_GH_TOKEN (token fine-grained, izin Contents read and write, hanya repo arsip). Tanpa token arsip mati.
// rf16 Variable RAFFLE_GH_REPO boleh mengganti repo. GH_TRIES = percobaan arsip sebelum pesan pemenang tetap dikirim tanpa arsip.
const GH_REPO = 'mempoolmyid/raffle', GH_BRANCH = 'main', GH_TRIES = 5, GH_FIND = 5;

// rf18 Domain link cek mengikuti halaman. STAGING_DOMAIN (lengkap dengan https, penutup / dibuang) dipakai bila halaman dibuka dari host staging
// rf18 (host sama dengan STAGING_DOMAIN atau berakhiran workers.dev). Selain itu CUSTDOMAIN, kalau kosong atau workers.dev dipakai mempool.my.id.
const stagingOf = (env) => {
  let v = cv(env && env.STAGING_DOMAIN).toLowerCase().replace(/\/+$/, '');
  if (v && !/^https?:\/\//.test(v)) v = 'https://' + v;
  v = v.replace(/^http:/, 'https:');
  return /^https:\/\/[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(?::\d+)?$/.test(v) ? v : '';
};
const siteOf = (env, url) => {
  const st = stagingOf(env), host = url && url.hostname ? String(url.hostname).toLowerCase() : '';
  if (st && host && (/\.workers\.dev$/.test(host) || st.replace(/^https:\/\//, '').replace(/:\d+$/, '') === host)) return st;
  const h = String((env && env.CUSTDOMAIN) || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/[\/?#].*$/, '');
  return 'https://' + (/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/.test(h) && !/\.workers\.dev$/.test(h) ? h : SITE_DEF);
};
// rf18 Domain yang tersimpan di kolom origin tabel pending, dipakai cron. Domain workers.dev hanya diterima bila sama dengan STAGING_DOMAIN.
const baseOf = (env, o) => {
  const s = String(o || '').toLowerCase().replace(/\/+$/, '');
  if (/^https:\/\/[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(?::\d+)?$/.test(s) && (!/\.workers\.dev(?::\d+)?$/.test(s) || s === stagingOf(env))) return s;
  return siteOf(env);
};

function cfgOf(env) {
  // rf12 RAFFLE_CHAT_ID (atau RAFFLE_CHAT, atau bagian setelah | di RAFFLE_BOT) jadi penerima tetap lagi, di samping pengguna aktif tabel users.
  let own = cv(env.RAFFLE_BOT), chat = cv(env.RAFFLE_CHAT_ID || env.RAFFLE_CHAT);
  if (own.indexOf('|') > 0) { const p = own.split('|'); own = cv(p[0]); if (!chat) chat = cv(p[1]); }
  own = own.replace(/^bot(?=\d)/i, '');
  const token = own || cv(env.TELEGRAM_BOT_TOKEN).replace(/^bot(?=\d)/i, '');
  return { token, own: !!own, chat };
}

const dbOf = (env) => (env.rafflebot && typeof env.rafflebot.prepare === 'function' ? env.rafflebot : null);
const tg = (token, method) => 'https://api.telegram.org/bot' + token + '/' + method;
const offOut = (missing) => { console.warn('Bot bukti raffle mati. Belum ada ' + missing.join(', ')); return out({ ok: false, code: 'bot_off', missing }); };

async function ensureSchema(db) {
  if (schemaOk) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS users (chat_id TEXT PRIMARY KEY, username TEXT, name TEXT, created_at INTEGER, active INTEGER NOT NULL DEFAULT 1)'),
    db.prepare('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)'),
    db.prepare('CREATE TABLE IF NOT EXISTS pending (id TEXT PRIMARY KEY, code TEXT NOT NULL, draw INTEGER NOT NULL, origin TEXT NOT NULL, created_at INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0, started INTEGER NOT NULL DEFAULT 0, last INTEGER NOT NULL DEFAULT 0)'),
    db.prepare('UPDATE users SET active = 0 WHERE active = 1 AND chat_id NOT IN (' + ALLOW.map(() => '?').join(',') + ')').bind(...ALLOW),
    ...ALLOW.map((id) => db.prepare("INSERT INTO users (chat_id, username, name, created_at, active) VALUES (?, '', '', ?, 1) ON CONFLICT(chat_id) DO UPDATE SET active = 1").bind(id, Date.now())),
  ]);
  schemaOk = true;
}

async function say(token, chat, text, markup) {
  try { await fetch(tg(token, 'sendMessage'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chat, text, reply_markup: markup }) }); } catch (e) {}
}

// rf11 Username bot (huruf kecil), dipakai untuk mengenali perintah seperti /start@namabot di grup. Disimpan di tabel meta supaya getMe sekali saja.
async function botUser(db, token) {
  const key = 'uname:' + String(token).split(':')[0];
  try {
    const v = await db.prepare('SELECT v FROM meta WHERE k = ?').bind(key).first('v');
    if (v) return String(v);
    const r = await fetch(tg(token, 'getMe')), j = await r.json();
    const n = j && j.ok && j.result && j.result.username ? String(j.result.username).toLowerCase() : '';
    if (n) await db.prepare('INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(key, n).run();
    return n;
  } catch (e) { return ''; }
}

// rf13 Antrean pemenang. enqueue menyimpan raffle code, unqueue menghapusnya, sendPending dipanggil cron tiap menit.
async function enqueue(db, a, origin) {
  if (!db || !a || !a.code || a.code.length > MAX_CODE) return;
  try {
    await ensureSchema(db);
    const n = parseInt((await db.prepare('SELECT COUNT(*) AS n FROM pending').first('n')) || '0', 10) || 0;
    if (n >= PEND_MAX) return;
    await db.prepare('INSERT OR IGNORE INTO pending (id, code, draw, origin, created_at) VALUES (?, ?, ?, ?, ?)').bind(a.commit, a.code, a.draw, origin, Date.now()).run();
  } catch (e) {
    console.warn('Antrean pemenang raffle gagal menyimpan. ' + (e && e.message ? e.message : e));
  }
}

const unqueue = (db, id) => db.prepare('DELETE FROM pending WHERE id = ?').bind(id).run().catch(() => {});

// Tinggi blok teratas dari sumber publik. 0 bila tidak ada yang menjawab.
async function tipHeight() {
  for (const b of BASES) {
    try {
      const r = await fetch(b + '/api/blocks/tip/height', { signal: AbortSignal.timeout(5000) });
      if (!r.ok) continue;
      const n = parseInt((await r.text()).trim(), 10);
      if (n > 0) return n;
    } catch (e) {}
  }
  return 0;
}

// Satu putaran cron. Mengirim satu potongan (PEND_CH penerima) pesan pemenang untuk satu raffle yang blok undiannya sudah ada.
// Mengembalikan true bila ada pesan yang terkirim, supaya cron melewati pembacaan /start pada menit itu.
async function sendPending(db, token, chat, env) {
  await ensureSchema(db);
  const st = await db.prepare('SELECT MIN(draw) AS d, COUNT(*) AS n FROM pending').first();
  if (!st || !st.n) return false;
  const now = Date.now();
  await db.prepare('DELETE FROM pending WHERE created_at < ?').bind(now - PEND_TTL).run();
  const tip = await tipHeight();
  if (!tip || tip < st.d) return false;
  const row = await db.prepare('SELECT id, code, draw, origin, tries, started, last FROM pending WHERE draw <= ? ORDER BY tries, created_at LIMIT 1').bind(tip).first();
  if (!row) return false;
  let a;
  try { a = await readCode(row.code); } catch (e) { await unqueue(db, row.id); return false; }
  const key = 'w:' + row.id;
  if (!row.started) {
    const c = await db.prepare('INSERT OR IGNORE INTO meta (k, v) VALUES (?, ?)').bind(key, 's:' + now).run();
    if (!(c && c.meta && c.meta.changes > 0)) {
      const cur = String((await db.prepare('SELECT v FROM meta WHERE k = ?').bind(key).first('v')) || '');
      if (cur.charAt(0) === 's') { await unqueue(db, row.id); return false; }
      if (now - (parseInt(cur.replace(/^p:/, ''), 10) || 0) < 60000) return false;
      await db.prepare('UPDATE meta SET v = ? WHERE k = ? AND v = ?').bind('s:' + now, key, cur).run();
    }
    await db.prepare('UPDATE pending SET started = 1 WHERE id = ?').bind(row.id).run();
  }
  const bh = await blockHash(a.draw);
  if (!bh) return false;
  const big = a.count > WIN_MAX;
  const seed = await sha(bh + '|' + a.ph), win = big ? null : await pick(a.parts, seed, a.winners);
  const text = big ? shortText(a) : winText(a, win);
  const markup = btn(baseOf(env, row.origin) + '/raffle?verify=' + a.code);
  // rf16 Arsip GitHub lebih dulu. Gagal, dicoba lagi menit berikutnya sampai GH_TRIES, setelah itu pesan tetap dikirim tanpa arsip.
  if (!(await archiveBoth(env, a, bh, seed, win))) {
    if (row.tries < GH_TRIES) { await db.prepare('UPDATE pending SET tries = tries + 1 WHERE id = ?').bind(row.id).run(); return false; }
    console.warn('Arsip GitHub raffle gagal, pesan pemenang tetap dikirim. ' + a.commit);
  }
  const list = [], ids = ALLOW.slice();
  if (!ids.length) {
    // Belum ada penerima. Klaim dilepas dan baris tetap di antrean sampai ada yang mendaftar atau masa simpan habis.
    await db.prepare('DELETE FROM meta WHERE k = ?').bind(key).run().catch(() => {});
    await db.prepare('UPDATE pending SET started = 0 WHERE id = ?').bind(row.id).run().catch(() => {});
    return false;
  }
  let ok = 0;
  await Promise.all(ids.map(async (id) => {
    const r = await sendText(token, id, text, markup);
    if (r.ok) { ok++; return; }
    note(r);
    await gone(db, chat, id, r);
  }));
  if (!ok) {
    const t = row.tries + 1;
    if (t >= PEND_TRIES) { await db.prepare('DELETE FROM meta WHERE k = ?').bind(key).run().catch(() => {}); await unqueue(db, row.id); }
    else await db.prepare('UPDATE pending SET tries = ? WHERE id = ?').bind(t, row.id).run();
    return false;
  }
  if (list.length >= PEND_CH) await db.prepare('UPDATE pending SET last = ? WHERE id = ?').bind(parseInt(list[list.length - 1].rid, 10), row.id).run();
  else await unqueue(db, row.id);
  return true;
}

// rf18 Profil bot. Deskripsi yang tampil di chat kosong sebelum /start berisi peringatan jangan menekan Start, hanya bahasa Inggris.
// rf18 Deskripsi tidak bisa membawa inline button (batasan Telegram), tombol ada di balasan /start. Dipasang sekali, hasilnya dicatat di tabel meta
// rf18 kunci prof:ID. Gagal dicoba lagi paling cepat sejam kemudian. Ganti PROF_VER bila teks diubah supaya terpasang ulang.
const PROF_VER = 'p1';
const PROF_DESC = 'Do NOT press Start. This bot only sends provably fair raffle announcements and winners to our channel. Please join the channel instead, ' + CHANNEL_URL.replace(/^https:\/\//, '');
const PROF_SHORT = 'Do not press Start. Follow the raffle results in our channel instead.';
async function botProfile(db, token) {
  const key = 'prof:' + String(token).split(':')[0];
  try {
    const cur = String((await db.prepare('SELECT v FROM meta WHERE k = ?').bind(key).first('v')) || '');
    if (cur === PROF_VER) return;
    if (cur.charAt(0) === 'f' && Date.now() - (parseInt(cur.slice(2), 10) || 0) < 3600000) return;
    const a = await tgJson(token, 'setMyDescription', { description: PROF_DESC });
    const s = await tgJson(token, 'setMyShortDescription', { short_description: PROF_SHORT });
    await db.prepare('INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(key, a.ok && s.ok ? PROF_VER : 'f:' + Date.now()).run();
  } catch (e) {}
}

// rf16 Membaca pesan baru ke bot. Tidak ada pendaftaran. /start dari chat di ALLOW dibalas konfirmasi, dari chat lain dibalas link channel.
// rf16 Di grup dan channel hanya /start yang menyebut @username bot (atau dari chat di ALLOW) yang dibalas. Balasan dibatasi HELLO_MAX per putaran.
async function harvest(db, token) {
  if (harvesting) return;
  harvesting = true;
  try {
    await ensureSchema(db);
    const off = parseInt((await db.prepare("SELECT v FROM meta WHERE k = 'offset'").first('v')) || '0', 10) || 0;
    let j = null;
    try {
      const r = await fetch(tg(token, 'getUpdates') + '?limit=100&timeout=0&allowed_updates=%5B%22message%22%2C%22channel_post%22%5D' + (off ? '&offset=' + off : ''));
      j = await r.json();
    } catch (e) {}
    if (!j || !j.ok || !Array.isArray(j.result) || !j.result.length) return;
    const hello = [];
    let next = off, uname = null;
    for (const u of j.result) {
      if (typeof u.update_id === 'number' && u.update_id + 1 > next) next = u.update_id + 1;
      const m = u.message || u.channel_post;
      if (!m || !m.chat) continue;
      const ty = m.chat.type, isPriv = ty === 'private', isCh = ty === 'channel';
      const anon = !!(m.sender_chat && m.sender_chat.id === m.chat.id);
      if (!isCh && !anon && (!m.from || m.from.is_bot)) continue;
      const t = String(m.text || '').trim().toLowerCase(), id = String(m.chat.id);
      const cm = /^\/start(?:@(\w+))?(?:\s|$)/.exec(t);
      if (!cm) continue;
      if (!isPriv && ALLOW.indexOf(id) < 0) {
        if (!cm[1]) continue;
        if (uname === null) uname = await botUser(db, token);
        if (!uname || cm[1] !== uname) continue;
      }
      if (hello.length < HELLO_MAX && hello.indexOf(id) < 0) hello.push(id);
    }
    await db.prepare("INSERT INTO meta (k, v) VALUES ('offset', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(String(next)).run();
    for (const id of hello) {
      const mine = ALLOW.indexOf(id) >= 0;
      await say(token, id, mine
        ? 'This chat receives the raffle announcements and winners from mempool.my.id.'
        : 'Please do not use this bot directly. New raffles and winners are only posted in our channel. Tap the button below to join.',
      { inline_keyboard: [[{ text: mine ? 'Open the channel' : 'Join the channel', url: CHANNEL_URL }]] });
    }
  } catch (e) {
    console.warn('Bot bukti raffle gagal membaca pesan baru. ' + (e && e.message ? e.message : e));
  } finally {
    harvesting = false;
  }
}

// Dipanggil dari cron tiap menit supaya orang yang kirim /start cepat terdaftar
export async function raffleHarvest(env) {
  const c = cfgOf(env), db = dbOf(env);
  if (!db) return;
  // rf13 Pesan pemenang dari antrean lebih dulu. Menit yang mengirim pesan melewati pembacaan /start, supaya subrequest tetap di bawah 50.
  if (c.token) {
    try { if (await sendPending(db, c.token, c.chat, env)) return; } catch (e) { console.warn('Antrean pemenang raffle gagal. ' + (e && e.message ? e.message : e)); }
  }
  if (!c.own) return;
  await botProfile(db, c.token);
  await harvest(db, c.token);
}

// rf16 Penerima hanya ALLOW, tanpa membaca database dan tanpa RAFFLE_CHAT_ID.
async function recipients(db, chat, max) {
  return ALLOW.slice(0, max);
}

// rf8 Pesan Telegram. Isi dibungkus blockquote, dan hanya nilai setelah tanda titik dua yang mono (parse_mode HTML), jadi link tidak ter-klik.
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Satu baris pesan berupa pasangan [teks polos, HTML]. Panjang dihitung dari teks polos karena batas Telegram dihitung setelah tag dibaca.
const T = (s) => [s, esc(s)];
const V = (k, v) => [k + ': ' + v, esc(k) + ': <code>' + esc(v) + '</code>'];
const BR = ['', ''];
const quote = (html) => '<blockquote>' + html + '</blockquote>';
// Satu-satunya link yang bisa diklik. Dilewati bila terlalu panjang untuk tombol Telegram.
const btn = (link) => (link.length <= BTN_URL ? { inline_keyboard: [[{ text: 'Check the result', url: link }]] } : undefined);

// Merangkai baris pesan. Melebihi batas, daftar dipotong dari bawah bila boleh (canCut), kalau tidak hasilnya kosong.
function fit(head, list, tail, max, canCut) {
  let n = list.length;
  for (;;) {
    const mid = n < list.length ? [T('... +' + (list.length - n) + ' more')] : [];
    const all = head.concat(list.slice(0, n), mid, tail), len = all.map((x) => x[0]).join('\n').length;
    if (len <= max) return all.map((x) => x[1]).join('\n');
    if (!canCut) return '';
    if (n === 0) return esc(all.map((x) => x[0]).join('\n').slice(0, max));
    n = Math.max(0, n - Math.max(1, Math.ceil((len - max) / 10)));
  }
}

// Caption pengumuman, urutan dan isinya mengikuti teks pengumuman di halaman raffle (bahasa Inggris).
// Muat dalam 1024 karakter. Bila terlalu panjang, yang dilepas berurutan adalah daftar hadiah, link postingan, lalu judul (semuanya ada di gambar).
function annCap(a) {
  const mk = (prizes, url, title) => {
    const L = [T('PROVABLY FAIR RAFFLE - ANNOUNCEMENT')];
    if (a.title && title) L.push(V('Title', a.title));
    L.push(BR, V('Announcement ID', a.commit), V('Winner Chosen at Block', '#' + a.draw), V('Created after block', '#' + a.after + ' ' + a.hash));
    if (a.postUrl && url) L.push(V('Announcement post', a.postUrl));
    L.push(BR);
    if (a.prizes.length && prizes) { L.push(T('Prizes (' + a.prizes.length + ')')); a.prizes.forEach((x, i) => L.push(T((i + 1) + '. ' + x))); }
    else if (a.prizes.length) L.push(V('Prizes', String(a.prizes.length)));
    else L.push(V('Number of winners', String(a.winners)));
    L.push(V('Participants', String(a.count)), BR, V('participantsHash', a.ph), V('Configuration Hash', a.cfgHash));
    return L;
  };
  let L = [];
  for (const o of [[1, 1, 1], [0, 1, 1], [0, 0, 1], [0, 0, 0]]) {
    L = mk(o[0], o[1], o[2]);
    if (L.map((x) => x[0]).join('\n').length <= TG_CAP) return L.map((x) => x[1]).join('\n');
  }
  return esc(L.map((x) => x[0]).join('\n').slice(0, TG_CAP));
}

// Teks pemenang, versi singkat
function winText(a, win) {
  const head = [T('PROVABLY FAIR RAFFLE - WINNER')];
  if (a.title) head.push(V('Title', a.title));
  head.push(BR, V('Announcement ID', a.commit), V('Winner Chosen at Block', '#' + a.draw), BR);
  let list;
  if (a.prizes.length) { head.push(T('Winners and prizes (' + win.length + ')')); list = win.map((x, i) => T((i + 1) + '. ' + x + ' - ' + a.prizes[i])); }
  else if (win.length === 1) list = [V('Winner', win[0])];
  else { head.push(T('Winners (' + win.length + ')')); list = win.map((x, i) => T((i + 1) + '. ' + x)); }
  return fit(head, list, [], TG_TEXT, true);
}

async function tgJson(token, method, body) {
  try {
    const r = await fetch(tg(token, method), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => null);
    return { ok: !!(r.ok && j && j.ok), status: r.status, j };
  } catch (e) { return { ok: false, status: 0, j: null }; }
}

const note = (r) => console.warn('Bot bukti raffle gagal dikirim ke Telegram. ' + ((r.j && r.j.description) || r.status));

// Pengguna yang memblokir bot (403) dinonaktifkan supaya tidak memakai jatah panggilan lagi
async function gone(db, chat, id, r) {
  if (r.status !== 403) return false;
  return true;
}

const sendText = (token, id, html, markup) => tgJson(token, 'sendMessage', { chat_id: id, text: quote(html), parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup: markup });

// Hash blok undian dari API publik. '' bila semua sumber menjawab 404 (belum ditambang), null bila tidak ada jawaban yang bisa dipakai.
async function blockHash(h) {
  let miss = false;
  for (const b of BASES) {
    try {
      const r = await fetch(b + '/api/block-height/' + h, { signal: AbortSignal.timeout(5000) });
      if (r.status === 404) { miss = true; continue; }
      if (!r.ok) continue;
      const t = (await r.text()).trim().toLowerCase();
      if (/^[0-9a-f]{64}$/.test(t)) return t;
    } catch (e) {}
  }
  return miss ? '' : null;
}

// Pengocokan yang sama persis dengan rfSeed, rfRand dan rfShuffle di halaman raffle
const MOD = 1n << 256n;
async function pick(list, seed, w) {
  const arr = list.slice();
  let st = 0;
  for (let i = arr.length - 1; i > 0; i--) {
    const N = BigInt(i + 1), lim = MOD - (MOD % N);
    let v;
    for (;;) { v = BigInt('0x' + (await sha(seed + ':' + st))); st++; if (v < lim) break; }
    const j = Number(v % N), t = arr[i];
    arr[i] = arr[j]; arr[j] = t;
  }
  return arr.slice(0, w);
}

// Pesan singkat untuk raffle yang pesertanya terlalu banyak untuk diacak di Worker. Tanpa nama pemenang.
function shortText(a) {
  const L = [T('PROVABLY FAIR RAFFLE - DRAW COMPLETE')];
  if (a.title) L.push(V('Title', a.title));
  L.push(BR, V('Announcement ID', a.commit), V('Winner Chosen at Block', '#' + a.draw), V('Participants', String(a.count)), V('Number of winners', String(a.winners)), BR, T('The winners are shown on the draw page of this raffle.'));
  return L.map((x) => x[1]).join('\n');
}

// Pesan pemenang. Dicatat satu kali per Announcement ID di tabel meta (kunci w:ID) supaya tidak terkirim dua kali.
// Nilai p:waktu berarti sedang dikirim, s:waktu berarti sudah terkirim. Klaim p: yang lebih dari 60 detik dianggap macet dan diambil alih.
async function raffleWin(a, x) {
  const { token, db, chat, url, env } = x;
  const big = a.count > WIN_MAX;
  const key = 'w:' + a.commit, now = Date.now();
  if (seen.has(key)) return out({ ok: true, dup: true });
  const to = await recipients(db, chat, MAX_RCP_WIN);
  if (!to.length) return offOut(['RAFFLE_USERS']);
  const release = async () => { if (db) await db.prepare('DELETE FROM meta WHERE k = ?').bind(key).run().catch(() => {}); };
  const mine = 'p:' + now;
  if (db) {
    try {
      const r = await db.prepare('INSERT OR IGNORE INTO meta (k, v) VALUES (?, ?)').bind(key, mine).run();
      if (!(r && r.meta && r.meta.changes > 0)) {
        const cur = String((await db.prepare('SELECT v FROM meta WHERE k = ?').bind(key).first('v')) || '');
        if (cur.charAt(0) === 's') { seen.set(key, now); return out({ ok: true, dup: true }); }
        const t = parseInt(cur.replace(/^p:/, ''), 10) || 0;
        if (now - t < 60000) return fail('busy', 409);
        const u = await db.prepare('UPDATE meta SET v = ? WHERE k = ? AND v = ?').bind(mine, key, cur).run();
        if (!(u && u.meta && u.meta.changes > 0)) return fail('busy', 409);
      }
    } catch (e) {}
  }
  const bh = await blockHash(a.draw);
  if (!bh) { await release(); return bh === '' ? fail('not_mined', 409) : fail('block_unreachable', 502); }
  // rf19 Blok undian sudah lewat GRACE blok, pesan dari browser dibatalkan. Antrean cron (sendPending) tidak terpengaruh.
  const tipNow = await tipHeight();
  if (tipNow && tipNow - a.draw > GRACE) { await release(); return fail('expired', 410); }
  const seed = await sha(bh + '|' + a.ph), win = big ? null : await pick(a.parts, seed, a.winners);
  const text = big ? shortText(a) : winText(a, win), markup = btn(siteOf(env, url) + '/raffle?verify=' + a.code);
  // rf16 Arsip GitHub lebih dulu. Gagal, klaim dilepas dan antrean cron yang mengulang.
  if (!(await archiveBoth(env, a, bh, seed, win))) { await release(); return fail('archive_failed', 502); }
  let sent = 0;
  await Promise.all(to.map(async (id) => {
    const r = await sendText(token, id, text, markup);
    if (r.ok) { sent++; return; }
    note(r);
    await gone(db, chat, id, r);
  }));
  if (!sent) { await release(); return fail('send_failed', 502); }
  if (db) await db.prepare('UPDATE meta SET v = ? WHERE k = ?').bind('s:' + Date.now(), key).run().catch(() => {});
  if (db) await unqueue(db, a.commit);
  seen.delete(key); seen.set(key, now);
  while (seen.size > 2000) seen.delete(seen.keys().next().value);
  return out({ ok: true, short: big });
}

// rf16 Arsip GitHub. File dibuat lewat PUT API Contents TANPA sha, jadi file yang sudah ada tidak pernah ditimpa (GitHub menjawab 422, dianggap beres).
// rf16 raffles/BLOCK/ID.json berisi raffle code (bukti pengumuman), winners/BLOCK/ID.json berisi hash blok, seed, dan pemenang.
// rf16 Satu arsip sama dengan 1 subrequest. Pencarian dari GitHub memakai 1 panggilan API (daftar) lalu paling banyak GH_FIND baca raw.
function ghOf(env) {
  const token = cv(env && env.RAFFLE_GH_TOKEN), repo = cv(env && env.RAFFLE_GH_REPO) || GH_REPO;
  if (!token || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) return null;
  return { token, repo, branch: GH_BRANCH };
}
const ghHead = (c) => ({ Authorization: 'Bearer ' + c.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'mempool-raffle' });
const b64 = (s) => {
  const u = new TextEncoder().encode(s);
  let o = '';
  for (let i = 0; i < u.length; i += 24576) o += String.fromCharCode.apply(null, u.subarray(i, i + 24576));
  return btoa(o);
};

// Hasil 'ok' (dibuat atau sudah ada), 'fail', atau 'off' (token belum diisi).
async function ghCreate(env, path, obj, msg) {
  const c = ghOf(env);
  if (!c) return 'off';
  const body = JSON.stringify({ message: msg, content: b64(JSON.stringify(obj, null, 1) + '\n'), branch: c.branch });
  for (let k = 0; k < 2; k++) {
    try {
      const r = await fetch('https://api.github.com/repos/' + c.repo + '/contents/' + path, { method: 'PUT', headers: Object.assign({ 'Content-Type': 'application/json' }, ghHead(c)), body, signal: AbortSignal.timeout(8000) });
      if (r.status === 201) return 'ok';
      const j = await r.json().catch(() => null), m = String((j && j.message) || '');
      if (r.status === 422 && /sha/i.test(m)) return 'ok';
      if (r.status === 409 && k === 0) { await new Promise((z) => setTimeout(z, 600)); continue; }
      console.warn('Arsip GitHub raffle ditolak. ' + r.status + ' ' + m.slice(0, 200));
      return 'fail';
    } catch (e) {
      console.warn('Arsip GitHub raffle gagal. ' + (e && e.message ? e.message : e));
      return 'fail';
    }
  }
  return 'fail';
}

function archiveAnn(env, a, tip) {
  const o = { type: 'raffle-announcement', announcementId: a.commit, drawBlockHeight: a.draw, announcedAtHeight: a.after, announcedAtHash: a.hash };
  if (a.title) o.title = a.title;
  if (a.postUrl) o.postUrl = a.postUrl;
  Object.assign(o, { participants: a.count, participantsHash: a.ph, winnersCount: a.winners, prizes: a.prizes, configurationHash: a.cfgHash, archivedAt: new Date().toISOString(), archivedAtTipHeight: tip || undefined, raffleCode: a.code });
  return ghCreate(env, 'raffles/' + a.draw + '/' + a.commit + '.json', o, 'raffle ' + a.commit.slice(0, 12));
}

function archiveWin(env, a, bh, seed, win) {
  const o = { type: 'raffle-winner', announcementId: a.commit, drawBlockHeight: a.draw, drawBlockHash: bh, participantsHash: a.ph, finalSeed: seed, winnersCount: a.winners, prizes: a.prizes, winners: win, archivedAt: new Date().toISOString() };
  if (!win) o.note = 'Too many participants to list here. Recompute the winners from raffleCode in raffles/' + a.draw + '/' + a.commit + '.json and drawBlockHash.';
  return ghCreate(env, 'winners/' + a.draw + '/' + a.commit + '.json', o, 'winner ' + a.commit.slice(0, 12));
}

// true bila arsip beres, atau mati karena token belum diisi. Pengumuman diarsip ulang di sini (aman, tidak menimpa) bila arsip awal gagal.
async function archiveBoth(env, a, bh, seed, win) {
  if (!ghOf(env)) return true;
  const x = await archiveAnn(env, a), y = await archiveWin(env, a, bh, seed, win);
  return x === 'ok' && y === 'ok';
}

// Pencarian di arsip GitHub. Daftar nama di-cache 30 detik di memori, dan paling banyak 30 panggilan API per menit per isolate.
const gcache = new Map(), glog = [];
async function ghFind(env, byId, id, bn) {
  const c = ghOf(env);
  if (!c) return [];
  const key = byId ? 'i:' + id : 'b:' + bn, now = Date.now(), hit = gcache.get(key);
  let names = hit && now - hit.t < 30000 ? hit.n : null;
  if (!names) {
    while (glog.length && now - glog[0] > 60000) glog.shift();
    if (glog.length >= 30) return [];
    glog.push(now);
    names = [];
    const api = 'https://api.github.com/repos/' + c.repo, opt = { headers: ghHead(c), signal: AbortSignal.timeout(6000) };
    try {
      if (byId) {
        let r = await fetch(api + '/git/trees/' + c.branch + ':raffles?recursive=1', opt), j = r.ok ? await r.json() : null;
        if (!j) { r = await fetch(api + '/git/trees/' + c.branch + '?recursive=1', opt); j = r.ok ? await r.json() : null; }
        for (const t of (j && j.tree) || []) {
          const m = /^(?:raffles\/)?([0-9]{1,7})\/([0-9a-f]{64})\.json$/.exec(String(t.path || ''));
          if (m && m[2].indexOf(id) === 0) names.push([m[1], m[2]]);
        }
      } else {
        const r = await fetch(api + '/contents/raffles/' + bn + '?ref=' + c.branch, opt), j = r.ok ? await r.json() : null;
        for (const t of Array.isArray(j) ? j : []) {
          const m = /^([0-9a-f]{64})\.json$/.exec(String(t.name || ''));
          if (m) names.push([String(bn), m[1]]);
        }
      }
    } catch (e) {}
    names = names.slice(0, GH_FIND);
    gcache.set(key, { t: now, n: names });
    while (gcache.size > 200) gcache.delete(gcache.keys().next().value);
  }
  const codes = [];
  await Promise.all(names.map(async (n) => {
    try {
      const r = await fetch('https://raw.githubusercontent.com/' + c.repo + '/' + c.branch + '/raffles/' + n[0] + '/' + n[1] + '.json', { signal: AbortSignal.timeout(6000) });
      if (!r.ok) return;
      const j = await r.json();
      if (j && typeof j.raffleCode === 'string' && j.raffleCode.indexOf('MMID1.') === 0 && j.raffleCode.length <= MAX_CODE) codes.push(j.raffleCode);
    } catch (e) {}
  }));
  return codes;
}

// rf14 Pencarian raffle (hanya baca). Dipanggil dari halaman lewat POST /api/raffle/bot?find=1&block=N atau &id=HEX.
// rf16 Sumber pertama tabel pending, kedua arsip GitHub (raffle yang pesan pemenangnya sudah terkirim tetap ketemu).
const fhits = new Map();
async function raffleFind(request, url, db, env) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown', now = Date.now();
  const arr = (fhits.get(ip) || []).filter((t) => now - t < 60000);
  if (arr.length >= 20) { fhits.set(ip, arr); return fail('rate_limited', 429); }
  arr.push(now); fhits.delete(ip); fhits.set(ip, arr);
  while (fhits.size > 2000) fhits.delete(fhits.keys().next().value);
  const b = url.searchParams.get('block') || '', id = (url.searchParams.get('id') || '').toLowerCase();
  const byId = /^[0-9a-f]{8,64}$/.test(id);
  if (!byId && !/^[0-9]{1,7}$/.test(b)) return out({ ok: true, list: [] });
  const list = [];
  if (db) {
    try {
      await ensureSchema(db);
      const r = byId
        ? await db.prepare("SELECT code FROM pending WHERE id LIKE ? || '%' ORDER BY created_at DESC LIMIT 10").bind(id).all()
        : await db.prepare('SELECT code FROM pending WHERE draw = ? ORDER BY created_at DESC LIMIT 10').bind(parseInt(b, 10)).all();
      for (const x of (r && r.results) || []) list.push(x.code);
    } catch (e) {}
  }
  try { for (const c of await ghFind(env, byId, id, byId ? 0 : parseInt(b, 10))) if (list.indexOf(c) < 0) list.push(c); } catch (e) {}
  return out({ ok: true, list: list.filter((c) => typeof c === 'string' && c.length <= MAX_CODE).slice(0, 10) });
}

// rf20 Daftar raffle yang blok undiannya belum ditambang. Dibaca dari tabel pending di database D1 (diisi saat pengumuman, dihapus setelah pesan pemenang terkirim).
// rf20 hemat kuota. Tidak memanggil GitHub. Tinggi blok dan hasil query disimpan 20 detik di memori, dan paling banyak 3 raffle code baru dibaca per panggilan.
// rf20 Satu panggilan paling banyak 1 subrequest (tinggi blok) dan 2 query D1 kecil. Dipanggil dari halaman lewat POST /api/raffle/bot?pending=1.
const PQ_MAX = 12;
const pqFile = new Map();
let pqRows = null, pqTipC = null;
async function pqMeta(code) {
  const s = String(code || '').replace(/\s+/g, '');
  if (s.indexOf('MMID1.') !== 0 || s.length > MAX_CODE) return null;
  const j = JSON.parse(new TextDecoder('utf-8').decode(await inflate(unb64(s.slice(6)))));
  return j && typeof j === 'object' && !Array.isArray(j) ? j : null;
}
async function rafflePending(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown', now = Date.now();
  const arr = (fhits.get(ip) || []).filter((t) => now - t < 60000);
  if (arr.length >= 20) { fhits.set(ip, arr); return fail('rate_limited', 429); }
  arr.push(now); fhits.delete(ip); fhits.set(ip, arr);
  const db = dbOf(env);
  if (!db) return fail('off', 503);
  let tip = pqTipC && now - pqTipC.t < 20000 ? pqTipC.v : 0;
  if (!tip) { tip = await tipHeight(); if (tip) pqTipC = { t: now, v: tip }; }
  if (!tip) return fail('tip_unreachable', 502);
  let rows = [], total = 0;
  if (pqRows && pqRows.tip === tip && now - pqRows.t < 20000) { rows = pqRows.rows; total = pqRows.total; }
  else {
    try {
      await ensureSchema(db);
      const r = await db.prepare('SELECT id, draw FROM pending WHERE draw > ? ORDER BY draw, created_at LIMIT ?').bind(tip, PQ_MAX).all();
      rows = (r && r.results) || [];
      total = parseInt((await db.prepare('SELECT COUNT(*) AS n FROM pending WHERE draw > ?').bind(tip).first('n')) || '0', 10) || 0;
      pqRows = { t: now, tip, rows, total };
    } catch (e) { return fail('db_error', 502); }
  }
  const list = [];
  let dec = 0;
  for (const x of rows) {
    let o = pqFile.get(x.id);
    if (!o && dec >= 3) o = { id: x.id, block: x.draw, title: '', postUrl: '', annH: 0, annHash: '' };
    else if (!o) {
      dec++;
      o = { id: x.id, block: x.draw, title: '', postUrl: '', annH: 0, annHash: '' };
      try {
        const code = await db.prepare('SELECT code FROM pending WHERE id = ?').bind(x.id).first('code');
        const j = await pqMeta(code);
        if (j) {
          if (typeof j.t === 'string') o.title = j.t.slice(0, 120);
          if (typeof j.u === 'string' && /^https?:\/\//i.test(j.u) && j.u.length <= 500) o.postUrl = j.u;
          if (Number.isInteger(j.a)) o.annH = j.a;
          if (typeof j.h === 'string' && /^[0-9a-f]{64}$/.test(j.h)) o.annHash = j.h;
          pqFile.set(x.id, o);
          while (pqFile.size > 300) pqFile.delete(pqFile.keys().next().value);
        }
      } catch (e) {}
    }
    list.push(o);
  }
  return out({ ok: true, tip, list, more: Math.max(0, total - list.length) });
}

export async function raffleBot(request, env, ctx, url) {
  if (request.method !== 'POST') return fail('method_not_allowed', 405);
  const origin = request.headers.get('Origin');
  if (origin) { let h = ''; try { h = new URL(origin).host; } catch (e) {} if (h !== url.host) return fail('forbidden', 403); }
  if (url.searchParams.get('find') === '1') return raffleFind(request, url, dbOf(env), env);
  if (url.searchParams.get('pending') === '1') return rafflePending(request, env);
  const len = parseInt(request.headers.get('Content-Length') || '0', 10);
  if (!(len > 0) || len > MAX_PNG + MAX_CODE + 4096) return fail('too_big', 413);
  const { token, own, chat } = cfgOf(env), db = dbOf(env);
  if (!token) return offOut(['RAFFLE_BOT']);
  if (limited(request.headers.get('CF-Connecting-IP') || 'unknown')) return fail('rate_limited', 429);
  let fd;
  try { fd = await request.formData(); } catch (e) { return fail('bad_request'); }
  const kind = fd.get('kind') === 'win' ? 'win' : 'ann';
  const file = fd.get('file'), code = fd.get('code');
  if (typeof code !== 'string') return fail('bad_request');
  let png = null;
  if (kind === 'ann') {
    if (!file || typeof file === 'string') return fail('bad_request');
    if (file.size < 100 || file.size > MAX_PNG) return fail('too_big', 413);
    png = new Uint8Array(await file.arrayBuffer());
    const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    if (!sig.every((b, i) => png[i] === b)) return fail('bad_image');
  }
  let a;
  try { a = await readCode(code); } catch (e) { return fail('bad_code'); }
  const now = Date.now();
  for (const [k, t] of seen) { if (now - t > DUP_MS) seen.delete(k); else break; }
  if (kind === 'win') {
    const res = await raffleWin(a, { token, db, chat, url, env });
    if (db && res.status >= 400) await enqueue(db, a, siteOf(env, url));
    return res;
  }
  // rf19 Pengumuman baru hanya diterima bila blok undian belum ditambang. Gagal membaca tinggi blok, ditolak (gagal tertutup).
  const tip0 = await tipHeight();
  if (!tip0) return fail('tip_unreachable', 502);
  if (a.draw <= tip0) return fail('draw_passed', 409);
  if (db) await enqueue(db, a, siteOf(env, url));
  if (seen.has(a.commit)) return out({ ok: true, dup: true });
  const gh = await archiveAnn(env, a, tip0);
  if (db && own) await harvest(db, token);
  const to = await recipients(db, chat, MAX_RCP);
  if (!to.length) return offOut(['RAFFLE_USERS']);
  const markup = btn(siteOf(env, url) + '/raffle?verify=' + a.code), caption = quote(annCap(a));
  // Foto Telegram menolak sisi gabungan di atas 10000 piksel atau perbandingan sisi di atas 20, untuk itu dikirim sebagai dokumen
  const dv = new DataView(png.buffer, png.byteOffset, png.byteLength), pw = dv.getUint32(16), ph = dv.getUint32(20);
  let asDoc = !(pw > 0 && ph > 0 && pw + ph <= 10000 && Math.max(pw, ph) / Math.min(pw, ph) <= 20);
  const pic = new Blob([png], { type: 'image/png' }), fname = 'raffle-' + a.commit.slice(0, 12) + '.png';
  let fid = '', sent = 0;
  // Satu pesan per penerima, yaitu gambar dengan caption dan tombol. Unggah ke satu penerima, penerima lain memakai file_id dari Telegram.
  const upload = async (id) => {
    let r = null;
    for (let k = 0; k < 2; k++) {
      const body = new FormData();
      body.append('chat_id', id);
      body.append(asDoc ? 'document' : 'photo', pic, fname);
      body.append('caption', caption);
      body.append('parse_mode', 'HTML');
      if (markup) body.append('reply_markup', JSON.stringify(markup));
      try {
        const x = await fetch(tg(token, asDoc ? 'sendDocument' : 'sendPhoto'), { method: 'POST', body });
        r = { ok: x.ok, status: x.status, j: await x.json().catch(() => null) };
      } catch (e) { return { ok: false, status: 0, j: null }; }
      r.ok = r.ok && !!(r.j && r.j.ok);
      if (r.ok) {
        const m = r.j.result || {};
        fid = asDoc ? ((m.document && m.document.file_id) || '') : (m.photo && m.photo.length ? m.photo[m.photo.length - 1].file_id : '');
        return r;
      }
      if (asDoc || r.status !== 400 || !/PHOTO|IMAGE/i.test((r.j && r.j.description) || '')) return r;
      asDoc = true;
    }
    return r;
  };
  const deliver = async (id, reuse) => {
    const r = reuse ? await tgJson(token, asDoc ? 'sendDocument' : 'sendPhoto', { chat_id: id, [asDoc ? 'document' : 'photo']: fid, caption, parse_mode: 'HTML', reply_markup: markup }) : await upload(id);
    if (r.ok) { sent++; return; }
    note(r);
    await gone(db, chat, id, r);
  };
  const queue = to.slice();
  while (!fid && queue.length) await deliver(queue.shift(), false);
  await Promise.all(queue.map((id) => deliver(id, true)));
  if (!sent) return fail('send_failed', 502);
  seen.delete(a.commit); seen.set(a.commit, now);
  while (seen.size > 2000) seen.delete(seen.keys().next().value);
  return out({ ok: true, gh });
}
