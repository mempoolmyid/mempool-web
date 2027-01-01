import PAGE_SRC from './page.html';
import LANGS from '../lang/index.js';
import KB_EN from '../lang/Knowledge_Base_EN.js';
import KB_ID from '../lang/Knowledge_Base_ID.js';
import { createAdsManager } from './adsmanager/api.js';
import { createChat, defang, esc } from './chat.js';
import { RAFFLE, rafflePost, raffleBot, raffleHarvest } from './raffle/index.js';
import { raffleAccount, raffleAccountPage } from './raffle/account.js';
import { TESTNET5 } from './testnet5/index.js';

const PAGE = PAGE_SRC.replace('/*__RAFFLE_CSS__*/', () => RAFFLE.css).replace('/*__RAFFLE_JS__*/', () => RAFFLE.js).replace('/*__T5_CSS__*/', () => TESTNET5.css).replace('/*__T5_JS__*/', () => TESTNET5.js);

const db = (env) => env.connecttodb || env.stagingconnect;

const BASES = ['https://mempool.space', 'https://mempool.emzy.de', 'https://mempool.bitmixlist.org'];
const UA = 'mempool.my.id/1.0';
const STALE_SEC = 120;
const HISTORY_KEEP_SEC = 2 * 86400;
const RATES_TTL = 600;

const ASSET_TABLE = 'siteasset';
const MINER_TABLE = 'pool_logos';
const ASSET_AGE = 604800;
const SITE_DEFAULT = 'mempool.my.id';
const siteName = (env) => {
  const v = String((env && env.SITE_NAME) || '').trim();
  return !v || /blo(c|k)k?lab/i.test(v) ? SITE_DEFAULT : v;
};

const SEC = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' };
const API_SEC = { ...SEC, 'Cross-Origin-Resource-Policy': 'same-origin' };
const JSON_HEADERS = { ...API_SEC, 'Content-Type': 'application/json; charset=utf-8' };

const json = (data, status, extra) =>
  new Response(JSON.stringify(data), { status: status || 200, headers: { ...JSON_HEADERS, ...(extra || {}) } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
    if (res.ok) return await res.json();
  } catch (e) {}
  return null;
}

const MIRROR_STAGGER_MS = 900;

function raceBases(path, check, rank, ms, dbg, ln) {
  return new Promise((resolve) => {
    let left = BASES.length, done = false, best = null, grace = null;
    const ctrls = [];
    const offer = (o, i) => {
      if (!rank) { finish(o); return; }
      let rk = 0;
      try { rk = Number(rank(o.body)) || 0; } catch (e) {}
      if (!best || rk > best.rk) best = { o, rk };
      if (i === 0) { finish(best.o); return; }
      if (!grace) grace = setTimeout(() => finish(best.o), 1500);
    };
    const finish = (v) => {
      if (done) return;
      done = true;
      clearTimeout(grace);
      ctrls.forEach((c) => { try { c.abort(); } catch (e) {} });
      resolve(v);
    };
    BASES.forEach(async (b, i) => {
      let out = null, timer, t0 = 0, st = null, bd = '';
      const ctrl = new AbortController();
      ctrls.push(ctrl);
      try {
        if (i > 0) await sleep(i * MIRROR_STAGGER_MS);
        if (done) return;
        t0 = Date.now(); timer = setTimeout(() => ctrl.abort(), ms || 5000);
        const res = await fetch(b + path, { headers: { 'User-Agent': UA, Accept: 'application/json, text/plain' }, signal: ctrl.signal });
        st = res.status; if (!res.ok && (ln || (i === 0 && res.status !== 404 && res.status !== 400))) { try { bd = (await res.clone().text()).slice(0, 100); } catch (e) {} } if ((res.status === 404 || res.status === 400) && i === 0 && !ln) { finish({ status: res.status }); return; }
        if (res.ok) {
          const body = await res.text();
          if (body.length <= 4000000 && (!check || check(body))) out = { status: 200, body, source: b.replace('https://', '') }; else bd = 'data tidak valid: ' + body.slice(0, 80);
        }
      } catch (e) {
      } finally {
        clearTimeout(timer); if (dbg) dbg.push({ b: b.replace('https://', ''), s: st !== null ? st : (ctrl.signal.aborted ? 'timeout' : 'error'), ms: t0 ? Date.now() - t0 : 0, body: bd });
      }
      if (done) return;
      if (out) offer(out, i);
      if (--left === 0) finish(best ? best.o : null);
    });
  });
}

const isJson = (b) => { try { JSON.parse(b); return true; } catch (e) { return false; } };

async function upJson(path, check) {
  const r = await raceBases(path, (b) => {
    if (!isJson(b)) return false;
    return !check || check(JSON.parse(b));
  });
  return r && r.status === 200 ? { data: JSON.parse(r.body), source: r.source } : null;
}

const ADDR = '(?:bc1[ac-hj-np-z02-9]{8,87}|[13][a-km-zA-HJ-NP-Z1-9]{25,39})';
const HEX64 = '[a-fA-F0-9]{64}';
const blocksTip = (b) => { const a = JSON.parse(b); return Array.isArray(a) && a[0] ? a[0].height : 0; };
// Validasi bentuk data Lightning: balasan JSON error/kosong dari satu sumber tidak boleh menang atau tersimpan di cache.
const lnOk = (f) => (b) => { try { return !!f(JSON.parse(b)); } catch (e) { return false; } };
const LN_SHAPE = {
  '/v1/lightning/statistics/3m': lnOk((o) => Array.isArray(o) && o.length > 1 && o[0] && o[0].added),
  '/v1/lightning/statistics/latest': lnOk((o) => o && typeof o === 'object' && o.latest && typeof o.latest === 'object'),
  '/v1/lightning/nodes/isp-ranking': lnOk((o) => { const a = Array.isArray(o) ? o : o && o.ispRanking; return Array.isArray(a) && a.length > 0; }),
  '/v1/lightning/nodes/countries': lnOk((o) => Array.isArray(o) && o.length > 0),
};
const lnFail = new Map();
const LN_NEG_MS = 45000;
const ROUTES = [
  { re: /^\/mempool$/, ttl: 15 },
  { re: /^\/v1\/historical-price\/\d{9,10}$/, ttl: 604800, lookup: true,
    to: (p) => '/v1/historical-price?currency=USD&timestamp=' + p.split('/').pop(),
    ok: (b) => { try { return JSON.parse(b).prices[0].USD > 0; } catch (e) { return false; } } },
  { re: /^\/mempool\/recent$/, ttl: 10 },
  { re: /^\/v1\/fees\/mempool-blocks$/, ttl: 15 },
  { re: /^\/v1\/replacements$/, ttl: 15 },
  { re: /^\/v1\/statistics\/2h$/, ttl: 20 },
  { re: /^\/v1\/blocks$/, ttl: 10, rank: blocksTip, maxStale: 45 },
  { re: /^\/v1\/blocks\/\d{1,7}$/, ttl: 600 },
  { re: new RegExp('^/v1/block/' + HEX64 + '$'), ttl: 3600 },
  { re: new RegExp('^/block/' + HEX64 + '/txs(?:/\\d{1,5})?$'), ttl: 3600 },
  { re: /^\/v1\/difficulty-adjustment$/, ttl: 60 },
  { re: /^\/v1\/mining\/reward-stats\/144$/, ttl: 120 },
  { re: /^\/v1\/mining\/pools\/1w$/, ttl: 300 },
  { re: /^\/v1\/mining\/pools\/24h$/, ttl: 300 },
  { re: /^\/v1\/mining\/hashrate\/pools\/1w$/, ttl: 900 },
  { re: /^\/v1\/mining\/hashrate\/3m$/, ttl: 900 },
  { re: /^\/v1\/mining\/blocks\/fees\/1m$/, ttl: 600 },
  { re: /^\/v1\/mining\/blocks\/fees\/3y$/, ttl: 21600, slim: 'fees' },
  { re: /^\/v1\/mining\/blocks\/fee-rates\/1y$/, ttl: 21600, slim: 'rates' },
  { re: /^\/v1\/mining\/blocks\/rewards\/1m$/, ttl: 600 },
  { re: /^\/v1\/mining\/blocks\/fee-rates\/1m$/, ttl: 900 },
  { re: /^\/v1\/mining\/blocks\/sizes-weights\/1m$/, ttl: 900 },
  { re: /^\/v1\/mining\/blocks\/predictions\/1m$/, ttl: 900 },
  { re: /^\/v1\/lightning\/statistics\/3m$/, ttl: 900, ms: 15000, maxStale: 86400, ln: LN_SHAPE['/v1/lightning/statistics/3m'] },
  { re: /^\/v1\/lightning\/statistics\/latest$/, ttl: 600, ms: 15000, maxStale: 86400, ln: LN_SHAPE['/v1/lightning/statistics/latest'] },
  { re: /^\/v1\/lightning\/nodes\/isp-ranking$/, ttl: 1800, ms: 15000, maxStale: 86400, ln: LN_SHAPE['/v1/lightning/nodes/isp-ranking'] },
  { re: /^\/v1\/lightning\/nodes\/countries$/, ttl: 1800, ms: 15000, maxStale: 86400, ln: LN_SHAPE['/v1/lightning/nodes/countries'] },
  { re: new RegExp('^/address/' + ADDR + '$'), lookup: true },
  { re: new RegExp('^/address/' + ADDR + '/txs$'), lookup: true, ttl: 45 },
  { re: new RegExp('^/tx/' + HEX64 + '$'), lookup: true },
  { re: new RegExp('^/tx/' + HEX64 + '/outspends$'), ttl: 60, lookup: true },
  { re: new RegExp('^/block/' + HEX64 + '$'), lookup: true },
  { re: /^\/block-height\/\d{1,7}$/, lookup: true, text: true },
  { re: new RegExp('^/block/' + HEX64 + '/txid/\\d{1,5}$'), lookup: true, text: true, ttl: 3600 },
];

function hitLimited(map, key, windowMs, max) {
  const now = Date.now();
  const arr = (map.get(key) || []).filter((t) => now - t < windowMs);
  if (arr.length >= max) { map.set(key, arr); return true; }
  arr.push(now);
  map.delete(key);
  map.set(key, arr);
  while (map.size > 2000) map.delete(map.keys().next().value);
  return false;
}
const lookupHits = new Map(), apiHits = new Map(), assetHits = new Map(), contactHits = new Map();
const lookupLimited = (ip) => hitLimited(lookupHits, ip, 60000, 45);
const apiLimited = (ip) => hitLimited(apiHits, ip, 60000, 300);
const assetLimited = (ip) => hitLimited(assetHits, ip, 60000, 60);
const contactLimited = (ip) => hitLimited(contactHits, ip, 600000, 3);
const RL_HEADERS = { 'Cache-Control': 'no-store', 'Retry-After': '60' };

const inflight = new Set();
const staleWindow = (ttl) => ttl * 10 + 120;

function served(hit, maxAge, tag) {
  const h = new Headers(hit.headers);
  h.set('Cache-Control', 'public, max-age=' + maxAge);
  h.set('X-Cache', tag);
  return new Response(hit.body, { status: hit.status, headers: h });
}

async function swr(ctx, key, ttl, produce, maxKeep) {
  const cache = caches.default;
  const keep = maxKeep || staleWindow(ttl);
  const store = (res) => {
    const h = new Headers(res.headers);
    h.set('Cache-Control', 'public, max-age=' + keep);
    const src = h.get('X-Data-Source') || '';
    const back = maxKeep && src && src.indexOf('mempool.space') !== 0 ? Math.max(0, ttl - 3) * 1000 : 0;
    h.set('X-Cached-At', String(Date.now() - back));
    return cache.put(key, new Response(res.body, { status: 200, headers: h }));
  };
  const hit = await cache.match(key);
  if (hit) {
    const age = (Date.now() - (Number(hit.headers.get('X-Cached-At')) || 0)) / 1000;
    if (age <= ttl) return served(hit, Math.max(1, Math.ceil(ttl - age)), 'HIT');
    if (age <= keep) {
      if (!inflight.has(key.url)) {
        inflight.add(key.url);
        ctx.waitUntil((async () => {
          try { const r = await produce(); if (r && r.status === 200) await store(r); }
          catch (e) {}
          finally { inflight.delete(key.url); }
        })());
      }
      return served(hit, 5, 'STALE');
    }
  }
  const res = await produce();
  if (res.status === 200) ctx.waitUntil(store(res.clone()));
  return res;
}

const LN_PROBE = ['/v1/lightning/statistics/3m', '/v1/lightning/statistics/latest', '/v1/lightning/nodes/isp-ranking', '/v1/lightning/nodes/countries'];
const LN_COOLDOWN = 30 * 60 * 1000;

