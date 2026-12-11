import PAGE from './page.html';
import LANGS from '../lang/index.js';
import KB_EN from '../lang/Knowledge_Base_EN.js';
import KB_ID from '../lang/Knowledge_Base_ID.js';

const db = (env) => env.stagingconnect || env.connecttodb;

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

function raceBases(path, check, rank) {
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
      let out = null, timer;
      const ctrl = new AbortController();
      ctrls.push(ctrl);
      try {
        if (i > 0) await sleep(i * MIRROR_STAGGER_MS);
        if (done) return;
        timer = setTimeout(() => ctrl.abort(), 5000);
        const res = await fetch(b + path, { headers: { 'User-Agent': UA, Accept: 'application/json, text/plain' }, signal: ctrl.signal });
        if (res.status === 404 || res.status === 400) { finish({ status: res.status }); return; }
        if (res.ok) {
          const body = await res.text();
          if (body.length <= 4000000 && (!check || check(body))) out = { status: 200, body, source: b.replace('https://', '') };
        }
      } catch (e) {
      } finally {
        clearTimeout(timer);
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
const ROUTES = [
  { re: /^\/mempool$/, ttl: 15 },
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
  { re: /^\/v1\/mining\/blocks\/rewards\/1m$/, ttl: 600 },
  { re: /^\/v1\/mining\/blocks\/fee-rates\/1m$/, ttl: 900 },
  { re: /^\/v1\/mining\/blocks\/sizes-weights\/1m$/, ttl: 900 },
  { re: /^\/v1\/mining\/blocks\/predictions\/1m$/, ttl: 900 },
  { re: /^\/v1\/lightning\/statistics\/3m$/, ttl: 900 },
  { re: /^\/v1\/lightning\/statistics\/latest$/, ttl: 600 },
  { re: /^\/v1\/lightning\/nodes\/isp-ranking$/, ttl: 1800 },
  { re: /^\/v1\/lightning\/nodes\/countries$/, ttl: 1800 },
  { re: new RegExp('^/address/' + ADDR + '$'), lookup: true },
  { re: new RegExp('^/address/' + ADDR + '/txs$'), lookup: true },
  { re: new RegExp('^/tx/' + HEX64 + '$'), lookup: true },
  { re: new RegExp('^/tx/' + HEX64 + '/outspends$'), ttl: 60, lookup: true },
  { re: new RegExp('^/block/' + HEX64 + '$'), lookup: true },
  { re: /^\/block-height\/\d{1,7}$/, lookup: true, text: true },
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
const lookupLimited = (ip) => hitLimited(lookupHits, ip, 60000, 30);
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

async function handleProxy(request, ctx, url) {
  const path = url.pathname.slice('/api/m'.length);
  const rule = ROUTES.find((r) => r.re.test(path));
  if (!rule) return json({ error: 'not_found' }, 404);

  if (rule.lookup) {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (lookupLimited(ip)) return json({ error: 'rate_limited' }, 429, RL_HEADERS);
  }

  const produce = async () => {
    const r = await raceBases('/api' + path, rule.text ? null : isJson, rule.rank);
    if (r && r.status === 404) return json({ error: 'not_found' }, 404, { 'Cache-Control': 'no-store' });
    if (!r || r.status !== 200) return json({ error: 'upstream_unavailable' }, 502, { 'Cache-Control': 'no-store' });
    return new Response(r.body, {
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
  return swr(ctx, new Request(url.origin + '/api/m' + path), rule.ttl, produce, rule.maxStale);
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
  const text = 'Pesan baru dari ' + site + '\n\nNama : ' + name + '\nEmail: ' + email + '\n\n' + message;
  try {
    const res = await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }),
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
    title: 'Mempool.my.id – Bitcoin Explorer, Mempool Stats & BTC Converter',
    desc: 'Explore the Bitcoin network with real-time mempool fees, mining statistics, on-chain analytics, Lightning Network data, blockchain explorer, BTC converter, and Bitcoin transaction calculators.',
  },
  '/fee': {
    k: 'fee',
    title: 'Bitcoin Transaction Fee & Mempool Statistics – Live BTC Fees',
    desc: 'Monitor current Bitcoin transaction fees and live mempool statistics. Compare BTC fee estimates across priority levels, track pending transactions, mempool size, and network congestion.',
  },
  '/mining': {
    k: 'mining',
    title: 'Bitcoin Mining Statistics – Mined Blocks & Mining Pools',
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
    title: 'Bitcoin Explorer – Search BTC Transactions, Blocks & Addresses',
    desc: 'Explore the Bitcoin blockchain with a powerful BTC explorer. Search Bitcoin addresses, transaction IDs (TXID), and block hashes to inspect transaction details, balances, confirmations, and block data.',
  },
  '/converter': {
    k: 'konverter',
    title: 'Bitcoin Converter – BTC to Fiat, Exchange Rates & Calculator',
    desc: 'Convert Bitcoin (BTC) to satoshi and other BTC units, calculate Bitcoin transaction amounts, and check BTC exchange rates against USD, IDR, EUR, GBP, JPY, and 25+ fiat currencies. Calculate fiat-to-fiat exchange rates with ease.',
  },
  '/about': {
    k: 'about',
    title: 'About Mempool.my.id – Bitcoin Explorer & Analytics Platform',
    desc: 'Learn about Mempool.my.id, a Bitcoin explorer and analytics platform delivering real-time mempool fees, mining statistics, on-chain data, Lightning Network metrics, and BTC conversion tools.',
  },
  '/source': {
    k: 'source',
    title: 'Data Sources & Reliability – Mempool.my.id',
    desc: 'Review the public data providers, fallback sources, and update intervals behind Mempool.my.id: mempool, mining, Lightning Network, BTC price, and exchange rate data.',
  },
  '/knowledge': {
    k: 'learn',
    title: 'Knowledge Base – Mempool.my.id',
    desc: 'Reference for Bitcoin terminology, including mempool, fee rate, blocks, mining, halving and the Lightning Network.',
  },
  '/contact': {
    k: 'contact',
    title: 'Contact Mempool.my.id – Feedback & Support',
    desc: 'Send questions, feedback, data corrections, or partnership inquiries to the Mempool.my.id team.',
  },
};
const SITE_DESC = 'Mempool.my.id is a comprehensive Bitcoin explorer and analytics platform alternatives providing real-time mempool fee estimates, mining statistics, on-chain data, Lightning Network statistics, blockchain exploration, BTC unit conversion, fiat exchange rates, and Bitcoin transaction calculators.';

function seoPath(p) { return p.length > 1 ? p.replace(/\/+$/, '') || '/' : p; }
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
  let out = '', i = 0, sp = false;
  const last = () => out.charCodeAt(out.length - 1);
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
      const l = out ? out[out.length - 1] : '';
      if (l && '{};,>~:('.indexOf(l) < 0 && '{};,>~)!'.indexOf(c) < 0) out += ' ';
      sp = false;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && src[j] !== c) { if (src[j] === '\\') j++; j++; }
      out += src.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    if (c === '(' && /url$/i.test(out) && !/^\s*["']/.test(src.slice(i + 1, i + 8))) {
      const e = src.indexOf(')', i);
      const end = e < 0 ? n : e + 1;
      out += '(' + src.slice(i + 1, end - 1).trim() + ')';
      i = end;
      continue;
    }
    if (c === '}' && out[out.length - 1] === ';') out = out.slice(0, -1);
    out += c;
    i++;
  }
  return out.trim();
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
const SUB_RE = /__(?:LANG|SEO_MAP|SEO_LD|SEO_TITLE|SEO_DESC|SEO_URL|SEO_IMG|HTML_LANG|NONCE|BOOT|SITE_NAME|SITEKEY|REPO_LINK|GEO)__/g;

function pageResponse(env, boot, lang, pth, base, cc) {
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
  const SP = SEO_PAGES[seoPath(pth || '/')] || SEO_PAGES['/'];
  const SB = base || 'https://' + (hostOf(env.CUSTDOMAIN) || 'mempool.my.id');
  const seoUrl = (p) => SB + (p === '/' ? '/' : p);
  const seoMap = {};
  for (const p of Object.keys(SEO_PAGES)) seoMap[SEO_PAGES[p].k] = { t: SEO_PAGES[p].title, d: SEO_PAGES[p].desc, u: seoUrl(p) };
  const SJ = JSON.stringify(seoMap).replace(/</g, '\\u003c');
  const LDJ = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Mempool.my.id', url: SB + '/', description: SITE_DESC }).replace(/</g, '\\u003c');
  subs.__LANG__ = LJ;
  subs.__SEO_MAP__ = SJ;
  subs.__SEO_LD__ = LDJ;
  subs.__SEO_TITLE__ = escAttr(SP.title);
  subs.__SEO_DESC__ = escAttr(SP.desc);
  subs.__SEO_URL__ = escAttr(seoUrl(seoPath(pth || '/')));
  subs.__SEO_IMG__ = escAttr(SB + '/asset/banner');
  subs.__HTML_LANG__ = escAttr(String(LD.meta.code).toLowerCase());
  subs.__NONCE__ = nonce;
  subs.__BOOT__ = JSON.stringify(boot || null).replace(/</g, '\\u003c');
  subs.__SITE_NAME__ = escAttr(name);
  subs.__SITEKEY__ = key;
  subs.__GEO__ = String(cc || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
  subs.__REPO_LINK__ = repo ? '<a href="' + escAttr(repo) + '" target="_blank" rel="noopener noreferrer">GitHub</a>' : '';
  let html = PAGE_MIN.replace(SUB_RE, (m) => subs[m]);
  for (const K of ['Explorer Bitcoin: fee, mempool, block, mining dan Lightning.', 'Halaman ini membutuhkan JavaScript untuk menampilkan data live.']) {
    if (LD.strings && LD.strings[K]) html = html.split(K).join(escAttr(LD.strings[K]));
  }
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'nonce-" + nonce + "' https://challenges.cloudflare.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "connect-src 'self' https://api.exchange.coinbase.com wss://mempool.space",
    'frame-src https://challenges.cloudflare.com',
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
      'Vary': 'Cookie, Accept-Language',
      'Content-Security-Policy': csp,
      'Strict-Transport-Security': 'max-age=31536000',
      'X-Frame-Options': 'DENY',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
      ...SEC,
    },
  });
}

const QUOTA_LEVELS = [50, 75, 90, 95, 99];
const WIB = 7 * 3600 * 1000;

async function cfGql(env, query, variables) {
  const r = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.CF_API_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(8000),
  });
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
      try { await adminSend(env, '❗ Pemantauan kuota ' + site + ' gagal dijalankan: ' + String(e && e.message || e).slice(0, 180) + '\nPeriksa secret CF_API_TOKEN (izin: Account Analytics Read) dan CF_ACCOUNT_ID.'); } catch (x) {}
    }
  }
}

