// Pembaca postingan publik untuk bukti pengumuman raffle (/api/raffle/post).
// Worker hanya membaca postingan dari host yang terdaftar di PLATFORMS, menyusun URL final sendiri,
// menolak redirect ke host lain, membatasi ukuran dan waktu, serta memberi jeda 1 detik per host.
// Tidak ada database, tidak ada penyimpanan IP (pembatas hanya di memori), tidak ada layanan penyimpanan luar.
// Setiap platform punya adapter sendiri. Forum SMF memakai mesin parser yang sama dengan beberapa varian template.
// Zona waktu forum tidak pernah diasumsikan. Isi variable RAFFLE_FORUM_TZ di Worker hanya setelah zona waktunya dibuktikan.
// Contoh isi variable (JSON) {"bitcointalk.org":"+00:00"}. Tanpa itu, waktu tanpa zona hasilnya NEEDS REVIEW.

const UA = 'Mozilla/5.0 (compatible; MempoolMyIdRaffleCheck/1.0; +https://mempool.my.id)';
const MAX_BYTES = 1500000, TIMEOUT_MS = 8000, GAP_MS = 1000, CACHE_TTL = 90, MAX_REDIR = 3, MAX_CONTENT = 60000, MAX_URL = 400;
const SMF_PATHS = ['/index.php', '/forum/index.php'];

// host = nama host yang boleh dibaca, canon = host yang dipakai untuk menyusun URL final
const PLATFORMS = {
  bitcointalk: { kind: 'smf', canon: 'bitcointalk.org', hosts: ['bitcointalk.org', 'www.bitcointalk.org'] },
  altcoinstalks: { kind: 'smf', canon: 'www.altcoinstalks.com', hosts: ['altcoinstalks.com', 'www.altcoinstalks.com'] },
  welifecrypto: { kind: 'smf', canon: 'welifecrypto.com', hosts: ['welifecrypto.com', 'www.welifecrypto.com'] },
  telegram: { kind: 'telegram', canon: 't.me', hosts: ['t.me', 'telegram.me'] },
};
// Arsip independen untuk BitcoinTalk. Dikosongkan sengaja. Isi hanya setelah pola URL arsipnya diperiksa langsung.
// Bentuk isi { name, host, build(topic, msg) -> url, match(html, topic, msg) -> boolean }
const ARCHIVES = [];

const hits = new Map();
const lastAt = new Map();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const HDR = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cross-Origin-Resource-Policy': 'same-origin' };
const out = (data, status) => new Response(JSON.stringify(data), { status: status || 200, headers: HDR });
const fail = (code) => ({ ok: false, code });

// Pembatas di memori saja. Kunci IP tidak pernah ditulis ke penyimpanan mana pun.
function limited(ip) {
  const now = Date.now(), arr = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (arr.length >= 20) { hits.set(ip, arr); return true; }
  arr.push(now); hits.delete(ip); hits.set(ip, arr);
  while (hits.size > 2000) hits.delete(hits.keys().next().value);
  return false;
}

function platformOf(host) {
  for (const k of Object.keys(PLATFORMS)) if (PLATFORMS[k].hosts.indexOf(host) >= 0) return k;
  return '';
}