// Laporan Lightning ke admin Telegram: maksimal 1x per 30 menit (cooldown di D1). /lndebug = tes manual sekarang.
async function lnReport(env, info, force) {
  try {
    if (!env.TELEGRAM_BOT_TOKEN || !env.ADMINGRAM) return false;
    await db(env).prepare('CREATE TABLE IF NOT EXISTS admin_state (k TEXT PRIMARY KEY, v TEXT)').run();
    const now = Date.now();
    const claim = await db(env).prepare("INSERT INTO admin_state (k, v) VALUES ('lndebug_t', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v WHERE CAST(admin_state.v AS INTEGER) < ?")
      .bind(String(now), force ? now + 1 : now - LN_COOLDOWN).run();
    if (!claim || !claim.meta || !claim.meta.changes) return false;
    let sent = false;
    try {
      const probe = async (b, p) => {
        const t = Date.now(), tag = b.replace('https://', '').replace('mempool.', '') + ' ' + p.replace('/v1/lightning/', '');
        try {
          const r = await fetch(b + '/api' + p, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(12000) });
          const body = await r.text();
          const cut = body.slice(0, 60).replace(/\s+/g, ' ');
          const good = r.ok && (!LN_SHAPE[p] || LN_SHAPE[p](body));
          return tag + ': ' + r.status + (good ? ' OK' : r.ok ? ' DATA TIDAK VALID | ' + cut : ' | ' + cut) + ', ' + (Date.now() - t) + ' ms, ' + Math.round(body.length / 1024) + ' KB';
        } catch (e) {
          return tag + ': ' + (e && e.name === 'TimeoutError' ? 'timeout' : 'error') + ', ' + (Date.now() - t) + ' ms';
        }
      };
      const probes = await Promise.all([].concat(...BASES.map((b) => LN_PROBE.map((p) => probe(b, p)))));
      const lines = [
        '\u{1F527} Laporan Lightning' + (force ? ' (tes manual)' : ''),
        'Waktu: ' + new Date(now + WIB).toISOString().slice(0, 16).replace('T', ' ') + ' WIB',
        'Situs: ' + (info.host || '-') + ' | Colo: ' + (info.colo || '-') + ' | Negara: ' + (info.country || '-'),
        'Gagal: ' + (info.path || '-'),
      ].concat(
        (info.tried || []).length ? ['Hasil Worker saat gagal:'] : [],
        (info.tried || []).map((t) => '- ' + t.b + ': ' + t.s + (t.ms ? ' (' + t.ms + ' ms)' : '') + (t.body ? ' | ' + String(t.body).replace(/\s+/g, ' ') : '')),
        ['', 'Tes langsung dari Worker ke semua sumber:'],
        probes.map((r) => '- ' + r),
        ['', 'Laporan berikutnya paling cepat 30 menit lagi. Kirim /lndebug untuk tes sekarang.']
      );
      sent = await adminSend(env, lines.join('\n').slice(0, 3900));
    } catch (e) {}
    if (!sent) await db(env).prepare("DELETE FROM admin_state WHERE k = 'lndebug_t'").run();
    return sent;
  } catch (e) { return false; }
}

function lnDebug(env, request, path, tried) {
  const cf = request.cf || {};
  return lnReport(env, { host: new URL(request.url).host, colo: cf.colo, country: cf.country, path, tried }, false);
}

function lnDebugArm(env) {
  return lnReport(env, { host: siteName(env), path: 'tes manual (/lndebug)', tried: [] }, true);
}

// Laporan dari browser: dikirim halaman setelah data Lightning gagal 3x berturut-turut.
async function handleLnFail(request, env, ctx) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (apiLimited(ip)) return json({ error: 'rate_limited' }, 429, RL_HEADERS);
  let txt = '';
  try { txt = (await request.text()).slice(0, 200); } catch (e) {}
  const parts = txt.split('|');
  const path = LN_PROBE.indexOf(parts[0]) >= 0 ? parts[0] : '/v1/lightning/?';
  ctx.waitUntil(lnDebug(env, request, path, [{ b: 'browser pengunjung', s: 'gagal 3x', ms: 0, body: parts.slice(2).join('|').slice(0, 80) }]));
  return json({ ok: true }, 200, { 'Cache-Control': 'no-store' });
}

// Rampingkan data panjang (3 tahun / 1 tahun) jadi field yang dipakai heatmap dan chart bulanan saja.
function slimBody(kind, body) {
  try {
    const a = JSON.parse(body);
    if (!Array.isArray(a)) return body;
    const out = kind === 'fees'
      ? a.map((x) => ({ t: x.timestamp, h: x.avgHeight, f: x.avgFees }))
      : a.map((x) => ({ t: x.timestamp, m: x.avgFee_50 }));
    return JSON.stringify(out);
  } catch (e) { return body; }
}

const FXH_CUR = (rates) => RATE_CUR.reduce((o, c) => { if (rates[c] > 0) o[c] = rates[c]; return o; }, {});
function handleFxHistory(ctx, url) {
  const d = url.searchParams.get('d') || '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d < '2024-03-02') return json({ error: 'not_found' }, 404);
  return swr(ctx, new Request(url.origin + '/api/fxh?d=' + d), 604800, async () => {
    const j = (await getJson('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@' + d + '/v1/currencies/usd.min.json'))
      || (await getJson('https://' + d + '.currency-api.pages.dev/v1/currencies/usd.min.json'));
    if (!j || !j.usd) return json({ error: 'upstream_unavailable' }, 502, { 'Cache-Control': 'no-store' });
    return json({ rates: FXH_CUR(j.usd) }, 200, { 'Cache-Control': 'public, max-age=604800' });
  });
}

async function handleProxy(request, ctx, url, env) {
  const path = url.pathname.slice('/api/m'.length);
  const rule = ROUTES.find((r) => r.re.test(path));
  if (!rule) return json({ error: 'not_found' }, 404);

  if (rule.lookup) {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (lookupLimited(ip)) return json({ error: 'rate_limited' }, 429, RL_HEADERS);
  }

  const produce = async () => {
    if (rule.ln) { const f = lnFail.get(path); if (f && Date.now() - f.t < LN_NEG_MS) return json({ error: 'upstream_unavailable', neg: 1 }, 502, { 'Cache-Control': 'no-store' }); }
    const dbg = []; const r = await raceBases('/api' + (rule.to ? rule.to(path) : path), rule.text ? null : (rule.ln || rule.ok || isJson), rule.rank, rule.ms, dbg, !!rule.ln);
    if (rule.ln && r && r.status === 200) lnFail.delete(path);
    if (r && (r.status === 404 || r.status === 400)) return json({ error: 'not_found' }, 404, { 'Cache-Control': 'no-store' });
    if (!r || r.status !== 200) { if (rule.ln) lnFail.set(path, { t: Date.now(), tried: dbg }); if (env && path.indexOf('/v1/lightning/') === 0) ctx.waitUntil(lnDebug(env, request, path, dbg)); return json({ error: 'upstream_unavailable' }, 502, { 'Cache-Control': 'no-store' }); }
    return new Response(rule.slim ? slimBody(rule.slim, r.body) : r.body, {
      status: 200,
      headers: {
        ...API_SEC,
        'Content-Type': rule.text ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8',
        'Cache-Control': rule.ttl ? 'public, max-age=' + rule.ttl : 'no-store',
        'X-Data-Source': r.source,
      },
    });
  };

  if (!rule.ttl) return produce();
  return swr(ctx, new Request(url.origin + '/api/m' + path + (rule.ln ? '?lnv=2' : '')), rule.ttl, produce, rule.maxStale);
}

async function fetchFees() {
  const c = (x) => Math.max(0.1, Math.round(Number(x) * 100) / 100);
  const ok = (d) => d && d.fastestFee != null && d.hourFee != null;
  const m = (await upJson('/api/v1/fees/precise', ok)) || (await upJson('/api/v1/fees/recommended', ok));
  if (m) {
    const d = m.data;
    return { fastestFee: c(d.fastestFee), halfHourFee: c(d.halfHourFee), hourFee: c(d.hourFee), economyFee: c(d.economyFee), minimumFee: c(d.minimumFee) };
  }
  const e = await getJson('https://blockstream.info/api/fee-estimates');
  if (e) {
    const fee = (k) => c(e[String(k)] ?? e['1008'] ?? 1);
    return { fastestFee: fee(1), halfHourFee: fee(3), hourFee: fee(6), economyFee: fee(144), minimumFee: fee(1008) };
  }
  return null;
}

async function fetchPrice() {
  const m = await upJson('/api/v1/prices', (d) => d && typeof d.USD === 'number');
  if (m) return m.data.USD;
  const g = await getJson('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd');
  return g && g.bitcoin && typeof g.bitcoin.usd === 'number' ? g.bitcoin.usd : null;
}

const SELECT_FEES = 'SELECT fastest, half_hour, hour, economy, minimum, btc_usd, updated_at FROM fees WHERE id = 1';
const UPSERT_FEES =
  'INSERT INTO fees (id, fastest, half_hour, hour, economy, minimum, btc_usd, updated_at) VALUES (1, ?, ?, ?, ?, ?, ?, ?) ' +
  'ON CONFLICT(id) DO UPDATE SET fastest = excluded.fastest, half_hour = excluded.half_hour, hour = excluded.hour, ' +
  'economy = excluded.economy, minimum = excluded.minimum, btc_usd = COALESCE(excluded.btc_usd, fees.btc_usd), updated_at = excluded.updated_at';