const SITEMAP_STATIC_LASTMOD = '2026-12-10';
const SITEMAP_META = {
  home: ['hourly', '1.0', 1],
  fee: ['hourly', '0.9', 1],
  mining: ['hourly', '0.9', 1],
  'stats-non': ['daily', '0.8', 1],
  'stats-ln': ['daily', '0.8', 1],
  explorer: ['weekly', '0.8', 0],
  konverter: ['weekly', '0.7', 0],
  about: ['monthly', '0.5', 0],
  source: ['monthly', '0.5', 0],
  learn: ['monthly', '0.6', 0],
  contact: ['monthly', '0.4', 0],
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

// === ADSMANAGER ===
const PSLOTS = { top: [728, 90], hp: [320, 100], mid: [970, 250], bot: [468, 60] };
const sha = async (s) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))), (b) => b.toString(16).padStart(2, '0')).join('');
const rnd = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, '0')).join('');
const same = async (a, b) => { const x = await sha(a), y = await sha(b); let d = 0; for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i); return d === 0; };
const NOSTORE = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const reply = (o, s, h) => json(o, s || 200, { ...NOSTORE, ...h });

async function handlePromo(env, ctx, url) {
  const key = new Request(url.origin + '/api/promo');
  const hit = await caches.default.match(key);
  if (hit) return hit;
  let rows = [];
  try { rows = (await db(env).prepare('SELECT slot, img, link, alt FROM promo').all()).results || []; } catch (e) {}
  const res = json({ rows }, 200, { 'Cache-Control': 'public, max-age=300' });
  ctx.waitUntil(caches.default.put(key, res.clone()));
  return res;
}

