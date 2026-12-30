// Ads Manager: API admin, pelacakan iklan, dan halaman dashboard. Lihat README.md.
import PAGE from './page.html';
import LANGS from './lang/index.js';

export const SLOTS = {
  top: { w: 728, h: 90, label: 'Header' },
  hp: { w: 320, h: 100, label: 'Mobile' },
  mid: { w: 970, h: 250, label: 'Tengah' },
  bot: { w: 468, h: 60, label: 'Bawah' },
};
const EVENTS = ['serve', 'view', 'click'];
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|curl|wget|python|axios|java\//i;
const WIB = 7 * 3600e3;
const NOSTORE = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const hex = (u) => Array.from(u, (b) => b.toString(16).padStart(2, '0')).join('');
const sha = async (s) => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))));
const rnd = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const same = async (a, b) => { const x = await sha(a), y = await sha(b); let d = 0; for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i); return d === 0; };
const dayOf = (t) => new Date(t + WIB).toISOString().slice(0, 10);

const UPSERT = 'INSERT INTO ads_stat (day, slot, page, dev, ctry, serve, view, click) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(day, slot, page, dev, ctry) DO UPDATE SET serve = serve + excluded.serve, view = view + excluded.view, click = click + excluded.click';

export function createAdsManager({ db, json, SEC, adminSend, hitLimited }) {
  const reply = (o, s, h) => json(o, s || 200, { ...NOSTORE, ...h });
  const hits = new Map();
  let ready = null;
  const init = (d) => ready || (ready = d.batch([
    d.prepare('CREATE TABLE IF NOT EXISTS adm_kv (k TEXT PRIMARY KEY, v TEXT, n INTEGER, exp INTEGER)'),
    d.prepare('CREATE TABLE IF NOT EXISTS promo (slot TEXT PRIMARY KEY, img TEXT, link TEXT, alt TEXT)'),
    d.prepare('CREATE TABLE IF NOT EXISTS visit_day (day TEXT PRIMARY KEY, vis INTEGER NOT NULL DEFAULT 0, uv INTEGER NOT NULL DEFAULT 0, nw INTEGER NOT NULL DEFAULT 0)'),
    d.prepare('CREATE TABLE IF NOT EXISTS ads_stat (day TEXT NOT NULL, slot TEXT NOT NULL, page TEXT NOT NULL, dev TEXT NOT NULL, ctry TEXT NOT NULL, serve INTEGER NOT NULL DEFAULT 0, view INTEGER NOT NULL DEFAULT 0, click INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, slot, page, dev, ctry))'),
    d.prepare('CREATE TABLE IF NOT EXISTS adsense (k TEXT PRIMARY KEY, v TEXT)'),
  ]).catch((e) => { ready = null; throw e; }));

  async function promo(env, ctx, url) {
    const key = new Request(url.origin + '/api/promo');
    const hit = await caches.default.match(key);
    if (hit) return hit;
    let rows = [];
    try { rows = (await db(env).prepare('SELECT slot, img, link, alt FROM promo').all()).results || []; } catch (e) {}
    const res = json({ rows }, 200, { 'Cache-Control': 'public, max-age=300' });
    ctx.waitUntil(caches.default.put(key, res.clone()));
    return res;
  }

  // AdSense: hanya ID penerbit dan atribut unit iklan yang disimpan. Tag script dibuat ulang oleh server, HTML mentah tidak pernah disisipkan.
  let adc = { t: 0, v: {} };
  async function adsense(env) {
    if (Date.now() - adc.t > 60000) {
      let v = {};
      try {
        const r = await db(env).prepare('SELECT v FROM adsense WHERE k = ?').bind('cfg').first();
        const c = r && r.v ? JSON.parse(r.v) : {};
        if (/^ca-pub-\d{16}$/.test(c.client)) v = c;
      } catch (e) {}
      adc = { t: Date.now(), v };
    }
    return adc.v;
  }

  function parseAdsense(head, unit) {
    const ids = [...new Set((head + ' ' + unit).match(/ca-pub-\d{16}/g) || [])];
    if (!head.trim() && !unit.trim()) return { v: {} };
    if (!head.trim()) return { error: 'Isi kode verifikasi dulu' };
    if (!/ca-pub-\d{16}/.test(head)) return { error: 'ID penerbit ca-pub tidak ditemukan' };
    if (ids.length > 1) return { error: 'ID penerbit di dua kolom berbeda' };
    const units = [];
    for (const tag of (unit.match(/<ins\b[^>]*>/gi) || []).slice(0, 8)) {
      const at = (n) => (new RegExp('data-' + n + '\\s*=\\s*["\']([A-Za-z0-9+_ -]{1,60})["\']').exec(tag) || [])[1] || '';
      const slot = at('ad-slot');
      if (/^\d{6,20}$/.test(slot)) units.push({ slot, format: at('ad-format'), layout: at('ad-layout'), key: at('ad-layout-key'), full: at('full-width-responsive') });
    }
    if (unit.trim() && !units.length) return { error: 'Kode unit iklan harus berisi tag ins dengan data-ad-slot' };
    return { v: { client: ids[0], units } };
  }

  function showAdsense(c) {
    if (!c.client) return { head: '', unit: '' };
    const attr = (n, v) => (v ? '\n     data-' + n + '="' + v + '"' : '');
    return {
      head: '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + c.client + '"\n     crossorigin="anonymous"></script>',
      unit: (c.units || []).map((u) => '<ins class="adsbygoogle"\n     style="display:block"' + attr('ad-client', c.client) + attr('ad-slot', u.slot) + attr('ad-format', u.format) + attr('ad-layout', u.layout) + attr('ad-layout-key', u.key) + attr('full-width-responsive', u.full) + '></ins>').join('\n'),
    };
  }

  // (ipadmin4) IP admin cadangan di DB (admin_state kunci ipdb), cache 60 detik per isolate.
  let ipdb = { t: 0, l: [] };
  async function dbAdminIp(env, cip) {
    if (Date.now() - ipdb.t > 60000) {
      try {
        const r = await db(env).prepare('SELECT v FROM admin_state WHERE k = ?').bind('ipdb').first();
        const l = r && r.v ? JSON.parse(r.v) : [];
        ipdb = { t: Date.now(), l: Array.isArray(l) ? l.map((x) => String(x && x.ip || '').trim()).filter(Boolean) : [] };
      } catch (e) { ipdb = { t: Date.now(), l: [] }; }
    }
    return ipdb.l.indexOf(cip) >= 0;
  }

  // Dipanggil dari situs publik lewat sendBeacon. Selalu 204 agar tidak membocorkan apa pun.
  async function track(request, env, ctx, url) {
    const ok = new Response(null, { status: 204, headers: NOSTORE });
    try {
      if (request.headers.get('Origin') !== url.origin) return ok;
      const ua = request.headers.get('User-Agent') || '';
      if (!ua || BOT.test(ua)) return ok;
      const cip = request.headers.get('CF-Connecting-IP') || '';
      // IP admin (secret IP_ADMIN, IP_ADMIN_2, dst) tidak dihitung. IP pengunjung lain hanya dibandingkan di memori, tidak disimpan.
      if (cip && Object.keys(env).some((k) => /^IP_ADMIN(_\d+)?$/.test(k) && String(env[k]).trim() === cip)) return ok;
      if (cip && (await dbAdminIp(env, cip))) return ok;
      if (hitLimited(hits, cip || 'x', 60000, 40)) return ok;
      const raw = await request.text();
      if (raw.length > 1000) return ok;
      const b = JSON.parse(raw), agg = {};
      for (const x of (Array.isArray(b.e) ? b.e.slice(0, 12) : [])) {
        const [s, t] = String(x).split('.');
        if (!has(SLOTS, s) || !EVENTS.includes(t)) continue;
        (agg[s] = agg[s] || { serve: 0, view: 0, click: 0 })[t] = 1;
      }
      const page = /^\/[a-z0-9\/_-]{0,40}$/.test(b.p) ? b.p : '/';
      const dev = /ipad|tablet/i.test(ua) ? 't' : /mobi|android|iphone/i.test(ua) ? 'm' : 'd';
      const cc = String((request.cf && request.cf.country) || '');
      const ctry = /^[A-Z]{2}$/.test(cc) ? cc : 'XX';
      const d = db(env), day = dayOf(Date.now());
      const st = Object.keys(agg).map((s) => d.prepare(UPSERT).bind(day, s, page, dev, ctry, agg[s].serve, agg[s].view, agg[s].click));
      if (!st.length) return ok;
      if (Math.random() < 0.002) st.push(d.prepare('DELETE FROM ads_stat WHERE day < ?').bind(dayOf(Date.now() - 400 * 864e5)));
      ctx.waitUntil(init(d).then(() => d.batch(st)).catch(() => {}));
    } catch (e) {}
    return ok;
  }

  // Penghitung kunjungan. Browser yang menentukan kunjungan pertama hari ini (u) dan pertama kali (n), server hanya menambah angka. IP dan turunannya tidak disimpan.
  async function visit(request, env, ctx, url) {
    const ok = new Response(null, { status: 204, headers: NOSTORE });
    try {
      if (request.headers.get('Origin') !== url.origin) return ok;
      const ua = request.headers.get('User-Agent') || '';
      if (!ua || BOT.test(ua)) return ok;
      const cip = request.headers.get('CF-Connecting-IP') || '';
      if (cip && Object.keys(env).some((k) => /^IP_ADMIN(_\d+)?$/.test(k) && String(env[k]).trim() === cip)) return ok;
      if (cip && (await dbAdminIp(env, cip))) return ok;
      if (hitLimited(hits, 'v' + (cip || 'x'), 60000, 20)) return ok;
      const raw = await request.text();
      if (raw.length > 8) return ok;
      const u = raw.charAt(0) === '1' ? 1 : 0, n = u && raw.charAt(1) === '1' ? 1 : 0;
      const d = db(env), day = dayOf(Date.now());
      ctx.waitUntil((async () => {
        await init(d);
        await d.prepare('INSERT INTO visit_day (day, vis, uv, nw) VALUES (?, 1, ?, ?) ON CONFLICT(day) DO UPDATE SET vis = vis + 1, uv = uv + excluded.uv, nw = nw + excluded.nw').bind(day, u, n).run();
        if (Math.random() < 0.002) await d.prepare('DELETE FROM visit_day WHERE day < ?').bind(dayOf(Date.now() - 90 * 864e5)).run();
      })().catch(() => {}));
    } catch (e) {}
    return ok;
  }

  async function stats(d, b) {
    const n = [7, 14, 30, 90].includes(Number(b.range)) ? Number(b.range) : 7;
    const slot = has(SLOTS, b.slot) ? b.slot : 'all';
    const t = Date.now(), to = dayOf(t), from = dayOf(t - (n - 1) * 864e5), pto = dayOf(t - n * 864e5), pfrom = dayOf(t - (2 * n - 1) * 864e5);
    const SUM = 'SUM(serve) s, SUM(view) v, SUM(click) c';
    const W = " WHERE day BETWEEN ?1 AND ?2 AND (?3 = 'all' OR slot = ?3)";
    const q = (sel, tail, a, z) => d.prepare('SELECT ' + sel + ' FROM ads_stat' + W + (tail || '')).bind(a, z, slot);
    const r = await d.batch([
      q(SUM, '', from, to), q(SUM, '', pfrom, pto),
      q('day, ' + SUM, ' GROUP BY day ORDER BY day', from, to),
      q('slot k, ' + SUM, ' GROUP BY slot', from, to),
      q('dev k, ' + SUM, ' GROUP BY dev ORDER BY v DESC', from, to),
      q('ctry k, ' + SUM, ' GROUP BY ctry ORDER BY v DESC LIMIT 8', from, to),
      q('page k, ' + SUM, ' GROUP BY page ORDER BY v DESC LIMIT 8', from, to),
    ]);
    const g = (i) => r[i].results || [];
    return { from, to, cur: g(0)[0] || {}, prev: g(1)[0] || {}, days: g(2), slots: g(3), dev: g(4), ctry: g(5), pages: g(6) };
  }

  async function admin(request, env, ctx, url) {
    const act = url.pathname.slice('/api/adm/'.length), d = db(env), now = Math.floor(Date.now() / 1000);
    if (!env.ADSADMIN || !env.ADSSANDI || !env.ADMINGRAM || !env.TELEGRAM_BOT_TOKEN) return reply({ error: 'Secret belum lengkap' }, 500);
    if (request.method !== 'POST' || request.headers.get('Origin') !== url.origin || !/^application\/json\b/i.test(request.headers.get('Content-Type') || '')) return reply({ error: 'Ditolak' }, 403);
    let b;
    try { const raw = await request.text(); if (raw.length > 300000) return reply({ error: 'Terlalu besar' }, 413); b = JSON.parse(raw) || {}; } catch (e) { return reply({ error: 'Data salah' }, 400); }
    await init(d);
    const put = (k, v, ttl) => d.prepare('INSERT OR REPLACE INTO adm_kv (k, v, n, exp) VALUES (?, ?, 0, ?)').bind(k, v, now + ttl).run();

    if (act === 'login') {
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const t = await d.prepare("INSERT INTO adm_kv (k, v, n, exp) VALUES (?1, '', 1, ?2) ON CONFLICT(k) DO UPDATE SET n = CASE WHEN exp < ?3 THEN 1 ELSE n + 1 END, exp = CASE WHEN exp < ?3 THEN ?2 ELSE exp END RETURNING n").bind('f:' + ip, now + 900, now).first();
      if (t.n > 5) return reply({ error: 'Terlalu banyak percobaan, tunggu 15 menit' }, 429);
      const okU = await same(String(b.u || ''), String(env.ADSADMIN)), okP = await same(String(b.p || ''), String(env.ADSSANDI));
      if (!okU || !okP) return reply({ error: 'Username atau password salah' }, 401);
      const id = rnd(), code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
      await d.prepare('DELETE FROM adm_kv WHERE exp < ?').bind(now).run();
      await put('c:' + id, await sha(id + code), 300);
      if (!(await adminSend(env, 'Kode login adsmanager: ' + code + '\nBerlaku 5 menit. IP: ' + ip))) return reply({ error: 'Gagal kirim Telegram' }, 502);
      return reply({ id });
    }
    if (act === 'verify') {
      const k = 'c:' + String(b.id || '');
      const r = await d.prepare('UPDATE adm_kv SET n = n + 1 WHERE k = ? AND exp > ? RETURNING v, n').bind(k, now).first();
      if (!r || r.n > 5) return reply({ error: 'Kode kedaluwarsa, login ulang' }, 401);
      if (r.v !== (await sha(String(b.id) + String(b.code || '')))) return reply({ error: 'Kode salah' }, 401);
      const del = await d.prepare('DELETE FROM adm_kv WHERE k = ? RETURNING k').bind(k).first();
      if (!del) return reply({ error: 'Kode sudah dipakai' }, 401);
      const tok = rnd();
      await put('s:' + (await sha(tok)), '', 7200);
      return reply({ ok: true }, 200, { 'Set-Cookie': '__Host-adm=' + tok + '; Path=/; Max-Age=7200; HttpOnly; Secure; SameSite=Strict' });
    }

    const m = /(?:^|;\s*)__Host-adm=([a-f0-9]{64})/.exec(request.headers.get('Cookie') || '');
    const sk = m ? 's:' + (await sha(m[1])) : '';
    if (!sk || !(await d.prepare('SELECT k FROM adm_kv WHERE k = ? AND exp > ?').bind(sk, now).first())) return reply({ error: 'Sesi habis' }, 401);
    if (act === 'logout') { await d.prepare('DELETE FROM adm_kv WHERE k = ?').bind(sk).run(); return reply({ ok: true }, 200, { 'Set-Cookie': '__Host-adm=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict' }); }
    if (act === 'list') return reply({ rows: (await d.prepare('SELECT slot, img, link, alt FROM promo').all()).results || [], slots: SLOTS });
    if (act === 'stats') return reply(await stats(d, b));
    if (act === 'adsense') { adc.t = 0; return reply(showAdsense(await adsense(env))); }
    if (act === 'adsense-save') {
      const r = parseAdsense(String(b.head || '').slice(0, 4000), String(b.unit || '').slice(0, 20000));
      if (r.error) return reply({ error: r.error }, 400);
      await d.prepare('INSERT OR REPLACE INTO adsense (k, v) VALUES (?, ?)').bind('cfg', JSON.stringify(r.v)).run();
      adc = { t: Date.now(), v: r.v };
      return reply(showAdsense(r.v));
    }
    if (act === 'save' || act === 'delete') {
      if (!has(SLOTS, b.slot)) return reply({ error: 'Slot salah' }, 400);
      if (act === 'delete') await d.prepare('DELETE FROM promo WHERE slot = ?').bind(b.slot).run();
      else {
        const img = String(b.img || ''), link = String(b.link || '').slice(0, 500);
        if (!/^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(img) || img.length > 280000) return reply({ error: 'Gambar PNG/JPG/GIF/WEBP maks 200 KB' }, 400);
        if (!/^https:\/\/[^\s"'<>]+$/.test(link)) return reply({ error: 'Link harus https://' }, 400);
        await d.prepare('INSERT OR REPLACE INTO promo (slot, img, link, alt) VALUES (?, ?, ?, ?)').bind(b.slot, img, link, String(b.alt || '').slice(0, 100)).run();
      }
      await caches.default.delete(new Request(url.origin + '/api/promo'));
      return reply({ ok: true });
    }
    return reply({ error: 'Tidak ada' }, 404);
  }

  function page() {
    const n = btoa(String.fromCharCode.apply(null, crypto.getRandomValues(new Uint8Array(16))));
    return new Response(PAGE.split('__LANGS__').join(JSON.stringify(LANGS).replace(/</g, '\\u003c')).split('nonce="N"').join('nonce="' + n + '"'), {
      headers: { ...SEC, ...NOSTORE, 'Content-Type': 'text/html; charset=utf-8', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer',
        'Content-Security-Policy': "default-src 'none'; script-src 'nonce-" + n + "'; style-src 'nonce-" + n + "'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" },
    });
  }

  return { promo, track, visit, admin, page, adsense };
}