async function refreshFees(env) {
  const [fees, price] = await Promise.all([fetchFees(), fetchPrice()]);
  if (!fees) return null;
  const now = Math.floor(Date.now() / 1000);
  try {
    await db(env).prepare(UPSERT_FEES).bind(fees.fastestFee, fees.halfHourFee, fees.hourFee, fees.economyFee, fees.minimumFee, price, now).run();
    await db(env).prepare(
      'INSERT INTO fee_history (fastest, half_hour, hour, economy, minimum, btc_usd, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).bind(fees.fastestFee, fees.halfHourFee, fees.hourFee, fees.economyFee, fees.minimumFee, price, now).run();
  } catch (e) { console.error('simpan fee gagal:', e && e.message); }
  return { fees, price, updatedAt: now };
}

function snapToPayload(r) {
  return {
    fees: { fastestFee: r.fastest, halfHourFee: r.half_hour, hourFee: r.hour, economyFee: r.economy, minimumFee: r.minimum },
    price: r.btc_usd == null ? null : r.btc_usd,
    updatedAt: r.updated_at,
  };
}

async function getFeeData(env) {
  let snap = null;
  try { snap = await db(env).prepare(SELECT_FEES).first(); } catch (e) { console.error('baca fee gagal:', e && e.message); }
  const now = Math.floor(Date.now() / 1000);
  if (snap && now - snap.updated_at <= STALE_SEC) return snapToPayload(snap);
  const fresh = await refreshFees(env);
  if (fresh) {
    if (fresh.price == null && snap) fresh.price = snap.btc_usd;
    return fresh;
  }
  return snap ? snapToPayload(snap) : null;
}

async function handleAll(request, env, ctx, url) {
  return swr(ctx, new Request(url.origin + '/api/all'), 15, async () => {
    const data = await getFeeData(env);
    if (!data) return json({ error: 'upstream_unavailable' }, 502, { 'Cache-Control': 'no-store' });
    return json(data, 200, { 'Cache-Control': 'public, max-age=15' });
  });
}

async function handleHistory(request, env, ctx, url) {
  return swr(ctx, new Request(url.origin + '/api/history'), 600, async () => {
    const since = Math.floor(Date.now() / 1000) - 86400;
    let rows = [];
    try {
      const r = await db(env).prepare(
        'SELECT (created_at / 600) * 600 AS t, AVG(fastest) AS high, AVG(half_hour) AS medium, AVG(hour) AS low, AVG(economy) AS none ' +
        'FROM fee_history WHERE created_at >= ? GROUP BY created_at / 600 ORDER BY t'
      ).bind(since).all();
      rows = (r.results || []).map((x) => ({
        t: x.t, high: Math.round(x.high * 100) / 100, medium: Math.round(x.medium * 100) / 100,
        low: Math.round(x.low * 100) / 100, none: Math.round(x.none * 100) / 100,
      }));
    } catch (e) { console.error('riwayat gagal:', e && e.message); }
    return json({ rows }, 200, { 'Cache-Control': 'public, max-age=600' });
  });
}

async function pruneHistory(env, now) {
  try { await db(env).prepare('DELETE FROM fee_history WHERE created_at < ?').bind(now - HISTORY_KEEP_SEC).run(); } catch (e) {}
}

// Heatmap jam x hari: rata-rata fee Medium per slot (hari UTC * 24 + jam UTC), maks 168 baris.
// Diisi sekali per jam oleh cron (24 write/hari). Rata-rata bergulir ~12 minggu supaya pola tidak basi.
async function aggHeat(env, tms) {
  try {
    const hrEnd = Math.floor(tms / 3600000) * 3600;
    const hrStart = hrEnd - 3600;
    const d = db(env);
    await d.prepare('CREATE TABLE IF NOT EXISTS fee_dowhour (slot INTEGER PRIMARY KEY, s REAL NOT NULL, n INTEGER NOT NULL)').run();
    const r = await d.prepare('SELECT AVG(half_hour) AS v, COUNT(*) AS c FROM fee_history WHERE created_at >= ? AND created_at < ?').bind(hrStart, hrEnd).first();
    if (!r || r.v == null || r.c < 10) return;
    const t = new Date(hrStart * 1000);
    const slot = t.getUTCDay() * 24 + t.getUTCHours();
    await d.prepare(
      'INSERT INTO fee_dowhour (slot, s, n) VALUES (?, ?, 1) ON CONFLICT(slot) DO UPDATE SET ' +
      's = CASE WHEN n >= 12 THEN s * 11.0 / 12 + excluded.s ELSE s + excluded.s END, n = MIN(n + 1, 12)'
    ).bind(slot, r.v).run();
  } catch (e) { console.error('agregat heatmap gagal:', e && e.message); }
}

async function handleHeat(request, env, ctx, url) {
  return swr(ctx, new Request(url.origin + '/api/heat'), 1800, async () => {
    let rows = [];
    try {
      const r = await db(env).prepare('SELECT slot, s, n FROM fee_dowhour ORDER BY slot').all();
      rows = (r.results || []).filter((x) => x.n > 0).map((x) => ({ k: x.slot, v: Math.round((x.s / x.n) * 100) / 100, n: x.n }));
    } catch (e) {}
    return json({ rows }, 200, { 'Cache-Control': 'public, max-age=1800' });
  });
}

const RATE_CUR = ['usd', 'idr', 'eur', 'gbp', 'jpy', 'aud', 'cad', 'chf', 'sgd', 'myr', 'thb', 'php', 'vnd', 'inr', 'cny', 'hkd', 'krw', 'twd', 'aed', 'sar', 'try', 'brl', 'mxn', 'rub', 'nzd', 'zar', 'sek', 'nok', 'pln'];

async function getFx() {
  const a = await getJson('https://open.er-api.com/v6/latest/USD');
  if (a && a.rates && typeof a.rates.IDR === 'number') return { fx: a.rates, src: 'open.er-api.com' };
  const b = await getJson('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json');
  if (b && b.usd && typeof b.usd.idr === 'number') {
    const o = {};
    for (const k in b.usd) o[k.toUpperCase()] = b.usd[k];
    return { fx: o, src: 'currency-api' };
  }
  return null;
}

async function buildRates() {
  const [cbx, cg, ix, mp, fxo] = await Promise.all([
    getJson('https://api.coinbase.com/v2/exchange-rates?currency=BTC'),
    getJson('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=' + RATE_CUR.join(',')),
    getJson('https://indodax.com/api/ticker/btcidr'),
    upJson('/api/v1/prices', (d) => d && typeof d.USD === 'number'),
    getFx(),
  ]);
  const rates = {}, by = {};
  const put = (c, v, s) => { const n = Number(v); if (rates[c] == null && isFinite(n) && n > 0) { rates[c] = n; by[c] = s; } };
  const cb = cbx && cbx.data && cbx.data.rates;
  if (cb) RATE_CUR.forEach((c) => put(c, cb[c.toUpperCase()], 'coinbase'));
  if (cg && cg.bitcoin) RATE_CUR.forEach((c) => put(c, cg.bitcoin[c], 'coingecko'));
  if (ix && ix.ticker) put('idr', ix.ticker.last, 'indodax');
  if (mp) RATE_CUR.forEach((c) => put(c, mp.data[c.toUpperCase()], 'mempool.space'));
  if (rates.usd != null && fxo) RATE_CUR.forEach((c) => { const x = fxo.fx[c.toUpperCase()]; if (typeof x === 'number') put(c, rates.usd * x, fxo.src); });
  if (!Object.keys(rates).length) return null;
  return { rates, by, source: Array.from(new Set(Object.values(by))).join(' + ') };
}

async function refreshRates(env) {
  const o = await buildRates();
  if (!o) return null;
  const now = Math.floor(Date.now() / 1000);
  const payload = { rates: o.rates, by: o.by, source: o.source, updatedAt: now };
  try {
    await db(env).prepare(
      'INSERT INTO rates_cache (id, payload, updated_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at'
    ).bind(JSON.stringify(payload), now).run();
  } catch (e) { console.error('simpan kurs gagal:', e && e.message); }
  return payload;
}

const jparse = (s, d) => { try { return s ? JSON.parse(s) : d; } catch (e) { return d; } };

async function handleRates(request, env, ctx, url) {
  return swr(ctx, new Request(url.origin + '/api/rates'), 60, async () => {
    let row = null;
    try { row = await db(env).prepare('SELECT payload, updated_at FROM rates_cache WHERE id = 1').first(); } catch (e) {}
    const now = Math.floor(Date.now() / 1000);
    let payload = row && now - row.updated_at <= RATES_TTL ? jparse(row.payload, null) : null;
    if (!payload) payload = await refreshRates(env);
    if (!payload && row) payload = jparse(row.payload, null);
    if (!payload) return json({ error: 'rates_unavailable' }, 502, { 'Cache-Control': 'no-store' });
    return json(payload, 200, { 'Cache-Control': 'public, max-age=60' });
  });
}

const memAsset = new Map();
const tblMemo = {};

async function tableName(env, kind, def) {
  if (tblMemo[kind]) return tblMemo[kind];
  let pick = def;
  try {
    const r = await db(env).prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all();
    const names = (r.results || []).map((x) => x.name);
    const re = kind === 'miner' ? /miner|logo/i : /asset/i;
    pick = names.find((n) => n === def) || names.find((n) => re.test(n)) || def;
  } catch (e) {}
  tblMemo[kind] = '"' + String(pick).replace(/"/g, '""') + '"';
  return tblMemo[kind];
}

function b64bytes(s) {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

const LOGO_RETRY = 86400;
const LOGO_MAX = 300000;
const logoMiss = new Map();
const logoJobs = new Map();
const knownPools = { t: 0, set: null };

async function poolKnown(slug) {
  if (!knownPools.set || Date.now() - knownPools.t > 3600000) {
    const r = await upJson('/api/v1/mining/pools/1w', (d) => d && Array.isArray(d.pools));
    if (r) { knownPools.set = new Set(r.data.pools.map((p) => String(p.slug))); knownPools.t = Date.now(); }
  }
  return !!knownPools.set && knownPools.set.has(slug);
}

const validSvg = (t) => t.length > 40 && t.length <= LOGO_MAX && /<svg[\s>]/i.test(t) && !/<script|<foreignObject|<iframe|<embed|<object|<link|<meta|<!ENTITY|<!doctype html|\son[a-z]+\s*=|javascript:|data:text\/html|@import|href\s*=\s*["']?\s*(?:https?:)?\/\//i.test(t);

async function pullLogo(u) {
  try {
    const res = await fetch(u, { headers: { 'User-Agent': UA, Accept: 'image/*' }, signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const buf = new Uint8Array(await res.arrayBuffer());
    if (!buf.length || buf.length > LOGO_MAX) return null;
    const head = String.fromCharCode.apply(null, buf.subarray(0, 8));
    let mime = '';
    if (head.indexOf('\x89PNG') === 0) mime = 'image/png';
    else if (head.indexOf('\xff\xd8\xff') === 0) mime = 'image/jpeg';
    else if (head.indexOf('GIF8') === 0) mime = 'image/gif';
    else if (head.indexOf('RIFF') === 0) mime = 'image/webp';
    else if (validSvg(new TextDecoder().decode(buf))) mime = 'image/svg+xml';
    return mime ? { buf, mime } : null;
  } catch (e) { return null; }
}

const bytesB64 = (u8) => {
  let s = '';
  for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
  return btoa(s);
};

async function fetchMinerLogo(env, slug) {
  if (logoJobs.has(slug)) return logoJobs.get(slug);
  const job = (async () => {
    const miss = logoMiss.get(slug);
    if (miss && Date.now() - miss < 3600000) return null;
    const tbl = await tableName(env, 'miner', MINER_TABLE);
    const now = Math.floor(Date.now() / 1000);
    let manual = '';
    try {
      const tr = await db(env).prepare('SELECT url, tried_at FROM ' + tbl + ' WHERE slug = ?').bind(slug).first();
      if (tr) {
        manual = /^https:\/\/[^\s"'<>]+$/.test(String(tr.url || '')) ? String(tr.url) : '';
        if (!manual && tr.tried_at && now - Number(tr.tried_at) < LOGO_RETRY) { logoMiss.set(slug, Date.now()); return null; }
      }
    } catch (e) { console.error('baca tabel logo gagal:', e && e.message); return null; }
    if (!manual && !(await poolKnown(slug))) return null;
    let got = manual ? await pullLogo(manual) : null;
    if (!got) {
      for (const b of BASES.slice(0, 2)) {
        got = await pullLogo(b + '/resources/mining-pools/' + slug + '.svg');
        if (got) break;
      }
    }
    try {
      const del = db(env).prepare('DELETE FROM ' + tbl + ' WHERE slug = ?').bind(slug);
      const ins = db(env).prepare('INSERT INTO ' + tbl + ' (slug, logo, mime, url, tried_at) VALUES (?, ?, ?, ?, ?)')
        .bind(slug, got ? bytesB64(got.buf) : '', got ? got.mime : '', manual || null, now);
      await db(env).batch([del, ins]);
    } catch (e) { console.error('simpan logo miner gagal:', e && e.message); }
    if (!got) { logoMiss.set(slug, Date.now()); return null; }
    return { t: Date.now(), body: got.buf, mime: got.mime };
  })();
  logoJobs.set(slug, job);
  try { return await job; } finally { logoJobs.delete(slug); }
}

async function loadAsset(env, kind, name) {
  const key = kind + ':' + name;
  const hit = memAsset.get(key);
  if (hit && Date.now() - hit.t < 3600000) return hit;
  let row = null;
  try {
    row = kind === 'miner'
      ? await db(env).prepare('SELECT logo AS d, mime FROM ' + (await tableName(env, 'miner', MINER_TABLE)) + " WHERE slug = ? AND logo IS NOT NULL AND logo != ''").bind(name).first()
      : await db(env).prepare('SELECT data AS d, mime FROM ' + (await tableName(env, 'site', ASSET_TABLE)) + ' WHERE "key" = ?').bind(name).first();
  } catch (e) { console.error('baca aset gagal:', e && e.message); return { error: true }; }
  if (!row || !row.d) {
    if (kind !== 'miner') return null;
    const got = await fetchMinerLogo(env, name);
    if (!got) return null;
    if (memAsset.size > 40) memAsset.clear();
    memAsset.set(key, got);
    return got;
  }
  let body;
  try { body = b64bytes(String(row.d).replace(/\s+/g, '')); } catch (e) { return { error: true }; }
  const mime = /^image\/[a-z0-9.+-]+$/i.test(row.mime || '') ? row.mime : 'application/octet-stream';
  const o = { t: Date.now(), body, mime };
  if (memAsset.size > 40) memAsset.clear();
  memAsset.set(key, o);
  return o;
}

async function handleAsset(request, env, ctx, url) {
  const m = /^\/asset\/(?:(logo|favicon|banner)|miner\/([a-z0-9-]{1,40}))$/.exec(url.pathname);
  if (!m) return json({ error: 'not_found' }, 404);
  const cache = caches.default;
  const ckey = new Request(url.origin + url.pathname);
  const hit = await cache.match(ckey);
  if (hit) return hit;
  if (m[2] && assetLimited(request.headers.get('CF-Connecting-IP') || 'unknown')) return json({ error: 'rate_limited' }, 429, RL_HEADERS);
  const a = await loadAsset(env, m[1] ? 'site' : 'miner', m[1] || m[2]);
  if (a && a.error) return new Response('db error', { status: 500, headers: { ...SEC, 'Cache-Control': 'no-store' } });
  if (!a) return new Response('not found', { status: 404, headers: { ...SEC, 'Cache-Control': 'public, max-age=300' } });
  const res = new Response(a.body, {
    status: 200,
    headers: {
      ...SEC,
      'Content-Type': a.mime,
      'Cache-Control': 'public, max-age=' + ASSET_AGE,
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'",
    },
  });
  ctx.waitUntil(cache.put(ckey, res.clone()));
  return res;
}

async function handleMiners(request, env, ctx, url) {
  return swr(ctx, new Request(url.origin + '/api/miners'), 1800, async () => {
    let slugs = [];
    try {
      const r = await db(env).prepare('SELECT slug FROM ' + (await tableName(env, 'miner', MINER_TABLE)) + " WHERE logo IS NOT NULL AND logo != ''").all();
      slugs = (r.results || []).map((x) => x.slug);
    } catch (e) { console.error('daftar miner gagal:', e && e.message); }
    return json({ slugs }, 200, { 'Cache-Control': 'public, max-age=1800' });
  });
}

async function verifyTurnstile(token, ip, secret, host) {
  if (!token) return false;
  try {
    const form = new FormData();
    form.append('secret', secret);
    form.append('response', token);
    if (ip && ip !== 'unknown') form.append('remoteip', ip);
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form, signal: AbortSignal.timeout(8000) });
    const data = await res.json();
    return !!(data && data.success === true && (!data.hostname || !host || String(data.hostname).toLowerCase() === host));
  } catch (e) { return false; }
}

async function handleContact(request, env, url) {
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  if (request.headers.get('Origin') !== url.origin) return json({ error: 'forbidden' }, 403);
  if (!/^application\/json\b/i.test(request.headers.get('Content-Type') || '')) return json({ error: 'unsupported_media_type' }, 415);

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 8192) return json({ error: 'payload_too_large' }, 413);
    body = JSON.parse(raw);
  } catch (e) { return json({ error: 'bad_request' }, 400); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'bad_request' }, 400);
  if (body.website) return json({ ok: true });

  const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u2028\u2029]/g, '').trim().slice(0, n);
  const name = clean(body.name, 100).replace(/[\r\n]+/g, ' ');
  const email = clean(body.email, 200);
  const message = clean(body.message, 2000);
  const token = clean(body.token, 2048);
  if (!name || message.length < 5 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'invalid_input' }, 400);

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (contactLimited(ip)) return json({ error: 'rate_limited' }, 429);

  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID || !env.TURNSTILE_SECRET) {
    console.error('Konfigurasi belum lengkap (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID / TURNSTILE_SECRET)');
    return json({ error: 'not_configured' }, 500);
  }
  if (!(await verifyTurnstile(token, ip, env.TURNSTILE_SECRET, url.hostname.toLowerCase()))) return json({ error: 'captcha_failed' }, 400);

  const site = siteName(env);
  // URL dinetralkan seperti chat: dibungkus <code> (mono, tap untuk salin), tidak bisa diklik di Telegram.
  let msg = message, dm = defang(msg);
  const dn = defang(name);
  while (dm.html.length > 3200 && msg.length > 50) { msg = msg.slice(0, Math.floor(msg.length * 0.8)); dm = defang(msg); }
  const warn = dn.n + dm.n ? '\n\n<blockquote>\u{1F6A8}\u{1F534} <b>AWAS, JANGAN ASAL BUKA LINK!</b>\nPesan ini berisi tautan yang belum tentu aman. Tautan sengaja dibuat mono (tap untuk salin), jangan langsung dibuka. Cek dulu di <a href="https://www.virustotal.com/gui/home/url">VirusTotal</a> sebelum dikunjungi.</blockquote>' : '';
  const text = 'Pesan baru dari ' + esc(site) + '\n\nNama : ' + dn.html + '\nEmail: <code>' + esc(email) + '</code>\n\n' + dm.html + (msg.length < message.length ? '\n… (dipotong)' : '') + warn;
  try {
    const res = await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, parse_mode: 'HTML', disable_web_page_preview: true }),
      signal: AbortSignal.timeout(8000),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) { console.error('Telegram gagal:', res.status, data && data.description); return json({ error: 'send_failed' }, 502); }
  } catch (e) {
    console.error('Telegram error:', e && e.message);
    return json({ error: 'send_failed' }, 502);
  }
  return json({ ok: true });
}

const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function hostOf(v) {
  let s = String(v || '').trim().toLowerCase();
  if (s.indexOf('https://') === 0) s = s.slice(8); else if (s.indexOf('http://') === 0) s = s.slice(7);
  const i = s.indexOf('/');
  return i >= 0 ? s.slice(0, i) : s;
}

const LANG_DEFAULT = 'EN';