async function handleAdm(request, env, ctx, url) {
  const act = url.pathname.slice('/api/adm/'.length), d = db(env), now = Math.floor(Date.now() / 1000);
  if (!env.ADSADMIN || !env.ADSSANDI || !env.ADMINGRAM || !env.TELEGRAM_BOT_TOKEN) return reply({ error: 'Secret belum lengkap' }, 500);
  if (request.method !== 'POST' || request.headers.get('Origin') !== url.origin || !/^application\/json\b/i.test(request.headers.get('Content-Type') || '')) return reply({ error: 'Ditolak' }, 403);
  let b;
  try { const raw = await request.text(); if (raw.length > 300000) return reply({ error: 'Terlalu besar' }, 413); b = JSON.parse(raw) || {}; } catch (e) { return reply({ error: 'Data salah' }, 400); }
  await d.batch([
    d.prepare('CREATE TABLE IF NOT EXISTS adm_kv (k TEXT PRIMARY KEY, v TEXT, n INTEGER, exp INTEGER)'),
    d.prepare('CREATE TABLE IF NOT EXISTS promo (slot TEXT PRIMARY KEY, img TEXT, link TEXT, alt TEXT)'),
  ]);
  const put = (k, v, ttl) => d.prepare('INSERT OR REPLACE INTO adm_kv (k, v, n, exp) VALUES (?, ?, 0, ?)').bind(k, v, now + ttl).run();

  if (act === 'login') {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const t = await d.prepare('INSERT INTO adm_kv (k, v, n, exp) VALUES (?1, \'\', 1, ?2) ON CONFLICT(k) DO UPDATE SET n = CASE WHEN exp < ?3 THEN 1 ELSE n + 1 END, exp = CASE WHEN exp < ?3 THEN ?2 ELSE exp END RETURNING n').bind('f:' + ip, now + 900, now).first();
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
  if (act === 'logout') { await d.prepare('DELETE FROM adm_kv WHERE k = ?').bind(sk).run(); return reply({ ok: true }); }
  if (act === 'list') return reply({ rows: (await d.prepare('SELECT slot, img, link, alt FROM promo').all()).results || [] });
  if (act === 'save' || act === 'delete') {
    if (!Object.prototype.hasOwnProperty.call(PSLOTS, b.slot)) return reply({ error: 'Slot salah' }, 400);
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

const ADM_HTML = String.raw`<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Ads Manager</title>
<style nonce="N">:root{color-scheme:light dark}body{font:14px/1.5 system-ui,sans-serif;max-width:560px;margin:32px auto;padding:0 16px}input,button{font:inherit;padding:9px;margin:4px 0;width:100%;box-sizing:border-box}button{background:#6d4bd8;color:#fff;border:0;border-radius:6px;cursor:pointer}fieldset{margin:14px 0;border-radius:8px}img{max-width:100%}dialog{border-radius:10px;width:280px}[hidden]{display:none}.lhd .lsr{display:flex;flex-wrap:nowrap;align-items:center;gap:10px;width:auto}
.lhd .lsr input{flex:0 1 300px;width:300px;min-width:0;height:40px;box-sizing:border-box;margin:0;padding:0 14px}
.lhd .lsr .ltool{display:flex;flex:none;gap:10px;margin:0}
.lhd .lsr .ltool button{height:40px;box-sizing:border-box;margin:0;padding:0 16px;font-family:inherit;font-size:13px;font-weight:600;line-height:1;white-space:nowrap}
@media(max-width:700px){.lhd .lsr{flex-wrap:wrap;width:100%}.lhd .lsr input{flex:1 1 100%;width:100%}.lhd .lsr .ltool{width:100%}.lhd .lsr .ltool button{flex:1}}
</style></head><body>
<h2>Ads Manager</h2><p id="msg" role="status"></p>
<form id="lf"><input id="u" placeholder="Username" autocomplete="username" required><input id="p" type="password" placeholder="Password" autocomplete="current-password" required><button>Masuk</button></form>
<dialog id="dg"><form id="vf"><b>Kode verifikasi Telegram</b><input id="code" inputmode="numeric" maxlength="6" required><button>Verifikasi</button><small id="dm"></small></form></dialog>
<div id="adm" hidden><div id="list"></div><button id="out">Keluar</button></div>
<script nonce="N">
const S={top:'Header 728x90 (di HP otomatis mengecil)'};
const $=i=>document.getElementById(i);let cid='';
const api=async(a,b)=>{const r=await fetch('/api/adm/'+a,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b||{})});const j=await r.json();if(!r.ok)throw new Error(j.error);return j;};
const say=t=>{$('msg').textContent=t;};
const el=(t,p)=>Object.assign(document.createElement(t),p);
async function load(){const j=await api('list');$('lf').hidden=true;$('adm').hidden=false;$('list').textContent='';
for(const k in S){const c=j.rows.find(x=>x.slot===k)||{};const f=el('fieldset');f.append(el('legend',{textContent:S[k]}));
if(c.img)f.append(el('img',{src:c.img,alt:''}));
const file=el('input',{type:'file',accept:'image/png,image/jpeg,image/gif,image/webp'}),link=el('input',{placeholder:'https://link-tujuan',value:c.link||''}),alt=el('input',{placeholder:'Keterangan',value:c.alt||''}),ok=el('button',{textContent:'Simpan'}),rm=el('button',{textContent:'Hapus'});
ok.onclick=async()=>{try{let img=c.img;const x=file.files[0];if(x)img=await new Promise(res=>{const r=new FileReader();r.onload=()=>res(r.result);r.readAsDataURL(x);});await api('save',{slot:k,img:img,link:link.value,alt:alt.value});await load();say('Tersimpan. Tampil di web maksimal 5 menit.');}catch(e){say(e.message);}};
rm.onclick=async()=>{try{await api('delete',{slot:k});await load();say('Dihapus');}catch(e){say(e.message);}};
f.append(file,link,alt,ok,rm);$('list').append(f);}}
$('lf').onsubmit=async e=>{e.preventDefault();try{cid=(await api('login',{u:$('u').value,p:$('p').value})).id;$('p').value='';say('');$('dg').showModal();}catch(x){say(x.message);}};
$('vf').onsubmit=async e=>{e.preventDefault();try{await api('verify',{id:cid,code:$('code').value});$('dg').close();await load();}catch(x){$('dm').textContent=x.message;}};
$('out').onclick=async()=>{await api('logout');location.reload();};
load().catch(()=>{});
</script></body></html>`;

function admPage() {
  const n = btoa(String.fromCharCode.apply(null, crypto.getRandomValues(new Uint8Array(16))));
  return new Response(ADM_HTML.split('nonce="N"').join('nonce="' + n + '"'), { headers: { ...SEC, ...NOSTORE, 'Content-Type': 'text/html; charset=utf-8', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': "default-src 'none'; script-src 'nonce-" + n + "'; style-src 'nonce-" + n + "'; img-src data:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'" } });
}

const SHARE_MAX = 250000;
const SHARE_DAY = 100;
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
  const buf = new Uint8Array(await request.arrayBuffer());
  if (buf.length > SHARE_MAX) return json({ error: 'too_large' }, 413);
  if (buf.length < 100 || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) return json({ error: 'bad_image' }, 400);
  const path = url.searchParams.get('p');
  if (!Object.prototype.hasOwnProperty.call(SEO_PAGES, path)) return json({ error: 'bad_page' }, 400);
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
    '<meta property="og:image" content="' + img + '"><meta property="og:image:secure_url" content="' + img + '"><meta name="twitter:image:alt" content="' + title + '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/jpeg">' +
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

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    const cust = hostOf(env.CUSTDOMAIN), def = hostOf(env.DEFDOMAIN);
    const reqHost = url.hostname.toLowerCase();
    if (cust && ((def && cust !== def && reqHost === def) || reqHost === 'www.' + cust)) {
      return Response.redirect('https://' + cust + url.pathname + url.search, request.method === 'GET' || request.method === 'HEAD' ? 301 : 308);
    }

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...SEC, Allow: 'GET, HEAD, POST' } });

    if (url.pathname.replace(/\/+$/, '') === '/adsmanager') return admPage();
    if (url.pathname.indexOf('/api/adm/') === 0) return handleAdm(request, env, ctx, url);
    if (url.pathname === '/api/promo' && request.method === 'GET') return handlePromo(env, ctx, url);

    if (url.pathname === '/robots.txt') {
      return new Response('User-agent: Twitterbot\nDisallow:\n\nUser-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ' + seoBase(env, url) + '/sitemap.xml\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=86400' } });
    }

    if (url.pathname === '/sitemap.xml' && (request.method === 'GET' || request.method === 'HEAD')) {
      return new Response(request.method === 'HEAD' ? null : sitemapXml(seoBase(env, url)), { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600', ...SEC } });
    }

    if (url.pathname.indexOf('/asset/') === 0 && (request.method === 'GET' || request.method === 'HEAD')) return handleAsset(request, env, ctx, url);
    if (url.pathname === '/api/share' && request.method === 'POST') return handleShareUpload(request, env, url);
    if (url.pathname.indexOf('/s/') === 0 && (request.method === 'GET' || request.method === 'HEAD')) return handleShareView(request, env, ctx, url);
    if (url.pathname === '/api/contact') return handleContact(request, env, url);

    if (url.pathname.indexOf('/api/') === 0) {
      if (request.method !== 'GET' && request.method !== 'HEAD') return json({ error: 'method_not_allowed' }, 405);
      if (apiLimited(request.headers.get('CF-Connecting-IP') || 'unknown')) return json({ error: 'rate_limited' }, 429, RL_HEADERS);
      if (url.pathname.indexOf('/api/m/') === 0) return handleProxy(request, ctx, url);
      if (url.pathname === '/api/time') return json({ t: Date.now() }, 200, { 'Cache-Control': 'no-store' });
      if (url.pathname === '/api/all') return handleAll(request, env, ctx, url);
      if (url.pathname === '/api/history') return handleHistory(request, env, ctx, url);
      if (url.pathname === '/api/rates') return handleRates(request, env, ctx, url);
      if (url.pathname === '/api/knowledge') return json(url.searchParams.get('lang') === 'ID' ? KB_ID : KB_EN, 200, { 'Cache-Control': 'public, max-age=3600' });
      if (url.pathname === '/api/miners') return handleMiners(request, env, ctx, url);
      return json({ error: 'not_found' }, 404);
    }

    if (url.pathname.replace(/\/+$/, '') === '/learn') return Response.redirect(url.origin + '/knowledge' + url.search, 301);
    if ((request.method === 'GET' || request.method === 'HEAD') && url.pathname.replace(/\/+$/, '') === '/kontak') return Response.redirect(url.origin + '/contact' + url.search, 301);

    if ((request.method === 'GET' || request.method === 'HEAD') && Object.prototype.hasOwnProperty.call(SEO_PAGES, seoPath(url.pathname))) {
      if (seoPath(url.pathname) !== url.pathname) return Response.redirect(url.origin + seoPath(url.pathname) + url.search, 301);
      const lg = pickLang(request, url);
      const res = pageResponse(env, await bootData(env), lg, url.pathname, seoBase(env, url), request.cf && request.cf.country);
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
      if (min === 0) await pruneHistory(env, Math.floor(Date.now() / 1000));
      if (min === 0) await pruneShare(env);
    })());
    if (new Date(event.scheduledTime).getUTCMinutes() % 10 === 0) ctx.waitUntil(monitorQuota(env, event.scheduledTime).catch(() => {}));
  },
};
