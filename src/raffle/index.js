// Fair Raffle Manager (/raffle). Kode dan gaya halaman ada di raffle.html, teks per bahasa di lang/Raffle_EN.js dan lang/Raffle_ID.js.
// Bahasa baru: buat lang/Raffle_XX.js dari lang/Raffle_EN.js, lalu daftarkan di LANGS di bawah (XX = kode bahasa situs).
import HTML from './raffle.html';
import EN from './lang/Raffle_EN.js';
import ID from './lang/Raffle_ID.js';
import { rafflePost } from './post.js';
export { rafflePost };
import { raffleBot, raffleHarvest } from './bot.js';
export { raffleBot, raffleHarvest };

const LANGS = { EN, ID };

function part(tag) {
  const a = HTML.indexOf('<' + tag + '>');
  const b = HTML.lastIndexOf('</' + tag + '>');
  return a < 0 || b < a ? '' : HTML.slice(a + tag.length + 2, b).trim();
}

const UI = {};
for (const k of Object.keys(LANGS)) UI[k] = LANGS[k].ui;
const UI_JSON = JSON.stringify(UI).replace(/</g, '\\u003c');

export const RAFFLE = {
  css: part('style'),
  js: 'const RFL=' + UI_JSON + ';\n' + part('script'),
  seo: {
    k: 'raffle',
    title: EN.seo.title,
    desc: EN.seo.desc,
    ld: { '@type': 'WebApplication', name: EN.seo.name, description: EN.seo.desc, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
  },
};
