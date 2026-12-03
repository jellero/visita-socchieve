/* Genera una pagina statica per ogni percorso (percorsi/<id>/index.html), sitemap.xml e robots.txt.
   Servono a Google (un indirizzo vero per sentiero) e alle anteprime dei link condivisi (WhatsApp, Facebook).
   I visitatori vengono portati subito al percorso interattivo; i motori di ricerca leggono il testo.
   Uso (dalla cartella del sito):  node tools/build_pages.js
   Cambiare BASE quando il sito passa al dominio definitivo. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const BASE = process.env.BASE || 'https://jellero.github.io/visita-socchieve/';
const root = path.join(__dirname, '..');
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['data.js', 'stories.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8').replace(/^const VS\b/m, 'var VS'), ctx);
const VS = ctx.VS, ST = ctx.VS_STORIES;
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cut = (s, n) => s.length > n ? s.slice(0, n).replace(/\s\S*$/, '') + '…' : s;
const DIFF = { T: 'Turistico', E: 'Escursionistico', EE: 'Escursionisti esperti' };
const today = new Date().toISOString().slice(0, 10);
const urls = [[BASE, '1.0']];

for (const t of VS.trails) {
  const S = ST[t.id]; if (!S) continue;
  const desc = (t.t && t.t.it) || '', url = `${BASE}percorsi/${t.id}/`, img = `${BASE}img/${t.img}`;
  const stats = t.upd ? '' : `${t.km} km · dislivello ${t.est ? 'circa ' : ''}${t.gain} m · ${t.h} · ${t.d} ${DIFF[t.d] || ''}`;
  const body = S.s.map(s => `<h2>${esc(s.h || '')}</h2>` + s.b.map(b => b.p && !/^scarica la mappa/i.test(b.p) ? `<p>${esc(b.p)}</p>` : b.img ? `<img loading="lazy" src="../../img/${esc(b.img)}" alt="${esc(b.alt || '')}">` : '').join('')).join('\n');
  const ld = { '@context': 'https://schema.org', '@type': 'TouristAttraction', name: t.n, description: desc, url, image: img, isAccessibleForFree: true, address: { '@type': 'PostalAddress', addressLocality: t.com, addressRegion: 'UD', addressCountry: 'IT' } };
  const html = `<!doctype html>
<html lang="it">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.n)} · Percorsi di pietre · Visita Socchieve</title>
<meta name="description" content="${esc(cut(desc, 155))}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Visita Socchieve">
<meta property="og:locale" content="it_IT">
<meta property="og:title" content="${esc(t.n)} · Visita Socchieve">
<meta property="og:description" content="${esc(cut(desc, 200))}">
<meta property="og:image" content="${img}">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#17363b">
<link rel="icon" href="../../img/icon-192.png">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script>if (!/bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|preview/i.test(navigator.userAgent)) location.replace('../../#sentiero-${t.id}');</script>
<style>body{font:17px/1.7 system-ui,sans-serif;max-width:760px;margin:0 auto;padding:24px;color:#22262a}img{max-width:100%;height:auto;border-radius:8px}h1{font-family:Georgia,serif;font-weight:400;font-size:40px;line-height:1.1}a.b{display:inline-block;background:#17363b;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none}</style>
<p><a href="../../">Visita Socchieve</a> · <a href="../../#sentieri">Percorsi di pietre</a> · ${esc(t.com)}</p>
<h1>${esc(t.n)}</h1>
<p><b>${esc(stats)}</b>${t.from && t.from !== '—' ? ` · Partenza: ${esc(t.from)}` : ''}${t.cai ? ` · Sentiero CAI ${esc(t.cai)}` : ''}</p>
<p><a class="b" href="../../#sentiero-${t.id}">Apri il percorso con la mappa interattiva →</a></p>
<img src="../../img/${esc(t.img)}" alt="">
<p>${esc(desc)}</p>
${body}
<p><a class="b" href="../../#sentiero-${t.id}">Apri il percorso con la mappa interattiva →</a></p>
<p><small>© Comune di Socchieve · Percorsi di pietre</small></p>
</html>
`;
  fs.mkdirSync(path.join(root, 'percorsi', t.id), { recursive: true });
  fs.writeFileSync(path.join(root, 'percorsi', t.id, 'index.html'), html);
  urls.push([url, '0.8']);
}
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, p]) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod><priority>${p}</priority></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`);
console.log('pagine percorsi:', urls.length - 1);

/* Indirizzi da non perdere:
   - /go è il link dei QR code già stampati lungo i percorsi di Allerta i Sensi: deve restare per sempre.
   - gli indirizzi del vecchio sito (Drupal) portano alle pagine nuove, così link salvati e Google non finiscono su errori. */
const redirect = (rel, target, canon) => {
  const dir = path.join(root, ...rel.split('/')); fs.mkdirSync(dir, { recursive: true });
  const up = '../'.repeat(rel.split('/').length);
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html>
<html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Visita Socchieve</title>
<link rel="canonical" href="${canon}">
<meta http-equiv="refresh" content="0; url=${up}${target}">
<script>location.replace('${up}${target}')</script>
<p style="font:17px system-ui;padding:24px"><a href="${up}${target}">Visita Socchieve →</a></p>
</html>
`);
};
redirect('go', '#go', `${BASE}go/`);
const OLD = { homepage: '#home', territorio: '#territorio', storia: '#storia', 'servizi-turistici': '#ospitalita', 'percorsi-di-pietre': '#sentieri', contatti: '#info' };
for (const [p, h] of Object.entries(OLD)) redirect(p, h, BASE);
let nOld = 0;
for (const [id, S] of Object.entries(ST)) {
  const m = /visitasocchieve\.it\/(percorsi-di-pietre\/[^/?#]+)/.exec(S.src || ''); if (!m) continue;
  redirect(m[1], `#sentiero-${id}`, `${BASE}percorsi/${id}/`); nOld++;
}
console.log('reindirizzamenti: /go, ' + Object.keys(OLD).length + ' pagine, ' + nOld + ' percorsi del vecchio sito');
