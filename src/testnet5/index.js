// Halaman Testnet5 (/testnet5). Data diambil langsung oleh browser dari api.testnet5.com, tanpa subrequest Worker.
import HTML from './testnet5.html';
import EN from './lang/Testnet5_EN.js';
import ID from './lang/Testnet5_ID.js';

const LANGS = { EN, ID };

function part(tag) {
  const a = HTML.indexOf('<' + tag + '>');
  const b = HTML.lastIndexOf('</' + tag + '>');
  return a < 0 || b < a ? '' : HTML.slice(a + tag.length + 2, b).trim();
}

const UI = {};
for (const k of Object.keys(LANGS)) UI[k] = LANGS[k].ui;
const UI_JSON = JSON.stringify(UI).replace(/</g, '\\u003c');

export const TESTNET5 = {
  css: part('style'),
  js: 'const T5L=' + UI_JSON + ';\n' + part('script'),
  seo: { k: 'testnet5', title: EN.seo.title, desc: EN.seo.desc },
};
