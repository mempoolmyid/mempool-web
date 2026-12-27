// Akun pembuat raffle. Halaman /raffle/akun, API /api/raffle/account. Data di D1 binding rafflebot.
// Password diregangkan di browser (Argon2id 19 MiB, 2 putaran) karena batas CPU Worker gratisan, server menyimpan
// SHA-256(salt|kunci). Kode cadangan dan token sesi hanya disimpan sebagai hash. Tidak menyimpan IP, email, atau nomor HP.
const enc = new TextEncoder();
const hex = (b) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const rnd = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
const out = (d, status, extra) => new Response(JSON.stringify(d), { status: status || 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra } });
const no = (code, status) => out({ ok: false, code }, status || 400);
const AGE = 7 * 86400, MAX_FAIL = 5, WINDOW = 900000, REG_HOUR = 30;
const cookie = (v, age) => ({ 'Set-Cookie': 'mmsid=' + v + '; Path=/; Max-Age=' + age + '; HttpOnly; Secure; SameSite=Strict' });
const newCode = () => rnd(16).match(/.{8}/g).join('-');
const codeHash = (c) => sha(String(c || '').toLowerCase().replace(/[^0-9a-f]/g, ''));

let ready = false;
async function schema(db) {
  if (ready) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS acc (u TEXT PRIMARY KEY, salt TEXT NOT NULL, hash TEXT NOT NULL, backup TEXT NOT NULL, created INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS acc_ses (t TEXT PRIMARY KEY, u TEXT NOT NULL, exp INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS acc_raffle (id TEXT PRIMARY KEY, u TEXT NOT NULL, at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS acc_info (id TEXT PRIMARY KEY, title TEXT, draw INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS acc_draft (id TEXT PRIMARY KEY, u TEXT NOT NULL, data TEXT NOT NULL, at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS acc_fail (u TEXT NOT NULL, at INTEGER NOT NULL)'),
  ]);
  ready = true;
}

async function login(db, u) {
  const t = rnd(32);
  await db.prepare('INSERT INTO acc_ses (t, u, exp) VALUES (?, ?, ?)').bind(await sha(t), u, Date.now() + AGE * 1000).run();
  return cookie(t, AGE);
}

// Pemilik sesi, '' bila belum login
export async function raffleUser(request, db) {
  const m = /(?:^|;\s*)mmsid=([0-9a-f]{64})/.exec(request.headers.get('Cookie') || '');
  if (!m || !db) return '';
  await schema(db);
  const s = await db.prepare('SELECT u FROM acc_ses WHERE t = ? AND exp > ?').bind(await sha(m[1]), Date.now()).first();
  return s ? s.u : '';
}

// Jatah 5 raffle per 24 jam, akun berumur di bawah 24 jam hanya 1. Kirim ulang raffle yang sama tidak memakan jatah.
export async function raffleClaim(db, u, id) {
  const now = Date.now(), day = now - 86400000;
  const born = await db.prepare('SELECT created FROM acc WHERE u = ?').bind(u).first('created');
  await db.prepare('INSERT OR IGNORE INTO acc_raffle (id, u, at) SELECT ?, ?, ? WHERE (SELECT COUNT(*) FROM acc_raffle WHERE u = ? AND at > ?) < ?').bind(id, u, now, u, day, born > day ? 1 : 5).run();
  const own = await db.prepare('SELECT u FROM acc_raffle WHERE id = ?').bind(id).first('u');
  return own === u ? '' : own ? 'duplicate' : 'daily_limit';
}

export async function raffleAccount(request, env, url, verify) {
  const db = env.rafflebot;
  if (!db || !env.TURNSTILE_SECRET) return no('not_configured', 503);
  if (request.method !== 'POST') return no('method', 405);
  if (request.headers.get('Origin') !== url.origin) return no('forbidden', 403);
  let b;
  try { const t = await request.text(); if (t.length > 200000) return no('bad'); b = JSON.parse(t); } catch (e) { return no('bad'); }
  if (!b || typeof b !== 'object') return no('bad');
  await schema(db);
  const now = Date.now();
  const tok = /(?:^|;\s*)mmsid=([0-9a-f]{64})/.exec(request.headers.get('Cookie') || '');
  if (b.action === 'me' || b.action === 'logout') {
    const th = tok ? await sha(tok[1]) : '';
    if (b.action === 'logout') { await db.prepare('DELETE FROM acc_ses WHERE t = ?').bind(th).run(); return out({ ok: true }, 200, cookie('', 0)); }
    const s = await db.prepare('SELECT u FROM acc_ses WHERE t = ? AND exp > ?').bind(th, now).first();
    return out({ ok: true, user: s ? s.u : '' });
  }
  if (['mine', 'draft_save', 'draft_del'].indexOf(b.action) >= 0) {
    const u = await raffleUser(request, db);
    if (!u) return no('login_required', 401);
    const id = /^[0-9a-f]{16}$/.test(b.id) ? b.id : rnd(8);
    if (b.action === 'draft_del') await db.prepare('DELETE FROM acc_draft WHERE id = ? AND u = ?').bind(id, u).run();
    if (b.action === 'draft_save') {
      const data = JSON.stringify(b.data || {});
      if (data.length > 150000) return no('big', 413);
      const r = await db.prepare('INSERT INTO acc_draft (id, u, data, at) SELECT ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM acc_draft WHERE u = ? AND id <> ?) < 10 ON CONFLICT(id) DO UPDATE SET data = excluded.data, at = excluded.at WHERE u = excluded.u').bind(id, u, data, now, u, id).run();
      if (!r.meta.changes) return no('draft_full', 409);
      return out({ ok: true, id });
    }
    if (b.action === 'draft_del') return out({ ok: true });
    const q = async (s) => (await db.prepare(s).bind(u).all()).results;
    return out({ ok: true,
      raffles: await q('SELECT r.id, r.at, i.title, i.draw FROM acc_raffle r LEFT JOIN acc_info i ON i.id = r.id WHERE r.u = ? ORDER BY r.at DESC LIMIT 50'),
      drafts: await q('SELECT id, data, at FROM acc_draft WHERE u = ? ORDER BY at DESC LIMIT 10') });
  }
  if (['register', 'login', 'reset'].indexOf(b.action) < 0) return no('bad');
  const u = String(b.u || '').toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(u)) return no('bad_user');
  if (b.action !== 'login' || b.key) { if (!/^[0-9a-f]{64}$/.test(String(b.key || ''))) return no('bad'); }
  if (!(await verify(String(b.ts || '').slice(0, 2048), request.headers.get('CF-Connecting-IP') || 'unknown', env.TURNSTILE_SECRET, url.hostname.toLowerCase()))) return no('captcha');

  if (b.action === 'register') {
    if ((await db.prepare('SELECT COUNT(*) AS n FROM acc WHERE created > ?').bind(now - 3600000).first('n')) >= REG_HOUR) return no('busy', 429);
    const salt = rnd(16), code = newCode();
    const r = await db.prepare('INSERT OR IGNORE INTO acc (u, salt, hash, backup, created) VALUES (?, ?, ?, ?, ?)').bind(u, salt, await sha(salt + '|' + b.key), await codeHash(code), now).run();
    if (!r.meta.changes) return no('taken', 409);
    return out({ ok: true, user: u, code }, 200, await login(db, u));
  }

  await db.prepare('DELETE FROM acc_fail WHERE at < ?').bind(now - WINDOW).run();
  // Percobaan dicatat lebih dulu supaya kiriman serentak tidak lolos dari batas
  await db.prepare('INSERT INTO acc_fail (u, at) VALUES (?, ?)').bind(u, now).run();
  if ((await db.prepare('SELECT COUNT(*) AS n FROM acc_fail WHERE u = ?').bind(u).first('n')) > MAX_FAIL) return no('locked', 429);
  const a = await db.prepare('SELECT salt, hash, backup FROM acc WHERE u = ?').bind(u).first();

  if (b.action === 'login') {
    if (!a) return no('wrong', 401);
    const want = await sha(a.salt + '|' + b.key);
    if (want !== a.hash) {
      // Akun dari versi PBKDF2, hash diganti ke Argon2id saat password lamanya cocok
      if (!/^[0-9a-f]{64}$/.test(String(b.old || '')) || (await sha(a.salt + '|' + b.old)) !== a.hash) return no('wrong', 401);
      await db.prepare('UPDATE acc SET hash = ? WHERE u = ?').bind(want, u).run();
    }
    await db.prepare('DELETE FROM acc_fail WHERE u = ?').bind(u).run();
    return out({ ok: true, user: u }, 200, await login(db, u));
  }

  if (!a) return no('wrong', 401);
  const salt = rnd(16), code = newCode();
  // Kode lama hanya bisa dipakai sekali
  const r = await db.prepare('UPDATE acc SET salt = ?, hash = ?, backup = ? WHERE u = ? AND backup = ?').bind(salt, await sha(salt + '|' + b.key), await codeHash(code), u, await codeHash(b.code)).run();
  if (!r.meta.changes) return no('wrong', 401);
  await db.batch([db.prepare('DELETE FROM acc_ses WHERE u = ?').bind(u), db.prepare('DELETE FROM acc_fail WHERE u = ?').bind(u)]);
  return out({ ok: true, user: u, code }, 200, await login(db, u));
}

const PAGE = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Akun Raffle</title>
<style>
:root{--bg2:#fff;--tx:#495057;--hd:#343a40;--mu:#878a99;--ln:#e9ebec;--th:#f3f6f9;--ac:#299cdb;--bad:#f06548}
@media(prefers-color-scheme:dark){:root{--bg2:#212529;--tx:#ced4da;--hd:#e9ecef;--ln:#2d3238;--th:#262b30}}
*{box-sizing:border-box}[hidden]{display:none!important}
body{margin:0;background:var(--bg2);color:var(--tx);font:14px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:400px;margin:0 auto;padding:4px 24px 20px}
h1{font-size:18px;color:var(--hd)}
nav{display:flex;border-bottom:1px solid var(--ln);margin-bottom:16px}
nav button{flex:1;background:none;border:0;border-bottom:2px solid transparent;margin-bottom:-1px;padding:10px;font:inherit;font-weight:700;color:var(--mu);cursor:pointer}
nav button.on{color:var(--hd);border-bottom-color:var(--ac)}
label{display:block;margin:0 0 12px;font-size:13px;font-weight:600;color:var(--hd)}
input{display:block;width:100%;margin-top:5px;padding:9px 12px;font:inherit;font-weight:400;color:var(--hd);background:var(--bg2);border:1px solid var(--ln);border-radius:4px}
input:focus{outline:0;border-color:var(--ac);box-shadow:0 0 0 3px #299cdb33}
.p{display:block;width:100%;margin-top:8px;padding:10px;font:inherit;font-weight:500;color:#fff;background:var(--ac);border:1px solid var(--ac);border-radius:4px;cursor:pointer}
.p:disabled{opacity:.6;cursor:wait}
.g{color:var(--hd);background:none;border-color:var(--ln)}
.l{display:block;margin:12px auto 0;background:none;border:0;padding:0;font:inherit;font-size:13px;color:var(--ac);cursor:pointer}
.l.on{display:none}
#ts{min-height:65px}
#warn,#bkt{margin:0 0 12px;padding:10px 12px;font-size:13px;background:var(--th);border-left:3px solid var(--ac);border-radius:4px}
pre{margin:0;padding:12px;text-align:center;white-space:pre-wrap;word-break:break-all;font-size:15px;color:var(--hd);background:var(--th);border:1px dashed var(--ac);border-radius:4px}
#msg{margin:10px 0 0;min-height:21px;text-align:center;color:var(--bad)}
</style></head><body><main>
<h1></h1><div id="in"><nav><button type="button" data-m="login"></button><button type="button" data-m="register"></button></nav>
<label><span data-l="u"></span><input id="u" maxlength="20" autocomplete="username" autocapitalize="off" spellcheck="false"></label>
<label id="cw" hidden><span data-l="c"></span><input id="c" autocomplete="off" spellcheck="false"></label>
<label><span data-l="p"></span><input id="p" type="password" maxlength="200"></label>
<label id="p2w" hidden><span data-l="p2"></span><input id="p2" type="password" maxlength="200"></label>
<p id="warn" hidden></p><div id="ts"></div><button type="button" id="go" class="p"></button><button type="button" class="l" data-m="reset"></button></div>
<div id="me" hidden><p id="who"></p><div id="bk" hidden><p id="bkt"></p><pre id="code"></pre><button type="button" id="dl" class="p g"></button></div><p><a id="rf" href="/raffle"></a></p><button type="button" id="lo" class="p g"></button><button type="button" id="ok" class="p" hidden></button></div>
<p id="msg" role="status"></p></main>
<script src="https://cdn.jsdelivr.net/npm/hash-wasm@4.11.0/dist/argon2.umd.min.js" integrity="sha384-6mJke07CAj4K6ugAGS0QPHLljuO28/vFpEliPzBQS50ap5NYTFLfJCsgTZs8CvUB" crossorigin="anonymous"></script>
<script>
const ID=new URLSearchParams(location.search).get('l')==='ID';
document.documentElement.lang=ID?'id':'en';
const T=ID?{h:'Akun Raffle',login:'Masuk',register:'Daftar',reset:'Lupa password',u:'Username',p:'Password (minimal 12 karakter)',p2:'Ulangi password',c:'Kode cadangan',warn:'Simpan kode cadangan yang muncul setelah daftar. Kalau kode itu hilang, akun tidak bisa dipulihkan.',who:'Masuk sebagai ',bkt:'Kode cadangan ini hanya tampil sekali. Simpan sekarang.',dl:'Unduh kode',rf:'Buka halaman raffle',lo:'Keluar',wait:'Memproses...',bad_user:'Username 3 sampai 20 karakter, huruf, angka, atau garis bawah.',short:'Password minimal 12 karakter.',common:'Password terlalu pasaran.',diff:'Ulangan password tidak sama.',captcha:'Selesaikan captcha dulu.',taken:'Username sudah dipakai.',wrong:'Data tidak cocok.',locked:'Terlalu banyak percobaan. Coba 15 menit lagi.',busy:'Pendaftaran sedang penuh. Coba lagi nanti.',fail:'Gagal. Coba lagi.'}:{h:'Raffle Account',login:'Sign in',register:'Sign up',reset:'Forgot password',u:'Username',p:'Password (at least 12 characters)',p2:'Repeat password',c:'Backup code',warn:'Save the backup code shown after sign up. If it is lost, the account cannot be recovered.',who:'Signed in as ',bkt:'This backup code is shown only once. Save it now.',dl:'Download code',rf:'Open the raffle page',lo:'Sign out',wait:'Working...',bad_user:'Username is 3 to 20 letters, numbers, or underscores.',short:'Password needs at least 12 characters.',common:'That password is too common.',diff:'The passwords do not match.',captcha:'Complete the captcha first.',taken:'That username is taken.',wrong:'The details do not match.',locked:'Too many tries. Wait 15 minutes.',busy:'Sign up is busy. Try again later.',fail:'Failed. Try again.'};
const $=(i)=>document.getElementById(i);let mode='login',wid=null,user='',code='';
const say=(k)=>{$('msg').textContent=k?T[k]||T.fail:''};
const api=async(d)=>{try{return await(await fetch('/api/raffle/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)})).json()}catch(e){return{code:'fail'}}};
document.querySelector('h1').textContent=T.h;
for(const k of ['warn','bkt','dl','rf','lo'])$(k).textContent=T[k];
document.querySelectorAll('[data-l]').forEach((e)=>e.textContent=T[e.dataset.l]);
function setMode(m){mode=m;say('');document.querySelectorAll('[data-m]').forEach((b)=>{b.textContent=T[b.dataset.m];b.classList.toggle('on',b.dataset.m===m)});$('cw').hidden=m!=='reset';$('p2w').hidden=m==='login';$('p').autocomplete=m==='login'?'current-password':'new-password';$('warn').hidden=m!=='register';$('go').textContent=T[m]}
function show(){$('in').hidden=!!user;$('me').hidden=!user;$('who').textContent=T.who+user;$('bk').hidden=!code;$('code').textContent=code}
async function oldKey(u,p){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p.normalize('NFC')),'PBKDF2',false,['deriveBits']);const b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode('mmid-acc|'+u),iterations:600000},k,256);return Array.from(new Uint8Array(b),(x)=>x.toString(16).padStart(2,'0')).join('')}
async function stretch(u,p){return hashwasm.argon2id({password:p.normalize('NFC'),salt:'mmid-acc|'+u,memorySize:19456,iterations:2,parallelism:1,hashLength:32,outputType:'hex'})}
document.querySelectorAll('[data-m]').forEach((b)=>b.onclick=()=>setMode(b.dataset.m));
$('go').onclick=async()=>{const u=$('u').value.trim().toLowerCase(),p=$('p').value,ts=window.turnstile&&turnstile.getResponse(wid);
if(!/^[a-z0-9_]{3,20}$/.test(u))return say('bad_user');
if(mode!=='login'){if(p.length<12)return say('short');if(/^(.)\\1+$|password|123456|qwerty|bitcoin|sayang|rahasia/i.test(p)||p.toLowerCase().includes(u))return say('common');if(p!==$('p2').value)return say('diff')}
if(!ts)return say('captcha');
$('go').disabled=true;say('wait');let key,old;try{key=await stretch(u,p);if(mode==='login')old=await oldKey(u,p)}catch(e){$('go').disabled=false;return say('fail')}const r=await api({action:mode,u,key,old,code:$('c').value,ts});$('go').disabled=false;turnstile.reset(wid);
if(!r.ok)return say(r.code);user=r.user;code=r.code||'';$('p').value=$('p2').value=$('c').value='';say('');show();if(M&&!code)parent.postMessage('mm-acc',location.origin)};
$('lo').onclick=async()=>{const r=await api({action:'logout'});if(!r.ok)return say('fail');user=code='';show()};
$('dl').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([user+'\\n'+code+'\\n']));a.download='raffle-backup-'+user+'.txt';a.click()};
function tsReady(){wid=turnstile.render('#ts',{sitekey:'__KEY__'})}
const Q=new URLSearchParams(location.search),M=Q.get('m');
if(M&&parent!==window){const c=getComputedStyle(parent.document.documentElement),r=document.documentElement.style;for(const v of ['--bg2','--tx','--hd','--mu','--ln','--th','--ac','--bad'])r.setProperty(v,c.getPropertyValue(v));document.body.style.fontFamily=getComputedStyle(parent.document.body).fontFamily}
if(M){document.querySelector('h1').hidden=true;$('rf').parentNode.hidden=true;$('lo').hidden=true;$('ok').hidden=false;$('ok').textContent=ID?'Selesai':'Done';$('ok').onclick=()=>parent.postMessage('mm-acc',location.origin)}
setMode(M==='register'?'register':'login');api({action:'me'}).then((r)=>{user=r.user||'';show()});
</script><script src="https://challenges.cloudflare.com/turnstile/v0/api.js?onload=tsReady&render=explicit" async defer></script></body></html>`;

export function raffleAccountPage(env) {
  const key = String(env.TURNSTILE_SITEKEY || '').replace(/[^A-Za-z0-9_-]/g, '');
  return new Response(PAGE.replace('__KEY__', key), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Frame-Options': 'SAMEORIGIN', 'Content-Security-Policy': "frame-ancestors 'self'", 'Referrer-Policy': 'no-referrer' } });
}