function pickLang(request, url) {
  const ok = (c) => { c = String(c || '').toUpperCase(); return Object.prototype.hasOwnProperty.call(LANGS, c) ? c : ''; };
  let c = ok(url.searchParams.get('lang'));
  if (!c) { const m = /(?:^|;\s*)lang=([A-Za-z-]{2,5})/.exec(request.headers.get('Cookie') || ''); c = m ? ok(m[1]) : ''; }
  if (!c) {
    for (const part of String(request.headers.get('Accept-Language') || '').split(',')) {
      const p = part.trim().split(';')[0].split('-')[0].toLowerCase();
      const k = ok(p === 'in' ? 'id' : p);
      if (k) { c = k; break; }
    }
  }
  return c || ok(LANG_DEFAULT) || Object.keys(LANGS)[0];
}

async function bootData(env) {
  try {
    const snap = await Promise.race([db(env).prepare(SELECT_FEES).first(), sleep(400).then(() => null)]);
    if (snap && Math.floor(Date.now() / 1000) - snap.updated_at <= 180) return snapToPayload(snap);
  } catch (e) {}
  return null;
}

const SEO_PAGES = {
  '/': {
    k: 'home',
    title: 'Mempool.my.id – Bitcoin Explorer, Mempool Stats and BTC Converter',
    desc: 'Explore the Bitcoin network with real-time mempool fees, mining statistics, on-chain analytics, Lightning Network data, blockchain explorer, BTC converter, and Bitcoin transaction calculators.',
  },
  '/fee': {
    k: 'fee',
    title: 'Bitcoin Transaction Fee and Mempool Statistics – Live BTC Fees',
    desc: 'Monitor current Bitcoin transaction fees and live mempool statistics. Compare BTC fee estimates across priority levels, track pending transactions, mempool size, and network congestion.',
  },
  '/mining': {
    k: 'mining',
    title: 'Bitcoin Mining Statistics – Mined Blocks and Mining Pools',
    desc: 'Explore Bitcoin mining statistics, recently mined blocks, winning mining pools, block rewards, hash rate distribution, mining difficulty, and blockchain mining activity.',
  },
  '/stats/onchain': {
    k: 'stats-non',
    title: 'Bitcoin On-Chain Statistics – Blockchain Network Data',
    desc: 'Explore Bitcoin on-chain statistics, including transaction volume, network activity, blockchain data, daily transactions, block information, and other key Bitcoin network metrics.',
  },
  '/stats/lightning': {
    k: 'stats-ln',
    title: 'Lightning Network Statistics – Bitcoin LN Analytics',
    desc: 'Track Bitcoin Lightning Network statistics, including network capacity, payment channels, node distribution, channel activity, and Lightning Network growth.',
  },
  '/explorer': {
    k: 'explorer',
    title: 'Bitcoin Explorer – Search BTC Transactions, Blocks and Addresses',
    desc: 'Explore the Bitcoin blockchain with a powerful BTC explorer. Search Bitcoin addresses, transaction IDs (TXID), and block hashes to inspect transaction details, balances, confirmations, and block data.',
  },
  '/converter': {
    k: 'konverter',
    title: 'Bitcoin Converter – BTC to Fiat, Exchange Rates and Calculator',
    desc: 'Convert Bitcoin (BTC) to satoshi and other BTC units, calculate Bitcoin transaction amounts, and check BTC exchange rates against USD, IDR, EUR, GBP, JPY, and 25+ fiat currencies. Calculate fiat-to-fiat exchange rates with ease.',
  },
  '/about': {
    k: 'about',
    title: 'About Mempool.my.id – Bitcoin Explorer and Analytics Platform',
    desc: 'Learn about Mempool.my.id, a Bitcoin explorer and analytics platform delivering real-time mempool fees, mining statistics, on-chain data, Lightning Network metrics, and BTC conversion tools.',
  },
  '/source': {
    k: 'source',
    title: 'Data Sources and Reliability – Mempool.my.id',
    desc: 'Review the public data providers, fallback sources, and update intervals behind Mempool.my.id: mempool, mining, Lightning Network, BTC price, and exchange rate data.',
  },
  '/knowledge': {
    k: 'learn',
    title: 'Knowledge Base – Mempool.my.id',
    desc: 'Reference for Bitcoin terminology, including mempool, fee rate, blocks, mining, halving and the Lightning Network.',
  },
  '/opreturn': {
    k: 'opreturn',
    title: 'OP_RETURN Decoder – Read Bitcoin OP_RETURN Data Online',
    desc: 'Decode Bitcoin OP_RETURN data for free. Paste a TXID, block, address, or hex script to read it as text, hex, Base64, or JSON and spot Runes, Omni, and more.',
    ld: { '@type': 'WebApplication', name: 'OP_RETURN Decoder', description: "Decode Bitcoin OP_RETURN data for free. Paste a TXID, block, address, or hex script to read it as text, hex, Base64, or JSON and spot Runes, Omni, and more.", applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
  },
  '/raffle': RAFFLE.seo,
  '/testnet5': TESTNET5.seo,
  '/terms': {
    k: 'terms',
    title: 'Terms of Use – Mempool.my.id',
    desc: 'Terms that apply when you use the Mempool.my.id Bitcoin explorer and tools.',
  },
  '/disclaimer': {
    k: 'disclaimer',
    title: 'Disclaimer – Mempool.my.id',
    desc: 'Data accuracy limits, no financial advice, and liability notes for Mempool.my.id.',
  },
  '/privacy': {
    k: 'privacy',
    title: 'Privacy and Google AdSense – Mempool.my.id',
    desc: 'How Mempool.my.id processes data and how Google AdSense cookies are used for advertising.',
  },
  '/contact': {
    k: 'contact',
    title: 'Contact Mempool.my.id – Feedback and Support',
    desc: 'Send questions, feedback, data corrections, or partnership inquiries to the Mempool.my.id team.',
  },
};
const SITE_DESC = 'Mempool.my.id is a comprehensive Bitcoin explorer and analytics platform alternatives providing real-time mempool fee estimates, mining statistics, on-chain data, Lightning Network statistics, blockchain exploration, BTC unit conversion, fiat exchange rates, and Bitcoin transaction calculators.';

function seoPath(p) { return p.length > 1 ? p.replace(/\/+$/, '') || '/' : p; }

const DYN_SEO = {
  tx: {
    k: 'tx',
    title: 'Bitcoin Transaction Details – TXID Lookup | Mempool.my.id',
    desc: 'Inspect a Bitcoin transaction: confirmation status, inputs, outputs, fee, size and block details.',
  },
  block: {
    k: 'block',
    title: 'Bitcoin Block Details – Block Explorer | Mempool.my.id',
    desc: 'Inspect a Bitcoin block: height, hash, miner, size, weight, fees and transactions.',
  },
  wallet: {
    k: 'wallet',
    title: 'Bitcoin Wallet Connection Chart – Input and Output Address Flow | Mempool.my.id',
    desc: 'Visualize which Bitcoin addresses sent funds to a wallet (inputs) and which addresses received funds from it (outputs), up to 3 hops, with your own wallet tags.',
  },
};
for (const [k, what] of [['address', 'Address'], ['hash', 'Hash'], ['block', 'Block']]) {
  DYN_SEO['t5' + k] = {
    k: 't5' + k,
    title: 'Bitcoin Testnet5 ' + what + ' Details | Mempool.my.id',
    desc: 'View this Bitcoin Testnet5 ' + what.toLowerCase() + ' with its live details on the test network explorer.',
  };
}
const DYN_RX = [
  ['t5address', /^\/testnet5\/address\/(?:tb1[02-9ac-hj-np-z]{8,87}|[mn2][1-9A-HJ-NP-Za-km-z]{25,39})$/],
  ['t5hash', /^\/testnet5\/hash\/[0-9a-fA-F]{64}$/],
  ['t5block', /^\/testnet5\/block\/\d{1,7}$/],
  ['tx', /^\/tx\/[0-9a-fA-F]{64}$/],
  ['block', /^\/block\/(?:[0-9a-fA-F]{64}|\d{1,7})$/],
  ['mining', /^\/mining\/[0-9a-fA-F]{64}$/],
  ['wallet', /^\/wallet\/(?:bc1[ac-hj-np-z02-9]{8,87}|[13][a-km-zA-HJ-NP-Z1-9]{25,39})$/],
];
function dynRoute(p) {
  p = seoPath(String(p || '/'));
  for (const [k, rx] of DYN_RX) {
    if (rx.test(p)) return k === 'mining' ? { k, seo: SEO_PAGES['/mining'], canon: '/mining' } : { k, seo: DYN_SEO[k], canon: p };
  }
  return null;
}
function seoBase(env, url) { return 'https://' + (hostOf(env.CUSTDOMAIN) || url.hostname.toLowerCase()); }

const JS_RX_KW = new Set(['return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'delete', 'void', 'throw', 'new', 'instanceof', 'yield', 'await']);

function isWordCh(c) {
  return (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95 || c === 36 || c > 127;
}

function regexAllowed(toks) {
  const n = toks.length;
  if (!n) return true;
  const a = toks[n - 1];
  if (a.t === 'w') {
    const c = a.v.charCodeAt(0);
    return c >= 48 && c <= 57 ? false : JS_RX_KW.has(a.v);
  }
  if (a.t !== 'p') return false;
  if (a.v === ')' || a.v === ']') return false;
  if ((a.v === '+' || a.v === '-') && n > 1 && toks[n - 2].t === 'p' && toks[n - 2].v === a.v && !a.ws) return false;
  return true;
}

function scanJs(s, i, nested, toks) {
  const n = s.length;
  let depth = 0, nl = false, ws = false;
  const push = (t, v) => { toks.push({ t, v, nl, ws }); nl = false; ws = false; };
  while (i < n) {
    const c = s.charCodeAt(i);
    if (c === 32 || c === 9 || c === 10 || c === 13 || c === 11 || c === 12 || c === 160 || c === 65279 || c === 8232 || c === 8233) {
      ws = true;
      if (c === 10 || c === 13 || c === 8232 || c === 8233) nl = true;
      i++;
      continue;
    }
    if (c === 47) {
      const d = s.charCodeAt(i + 1);
      if (d === 47) {
        while (i < n) { const e = s.charCodeAt(i); if (e === 10 || e === 13 || e === 8232 || e === 8233) break; i++; }
        ws = true;
        continue;
      }
      if (d === 42) {
        const e = s.indexOf('*/', i + 2);
        const end = e < 0 ? n : e + 2;
        if (/[\n\r]/.test(s.slice(i, end))) nl = true;
        ws = true;
        i = end;
        continue;
      }
      if (regexAllowed(toks)) {
        let j = i + 1, cls = false;
        while (j < n) {
          const e = s.charCodeAt(j);
          if (e === 92) { j += 2; continue; }
          if (e === 10 || e === 13) break;
          if (cls) { if (e === 93) cls = false; }
          else if (e === 91) cls = true;
          else if (e === 47) break;
          j++;
        }
        j++;
        while (j < n && isWordCh(s.charCodeAt(j))) j++;
        push('re', s.slice(i, j));
        i = j;
        continue;
      }
      push('p', '/');
      i++;
      continue;
    }
    if (c === 39 || c === 34) {
      let j = i + 1;
      while (j < n) {
        const e = s.charCodeAt(j);
        if (e === 92) { j += 2; continue; }
        if (e === c) break;
        j++;
      }
      push('s', s.slice(i, j + 1));
      i = j + 1;
      continue;
    }
    if (c === 96) {
      let j = i + 1, out = '`';
      while (j < n) {
        const e = s.charCodeAt(j);
        if (e === 92) { out += s.slice(j, j + 2); j += 2; continue; }
        if (e === 96) { out += '`'; j++; break; }
        if (e === 36 && s.charCodeAt(j + 1) === 123) {
          const sub = [];
          const k = scanJs(s, j + 2, true, sub);
          out += '${' + joinJs(sub) + '}';
          j = k + 1;
          continue;
        }
        out += s[j];
        j++;
      }
      push('t', out);
      i = j;
      continue;
    }
    if (isWordCh(c)) {
      let j = i + 1;
      while (j < n && isWordCh(s.charCodeAt(j))) j++;
      push('w', s.slice(i, j));
      i = j;
      continue;
    }
    if (nested) {
      if (c === 123) depth++;
      else if (c === 125) { if (depth === 0) return i; depth--; }
    }
    push('p', s[i]);
    i++;
  }
  return i;
}

function joinJs(toks) {
  let out = '';
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k];
    if (k) {
      const a = toks[k - 1];
      const ac = a.v.charCodeAt(a.v.length - 1), bc = t.v.charCodeAt(0);
      const dropNl = (a.t === 'p' && '{([,;:'.indexOf(a.v) >= 0) || (t.t === 'p' && ')]},;.?:'.indexOf(t.v) >= 0);
      if (t.nl && !dropNl) out += '\n';
      else if (t.ws) {
        const wa = isWordCh(ac), wb = isWordCh(bc);
        if ((wa && wb) ||
          (ac === 43 && bc === 43) || (ac === 45 && bc === 45) || (ac === 47 && (bc === 47 || bc === 42)) ||
          (ac === 60 && bc === 33) || (ac === 45 && bc === 62) ||
          (a.t === 're' && wb) ||
          (a.t === 'w' && ac >= 48 && ac <= 57 && bc === 46)) out += ' ';
      }
    }
    out += t.v;
  }
  return out;
}

function minJs(src) {
  const toks = [];
  scanJs(src, 0, false, toks);
  return joinJs(toks);
}

function minCss(src) {
  const n = src.length;
  // Hasil ditampung di array. Membaca string yang terus disambung per karakter membuat startup Worker kehabisan CPU.
  const out = [];
  let i = 0, sp = false, tail = '';
  const last = () => { const p = out[out.length - 1]; return p ? p[p.length - 1] : ''; };
  const emit = (s) => { if (!s) return; out.push(s); tail = (tail + s.slice(-3)).slice(-3); };
  while (i < n) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '*') {
      const e = src.indexOf('*/', i + 2);
      i = e < 0 ? n : e + 2;
      sp = true;
      continue;
    }
    if (c === ' ' || c === '\t' || c === '\n' || c === '\r' || c === '\f') { sp = true; i++; continue; }
    if (sp) {
      const l = last();
      if (l && '{};,>~:('.indexOf(l) < 0 && '{};,>~)!'.indexOf(c) < 0) emit(' ');
      sp = false;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && src[j] !== c) { if (src[j] === '\\') j++; j++; }
      emit(src.slice(i, j + 1));
      i = j + 1;
      continue;
    }
    if (c === '(' && /url$/i.test(tail) && !/^\s*["']/.test(src.slice(i + 1, i + 8))) {
      const e = src.indexOf(')', i);
      const end = e < 0 ? n : e + 1;
      emit('(' + src.slice(i + 1, end - 1).trim() + ')');
      i = end;
      continue;
    }
    if (c === '}' && last() === ';') { const p = out.pop().slice(0, -1); if (p) out.push(p); }
    emit(c);
    i++;
  }
  return out.join('').trim();
}