// URL Detector. Mengubah URL dari pengguna menjadi permintaan yang disusun sendiri oleh Worker.
function detect(raw) {
  if (typeof raw !== 'string' || !raw || raw.length > MAX_URL) return fail('bad_url');
  let u;
  try { u = new URL(raw.trim()); } catch (e) { return fail('bad_url'); }
  if (u.protocol !== 'https:' || u.username || u.password || (u.port && u.port !== '443')) return fail('bad_url');
  const host = u.hostname.toLowerCase(), pf = platformOf(host);
  if (!pf) return fail('host_not_allowed');
  const P = PLATFORMS[pf];
  if (P.kind === 'telegram') {
    const m = /^\/([A-Za-z][A-Za-z0-9_]{4,31})\/(\d{1,10})\/?$/.exec(u.pathname);
    if (!m) return fail('bad_url');
    return { ok: true, platform: pf, channel: m[1], messageId: m[2], url: 'https://t.me/' + m[1] + '/' + m[2], fetchUrl: 'https://t.me/' + m[1] + '/' + m[2] + '?embed=1&mode=tme' };
  }
  if (SMF_PATHS.indexOf(u.pathname) < 0) return fail('bad_url');
  const q = /(?:^\?|[;&])topic=(\d{1,10})\.(?:msg(\d{1,10})|\d{1,6})(?![0-9])/.exec(u.search);
  if (!q) return fail('bad_url');
  let msg = q[2];
  if (!msg) { const h = /^#msg(\d{1,10})$/.exec(u.hash); if (h) msg = h[1]; }
  if (!msg) return fail('bad_url');
  const base = u.pathname === '/index.php' ? '' : '/forum';
  const fin = 'https://' + P.canon + base + '/index.php?topic=' + q[1] + '.msg' + msg;
  return { ok: true, platform: pf, topicId: q[1], messageId: msg, url: fin, fetchUrl: fin };
}

// Jeda minimal satu detik antarpermintaan ke host yang sama
async function gap(host) {
  const now = Date.now(), at = Math.max(now, (lastAt.get(host) || 0) + GAP_MS);
  lastAt.set(host, at);
  if (lastAt.size > 50) lastAt.delete(lastAt.keys().next().value);
  if (at > now) await sleep(at - now);
}

async function readCapped(res) {
  const len = Number(res.headers.get('Content-Length'));
  if (len > MAX_BYTES) { try { await res.body.cancel(); } catch (e) {} throw fail('too_big'); }
  if (!res.body) return await res.text();
  const rd = res.body.getReader(), ch = [];
  let n = 0;
  for (;;) {
    const x = await rd.read();
    if (x.done) break;
    n += x.value.length;
    if (n > MAX_BYTES) { try { await rd.cancel(); } catch (e) {} throw fail('too_big'); }
    ch.push(x.value);
  }
  const b = new Uint8Array(n);
  let p = 0;
  for (const c of ch) { b.set(c, p); p += c.length; }
  let label = 'utf-8';
  const m = /charset=["']?([A-Za-z0-9_-]+)/i.exec(res.headers.get('Content-Type') || '');
  if (m) label = m[1];
  let txt;
  try { txt = new TextDecoder(label).decode(b); } catch (e) { txt = new TextDecoder('utf-8').decode(b); }
  return txt;
}

// Mengambil satu halaman. Redirect diikuti sendiri dan hanya ke host milik platform yang sama.
async function fetchPage(first, pf) {
  let cur = first;
  for (let i = 0; i <= MAX_REDIR; i++) {
    const host = new URL(cur).hostname;
    await gap(host);
    let res;
    try {
      res = await fetch(cur, { redirect: 'manual', headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml' }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch (e) {
      throw fail(e && (e.name === 'TimeoutError' || e.name === 'AbortError') ? 'timeout' : 'unreachable');
    }
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('Location');
      try { if (res.body) await res.body.cancel(); } catch (e) {}
      let nx;
      try { nx = new URL(loc || '', cur); } catch (e) { throw fail('redirect_blocked'); }
      if (nx.protocol !== 'https:' || nx.username || nx.password || (nx.port && nx.port !== '443') || PLATFORMS[pf].hosts.indexOf(nx.hostname.toLowerCase()) < 0) throw fail('redirect_blocked');
      cur = nx.toString();
      continue;
    }
    if (res.status === 404 || res.status === 410) { try { if (res.body) await res.body.cancel(); } catch (e) {} throw fail('not_found'); }
    if (res.status !== 200) { try { if (res.body) await res.body.cancel(); } catch (e) {} throw fail('upstream_error'); }
    let html;
    try { html = await readCapped(res); } catch (e) { throw e && e.code ? e : fail('unreachable'); }
    return { html, date: Date.parse(res.headers.get('Date') || '') || Date.now() };
  }
  throw fail('redirect_blocked');
}

/* ===== HTML helpers. The source HTML is only read here and is never sent on. ===== */

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', laquo: '«', raquo: '»', hellip: '…', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', copy: '©', middot: '·' };
function decodeEnt(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : '';
    }
    const v = ENT[e.toLowerCase()];
    return v == null ? m : v;
  });
}

function attr(tag, name) {
  const m = new RegExp('\\b' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')', 'i').exec(tag);
  return m ? decodeEnt(m[1] != null ? m[1] : m[2]) : '';
}

function openEnd(html, i) {
  let q = '';
  for (let k = i; k < html.length; k++) {
    const c = html[k];
    if (q) { if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '>') return k + 1;
  }
  return html.length;
}

