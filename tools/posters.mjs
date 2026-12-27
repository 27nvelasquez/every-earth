// Finds each title on TMDB and writes titles.json: poster path plus where it streams, rents and sells in the US.
// Runs daily from .github/workflows/posters.yml. Needs a TMDB key in TMDB_KEY.
import fs from 'node:fs';
const KEY = (process.env.TMDB_KEY || '').trim(), API = process.env.TMDB_API || 'https://api.themoviedb.org/3', OUT = process.argv[2] || 'titles.json';
if (!KEY) {
  console.log(process.env.SAVED_AS_VARIABLE === 'true' ? '::warning::The TMDB key is saved under Variables, which is public. Move it to Secrets.' : '::notice::No TMDB_KEY secret yet, so the app keeps its title cards.');
  process.exit(0);
}
const TITLES = new Function(fs.readFileSync(new URL('../data.js', import.meta.url), 'utf8') + ';return TITLES')();
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(path, q = {}) {
  const u = new URL(API + path), long = KEY.length > 60;
  for (const k in q) u.searchParams.set(k, q[k]);
  if (!long) u.searchParams.set('api_key', KEY);
  for (let i = 0; i < 4; i++) {
    const r = await fetch(u, { headers: long ? { authorization: 'Bearer ' + KEY } : {} });
    if (r.ok) return r.json();
    if (r.status === 401) { console.log('::error::TMDB did not accept the key. Check the TMDB_KEY secret.'); process.exit(1); }
    if (r.status === 404) return null;
    await sleep(1500 * (i + 1));
  }
  throw new Error('TMDB kept failing on ' + path);
}
// TMDB files some titles under a shorter name
const ALSO = { 'xmen-tas': 'X-Men', 'spiderman-tas': 'Spider-Man', 'yfnsm': 'Your Friendly Neighborhood Spider-Man' };
const plain = s => s.toLowerCase().normalize('NFKD').replace(/[’'*.]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
const words = s => new Set(plain(s).split(' ').filter(w => !/^(the|and|of|a|marvels|marvel|animated|series)$/.test(w)));
function alike(a, b) { if (plain(a) === plain(b)) return 1; const A = words(a), B = words(b); let n = 0; for (const w of A) if (B.has(w)) n++; return A.size && B.size ? n / Math.max(A.size, B.size) : 0; }
async function find(id, title, date, kind) {
  const tv = /eries|Shorts/.test(kind), names = [title.replace(/\*/g, ''), ALSO[id]].filter(Boolean), day = Date.parse(date); let best = null;
  for (const type of tv ? ['tv', 'movie'] : ['movie', 'tv']) {
    for (const name of names) {
      const r = await get('/search/' + type, { query: name.replace(/’/g, "'"), include_adult: 'false', language: 'en-US' });
      for (const x of r?.results || []) {
        const d = Date.parse(x.release_date || x.first_air_date || ''), off = isNaN(d) ? 9999 : Math.abs(d - day) / 864e5, like = Math.max(...names.map(n => Math.max(alike(n, x.title || x.name), alike(n, x.original_title || x.original_name || ''))));
        if (off > 370 || like < .5) continue;             // wrong year or wrong name: better no poster than the wrong one
        const s = like * 2 - off / 200 + (x.poster_path ? .3 : 0);
        if (!best || s > best.s) best = { s, type, id: x.id, p: x.poster_path, name: x.title || x.name, date: x.release_date || x.first_air_date, off };
      }
    }
    if (best) break;
  }
  return best;
}
const tidy = l => [...new Set((l || []).map(p => p.provider_name).filter(n => !/Channel$|Channels? ?$|Spectrum|Standard with Ads|with Ads$/i.test(n) || n === 'The Roku Channel'))].slice(0, 5);
const t = {}, missed = [], ep = {};
const cut = (s, n) => { s = (s || '').replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n)) + '...'; };
for (const [id, title, date, kind] of TITLES) {
  const f = await find(id, title, date, kind);
  if (!f) { missed.push(title); continue; }
  if (plain(f.name) !== plain(title) || f.off > 30) console.log(`check: ${title} (${date}) -> ${f.name} (${f.date}) ${f.type}/${f.id} ${f.p}`);
  const v = { p: f.p || '' }, w = (await get(`/${f.type}/${f.id}/watch/providers`))?.results?.US;
  if (w) { v.w = {}; for (const [k, l] of [['s', w.flatrate], ['f', [...(w.free || []), ...(w.ads || [])]], ['r', w.rent], ['b', w.buy]]) { const a = tidy(l); if (a.length) v.w[k] = a; } if (!Object.keys(v.w).length) delete v.w; }
  t[id] = v;
  if (f.type === 'tv') {                                  // every season and episode, for the Episodes view
    const show = await get(`/tv/${f.id}`), out = [];
    for (const z of show?.seasons || []) {
      if (!z.season_number || !z.episode_count) continue;
      const full = await get(`/tv/${f.id}/season/${z.season_number}`), e = (full?.episodes || []).map(x => [x.episode_number, x.name || '', x.air_date || '', x.still_path || '', cut(x.overview, 260)]);
      if (e.length) out.push({ n: z.season_number, p: z.poster_path || '', e });
    }
    if (out.length) ep[id] = out;
  }
}
const posters = Object.values(t).filter(v => v.p).length;
if (posters < 40) { console.log(`::error::Only ${posters} posters found, so the last good list stays.`); process.exit(1); }
fs.writeFileSync(OUT, JSON.stringify({ updated: new Date().toISOString(), t }));
fs.writeFileSync(OUT.replace('titles', 'episodes'), JSON.stringify({ updated: new Date().toISOString(), e: ep }));
const count = Object.values(ep).flat().reduce((a, z) => a + z.e.length, 0);
console.log(`${count} episodes in ${Object.values(ep).flat().length} seasons of ${Object.keys(ep).length} shows`);
console.log(`${posters} posters, ${Object.values(t).filter(v => v.w).length} with watch options. No match: ${missed.join(', ') || 'none'}`);