function minifyPage(html) {
  return html.replace(
    /(<script\b[^>]*>)([\s\S]*?)(<\/script>)|(<style\b[^>]*>)([\s\S]*?)(<\/style>)|<!--[\s\S]*?-->/gi,
    (m, so, sb, sc, to, tb, tc) => {
      if (so !== undefined) return /type\s*=\s*["']?application\//i.test(so) || !sb.trim() ? m : so + minJs(sb) + sc;
      if (to !== undefined) return to + minCss(tb) + tc;
      return '';
    }
  );
}
const PAGE_MIN = (() => {
  try {
    const m = minifyPage(PAGE);
    return m.length > 1000 && m.indexOf('__NONCE__') >= 0 ? m : PAGE;
  } catch (e) {
    return PAGE;
  }
})();
const SUB_RE = /__(?:LANG|SEO_MAP|SEO_LD|SEO_TITLE|SEO_DESC|SEO_URL|SEO_IMG|HTML_LANG|NONCE|BOOT|SITE_NAME|SITEKEY|REPO_LINK|GEO|CO)__/g;

function pageResponse(env, boot, lang, pth, base, cc, co, ad) {
  const nonce = btoa(String.fromCharCode.apply(null, crypto.getRandomValues(new Uint8Array(16))));
  const subs = {};
  const name = siteName(env);
  const repo = /^https:\/\/[^\s"'<>]+$/.test(String(env.REPO_URL || '')) ? String(env.REPO_URL) : '';
  const key = String(env.TURNSTILE_SITEKEY || '').replace(/[^A-Za-z0-9_-]/g, '');
  const LD = LANGS[lang] || LANGS[LANG_DEFAULT] || LANGS[Object.keys(LANGS)[0]];
  const LJ = JSON.stringify({
    code: LD.meta.code,
    loc: LD.meta.locale || 'en-US',
    d: LD.strings || {},
    p: LD.meta.from && LANGS[LD.meta.from] ? LANGS[LD.meta.from].strings || {} : null,
    list: Object.keys(LANGS).map((k) => ({ code: LANGS[k].meta.code, name: LANGS[k].meta.name })),
  }).replace(/</g, '\\u003c');
  const DY = dynRoute(pth || '/');
  const SP = DY ? DY.seo : SEO_PAGES[seoPath(pth || '/')] || SEO_PAGES['/'];
  const SB = base || 'https://' + (hostOf(env.CUSTDOMAIN) || 'mempool.my.id');
  const seoUrl = (p) => SB + (p === '/' ? '/' : p);
  const seoMap = {};
  for (const p of Object.keys(SEO_PAGES)) seoMap[SEO_PAGES[p].k] = { t: SEO_PAGES[p].title, d: SEO_PAGES[p].desc, u: seoUrl(p) };
  for (const k of Object.keys(DYN_SEO)) seoMap[k] = { t: DYN_SEO[k].title, d: DYN_SEO[k].desc, u: seoUrl(DY && DY.k === k ? DY.canon : '/') };
  const SJ = JSON.stringify(seoMap).replace(/</g, '\\u003c');
  const LDJ = JSON.stringify(((w) => (SP.ld ? [w, Object.assign({ '@context': 'https://schema.org', url: seoUrl(seoPath(pth || '/')) }, SP.ld)] : w))({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Mempool.my.id', url: SB + '/', description: SITE_DESC })).replace(/</g, '\\u003c');
  subs.__LANG__ = LJ;
  subs.__SEO_MAP__ = SJ;
  subs.__SEO_LD__ = LDJ;
  subs.__SEO_TITLE__ = escAttr(SP.title);
  subs.__SEO_DESC__ = escAttr(SP.desc);
  subs.__SEO_URL__ = escAttr(seoUrl(DY ? DY.canon : seoPath(pth || '/')));
  subs.__SEO_IMG__ = escAttr(SB + '/asset/banner');
  subs.__HTML_LANG__ = escAttr(String(LD.meta.code).toLowerCase());
  subs.__NONCE__ = nonce;
  subs.__BOOT__ = JSON.stringify(boot || null).replace(/</g, '\\u003c');
  subs.__CO__ = co === false ? '0' : '1';
  subs.__SITE_NAME__ = escAttr(name);
  subs.__SITEKEY__ = key;
  subs.__GEO__ = String(cc || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
  subs.__REPO_LINK__ = repo ? '<a href="' + escAttr(repo) + '" target="_blank" rel="noopener noreferrer">GitHub</a>' : '';
  let html = PAGE_MIN.replace(SUB_RE, (m) => subs[m]);
  for (const K of ['Explorer Bitcoin: fee, mempool, block, mining dan Lightning.', 'Halaman ini membutuhkan JavaScript untuk menampilkan data live.']) {
    if (LD.strings && LD.strings[K]) html = html.split(K).join(escAttr(LD.strings[K]));
  }
  // AdSense: dipasang hanya bila ID penerbit diisi di adsmanager.
  if (ad) {
    const tag = '<meta name="google-adsense-account" content="' + ad + '"><script async nonce="' + nonce + '" src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + ad + '" crossorigin="anonymous"></script>';
    html = html.replace('</head>', () => tag + '</head>');
  }
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'nonce-" + nonce + "' https://challenges.cloudflare.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "connect-src 'self' https://api.github.com https://raw.githubusercontent.com https://api.exchange.coinbase.com https://api.testnet5.com wss://mempool.space wss://mempool.emzy.de wss://mempool.bitmixlist.org",
    "frame-src 'self' https://challenges.cloudflare.com",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];
  // Google hanya mendukung CSP berbasis nonce (strict-dynamic), bukan daftar domain.
  const adCsp = {
    'default-src': "default-src 'self' https:",
    'script-src': "script-src 'nonce-" + nonce + "' 'strict-dynamic' 'unsafe-inline' 'unsafe-eval' https:",
    'style-src': "style-src 'self' 'unsafe-inline' https:",
    'img-src': "img-src 'self' data: blob: https:",
    'connect-src': csp[4] + ' https:',
    'frame-src': "frame-src 'self' https:",
  };
  const policy = (ad ? csp.map((d) => adCsp[d.split(' ')[0]] || d) : csp).join('; ');
  const res = new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
      'Vary': 'Cookie, Accept-Language',
      'Content-Security-Policy': policy,
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'X-Frame-Options': 'DENY',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
      ...SEC,
    },
  });
  if (ad) {
    res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  }
  return res;
}

const QUOTA_LEVELS = [50, 75, 90, 95, 99];
const WIB = 7 * 3600 * 1000;

async function cfGql(env, query, variables, tries) {
  let r, last;
  for (let i = 0; i < (tries || 2) && !r; i++) {
    try {
      r = await fetch('https://api.cloudflare.com/client/v4/graphql', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + env.CF_API_TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables }),
        signal: AbortSignal.timeout(20000),
      });
    } catch (e) { last = e; }
  }
  if (!r) throw new Error('API Cloudflare tidak merespons (' + String(last && last.message || last).slice(0, 80) + ')');
  const j = await r.json();
  if (j.errors && j.errors.length) throw new Error(String(j.errors[0].message || 'graphql error'));
  const acc = j.data && j.data.viewer && j.data.viewer.accounts && j.data.viewer.accounts[0];
  if (!acc) throw new Error('akun tidak ditemukan (periksa CF_ACCOUNT_ID)');
  return acc;
}

const Q_REQ = 'query ($acc: String!, $d0: Time!, $h0: Time!, $now: Time!) { viewer { accounts(filter: { accountTag: $acc }) { today: workersInvocationsAdaptive(limit: 1, filter: { datetime_geq: $d0, datetime_leq: $now }) { sum { requests errors } } hour: workersInvocationsAdaptive(limit: 1, filter: { datetime_geq: $h0, datetime_leq: $now }) { sum { requests } } } } }';
const Q_D1 = 'query ($acc: String!, $d0: Date!, $d1: Date!) { viewer { accounts(filter: { accountTag: $acc }) { d1AnalyticsAdaptiveGroups(limit: 1, filter: { date_geq: $d0, date_leq: $d1 }) { sum { rowsRead rowsWritten } } } } }';

const nfmt = (n) => Number(n || 0).toLocaleString('id-ID');
const wibTime = (ms) => new Date(ms + WIB).toISOString().slice(11, 16) + ' WIB';

async function adminSend(env, text) {
  const r = await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: env.ADMINGRAM, text, disable_web_page_preview: true }),
    signal: AbortSignal.timeout(8000),
  });
  return r.ok;
}

async function adminGet(env, k) {
  try {
    const r = await db(env).prepare('SELECT v FROM admin_state WHERE k = ?').bind(k).first();
    return r ? r.v : null;
  } catch (e) { return null; }
}