// Mengambil satu elemen lengkap mulai dari tag pembuka di indeks i
function grabEl(html, i) {
  const m = /^<([a-zA-Z0-9]+)/.exec(html.slice(i, i + 24));
  if (!m) return null;
  const name = m[1].toLowerCase(), oe = openEnd(html, i), open = html.slice(i, oe);
  if (/\/>$/.test(open) || /^(br|img|hr|input|meta|link)$/.test(name)) return { start: i, end: oe, innerStart: oe, innerEnd: oe, open };
  const re = new RegExp('<(/?)' + name + '\\b[^>]*>', 'gi');
  re.lastIndex = oe;
  let depth = 1, x;
  while ((x = re.exec(html))) {
    if (x[1] === '/') depth--; else if (!/\/>$/.test(x[0])) depth++;
    if (depth === 0) return { start: i, end: x.index + x[0].length, innerStart: oe, innerEnd: x.index, open };
  }
  return { start: i, end: html.length, innerStart: oe, innerEnd: html.length, open };
}

function findOpen(html, re, from) {
  const r = new RegExp(re.source, re.flags.replace('g', '') + 'g');
  r.lastIndex = from || 0;
  const m = r.exec(html);
  return m ? m.index : -1;
}

function toText(h) {
  let s = String(h || '');
  s = s.replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, '');
  s = s.replace(/<wbr\s*\/?>/gi, '');
  s = s.replace(/<img\b[^>]*>/gi, '');
  s = s.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (m, a, t) => {
    const plain = t.replace(/<[^>]*>/g, '');
    const href = attr(a, 'href');
    return /\.\.\.|…/.test(plain) && /^https?:\/\//i.test(href) ? href : plain;
  });
  s = s.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(div|p|li|tr|h[1-6]|blockquote|pre|ul|ol|table)>/gi, '\n').replace(/<li\b[^>]*>/gi, '');
  s = s.replace(/<[^>]*>/g, '');
  s = decodeEnt(s).replace(/\u00a0/g, ' ');
  s = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '');
  return s.split(/\r?\n/).map((l) => l.replace(/[ \t]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

// Membuang blok kutipan dan tanda tangan dari HTML isi postingan. Mengembalikan HTML bersih dan jumlah kutipan.
function stripQuotes(h) {
  let n = 0, html = h;
  const Q = /<blockquote\b[^>]*>|<div\b[^>]*\bclass=["'][^"']*\b(?:quoteheader|quote|topslice_quote|botslice_quote)\b[^"']*["'][^>]*>/i;
  for (let g = 0; g < 200; g++) {
    const m = Q.exec(html);
    if (!m) break;
    const isBq = /^<blockquote/i.test(m[0]), isHead = /quoteheader|topslice_quote|botslice_quote/i.test(m[0]);
    const e = grabEl(html, m.index);
    if (!e) break;
    if (isBq || !isHead) n++;
    html = html.slice(0, e.start) + html.slice(e.end);
  }
  return { html, n };
}

function stripSignature(h) {
  let html = h;
  for (let g = 0; g < 5; g++) {
    const i = findOpen(html, /<(?:div|span)\b[^>]*\bclass=["'][^"']*\bsignature\b[^"']*["'][^>]*>/i, 0);
    if (i < 0) break;
    const e = grabEl(html, i);
    html = html.slice(0, e.start) + html.slice(e.end);
  }
  return html;
}

/* ===== Time reading. A time zone is never assumed. ===== */

const MONTHS = { january: 0, february: 1, march: 2, april: 3, may: 4, june: 5, july: 6, august: 7, september: 8, october: 9, november: 10, december: 11, jan: 0, feb: 1, mar: 2, apr: 3, jun: 5, jul: 6, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dec: 11 };
const pad = (n) => (n < 10 ? '0' : '') + n;

function h24(h, ap) {
  if (!ap) return h;
  const p = ap.toLowerCase() === 'pm';
  if (h < 1 || h > 12) return -1;
  return p ? (h === 12 ? 12 : h + 12) : (h === 12 ? 0 : h);
}

function offsetOf(s) {
  const t = String(s || '').trim();
  if (/^(utc|gmt|z)$/i.test(t)) return 0;
  const m = /^(?:utc|gmt)?\s*([+-])(\d{1,2})(?::?(\d{2}))?$/i.exec(t);
  if (!m) return null;
  const v = (+m[2]) * 60 + (+(m[3] || 0));
  if (+m[2] > 14 || +(m[3] || 0) > 59) return null;
  return m[1] === '-' ? -v : v;
}

function tzConfigFor(host, env) {
  try {
    const j = JSON.parse((env && env.RAFFLE_FORUM_TZ) || '{}');
    const v = j && typeof j === 'object' ? j[host] : null;
    if (v == null) return null;
    return typeof v === 'number' ? (Math.abs(v) <= 840 ? v : null) : offsetOf(String(v));
  } catch (e) { return null; }
}

// Membaca teks waktu. ctx = { host, env, now } dan attrIso opsional untuk atribut datetime dari HTML.
function parseTime(raw, ctx, attrIso, attrEpoch) {
  const base = { raw: String(raw || '').slice(0, 120), local: '', epoch: null, iso: '', tz: null, unparsed: false };
  const done = (epoch, tz) => { base.epoch = epoch; base.iso = new Date(epoch * 1000).toISOString().replace(/\.\d+Z$/, 'Z'); base.tz = tz; return base; };
  if (Number.isFinite(attrEpoch) && attrEpoch > 0) {
    // Dua atribut waktu yang saling bertentangan tidak dipercaya
    const c = /^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d)(?::(\d\d))?(?:\.\d+)?\s*(Z|[+-]\d\d:?\d\d)$/i.exec(String(attrIso || '').trim());
    if (c) {
      const co = offsetOf(c[7]);
      if (co != null && Math.abs(Date.UTC(+c[1], +c[2] - 1, +c[3], +c[4], +c[5], +(c[6] || 0)) / 1000 - co * 60 - attrEpoch) > 1) { base.unparsed = true; return base; }
    }
    return done(Math.floor(attrEpoch), { basis: 'attr', offsetMin: 0 });
  }
  if (attrIso) {
    const m = /^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d)(?::(\d\d))?(?:\.\d+)?\s*(Z|[+-]\d\d:?\d\d)$/i.exec(attrIso.trim());
    if (m) {
      const off = offsetOf(m[7]);
      if (off != null) return done(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)) / 1000 - off * 60, { basis: 'attr', offsetMin: off });
    }
  }
  let s = base.raw.replace(/\s+/g, ' ').trim(), txz = null;
  const tzm = /\s*\(?\b((?:UTC|GMT)(?:\s*[+-]\d{1,2}(?::?\d{2})?)?|Z)\)?$|\s([+-]\d{2}:?\d{2})$/i.exec(s);
  if (tzm) { txz = offsetOf(tzm[1] || tzm[2]); if (txz != null) s = s.slice(0, tzm.index).trim(); }
  let y, mo, d, h, mi, sec, rel = '';
  let m;
  if ((m = /^(Today|Yesterday)\s+at\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp][Mm])?$/i.exec(s))) {
    rel = m[1].toLowerCase(); h = h24(+m[2], m[5]); mi = +m[3]; sec = +(m[4] || 0);
  } else if ((m = /^([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp][Mm])?$/.exec(s)) && MONTHS[m[1].toLowerCase()] != null) {
    mo = MONTHS[m[1].toLowerCase()]; d = +m[2]; y = +m[3]; h = h24(+m[4], m[7]); mi = +m[5]; sec = +(m[6] || 0);
  } else if ((m = /^(\d{1,2})\s+([A-Za-z]{3,9})\.?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp][Mm])?$/.exec(s)) && MONTHS[m[2].toLowerCase()] != null) {
    d = +m[1]; mo = MONTHS[m[2].toLowerCase()]; y = +m[3]; h = h24(+m[4], m[7]); mi = +m[5]; sec = +(m[6] || 0);
  } else if ((m = /^(\d{4})-(\d\d)-(\d\d)[T ]+(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(s))) {
    y = +m[1]; mo = +m[2] - 1; d = +m[3]; h = +m[4]; mi = +m[5]; sec = +(m[6] || 0);
  } else { base.unparsed = true; return base; }
  if (h < 0 || h > 23 || mi > 59 || sec > 59) { base.unparsed = true; return base; }
  let tz = null, off = null;
  if (txz != null) { off = txz; tz = { basis: 'explicit', offsetMin: off }; }
  else { const c = tzConfigFor(ctx && ctx.host, ctx && ctx.env); if (c != null) { off = c; tz = { basis: 'configured', offsetMin: off }; } }
  if (rel) {
    if (off == null || !ctx || !ctx.now) return base;
    const t = new Date(ctx.now + off * 60000);
    y = t.getUTCFullYear(); mo = t.getUTCMonth(); d = t.getUTCDate();
    if (rel === 'yesterday') { const p = new Date(Date.UTC(y, mo, d - 1)); y = p.getUTCFullYear(); mo = p.getUTCMonth(); d = p.getUTCDate(); }
  }
  if (mo < 0 || mo > 11 || d < 1 || d > 31) { base.unparsed = true; return base; }
  const chk = new Date(Date.UTC(y, mo, d));
  if (chk.getUTCMonth() !== mo) { base.unparsed = true; return base; }
  base.local = y + '-' + pad(mo + 1) + '-' + pad(d) + ' ' + pad(h) + ':' + pad(mi) + ':' + pad(sec);
  if (off == null) return base;
  const ep = Date.UTC(y, mo, d, h, mi, sec) / 1000 - off * 60;
  // Today dan Yesterday tidak boleh jatuh di masa depan. Bila ya, zona waktu atau halamannya tidak cocok dan waktunya tidak dipercaya.
  if (rel && ctx && ctx.now && ep * 1000 > ctx.now + 300000) { base.unparsed = true; return base; }
  return done(ep, tz);
}