async function adminSet(env, k, v) {
  try {
    await db(env).prepare('INSERT INTO admin_state (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(k, v).run();
  } catch (e) {}
}

// Peringatan dini: variabel Turnstile kosong (mis. hilang saat deploy). Kode ini hanya MEMBACA variabel; tidak pernah menghapus/mengubahnya.
async function watchSitekey(env) {
  const miss = ['TURNSTILE_SITEKEY', 'TURNSTILE_SECRET'].filter((k) => !String(env[k] || '').trim());
  if (!miss.length || !env.TELEGRAM_BOT_TOKEN || !env.ADMINGRAM) return;
  const last = Number(await adminGet(env, 'sitekey_t')) || 0;
  if (Date.now() - last < 6 * 3600 * 1000) return;
  const ok = await adminSend(env, '\u26A0\uFE0F Captcha Turnstile akan error: variabel ' + miss.join(', ') + ' kosong di Worker ' + (env.SITE_NAME || 'mempool.my.id') + '. Biasanya terhapus saat deploy. Isi lagi di Cloudflare > Workers > Settings > Variables, dan pastikan keep_vars = true di wrangler config.');
  if (ok) await adminSet(env, 'sitekey_t', String(Date.now()));
}

async function monitorQuota(env, now) {
  if (!env.ADMINGRAM || !env.CF_API_TOKEN || !env.CF_ACCOUNT_ID || !env.TELEGRAM_BOT_TOKEN) return;
  const limit = Number(env.CF_REQ_LIMIT) || 100000;
  const d1Write = Number(env.CF_D1_WRITE_LIMIT) || 100000;
  const d1Read = Number(env.CF_D1_READ_LIMIT) || 5000000;
  const site = env.SITE_NAME || 'mempool.my.id';
  const dt = new Date(now);
  const day = dt.toISOString().slice(0, 10);
  try {
    await db(env).prepare('CREATE TABLE IF NOT EXISTS admin_state (k TEXT PRIMARY KEY, v TEXT)').run();
  } catch (e) { return; }

  try {
    if (dt.getUTCHours() === 0 && dt.getUTCMinutes() === 10 && !(await adminGet(env, 'sum_' + day))) {
      const y0 = new Date(Date.parse(day + 'T00:00:00Z') - 86400000);
      const yd = y0.toISOString().slice(0, 10);
      const a = await cfGql(env, Q_REQ, { acc: env.CF_ACCOUNT_ID, d0: yd + 'T00:00:00Z', h0: yd + 'T00:00:00Z', now: yd + 'T23:59:59Z' });
      const req = (a.today[0] && a.today[0].sum.requests) || 0;
      let extra = '';
      try {
        const b = await cfGql(env, Q_D1, { acc: env.CF_ACCOUNT_ID, d0: yd, d1: yd });
        const s = (b.d1AnalyticsAdaptiveGroups[0] && b.d1AnalyticsAdaptiveGroups[0].sum) || {};
        extra = '\nDatabase: ' + nfmt(s.rowsRead) + ' baca, ' + nfmt(s.rowsWritten) + ' tulis.';
      } catch (e) {}
      await adminSend(env, '📊 Ringkasan kemarin (' + yd + ') - ' + site + '\nPermintaan: ' + nfmt(req) + ' dari ' + nfmt(limit) + ' (' + Math.round(req / limit * 100) + '% kuota harian).' + extra);
      await adminSet(env, 'sum_' + day, '1');
    }

    const a = await cfGql(env, Q_REQ, { acc: env.CF_ACCOUNT_ID, d0: day + 'T00:00:00Z', h0: new Date(now - 3600000).toISOString(), now: dt.toISOString() });
    const used = (a.today[0] && a.today[0].sum.requests) || 0;
    const hourReq = (a.hour[0] && a.hour[0].sum.requests) || 0;
    const pct = used / limit * 100;
    const resetMs = Date.parse(day + 'T00:00:00Z') + 86400000;

    let forecast;
    if (hourReq > 0 && used < limit) {
      const endMs = now + (limit - used) / (hourReq / 3600) * 1000;
      forecast = endMs >= resetMs ? 'Dengan kecepatan saat ini, kuota masih aman sampai reset pukul ' + wibTime(resetMs) + '.' : 'Perkiraan kuota habis sekitar pukul ' + wibTime(endMs) + ' (' + Math.max(1, Math.round((endMs - now) / 60000)) + ' menit lagi) jika kecepatan tidak berubah.';
    } else if (used >= limit) {
      forecast = 'Kuota sudah habis. Situs bisa menampilkan error sampai reset pukul ' + wibTime(resetMs) + '.';
    } else {
      forecast = 'Tidak ada lalu lintas dalam 1 jam terakhir.';
    }

    const body = 'Permintaan hari ini: ' + nfmt(used) + ' dari ' + nfmt(limit) + ' (' + Math.round(pct) + '%).\nKecepatan 1 jam terakhir: sekitar ' + nfmt(hourReq) + ' permintaan per jam.\n' + forecast + '\nKuota direset setiap pukul ' + wibTime(resetMs) + '.';

    if (!(await adminGet(env, 'hello'))) {
      if (await adminSend(env, '✅ Pemantauan kuota Cloudflare aktif untuk ' + site + '.\n' + body + '\nAnda akan mendapat pesan saat pemakaian mencapai 50%, 75%, 90%, 95%, dan 99%.')) await adminSet(env, 'hello', '1');
    }

    const key = 'lvl_' + day;
    const last = Number(await adminGet(env, key)) || 0;
    const hit = QUOTA_LEVELS.filter((l) => pct >= l).pop() || 0;
    if (hit > last) {
      const icon = hit >= 95 ? '🚨' : hit >= 75 ? '⚠️' : 'ℹ️';
      if (await adminSend(env, icon + ' Kuota Cloudflare ' + site + ' sudah terpakai ' + hit + '%\n' + body)) await adminSet(env, key, String(hit));
    }

    try {
      const b = await cfGql(env, Q_D1, { acc: env.CF_ACCOUNT_ID, d0: day, d1: day });
      const s = (b.d1AnalyticsAdaptiveGroups[0] && b.d1AnalyticsAdaptiveGroups[0].sum) || {};
      const wp = (s.rowsWritten || 0) / d1Write * 100, rp = (s.rowsRead || 0) / d1Read * 100;
      if ((wp >= 80 || rp >= 80) && !(await adminGet(env, 'd1_' + day))) {
        if (await adminSend(env, '⚠️ Kuota database ' + site + ' hampir habis hari ini.\nTulis: ' + nfmt(s.rowsWritten) + ' dari ' + nfmt(d1Write) + ' (' + Math.round(wp) + '%).\nBaca: ' + nfmt(s.rowsRead) + ' dari ' + nfmt(d1Read) + ' (' + Math.round(rp) + '%).')) await adminSet(env, 'd1_' + day, '1');
      }
    } catch (e) {}
  } catch (e) {
    if (!(await adminGet(env, 'err_' + day))) {
      await adminSet(env, 'err_' + day, '1');
      try { await adminSend(env, '❗ Pemantauan kuota ' + site + ' gagal dijalankan: ' + String(e && e.message || e).slice(0, 180) + (/tidak merespons/.test(String(e && e.message || e)) ? '\nBukan masalah secret: Cloudflare lambat membalas. Dicoba lagi otomatis 10 menit lagi.' : '\nPeriksa secret CF_API_TOKEN (izin: Account Analytics Read) dan CF_ACCOUNT_ID.')); } catch (x) {}
    }
  }
}

const SITEMAP_STATIC_LASTMOD = '2026-12-15';
const SITEMAP_META = {
  home: ['hourly', '1.0', 1],
  fee: ['hourly', '0.9', 1],
  mining: ['hourly', '0.9', 1],
  'stats-non': ['daily', '0.8', 1],
  'stats-ln': ['daily', '0.8', 1],
  explorer: ['weekly', '0.8', 0],
  konverter: ['weekly', '0.7', 0],
  opreturn: ['weekly', '0.7', 0],
  raffle: ['weekly', '0.7', 0],
  testnet5: ['daily', '0.7', 0],
  about: ['monthly', '0.5', 0],
  source: ['monthly', '0.5', 0],
  learn: ['monthly', '0.6', 0],
  contact: ['monthly', '0.4', 0],
  terms: ['yearly', '0.3', 0],
  disclaimer: ['yearly', '0.3', 0],
  privacy: ['yearly', '0.3', 0],
};

function sitemapXml(base) {
  const today = new Date().toISOString().slice(0, 10);
  const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  const rows = Object.keys(SEO_PAGES).map((p) => {
    const s = SEO_PAGES[p];
    const m = SITEMAP_META[s.k] || ['weekly', '0.5', 0];
    return '  <url>\n    <loc>' + x(base + (p === '/' ? '/' : p)) + '</loc>\n    <lastmod>' + (m[2] ? today : SITEMAP_STATIC_LASTMOD) + '</lastmod>\n    <changefreq>' + m[0] + '</changefreq>\n    <priority>' + m[1] + '</priority>\n    <image:image>\n      <image:loc>' + x(base + '/asset/banner') + '</image:loc>\n      <image:title>' + x(s.title) + '</image:title>\n      <image:caption>' + x(s.desc) + '</image:caption>\n    </image:image>\n  </url>';
  });
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + rows.join('\n') + '\n</urlset>\n';
}

// === ADSMANAGER === (kode ada di src/adsmanager/, setting di src/adsmanager/README.md)
const ADS = createAdsManager({ db, json, SEC, adminSend, hitLimited });
const CHAT = createChat({ db, json, adminSend, hitLimited, verify: (token, ip, env, host) => verifyTurnstile(token, ip, env.TURNSTILE_SECRET, host), getState: adminGet, setState: adminSet });

const SHARE_MAX = 500000;
const SHARE_DAY = 80;
const SHARE_TTL = 7 * 86400;
const shareHits = new Map();

function shareLimited(ip) {
  const now = Date.now();
  if (shareHits.size > 2000) shareHits.clear();
  const list = (shareHits.get(ip) || []).filter((t) => now - t < 60000);
  list.push(now);
  shareHits.set(ip, list);
  return list.length > 6;
}

function shareClean(v, n) {
  return String(v || '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n);
}

async function handleShareUpload(request, env, url) {
  if (request.headers.get('Origin') !== url.origin) return json({ error: 'forbidden' }, 403);
  if (shareLimited(request.headers.get('CF-Connecting-IP') || 'unknown')) return json({ error: 'rate_limited' }, 429, RL_HEADERS);
  if (Number(request.headers.get('Content-Length') || 0) > SHARE_MAX) return json({ error: 'too_large' }, 413);
   if (!/^image\/jpeg\b/i.test(request.headers.get('Content-Type') || '')) return json({ error: 'unsupported_media_type' }, 415);
  if (!env.TURNSTILE_SECRET) return json({ error: 'not_configured' }, 500);
  if (!(await verifyTurnstile(String(request.headers.get('X-TS-Token') || '').slice(0, 2048), request.headers.get('CF-Connecting-IP') || 'unknown', env.TURNSTILE_SECRET, url.hostname.toLowerCase()))) return json({ error: 'captcha_failed' }, 400);
  const buf = new Uint8Array(await request.arrayBuffer());
  if (buf.length > SHARE_MAX) return json({ error: 'too_large' }, 413);
  if (buf.length < 100 || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff || !buf.subarray(-8).some((v, k, a) => v === 0xff && a[k + 1] === 0xd9)) return json({ error: 'bad_image' }, 400);
  const path = url.searchParams.get('p');
  if (!Object.prototype.hasOwnProperty.call(SEO_PAGES, path) && !(typeof path === 'string' && path.indexOf('/wallet/') === 0 && dynRoute(path))) return json({ error: 'bad_page' }, 400);
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
  const id = Array.from(hash.slice(0, 10), (b) => b.toString(16).padStart(2, '0')).join('');
  const now = Math.floor(Date.now() / 1000);
  try {
    const d = db(env);
    await d.prepare('CREATE TABLE IF NOT EXISTS share_card (id TEXT PRIMARY KEY, path TEXT, title TEXT, descr TEXT, img BLOB, exp INTEGER)').run();
    const used = await d.prepare('SELECT COUNT(*) AS n FROM share_card WHERE exp > ?').bind(now + SHARE_TTL - 86400).first();
    if (used && used.n >= SHARE_DAY) return json({ error: 'daily_limit' }, 429);
    await d.prepare('INSERT OR IGNORE INTO share_card (id, path, title, descr, img, exp) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(id, path, shareClean(url.searchParams.get('t'), 100), shareClean(url.searchParams.get('d'), 200), buf, now + SHARE_TTL).run();
  } catch (e) {
    return json({ error: 'db' }, 500);
  }
  return json({ id }, 200, { 'Cache-Control': 'no-store' });
}

async function handleShareView(request, env, ctx, url) {
  const m = /^\/s\/([0-9a-f]{20})(\.jpg)?$/.exec(url.pathname);
  const home = () => Response.redirect(url.origin + '/', 302);
  if (!m) return home();
  const cache = caches.default;
  const ckey = new Request(url.origin + url.pathname);
  if (m[2]) {
    const hit = await cache.match(ckey);
    if (hit) return hit;
  }
  let row = null;
  try {
    row = await db(env).prepare(m[2] ? 'SELECT img FROM share_card WHERE id = ?' : 'SELECT path, title, descr FROM share_card WHERE id = ?').bind(m[1]).first();
  } catch (e) {}
  if (!row) return home();
  if (m[2]) {
    const res = new Response(new Uint8Array(row.img), { headers: { ...SEC, 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' } });
    ctx.waitUntil(cache.put(ckey, res.clone()));
    return res;
  }
  const base = seoBase(env, url);
  const me = escAttr(base + '/s/' + m[1]);
  const img = escAttr(base + '/s/' + m[1] + '.jpg');
  const title = escAttr('Bitcoin (BTC) · ' + row.title);
  const desc = escAttr(row.descr);
  const nonce = btoa(String.fromCharCode.apply(null, crypto.getRandomValues(new Uint8Array(16))));
  const html = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">' +
    '<title>' + title + '</title><meta name="description" content="' + desc + '">' +
    '<meta property="og:type" content="website"><meta property="og:site_name" content="Mempool.my.id"><meta property="og:url" content="' + me + '">' +
    '<meta property="og:title" content="' + title + '"><meta property="og:description" content="' + desc + '">' +
    '<meta property="og:image" content="' + img + '"><meta property="og:image:secure_url" content="' + img + '"><meta name="twitter:image:alt" content="' + title + '"><meta property="og:image:width" content="2400"><meta property="og:image:height" content="1260"><meta property="og:image:type" content="image/jpeg">' +
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Bitcoin (BTC)"><meta name="twitter:description" content="' + desc + '"><meta name="twitter:image" content="' + img + '">' +
    '</head><body><a href="' + escAttr(row.path) + '">' + title + '</a>' +
    '<script nonce="' + nonce + '">location.replace(' + JSON.stringify(row.path) + ')</script></body></html>';
  return new Response(html, { headers: { ...SEC, 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'Content-Security-Policy': "default-src 'none'; script-src 'nonce-" + nonce + "'" } });
}

async function pruneShare(env) {
  try {
    await db(env).prepare('DELETE FROM share_card WHERE exp < ?').bind(Math.floor(Date.now() / 1000)).run();
  } catch (e) {}
}

const tgHex = async (env) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('tg:' + (env.TG_WEBHOOK_SECRET || env.TELEGRAM_BOT_TOKEN)))), (b) => b.toString(16).padStart(2, '0')).join('');

// Rincian sumber request 1 jam terakhir. Per Worker selalu ada, path dan user agent butuh CF_ZONE_ID (boleh beberapa, pisah koma).
async function sourceReport(env, now) {
  const why = (e) => String(e && e.message || e).slice(0, 120);
  const v = { acc: env.CF_ACCOUNT_ID, h0: new Date(now - 3600000).toISOString(), now: new Date(now).toISOString() };
  const out = ['', '\u{1F50E} Sumber request 1 jam terakhir'];
  try {
    const a = await cfGql(env, 'query ($acc: String!, $h0: Time!, $now: Time!) { viewer { accounts(filter: { accountTag: $acc }) { w: workersInvocationsAdaptive(limit: 5, filter: { datetime_geq: $h0, datetime_leq: $now }, orderBy: [sum_requests_DESC]) { sum { requests } dimensions { scriptName } } } } }', v, 1);
    out.push('Per Worker:');
    for (const x of a.w) out.push('- ' + x.dimensions.scriptName + ': ' + nfmt(x.sum.requests));
  } catch (e) { out.push('Per Worker: gagal diambil (' + why(e) + ')'); }
  const zones = String(env.CF_ZONE_ID || '').split(',').map((s) => s.trim()).filter((s) => /^[a-f0-9]{32}$/i.test(s)).slice(0, 4);
  if (!zones.length) { out.push('Path dan user agent: isi variable CF_ZONE_ID untuk menampilkan.'); return out; }
  for (const [label, dim] of [['Path teratas', 'clientRequestPath'], ['User agent teratas', 'userAgent']]) {
    const sum = new Map();
    let err = '';
    for (const zone of zones) {
      try {
        const r = await fetch('https://api.cloudflare.com/client/v4/graphql', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + (env.DUAL_ANALYTICS || env.CF_API_TOKEN), 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: 'query ($zone: String!, $h0: Time!, $now: Time!) { viewer { zones(filter: { zoneTag: $zone }) { g: httpRequestsAdaptiveGroups(limit: 5, filter: { datetime_geq: $h0, datetime_leq: $now, requestSource: "eyeball" }, orderBy: [count_DESC]) { count dimensions { ' + dim + ' } } } } }', variables: { zone, h0: v.h0, now: v.now } }),
          signal: AbortSignal.timeout(8000),
        });
        const j = await r.json();
        if (j.errors && j.errors.length) throw new Error(j.errors[0].message);
        const z = j.data.viewer.zones[0];
        if (!z) throw new Error('zona tidak ditemukan (periksa CF_ZONE_ID)');
        for (const x of z.g) { const k = String(x.dimensions[dim] || '(kosong)').slice(0, 70); sum.set(k, (sum.get(k) || 0) + x.count); }
      } catch (e) { err = why(e); }
    }
    if (sum.size) { out.push(label + ':'); for (const [k, n] of [...sum].sort((a, b) => b[1] - a[1]).slice(0, 5)) out.push('- ' + nfmt(n) + 'x ' + k); }
    if (err) out.push(label + ': gagal diambil (' + err + ')');
  }
  return out;
}