/* ===== SMF parser. It handles the old table template (SMF 1.1 and 2.0) and the newer windowbg template (SMF 2.1). ===== */

function smfParse(html, mid, ctx) {
  const am = new RegExp('(?:name|id)=["\']msg' + mid + '["\']', 'i').exec(html);
  if (!am) return /action=(login|register|profile)|Simple Machines|\bSMF\b/i.test(html) ? fail('not_found') : fail('unrecognized');
  let st = html.lastIndexOf('<', am.index);
  if (st < 0) st = am.index;
  const nx = /(?:name|id)=["']msg\d+["']/ig;
  nx.lastIndex = am.index + am[0].length;
  const n2 = nx.exec(html);
  let blk = html.slice(st, n2 ? html.lastIndexOf('<', n2.index) : Math.min(html.length, st + 400000));
  if (blk.length < 50) blk = html.slice(st, Math.min(html.length, st + 400000));
  const g = {};
  /* author */
  let ps = findOpen(blk, /<td\b[^>]*\bclass=["'][^"']*\bposter_info\b[^"']*["'][^>]*>/i, 0), poster = '';
  if (ps >= 0) poster = blk.slice(ps, grabEl(blk, ps).end);
  else {
    ps = findOpen(blk, /<div\b[^>]*\bclass=["'][^"']*\bposter\b[^"']*["'][^>]*>/i, 0);
    if (ps >= 0) poster = blk.slice(ps, grabEl(blk, ps).end);
  }
  const prof = /<a\b([^>]*\baction=profile;u=(\d{1,10})[^>]*)>([\s\S]*?)<\/a>/i.exec(poster || blk);
  g.author = prof ? toText(prof[3]) || attr(prof[1], 'title').replace(/^View the profile of\s*/i, '') : (poster ? toText(poster).split('\n')[0] : '');
  g.authorId = prof ? prof[2] : '';
  /* subject */
  const sm = new RegExp('<(div|h\\d|span|a)\\b[^>]*\\bid=["\']subject_' + mid + '["\'][^>]*>').exec(blk);
  let subjAt = -1;
  if (sm) { subjAt = sm.index; const e = grabEl(blk, sm.index); g.subject = toText(blk.slice(e.innerStart, e.innerEnd)); } else g.subject = '';
  /* published */
  const tm = /<time\b([^>]*)>([\s\S]*?)<\/time>/i.exec(blk);
  let rawPub = '', pubIso = '', pubEp = null;
  if (tm) { rawPub = toText(tm[2]); pubIso = attr(tm[1], 'datetime'); const ts = Number(attr(tm[1], 'data-timestamp')); pubEp = Number.isFinite(ts) && ts > 0 ? ts : null; }
  else {
    const from = subjAt >= 0 ? subjAt : 0;
    const si = findOpen(blk, /<div\b[^>]*\bclass=["'][^"']*\bsmalltext\b[^"']*["'][^>]*>/i, from);
    if (si >= 0) {
      const t = toText(blk.slice(si, grabEl(blk, si).end)).replace(/[«»]/g, '').trim();
      const mm = /\bon:\s*(.+)$/i.exec(t.replace(/\n/g, ' '));
      // Template SMF 2.1 (BitcoinTalk) menulis waktu langsung tanpa awalan on:, termasuk bentuk Today at dan Yesterday at
      const one = t.replace(/\n/g, ' ').trim();
      rawPub = mm ? mm[1].trim() : (/^(?:Today|Yesterday)\b|^[A-Za-z]{3,9}\.?\s+\d{1,2},|^\d{1,2}\s+[A-Za-z]{3,9}|^\d{4}-\d\d-\d\d/i.test(one) ? one : '');
    }
  }
  g.published = parseTime(rawPub, ctx, pubIso, pubEp);
  /* OP mark. Only an explicit mark or the first post of the topic counts. */
  const first = /<strong>\s*on:|\bon:\s*<\/(?:strong|b)>/i.test(blk) && !/Reply\s*#\d+/i.test(blk);
  g.isOP = /\b(Original Poster|OP)\b/.test(toText(poster)) || first;
  /* content */
  let cs = findOpen(blk, /<div\b[^>]*\bclass=["']post["'][^>]*>/i, 0);
  if (cs < 0) cs = findOpen(blk, new RegExp('<div\\b[^>]*\\bid=["\']msg_' + mid + '["\'][^>]*>', 'i'), 0);
  if (cs < 0) cs = findOpen(blk, /<div\b[^>]*\bclass=["'][^"']*\binner\b[^"']*["'][^>]*>/i, 0);
  if (cs < 0) return fail('unrecognized');
  const ce = grabEl(blk, cs);
  let inner = blk.slice(ce.innerStart, ce.innerEnd);
  inner = stripSignature(inner);
  const sq = stripQuotes(inner);
  g.quotesRemoved = sq.n;
  let content = toText(sq.html), trunc = false;
  if (content.length > MAX_CONTENT) { content = content.slice(0, MAX_CONTENT); trunc = true; }
  g.content = content; g.contentTruncated = trunc;
  /* edit status */
  const mi = new RegExp('<(div|td|span)\\b[^>]*\\bid=["\']modified_' + mid + '["\'][^>]*>', 'i').exec(blk);
  if (!mi) g.edited = { status: 'unknown' };
  else {
    const me = grabEl(blk, mi.index), mt = toText(blk.slice(me.innerStart, me.innerEnd)).replace(/[«»]/g, '').replace(/\n/g, ' ').trim();
    if (!mt) g.edited = { status: 'none_shown' };
    else {
      const em = /Last edit:\s*(.+?)\s+by\b/i.exec(mt), ti = /<time\b([^>]*)>/i.exec(blk.slice(me.innerStart, me.innerEnd));
      if (em || ti) {
        const t = parseTime(em ? em[1] : mt, ctx, ti ? attr(ti[1], 'datetime') : '', ti ? Number(attr(ti[1], 'data-timestamp')) : null);
        g.edited = Object.assign({ status: 'edited' }, t);
      } else g.edited = { status: 'edited', raw: mt.slice(0, 120), epoch: null, tz: null, unparsed: true };
    }
  }
  g.media = [];
  for (const im of blk.slice(ce.innerStart, ce.innerEnd).matchAll(/<img\b[^>]*\bsrc=["'](https:\/\/[^"']{6,300})["']/gi)) { if (g.media.length < 8 && !/\/Smileys\//i.test(im[1])) g.media.push(decodeEnt(im[1])); }
  return Object.assign({ ok: true }, g);
}

/* ===== Telegram adapter. It reads the public widget page of one channel post and needs no login. ===== */

function tgParse(html, d, ctx) {
  const bs = findOpen(html, /<div\b[^>]*\bclass=["'][^"']*\btgme_widget_message\b[^"']*["'][^>]*\bdata-post=["']([^"']+)["']/i, 0);
  if (bs < 0) return fail('not_found');
  const be = grabEl(html, bs), blk = html.slice(bs, be.end);
  const post = attr(be.open, 'data-post');
  if (post.toLowerCase() !== (d.channel + '/' + d.messageId).toLowerCase()) return fail('not_found');
  const ti = findOpen(blk, /<div\b[^>]*\bclass=["'][^"']*\btgme_widget_message_text\b[^"']*["'][^>]*>/i, 0);
  let content = '', trunc = false;
  if (ti >= 0) { const e = grabEl(blk, ti); content = toText(blk.slice(e.innerStart, e.innerEnd)); }
  if (content.length > MAX_CONTENT) { content = content.slice(0, MAX_CONTENT); trunc = true; }
  const on = /class=["'][^"']*tgme_widget_message_owner_name[^"']*["'][^>]*>([\s\S]*?)<\/a>/i.exec(blk);
  const tmm = /<time\b([^>]*)>/i.exec(blk);
  const published = tmm ? parseTime(toText((/<time\b[^>]*>([\s\S]*?)<\/time>/i.exec(blk) || [0, ''])[1]), ctx, attr(tmm[1], 'datetime'), null) : parseTime('', ctx);
  // Baris meta widget Telegram memuat kata "edited" bila postingan pernah diubah. Bila baris meta terbaca dan tidak ada kata itu, postingan tidak menampilkan tanda edit.
  // Bila baris meta tidak ditemukan sama sekali, statusnya tetap unknown.
  let edited = { status: 'unknown' };
  const mAt = findOpen(blk, /<span\b[^>]*\bclass=["'][^"']*\btgme_widget_message_meta\b[^"']*["'][^>]*>/i, 0);
  if (mAt >= 0) {
    const me = grabEl(blk, mAt), mt = toText(blk.slice(me.innerStart, me.innerEnd));
    edited = /(^|[\s\u00b7])edited(\s|$)/i.test(mt) || /\btgme_widget_message_edited\b/i.test(blk) ? { status: 'edited', raw: '', epoch: null, tz: null } : { status: 'none_shown' };
  } else if (/\btgme_widget_message_edited\b/i.test(blk)) edited = { status: 'edited', raw: '', epoch: null, tz: null };
  const media = [];
  for (const m of blk.matchAll(/background-image:\s*url\(['"]?(https:\/\/[^'")]{6,300})/gi)) if (media.length < 8) media.push(decodeEnt(m[1]));
  for (const m of blk.matchAll(/<video\b[^>]*\bsrc=["'](https:\/\/[^"']{6,300})["']/gi)) if (media.length < 8) media.push(decodeEnt(m[1]));
  return { ok: true, author: on ? toText(on[1]) : '', authorId: '', isOP: false, subject: '', published, edited, content, contentTruncated: trunc, quotesRemoved: 0, media, channel: '@' + d.channel };
}

async function archiveFor(d, html0) {
  if (d.platform !== 'bitcointalk' || !ARCHIVES.length) return null;
  for (const A of ARCHIVES) {
    try {
      const r = await fetchPage(A.build(d.topicId, d.messageId), 'bitcointalk');
      return { status: A.match(r.html, d.topicId, d.messageId) ? 'match' : 'mismatch', name: A.name };
    } catch (e) {}
  }
  return { status: 'unavailable', name: ARCHIVES[0].name };
}

/* ===== Entry point ===== */

export async function rafflePost(request, env, ctx, url) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (limited(ip)) return out(fail('rate_limited'), 429);
  const d = detect(url.searchParams.get('u'));
  if (!d.ok) return out(d, 400);
  const cache = caches.default, key = new Request('https://raffle-post.cache.invalid/' + encodeURIComponent(d.url));
  const hit = await cache.match(key);
  if (hit) { const b = await hit.text(); return new Response(b, { status: 200, headers: { ...HDR, 'X-Cache': 'HIT' } }); }
  let res;
  try {
    const pg = await fetchPage(d.fetchUrl, d.platform);
    const host = new URL(d.url).hostname, c = { host, env, now: pg.date };
    const P = PLATFORMS[d.platform];
    const r = P.kind === 'telegram' ? tgParse(pg.html, d, c) : smfParse(pg.html, d.messageId, c);
    if (!r.ok) res = r;
    else {
      const post = Object.assign({ platform: d.platform, url: d.url, host, topicId: d.topicId || '', messageId: d.messageId, adapter: P.kind === 'telegram' ? 'telegram-widget-1' : 'smf-' + d.platform + '-1', fetchedAt: new Date().toISOString().replace(/\.\d+Z$/, 'Z') }, r);
      post.archive = await archiveFor(d, pg.html);
      res = post;
    }
  } catch (e) {
    res = e && e.ok === false ? e : fail('upstream_error');
  }
  const body = JSON.stringify(res);
  if (res.ok) ctx.waitUntil(cache.put(key, new Response(body, { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=' + CACHE_TTL } })));
  return new Response(body, { status: 200, headers: HDR });
}