async function quotaReport(env, now) {
  const limit = Number(env.CF_REQ_LIMIT) || 100000;
  const d1Write = Number(env.CF_D1_WRITE_LIMIT) || 100000;
  const d1Read = Number(env.CF_D1_READ_LIMIT) || 5000000;
  const site = env.SITE_NAME || 'mempool.my.id';
  const dt = new Date(now), day = dt.toISOString().slice(0, 10);
  const why = (e) => String(e && e.message || e).slice(0, 100);
  const out = ['📊 Statistik ' + site + ' (' + wibTime(now) + ')'];
  if (!env.CF_API_TOKEN || !env.CF_ACCOUNT_ID) {
    out.push('Kuota Cloudflare: CF_API_TOKEN atau CF_ACCOUNT_ID belum di-set.');
  } else {
    try {
      const a = await cfGql(env, Q_REQ, { acc: env.CF_ACCOUNT_ID, d0: day + 'T00:00:00Z', h0: new Date(now - 3600000).toISOString(), now: dt.toISOString() }, 1);
      const used = (a.today[0] && a.today[0].sum.requests) || 0, hr = (a.hour[0] && a.hour[0].sum.requests) || 0;
      out.push('Request Worker hari ini: ' + nfmt(used) + ' dari ' + nfmt(limit) + ' (' + Math.round(used / limit * 100) + '%)');
      out.push('Kecepatan 1 jam terakhir: ' + nfmt(hr) + ' request/jam');
      out.push('Kuota reset pukul ' + wibTime(Date.parse(day + 'T00:00:00Z') + 86400000));
    } catch (e) { out.push('Request Worker: gagal diambil (' + why(e) + ')'); }
    try {
      const b = await cfGql(env, Q_D1, { acc: env.CF_ACCOUNT_ID, d0: day, d1: day }, 1);
      const s = (b.d1AnalyticsAdaptiveGroups[0] && b.d1AnalyticsAdaptiveGroups[0].sum) || {};
      out.push('Database baca: ' + nfmt(s.rowsRead) + ' dari ' + nfmt(d1Read) + ' (' + Math.round((s.rowsRead || 0) / d1Read * 100) + '%)');
      out.push('Database tulis: ' + nfmt(s.rowsWritten) + ' dari ' + nfmt(d1Write) + ' (' + Math.round((s.rowsWritten || 0) / d1Write * 100) + '%)');
    } catch (e) { out.push('Database: gagal diambil (' + why(e) + ')'); }
  }
  try {
    const dwib = (k) => new Date(now + WIB - k * 864e5).toISOString().slice(0, 10);
    const rows = ((await db(env).prepare('SELECT day, vis, uv, nw FROM visit_day WHERE day >= ?').bind(dwib(6)).all()).results) || [];
    const g = (dy) => rows.find((x) => x.day === dy) || { vis: 0, uv: 0, nw: 0 };
    const t = g(dwib(0)), y = g(dwib(1)), sv = rows.reduce((a, x) => a + (x.vis || 0), 0), su = rows.reduce((a, x) => a + (x.uv || 0), 0);
    out.push('Pengunjung unik hari ini (WIB): ' + nfmt(t.uv) + ', baru ' + nfmt(t.nw) + ', kunjungan ' + nfmt(t.vis));
    out.push('Kemarin: ' + nfmt(y.uv) + ' unik, ' + nfmt(y.nw) + ' baru, ' + nfmt(y.vis) + ' kunjungan | 7 hari: ' + nfmt(sv) + ' kunjungan, rata-rata ' + nfmt(Math.round(su / 7)) + ' unik per hari');
  } catch (e) { out.push('Pengunjung unik: belum ada data (tabel dibuat saat kunjungan pertama).'); }
  try {
    const r = await db(env).prepare('SELECT SUM(serve) s, SUM(view) v, SUM(click) c FROM ads_stat WHERE day = ?').bind(new Date(now + WIB).toISOString().slice(0, 10)).first();
    const v = (r && r.v) || 0, c = (r && r.c) || 0;
    out.push('Iklan hari ini (WIB): dimuat ' + nfmt(r && r.s) + ', tayangan ' + nfmt(v) + ', klik ' + nfmt(c) + ', CTR ' + (v ? (c / v * 100).toFixed(2) : '0.00') + '%');
  } catch (e) {}
  if (env.CF_API_TOKEN && env.CF_ACCOUNT_ID) out.push(...(await sourceReport(env, now)));
  return out.join('\n').slice(0, 4000);
}

// === IPADMIN === (ipadmin1) (ipadmin2) IP admin disimpan sebagai secret IP_ADMIN, IP_ADMIN_2, dst. Hanya IP admin yang disimpan, IP pengunjung tidak pernah disimpan.
const IPA_MAX = 5;
const ipaName = (n) => (n === 1 ? 'IP_ADMIN' : 'IP_ADMIN_' + n);
const ipaSlots = (env) => { const o = []; for (let n = 1; n <= IPA_MAX; n++) if (String(env[ipaName(n)] || '').trim()) o.push(ipaName(n)); return o; };
const ipaFree = (env) => { for (let n = 1; n <= IPA_MAX; n++) if (!String(env[ipaName(n)] || '').trim()) return ipaName(n); return null; };
const ipaClean = (s) => String(s || '').replace(/[^A-Za-z0-9 ._-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);
const ipaRnd = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, '0')).join('');
const ipaBtn = (text, data) => ({ text, callback_data: data });

// (ipadmin4) Cadangan: kalau secret gagal dibuat, IP admin disimpan di DB (admin_state kunci ipdb). Disimpan di DB.
const ipaDbGet = async (env) => { try { const l = JSON.parse((await adminGet(env, 'ipdb')) || '[]'); return Array.isArray(l) ? l.filter((x) => x && x.slot && x.ip) : []; } catch (e) { return []; } };
async function ipaAll(env) {
  const o = [];
  for (const k of ipaSlots(env)) o.push({ slot: k, ip: String(env[k]).trim(), name: (await adminGet(env, 'ipn_' + k)) || 'tanpa nama', src: 'secret' });
  for (const x of await ipaDbGet(env)) if (!o.some((y) => y.slot === x.slot)) o.push({ slot: x.slot, ip: String(x.ip), name: x.name || 'tanpa nama', src: 'db' });
  return o;
}
const ipaFreeIn = (all) => { for (let n = 1; n <= IPA_MAX; n++) if (!all.some((y) => y.slot === ipaName(n))) return ipaName(n); return null; };

async function tgApi(env, method, body) {
  try {
    const r = await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/' + method, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    return r.ok;
  } catch (e) { return false; }
}
const ipaSend = (env, text, rows) => tgApi(env, 'sendMessage', { chat_id: env.ADMINGRAM, text, disable_web_page_preview: true, reply_markup: rows ? { inline_keyboard: rows } : undefined });
const ipaGetP = async (env) => { try { return JSON.parse((await adminGet(env, 'ipp')) || 'null'); } catch (e) { return null; } };
const ipaPutP = (env, p) => adminSet(env, 'ipp', p ? JSON.stringify(p) : '');
const ipaConfirm = (p) => ({
  text: 'Simpan IP Baru?\nIP: ' + p.ip + '\nNama: ' + p.name + '\nJika ya, ' + p.slot + ' dibuat beserta secretnya.',
  rows: [[ipaBtn('Simpan var', 'ip:s:' + p.id), ipaBtn('Batal', 'ip:c:' + p.id)]],
});

// Perintah /cekip: kirim tautan sekali pakai. IP admin dibaca dari perangkat yang membuka tautan (Telegram tidak memberi IP pengirim).
async function ipaCmd(env) {
  const tok = ipaRnd(16);
  await adminSet(env, 'ipt', JSON.stringify({ t: tok, exp: Date.now() + 300000 }));
  const base = 'https://' + (hostOf(env.CUSTDOMAIN) || hostOf(env.DEFDOMAIN) || siteName(env));
  await ipaSend(env, 'Cek IP admin\nBuka tautan ini di perangkat yang mau didaftarkan (PC atau HP). Berlaku 5 menit dan hanya sekali pakai.\n' + base + '/api/ipcheck?t=' + tok);
}

async function handleIpCheck(request, env, ctx, url) {
  const page = (t, s) => new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cek IP</title><p>' + t + '</p>', { status: s || 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', ...SEC } });
  if (request.method !== 'GET') return page('Ditolak.', 405);
  const ua = request.headers.get('User-Agent') || '';
  if (!ua || /bot|crawl|spider|preview|curl|wget|python/i.test(ua)) return page('Ditolak.', 403);
  const t = String(url.searchParams.get('t') || '');
  let st = null;
  try { st = JSON.parse((await adminGet(env, 'ipt')) || 'null'); } catch (e) {}
  if (!st || !/^[a-f0-9]{32}$/.test(t) || st.t !== t || Date.now() > st.exp) return page('Tautan tidak berlaku. Kirim /cekip lagi di Telegram.', 403);
  await adminSet(env, 'ipt', '');
  const ip = request.headers.get('CF-Connecting-IP') || '';
  if (!ip) return page('IP tidak terbaca.', 400);
  ctx.waitUntil(ipaPrompt(env, ip, ua).catch(() => {}));
  return page('Selesai. Lanjutkan di Telegram, halaman ini boleh ditutup.');
}

async function ipaPrompt(env, ip, ua) {
  const kind = /ipad|tablet|mobi|android|iphone/i.test(ua) ? 'ADMIN MOBILE' : 'ADMIN PC';
  const have = await ipaAll(env), labels = [];
  for (const x of have) {
    if (x.ip === ip) { await ipaSend(env, 'IP ini sudah tersimpan sebagai ' + x.name + ' (' + x.slot + (x.src === 'db' ? ', di database' : '') + '). Tidak ada yang perlu disimpan.\nIP: ' + ip); return; }
    labels.push(x.name + ' (' + x.slot + ')');
  }
  const slot = ipaFreeIn(have);
  if (!slot) { await ipaSend(env, 'Slot IP admin penuh (maksimal ' + IPA_MAX + '). Hapus salah satu secret IP_ADMIN di Cloudflare dulu, lalu kirim /cekip lagi.'); return; }
  const p = { id: ipaRnd(4), ip, kind, slot, name: have.length ? '' : kind, step: have.length ? 'pick' : 'ok', exp: Date.now() + 600000 };
  await ipaPutP(env, p);
  if (!have.length) { const c = ipaConfirm(p); await ipaSend(env, c.text + '\nPerangkat terdeteksi: ' + kind, c.rows); return; }
  await ipaSend(env, 'IP berbeda dari yang sudah tersimpan: ' + labels.join(', ') + '.\nIP baru: ' + ip + '\nPerangkat terdeteksi: ' + kind + '\nBuat nama untuk IP ini.', [
    [ipaBtn('ADMIN PC', 'ip:n:' + p.id + ':0'), ipaBtn('ADMIN MOBILE', 'ip:n:' + p.id + ':1')],
    [ipaBtn('Nama lain', 'ip:n:' + p.id + ':2'), ipaBtn('Batal', 'ip:c:' + p.id)],
  ]);
}

// Pesan biasa dari admin saat bot menunggu nama. Mengembalikan true kalau pesan dipakai sebagai nama.
async function ipaNameMsg(m, env) {
  const txt = String(m.text || '').trim();
  if (!txt || m.reply_to_message || txt.charAt(0) === '#') return false;
  const p = await ipaGetP(env);
  if (!p || p.step !== 'name' || Date.now() > p.exp) return false;
  const nm = ipaClean(txt);
  if (!nm) { await ipaSend(env, 'Nama tidak valid. Pakai huruf, angka, spasi, titik, garis bawah, atau strip.'); return true; }
  p.name = nm; p.step = 'ok';
  await ipaPutP(env, p);
  const c = ipaConfirm(p);
  await ipaSend(env, c.text, c.rows);
  return true;
}

async function ipaPutSecret(env, name, value) {
  const out = { ok: [], fail: [] };
  const tok = String(env.DUAL_ANALYTICS || env.CF_API_TOKEN || '').trim();
  if (!tok || !env.CF_ACCOUNT_ID) { out.fail.push('DUAL_ANALYTICS atau CF_ACCOUNT_ID belum di-set'); return out; }
  const ws = String(env.WORKER_NAMES || 'btcfee').split(',').map((s) => s.trim()).filter((s) => /^[A-Za-z0-9_-]{1,63}$/.test(s));
  for (const w of ws) {
    try {
      const r = await fetch('https://api.cloudflare.com/client/v4/accounts/' + env.CF_ACCOUNT_ID + '/workers/scripts/' + w + '/secrets', {
        method: 'PUT',
        headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, text: value, type: 'secret_text' }),
        signal: AbortSignal.timeout(15000),
      });
      if (r.ok) out.ok.push(w);
      else { let msg = ''; try { const j = await r.json(); msg = (j.errors && j.errors[0] && j.errors[0].message) || ''; } catch (e) {} out.fail.push(w + ' (' + r.status + (msg ? ': ' + String(msg).slice(0, 80) : '') + ')'); }
    } catch (e) { out.fail.push(w + ' (tidak merespons)'); }
  }
  return out;
}

async function ipaCallback(cq, env) {
  const d = String(cq.data || '').split(':');
  const target = { chat_id: cq.message.chat.id, message_id: cq.message.message_id };
  const edit = (text, rows) => tgApi(env, 'editMessageText', { ...target, text, reply_markup: { inline_keyboard: rows || [] } });
  await tgApi(env, 'answerCallbackQuery', { callback_query_id: cq.id });
  const p = await ipaGetP(env);
  if (!p || p.id !== d[2] || Date.now() > p.exp) { await edit('Permintaan sudah kedaluwarsa. Kirim /cekip lagi.'); return; }
  if (d[1] === 'c') { await ipaPutP(env, null); await edit('Dibatalkan. Tidak ada yang disimpan.'); return; }
  if (d[1] === 'n') {
    if (d[3] === '2') {
      p.step = 'name'; await ipaPutP(env, p);
      await edit('Ketik nama untuk IP ' + p.ip + ' lalu kirim sebagai pesan biasa (huruf, angka, spasi, maksimal 30 karakter).', [[ipaBtn('Batal', 'ip:c:' + p.id)]]);
      return;
    }
    p.name = d[3] === '1' ? 'ADMIN MOBILE' : 'ADMIN PC'; p.step = 'ok';
    await ipaPutP(env, p);
    const c = ipaConfirm(p);
    await edit(c.text, c.rows);
    return;
  }
  if (d[1] === 's') {
    if (p.step !== 'ok' || !p.name) { await edit('Nama belum diisi. Kirim /cekip lagi.'); return; }
    await ipaPutP(env, null);
    const all = await ipaAll(env);
    let slot = p.slot;
    const ex = all.find((x) => x.slot === slot);
    if (ex && ex.ip !== p.ip) slot = ipaFreeIn(all);
    if (!slot) { await edit('Slot IP admin penuh (maksimal ' + IPA_MAX + ').'); return; }
    const r = await ipaPutSecret(env, slot, p.ip);
    if (!r.ok.length) {
      const nl = (await ipaDbGet(env)).filter((x) => x.slot !== slot && x.ip !== p.ip);
      nl.push({ slot, ip: p.ip, name: p.name });
      await adminSet(env, 'ipdb', JSON.stringify(nl));
      if ((await ipaDbGet(env)).some((x) => x.ip === p.ip)) {
        await edit('✅ Tersimpan di database: ' + slot + ' = ' + p.ip + ' (' + p.name + ').\nSecret Cloudflare gagal dibuat (' + r.fail.join(', ') + '), jadi IP disimpan di database. Kunjungan dari IP ini tidak dihitung di analitik iklan dalam sekitar 1 menit.');
        return;
      }
      await edit('❗ Gagal membuat secret ' + slot + ': ' + r.fail.join(', ') + '\nPastikan token DUAL_ANALYTICS punya izin Workers Scripts Edit. Cara manual: npx wrangler secret put ' + slot + ' --env production, lalu isi dengan ' + p.ip);
      return;
    }
    await adminSet(env, 'ipn_' + slot, p.name);
    await edit('✅ Tersimpan: ' + slot + ' = ' + p.ip + ' (' + p.name + ').\nSecret dibuat di ' + r.ok.join(', ') + '.' + (r.fail.length ? '\nGagal di ' + r.fail.join(', ') + '.' : '') + '\nBerlaku beberapa detik setelah Cloudflare menerapkan secret. Kunjungan dari IP ini tidak dihitung di analitik iklan.');
  }
}

async function handleTg(request, env, ctx) {
  const ok = new Response('ok', { status: 200 });
  try {
    if (!env.TELEGRAM_BOT_TOKEN || !env.ADMINGRAM) return ok;
    if (request.method !== 'POST' || request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== (await tgHex(env))) return new Response('forbidden', { status: 403 });
    const u = await request.json();
    if (u.callback_query) {
      const cq = u.callback_query;
      if (String(cq.message && cq.message.chat && cq.message.chat.id) === String(env.ADMINGRAM)) ctx.waitUntil((/^ip:/.test(String(cq.data || '')) ? ipaCallback(cq, env) : CHAT.callback(cq, env)).catch(() => {}));
      return ok;
    }
    const m = u.message;
    if (!m || String(m.chat && m.chat.id) !== String(env.ADMINGRAM)) return ok;
    const cmd = String(m.text || '').trim().split(/\s+/)[0].split('@')[0].toLowerCase();
    if (cmd === '/stats') ctx.waitUntil(quotaReport(env, Date.now()).then((t) => adminSend(env, t)).catch(() => {}));
    else if (cmd === '/start' || cmd === '/help') ctx.waitUntil(adminSend(env, 'Perintah:\n/stats - statistik kuota Worker, database, dan iklan saat ini.\n\nChat pengunjung: balas (reply) pesan 💬 dari pengunjung, atau tulis: #kode pesan\n/clear - hapus sesi chat (reply pesan chat, atau /clear #kode)\n/chatsetting - atur chat Online/Offline\n/cekip - daftarkan IP admin (IP_ADMIN) supaya kunjungan admin tidak dihitung di analitik iklan').catch(() => {}));
    else if (cmd === '/cekip') ctx.waitUntil(ipaCmd(env).catch(() => {}));
    else if (cmd === '/clear') ctx.waitUntil(CHAT.clear(m, env).catch(() => {}));
    else if (cmd === '/lndebug') ctx.waitUntil(lnDebugArm(env).catch(() => {})); else if (cmd === '/chatsetting' || cmd === '/setting') ctx.waitUntil(CHAT.menu(env).catch(() => {}));
    else if (m.text && cmd.charAt(0) !== '/') ctx.waitUntil(ipaNameMsg(m, env).then((used) => (used ? null : CHAT.admin(m, env))).catch(() => {}));
  } catch (e) {}
  return ok;
}

// Daftar command yang muncul saat admin mengetik "/" di Telegram (hanya untuk chat admin).
const TG_COMMANDS = [
  { command: 'stats', description: 'Statistik kuota Worker, database, dan iklan' },
  { command: 'chatsetting', description: 'Atur chat Online / Offline' },
  { command: 'clear', description: 'Hapus sesi chat (reply pesan atau /clear #kode)' },
  { command: 'lndebug', description: 'Tes laporan error Lightning' },
  { command: 'cekip', description: 'Daftarkan IP admin (tidak dihitung di analitik iklan)' },
  { command: 'help', description: 'Daftar perintah' },
];
async function ensureCommands(env) {
  try {
    const sig = JSON.stringify(TG_COMMANDS);
    if ((await adminGet(env, 'tgcmd1')) === sig) return;
    const r = await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/setMyCommands', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ commands: TG_COMMANDS, scope: { type: 'chat', chat_id: env.ADMINGRAM } }),
      signal: AbortSignal.timeout(8000),
    });
    if (r.ok) await adminSet(env, 'tgcmd1', sig);
  } catch (e) {}
}

async function ensureWebhook(env) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.ADMINGRAM) return;
  const want = 'https://' + (hostOf(env.CUSTDOMAIN) || hostOf(env.DEFDOMAIN) || siteName(env)) + '/api/tg';
  try { await db(env).prepare('CREATE TABLE IF NOT EXISTS admin_state (k TEXT PRIMARY KEY, v TEXT)').run(); } catch (e) { return; }
  if (await adminGet(env, env.TG_WEBHOOK_SECRET ? 'tgwh3' : 'tgwh2')) return ensureCommands(env);
  const r = await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/setWebhook', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: want, secret_token: await tgHex(env), allowed_updates: ['message', 'callback_query'], drop_pending_updates: true }),
    signal: AbortSignal.timeout(8000),
  });
  if (r.ok) await adminSet(env, env.TG_WEBHOOK_SECRET ? 'tgwh3' : 'tgwh2', want);
  await ensureCommands(env);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    const cust = hostOf(env.CUSTDOMAIN), def = hostOf(env.DEFDOMAIN);
    const reqHost = url.hostname.toLowerCase();
    if (cust && ((def && cust !== def && reqHost === def) || reqHost === 'www.' + cust)) {
      return Response.redirect('https://' + cust + url.pathname + url.search, request.method === 'GET' || request.method === 'HEAD' ? 301 : 308);
    }

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...SEC, Allow: 'GET, HEAD, POST' } });

    if (url.pathname.replace(/\/+$/, '') === '/adsmanager') return ADS.page();
    if (url.pathname.indexOf('/api/adm/') === 0) return ADS.admin(request, env, ctx, url);
    if (url.pathname === '/api/promo' && request.method === 'GET') return ADS.promo(env, ctx, url);
    if (url.pathname === '/api/ads/t' && request.method === 'POST') return ADS.track(request, env, ctx, url);
    if (url.pathname === '/api/ads/v' && request.method === 'POST') return ADS.visit(request, env, ctx, url);

    if (url.pathname === '/.well-known/security.txt' && (request.method === 'GET' || request.method === 'HEAD')) {
      const sb = seoBase(env, url);
      return new Response(request.method === 'HEAD' ? null : 'Contact: ' + sb + '/contact\nExpires: ' + new Date(Date.now() + 300 * 864e5).toISOString() + '\nPreferred-Languages: id, en\nCanonical: ' + sb + '/.well-known/security.txt\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=86400', ...SEC } });
    }

    if (url.pathname === '/ads.txt') {
      const c = (await ADS.adsense(env)).client;
      return new Response(c ? 'google.com, ' + c.slice(3) + ', DIRECT, f08c47fec0942fa0\n' : 'not found\n', { status: c ? 200 : 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=300', ...SEC } });
    }
    if (url.pathname === '/robots.txt') {
      return new Response('User-agent: Twitterbot\nDisallow:\n\nUser-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ' + seoBase(env, url) + '/sitemap.xml\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=86400' } });
    }

    if (url.pathname === '/sitemap.xml' && (request.method === 'GET' || request.method === 'HEAD')) {
      return new Response(request.method === 'HEAD' ? null : sitemapXml(seoBase(env, url)), { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600', ...SEC } });
    }

    if (url.pathname.indexOf('/asset/') === 0 && (request.method === 'GET' || request.method === 'HEAD')) return handleAsset(request, env, ctx, url);
    if (url.pathname === '/api/share' && request.method === 'POST') return handleShareUpload(request, env, url);
    if (url.pathname.indexOf('/s/') === 0 && (request.method === 'GET' || request.method === 'HEAD')) return handleShareView(request, env, ctx, url);
    if (url.pathname === '/api/tg') return handleTg(request, env, ctx);
    if (url.pathname === '/api/ipcheck') return handleIpCheck(request, env, ctx, url);
    if (url.pathname === '/api/lnfail' && request.method === 'POST') return handleLnFail(request, env, ctx);
    if (url.pathname === '/api/raffle/bot' && request.method === 'POST') return raffleBot(request, env, ctx, url);
    if (url.pathname === '/api/raffle/account') return raffleAccount(request, env, url, verifyTurnstile);
    if (url.pathname === '/raffle/akun' && request.method === 'GET') return raffleAccountPage(env);
    if (url.pathname === '/api/contact') return handleContact(request, env, url);
    if (url.pathname === '/api/chat/start') return CHAT.start(request, env, url);
    if (url.pathname === '/api/chat/send') return CHAT.send(request, env, url);
    if (url.pathname === '/api/chat/end') return CHAT.end(request, env, url);
    if (url.pathname === '/api/chat/status') return CHAT.status(request, env);
    if (url.pathname === '/api/chat/poll') return CHAT.poll(request, env, url);

    if (url.pathname.indexOf('/api/') === 0) {
      if (request.method !== 'GET' && request.method !== 'HEAD') return json({ error: 'method_not_allowed' }, 405);
      if (apiLimited(request.headers.get('CF-Connecting-IP') || 'unknown')) return json({ error: 'rate_limited' }, 429, RL_HEADERS);
      if (url.pathname.indexOf('/api/m/') === 0) return handleProxy(request, ctx, url, env);
      if (url.pathname === '/api/time') return json({ t: Date.now() }, 200, { 'Cache-Control': 'no-store' });
      if (url.pathname === '/api/raffle/post') return rafflePost(request, env, ctx, url);
      if (url.pathname === '/api/all') return handleAll(request, env, ctx, url);
      if (url.pathname === '/api/history') return handleHistory(request, env, ctx, url);
      if (url.pathname === '/api/heat') return handleHeat(request, env, ctx, url);
      if (url.pathname === '/api/rates') return handleRates(request, env, ctx, url);
      if (url.pathname === '/api/knowledge') return json(url.searchParams.get('lang') === 'ID' ? KB_ID : KB_EN, 200, { 'Cache-Control': 'public, max-age=3600' });
      if (url.pathname === '/api/fxh') return handleFxHistory(ctx, url);
      if (url.pathname === '/api/miners') return handleMiners(request, env, ctx, url);
      return json({ error: 'not_found' }, 404);
    }

    if (url.pathname.replace(/\/+$/, '') === '/learn') return Response.redirect(url.origin + '/knowledge' + url.search, 301);
    if ((request.method === 'GET' || request.method === 'HEAD') && url.pathname.replace(/\/+$/, '') === '/kontak') return Response.redirect(url.origin + '/contact' + url.search, 301);

    const dyn = dynRoute(url.pathname);
    if ((request.method === 'GET' || request.method === 'HEAD') && (dyn || Object.prototype.hasOwnProperty.call(SEO_PAGES, seoPath(url.pathname)))) {
      if (seoPath(url.pathname) !== url.pathname) return Response.redirect(url.origin + seoPath(url.pathname) + url.search, 301);
      const lg = pickLang(request, url);
      const [bd, co, ad] = await Promise.all([bootData(env), Promise.race([CHAT.online(env), sleep(300).then(() => true)]), ADS.adsense(env)]);
      const res = pageResponse(env, bd, lg, url.pathname, seoBase(env, url), request.cf && request.cf.country, co, ad && ad.client);
      if (dyn) res.headers.set('X-Robots-Tag', 'noindex, follow');
      if (url.searchParams.get('lang')) res.headers.append('Set-Cookie', 'lang=' + lg + '; Path=/; Max-Age=31536000; SameSite=Lax; Secure');
      return res;
    }
    return json({ error: 'not_found' }, 404);
  },

  async scheduled(event, env, ctx) {
    ctx.waitUntil((async () => {
      const min = new Date(event.scheduledTime).getUTCMinutes();
      await refreshFees(env);
      if (min % 5 === 0) await refreshRates(env);
      if (min === 0) await aggHeat(env, event.scheduledTime);
      if (min === 0) await pruneHistory(env, Math.floor(Date.now() / 1000));
      if (min === 0) await pruneShare(env);
    })());
    ctx.waitUntil(raffleHarvest(env).catch(() => {}));
    if (new Date(event.scheduledTime).getUTCMinutes() % 10 === 0) {
      ctx.waitUntil(monitorQuota(env, event.scheduledTime).catch(() => {}));
      ctx.waitUntil(ensureWebhook(env).catch(() => {}));
      ctx.waitUntil(CHAT.remind(env).catch(() => {}));
      ctx.waitUntil(watchSitekey(env).catch(() => {}));
    }
  },
};
