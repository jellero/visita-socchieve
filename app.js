{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast('Spazio locale esaurito: in produzione i file vanno sul server.'); return false; } }
};
let L = LS.get('vs-lang', 'it');
const U = k => (VS.ui[L] && VS.ui[L][k] !== undefined) ? VS.ui[L][k] : VS.ui.it[k];
const T = o => o ? (o[L] || o.it || '') : '';
const PROD = 'https://visitasocchieve.it';
const MONTHS = { it:['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'], en:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], de:['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'], fur:['Zen','Fev','Mar','Avr','Mai','Jug','Lui','Avo','Set','Otu','Nov','Dic'] };
const TODAY = new Date('2026-12-02');

/* ---------- stato (in produzione: API Slim 4) ---------- */
function seedMedia() {
  const m = VS.photos.map((p, i) => ({ id: 'p' + i, type: 'img', src: 'img/' + p[0], title: { it: p[1] }, album: p[2], village: p[3], tags: [], credit: 'Comune di Socchieve', on: true, date: '2018-06-01' }));
  VS.videos.forEach((v, i) => m.push({ id: 'v' + i, type: 'video', src: 'img/' + v.img, yt: v.yt, title: { it: v.n }, album: 'Video', village: 'socchieve', tags: ['video'], credit: v.by, on: true, date: '2018-06-01' }));
  return m;
}
let numbers = LS.get('vs-numbers', VS.numbers);
let media = LS.get('vs-media', null) || seedMedia();
let events = LS.get('vs-events', VS.events);
let totems = LS.get('vs-totems', VS.totems);
let ticker = LS.get('vs-ticker', 'Benvenuti a Socchieve · Sentieri della conca di Pani aperti · In caso di emergenza chiamate il 112');
const saveAll = () => { LS.set('vs-numbers', numbers); LS.set('vs-events', events); LS.set('vs-totems', totems); LS.set('vs-ticker', ticker); LS.set('vs-media', media); };

/* IndexedDB per i file caricati dal backoffice */
const IDB = {
  db: null,
  open() { return new Promise((res, rej) => { if (this.db) return res(this.db); try { const r = indexedDB.open('vs-media', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => { this.db = r.result; res(this.db); }; r.onerror = () => rej(r.error); } catch (e) { rej(e); } }); },
  async tx(mode, fn) { const db = await this.open(); return new Promise((res, rej) => { const t = db.transaction('f', mode); const st = t.objectStore('f'); const r = fn(st); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); },
  put(k, v) { return this.tx('readwrite', s => s.put(v, k)); },
  get(k) { return this.tx('readonly', s => s.get(k)); },
  del(k) { return this.tx('readwrite', s => s.delete(k)); }
};
const blobCache = {};
async function fullSrc(m) {
  if (!m.idb) return m.src;
  if (blobCache[m.id]) return blobCache[m.id];
  try { const b = await IDB.get(m.id); if (b) return (blobCache[m.id] = URL.createObjectURL(b)); } catch (e) {}
  return m.src;
}

function toast(msg) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; document.body.appendChild(d); setTimeout(() => d.remove(), 3200); }
const fmtDate = s => { const d = new Date(s); return { d: d.getDate(), m: MONTHS[L][d.getMonth()], y: d.getFullYear() }; };
const village = id => VS.villages.find(v => v.id === id);
const trail = id => VS.trails.find(t => t.id === id);

/* ---------- testi aggiuntivi ---------- */
const X = {
  it: { welcome:'Benvenuti a', heroSub:'Otto paesi tra il Tagliamento e il Col Gentile', know:'Conoscere il territorio', introT:'Socchieve, il paese "sub clivo"', introP:'Situato tra le Dolomiti Friulane e quelle Pesarine, nella vallata dell\'alto Tagliamento tra Enemonzo e Ampezzo, Socchieve è uno dei comuni più antichi della Carnia. Otto paesi, un ambiente incontaminato che va dall\'acqua del Tagliamento alle vette, tradizioni, cultura e specialità agroalimentari: una vacanza all\'insegna del cammino, nel silenzio e nel rispetto della natura.', sVill:'frazioni', sTrails:'sentieri', sAlt:'Col Gentile', sChurch:'San Martino', natureK:'Esplora la natura', natureT:'Dal fiume alle casere', natureP:'Prati, faggete, stavoli e cascate: ogni percorso racconta una storia. Respira l\'aria pulita e goditi la pace dei luoghi.', featK:'Percorsi consigliati', featT:'Sentieri da non perdere', featP:'Una selezione di itinerari con scheda, foto e mappa del percorso.', villK:'Otto paesi, una comunità', villT:'Le frazioni', quote:'Vi offriremo un ambiente incontaminato che si estende dall\'acqua del Tagliamento fino alle vette delle vicine Dolomiti Friulane.', quoteBy:'Dal saluto dell\'Amministrazione comunale', usefulK:'Prima di partire', wxT:'Meteo', wxSample:'Valori di esempio · in produzione dati OSMER FVG', nextEv:'Prossimo appuntamento', projK:'Un progetto per tre borghi', galK:'Lo sguardo su Socchieve', galT:'Foto e video', partK:'In rete con', iFr:'Otto paesi tra fondovalle e versante al sole, ognuno con la sua chiesa e la sua storia.', iSt:'Dal castello medievale agli affreschi di Gian Francesco da Tolmezzo.', iTr:'Diciotto itinerari tra Socchieve, Ampezzo e Preone, con schede e PDF.', iMap:'La valle disegnata: paesi, fiumi, sentieri e totem informativi.', iEv:'Rassegne, incontri e camminate guidate tutto l\'anno.', iSv:'Numeri utili, emergenze, farmacia e uffici comunali.', menuFoot:'Comune di Socchieve · Provincia di Udine · Friuli Venezia Giulia', page:'Pagina', villages8:'Le otto frazioni', timeline:'Le tappe della storia' },
  en: { welcome:'Welcome to', heroSub:'Eight villages between the Tagliamento and Col Gentile', know:'Discover the area', introT:'Socchieve, the village "sub clivo"', introP:'Between the Friulian and Pesarine Dolomites, in the upper Tagliamento valley between Enemonzo and Ampezzo, Socchieve is one of the oldest municipalities in Carnia. Eight villages, unspoilt nature from the river to the peaks, traditions, culture and local food: a holiday on foot, in silence and respect for nature.', sVill:'villages', sTrails:'trails', sAlt:'Col Gentile', sChurch:'San Martino', natureK:'Explore nature', natureT:'From the river to the mountain huts', natureP:'Meadows, beech woods, haybarns and waterfalls: every path tells a story.', featK:'Recommended routes', featT:'Trails not to miss', featP:'A selection of routes with description, photos and route map.', villK:'Eight villages, one community', villT:'The villages', quote:'We offer you unspoilt nature stretching from the waters of the Tagliamento to the peaks of the Friulian Dolomites.', quoteBy:'From the Municipality\'s welcome', usefulK:'Before you go', wxT:'Weather', wxSample:'Sample values · live data from OSMER FVG in production', nextEv:'Next event', projK:'One project, three villages', galK:'Looking at Socchieve', galT:'Photos & videos', partK:'Partners', iFr:'Eight villages on the valley floor and the sunny slope, each with its church and story.', iSt:'From the medieval castle to the frescoes of Gian Francesco da Tolmezzo.', iTr:'Eighteen routes across Socchieve, Ampezzo and Preone, with guides and PDFs.', iMap:'The valley drawn: villages, rivers, trails and information kiosks.', iEv:'Fairs, talks and guided walks all year round.', iSv:'Useful numbers, emergencies, pharmacy and town hall.', menuFoot:'Municipality of Socchieve · Udine · Friuli Venezia Giulia', page:'Page', villages8:'The eight villages', timeline:'Milestones' },
  de: { welcome:'Willkommen in', heroSub:'Acht Dörfer zwischen Tagliamento und Col Gentile', know:'Das Gebiet entdecken', introT:'Socchieve, das Dorf „sub clivo"', introP:'Zwischen Friauler und Pesariner Dolomiten, im oberen Tagliamento-Tal zwischen Enemonzo und Ampezzo, ist Socchieve eine der ältesten Gemeinden Karniens. Acht Dörfer, unberührte Natur vom Fluss bis zu den Gipfeln, Traditionen, Kultur und regionale Spezialitäten: Urlaub zu Fuß, in Stille und im Einklang mit der Natur.', sVill:'Ortschaften', sTrails:'Wege', sAlt:'Col Gentile', sChurch:'San Martino', natureK:'Natur erleben', natureT:'Vom Fluss zu den Almhütten', natureP:'Wiesen, Buchenwälder, Heustadel und Wasserfälle: jeder Weg erzählt eine Geschichte.', featK:'Empfohlene Touren', featT:'Wege, die man gehen muss', featP:'Eine Auswahl an Touren mit Beschreibung, Fotos und Wegkarte.', villK:'Acht Dörfer, eine Gemeinschaft', villT:'Die Ortschaften', quote:'Wir bieten Ihnen unberührte Natur vom Wasser des Tagliamento bis zu den Gipfeln der Friauler Dolomiten.', quoteBy:'Aus dem Grußwort der Gemeinde', usefulK:'Vor dem Aufbruch', wxT:'Wetter', wxSample:'Beispielwerte · im Betrieb Daten von OSMER FVG', nextEv:'Nächster Termin', projK:'Ein Projekt, drei Dörfer', galK:'Blicke auf Socchieve', galT:'Fotos & Videos', partK:'Partner', iFr:'Acht Dörfer im Tal und am Sonnenhang, jedes mit Kirche und Geschichte.', iSt:'Von der mittelalterlichen Burg zu den Fresken Gian Francescos da Tolmezzo.', iTr:'Achtzehn Touren zwischen Socchieve, Ampezzo und Preone, mit PDF.', iMap:'Das Tal gezeichnet: Dörfer, Flüsse, Wege und Info-Stelen.', iEv:'Messen, Vorträge und geführte Wanderungen das ganze Jahr.', iSv:'Wichtige Nummern, Notruf, Apotheke und Gemeindeamt.', menuFoot:'Gemeinde Socchieve · Udine · Friaul-Julisch Venetien', page:'Seite', villages8:'Die acht Ortschaften', timeline:'Stationen der Geschichte' },
  fur: { welcome:'Benvignûts a', heroSub:'Vot paîs tra il Tiliment e il Col Gentil', know:'Cognossi il teritori', introT:'Socleif, il paîs "sub clivo"', natureK:'Scuvierç la nature', featK:'Percors conseâts', villK:'Vot paîs, une comunitât', villT:'Lis frazions', usefulK:'Prime di partî', wxT:'Timp', nextEv:'Prossim apontament', projK:'Un progjet par trê borcs', galT:'Fotos e videos', partK:'In rêt cun', page:'Pagjine', villages8:'Lis vot frazions', timeline:'Lis tapis de storie' }
};
VS.langs.forEach(l => Object.assign(VS.ui[l.k], X[l.k] || {}));
const I = {
  pin:'<svg viewBox="0 0 40 40"><path d="M20 36s11-11 11-20a11 11 0 0 0-22 0c0 9 11 20 11 20z"/><circle cx="20" cy="16" r="4"/></svg>',
  book:'<svg viewBox="0 0 40 40"><path d="M6 9c5-2 10-2 14 1v22c-4-3-9-3-14-1zM34 9c-5-2-10-2-14 1v22c4-3 9-3 14-1z"/></svg>',
  path:'<svg viewBox="0 0 40 40"><path d="M8 35c6-6 18-4 20-10S14 18 16 12s10-6 14-7"/><circle cx="31" cy="5" r="2"/><path d="M5 35h6"/></svg>',
  map:'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15"/><path d="M26 14l-3 9-9 3 3-9z"/></svg>',
  cal:'<svg viewBox="0 0 40 40"><rect x="6" y="9" width="28" height="25"/><path d="M6 16h28M13 5v7M27 5v7"/></svg>',
  phone:'<svg viewBox="0 0 40 40"><path d="M11 6h6l3 8-4 3c2 4 4 6 8 8l3-4 8 3v6c0 2-2 4-4 4C18 34 6 22 6 10c0-2 2-4 5-4z"/></svg>',
  sun:'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="7"/><path d="M20 4v5M20 31v5M4 20h5M31 20h5M8.7 8.7l3.5 3.5M27.8 27.8l3.5 3.5M8.7 31.3l3.5-3.5M27.8 12.2l3.5-3.5"/></svg>',
  star:'<svg viewBox="0 0 40 40"><path d="M20 5l4.5 10 10.5 1-8 7 2.5 11L20 28l-9.5 6L13 23l-8-7 10.5-1z"/></svg>'
};

/* ---------- mappa disegnata della valle ---------- */
function mapSVG(o = {}) {
  const hi = o.hi || null, list = o.trails || VS.trails, here = o.here || null;
  let s = `<svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mappa della valle di Socchieve">
  <defs><linearGradient id="gm1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fa58f"/><stop offset="1" stop-color="#c6d1bd"/></linearGradient><linearGradient id="gm2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#c3cdb8"/><stop offset="1" stop-color="#93a690"/></linearGradient><pattern id="trees" width="18" height="16" patternUnits="userSpaceOnUse"><path d="M9 2l5 9H4z" fill="#6f8a70" opacity=".35"/></pattern></defs>
  <rect width="1000" height="600" fill="#eef0e8"/>
  <path d="M0 0H1000V232C900 252 820 200 720 226C640 246 600 182 520 206C450 232 400 162 330 192C250 222 200 152 120 177C70 192 30 172 0 182Z" fill="url(#gm1)"/>
  <path d="M0 0H1000V232C900 252 820 200 720 226C640 246 600 182 520 206C450 232 400 162 330 192C250 222 200 152 120 177C70 192 30 172 0 182Z" fill="url(#trees)"/>
  <path d="M0 0H1000V122C930 142 880 62 800 92C720 122 690 32 610 57C540 82 500 22 430 47C360 72 330 12 260 37C190 62 150 17 80 42C40 57 20 42 0 52Z" fill="#7a917a"/>
  <path d="M330 42 362 18 398 50ZM582 47 612 24 644 54Z" fill="#fbfbf7"/>
  <path d="M0 600H1000V470C920 430 850 500 770 455C700 420 650 480 560 450C480 425 420 470 330 440C250 415 180 470 100 430C60 410 30 430 0 420Z" fill="url(#gm2)"/>
  <path d="M0 600H1000V470C920 430 850 500 770 455C700 420 650 480 560 450C480 425 420 470 330 440C250 415 180 470 100 430C60 410 30 430 0 420Z" fill="url(#trees)"/>
  <path d="M0 330C120 320 200 345 300 345C380 345 430 372 520 370C640 367 760 340 1000 345V395C800 395 640 410 520 405C420 400 360 390 300 385C200 380 120 370 0 375Z" fill="#f6f6ef"/>
  <path d="M0 352C130 345 230 365 320 368S470 382 540 380 760 360 1000 365" fill="none" stroke="#7fb2c2" stroke-width="16" stroke-linecap="round"/>
  <path d="M0 352C130 345 230 365 320 368S470 382 540 380 760 360 1000 365" fill="none" stroke="#a9cfda" stroke-width="5" stroke-linecap="round"/>
  <path d="M110 110C150 180 220 230 290 280S390 350 415 375" fill="none" stroke="#7fb2c2" stroke-width="6" stroke-linecap="round"/>
  <path d="M760 600C745 560 735 520 720 470S690 420 690 395" fill="none" stroke="#7fb2c2" stroke-width="5"/>
  <path d="M0 332C150 322 250 342 330 340S520 352 620 348 820 330 1000 335" fill="none" stroke="#9a978c" stroke-width="2.5" stroke-dasharray="1 6" stroke-linecap="round"/>
  <g font-size="14" fill="#3a4a40" letter-spacing="1"><text x="364" y="14" text-anchor="middle">COL GENTILE 2076</text><text x="612" y="17" text-anchor="middle">CRETA DI PIL 1915</text><text x="490" y="102" text-anchor="middle" font-size="12">M. NOLIA</text><text x="20" y="560" font-size="12">M. TINISA ↙</text><text x="985" y="72" text-anchor="end" font-size="12">M. AMARIANA →</text></g>
  <g font-size="16" fill="#3f7a8c" font-style="italic" font-family="Cormorant Garamond,serif"><text x="815" y="390">Tagliamento</text><text x="210" y="212" transform="rotate(38 210 212)">Lumiei</text><text x="745" y="560" transform="rotate(-70 745 560)">Arzino</text></g>
  <g font-size="15" fill="#5e6660"><text x="125" y="292" text-anchor="middle">Ampezzo</text><text x="690" y="476" text-anchor="middle">Preone</text><text x="930" y="326" text-anchor="middle">Enemonzo</text><text x="560" y="96" text-anchor="middle" font-size="13">Conca di Pani</text><text x="45" y="172" font-size="13">Cima Corso</text><text x="378" y="452" font-size="12">Lago di Caprizi ↓</text></g>
  <circle cx="125" cy="268" r="5" fill="#5e6660"/><circle cx="680" cy="448" r="5" fill="#5e6660"/><circle cx="930" cy="335" r="4" fill="#5e6660"/>`;
  list.filter(t => t.path).forEach(t => { s += `<path class="trailpath${hi === t.id ? ' on' : ''}" data-trail="${t.id}" d="${t.path}"><title>${esc(t.n)}</title></path>`; });
  VS.villages.forEach(v => { s += `<g class="vpin" data-v="${v.id}"><circle cx="${v.x}" cy="${v.y}" r="9" fill="#a9834f" stroke="#fff" stroke-width="3"/><text x="${v.x + 13}" y="${v.y - 9}" font-size="20" fill="#17363b" font-family="Cormorant Garamond,serif" font-weight="600">${v.n}</text></g>`; });
  if (o.totems !== false) totems.forEach(tt => { const me = here === tt.id; s += `<g data-totem="${tt.id}" style="cursor:pointer"><rect x="${tt.x - 8}" y="${tt.y - 30}" width="16" height="24" fill="${me ? '#c8372a' : '#17363b'}" stroke="#fff" stroke-width="1.5"/><text x="${tt.x}" y="${tt.y - 13}" font-size="13" text-anchor="middle" fill="#fff" style="stroke:none" font-family="Cormorant Garamond,serif" font-weight="700">i</text>${me ? `<circle cx="${tt.x}" cy="${tt.y - 18}" r="22" fill="none" stroke="#c8372a" stroke-width="2.5"><animate attributeName="r" values="16;30;16" dur="2s" repeatCount="indefinite"/></circle><text x="${tt.x + 18}" y="${tt.y + 14}" font-size="18" fill="#c8372a">${esc(U('youarehere'))}</text>` : ''}</g>`; });
  return s + '</svg>';
}
const legend = () => `<div class="maplegend"><span><i style="background:#c8372a"></i>${esc(U('trails'))}</span><span><i style="background:#a9834f;width:10px;height:10px;border-radius:50%"></i>${esc(U('villages'))}</span><span><i style="background:#7fb2c2;height:6px"></i>Tagliamento, Lumiei</span><span><i style="background:#17363b;width:9px;height:13px"></i>${esc(U('totem'))}</span><span>Mappa illustrata, non in scala</span></div>`;

/* ---------- componenti ---------- */
const wm = t => `<span class="wm" title="Segnavia CAI"><i></i><b>${t.cai || ''}</b><i></i></span>`;
const dtag = d => `<span class="tag ${d === 'EE' ? 'r' : d === 'E' ? 'y' : 'g'}">${d} · ${esc(U('difficulty')[d])}</span>`;
const excerpt = (s, n) => s.length > n ? s.slice(0, n).replace(/\s\S*$/, '') + '…' : s;
function trailCard(t) {
  const st = t.upd ? `<span>${esc(U('inUpdate'))}</span>` : `<span><small>${esc(U('dist'))}</small>${t.km} km</span><span><small>${esc(U('gain'))}</small>${t.est ? '≈' : ''}${t.gain} m</span><span><small>${esc(U('time'))}</small>${t.h}</span><span><small>${esc(U('diff'))}</small>${t.d}</span>`;
  return `<a class="tcard" href="#sentiero-${t.id}" data-hover="${t.id}"><div class="ph"><img loading="lazy" src="img/${t.img}" alt=""><span class="tcom">${esc(t.com)}</span><div class="tstats">${st}</div></div><div class="tb"><div class="row">${wm(t)}<span class="small muted">${esc(t.from)}</span>${tstatus[t.id] && ST[tstatus[t.id].s] ? `<span class="sdot ${ST[tstatus[t.id].s][0]}" title="${esc(N('status'))}: ${esc(N(ST[tstatus[t.id].s][1]))}"></span>` : ''}</div><h3>${esc(t.n)}</h3><p>${esc(excerpt(T(t.t), 130))}</p><span class="more">${esc(U('discover'))} →</span></div></a>`;
}
function pageHero(img, kick, title, crumb) { return `<section class="phero"><img src="img/${img}" alt=""><div><span class="kick">${esc(kick)}</span><h1>${esc(title)}</h1><p class="crumb">${esc(U('home'))} · ${esc(crumb || title)}</p></div></section>`; }
function intro(kick, title, lead) { return `<div class="narrow"><div class="vline"></div><span class="kick">${esc(kick)}</span><h2 class="ttl">${esc(title)}</h2>${lead ? `<p class="lead" style="margin-top:18px">${esc(lead)}</p>` : ''}</div>`; }
const FPROJ = [{ n: 'Aghis Limpidis e Mons di Pâs', h: 'progetto', k: 'p1', f: 'p1f' }, { n: 'Allerta i Sensi · Conca di Pani', h: 'pani', k: 'p2', f: 'p2f' }, { n: 'Percorsi di pietre', h: 'sentieri', k: 'p3', f: 'p3f' }];
const FTX = {
  it: { proj: 'Progetti collegati', p1: 'Rigenerazione dei borghi di Ampezzo, Preone e Socchieve: sentieri storici, totem, coworking, archivio e arte sacra.', p1f: 'PNRR · M1C3 Investimento 2.1 Attrattività dei borghi, Linea B · Finanziato dall’Unione europea – NextGenerationEU', p2: 'Paesaggi di alta quota sul Col Gentile: gli stavoli della Congregazione e i luoghi della battaglia del 1944.', p2f: 'Socchieve capofila con Ampezzo, Enemonzo, Ovaro e Raveo · Regione FVG, L.R. 25/2016', p3: 'I diciotto itinerari storici tra Ampezzo, Preone e Socchieve, con schede e mappe.', p3f: 'Comuni di Ampezzo, Preone e Socchieve · dal 2017', copy: 'Progetto di valorizzazione del territorio, realizzato dal Comune di Socchieve.', dev: 'Sviluppo web' },
  en: { proj: 'Related projects', p1: 'Regeneration of the villages of Ampezzo, Preone and Socchieve: historic trails, info points, coworking, archive and sacred art.', p1f: 'NRRP · M1C3 Investment 2.1 Attractiveness of villages, Line B · Funded by the European Union – NextGenerationEU', p2: 'High-altitude landscapes on Col Gentile: the Congregation haylofts and the sites of the 1944 battle.', p2f: 'Socchieve as lead partner with Ampezzo, Enemonzo, Ovaro and Raveo · FVG Region, Regional Law 25/2016', p3: 'The eighteen historic routes between Ampezzo, Preone and Socchieve, with trail sheets and maps.', p3f: 'Municipalities of Ampezzo, Preone and Socchieve · since 2017', copy: 'A project to promote the area, by the Municipality of Socchieve.', dev: 'Web development' },
  de: { proj: 'Verbundene Projekte', p1: 'Erneuerung der Dörfer Ampezzo, Preone und Socchieve: historische Wege, Infostelen, Coworking, Archiv und sakrale Kunst.', p1f: 'PNRR · M1C3 Investition 2.1 Attraktivität der Dörfer, Linie B · Finanziert von der Europäischen Union – NextGenerationEU', p2: 'Hochgelegene Landschaften am Col Gentile: die Stadel der Congregazione und die Orte der Schlacht von 1944.', p2f: 'Socchieve federführend mit Ampezzo, Enemonzo, Ovaro und Raveo · Region FVG, Landesgesetz 25/2016', p3: 'Die achtzehn historischen Wege zwischen Ampezzo, Preone und Socchieve, mit Wegblättern und Karten.', p3f: 'Gemeinden Ampezzo, Preone und Socchieve · seit 2017', copy: 'Projekt zur Aufwertung des Gebiets, umgesetzt von der Gemeinde Socchieve.', dev: 'Webentwicklung' } };
const FT = k => (FTX[L] || FTX.it)[k] || FTX.it[k];
function footer() {
  return `<section class="band paper" style="padding-block:56px"><div class="wrap"><p class="kick" style="text-align:center">${esc(U('partK'))}</p><div class="logos" style="margin-top:20px">${[['logo_logo-parcodolomitifriulane.jpg', 'http://www.parcodolomitifriulane.it/', 'Parco Dolomiti Friulane'], ['logo_logo-carniarmonie.png', 'https://carniarmonie.it/luoghi/socchieve/', 'Carniarmonie'], ['logo_logo_bai_trasparente-223x300.png', 'https://www.borghiautenticiditalia.it/', 'Borghi Autentici d\'Italia'], ['logo_logo-archeofriuli.png', 'http://www.archeofriuli.it/', 'ArcheoFriuli'], ['logo_borghi-viaggio-italiano-logo.png', 'https://borghi.cultura.gov.it/category/socchieve/', 'Borghi – Viaggio italiano']].map(l => `<a href="${l[1]}" title="${esc(l[2])}"><img src="img/${l[0]}" alt="${esc(l[2])}"></a>`).join('')}</div></div></section>
  <footer class="band" style="padding-block:64px 28px"><div class="wrap"><div class="cols">
  <div><a class="logo" href="#home" style="color:#fff;margin-bottom:18px"><img src="img/stemma.png" alt=""><span><b>Visita Socchieve</b><i>Carnia · Alta Val Tagliamento</i></span></a><p>${esc(U('footerNote'))}</p><p>Nonta · Mediis · Priuso · Lungis · Dilignidis · Feltrone · Viaso · Socchieve</p></div>
  <div><h4>${esc(U('trails'))}</h4><p><a href="#sentieri">${esc(U('allTrails'))}</a><br><a href="#territorio">${esc(U('terr'))}</a><br><a href="#storia">${esc(U('culture'))}</a><br><a href="#progetto">${esc(U('project'))}</a><br><a href="#pani">${esc(U('pani'))}</a></p></div>
  <div><h4>${esc(U('services'))}</h4><p><a href="#servizi">112 · ${esc(U('emergency'))}</a><br><a href="#ospitalita">${esc(U('stay'))}</a><br><a href="#eventi">${esc(U('events'))}</a><br><a href="#media">${esc(U('media'))}</a></p></div>
  <div><h4>${esc(U('info'))}</h4><p>Comune di Socchieve<br><a href="tel:+39043380080">tel. +39 0433 80080</a><br><a href="http://www.comune.socchieve.ud.it/">comune.socchieve.ud.it</a></p></div>
  </div>
  <div class="fproj"><h4>${esc(FT('proj'))}</h4><div class="fpgrid">${FPROJ.map(x => `<a href="#${x.h}"><b>${esc(x.n)}</b><span>${esc(FT(x.k))}</span><small>${esc(FT(x.f))}</small></a>`).join('')}</div></div>
  <div class="bot"><span>© ${new Date().getFullYear()} Visita Socchieve – ${esc(FT('copy'))}<br>${esc(FT('dev'))}: <a href="https://www.jdevpro.it/" rel="noopener">Jacopo Ellero — JDevPro</a><br><small style="opacity:.7">${esc(U('demoNote'))}</small></span><span><a href="#admin">${esc(U('admin'))}</a> · <a href="#totem-T01">${esc(U('totem'))} T01</a> · <a href="#proposte">Proposte</a> · <a href="#privacy">${esc(N('privacy'))}</a> · <a href="#accessibilita">${esc(N('a11y'))}</a></span></div></div></footer>`;
}

/* ---------- viste pubbliche ---------- */
const V = {};
const SLIDES = [['dalungisversomediis.jpg', 'Lungis e la vallata verso Mediis'], ['chiesetta-lungis-al-tramonto.jpg', 'La chiesa di Lungis al tramonto'], ['lago-nonta.jpg', 'La campagna di Nonta dopo la pioggia'], ['borgsiegalungis.jpg', 'Borgo Siega sul Lumiei'], ['feltrone.jpg', 'Feltrone, il paese più alto']];
V.home = () => {
  const up = events.filter(e => new Date(e.d) >= TODAY).sort((a, b) => a.d.localeCompare(b.d));
  const feat = ['pani', 'melarias', 'castoia', 'chiarzo'].map(trail);
  const pics = media.filter(m => m.on && m.type === 'img').slice(0, 12);
  const nature = [['panorama-stali-grant.jpg', 'Stali Grant', 'Conca di Pani'], ['abetaia.jpg', 'L\'abetaia', 'Casera Chiarzò'], ['amariana.jpg', 'Il monte Amariana', 'da Feltrone'], ['guado-lumiei.jpg', 'Il guado sul Lumiei', 'Socchieve'], ['lago-nonta.jpg', 'Il "lago" di Nonta', 'Nonta'], ['prima-cascatella.jpg', 'Le cascate dell\'Arzino', 'Preone'], ['punto-osservazione-biotopo-1.jpg', 'La torbiera', 'Cima Corso'], ['fiore.jpg', 'Fioriture', 'Lungis']];
  return `<section class="slider" id="slider">${SLIDES.map((s, i) => `<div class="slide${i ? '' : ' on'}"><img src="img/${s[0]}" alt="${esc(s[1])}" ${i ? 'loading="lazy"' : ''}></div>`).join('')}
  <div class="scenter"><span class="kick">${esc(U('welcome'))}</span><h1>Socchieve</h1><p>${esc(U('heroSub'))}</p><div class="row" style="justify-content:center;margin-top:30px"><a class="btn w" href="#sentieri">${esc(U('ctaTrails'))}</a><a class="btn f" href="#mappa">${esc(U('ctaMap'))}</a></div></div>
  <div class="scue"></div><div class="sbar"><button class="sarrow" id="sprev" aria-label="${esc(U('prev'))}">←</button><button class="sarrow" id="snext" aria-label="${esc(U('next'))}">→</button><span class="cap" id="scap">${esc(SLIDES[0][1])}</span><span class="cnt" id="scnt">01 / 0${SLIDES.length}</span></div></section>

  <section class="band paper"><div class="wrap">${intro(U('know'), U('introT'), U('introP'))}
  <div class="stats4"><div><b>8</b><span>${esc(U('sVill'))}</span></div><div><b>${VS.trails.length}</b><span>${esc(U('sTrails'))}</span></div><div><b>2076 m</b><span>${esc(U('sAlt'))}</span></div><div><b>XV sec.</b><span>${esc(U('sChurch'))}</span></div></div>
  <div class="icards">${[['pin', U('villages'), U('iFr'), '#territorio'], ['book', U('culture'), U('iSt'), '#storia'], ['path', U('trails'), U('iTr'), '#sentieri'], ['map', U('ctaMap'), U('iMap'), '#mappa'], ['cal', U('events'), U('iEv'), '#eventi'], ['phone', U('services'), U('iSv'), '#servizi']].map(c => `<a class="icard" href="${c[3]}">${I[c[0]]}<h3>${esc(c[1])}</h3><p>${esc(c[2] || '')}</p><span class="btn sm">${esc(U('discover'))}</span></a>`).join('')}</div></div></section>

  <section class="band"><div class="wrap"><div class="split" style="align-items:end;margin-bottom:40px"><div><span class="kick">${esc(U('natureK'))}</span><h2>${esc(U('natureT'))}</h2></div><p class="lead" style="margin:0">${esc(U('natureP'))}</p></div>
  <div class="strip" id="strip">${nature.map(n => `<figure><img loading="lazy" src="img/${n[0]}" alt=""><figcaption>${esc(n[1])}<small>${esc(n[2])}</small></figcaption></figure>`).join('')}</div><div class="ctrl"><button data-strip="-1" aria-label="${esc(U('prev'))}">←</button><button data-strip="1" aria-label="${esc(U('next'))}">→</button></div></div></section>

  <section class="band paper"><div class="wrap">${intro(U('featK'), U('featT'), U('featP'))}<div class="feat" style="margin-top:56px">${feat.map(trailCard).join('')}</div><p style="text-align:center;margin-top:44px"><a class="btn" href="#sentieri">${esc(U('allTrails'))} · ${VS.trails.length}</a></p></div></section>

  <section class="band" id="mappa"><div class="wrap"><div class="split" style="align-items:end;margin-bottom:34px"><div><span class="kick">${esc(U('villK'))}</span><h2>${esc(U('villT'))}</h2></div><p class="lead" style="margin:0">${esc(VS.villages.map(v => v.n).join(' · '))}</p></div>
  <div class="mosaic">${VS.villages.map(v => `<a href="#frazione-${v.id}"><img loading="lazy" src="img/${v.img}" alt=""><span>${v.n}<small>${v.alt} m</small></span></a>`).join('')}</div>
  <div class="mapbox" style="margin-top:50px">${mapSVG()}</div>${legend()}</div></section>

  <section class="qband band"><img loading="lazy" src="img/panoramica_viaso.jpg" alt=""><div class="wrap"><blockquote>“${esc(U('quote'))}”</blockquote><cite>${esc(U('quoteBy'))}</cite></div></section>

  <section class="band paper"><div class="wrap">${intro(U('usefulK'), U('info'), '')}<div class="tri" style="margin-top:50px">
  ${wxBox()}
  <div class="box"><h3>${I.phone}${esc(U('services'))}</h3><ul class="nl">${numbers.filter(n => n.on).map(n => `<li class="${n.cat === 'emergenza' ? 'em' : ''}"><span>${esc(n.n)}</span><a href="tel:${n.ph.replace(/[^\d+]/g, '')}">${esc(n.ph)}</a></li>`).join('')}</ul><p style="margin-top:16px"><a class="btn sm" href="#servizi">${esc(U('services'))}</a></p></div>
  <div class="box"><h3>${I.cal}${esc(U('nextEv'))}</h3>${up.slice(0, 3).map(evRow).join('')}<p style="margin-top:16px"><a class="btn sm" href="#eventi">${esc(U('events'))}</a></p></div></div></div></section>

  <section class="band dark"><div class="wrap split"><div><span class="kick">${esc(U('projK'))}</span><h2>Aghis Limpidis e Mons di Pâs</h2><p class="lead" style="margin:18px 0 26px">${esc(U('projIntro'))}. Sentieri storici con totem informativi, il coworking Cime CreAttive, l'archivio storico e l'arte sacra delle pievi digitalizzati. PNRR · Attrattività dei borghi.</p><div class="row"><a class="btn w" href="#progetto">${esc(U('discover'))}</a><a class="btn f" href="#totem-T01">${esc(U('totem'))} demo</a></div></div><div><div class="mapbox">${mapSVG({ trails: [] })}</div></div></div></section>

  <section class="band"><div class="wrap">${intro(U('galK'), U('galT'), '')}<div class="mas" style="margin-top:50px">${pics.map(m => `<button data-lb="${m.id}"><img loading="lazy" src="${m.src}" alt=""><figcaption>${esc(T(m.title))}</figcaption></button>`).join('')}</div>
  <div class="vids">${media.filter(m => m.type === 'video' && m.on).slice(0, 3).map(m => `<button data-lb="${m.id}"><div class="vi"><img loading="lazy" src="${m.src}" alt=""><span class="vbadge"></span></div><span>${esc(T(m.title))}</span></button>`).join('')}</div>
  <p style="text-align:center;margin-top:44px"><a class="btn" href="#media">${esc(U('media'))} · ${media.filter(m => m.on).length}</a></p></div></section>` + footer();
};

V.territorio = () => pageHero('dalungisversomediis.jpg', U('know'), U('terr')) +
  `<section class="band paper"><div class="wrap">${intro(U('villK'), U('villages8'), 'Socchieve si caratterizza per piccoli nuclei abitati distribuiti nella vallata, dove si incontrano il Lumiei e il Tagliamento, il re dei fiumi alpini. Sul versante al sole, attorno alle "taviele" (i campi coltivati), sorgono Lungis, Viaso, Dilignidis e Feltrone; a fondovalle, sulla via attiva sin dai tempi dei Romani, Socchieve, Nonta, Mediis e Priuso, l\'unico oltre il Tagliamento.')}<div class="mapbox" style="margin-top:50px">${mapSVG({ totems: false })}</div>${legend()}</div></section>` +
  VS.villages.map((v, i) => { const pois = VS.poi.filter(p => p.v === v.n), tr = VS.trails.filter(t => t.from.includes(v.n)); return `<section class="band ${i % 2 ? 'paper' : ''}" id="frazione-${v.id}"><div class="wrap split vblock"><img loading="lazy" src="img/${v.img}" alt="${v.n}" style="order:${i % 2}"><div><span class="vnum">0${i + 1}</span><span class="kick">${v.alt} m s.l.m.</span><h2>${v.n}</h2><p class="lead" style="margin:0 0 18px;color:var(--ink)">${esc(T(v.t))}</p>${pois.map(p => `<p class="small"><b>${esc(p.n)}</b> · ${esc(p.s)}</p>`).join('')}${tr.length ? `<div class="row" style="margin-top:14px">${tr.map(t => `<a class="chip" href="#sentiero-${t.id}">${wm(t)} ${esc(t.n)}</a>`).join('')}</div>` : ''}</div></div></section>`; }).join('') + footer();

let tf = { com: 'all', d: 'all', h: 'all', q: '' };
V.sentieri = () => pageHero('panorama-stali-grant.jpg', U('featK'), U('trails')) + `<section class="band paper"><div class="wrap">${intro('18 ' + U('sTrails'), U('allTrails'), 'I 18 itinerari dei "Percorsi di pietre" tra Ampezzo, Preone e Socchieve, che il progetto Aghis Limpidis e Mons di Pâs collega ai sentieri storici tra i borghi. Ogni percorso ha scheda, foto, mappa interattiva e PDF.')}
  <div class="mapbox" id="tmap" style="margin-top:50px">${mapSVG()}</div>${legend()}</div></section>
  <section class="band" style="padding-top:50px"><div class="wrap"><div class="fbar" id="tfilters">${['all', 'Socchieve', 'Ampezzo', 'Preone'].map(c => `<button class="chip" data-com="${c}" aria-pressed="${tf.com === c}">${c === 'all' ? esc(U('filterAll')) : c}</button>`).join('')}<span style="width:14px"></span>${['all', 'T', 'E', 'EE'].map(d => `<button class="chip" data-d="${d}" aria-pressed="${tf.d === d}">${d === 'all' ? esc(U('diff')) : d + ' · ' + esc(U('difficulty')[d])}</button>`).join('')}<span style="width:14px"></span>${['all', 'd1', 'd2', 'd3'].map(k => `<button class="chip" data-h="${k}" aria-pressed="${tf.h === k}">${esc(k === 'all' ? N('dur') : N(k))}</button>`).join('')}<input id="tq" type="search" placeholder="${esc(U('search'))}" value="${esc(tf.q)}" style="max-width:240px;margin-left:auto"></div><p class="small muted" id="tcount"></p><div class="tcards" id="tlist"></div></div></section>` + footer();
function drawTrails() {
  const q = tf.q.toLowerCase();
  const list = VS.trails.filter(t => (tf.com === 'all' || t.com === tf.com) && (tf.d === 'all' || t.d === tf.d) && durOk(t, tf.h) && (!q || (t.n + ' ' + T(t.t) + ' ' + t.from).toLowerCase().includes(q)));
  $('#tlist').innerHTML = list.map(trailCard).join('') || `<div class="empty"><p>${esc(U('noTrails'))}</p><button class="btn sm" id="treset">${esc(U('resetFilters'))}</button></div>`;
  const rb = $('#treset'); if (rb) rb.onclick = () => { tf.com = 'all'; tf.d = 'all'; tf.h = 'all'; tf.q = ''; $('#app').dataset.ln = ''; route(); const f = $('#tfilters'); if (f) f.scrollIntoView({ block: 'start' }); };
  $('#tcount').textContent = list.length + ' ' + U('results');
  $('#tmap').innerHTML = mapSVG({ trails: list });
}

V.storia = () => pageHero('chiesa-san-martino.jpg', 'Sub clivo', U('culture')) +
  `<section class="band paper"><div class="wrap">${intro('Tra le borgate più antiche della Carnia', 'Dal castello alla pieve', '')}
  <div class="cols2" style="margin-top:44px"><p class="drop1">Socchieve deve il suo nome all'espressione latina "sub clivo", sotto il colle, in riferimento alla pieve di Castoia che domina il centro abitato. Il borgo sorse probabilmente in epoca medievale, ma un insediamento, forse una vedetta, era presente già in epoca preistorica, in posizione strategica sulla valle del Tagliamento.</p><p>Tra il XII e il XIII secolo nel borgo venne edificato il castello, poi distrutto nel periodo patriarcale per costruire al suo posto la chiesa di San Martino. Edificata nel XV secolo, monumento nazionale e considerata uno dei monumenti più belli della Carnia, è famosa per gli affreschi di Gian Francesco da Tolmezzo nella volta del coro, della fine del Quattrocento.</p><p>Suggestiva è la pieve di Castoia, intitolata a Santa Maria Annunziata e situata sull'omonimo colle. Ogni frazione custodisce la sua chiesa: San Giovanni Battista a Viaso, San Gottardo a Dilignidis, San Giovanni Battista decollato a Lungis, i Santi Vito, Modesto e Crescenzia a Feltrone, San Giacomo a Priuso e il tempietto di San Maurizio a Nonta.</p><p class="small muted">Fonti: Borghi Autentici d'Italia; testi del sito Visita Socchieve.</p></div></div></section>
  <section class="band"><div class="wrap split" style="align-items:start"><div><span class="kick">${esc(U('timeline'))}</span><h2>Socchieve nel tempo</h2><div class="tl">${[['Preistoria', 'Probabile vedetta sul colle, in posizione strategica sulla valle del Tagliamento.'], ['XII–XIII sec.', 'Costruzione del castello, poi distrutto in epoca patriarcale.'], ['XV sec.', 'Chiesa di San Martino; a fine secolo gli affreschi di Gian Francesco da Tolmezzo. Chiese di Viaso e Dilignidis.'], ['XVI sec.', 'Chiese di Lungis, Feltrone e Priuso, con affreschi di Andrea Tessitori e statue della scuola di Giovanni Martini.'], ['1692', 'La frana di Borta, in località Caprizi.'], ['XVII sec.', 'Tempietto di San Maurizio a Nonta.'], ['2017', 'Percorsi di Pietre con Ampezzo e Preone.'], ['2026', 'Riapertura dell\'archivio storico comunale, riordinato e digitalizzato.']].map(r => `<div><b>${r[0]}</b><p style="margin:0">${r[1]}</p></div>`).join('')}</div></div><img loading="lazy" class="im" src="img/chiesalungisconorto.jpg" alt="Chiesa di Lungis" style="position:sticky;top:100px"></div></section>
  <section class="band paper"><div class="wrap">${intro(U('poi'), 'Chiese e luoghi sacri', '')}<div class="cards" style="margin-top:50px">${VS.poi.map(p => `<div class="card"><img loading="lazy" src="img/${p.img}" alt=""><div class="b"><span class="kick" style="margin:0;font-size:19px">${esc(p.v)} · ${esc(p.s)}</span><h3>${esc(p.n)}</h3><p>${esc(T(p.t))}</p></div></div>`).join('')}</div></div></section>` + footer();

V.progetto = () => pageHero('sentiero-pieve-di-castoia-e-stavolo-gerin.jpg', 'Acque limpide e montagne di pace', 'Aghis Limpidis e Mons di Pâs') +
  `<section class="band paper"><div class="wrap">${intro('PNRR · Attrattività dei borghi · Linea B', U('projIntro'), 'Un progetto di rigenerazione culturale e sociale che unisce tre borghi della Carnia: sentieri storici, servizi, nuove imprese e patrimonio digitalizzato. Questo sito è il punto d\'arrivo digitale dei totem sul territorio.')}
  <div class="stats4"><div><b>3</b><span>Comuni</span></div><div><b>${totems.length}</b><span>Totem proposti</span></div><div><b>${VS.trails.length}</b><span>Itinerari</span></div><div><b>4</b><span>Lingue</span></div></div></div></section>
  <section class="band"><div class="wrap">${intro('Le azioni', 'Cosa sta cambiando', '')}<div class="cards" style="margin-top:50px">
  ${[['Sentieri storici tra i borghi', 'Mappatura dei percorsi sulle mappe ottocentesche, documentazione fotografica, segnaletica e ripristino.', 'sentiero-pieve-di-castoia-e-stavolo-gerin.jpg'], ['Cime CreAttive', 'Il primo coworking comunale della Carnia, nel Centro culturale di Socchieve: postazioni, sala riunioni e incubatore d\'impresa con Friuli Innovazione.', 'socchieve.jpg'], ['Arte sacra delle pievi', 'Digitalizzazione del patrimonio artistico religioso delle chiese dell\'alta Val Tagliamento, con Curia e Soprintendenza.', 'chiesa-san-martino.jpg'], ['Archivio storico', 'Nuova sede, riordino e digitalizzazione. Apertura straordinaria il 23 maggio 2026.', 'iscrizione-pietra-2.jpg'], ['Comunità e associazioni', 'Formazione per gli enti del terzo settore, letture condivise, teatro di strada, residenze artistiche.', 'panchinamelars.jpg'], ['Pinacoteca Davanzo', 'Pannelli informativi a Palazzo Unfer di Ampezzo, sede anche del Museo Geologico della Carnia.', 'panoramica-ampezzo.jpg']].map(a => `<div class="card"><img loading="lazy" src="img/${a[2]}" alt=""><div class="b"><h3>${a[0]}</h3><p>${a[1]}</p></div></div>`).join('')}</div></div></section>
  <section class="band dark"><div class="wrap split" style="align-items:start"><div><span class="kick">Rete informativa</span><h2>I totem sul territorio</h2><p class="lead" style="margin:18px 0 24px">Ogni totem mostra mappa, sentieri in partenza, numeri utili ed eventi in quattro lingue. I contenuti arrivano dallo stesso backoffice del sito.</p><div class="scroll"><table style="color:#e9e6e0"><tbody>${totems.map(t => `<tr><td class="nw" style="border-color:rgba(255,255,255,.15)"><b>${t.id}</b></td><td style="border-color:rgba(255,255,255,.15)">${esc(t.n)}<br><span class="small" style="opacity:.7">${esc(t.com)} · ${t.trails.length} ${esc(U('trails'))}</span></td><td style="border-color:rgba(255,255,255,.15)"><a class="btn sm w" href="#totem-${t.id}">${esc(U('open'))}</a></td></tr>`).join('')}</tbody></table></div><p class="small" style="opacity:.7">Ubicazioni proposte per la demo, da confermare con i tre Comuni.</p></div><div><div class="mapbox">${mapSVG({ trails: [] })}</div>${legend()}</div></div></section>
  <section class="band paper"><div class="wrap">${intro('In rete con i vicini', 'Altri progetti intercomunali', '')}<div class="cards" style="grid-template-columns:repeat(auto-fill,minmax(340px,1fr));margin-top:50px">
  <div class="card"><img src="img/pani/conca-panorama.jpg" alt=""><div class="b"><span class="tag">L.R. 25/2016 FVG</span><h3>Allerta i sensi · Conca di Pani</h3><p>Socchieve capofila con Ampezzo, Enemonzo, Ovaro e Raveo: rigenerazione del paesaggio e turismo sostenibile attorno al Col Gentile e alla conca di Pani.</p><a class="more" href="#pani">Allerta i sensi: la pagina del progetto →</a></div></div>
  <div class="card"><img src="img/percorsidipietra.jpg" alt="" style="object-position:top"><div class="b"><span class="tag">2017</span><h3>Percorsi di Pietre</h3><p>Offerta turistica congiunta di Ampezzo (capofila), Preone e Socchieve: da qui vengono i 18 itinerari, la scoperta della frana di Borta del 1692 e la geologia per i più piccoli.</p></div></div></div>
  <p class="small muted" style="text-align:center;margin-top:30px">Fonti: <a href="https://borghi.cultura.gov.it/category/socchieve/">borghi.cultura.gov.it</a>, Comune di Ampezzo, Studio Nord News. Contenuti da validare con gli uffici.</p></div></section>` + footer();

/* Conca di Pani: progetto di paesaggio "Allerta i sensi" (2018) */
const PANI_DOC = 'docs/allerta-i-sensi-relazione-pani-2018.pdf';
const pfig = (f, cap, cls = '') => `<figure class="pfig ${cls}"><img loading="lazy" src="img/pani/${f}" alt="${esc(cap)}" data-simg="img/pani/${f}"><figcaption>${esc(cap)}</figcaption></figure>`;
V.pani = () => pageHero('pani/conca-panorama.jpg', 'Col Gentile · Carnia 1944', 'Allerta i sensi', U('pani')) +
  `<section class="band paper"><div class="wrap">${intro('Progetto di paesaggio · 2018', 'La Conca di Pani', 'Rigenerazione dei paesaggi di alta quota sul Col Gentile: storie di luoghi, persone e natura tra Pani e gli Stavoli della Congregazione. Cinque Comuni insieme, con Socchieve capofila, per un turismo lento e rispettoso.')}
  <div class="stats4"><div><b>5</b><span>Comuni</span></div><div><b>~1000 m</b><span>quota della conca</span></div><div><b>18,9 km</b><span>sentieri da recuperare</span></div><div><b>1944</b><span>la battaglia di Pani</span></div></div>
  <p class="small muted" style="text-align:center;margin-top:22px">Socchieve (capofila) · Ampezzo · Enemonzo · Ovaro · Raveo — finanziato dalla Regione FVG (L.R. 25/2016, art. 5)</p></div></section>

  <section class="band"><div class="wrap split" style="align-items:start"><div><span class="kick">Una terra alta abitata</span><h2>Un lembo di paradiso</h2>
  <p class="drop1" style="margin-top:20px">Pani non è un paese, ma una costellazione di casali e stavoli sparsi in una conca prativa tra i 968 e i 1.050 metri, nel bacino superiore del torrente Chiarzò. È divisa tra i comuni di Raveo, Enemonzo e Socchieve, e collegata da sentieri e mulattiere alla Val Tagliamento e alla Val Degano.</p>
  <p>Esposta al sole e con un suolo fertile, la conca è stata abitata in modo stabile, cosa rarissima a queste quote in Carnia. Qui maturavano meli, peri e ciliegi, con le ciliegie pronte ad agosto. Nel 1886 la guida alpinistica di Rinaldo Bassi la descriveva come <i>«una delle posizioni più incantevoli della Carnia, un lembo di paradiso»</i>.</p>
  <p>La tradizione racconta di una Pani più grande, ridotta da un'epidemia nel Trecento. Poco lontano, sul Monte Sorantri, gli archeologi hanno trovato un abitato frequentato almeno dall'VIII secolo a.C. e un luogo di culto celtico.</p></div>
  <div class="pstack">${pfig('vista-da-pani.jpg', 'Vista da Pani verso la valle del Tagliamento')}${pfig('conca-autunno.jpg', 'La conca in autunno')}</div></div></section>

  <section class="band paper"><div class="wrap split" style="align-items:start"><div><span class="kick">Pani nel tempo</span><h2>Dalla preistoria a oggi</h2><div class="tl">${[
    ['VIII sec. a.C.', 'Sul Monte Sorantri, ai margini della conca, un insediamento d\'altura; dal III sec. a.C. un luogo di culto celtico legato alla guerra.'],
    ['Trecento', 'Secondo la tradizione, una pestilenza riduce il popolamento della conca.'],
    ['1665', 'Una data incisa su un tavolo di pietra in casa Taddio testimonia la vita a Pani.'],
    ['1734', 'Gli statuti di Raveo regolano il pascolo delle pecore «di Raveo, et di Pani».'],
    ['1836', 'Il lascito di Giacomo Taddio alla Congregazione di carità di Ampezzo: nascono gli Stavoli della Congregazione.'],
    ['1886–1898', 'Le guide di Rinaldo Bassi e Giovanni Marinelli descrivono la conca, i suoi frutti e i casali sparsi.'],
    ['Nov. 1944', 'Dal 17 al 20 novembre la battaglia di Pani, nella Zona libera della Carnia.'],
    ['2013', 'Giovanni Spangaro propone di valorizzare gli Stavoli della Congregazione: nasce l\'idea del progetto.'],
    ['2018', 'Convenzione tra i cinque Comuni, Summer School Dolomiti UNESCO a Pani e progetto "Allerta i sensi".']
  ].map(r => `<div><b>${r[0]}</b><p style="margin:0">${r[1]}</p></div>`).join('')}</div></div>
  <div class="pstack">${pfig('stavolo-storico.jpg', 'Uno stavolo di Pani in una foto storica')}${pfig('stavoli-pani-2.jpg', 'Stavoli sparsi nei prati della conca')}</div></div></section>

  <section class="band"><div class="wrap">${intro('Stâlis', 'Gli Stavoli della Congregazione', '')}
  <div class="cols2" style="margin-top:44px"><p>Lo stâli è soprattutto un deposito di fieno: per settimane o per tutta l'estate ospita anche il bestiame e le persone che lo curano, e un locale dove si lavora il latte. Dalla quantità di fieno dipendeva quanti animali una famiglia poteva mantenere d'inverno, nelle stalle del paese.</p>
  <p>Al margine ovest della conca, in Comune di Socchieve, tre stavoli sono da quasi due secoli un bene collettivo. Nel 1836 Giacomo Taddio li lasciò alla Congregazione di carità di Ampezzo; soppressa la Congregazione, passarono all'Ente comunale di assistenza e poi al Comune di Ampezzo.</p>
  <p>Stanno su un grande prato panoramico a 1.085, 1.070 e 1.045 metri, lungo la strada che sale da Enemonzo. Due erano stalla e fienile, quello centrale abitazione. Il progetto prevede di completarne il recupero: lo stavolo basso per incontri, didattica e un ricovero tipo bivacco, quelli alti per l'ospitalità di escursionisti, pellegrini del Cammino delle Pievi e corsi.</p>
  <p>Nel settembre 2018 lo stavolo basso ha ospitato una giornata della Summer School Dolomiti UNESCO, come prova del suo uso futuro.</p></div>
  <div class="pgrid">${pfig('stavolo-faggio.jpg', 'Stavolo nella conca di Pani')}${pfig('stavolo-escursionisti.jpg', 'Escursionisti a uno stavolo della conca')}${pfig('stavolo-basso-conferenza.jpg', 'Stavolo basso della Congregazione: la giornata della Summer School 2018')}${pfig('stavolo-basso-summer.jpg', 'Stavolo basso: prova di utilizzo come sala conferenze')}</div></div></section>

  <section class="band dark"><div class="wrap split" style="align-items:start"><div><span class="kick">Carnia 1944</span><h2>La battaglia di Pani</h2>
  <p class="lead" style="margin:18px 0 20px;text-align:left">Nell'estate del 1944 la Carnia e l'Alto Friuli diventano una delle più grandi "zone libere" d'Europa: 2.580 km² e circa 90.000 abitanti, con sindaci e giunte eletti dalla popolazione.</p>
  <p>In ottobre l'offensiva tedesca e cosacca respinge i partigiani oltre le Alpi Carniche. Una delle ultime sacche di resistenza è proprio la conca di Pani, controllata dal Battaglione Friuli: pendii aperti dominati da costoni, boschi fitti e passaggi obbligati, da cui «si vedeva fino alle caserme di Tolmezzo».</p>
  <p>Dal 17 al 20 novembre 1944 circa 150 partigiani affrontano circa 4.000 uomini. Conoscendo il territorio, riescono a contenere gli attacchi e a ritirarsi senza perdite rilevanti: la sera del 20 il battaglione si riunisce allo stavolo Cervias e marcia verso Feltrone, Lungis e Viaso, in direzione della conca di Caprizi.</p>
  <p class="small" style="opacity:.75">Fonti: T. De Caneva "Ape", <i>La battaglia di Pani di Raveo</i> (IFSML, 1971); testi di Luca Marin per il progetto.</p></div>
  <div class="pstack">${pfig('zona-libera-1944.jpg', 'La Zona libera della Carnia e dell\'Alto Friuli nel settembre 1944')}${pfig('ampezzo-repubblica.jpg', 'Ampezzo, capitale della Repubblica libera della Carnia')}</div></div></section>

  <section class="band paper"><div class="wrap">${intro('Racconti a cielo aperto', 'I luoghi della battaglia', 'Le postazioni partigiane erano punti panoramici eccezionali. Il progetto le segnala con "cippi", senza cartelli invadenti: tracce e indizi da scoprire, in cui entrare per leggere il paesaggio. Dove il bosco ha chiuso la vista, si prevede di riaprire i prati.')}
  <div class="split" style="margin-top:44px;align-items:start"><div class="plist">${[
    ['Forca di Pani', '1.139 m', 'postazione di difesa; oggi partenza dei sentieri per Pani e Casera Chiarzò'],
    ['Stali Grant', '1.036 m', 'punto prestabilito di ripiegamento dei partigiani da Forca di Pani'],
    ['Casera Chiarzò', '1.393 m', 'punto di ripiegamento, distrutta dai cosacchi nel marzo 1945'],
    ['Ruvis Blances', '1.183 m', 'postazione n. 2, comandata da "Torello"'],
    ['Cul di Pani', '814 m', 'postazione n. 3, comandata da "Lupo"'],
    ['Stavolo Cervias', '992 m', 'postazione n. 4 e sede della brigata Osoppo; punto di raccolta per la ritirata'],
    ['Malga Avedrugno', '1.533 m', 'sede della "scuola quadri" della brigata Garibaldi Carnia, bruciata nel marzo 1945'],
    ['Stavoli Valdie', '810 m', 'qui si scontrano cosacchi e partigiani all\'alba del 19 novembre']
  ].map(r => `<div><b>${r[0]}</b><span class="q">${r[1]}</span><p>${r[2]}</p></div>`).join('')}</div>
  <div>${pfig('mappa-luoghi-battaglia.jpg', 'I luoghi della battaglia nella conca (tavola di progetto, beni culturali)')}${pfig('cippo-progetto.jpg', 'Proposta di cippo per le postazioni', 'sm')}</div></div></div></section>

  <section class="band"><div class="wrap">${intro('Tre reti', 'Cosa prevede il progetto', 'Un\'idea di fondo: recuperare, mantenere e riusare quello che c\'è, invece di costruire di nuovo.')}
  <div class="cards" style="margin-top:50px">
  <div class="card"><img loading="lazy" src="img/pani/stavoli-pani-1.jpg" alt=""><div class="b"><span class="tag">Beni culturali</span><h3>Racconti a cielo aperto</h3><p>Recupero dei tre Stavoli della Congregazione, i luoghi della battaglia del 1944 segnati da cippi, il sito archeologico del Monte Sorantri.</p></div></div>
  <div class="card"><img loading="lazy" src="img/pani/percorsi-tematici.jpg" alt="" style="object-fit:contain;background:#fff"><div class="b"><span class="tag">Mobilità lenta</span><h3>Sentieri e mulattiere</h3><p>18,9 km di antichi tracciati da ripulire, in cinque circuiti di diversa difficoltà. Si parte dagli Stavoli della Congregazione o dagli stavoli di Valdie, in collegamento con i sentieri CAI, i Cammini e le ciclovie.</p></div></div>
  <div class="card"><img loading="lazy" src="img/pani/albero-prato.jpg" alt=""><div class="b"><span class="tag">Rete ecologica</span><h3>Prati e pascoli</h3><p>Riaprire le radure che il bosco sta chiudendo, accanto all'area protetta del Col Gentile (ZSC, 1.038 ettari), insieme alle aziende agricole ancora attive a Pani.</p></div></div></div>
  <p class="note" style="margin:36px auto 0;max-width:760px">Il progetto è del 2018: la prima fase è stata finanziata (stavolo basso, sentiero Forca di Pani – Stali Grant, primi prati), le altre sono proposte per bandi futuri. I testi di questa pagina riassumono la relazione: per i dettagli e lo stato dei lavori fa fede il Comune.</p></div></section>

  <section class="band paper"><div class="wrap">${intro('Le tavole', 'Le mappe del progetto', 'Scala 1:25.000. Tocca una tavola per ingrandirla.')}
  <div class="tavs">${[['I luoghi della natura alla scala vasta', 'A. De Mezzo'], ['I luoghi della storia alla scala vasta', 'da T. De Caneva, 1971'], ['I luoghi e percorsi del turismo', ''], ['Percorsi tematici e luoghi strategici', '']].map((t, i) => `<figure><button data-simg="img/pani/tavola-${i + 1}.jpg" aria-label="Ingrandisci tavola ${i + 1}"><img loading="lazy" src="img/pani/tavola-${i + 1}-th.jpg" alt=""></button><figcaption><b>Tav. ${i + 1}</b> ${esc(t[0])}${t[1] ? `<br><span class="small muted">${esc(t[1])}</span>` : ''}<br><a class="more" href="img/pani/tavola-${i + 1}.jpg" download>Scarica →</a></figcaption></figure>`).join('')}</div></div></section>

  <section class="band"><div class="wrap">${intro('Cammina la conca', 'I percorsi verso Pani', '')}
  <div class="tcards" style="margin-top:44px">${['pani', 'nolia', 'chiarzo'].map(id => trail(id)).filter(Boolean).map(trailCard).join('')}</div></div></section>

  <section class="band dark"><div class="wrap narrow" style="text-align:center"><span class="kick">"Allertati, i sensi si affinano"</span><h2>La relazione completa</h2>
  <p class="lead" style="margin:16px auto 26px">126 pagine: storia del paesaggio, la battaglia di Pani con documenti e testimonianze, natura, percorsi e schede di progetto.</p>
  <a class="btn f" href="${PANI_DOC}" download>Scarica il PDF (25 MB)</a>
  <p class="small" style="opacity:.75;margin-top:30px">© Progetto Pani, arch. Paola Cigalotto, 2018 · con A. De Mezzo (rete ecologica), I. Sandri (stavolo), C. Lorenzini (storia del paesaggio), L. Marin (Carnia 1944), O. Meneghini (fattibilità economica) · patrocinio CarniaMusei, IFSML, Università di Udine.</p></div></section>` + footer();

const EVIMG = ['chiesa-san-martino.jpg', 'socchieve.jpg', 'sentiero-pieve-di-castoia-e-stavolo-gerin.jpg', 'interno-ristorantecervo.jpg', 'iscrizione-pietra-2.jpg', 'panoramica-ampezzo.jpg', 'borgsiegalungis.jpg', 'fiore.jpg', 'panchinamelars.jpg'];
function evRow(e) { const f = fmtDate(e.d); return `<div class="ev"><div class="dt"><b>${f.d}</b><small>${f.m} ${f.y}</small></div><div><h3>${esc(e.n)}</h3><p class="small muted" style="margin:2px 0 0">${esc(e.p)}${e.sample ? ' · ' + esc(U('sample')) : ''}</p></div></div>`; }
function evCard(e, i) { const f = fmtDate(e.d), past = new Date(e.d) < TODAY; return `<div class="evc ${past ? 'past' : ''}"><div class="ph"><img loading="lazy" src="img/${EVIMG[i % EVIMG.length]}" alt=""><div class="dt"><b>${f.d}</b><small>${f.m} ${f.y}</small></div></div><div class="b"><span class="kick" style="margin:0;font-size:18px">${esc(e.p)}</span><h3>${esc(e.n)}</h3><p>${esc(T(e.t))}</p>${e.sample ? `<span class="tag" style="align-self:flex-start;margin-top:8px">${esc(U('sample'))}</span>` : ''}</div></div>`; }
V.eventi = () => { const s = [...events].sort((a, b) => a.d.localeCompare(b.d)); const up = s.filter(e => new Date(e.d) >= TODAY), past = s.filter(e => new Date(e.d) < TODAY).reverse(); return pageHero('borgsiegalungis.jpg', U('upcoming'), U('events')) + `<section class="band paper"><div class="wrap">${intro(U('upcoming'), U('events'), '')}<div class="evs" style="margin-top:50px">${up.map(evCard).join('')}</div></div></section><section class="band"><div class="wrap">${intro(U('archive'), 'Aghis Limpidis e Mons di Pâs', '')}<div class="evs" style="margin-top:50px">${past.map((e, i) => evCard(e, i + 3)).join('')}</div></div></section>` + footer(); };

let sf = 'all';
V.ospitalita = () => pageHero('interno-ristorantecervo.jpg', U('sleep') + ' · ' + U('eat'), U('stay')) + `<section class="band paper"><div class="wrap">${intro('Ospitalità carnica', U('stay'), 'Albergo diffuso, rifugi, agriturismi, osterie e bar nei paesi del comune.')}<div class="row" style="justify-content:center;margin:40px 0">${['all', 'sleep', 'eat', 'bar'].map(k => `<button class="chip" data-sf="${k}" aria-pressed="${sf === k}">${esc(k === 'all' ? U('filterAll') : U(k))}</button>`).join('')}</div><div class="stays">${VS.stay.filter(s => sf === 'all' || s.k.includes(sf)).map(s => `<div class="stay"><span class="k">${s.k.map(k => esc(U(k))).join(' · ')}</span><h3>${esc(s.n)}</h3><span class="kick" style="margin:0;font-size:19px">${esc(s.v)}</span><p class="small" style="margin:6px 0 0">${esc(s.a)}<br>${s.ph.split(' · ').map(p => `<a href="tel:${p.replace(/[^+\d]/g, '')}">${esc(p)}</a>`).join(' · ')}${s.m ? `<br><a href="mailto:${esc(s.m)}">${esc(s.m)}</a>` : ''}</p>${s.w ? `<a class="more" href="${s.w}">${esc(U('web'))} →</a>` : ''}</div>`).join('')}</div><p class="small muted" style="text-align:center;margin-top:30px">Dati dal sito attuale: in produzione ogni struttura aggiorna la propria scheda dal backoffice.</p></div></section>` + footer();

function numCard(n) { return `<div class="num ${n.cat === 'emergenza' ? 'em' : ''}"><span class="k small muted" style="letter-spacing:.14em;text-transform:uppercase;font-size:12px">${esc(T(VS.numCats[n.cat]))}</span><b>${esc(n.n)}</b><a class="ph" href="tel:${n.ph.replace(/[^\d+]/g, '')}">${esc(n.ph)}</a><span class="small muted">${esc(T(n.note))}</span></div>`; }
V.servizi = () => { const cats = Object.keys(VS.numCats).filter(c => numbers.some(n => n.on && n.cat === c)); return pageHero('socchieve.jpg', U('usefulK'), U('services')) + `<section class="band paper"><div class="wrap">${intro(U('emergency') + ' · 112', U('services'), 'Numeri e servizi aggiornati direttamente dagli uffici comunali tramite il backoffice.')}${cats.map(c => `<h3 style="margin:44px 0 16px;font-family:Jost;font-weight:400;font-size:16px;letter-spacing:.18em;text-transform:uppercase;color:var(--gold2)">${esc(T(VS.numCats[c]))}</h3><div class="nums">${numbers.filter(n => n.on && n.cat === c).map(numCard).join('')}</div>`).join('')}<div class="note" style="margin-top:40px">In montagna: prima di partire controllate meteo e stato dei sentieri; in caso di incidente chiamate il 112 indicando sentiero e numero CAI. Il soccorso alpino si attiva tramite il 112.</div></div></section>` + footer(); };

let mf = { type: 'all', album: 'all', v: 'all', q: '', n: 24 };
V.media = () => { const albums = [...new Set(media.filter(m => m.on).map(m => m.album))]; return pageHero('panoramica_nonta.jpg', U('galK'), U('media')) + `<section class="band paper"><div class="wrap"><div class="fbar">${['all', 'img', 'video'].map(k => `<button class="chip" data-mt="${k}" aria-pressed="${mf.type === k}">${esc(k === 'all' ? U('all') : k === 'img' ? U('photos') : U('videos'))}</button>`).join('')}<select id="mv" style="width:auto"><option value="all">${esc(U('village'))}: ${esc(U('all'))}</option>${VS.villages.map(v => `<option value="${v.id}" ${mf.v === v.id ? 'selected' : ''}>${v.n}</option>`).join('')}</select><input id="mq" type="search" placeholder="${esc(U('search'))}" value="${esc(mf.q)}" style="max-width:220px;margin-left:auto"></div><div class="row" style="margin-bottom:26px">${['all', ...albums].map(a => `<button class="chip" data-ma="${esc(a)}" aria-pressed="${mf.album === a}">${esc(a === 'all' ? U('album') + ': ' + U('all') : a)}</button>`).join('')}</div><p class="small muted" id="mcount"></p><div class="mas" id="mgrid"></div><p style="text-align:center;margin-top:30px"><button class="btn" id="more">${esc(U('loadMore'))}</button></p></div></section>` + footer(); };
let mlist = [];
function drawMedia() {
  const q = mf.q.toLowerCase();
  mlist = media.filter(m => m.on && (mf.type === 'all' || m.type === mf.type) && (mf.album === 'all' || m.album === mf.album) && (mf.v === 'all' || m.village === mf.v) && (!q || (T(m.title) + ' ' + m.tags.join(' ') + ' ' + m.album).toLowerCase().includes(q)));
  $('#mgrid').innerHTML = mlist.slice(0, mf.n).map(m => `<button data-lb="${m.id}"><img loading="lazy" src="${m.thumb || m.src}" alt="">${m.type === 'video' ? '<span class="vbadge"></span>' : ''}<figcaption>${esc(T(m.title))}</figcaption></button>`).join('') || '<p class="muted">—</p>';
  $('#mcount').textContent = Math.min(mf.n, mlist.length) + ' / ' + mlist.length + ' ' + U('results');
  $('#more').hidden = mf.n >= mlist.length;
}

V.info = () => pageHero('panoramica_dilignidis.jpg', U('getHere'), U('info')) + `<section class="band paper"><div class="wrap split" style="align-items:start"><div><span class="kick">${esc(U('getHere'))}</span><h2 style="margin-bottom:20px">Raggiungere Socchieve</h2><p><b>In auto</b> · autostrada A23, uscita Carnia; poi verso Tolmezzo e la SS 52 Carnica in direzione Ampezzo e Passo della Mauria. Socchieve è a circa 20 km da Tolmezzo.</p><p><b>In treno</b> · stazione di Carnia sulla linea Udine–Tarvisio, poi autobus TPL FVG per l'alta Val Tagliamento.</p><p><b>In aereo</b> · Trieste Airport (circa 110 km), Venezia (circa 170 km).</p><h3 style="margin-top:30px">Comune di Socchieve</h3><p>Municipio: <a href="tel:+39043380080">+39 0433 80080</a><br>Sito istituzionale: <a href="http://www.comune.socchieve.ud.it/">comune.socchieve.ud.it</a></p></div>
  <form class="box" id="cform"><h3>${I.book}${esc(U('contactForm'))}</h3><div class="f2"><div><label for="cn">${esc(U('name'))}</label><input id="cn" required></div><div><label for="ce">${esc(U('mail'))}</label><input id="ce" type="email" required></div></div><div style="margin-top:14px"><label for="cm">${esc(U('message'))}</label><textarea id="cm" required></textarea></div><p class="small muted">Nel sito reale: protezione antispam invisibile e informativa privacy.</p><button class="btn f">${esc(U('send'))}</button><p id="cok" class="note" hidden style="margin-top:14px"></p></form></div></section>` + footer();

/* ---------- dettaglio sentiero ---------- */
function openTrail(id) {
  const t = trail(id); if (!t) return;
  const box = modal(`<div class="thero"><img src="img/${t.img}" alt=""><h2>${esc(t.n)}</h2></div><div class="tdetail"><div><div class="row">${wm(t)}<span class="tag">${esc(t.com)}</span>${dtag(t.d)}${t.est && !t.upd ? '<span class="tag">dati indicativi</span>' : ''}</div>${t.upd ? '' : `<div class="tdstats"><div><b>${t.km} km</b><span>${esc(U('dist'))}</span></div><div><b>${t.gain} m</b><span>${esc(U('gain'))}</span></div><div><b>${t.h}</b><span>${esc(U('time'))}</span></div><div><b>${t.d}</b><span>${esc(U('diff'))}</span></div></div>`}<p class="lead" style="margin:16px 0;color:var(--ink)">${esc(T(t.t))}</p><p class="small"><b>${esc(U('start'))}:</b> ${esc(t.from)}${t.cai ? ' · sentiero CAI ' + t.cai : ''}</p>
  ${t.gal.length ? `<div class="gal">${t.gal.map(g => `<img loading="lazy" src="img/${g}" alt="">`).join('')}</div>` : ''}
  <div class="row" style="margin-top:18px">${t.pdf ? `<a class="btn sm" href="${PROD}/percorsi-di-pietre/${t.id}">${esc(U('download'))}</a>` : ''}<button class="btn sm" disabled title="Da caricare nel backoffice">${esc(U('gpx'))}</button></div></div>
  <div><div class="mapbox">${mapSVG({ hi: t.id, trails: VS.trails.filter(x => x.id === t.id) })}</div><div class="row" style="margin-top:20px">${shareBtn(t)}</div></div></div>`);
}

/* ---------- Percorsi di pietre: racconto interattivo con mappa SVG allo scroll ---------- */
/* ---------- funzioni pratiche: partenza, stato, meteo, offline ---------- */
const NX = {
  it: { go: 'Portami alla partenza', status: 'Stato del sentiero', stOk: 'Percorribile', stWarn: 'Attenzione', stClosed: 'Chiuso', stNone: 'Stato non ancora segnalato: informati prima di partire.', checked: 'controllato il', save: 'Salva per l\'uso offline', saving: 'Salvataggio…', saved: 'Salvato: consultabile anche senza rete', savedP: 'Salvato in parte: alcune foto non sono state scaricate', dur: 'durata', d1: 'fino a 1h30', d2: '1h30–3h', d3: 'oltre 3h', wxLoad: 'Carico il meteo…', wxErr: 'Meteo non disponibile ora.', wxSrc: 'Dati Open-Meteo · previsioni ufficiali e bollettino montagna', high: 'In quota · Conca di Pani 1100 m', now: 'adesso', today: 'Oggi', wind: 'vento', proj: 'Scopri il progetto', privacy: 'Privacy', a11y: 'Accessibilità', offlineK: 'Offline', install: 'Aggiungi alla schermata Home' },
  en: { go: 'Take me to the start', status: 'Trail status', stOk: 'Open', stWarn: 'Caution', stClosed: 'Closed', stNone: 'No status reported yet: check before you set off.', checked: 'checked on', save: 'Save for offline use', saving: 'Saving…', saved: 'Saved: available without signal', savedP: 'Partly saved: some photos could not be downloaded', dur: 'duration', d1: 'up to 1h30', d2: '1h30–3h', d3: 'over 3h', wxLoad: 'Loading weather…', wxErr: 'Weather not available right now.', wxSrc: 'Open-Meteo data · official forecast and mountain bulletin', high: 'Up high · Pani basin 1100 m', now: 'now', today: 'Today', wind: 'wind', proj: 'Discover the project', privacy: 'Privacy', a11y: 'Accessibility', offlineK: 'Offline', install: 'Add to Home screen' },
  de: { go: 'Zum Startpunkt navigieren', status: 'Wegzustand', stOk: 'Begehbar', stWarn: 'Achtung', stClosed: 'Gesperrt', stNone: 'Noch kein Zustand gemeldet: vor dem Aufbruch informieren.', checked: 'geprüft am', save: 'Offline speichern', saving: 'Wird gespeichert…', saved: 'Gespeichert: auch ohne Netz verfügbar', savedP: 'Teilweise gespeichert: einige Fotos fehlen', dur: 'Dauer', d1: 'bis 1h30', d2: '1h30–3h', d3: 'über 3h', wxLoad: 'Wetter wird geladen…', wxErr: 'Wetter derzeit nicht verfügbar.', wxSrc: 'Daten Open-Meteo · offizielle Vorhersage und Bergwetter', high: 'In der Höhe · Becken von Pani 1100 m', now: 'jetzt', today: 'Heute', wind: 'Wind', proj: 'Zum Projekt', privacy: 'Datenschutz', a11y: 'Barrierefreiheit', offlineK: 'Offline', install: 'Zum Startbildschirm' },
  fur: { go: 'Puartimi ae partence', status: 'Stât dal troi', stOk: 'Praticabil', stWarn: 'Atenzion', stClosed: 'Sierât', d1: 'fin a 1h30', d2: '1h30–3h', d3: 'plui di 3h', today: 'Vuê' }
};
const N = k => (NX[L] && NX[L][k] !== undefined) ? NX[L][k] : NX.it[k];
let tstatus = LS.get('vs-tstatus', {});
const startPlace = t => t.from && t.from !== '—' ? t.from.replace(/\s*\(.*?\)/, '') : '';
const dirUrl = t => { const p = startPlace(t); return p ? 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(`${p}, ${t.com} UD, Italia`) : ''; };
const goBtn = (t, cls = '') => dirUrl(t) ? `<a class="btn sm ${cls}" href="${esc(dirUrl(t))}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" style="vertical-align:-2px;margin-right:8px"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>${esc(N('go'))}</a>` : '';
const ST = { ok: ['g', 'stOk'], warn: ['y', 'stWarn'], closed: ['r', 'stClosed'] };
const fmtDay = d => new Date(d + 'T12:00').toLocaleDateString(L === 'fur' ? 'it' : L, { day: 'numeric', month: 'long', year: 'numeric' });
function statusBox(t) {
  const s = tstatus[t.id];
  if (!s || !ST[s.s]) return `<p class="tstat none"><b>${esc(N('status'))}</b> · ${esc(N('stNone'))}</p>`;
  return `<p class="tstat ${ST[s.s][0]}"><b><i></i>${esc(N('status'))}: ${esc(N(ST[s.s][1]))}</b>${s.note ? ` · ${esc(s.note)}` : ''}<span class="small"> · ${esc(N('checked'))} ${esc(fmtDay(s.d))}</span></p>`;
}
const mins = h => { const m = /(\d+)h(?:\s*(\d+))?/.exec(h || ''); return m ? +m[1] * 60 + (+m[2] || 0) : (/^(\d+)\s*min/.exec(h || '') ? +RegExp.$1 : 0); };
const durOk = (t, k) => { if (k === 'all') return true; const m = mins(t.h); if (!m) return false; return k === 'd1' ? m <= 90 : k === 'd2' ? m > 90 && m <= 180 : m > 180; };

/* meteo reale (Open-Meteo, senza chiave). Coordinate: Socchieve capoluogo e Conca di Pani */
const WMO = { it: [[0, 'Sereno'], [2, 'Poco nuvoloso'], [3, 'Coperto'], [48, 'Nebbia'], [57, 'Pioviggine'], [67, 'Pioggia'], [77, 'Neve'], [82, 'Rovesci'], [86, 'Rovesci di neve'], [99, 'Temporale']], en: [[0, 'Clear'], [2, 'Partly cloudy'], [3, 'Overcast'], [48, 'Fog'], [57, 'Drizzle'], [67, 'Rain'], [77, 'Snow'], [82, 'Showers'], [86, 'Snow showers'], [99, 'Thunderstorm']], de: [[0, 'Heiter'], [2, 'Leicht bewölkt'], [3, 'Bedeckt'], [48, 'Nebel'], [57, 'Niesel'], [67, 'Regen'], [77, 'Schnee'], [82, 'Schauer'], [86, 'Schneeschauer'], [99, 'Gewitter']] };
const wmo = c => { const t = WMO[L] || WMO.it; return (t.find(x => c <= x[0]) || t[t.length - 1])[1]; };
let wxCache = null;
async function loadWx() {
  const box = $('#wx'); if (!box) return;
  try {
    if (!wxCache) {
      const q = 'https://api.open-meteo.com/v1/forecast?latitude=46.398,46.445&longitude=12.849,12.820&current=temperature_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Europe%2FRome&forecast_days=4';
      const r = await fetch(q); if (!r.ok) throw 0; wxCache = await r.json();
    }
    const [lo, hi] = wxCache, c = lo.current, d = lo.daily, loc = L === 'fur' ? 'it' : L;
    const day = (s, i) => i === 0 ? N('today') : new Date(s + 'T12:00').toLocaleDateString(loc, { weekday: 'short' });
    if (!box.isConnected) return;
    box.innerHTML = `<h3>${I.sun}${esc(U('wxT'))}</h3><p class="small" style="margin:0;opacity:.85">Socchieve · 420 m · ${esc(N('now'))}</p><div class="deg">${Math.round(c.temperature_2m)}°</div><p style="margin:0">${esc(wmo(c.weather_code))} · min ${Math.round(d.temperature_2m_min[0])}° · max ${Math.round(d.temperature_2m_max[0])}° · ${esc(N('wind'))} ${Math.round(c.wind_speed_10m)} km/h</p>
      <div class="days">${d.time.slice(1, 4).map((s, i) => `<div title="${esc(wmo(d.weather_code[i + 1]))}">${esc(day(s, i + 1))}<b>${Math.round(d.temperature_2m_min[i + 1])}° / ${Math.round(d.temperature_2m_max[i + 1])}°</b></div>`).join('')}</div>
      <p class="small" style="margin:14px 0 0">${esc(N('high'))}: <b>${Math.round(hi.current.temperature_2m)}°</b> · ${esc(wmo(hi.current.weather_code))}</p>
      <p class="small" style="margin:6px 0 0;opacity:.75">${esc(N('wxSrc'))}: <a href="https://www.meteo.fvg.it/" target="_blank" rel="noopener">OSMER FVG</a></p>`;
  } catch (e) { if (box.isConnected) box.innerHTML = `<h3>${I.sun}${esc(U('wxT'))}</h3><p>${esc(N('wxErr'))}</p><p class="small"><a href="https://www.meteo.fvg.it/" target="_blank" rel="noopener">OSMER FVG →</a></p>`; }
}
const wxBox = () => `<div class="box wx" id="wx"><h3>${I.sun}${esc(U('wxT'))}</h3><p class="small">${esc(N('wxLoad'))}</p></div>`;

/* offline: salva nella cache del browser mappa, foto e PDF del percorso */
async function saveOffline(id, btn) {
  if (!('caches' in window)) return;
  const S = VS_STORIES[id], t = trail(id);
  const urls = [S.svg, 'img/' + t.img, ...S.s.flatMap(s => s.b.filter(x => x.img).map(x => 'img/' + x.img))];
  if (S.pdf) urls.push(S.pdf);
  btn.disabled = true; btn.textContent = N('saving');
  const c = await caches.open('vs-runtime'); let ok = 0;
  await Promise.all([...new Set(urls)].map(u => c.add(u).then(() => ok++, () => {})));
  const all = ok === new Set(urls).size;
  btn.textContent = all ? '✓ ' + N('saved') : N('savedP'); btn.disabled = !!all;
  LS.set('vs-off-' + id, all ? 1 : 0);
}
if ('serviceWorker' in navigator && location.protocol !== 'file:') addEventListener('load', () => {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  if ('caches' in window) caches.open('vs-core').then(c => c.addAll(['./', ...[...document.scripts].map(s => s.getAttribute('src')).filter(s => s && !/^https?:/.test(s))])).catch(() => {});
});

const SX = {
  it: { stage: 'Tappa', of: 'di', start: 'Partenza', end: 'Arrivo', back: 'Tutti i percorsi', overview: 'Il percorso completo', scroll: 'Scorri per percorrere il sentiero', v360: 'Foto a 360°', itOnly: '', other: 'Altri percorsi', orig: 'Mappa disegnata per i Percorsi di pietre', loading: 'Caricamento mappa…', pdf: 'Scheda PDF', print: 'Stampa' },
  en: { stage: 'Stage', of: 'of', start: 'Start', end: 'Finish', back: 'All trails', overview: 'The whole route', scroll: 'Scroll to walk the trail', v360: '360° photo', itOnly: 'Trail description available in Italian.', other: 'More trails', orig: 'Map drawn for the Percorsi di pietre', loading: 'Loading map…', pdf: 'PDF sheet', print: 'Print' },
  de: { stage: 'Etappe', of: 'von', start: 'Start', end: 'Ziel', back: 'Alle Wege', overview: 'Die ganze Route', scroll: 'Scrollen, um den Weg zu gehen', v360: '360°-Foto', itOnly: 'Wegbeschreibung auf Italienisch.', other: 'Weitere Wege', orig: 'Karte der Percorsi di pietre', loading: 'Karte wird geladen…', pdf: 'PDF-Blatt', print: 'Drucken' },
  fur: { stage: 'Tape', of: 'di', start: 'Partence', end: 'Rivade', back: 'Ducj i percors', overview: 'Dut il percors', scroll: 'Scor par cjaminâ il troi', v360: 'Foto a 360°', itOnly: 'Descrizion par talian.', other: 'Altris percors', orig: 'Mape dissegnade pai Percorsi di pietre', loading: 'Cjariament…', pdf: 'Schede PDF', print: 'Stampe' }
};
const SU = k => (SX[L] || SX.it)[k] || SX.it[k];
const VISITED = '#da5f06';

/* traduzioni dei racconti: stories.<lingua>.js caricato solo quando serve */
const VER = ((document.querySelector('script[src*="app.js"]') || {}).src || '').split('v=')[1] || '';
const storyTr = id => ((window.VS_STORIES_I18N || {})[L] || {})[id];
function loadStoryLang(cb) {
  if (!['en', 'de'].includes(L) || (window.VS_STORIES_I18N || {})[L]) return cb();
  const sc = document.createElement('script'); sc.src = `stories.${L}.js?v=${VER}`; sc.onload = sc.onerror = () => cb(); document.head.appendChild(sc);
}
function trPage(name) {
  const D = ((window.VS_PAGES_I18N || {})[L] || {})[name]; if (!D) return;
  const keys = Object.keys(D).filter(k => k[0] !== '@').sort((a, b) => b.length - a.length);
  const pick = s => { const t = s.trim(); if (!t) return null; const k = keys.find(k => t.startsWith(k)); return k ? s.replace(t, D[k]) : null; };
  const secs = [...$$('#app > section')].slice(0, -1); // il footer è già tradotto
  secs.forEach(sec => {
    const w = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT); let n; const todo = [];
    while ((n = w.nextNode())) if (!n.parentElement.closest('.tcard')) todo.push(n);
    todo.forEach(n => { const v = pick(n.nodeValue); if (v !== null) n.nodeValue = v; });
    sec.querySelectorAll('[aria-label],[alt],[title]').forEach(e => ['aria-label', 'alt', 'title'].forEach(a => { const v = e.getAttribute(a); if (v && D['@' + v]) e.setAttribute(a, D['@' + v]); else if (v) { const k = keys.find(k => v.startsWith(k)); if (k) e.setAttribute(a, D[k]); } }));
  });
}
function storyIn(id) {
  const S = VS_STORIES[id], tr = storyTr(id); if (!tr) return S;
  return { ...S, s: S.s.map((st, i) => { const ts = tr.s[i] || { b: [] }; return { ...st, h: ts.h ?? st.h, b: st.b.map((b, j) => { const tb = ts.b[j] || {}; return b.p !== undefined && tb.p !== undefined ? { ...b, p: tb.p } : b.img && tb.alt !== undefined ? { ...b, alt: tb.alt } : b.box && tb.box ? { ...b, box: { ...b.box, ...tb.box } } : b; }) }; }) };
}
function storyPage(id) {
  const t = trail(id), S = storyIn(id), n = S.s.length;
  const blocks = b => b.filter(x => !x.v360 && !x.iframe && !(x.p && /^scarica la mappa/i.test(x.p))).map(x => x.box ? `<aside class="sbox"><span class="kick">${esc(x.box.k || 'Allerta i sensi')}</span><h4>${esc(x.box.h)}</h4><p>${esc(x.box.p)}</p>${x.box.link ? `<a class="more" href="${esc(x.box.link)}">${esc(x.box.lt || N('proj'))} →</a>` : ''}</aside>` : x.p ? `<p>${esc(x.p)}</p>`
    : x.img ? `<figure><img loading="lazy" src="img/${x.img}" alt="${esc(x.alt)}" data-simg="img/${x.img}">${x.alt ? `<figcaption>${esc(x.alt)}</figcaption>` : ''}</figure>`
    : x.v360 ? `<figure class="v360"><iframe loading="lazy" src="${esc(x.v360)}" title="${esc(SU('v360'))}" allowfullscreen></iframe><figcaption>${esc(SU('v360'))}</figcaption></figure>`
    : x.iframe ? `<figure class="v360"><iframe loading="lazy" src="${esc(x.iframe)}" title="" allowfullscreen></iframe></figure>` : '').join('');
  const others = VS.trails.filter(x => x.id !== id && x.com === t.com && VS_STORIES[x.id]).slice(0, 3);
  return `<section class="phero shero"><img src="img/${t.img}" alt=""><div><span class="kick">${esc(U('trails'))} · ${esc(t.com)}</span><h1>${esc(t.n)}</h1><p class="crumb"><a href="#sentieri">← ${esc(SU('back'))}</a></p><p class="row" style="margin-top:18px">${shareBtn(t, 'w')}${goBtn(t, 'w')}</p></div></section>
  <section class="sinfo"><div class="wrap"><div class="row" style="justify-content:center">${wm(t)}<span class="tag">${esc(t.com)}</span>${dtag(t.d)}${t.est && !t.upd ? '<span class="tag">dati indicativi</span>' : ''}</div>
    ${t.upd ? '' : `<div class="tdstats"><div><b>${t.km} km</b><span>${esc(U('dist'))}</span></div><div><b>${t.gain} m</b><span>${esc(U('gain'))}</span></div><div><b>${t.h}</b><span>${esc(U('time'))}</span></div><div><b>${t.d}</b><span>${esc(U('diff'))}</span></div></div>`}
    <p class="lead" style="text-align:center;max-width:760px;margin:0 auto">${esc(T(t.t))}</p>${statusBox(t)}</div></section>
  <section class="story" id="story" style="--vis:${VISITED}">
    <div class="smap" id="smap" aria-label="${esc(SU('orig'))}"><div class="smapin" id="smapin"><p class="sload">${esc(SU('loading'))}</p></div>
      <div class="shud"><span id="sstage">${esc(SU('stage'))} 1 ${esc(SU('of'))} ${n}</span><div class="sbar"><i id="sbar"></i></div>
        <div class="sdots">${S.s.map((s, i) => `<button data-sgo="${i}" aria-label="${esc(SU('stage'))} ${i + 1}: ${esc(s.h)}"></button>`).join('')}</div></div>
      <div class="slegend"><span><i class="ls"></i>${esc(SU('start'))}</span><span><i class="lv"></i>${esc(U('trails'))}</span></div>
    </div>
    <div class="stext">${SU('itOnly') && !storyTr(id) ? `<p class="note">${esc(SU('itOnly'))}</p>` : ''}<p class="shint">↓ ${esc(SU('scroll'))}</p>
      ${S.s.map((s, i) => `<article class="ssec" data-si="${i}"><span class="snum">${esc(SU('stage'))} ${i + 1} / ${n}</span><h2>${esc(s.h || (i === n - 1 ? SU('overview') : ''))}</h2>${blocks(s.b)}</article>`).join('')}
      <div class="ssec send"><div class="row">${S.pdf ? `<a class="btn sm" href="${esc(S.pdf)}" target="_blank" rel="noopener">${esc(SU('pdf'))}</a>` : ''}${goBtn(t)}${'caches' in window ? `<button class="btn sm" data-off="${esc(id)}" ${LS.get('vs-off-' + id, 0) ? 'disabled' : ''}>${LS.get('vs-off-' + id, 0) ? '✓ ' + esc(N('saved')) : esc(N('save'))}</button>` : ''}<button class="btn sm" disabled title="Da caricare nel backoffice">${esc(U('gpx'))}</button>${shareBtn(t)}<a class="btn sm f" href="#sentieri">← ${esc(SU('back'))}</a></div></div>
    </div>
  </section>
  ${others.length ? `<section class="band paper"><div class="wrap">${intro(t.com, SU('other'), '')}<div class="tcards" style="margin-top:40px">${others.map(trailCard).join('')}</div></div></section>` : ''}` + footer();
}

async function initStory(id) {
  const S = VS_STORIES[id], box = $('#smapin'), root = $('#story');
  let txt;
  try { txt = await fetch(S.svg).then(r => { if (!r.ok) throw 0; return r.text(); }); } catch (e) { box.innerHTML = '<p class="sload">Mappa non disponibile</p>'; return; }
  if (!root.isConnected) return;
  box.innerHTML = txt.slice(txt.indexOf('<svg'));
  const svg = box.querySelector('svg'), NS = 'http://www.w3.org/2000/svg';
  // gli id del file Illustrator sono generici: li togliamo per non collidere con la pagina
  svg.removeAttribute('width'); svg.removeAttribute('height'); svg.removeAttribute('id'); svg.removeAttribute('style');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  const vb = svg.viewBox.baseVal, MW = vb.width, MH = vb.height;
  const tp = svg.querySelector('[id="trail-path"] path, [id="trail-path"] polyline'), cp = svg.querySelector('[id="camera-path"] path, [id="camera-path"] polyline') || tp;
  if (!tp) return;
  const tg = svg.querySelector('[id="trail-path"]'); tg.removeAttribute('display'); tg.style.display = 'inline'; tg.style.opacity = 1;
  svg.querySelector('[id="camera-path"]')?.setAttribute('display', 'none');
  const pts = [...svg.querySelectorAll('[id="points"] circle')];
  svg.querySelector('[id="points"]')?.setAttribute('display', 'none');
  const TL = tp.getTotalLength(), CL = cp.getTotalLength();
  // percorso: base tratteggiata + tratto percorso arancione + testa animata
  tp.style.cssText = 'fill:none;stroke:#fff;stroke-linecap:round;stroke-linejoin:round;opacity:.95';
  const halo = tp.cloneNode(); halo.style.cssText = 'fill:none;stroke:rgba(30,40,35,.35);stroke-linecap:round;stroke-linejoin:round';
  const vis = tp.cloneNode(); vis.style.cssText = `fill:none;stroke:${VISITED};stroke-linecap:round;stroke-linejoin:round`;
  vis.setAttribute('stroke-dasharray', `${TL} ${TL}`);
  tp.parentNode.insertBefore(halo, tp); tp.parentNode.appendChild(vis);
  const layer = document.createElementNS(NS, 'g'); svg.appendChild(layer);
  // tappe: proiezione dei cerchi sul tracciato (alcuni file hanno ARRIVO prima di PARTENZA)
  const N = 800, samp = []; for (let i = 0; i <= N; i++) { const l = TL * i / N, p = tp.getPointAtLength(l); samp.push([l, p.x, p.y]); }
  const proj = c => { const x = +c.getAttribute('cx'), y = +c.getAttribute('cy'); let best = samp[0], bd = Infinity; for (const s of samp) { const d = (s[1] - x) ** 2 + (s[2] - y) ** 2; if (d < bd) { bd = d; best = s; } } return best[0]; };
  const loop = Math.hypot(samp[0][1] - samp[N][1], samp[0][2] - samp[N][2]) < MW * 0.01;
  let marks = pts.map(c => ({ l: proj(c), x: +c.getAttribute('cx'), y: +c.getAttribute('cy'), name: (c.id || '').toLowerCase() }));
  marks.forEach(m => { if (/arriv/.test(m.name)) m.l = TL; if (/partenz/.test(m.name)) m.l = 0; });
  marks.sort((a, b) => a.l - b.l);
  const anchors = [0, ...marks.map(m => m.l).filter(l => l > TL * .03 && l < TL * .97), TL].filter((v, i, a) => !i || v - a[i - 1] > TL * .02);
  const dots = marks.map((m, i) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = `<circle class="pdot"/><text class="plab"></text>`; layer.appendChild(g); const lab = i === 0 ? SU('start') : i === marks.length - 1 ? (loop ? '' : SU('end')) : String(i); g.querySelector('text').textContent = lab; return { ...m, g, c: g.firstChild, t: g.lastChild }; });
  const head = document.createElementNS(NS, 'g'); head.innerHTML = `<circle class="hpulse"/><circle class="hdot"/>`; layer.appendChild(head);
  const secs = $$('#story .ssec[data-si]'), n = secs.length;
  const zs = VS_STORIES[id].s.map(s => Math.max(1, s.z || 1));
  const drawN = Math.max(1, n - (VS_STORIES[id].s[n - 1].stay ? 1 : 0)); // l'ultima tappa "stay" mostra la panoramica
  const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lenAt = g => { const k = cl(g) * (anchors.length - 1), i = Math.min(anchors.length - 2, Math.floor(k)); return lerp(anchors[i], anchors[i + 1], k - i); };
  let cur = { g: 0, z: zs[0] }, tgt = { g: 0, z: zs[0] }, active = -1;
  function target() {
    const vh = innerHeight, mb = innerWidth <= 900 ? $('#smap').getBoundingClientRect().bottom : 0, line = mb ? mb + (vh - mb) * .35 : vh * .55; let i = 0, f = 0;
    secs.forEach((s, k) => { const r = s.getBoundingClientRect(); if (r.top < line) { i = k; f = cl((line - r.top) / Math.max(1, r.height)); } });
    tgt.g = cl((i + f) / drawN);
    const zi = zs[i], zn = zs[Math.min(n - 1, i + 1)];
    tgt.z = VS_STORIES[id].s[i].stay ? zi : lerp(zi, zn, cl((f - .6) / .4));
    if (i !== active) { active = i; secs.forEach((s, k) => s.classList.toggle('on', k === i)); $$('#story [data-sgo]').forEach((b, k) => { b.classList.toggle('on', k <= i); b.setAttribute('aria-current', k === i); }); $('#sstage').textContent = `${SU('stage')} ${i + 1} ${SU('of')} ${n}${i === n - 1 && drawN < n ? ' · ' + SU('overview') : ''}`; }
  }
  function frame() {
    if (!root.isConnected) return;
    target();
    cur.g += (tgt.g - cur.g) * .09; cur.z += (tgt.z - cur.z) * .07;
    const W = box.clientWidth || 1, H = box.clientHeight || 1, ar = W / H;
    const fitW = MW / MH > ar ? MW : MH * ar;          // larghezza che mostra tutta la mappa
    const vw = fitW / (cur.z * (W < 600 ? 1.35 : 1)), vh2 = vw / ar;
    const L0 = lenAt(cur.g), cpP = cp.getPointAtLength(CL * (L0 / TL)), hp = tp.getPointAtLength(L0);
    const ov = cl((1.4 - cur.z) / .4);                 // con zoom basso la camera torna al centro mappa
    let cx = lerp(cpP.x, MW / 2, ov), cy = lerp(cpP.y, MH / 2, ov);
    if (vw < MW) cx = cl(cx, vw / 2, MW - vw / 2); else cx = MW / 2;
    if (vh2 < MH) cy = cl(cy, vh2 / 2, MH - vh2 / 2); else cy = MH / 2;
    svg.setAttribute('viewBox', `${cx - vw / 2} ${cy - vh2 / 2} ${vw} ${vh2}`);
    const px = Math.max(vw / W, vh2 / H);                // unità SVG per pixel (slice)
    tp.style.strokeWidth = 3 * px; tp.setAttribute('stroke-dasharray', `${7 * px} ${7 * px}`);
    halo.style.strokeWidth = 9 * px; vis.style.strokeWidth = 5.5 * px;
    vis.setAttribute('stroke-dashoffset', TL - L0);
    head.setAttribute('transform', `translate(${hp.x} ${hp.y})`);
    head.firstChild.setAttribute('r', 16 * px); head.lastChild.setAttribute('r', 7 * px); head.lastChild.setAttribute('stroke-width', 3 * px);
    dots.forEach(d => { const on = d.l <= L0 + 1; d.c.setAttribute('cx', d.x); d.c.setAttribute('cy', d.y); d.c.setAttribute('r', (on ? 9 : 7) * px); d.c.setAttribute('stroke-width', 3 * px); d.c.classList.toggle('on', on); d.t.setAttribute('x', d.x + 14 * px); d.t.setAttribute('y', d.y - 12 * px); d.t.style.fontSize = 13 * px + 'px'; d.t.style.strokeWidth = 4 * px; });
    $('#sbar').style.width = (cur.g * 100).toFixed(1) + '%';
    requestAnimationFrame(frame);
  }
  root.classList.add('ready');
  requestAnimationFrame(frame);
}

const SHR = { it: ['Condividi', 'Link copiato'], en: ['Share', 'Link copied'], de: ['Teilen', 'Link kopiert'], fur: ['Condivît', 'Link copiât'] };
const shareBtn = (t, cls = '') => `<button class="btn sm ${cls}" data-share="${esc(t.id)}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" style="vertical-align:-2px;margin-right:8px"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>${esc((SHR[L] || SHR.it)[0])}</button>`;
async function shareTrail(id) {
  const t = trail(id), url = location.origin + location.pathname.replace(/[^/]*$/, '') + 'percorsi/' + id + '/';
  if (navigator.share) { try { await navigator.share({ title: t.n + ' · Visita Socchieve', text: T(t.t), url }); } catch (e) {} return; }
  try { await navigator.clipboard.writeText(url); } catch (e) { const i = document.createElement('input'); i.value = url; document.body.appendChild(i); i.select(); document.execCommand('copy'); i.remove(); }
  toast((SHR[L] || SHR.it)[1]);
}
function qr(el, text) { if (!el) return; try { new QRCode(el, { text, width: 140, height: 140, correctLevel: QRCode.CorrectLevel.M }); } catch (e) { el.textContent = 'QR'; } }
function modal(html, cls = '') {
  const lay = $('#layer');
  lay.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="box ${cls}"><button class="x" aria-label="${esc(U('close'))}">×</button>${html}</div></div>`;
  const m = lay.firstChild;
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('.x')) closeModal(); });
  document.body.style.overflow = 'hidden';
  return m;
}
function closeModal() { $('#layer').innerHTML = ''; document.body.style.overflow = ''; if (/^#sentiero-/.test(location.hash)) history.replaceState(null, '', '#sentieri'); }

/* lightbox */
let lbList = [], lbI = 0;
async function lightbox(id, list) {
  lbList = list && list.length ? list : media.filter(m => m.on); lbI = Math.max(0, lbList.findIndex(m => m.id === id));
  const m = lbList[lbI]; if (!m) return;
  const src = await fullSrc(m);
  const body = m.type === 'video' && m.yt ? `<div style="display:grid;place-items:center;gap:16px;padding:20px"><img src="${src}" alt="" style="max-height:60vh;border-radius:8px"><a class="btn y" href="https://www.youtube.com/watch?v=${esc(m.yt)}">${esc(U('openYT'))}</a><p class="small" style="color:#ccc">Nel sito reale il video si riproduce qui (player YouTube o file ospitato).</p></div>` : m.type === 'video' && m.idb ? `<video src="${src}" controls style="max-width:100%;max-height:100%;margin:auto"></video>` : `<img src="${src}" alt="${esc(T(m.title))}">`;
  modal(`<div style="display:grid;place-items:center;overflow:hidden;min-height:0">${body}</div><div class="bar"><button class="btn sm" id="lbp">← ${esc(U('prev'))}</button><button class="btn sm" id="lbn">${esc(U('next'))} →</button><b>${esc(T(m.title))}</b><span class="small" style="color:#bbb">${esc(m.album)} · ${esc(m.credit || '')} · ${lbI + 1}/${lbList.length}</span></div>`, 'lb');
  $('#lbp').onclick = () => lightbox(lbList[(lbI - 1 + lbList.length) % lbList.length].id, lbList);
  $('#lbn').onclick = () => lightbox(lbList[(lbI + 1) % lbList.length].id, lbList);
}
document.addEventListener('keydown', e => {
  if (!$('#layer').firstChild) return;
  if (e.key === 'Escape') closeModal();
  if ($('#lbn') && e.key === 'ArrowRight') $('#lbn').click();
  if ($('#lbp') && e.key === 'ArrowLeft') $('#lbp').click();
});

/* ---------- TOTEM ---------- */
let idleT = null, tState = { id: 'T01', scr: 'home', trail: null };
function totem(id) {
  tState = { id, scr: 'home', trail: null };
  const tt = totems.find(t => t.id === id) || totems[0];
  const lay = $('#layer');
  const draw = () => {
    const near = tt.trails.map(trail).filter(Boolean);
    let body = '';
    if (tState.scr === 'home') body = `<div class="mapbox" style="max-width:900px">${mapSVG({ here: tt.id, trails: near })}</div>`;
    if (tState.scr === 'trails') body = `<div class="cards" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">${near.map(t => `<button class="card" data-tt="${t.id}" style="text-align:left;cursor:pointer;color:var(--ink);font:inherit"><img src="img/${t.img}" alt=""><div class="b"><div class="row">${wm(t)}${dtag(t.d)}</div><h3>${esc(t.n)}</h3>${t.upd ? '' : `<p class="small">${t.km} km · ${t.gain} m · ${t.h}</p>`}</div></button>`).join('')}</div>`;
    if (tState.scr === 'trail') { const t = trail(tState.trail); body = `<div class="split" style="align-items:start"><div><div class="row">${wm(t)}${dtag(t.d)}</div><h2 style="margin:10px 0">${esc(t.n)}</h2><p style="font-size:20px">${esc(T(t.t))}</p>${t.upd ? '' : `<p style="font:700 30px 'Barlow Condensed'">${t.km} km · ${t.gain} m · ${t.h}</p>`}<div class="row" style="flex-wrap:nowrap;align-items:center;gap:20px"><div class="qr" id="tqr"></div><p>${esc(U('scan'))}</p></div></div><div class="mapbox">${mapSVG({ here: tt.id, hi: t.id, trails: [t] })}</div></div>`; }
    if (tState.scr === 'nums') body = `<div class="nums">${numbers.filter(n => n.on).map(numCard).join('')}</div>`;
    if (tState.scr === 'events') body = events.filter(e => new Date(e.d) >= TODAY).sort((a, b) => a.d.localeCompare(b.d)).map(evRow).join('');
    if (tState.scr === 'vill') body = `<div class="mosaic">${VS.villages.map(v => `<a><img src="img/${v.img}" alt=""><span>${v.n}<small>${esc(T(v.t)).slice(0, 70)}…</small></span></a>`).join('')}</div>`;
    lay.innerHTML = `<div class="totem" id="tot"><div class="th"><img src="img/stemma.png" alt="" style="width:46px;background:#fff;border-radius:4px;padding:3px"><div><h1>${esc(tt.n)}</h1><span class="small" style="opacity:.8">Aghis Limpidis e Mons di Pâs · ${tt.id}</span></div><div class="langs" style="margin-left:auto">${VS.langs.map(l => `<button data-tl="${l.k}" aria-pressed="${L === l.k}" style="font-size:18px;padding:10px 14px">${l.s}</button>`).join('')}</div><button class="btn sm" id="texit" style="color:#fff;margin-left:10px" title="Esci dalla demo totem">×</button></div>
    <div class="tgrid">${[['trails', U('trails'), near.length + ' ' + U('results')], ['home', U('ctaMap'), U('youarehere')], ['nums', U('services'), '112'], ['events', U('events'), U('upcoming')], ['vill', U('villages'), '8'], ['home', U('home'), '']].map(b => `<button data-ts="${b[0]}">${esc(b[1])}<small>${esc(b[2])}</small></button>`).join('')}</div>
    <div class="tbody" style="color:var(--ink);background:var(--bg);padding-top:20px">${tState.scr !== 'home' ? `<button class="btn sm" data-ts="${tState.scr === 'trail' ? 'trails' : 'home'}" style="margin-bottom:14px">← ${esc(U('back'))}</button>` : ''}${body}</div>
    <div class="ticker"><span>${esc(ticker)}</span></div>
    ${tState.scr === 'attract' ? `<div class="attract" id="attr"><img src="img/panoramica_viaso.jpg" alt=""><div><h1 style="font-size:64px">Visita Socchieve</h1><p style="font-size:26px">${esc(U('touch'))}</p></div></div>` : ''}</div>`;
    if (tState.scr === 'trail') qr($('#tqr'), `${PROD}/${L}/sentieri/${tState.trail}?totem=${tt.id}`);
    const root = $('#tot');
    root.onclick = e => {
      bump();
      const b = e.target.closest('[data-ts]'), c = e.target.closest('[data-tt]'), l = e.target.closest('[data-tl]');
      if (e.target.closest('#attr')) { tState.scr = 'home'; draw(); return; }
      if (e.target.closest('#texit')) { clearTimeout(idleT); lay.innerHTML = ''; document.body.style.overflow = ''; history.replaceState(null, '', '#progetto'); route(); return; }
      if (b) { tState.scr = b.dataset.ts; draw(); }
      if (c) { tState.scr = 'trail'; tState.trail = c.dataset.tt; draw(); }
      if (l) { setLang(l.dataset.tl, true); draw(); }
    };
  };
  const bump = () => { clearTimeout(idleT); idleT = setTimeout(() => { tState.scr = 'attract'; draw(); }, 45000); };
  document.body.style.overflow = 'hidden';
  draw(); bump();
}

/* ---------- BACKOFFICE ---------- */
let A = { tab: 'dash', edit: null, sel: new Set(), page: 0, per: 48, q: '', album: 'all', type: 'all', cur: null, confirm: null };
/* ---------- pagina Proposte: idee con esempio funzionante, cos'è e cosa serve ---------- */
const PROP = [];
const propSec = (i, p) => `<section class="band ${i % 2 ? '' : 'paper'} prop" id="p-${p.id}"><div class="wrap split" style="align-items:start">
  <div><span class="kick">Proposta ${i + 1} · ${esc(p.k)}</span><h2>${esc(p.t)}</h2>
    <h3 class="ph3">Cos'è</h3><p>${p.what}</p>
    <h3 class="ph3">Perché serve</h3><p>${p.why}</p>
    <h3 class="ph3">Cosa serve per realizzarlo</h3><ul class="plist2">${p.needs.map(n => `<li>${n}</li>`).join('')}</ul>
    ${p.ref ? `<p class="small muted">Esempi simili: ${p.ref}</p>` : ''}</div>
  <div class="pdemo"><span class="tag">Esempio dimostrativo</span>${p.demo()}</div></div></section>`;

/* 1. caccia alle pietre: domande con risposte prese dai testi del sito */
const QUIZ = [
  { img: 'sentiero-pieve-di-castoia-e-stavolo-gerin.jpg', place: 'Tappa 1 · Pieve di Castoia', q: 'A chi è dedicata la pieve sul colle tra Nonta e Socchieve?', a: ['San Martino', 'Santa Maria Annunziata', 'San Giovanni Battista'], ok: 1, info: 'La pieve di Santa Maria Annunziata domina tutto il medio corso del Tagliamento.' },
  { img: 'chiesa-san-martino.jpg', place: 'Tappa 2 · Chiesetta di San Martino', q: 'Quale pittore nato a Socchieve ha affrescato la chiesetta?', a: ['Gian Francesco da Tolmezzo', 'Marco Davanzo', 'Giovanni Marinelli'], ok: 0, info: 'Gian Francesco da Tolmezzo (Socchieve 1450 – Tolmezzo 1511), artista del Rinascimento friulano.' },
  { img: 'arrivo-a-viaso.jpg', place: 'Tappa 3 · Viaso', q: 'Di che materiale sono le terrazze tradizionali che si vedono a Viaso?', a: ['Pietra', 'Ferro', 'Legno'], ok: 2, info: 'I balconi in legno sono una delle immagini più tipiche di Viaso.' }
];
let qz = { i: 0, done: [] };
const quizHtml = () => {
  const stamps = `<div class="stamps">${QUIZ.map((x, i) => `<span class="${qz.done[i] ? 'on' : ''}" title="${esc(x.place)}">${qz.done[i] ? '✓' : i + 1}</span>`).join('')}</div>`;
  if (qz.i >= QUIZ.length) return `<div class="box quiz">${stamps}<h3>Passaporto completato!</h3><p>Nel progetto reale qui comparirebbe il codice da mostrare per ritirare il ricordo della caccia (per esempio un timbro o una cartolina in un esercizio del paese).</p><button class="btn sm" data-qreset>Ricomincia</button></div>`;
  const x = QUIZ[qz.i];
  return `<div class="box quiz">${stamps}<img src="img/${x.img}" alt=""><span class="kick">${esc(x.place)}</span><p><b>${esc(x.q)}</b></p><div class="qa">${x.a.map((a, j) => `<button class="btn sm" data-qa="${j}">${esc(a)}</button>`).join('')}</div><p class="qmsg small" aria-live="polite"></p></div>`;
};
PROP.push({ id: 'caccia', k: 'Famiglie e scuole', t: 'Caccia alle pietre', demo: () => `<div id="quiz">${quizHtml()}</div>`,
  what: 'Un gioco a tappe per famiglie e classi: in ogni tappa del paese si trova un indizio (cartello o QR), si risponde a una domanda sul luogo e si guadagna un timbro sul passaporto digitale. Alla fine si ritira un piccolo ricordo.',
  why: 'Le famiglie cercano attività per i bambini, e il gioco fa scoprire chiese, borghi e storie che altrimenti si attraversano senza fermarsi. Funziona anche come evento annuale.',
  needs: ['6–8 tappe scelte con Comune, Pro Loco o scuola, raggiungibili a piedi in circa un\'ora e mezza.', 'Domande e indizi verificati da chi conosce i luoghi (le tre dell\'esempio vengono dai testi già presenti sul sito).', 'Un cartello o un QR per tappa (il QR si può generare dal backoffice, come per i totem).', 'Un esercizio o l\'ufficio turistico che consegni il ricordo, e un piccolo budget per i premi.', 'Lato sito: le domande si caricano dal backoffice; il passaporto resta sul telefono, senza registrazione.'],
  ref: 'la "Caccia ai Tesori Arancioni" del Touring Club (sei tappe, passaporto da timbrare).' });

/* 2. audioguide: voce sintetica del browser per la demo, testi veri dei percorsi */
const AUD = [['Pieve di Castoia', 'castoia', 0], ['Conca di Pani', 'pani', 0], ['Stali Grant e la battaglia di Pani', 'pani', 2], ['Casera Chiarzò', 'chiarzo', 3]];
const audText = (id, si) => { const S = storyIn(id); return [S.s[si].h, ...S.s[si].b.filter(b => b.p && !/^scarica/i.test(b.p)).map(b => b.p), ...S.s[si].b.filter(b => b.box).map(b => b.box.h + '. ' + b.box.p)].join('. '); };
PROP.push({ id: 'audio', k: 'Sul sentiero e al totem', t: 'Audioguide brevi', demo: () => `<div class="box"><label for="audsel">Scegli un luogo</label><select id="audsel">${AUD.map((a, i) => `<option value="${i}">${esc(a[0])}</option>`).join('')}</select><div class="row" style="margin-top:14px"><button class="btn sm f" id="audplay">▶ Ascolta</button><button class="btn sm" id="audstop">■ Ferma</button></div><p class="small muted" style="margin-top:12px">Nella demo legge il testo del sito con la voce sintetica del telefono, nella lingua scelta in alto (dove c'è la traduzione). Nel progetto reale: registrazioni con voci del posto.</p></div>`,
  what: 'Racconti audio di 2–3 minuti per i luoghi principali, da ascoltare camminando, al totem o da casa. Si avviano dalla scheda del percorso o inquadrando un QR sul posto.',
  why: 'Sul sentiero leggere lunghi testi sul telefono è scomodo; l\'audio lascia gli occhi sul paesaggio ed è accessibile anche a chi vede poco. Una voce locale, anche in friulano, rende il racconto unico.',
  needs: ['Testi brevi adattati per l\'ascolto (si parte dai racconti già sul sito).', 'Registrazione con voci del posto in italiano, friulano e possibilmente inglese e tedesco; liberatorie per le voci.', 'File audio leggeri (MP3), caricabili dal backoffice e salvati anche per l\'uso offline.', 'QR sul posto o sui totem che aprono direttamente il racconto.'] });

/* 3. esperienze con guida */
const EXP = [['Sulle tracce della battaglia di Pani', 'stavoli-nella-conca-di-pani.jpg', 'Da Forca di Pani allo Stali Grant, i luoghi del novembre 1944 raccontati sul posto.', 'circa 3 ore · facile'], ['Le pievi e gli affreschi', 'chiesa-san-martino.jpg', 'Pieve di Castoia e chiesetta di San Martino con gli affreschi di Gian Francesco da Tolmezzo.', 'circa 2 ore · facile'], ['Gli stavoli della Congregazione', 'pani/stavolo-escursionisti.jpg', 'Il paesaggio dei prati alti, la vita negli stavoli, il progetto di recupero.', 'mezza giornata · media']];
PROP.push({ id: 'esperienze', k: 'Prenotabili', t: 'Escursioni con guida', demo: () => `<div class="expl">${EXP.map((e, i) => `<div class="card"><img src="img/${e[1]}" alt=""><div style="padding:16px"><h3 style="font-size:22px">${esc(e[0])}</h3><p>${esc(e[2])}</p><p class="small"><b>${esc(e[3])}</b> · data e prezzo da definire</p><button class="btn sm" data-exp="${i}">Richiedi informazioni</button></div></div>`).join('')}</div>`,
  what: 'Una pagina "Esperienze" con uscite accompagnate a date fisse o su richiesta: storia della battaglia di Pani, pievi e affreschi, paesaggio degli stavoli. Ogni esperienza ha durata, difficoltà, prezzo e un modulo di richiesta.',
  why: 'Molti visitatori preferiscono essere accompagnati, soprattutto su temi storici. È anche un\'occasione di lavoro per guide e realtà del territorio.',
  needs: ['Guide abilitate (guide naturalistiche o accompagnatori di media montagna) o associazioni disponibili.', 'Calendario, prezzi, numero minimo di partecipanti e regole in caso di maltempo.', 'Copertura assicurativa a carico di chi organizza.', 'Chi risponde alle richieste (ufficio turistico o guida); in seguito, se serve, pagamento online.'],
  ref: 'Visit Zoncolan (escursioni tematiche con guida), Silent Alps in Alta Carnia, Sauris (cinetrekking).' });

/* 4. schede pratiche */
PROP.push({ id: 'schede', k: 'Informazioni pratiche', t: 'Schede "adatto a…"', demo: () => `<div class="box"><span class="kick">Anello della Piana di Melarias</span><ul class="facts">${[['✓', 'Parcheggio alla partenza', 'centro di Lungis o davanti alla chiesetta'], ['✓', 'Punto pic-nic', 'circa a metà strada verso Viaso'], ['✓', 'Ombra', 'al ritorno, su strada sterrata alberata'], ['?', 'Passeggino', 'da verificare sul posto'], ['?', 'Cani', 'da verificare'], ['?', 'Fontane', 'da verificare'], ['?', 'Stagione consigliata', 'da indicare']].map(f => `<li class="${f[0] === '✓' ? 'y' : 'n'}"><b>${f[0]}</b><span>${esc(f[1])}<small>${esc(f[2])}</small></span></li>`).join('')}</ul><p class="small muted">Le voci con ✓ vengono dal testo del percorso; quelle con ? andrebbero compilate dopo un sopralluogo.</p></div>`,
  what: 'Una scheda di poche voci per ogni sentiero: parcheggio, pic-nic, ombra, fontane, passeggino, cani, stagione consigliata, punti di ristoro. Le stesse voci diventano filtri nell\'elenco dei sentieri ("con passeggino", "cani ammessi"…).',
  why: 'Sono le domande più frequenti di famiglie e di chi viaggia con il cane, e oggi la risposta è nascosta nei testi lunghi o manca del tutto.',
  needs: ['Un sopralluogo per sentiero con una scheda di 10 voci (CAI, Pro Loco o volontari).', 'I campi corrispondenti nel backoffice: compilare una scheda richiede pochi minuti.', 'Un aggiornamento all\'anno, insieme allo stato dei sentieri.'] });

/* 5. segnalazioni */
let reps = LS.get('vs-reports', []);
PROP.push({ id: 'segnala', k: 'Partecipazione', t: 'Segnala un problema sul sentiero', demo: () => `<form class="box" id="repform"><div class="f2"><div><label for="rpt">Sentiero</label><select id="rpt">${VS.trails.map(t => `<option>${esc(t.n)}</option>`).join('')}</select></div><div><label for="rpc">Problema</label><select id="rpc"><option>Albero caduto</option><option>Segnaletica mancante o rovinata</option><option>Frana o tratto pericoloso</option><option>Rifiuti</option><option>Altro</option></select></div></div><div style="margin-top:12px"><label for="rpd">Descrizione</label><textarea id="rpd" required placeholder="Es. dopo il ponticello il sentiero è interrotto"></textarea></div><div class="row" style="margin-top:12px"><button type="button" class="btn sm" id="rpgeo">📍 Aggiungi la mia posizione</button><span class="small muted" id="rppos"></span></div><button class="btn sm f" style="margin-top:12px">Invia segnalazione</button><div id="replist"></div></form>`,
  what: 'Un modulo semplice, anche dal sentiero, per segnalare alberi caduti, segnaletica rovinata, frane o rifiuti, con la posizione GPS e una foto. Le segnalazioni arrivano nel backoffice e chi gestisce i sentieri può aggiornare lo stato.',
  why: 'Gli escursionisti vedono i problemi prima di tutti. Raccogliere le segnalazioni in un posto solo aiuta la manutenzione e tiene aggiornato il semaforo dello stato dei sentieri.',
  needs: ['Chi riceve e gestisce le segnalazioni (ufficio tecnico, CAI o volontari) e in quanto tempo risponde.', 'Collegamento al backoffice e alla casella del Comune; protezione antispam.', 'Informativa privacy (posizione e foto sono dati personali se identificano qualcuno).'] });

/* 6. mappa reale */
PROP.push({ id: 'mappa', k: 'Orientarsi', t: 'Mappa reale con "dove sono"', demo: () => `<div class="box" style="padding:0;overflow:hidden"><iframe title="Mappa OpenStreetMap di Socchieve" loading="lazy" style="width:100%;height:320px;border:0;display:block" src="https://www.openstreetmap.org/export/embed.html?bbox=12.74%2C46.36%2C12.92%2C46.46&amp;layer=mapnik"></iframe><div style="padding:16px"><p class="small">Mappa OpenStreetMap della zona. Nel progetto reale sopra la mappa compaiono la traccia del percorso e il punto blu della propria posizione.</p><a class="btn sm" href="https://hiking.waymarkedtrails.org/#?map=13/46.405/12.83" target="_blank" rel="noopener">Vedi i sentieri CAI già mappati →</a></div></div>`,
  what: 'Accanto alla mappa illustrata, una mappa vera con la traccia del sentiero e la propria posizione GPS ("dove sono?"), utilizzabile anche senza rete se salvata prima di partire.',
  why: 'La mappa illustrata è bella per raccontare, ma sul terreno serve sapere dove si è e quanto manca. È la funzione per cui oggi molti usano app esterne.',
  needs: ['La traccia GPX di ogni percorso: registrata sul posto o presa dalla rete CAI su OpenStreetMap e verificata.', 'Una libreria di mappe gratuita (Leaflet) con le mappe di OpenStreetMap: nessun costo di licenza.', 'Il salvataggio offline delle mappe della zona del percorso (già pronto per foto e testi).'] });

/* 7. itinerario di più giorni */
const DAYS = [['Giorno 1 · Pievi e borghi', 'castoia', 'Pieve di Castoia, chiesetta di San Martino e il guado sul Lumiei. Pomeriggio tra le frazioni.'], ['Giorno 2 · La Conca di Pani', 'pani', 'Giro della Conca di Pani e, per chi è allenato, la salita a Casera Chiarzò.'], ['Giorno 3 · Ampezzo e i suoi boschi', 'ampezzo', 'Anello naturalistico di Ampezzo e visita al Museo geologico di Palazzo Unfer.']];
PROP.push({ id: 'itinerario', k: 'Restare di più', t: 'Itinerari di più giorni', demo: () => `<div class="box"><span class="kick">Tre giorni lenti tra Socchieve e la Conca di Pani</span><ol class="days3">${DAYS.map(d => `<li><b>${esc(d[0])}</b><p>${esc(d[2])}</p><a class="more" href="#sentiero-${d[1]}">Il percorso →</a></li>`).join('')}</ol><p class="small"><a href="#ospitalita">Dove dormire e mangiare →</a></p></div>`,
  what: 'Proposte pronte di 2–3 giorni che combinano percorsi, visite, dove dormire e dove mangiare, scaricabili o stampabili.',
  why: 'Chi trova un programma già fatto resta più notti. È anche il formato che usano i portali regionali e le agenzie.',
  needs: ['Accordi con strutture e ristoratori (orari, aperture stagionali, eventuali offerte).', 'Verifica degli orari di musei e chiese (es. Castoia su prenotazione o in estate).', 'Collaborazione con PromoTurismoFVG e i comuni vicini per proposte comuni.'] });

/* 8. webcam */
PROP.push({ id: 'webcam', k: 'Prima di partire', t: 'Webcam "com\'è adesso"', demo: () => `<figure class="box" style="padding:0"><img src="img/panorama-stali-grant.jpg" alt="" style="width:100%"><figcaption style="padding:12px 16px" class="small"><b>Immagine d'esempio, non in diretta.</b> Nel progetto reale: foto aggiornata ogni 10–15 minuti, con data e ora.</figcaption></figure>`,
  what: 'Una o due webcam panoramiche (per esempio verso la Conca di Pani o sulla valle) con l\'immagine aggiornata sul sito, accanto al meteo.',
  why: 'Prima di salire in quota si vuole vedere se c\'è nebbia, neve o sole. È una delle pagine più visitate dei siti turistici di montagna.',
  needs: ['Un punto con corrente e connessione (edificio pubblico, rifugio, stavolo recuperato).', 'Webcam da esterno e manutenzione periodica.', 'Inquadratura sul paesaggio senza persone riconoscibili (privacy).'],
  ref: 'Alto Adige e Alpe di Siusi (sezioni meteo e webcam).' });

/* 9. statistiche */
PROP.push({ id: 'statistiche', k: 'Capire cosa funziona', t: 'Statistiche di visita senza cookie', demo: () => `<div class="box"><span class="kick">Esempio di riepilogo mensile</span><table class="stt"><tr><th>Pagina</th><th>Visite</th></tr><tr><td>Giro della Conca di Pani</td><td>— </td></tr><tr><td>Anello della Piana di Melarias</td><td>—</td></tr><tr><td>Meteo / Home</td><td>—</td></tr></table><p class="small muted">Nessun numero inventato: i valori compaiono solo quando lo strumento è attivo.</p></div>`,
  what: 'Un conteggio anonimo delle pagine visitate, dei percorsi più letti, delle lingue e dei PDF scaricati, senza cookie e senza profilare nessuno.',
  why: 'Sapere quali sentieri interessano di più aiuta a decidere dove investire (segnaletica, manutenzione, traduzioni) e a rendicontare i progetti finanziati.',
  needs: ['Uno strumento rispettoso della privacy (per esempio Matomo installato sul server del Comune, o un servizio europeo senza cookie).', 'Una riga nell\'informativa privacy.', 'Un riepilogo nel backoffice.'] });

V.proposte = () => pageHero('pani/vista-prati.jpg', 'Idee per il futuro', 'Proposte', 'Proposte') +
  `<section class="band paper"><div class="wrap">${intro('Cosa si potrebbe aggiungere', 'Nove idee con un esempio da provare', 'Ogni proposta spiega cos\'è, perché serve e cosa occorre per realizzarla. Gli esempi funzionano ma sono dimostrativi: nessun dato è inventato, e dove manca un\'informazione è scritto.')}
  ${L !== 'it' ? '<p class="note" style="max-width:760px;margin:20px auto 0">This page is a working document for the Municipality and is available in Italian only.</p>' : ''}
  <div class="ptoc">${PROP.map((p, i) => `<a href="#proposte" data-pgo="p-${p.id}"><b>${i + 1}</b>${esc(p.t)}</a>`).join('')}</div></div></section>
  ${PROP.map((p, i) => propSec(i, p)).join('')}` + footer();

function initProposte() {
  qz = { i: 0, done: [] };
  const draw = () => { const l = $('#replist'); if (l) l.innerHTML = reps.length ? `<p class="small" style="margin-top:14px"><b>Inviate da questo browser (demo):</b></p><ul class="small">${reps.slice(-3).reverse().map(r => `<li>${esc(r.d)} · ${esc(r.t)} · ${esc(r.c)}${r.pos ? ' · 📍' : ''}</li>`).join('')}</ul>` : ''; };
  draw();
  let pos = null;
  const f = $('#repform'); if (f) f.onsubmit = e => { e.preventDefault(); reps.push({ t: $('#rpt').value, c: $('#rpc').value, txt: $('#rpd').value.trim(), pos, d: new Date().toISOString().slice(0, 10) }); LS.set('vs-reports', reps); f.reset(); pos = null; $('#rppos').textContent = ''; toast('Segnalazione registrata nella demo: in produzione arriva al backoffice'); draw(); };
  const g = $('#rpgeo'); if (g) g.onclick = () => { if (!navigator.geolocation) { $('#rppos').textContent = 'Posizione non disponibile su questo dispositivo'; return; } $('#rppos').textContent = 'Cerco la posizione…'; navigator.geolocation.getCurrentPosition(p => { pos = [+p.coords.latitude.toFixed(5), +p.coords.longitude.toFixed(5)]; $('#rppos').textContent = `Posizione aggiunta (±${Math.round(p.coords.accuracy)} m)`; }, () => { $('#rppos').textContent = 'Posizione non concessa'; }, { timeout: 10000 }); };
  const play = $('#audplay'); if (play) play.onclick = () => { if (!('speechSynthesis' in window)) { toast('Questo browser non supporta la lettura vocale'); return; } speechSynthesis.cancel(); const a = AUD[+$('#audsel').value], u = new SpeechSynthesisUtterance(audText(a[1], a[2])); u.lang = { it: 'it-IT', en: 'en-GB', de: 'de-DE' }[L] || 'it-IT'; u.rate = .95; speechSynthesis.speak(u); };
  const stop = $('#audstop'); if (stop) stop.onclick = () => window.speechSynthesis && speechSynthesis.cancel();
}
function propClick(e) {
  const go = e.target.closest('[data-pgo]'); if (go) { e.preventDefault(); const el = document.getElementById(go.dataset.pgo); if (el) el.scrollIntoView({ behavior: 'smooth' }); return true; }
  const qa = e.target.closest('[data-qa]'); if (qa) { const x = QUIZ[qz.i], ok = +qa.dataset.qa === x.ok, m = $('#quiz .qmsg'); if (ok) { qz.done[qz.i] = true; m.textContent = '✓ Giusto! ' + x.info; $$('#quiz [data-qa]').forEach(b => b.disabled = true); setTimeout(() => { qz.i++; $('#quiz').innerHTML = quizHtml(); }, 1800); } else { m.textContent = 'Non proprio: riprova, l\'indizio è sul posto.'; qa.disabled = true; } return true; }
  if (e.target.closest('[data-qreset]')) { qz = { i: 0, done: [] }; $('#quiz').innerHTML = quizHtml(); return true; }
  const ex = e.target.closest('[data-exp]'); if (ex) { const x = EXP[+ex.dataset.exp]; modal(`<div style="padding:28px"><span class="tag">Esempio dimostrativo</span><h3 style="margin:12px 0">${esc(x[0])}</h3><p>${esc(x[2])}</p><form id="expform"><div class="f2"><div><label for="xn">Nome</label><input id="xn" required></div><div><label for="xe">Email</label><input id="xe" type="email" required></div><div><label for="xp">Persone</label><input id="xp" type="number" min="1" value="2"></div><div><label for="xd">Data preferita</label><input id="xd" type="date"></div></div><button class="btn f" style="margin-top:14px">Invia richiesta</button></form></div>`); const fm = $('#expform'); if (fm) fm.onsubmit = ev => { ev.preventDefault(); closeModal(); toast('Richiesta registrata nella demo: in produzione arriva alla guida o all\'ufficio turistico'); }; return true; }
  return false;
}

/* ---------- /go: arrivo dai QR lungo i percorsi di Allerta i Sensi (indirizzo già stampato, da non cambiare) ----------
   Coordinate da OpenStreetMap (ind = posizione indicativa). Da verificare sul posto prima della produzione. */
const GOP = [
  { id: 'forca', n: 'Forca di Pani', q: 1139, ll: [46.43916, 12.81247], img: 'risorsa-2.jpg', tr: 'pani',
    t: { it: 'Una delle postazioni di difesa partigiane durante la battaglia di Pani (17–20 novembre 1944). Oggi è la partenza dei sentieri per la Conca di Pani (CAI 221) e per Casera Chiarzò (CAI 235).', en: 'One of the partisan defence positions during the battle of Pani (17–20 November 1944). Today it is the start of the paths to the Pani basin (CAI 221) and Casera Chiarzò (CAI 235).', de: 'Eine der Verteidigungsstellungen der Partisanen in der Schlacht von Pani (17.–20. November 1944). Heute Ausgangspunkt der Wege ins Becken von Pani (CAI 221) und zur Casera Chiarzò (CAI 235).' } },
  { id: 'stali', n: 'Stali Grant', q: 1036, ll: [46.44548, 12.82033], ind: true, img: 'stavoli-grant.jpg', tr: 'pani',
    t: { it: 'Il punto prestabilito di ripiegamento dei partigiani da Forca di Pani. Qui, dal 17 al 20 novembre 1944, circa 150 partigiani del Battaglione Friuli resistettero a circa 4.000 soldati tedeschi e cosacchi.', en: 'The partisans\' agreed fallback point from Forca di Pani. Here, from 17 to 20 November 1944, about 150 partisans of the Friuli Battalion held out against some 4,000 German and Cossack troops.', de: 'Der vereinbarte Rückzugspunkt der Partisanen von der Forca di Pani. Hier hielten vom 17. bis 20. November 1944 rund 150 Partisanen des Bataillons Friuli etwa 4.000 deutschen und kosakischen Soldaten stand.' } },
  { id: 'cul', n: 'Cul di Pani', ll: [46.44466, 12.82959], img: 'pani/conca-panorama.jpg', tr: 'pani',
    t: { it: 'Postazione partigiana n. 3, comandata da "Lupo", sul fronte opposto della conca.', en: 'Partisan position no. 3, commanded by "Lupo", on the far side of the basin.', de: 'Partisanenstellung Nr. 3, befehligt von „Lupo“, auf der gegenüberliegenden Seite des Beckens.' } },
  { id: 'chiarzo', n: 'Casera Chiarzò', q: 1393, ll: [46.45221, 12.81039], img: 'fine-abetaia.jpg', tr: 'chiarzo',
    t: { it: 'Punto di ripiegamento dei partigiani durante la battaglia, colpita e distrutta dalle truppe cosacche nel marzo 1945. Oggi è un ricovero del Comune di Socchieve con focolare in pietra e tavolo esterno.', en: 'Partisan fallback point during the battle, hit and destroyed by Cossack troops in March 1945. Today it is a shelter owned by the Municipality of Socchieve, with a stone hearth and an outdoor table.', de: 'Rückzugspunkt der Partisanen in der Schlacht, im März 1945 von kosakischen Truppen zerstört. Heute eine Schutzhütte der Gemeinde Socchieve mit steinerner Feuerstelle und Tisch im Freien.' } },
  { id: 'congregazione', n: 'Stavoli della Congregazione', q: 1070, ll: [46.43608, 12.82073], img: 'pani/stavolo-basso-summer.jpg', tr: 'nolia',
    t: { it: 'Tre stavoli lasciati nel 1836 da Giacomo Taddio alla Congregazione di carità di Ampezzo. Il progetto ne prevede il recupero: lo stavolo basso per incontri e ricovero escursionisti, quelli alti per l\'ospitalità. Anche qui passò la battaglia del 1944.', en: 'Three haybarns left in 1836 by Giacomo Taddio to the Congregation of Charity of Ampezzo. The project plans to restore them: the lower one for meetings and as a hikers\' shelter, the upper ones for accommodation. The 1944 battle also passed through here.', de: 'Drei Heustadel, 1836 von Giacomo Taddio der Wohltätigkeits-Kongregation von Ampezzo vermacht. Das Projekt sieht ihre Sanierung vor: der untere für Treffen und als Wandererunterstand, die oberen für Gäste. Auch hier verlief die Schlacht von 1944.' } },
  { id: 'nolia', n: 'Stavoli Nolia', ll: [46.43046, 12.82224], img: 'discesa-agli-stavoli-nolia.jpg', tr: 'nolia',
    t: { it: 'Stavoli sul versante del Monte Nolia, lungo l\'anello che da Feltrone porta alla Conca di Pani e scende verso Voltois.', en: 'Haybarns on the slope of Monte Nolia, on the loop from Feltrone to the Pani basin and down towards Voltois.', de: 'Heustadel am Hang des Monte Nolia, an der Runde von Feltrone ins Becken von Pani und hinab nach Voltois.' } },
  { id: 'avedrugno', n: 'Malga Avedrugno', ll: [46.4589, 12.82177], img: 'pani/stavolo-storico.jpg',
    t: { it: 'Sede della "scuola quadri" della brigata Garibaldi Carnia, bruciata nel marzo 1945.', en: 'Seat of the "cadre school" of the Garibaldi Carnia brigade, burned in March 1945.', de: 'Sitz der „Kaderschule“ der Brigade Garibaldi Carnia, im März 1945 niedergebrannt.' } },
  { id: 'valdie', n: 'Stavoli Valdie', ll: [46.44184, 12.85019], ind: true, img: 'pani/stavoli-pani-2.jpg',
    t: { it: 'Qui cosacchi e partigiani si scontrarono all\'alba del 19 novembre 1944. Dagli stavoli di Valdie parte anche uno dei circuiti previsti dal progetto.', en: 'Cossacks and partisans clashed here at dawn on 19 November 1944. One of the circuits planned by the project also starts from the Valdie haybarns.', de: 'Hier stießen am Morgen des 19. November 1944 Kosaken und Partisanen aufeinander. Von den Stadeln von Valdie geht auch eine der geplanten Runden aus.' } },
  { id: 'sorantri', n: 'Monte Sorantri', q: 896, ll: [46.44106, 12.86316], img: 'pani/vista-da-pani.jpg',
    t: { it: 'Ai margini della conca, un insediamento d\'altura frequentato almeno dall\'VIII secolo a.C. e, dal III secolo a.C., un luogo di culto celtico.', en: 'At the edge of the basin, a hilltop settlement used since at least the 8th century BC and, from the 3rd century BC, a Celtic place of worship.', de: 'Am Rand des Beckens eine Höhensiedlung, genutzt mindestens seit dem 8. Jh. v. Chr., und ab dem 3. Jh. v. Chr. eine keltische Kultstätte.' } }
];
const GON = [['Ruvis Blances', { it: 'postazione n. 2, comandata da "Torello"', en: 'position no. 2, commanded by "Torello"', de: 'Stellung Nr. 2, befehligt von „Torello“' }], ['Stavolo Cervias', { it: 'postazione n. 4 e sede della brigata Osoppo; punto di raccolta per la ritirata', en: 'position no. 4 and Osoppo brigade headquarters; rallying point for the retreat', de: 'Stellung Nr. 4 und Sitz der Brigade Osoppo; Sammelpunkt für den Rückzug' }]];
const GX = {
  it: { kick: 'Allerta i Sensi · Conca di Pani', h: 'Sei lungo i percorsi', p: 'Attiva la posizione del telefono: ti mostriamo il luogo più vicino e la sua storia. La posizione resta sul tuo telefono e non viene inviata a nessuno.', btn: 'Mostra cosa c\'è qui', wait: 'Cerco la tua posizione…', here: 'Sei qui', near: 'Il luogo più vicino', far: 'Non sei nella Conca di Pani: ecco i luoghi del progetto.', denied: 'Posizione non disponibile: scegli il luogo dall\'elenco.', all: 'Tutti i luoghi', away: 'a', nopos: 'posizione da rilevare', ind: 'posizione indicativa', trail: 'Il percorso', more: 'Il progetto Allerta i Sensi', soon: 'Altri contenuti audio e foto 360 per ogni luogo sono in preparazione.' },
  en: { kick: 'Allerta i Sensi · Pani basin', h: 'You are on the trails', p: 'Turn on your phone\'s location and we will show you the nearest place and its story. Your position stays on your phone and is not sent to anyone.', btn: 'Show me what is here', wait: 'Finding your position…', here: 'You are here', near: 'Nearest place', far: 'You are not in the Pani basin: here are the project places.', denied: 'Location not available: choose a place from the list.', all: 'All places', away: '', nopos: 'position to be surveyed', ind: 'approximate position', trail: 'The trail', more: 'The Allerta i Sensi project', soon: 'Audio stories and 360° photos for each place are in preparation.' },
  de: { kick: 'Allerta i Sensi · Becken von Pani', h: 'Sie sind auf den Wegen', p: 'Aktivieren Sie den Standort Ihres Telefons: Wir zeigen Ihnen den nächsten Ort und seine Geschichte. Ihr Standort bleibt auf Ihrem Telefon und wird nicht übertragen.', btn: 'Zeigen, was hier ist', wait: 'Standort wird gesucht…', here: 'Sie sind hier', near: 'Nächster Ort', far: 'Sie sind nicht im Becken von Pani: hier die Orte des Projekts.', denied: 'Standort nicht verfügbar: wählen Sie einen Ort aus der Liste.', all: 'Alle Orte', away: '', nopos: 'Position noch zu erfassen', ind: 'ungefähre Position', trail: 'Der Weg', more: 'Das Projekt Allerta i Sensi', soon: 'Audio und 360°-Fotos für jeden Ort sind in Vorbereitung.' }
};
const G = k => (GX[L] || GX.it)[k];
const distM = (a, b) => { const R = 6371e3, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r, x = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
const fmtD = m => m < 1000 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(1).replace('.', L === 'en' ? '.' : ',') + ' km';
const goCard = (p, d, lab) => `<article class="gocard box">${lab ? `<span class="tag ${lab === G('here') ? 'g' : ''}">${esc(lab)}${d != null ? ' · ' + fmtD(d) : ''}</span>` : ''}<img src="img/${p.img}" alt=""><h3>${esc(p.n)}${p.q ? ` <small>${p.q} m</small>` : ''}</h3><p>${esc(T(p.t))}</p><div class="row">${p.tr ? `<a class="btn sm" href="#sentiero-${p.tr}">${esc(G('trail'))} →</a>` : ''}<a class="btn sm" href="#pani">${esc(G('more'))} →</a></div>${p.ind ? `<p class="small muted">${esc(G('ind'))}</p>` : ''}</article>`;
const goList = (pos) => { const L2 = GOP.map(p => ({ p, d: pos ? distM(pos, p.ll) : null })); if (pos) L2.sort((a, b) => a.d - b.d); return `<ul class="golist">${L2.map(x => `<li><button data-gop="${x.p.id}"><b>${esc(x.p.n)}</b><span>${x.d != null ? fmtD(x.d) : (x.p.q ? x.p.q + ' m' : '')}</span></button></li>`).join('')}${GON.map(g => `<li><span class="gon"><b>${esc(g[0])}</b><small>${esc(T(g[1]))} · ${esc(G('nopos'))}</small></span></li>`).join('')}</ul>`; };
V.go = () => `<section class="band goband" style="padding-top:110px"><div class="wrap narrow" style="text-align:center"><span class="kick">${esc(G('kick'))}</span><h1 class="ttl">${esc(G('h'))}</h1><p class="lead" style="margin:16px auto 22px">${esc(G('p'))}</p><button class="btn f" id="gobtn">📍 ${esc(G('btn'))}</button><p class="small muted" id="gomsg" aria-live="polite" style="margin-top:12px"></p></div>
  <div class="wrap narrow"><div id="gores"></div><h2 class="goh">${esc(G('all'))}</h2><div id="golist">${goList(null)}</div><p class="note" style="margin-top:24px">${esc(G('soon'))}</p></div></section>` + footer();
function initGo() {
  const show = pos => {
    const s = GOP.map(p => ({ p, d: distM(pos, p.ll) })).sort((a, b) => a.d - b.d), n = s[0];
    $('#gores').innerHTML = n.d < 400 ? goCard(n.p, n.d, G('here')) : n.d < 4000 ? goCard(n.p, n.d, G('near')) : `<p class="note">${esc(G('far'))}</p>`;
    $('#golist').innerHTML = goList(pos); $('#gomsg').textContent = '';
    $('#gores').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  $('#gobtn').onclick = () => {
    if (!navigator.geolocation) { $('#gomsg').textContent = G('denied'); return; }
    $('#gomsg').textContent = G('wait');
    navigator.geolocation.getCurrentPosition(p => show([p.coords.latitude, p.coords.longitude]), () => { $('#gomsg').textContent = G('denied'); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  };
  $('#golist').onclick = e => { const b = e.target.closest('[data-gop]'); if (!b) return; const p = GOP.find(x => x.id === b.dataset.gop); $('#gores').innerHTML = goCard(p, null, ''); $('#gores').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
}

/* ---------- privacy e accessibilità (bozze da validare con il Comune) ---------- */
const legalPage = (kick, title, body) => `<section class="band" style="padding-top:120px"><div class="wrap narrow legal"><span class="kick">${esc(kick)}</span><h1 class="ttl" style="margin-bottom:22px">${esc(title)}</h1>${L !== 'it' ? '<p class="note">Text available in Italian only.</p>' : ''}<p class="note">Bozza preparata per la demo: il testo definitivo va validato dal Comune di Socchieve e dal suo Responsabile della protezione dei dati.</p>${body}</div></section>` + footer();
V.privacy = () => legalPage('Informativa', N('privacy'), `
<h3>Titolare del trattamento</h3><p>Comune di Socchieve, Provincia di Udine (Friuli Venezia Giulia). Contatti: <a href="tel:+39043380080">+39 0433 80080</a> · <a href="http://www.comune.socchieve.ud.it/">comune.socchieve.ud.it</a>. I dati di contatto del Responsabile della protezione dei dati (RPD/DPO) sono indicati sul sito istituzionale del Comune.</p>
<h3>Cosa raccoglie questo sito</h3><p>Il sito non usa cookie di profilazione né strumenti di tracciamento pubblicitario e non chiede la registrazione.</p><ul>
<li><b>Preferenze nel browser:</b> la lingua scelta e i percorsi salvati per l'uso offline restano nella memoria del vostro browser (localStorage e cache) e non vengono inviati a nessuno. Si cancellano dalle impostazioni del browser.</li>
<li><b>Modulo "Scrivi al Comune":</b> nome, email e messaggio servono solo a rispondere alla richiesta. Base giuridica: esecuzione di un compito di interesse pubblico (art. 6.1.e GDPR). Conservazione: per il tempo necessario a gestire la richiesta.</li>
<li><b>Registri tecnici del server:</b> il fornitore dell'hosting registra indirizzo IP e pagine richieste per sicurezza e funzionamento.</li></ul>
<h3>Servizi di terze parti</h3><ul>
<li><b>Meteo:</b> il browser chiede le previsioni a Open-Meteo (open-meteo.com), che riceve l'indirizzo IP del visitatore ma nessun dato personale aggiuntivo.</li>
<li><b>Caratteri tipografici:</b> caricati da Google Fonts.</li>
<li><b>Mappe e video:</b> Google Maps ("Portami alla partenza") e YouTube si aprono solo se cliccate i relativi pulsanti, con le informative di quei servizi.</li></ul>
<h3>I vostri diritti</h3><p>Potete chiedere accesso, rettifica, cancellazione o limitazione dei dati e opporvi al trattamento (artt. 15–22 GDPR) scrivendo al Comune. Potete inoltre presentare reclamo al Garante per la protezione dei dati personali (garanteprivacy.it).</p>
<p class="small muted">Ultimo aggiornamento: dicembre 2026.</p>`);
V.accessibilita = () => legalPage('Dichiarazione', N('a11y'), `
<p>Il Comune di Socchieve si impegna a rendere accessibile questo sito in conformità alla Legge 4/2004 e alle Linee guida AgID sull'accessibilità degli strumenti informatici (requisiti WCAG 2.1 livello AA).</p>
<h3>Stato di conformità</h3><p><b>Parzialmente conforme</b>, per i contenuti non accessibili elencati sotto.</p>
<h3>Cosa è già curato</h3><ul><li>Navigazione completa da tastiera, con focus visibile; il tasto Esc chiude finestre e foto ingrandite.</li><li>Testo alternativo sulle immagini dei percorsi; struttura a titoli; contrasto dei colori verificato; tema chiaro e scuro automatico.</li><li>Pagine che si adattano a telefono, tablet e computer e allo zoom del browser.</li></ul>
<h3>Contenuti non accessibili</h3><ul><li>Le mappe illustrate dei percorsi sono immagini: il loro contenuto è descritto nel testo di ogni tappa, ma non tutti i dettagli della mappa hanno un'alternativa testuale.</li><li>Le schede PDF dei percorsi e la relazione del progetto Pani sono documenti grafici non accessibili; le informazioni principali sono riportate nelle pagine del sito.</li><li>Alcuni testi lunghi non sono ancora disponibili in tutte le lingue del sito.</li></ul>
<h3>Segnalazioni e feedback</h3><p>Per segnalare un problema di accessibilità o chiedere un contenuto in formato accessibile: <a href="#info">modulo "Scrivi al Comune"</a> o telefono <a href="tel:+39043380080">+39 0433 80080</a>. In caso di risposta insoddisfacente o mancata risposta entro 30 giorni ci si può rivolgere al Difensore civico per il digitale presso AgID.</p>
<h3>Redazione della dichiarazione</h3><p>Bozza redatta a dicembre 2026 con autovalutazione. La dichiarazione ufficiale va compilata e pubblicata dal Comune tramite il modulo AgID (form.agid.gov.it) entro il 23 settembre di ogni anno.</p>`);

V.admin = () => `<div class="adm"><aside><p class="ah small" style="opacity:.7;padding:0 12px">Backoffice · demo</p>${[['dash', 'Pannello'], ['stato', 'Stato sentieri'], ['nums', 'Numeri utili'], ['media', 'Foto e video'], ['events', 'Eventi'], ['totem', 'Totem'], ['lang', 'Lingue'], ['arch', 'Architettura']].map(t => `<button data-at="${t[0]}" aria-current="${A.tab === t[0]}">${t[1]}</button>`).join('')}<p class="ah small" style="opacity:.7;padding:12px;margin-top:20px">Utente: Ufficio turistico Socchieve<br>Ruolo: editor</p></aside><main id="amain"></main></div>`;
function drawAdmin() {
  $$('[data-at]').forEach(b => b.setAttribute('aria-current', b.dataset.at === A.tab));
  const m = $('#amain'); m.onclick = null; m.innerHTML = AD[A.tab]();
  if (AD[A.tab + 'After']) AD[A.tab + 'After']();
}
const AD = {};
/* backoffice: stato dei sentieri */
AD.stato = () => `<h2 style="margin-bottom:6px">Stato dei sentieri</h2><p class="small muted" style="margin-bottom:16px">Il semaforo compare nella scheda del percorso e nell'elenco. Salvando, la data dell'ultimo controllo diventa oggi.</p><div class="panel scroll"><table><thead><tr><th>Sentiero</th><th>Stato</th><th>Nota per i visitatori</th><th>Ultimo controllo</th><th></th></tr></thead><tbody>${VS.trails.map(t => { const s = tstatus[t.id] || {}; return `<tr><td><b>${esc(t.n)}</b><br><span class="small muted">${esc(t.com)}</span></td><td><select id="ss-${t.id}"><option value="">— non segnalato</option>${Object.keys(ST).map(k => `<option value="${k}" ${s.s === k ? 'selected' : ''}>${NX.it[ST[k][1]]}</option>`).join('')}</select></td><td><input id="sn-${t.id}" value="${esc(s.note || '')}" placeholder="es. frana dopo il ponte, deviazione segnata"></td><td class="nw">${s.d ? esc(s.d) : '—'}</td><td><button class="btn sm p" data-sst="${t.id}">Salva</button></td></tr>`; }).join('')}</tbody></table></div>`;
AD.statoAfter = () => { $('#amain').onclick = e => { const b = e.target.closest('[data-sst]'); if (!b) return; const id = b.dataset.sst, s = $('#ss-' + id).value; if (s) tstatus[id] = { s, note: $('#sn-' + id).value.trim(), d: new Date().toISOString().slice(0, 10) }; else delete tstatus[id]; LS.set('vs-tstatus', tstatus); toast('Stato salvato'); drawAdmin(); }; };

AD.dash = () => {
  const imgs = media.filter(x => x.type === 'img').length, vids = media.filter(x => x.type === 'video').length;
  return `<h2 style="margin-bottom:16px">Pannello</h2><div class="kpis"><div><b>${imgs}</b>foto</div><div><b>${vids}</b>video</div><div><b>${numbers.length}</b>numeri utili</div><div><b>${VS.trails.length}</b>sentieri · ${VS.trails.filter(t => t.upd).length} da completare</div><div><b>${totems.filter(t => t.st === 'online').length}/${totems.length}</b>totem online</div><div><b>${events.filter(e => new Date(e.d) >= TODAY).length}</b>eventi in arrivo</div></div>
  <div class="panel" style="margin-top:18px"><h3>Da fare</h3><ul><li>${VS.trails.filter(t => t.upd).length} sentieri "in aggiornamento": caricare traccia GPX, testo e foto.</li><li>${VS.trails.filter(t => t.est && !t.upd).length} sentieri con dati tecnici stimati: validare con GPX.</li><li>Traduzione in friulano dei testi lunghi (vedi Lingue).</li><li>Nove proposte con esempio da valutare: <a href="#proposte">pagina Proposte</a>.</li><li>Totem T04 Forca di Pani offline da ${'3'} giorni.</li></ul></div>
  <p class="note">Le modifiche di questa demo restano solo in questo browser. <button class="btn sm" id="areset">Ripristina dati demo</button></p>`;
};
AD.dashAfter = () => { $('#areset').onclick = () => { try { ['vs-numbers', 'vs-media', 'vs-events', 'vs-totems', 'vs-ticker'].forEach(k => localStorage.removeItem(k)); } catch (e) {} numbers = VS.numbers; media = seedMedia(); events = VS.events; totems = VS.totems; toast('Dati demo ripristinati'); drawAdmin(); }; };

AD.nums = () => {
  const e = A.edit !== null ? (numbers.find(n => n.id === A.edit) || { id: 0, cat: 'comune', n: '', ph: '', note: {}, on: true }) : null;
  return `<div class="row" style="justify-content:space-between;margin-bottom:16px"><h2>Numeri utili</h2><button class="btn p" id="nadd">+ Nuovo numero</button></div>
  ${e ? `<form class="panel" id="nform"><h3 style="margin-bottom:12px">${e.id ? 'Modifica' : 'Nuovo numero'}</h3><div class="f2"><div><label for="nn">Nome</label><input id="nn" required value="${esc(e.n)}"></div><div><label for="np">Telefono</label><input id="np" required value="${esc(e.ph)}" inputmode="tel"></div><div><label for="nc">Categoria</label><select id="nc">${Object.keys(VS.numCats).map(c => `<option value="${c}" ${e.cat === c ? 'selected' : ''}>${VS.numCats[c].it}</option>`).join('')}</select></div><div><label for="non">Visibile</label><select id="non"><option value="1" ${e.on ? 'selected' : ''}>Sì, pubblicato</option><option value="0" ${e.on ? '' : 'selected'}>No, bozza</option></select></div>${['it', 'en', 'de', 'fur'].map(l => `<div><label for="nt-${l}">Nota ${l.toUpperCase()}</label><input id="nt-${l}" value="${esc(e.note[l] || '')}"></div>`).join('')}</div><div class="row" style="margin-top:14px"><button class="btn p">Salva</button><button type="button" class="btn" id="ncancel">Annulla</button></div></form>` : ''}
  <div class="panel scroll"><table><thead><tr><th>Ordine</th><th>Nome</th><th>Telefono</th><th>Categoria</th><th>Stato</th><th></th></tr></thead><tbody>${numbers.map((n, i) => `<tr><td class="nw"><button class="btn sm" data-up="${i}" ${i ? '' : 'disabled'} aria-label="Su">↑</button> <button class="btn sm" data-dn="${i}" ${i < numbers.length - 1 ? '' : 'disabled'} aria-label="Giù">↓</button></td><td><b>${esc(n.n)}</b><br><span class="small muted">${esc(n.note.it || '')}</span></td><td class="nw">${esc(n.ph)}</td><td>${esc(VS.numCats[n.cat].it)}</td><td>${n.on ? '<span class="tag g">pubblicato</span>' : '<span class="tag">bozza</span>'}</td><td class="nw"><button class="btn sm" data-ed="${n.id}">Modifica</button> <button class="btn sm" data-del="${n.id}" style="color:var(--red)">${A.confirm === n.id ? 'Conferma eliminazione' : 'Elimina'}</button></td></tr>`).join('')}</tbody></table></div><p class="small muted">Ordine e visibilità si riflettono subito su sito, home e totem.</p>`;
};
AD.numsAfter = () => {
  $('#nadd').onclick = () => { A.edit = 0; drawAdmin(); };
  const f = $('#nform');
  if (f) { $('#ncancel').onclick = () => { A.edit = null; drawAdmin(); }; f.onsubmit = ev => { ev.preventDefault(); const note = {}; ['it', 'en', 'de', 'fur'].forEach(l => { const v = $('#nt-' + l).value.trim(); if (v) note[l] = v; }); const rec = { id: A.edit || Date.now(), n: $('#nn').value.trim(), ph: $('#np').value.trim(), cat: $('#nc').value, on: $('#non').value === '1', note }; const i = numbers.findIndex(n => n.id === rec.id); if (i >= 0) numbers[i] = rec; else numbers.push(rec); saveAll(); A.edit = null; toast('Numero salvato'); drawAdmin(); }; }
  $('#amain').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ed) { A.edit = +b.dataset.ed; drawAdmin(); }
    if (b.dataset.del) { const id = +b.dataset.del; if (A.confirm === id) { numbers = numbers.filter(n => n.id !== id); A.confirm = null; saveAll(); toast('Numero eliminato'); } else A.confirm = id; drawAdmin(); }
    const sw = (i, j) => { [numbers[i], numbers[j]] = [numbers[j], numbers[i]]; saveAll(); drawAdmin(); };
    if (b.dataset.up) sw(+b.dataset.up, +b.dataset.up - 1);
    if (b.dataset.dn) sw(+b.dataset.dn, +b.dataset.dn + 1);
  };
};

function aFiltered() { const q = A.q.toLowerCase(); return media.filter(m => (A.album === 'all' || m.album === A.album) && (A.type === 'all' || m.type === A.type) && (!q || (T(m.title) + ' ' + m.tags.join(' ') + ' ' + m.credit).toLowerCase().includes(q))); }
AD.media = () => {
  const albums = [...new Set(media.map(m => m.album))].sort();
  const list = aFiltered(), pages = Math.max(1, Math.ceil(list.length / A.per)); if (A.page >= pages) A.page = pages - 1;
  const pg = list.slice(A.page * A.per, (A.page + 1) * A.per);
  const c = A.cur ? media.find(m => m.id === A.cur) : null;
  return `<div class="row" style="justify-content:space-between;margin-bottom:16px"><h2>Foto e video</h2><span class="muted">${media.length} elementi · ${albums.length} album</span></div>
  <label class="drop" id="drop" for="file"><b>Trascina qui foto e video</b> o clicca per sceglierli<br><span class="small muted">Caricamento multiplo · miniatura generata automaticamente · in produzione: WebP, più formati, upload a blocchi per i video</span><input type="file" id="file" multiple accept="image/*,video/*" hidden></label><div id="prog" style="margin-top:10px"></div>
  <div class="panel" style="margin-top:16px"><div class="row"><input id="aq" type="search" placeholder="Cerca titolo, tag, autore…" value="${esc(A.q)}" style="max-width:260px"><select id="aalb" style="width:auto"><option value="all">Tutti gli album</option>${albums.map(a => `<option ${A.album === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select><select id="atype" style="width:auto"><option value="all">Foto e video</option><option value="img" ${A.type === 'img' ? 'selected' : ''}>Solo foto</option><option value="video" ${A.type === 'video' ? 'selected' : ''}>Solo video</option></select><select id="aper" style="width:auto">${[24, 48, 96].map(n => `<option ${A.per === n ? 'selected' : ''}>${n}</option>`).join('')}</select><span style="margin-left:auto" class="small muted">${list.length} risultati</span></div>
  <div class="row" style="margin-top:10px"><button class="btn sm" id="aselall">Seleziona pagina</button><span class="small"><b>${A.sel.size}</b> selezionati</span><input id="amove" list="albl" placeholder="Sposta in album…" style="max-width:200px;min-height:36px"><datalist id="albl">${albums.map(a => `<option>${esc(a)}</option>`).join('')}</datalist><button class="btn sm" id="amovego" ${A.sel.size ? '' : 'disabled'}>Sposta</button><button class="btn sm" id="ahide" ${A.sel.size ? '' : 'disabled'}>Nascondi/pubblica</button><button class="btn sm" id="adel" style="color:var(--red)" ${A.sel.size ? '' : 'disabled'}>${A.confirm === 'bulk' ? 'Conferma eliminazione di ' + A.sel.size : 'Elimina'}</button><span style="margin-left:auto"></span><input id="ayt" placeholder="Link YouTube…" style="max-width:220px;min-height:36px"><button class="btn sm" id="aytgo">+ Video</button><button class="btn sm" id="astress" title="Prova di carico">+500 di prova</button></div></div>
  <div class="medsplit ${c ? 'has' : ''}"><div><div class="agrid">${pg.map(m => `<div class="aitem ${A.sel.has(m.id) ? 'sel' : ''}" data-mi="${m.id}" style="${m.on ? '' : 'opacity:.45'}"><input type="checkbox" data-ck="${m.id}" ${A.sel.has(m.id) ? 'checked' : ''} aria-label="Seleziona"><img loading="lazy" src="${m.thumb || m.src}" alt="">${m.type === 'video' ? '<span class="tag r" style="position:absolute;top:6px;right:6px">VIDEO</span>' : ''}<div class="cap">${esc(T(m.title))}</div><div class="cap small muted" style="padding-top:0">${esc(m.album)}</div></div>`).join('')}</div>
  <div class="row" style="justify-content:center;margin-top:14px"><button class="btn sm" id="apv" ${A.page ? '' : 'disabled'}>←</button><span class="small">Pagina ${A.page + 1} di ${pages}</span><button class="btn sm" id="anx" ${A.page < pages - 1 ? '' : 'disabled'}>→</button></div></div>
  ${c ? `<form class="panel" id="mform" style="position:sticky;top:80px"><img src="${c.thumb || c.src}" alt="" style="width:100%;border-radius:6px;margin-bottom:10px">${['it', 'en', 'de', 'fur'].map(l => `<label for="mt-${l}">Titolo ${l.toUpperCase()}</label><input id="mt-${l}" value="${esc(c.title[l] || '')}" style="margin-bottom:8px">`).join('')}<label for="malb">Album</label><input id="malb" list="albl" value="${esc(c.album)}" style="margin-bottom:8px"><label for="mvil">Frazione</label><select id="mvil" style="margin-bottom:8px"><option value="">—</option>${VS.villages.map(v => `<option value="${v.id}" ${c.village === v.id ? 'selected' : ''}>${v.n}</option>`).join('')}</select><label for="mtag">Tag (separati da virgola)</label><input id="mtag" value="${esc(c.tags.join(', '))}" style="margin-bottom:8px"><label for="mcr">Autore / crediti</label><input id="mcr" value="${esc(c.credit)}" style="margin-bottom:8px"><label><input type="checkbox" id="mon" ${c.on ? 'checked' : ''} style="width:auto;min-height:0"> Pubblicato</label><div class="row" style="margin-top:10px"><button class="btn p sm">Salva</button><button type="button" class="btn sm" id="mclose">Chiudi</button></div></form>` : ''}</div>`;
};
AD.mediaAfter = () => {
  const re = () => drawAdmin();
  $('#aq').oninput = e => { A.q = e.target.value; A.page = 0; clearTimeout(AD._t); AD._t = setTimeout(() => { re(); const i = $('#aq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); };
  $('#aalb').onchange = e => { A.album = e.target.value; A.page = 0; re(); };
  $('#atype').onchange = e => { A.type = e.target.value; A.page = 0; re(); };
  $('#aper').onchange = e => { A.per = +e.target.value; A.page = 0; re(); };
  $('#apv').onclick = () => { A.page--; re(); }; $('#anx').onclick = () => { A.page++; re(); };
  $('#aselall').onclick = () => { aFiltered().slice(A.page * A.per, (A.page + 1) * A.per).forEach(m => A.sel.add(m.id)); re(); };
  $('#amovego').onclick = () => { const a = $('#amove').value.trim(); if (!a) return toast('Scrivi il nome dell\'album'); media.forEach(m => { if (A.sel.has(m.id)) m.album = a; }); toast(A.sel.size + ' elementi spostati in ' + a); A.sel.clear(); saveAll(); re(); };
  $('#ahide').onclick = () => { media.forEach(m => { if (A.sel.has(m.id)) m.on = !m.on; }); saveAll(); re(); };
  $('#adel').onclick = () => { if (A.confirm !== 'bulk') { A.confirm = 'bulk'; return re(); } const ids = [...A.sel]; media = media.filter(m => !A.sel.has(m.id)); ids.forEach(id => IDB.del(id).catch(() => {})); toast(ids.length + ' elementi eliminati'); A.sel.clear(); A.confirm = null; A.cur = null; saveAll(); re(); };
  $('#aytgo').onclick = () => { const u = $('#ayt').value; const mm = u.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/); if (!mm) return toast('Link YouTube non valido'); media.unshift({ id: 'y' + Date.now(), type: 'video', yt: mm[1], src: 'img/fiore.jpg', title: { it: 'Nuovo video' }, album: 'Video', village: '', tags: ['video'], credit: '', on: true, date: new Date().toISOString().slice(0, 10) }); saveAll(); toast('Video aggiunto'); re(); };
  $('#astress').onclick = () => { const base = media.filter(m => m.type === 'img' && !m.idb); const albums = ['Panorami', 'Sentieri', 'Borghi', 'Eventi 2025', 'Eventi 2026', 'Inverno', 'Archivio storico', 'Arte sacra']; for (let i = 0; i < 500; i++) { const b = base[i % base.length]; media.push({ ...b, id: 's' + Date.now() + i, title: { it: T(b.title) + ' #' + (i + 1) }, album: albums[i % albums.length], tags: ['prova'], date: '2026-0' + (1 + i % 9) + '-10' }); } saveAll(); toast('Aggiunti 500 elementi di prova'); re(); };
  const grid = $('.agrid');
  grid.onclick = e => { const ck = e.target.closest('[data-ck]'); if (ck) { const id = ck.dataset.ck; A.sel.has(id) ? A.sel.delete(id) : A.sel.add(id); A.confirm = null; return re(); } const it = e.target.closest('[data-mi]'); if (it) { A.cur = it.dataset.mi; re(); } };
  const f = $('#mform');
  if (f) { $('#mclose').onclick = () => { A.cur = null; re(); }; f.onsubmit = ev => { ev.preventDefault(); const c = media.find(m => m.id === A.cur); ['it', 'en', 'de', 'fur'].forEach(l => { const v = $('#mt-' + l).value.trim(); if (v) c.title[l] = v; else delete c.title[l]; }); c.album = $('#malb').value.trim() || 'Senza album'; c.village = $('#mvil').value; c.tags = $('#mtag').value.split(',').map(s => s.trim()).filter(Boolean); c.credit = $('#mcr').value.trim(); c.on = $('#mon').checked; saveAll(); toast('Scheda salvata'); re(); }; }
  const drop = $('#drop');
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => upload([...e.dataTransfer.files]));
  $('#file').onchange = e => upload([...e.target.files]);
};
function thumbOf(file) {
  return new Promise(res => {
    if (!file.type.startsWith('image/')) return res(null);
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const s = Math.min(1, 360 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .72)); };
    im.onerror = () => res(null); im.src = url;
  });
}
async function upload(files) {
  files = files.filter(f => /^(image|video)\//.test(f.type)); if (!files.length) return toast('Nessun file immagine o video');
  const p = $('#prog'); let done = 0;
  const show = () => { p.innerHTML = `<div class="small">${done} di ${files.length} caricati</div><div class="bar2"><i style="width:${Math.round(done / files.length * 100)}%"></i></div>`; };
  show();
  for (const f of files) {
    const id = 'u' + Date.now() + Math.random().toString(36).slice(2, 6);
    const th = await thumbOf(f);
    let stored = false; try { await IDB.put(id, f); stored = true; } catch (e) {}
    media.unshift({ id, type: f.type.startsWith('video') ? 'video' : 'img', idb: stored, src: th || 'img/fiore.jpg', thumb: th, title: { it: f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') }, album: A.album !== 'all' ? A.album : 'Caricamenti', village: '', tags: [], credit: '', on: true, date: new Date().toISOString().slice(0, 10) });
    done++; show();
  }
  saveAll(); toast(files.length + ' file caricati'); drawAdmin();
}

AD.events = () => `<h2 style="margin-bottom:16px">Eventi</h2><form class="panel" id="eform"><div class="f2"><div><label for="en">Titolo</label><input id="en" required></div><div><label for="ed">Data</label><input id="ed" type="date" required></div><div><label for="ep">Luogo</label><input id="ep" required></div><div><label for="et">Descrizione IT</label><input id="et"></div></div><button class="btn p" style="margin-top:12px">Aggiungi evento</button></form><div class="panel scroll"><table><thead><tr><th>Data</th><th>Titolo</th><th>Luogo</th><th></th></tr></thead><tbody>${[...events].sort((a, b) => b.d.localeCompare(a.d)).map(e => `<tr><td class="nw">${e.d}</td><td>${esc(e.n)} ${e.sample ? '<span class="tag">esempio</span>' : ''}</td><td>${esc(e.p)}</td><td><button class="btn sm" data-edel="${esc(e.d + e.n)}" style="color:var(--red)">Elimina</button></td></tr>`).join('')}</tbody></table></div>`;
AD.eventsAfter = () => { $('#eform').onsubmit = ev => { ev.preventDefault(); events.push({ d: $('#ed').value, n: $('#en').value.trim(), p: $('#ep').value.trim(), t: { it: $('#et').value.trim() } }); saveAll(); toast('Evento aggiunto'); drawAdmin(); }; $('#amain').onclick = e => { const b = e.target.closest('[data-edel]'); if (b) { events = events.filter(x => x.d + x.n !== b.dataset.edel); saveAll(); drawAdmin(); } }; };

AD.totem = () => `<h2 style="margin-bottom:16px">Totem</h2><div class="panel"><label for="tick">Messaggio a scorrimento su tutti i totem</label><div class="row" style="flex-wrap:nowrap"><input id="tick" value="${esc(ticker)}"><button class="btn p sm" id="tickgo">Pubblica</button></div></div><div class="cards" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">${totems.map(t => `<div class="panel" style="margin:0"><div class="row" style="justify-content:space-between"><h3>${t.id} · ${esc(t.n)}</h3><span class="tag ${t.st === 'online' ? 'g' : 'r'}">${t.st}</span></div><p class="small muted">${esc(t.com)} · ultimo contatto ${t.st === 'online' ? '2 min fa' : '3 giorni fa'}</p><p class="small">${t.trails.map(id => esc(trail(id).n)).join(' · ')}</p><div class="row" style="align-items:flex-start;flex-wrap:nowrap"><div class="qr" data-qr="${PROD}/totem/${t.id}"></div><div class="row" style="flex-direction:column;align-items:stretch"><a class="btn sm" href="#totem-${t.id}">Anteprima</a><button class="btn sm" data-tst="${t.id}">Simula ${t.st === 'online' ? 'offline' : 'online'}</button></div></div></div>`).join('')}</div><p class="small muted" style="margin-top:12px">In produzione ogni totem è una PWA a schermo intero con cache offline: scarica i contenuti dall'API, segnala lo stato al server e torna alla schermata d'attesa dopo 45 secondi.</p>`;
AD.totemAfter = () => { $$('[data-qr]').forEach(el => qr(el, el.dataset.qr)); $('#tickgo').onclick = () => { ticker = $('#tick').value; saveAll(); toast('Messaggio pubblicato sui totem'); }; $('#amain').onclick = e => { const b = e.target.closest('[data-tst]'); if (b) { const t = totems.find(x => x.id === b.dataset.tst); t.st = t.st === 'online' ? 'offline' : 'online'; saveAll(); drawAdmin(); } }; };

AD.lang = () => {
  const sets = [['Frazioni', VS.villages.map(v => v.t)], ['Sentieri', VS.trails.filter(t => !t.upd).map(t => t.t)], ['Luoghi', VS.poi.map(p => p.t)], ['Eventi', events.map(e => e.t)], ['Numeri utili', numbers.map(n => n.note)], ['Foto e video', media.map(m => m.title)]];
  return `<h2 style="margin-bottom:6px">Lingue</h2><p class="muted">Italiano, English, Deutsch per il pubblico austriaco e tedesco della Carnia, Furlan come lingua minoritaria tutelata (L. 482/1999, L.R. 29/2007). Interfaccia completa in tutte e quattro; il friulano usa l'italiano dove manca la traduzione.</p><div class="panel scroll"><table><thead><tr><th>Contenuto</th>${VS.langs.map(l => `<th>${l.s}</th>`).join('')}</tr></thead><tbody>${sets.map(s => `<tr><td>${s[0]} <span class="muted small">(${s[1].length})</span></td>${VS.langs.map(l => { const n = s[1].filter(o => o && o[l.k]).length, p = s[1].length ? Math.round(n / s[1].length * 100) : 0; return `<td style="min-width:110px"><div class="small">${p}%</div><div class="bar2"><i style="width:${p}%;background:${p === 100 ? 'var(--green2)' : p > 40 ? 'var(--yel)' : 'var(--red)'}"></i></div></td>`; }).join('')}</tr>`).join('')}</tbody></table></div><p class="small muted">URL per lingua (/it/, /en/, /de/, /fur/) con hreflang e sitemap separate in produzione.</p>`;
};
AD.arch = () => `<h2 style="margin-bottom:16px">Architettura proposta</h2><div class="cards" style="grid-template-columns:repeat(auto-fill,minmax(280px,1fr))">${[
  ['Backend', 'Slim 4 + Twig, PHP 8.3, MySQL/MariaDB. Stesso impianto di laucoexperience.it: modelli Sentiero, Luogo, Frazione, Evento, Numero utile, Media, Totem, Struttura.'],
  ['API', 'REST JSON per sito, totem e futura app: /api/trails, /api/numbers, /api/media?album=&page=, /api/totems/{id}/feed. Cache HTTP e ETag.'],
  ['Media', 'Upload multiplo e a blocchi, miniature e WebP generate in coda, album, tag, frazione, crediti, titoli in 4 lingue, ricerca e paginazione: pensato per decine di migliaia di file.'],
  ['Sentieri', 'GPX caricato dal backoffice: distanza, dislivello, durata e profilo calcolati in automatico; mappa Leaflet + OpenTopoMap come Lauco Experience; PDF stampabile generato.'],
  ['Multicomune', 'Ruoli per ente (Socchieve, Ampezzo, Preone) e per ufficio: ognuno modifica i propri contenuti, il capofila approva. Log delle modifiche.'],
  ['Totem', 'PWA kiosk a schermo intero, cache offline, heartbeat di stato, contenuti e messaggi gestiti da qui; QR univoco per totem per misurare le scansioni.'],
  ['Istituzionale', 'Accessibilità WCAG 2.1 AA e linee guida AgID, privacy e cookie senza tracciamento di default, dichiarazione di accessibilità, meteo e allerte Protezione civile FVG dal server.']
].map(c => `<div class="panel" style="margin:0"><h3>${c[0]}</h3><p class="small">${c[1]}</p></div>`).join('')}</div>`;

/* ---------- router e navigazione ---------- */
const NAV = [['home', 'home'], ['territorio', 'terr'], ['sentieri', 'trails'], ['storia', 'culture'], ['progetto', 'project'], ['pani', 'pani'], ['eventi', 'events'], ['ospitalita', 'stay'], ['servizi', 'services'], ['media', 'media'], ['info', 'info'], ['admin', 'admin']];
function drawNav(cur) {
  const more = [['progetto', 'project'], ['servizi', 'services'], ['media', 'media'], ['info', 'info']];
  $('#inav').innerHTML = [['territorio', 'terr'], ['sentieri', 'trails'], ['storia', 'culture'], ['pani', 'pani'], ['ospitalita', 'stay'], ['eventi', 'events']].map(n => `<a href="#${n[0]}" ${cur === n[0] ? 'aria-current="page"' : ''}>${esc(U(n[1]))}</a>`).join('')
    + `<div class="imore"><button type="button" aria-expanded="false" aria-haspopup="true"${more.some(n => n[0] === cur) ? ' aria-current="page"' : ''}>${esc({ it: 'Altro', en: 'More', de: 'Mehr', fur: 'Altri' }[L] || 'Altro')} <span aria-hidden="true">▾</span></button><div class="idrop">${more.map(n => `<a href="#${n[0]}" ${cur === n[0] ? 'aria-current="page"' : ''}>${esc(U(n[1]))}</a>`).join('')}</div></div>`;
  $('#nav').innerHTML = NAV.map((n, i) => `<a href="#${n[0]}"><small>${String(i + 1).padStart(2, '0')}</small>${esc(U(n[1]))}</a>`).join('') + `<div class="mlangs">${VS.langs.map(l => `<button data-lang="${l.k}" aria-pressed="${L === l.k}">${esc(l.n)}</button>`).join('')}</div><div class="mfoot">${esc(U('menuFoot'))}</div>`;
  $('#langs').innerHTML = VS.langs.map(l => `<button data-lang="${l.k}" aria-pressed="${L === l.k}" title="${l.n}">${l.s}</button>`).join('');
  document.documentElement.lang = L;
}
const hdrState = () => $('#hdr').classList.toggle('solid', ['admin', 'go', 'privacy', 'accessibilita'].includes(curView) || window.scrollY > 60);
window.addEventListener('scroll', hdrState, { passive: true });
let sTimer = null, sI = 0;
function slider() {
  clearInterval(sTimer); sI = 0;
  const el = $('#slider'); if (!el) return;
  const sl = [...el.querySelectorAll('.slide')];
  const go = i => { sI = (i + sl.length) % sl.length; sl.forEach((x, j) => x.classList.toggle('on', j === sI)); $('#scap').textContent = SLIDES[sI][1]; $('#scnt').textContent = String(sI + 1).padStart(2, '0') + ' / ' + String(sl.length).padStart(2, '0'); };
  const auto = () => { clearInterval(sTimer); if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) sTimer = setInterval(() => { if (!$('#slider')) return clearInterval(sTimer); go(sI + 1); }, 6500); };
  $('#sprev').onclick = () => { go(sI - 1); auto(); };
  $('#snext').onclick = () => { go(sI + 1); auto(); };
  auto();
}
const openMenu = o => { $('#menu').hidden = !o; $('#burger').setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; };
$('#burger').onclick = () => openMenu(true);
$('#mx').onclick = () => openMenu(false);
$('#nav').addEventListener('click', e => { if (e.target.closest('a')) openMenu(false); });
$('#inav').addEventListener('click', e => { const b = e.target.closest('.imore>button'); if (b) { const o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); b.parentNode.classList.toggle('open', o); return; } if (e.target.closest('.idrop a')) $('#inav').classList.add('shut'); });
$('#inav').addEventListener('mouseleave', () => $('#inav').classList.remove('shut'));
document.addEventListener('click', e => { if (!e.target.closest('.imore')) $$('.imore.open').forEach(x => { x.classList.remove('open'); x.firstChild.setAttribute('aria-expanded', 'false'); }); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $$('.imore.open').forEach(x => { x.classList.remove('open'); x.firstChild.setAttribute('aria-expanded', 'false'); x.firstChild.focus(); }); });
function setLang(k, silent) { L = k; LS.set('vs-lang', k); if (!silent) route(); else drawNav(curView); }
let curView = 'home';
function route() {
  let h = (location.hash || '#home').slice(1), scrollTo = null, trailId = null;
  if (h.startsWith('sentiero-')) { trailId = h.slice(9); h = 'sentieri'; }
  if (trailId && window.VS_STORIES && VS_STORIES[trailId] && trail(trailId)) { curView = 'story'; drawNav('sentieri'); $('#layer').innerHTML = ''; document.body.style.overflow = ''; const want = location.hash; loadStoryLang(() => { if (location.hash !== want) return; $('#app').innerHTML = storyPage(trailId); $('#app').dataset.ln = ''; window.scrollTo(0, 0); hdrState(); initStory(trailId); }); return; }
  if (h.startsWith('frazione-')) { scrollTo = h; h = 'territorio'; }
  if (h === 'mappa') { scrollTo = 'mappa'; h = 'home'; }
  if (h.startsWith('totem-')) { totem(h.slice(6)); return; }
  if (!V[h]) h = 'home';
  const same = curView === h && $('#app').dataset.ln === L;
  curView = h; drawNav(h);
  if (!same || !trailId) {
    $('#app').innerHTML = V[h]();
    $('#app').dataset.ln = L;
    if (h === 'sentieri') drawTrails();
    if (h === 'media') drawMedia();
    if (h === 'admin') drawAdmin();
    if (h === 'home') { slider(); loadWx(); }
    if (h === 'proposte') initProposte();
    if (h === 'go') initGo();
    if (h === 'pani' && ['en', 'de'].includes(L)) loadStoryLang(() => { if (curView === 'pani') trPage('pani'); });
    if (!scrollTo && !trailId) window.scrollTo(0, 0);
  }
  if (!trailId) { $('#layer').innerHTML = ''; document.body.style.overflow = ''; }
  hdrState();
  if (scrollTo) setTimeout(() => { const el = document.getElementById(scrollTo); if (el) el.scrollIntoView(); }, 30);
  if (trailId) openTrail(trailId);
}
window.addEventListener('hashchange', route);
document.addEventListener('click', e => {
  if (curView === 'proposte' && propClick(e)) return;
  const sb = e.target.closest('[data-strip]'); if (sb) { const st = $('#strip'); st.scrollBy({ left: +sb.dataset.strip * st.clientWidth * .8, behavior: 'smooth' }); return; }
  const lg = e.target.closest('[data-lang]'); if (lg) { setLang(lg.dataset.lang); return; }
  const ofb = e.target.closest('[data-off]'); if (ofb) { saveOffline(ofb.dataset.off, ofb); return; }
  const shb = e.target.closest('[data-share]'); if (shb) { shareTrail(shb.dataset.share); return; }
  const sg = e.target.closest('[data-sgo]'); if (sg) { const a = document.querySelector(`#story .ssec[data-si="${sg.dataset.sgo}"]`); if (a) window.scrollTo({ top: a.getBoundingClientRect().top + scrollY - innerHeight * .3, behavior: 'smooth' }); return; }
  const si = e.target.closest('[data-simg]'); if (si) { modal(`<img src="${esc(si.dataset.simg)}" alt="" style="display:block;width:100%;height:auto">`); return; }
  const lb = e.target.closest('[data-lb]'); if (lb) { lightbox(lb.dataset.lb, curView === 'media' ? mlist : null); return; }
  const tp = e.target.closest('[data-trail]'); if (tp && !e.target.closest('.totem')) { location.hash = 'sentiero-' + tp.dataset.trail; return; }
  const vp = e.target.closest('[data-v]'); if (vp && !e.target.closest('.totem,.modal')) { location.hash = 'frazione-' + vp.dataset.v; return; }
  const tt = e.target.closest('svg [data-totem]'); if (tt && !e.target.closest('.totem')) { location.hash = 'totem-' + tt.dataset.totem; return; }
  if (curView === 'sentieri') { const c = e.target.closest('[data-com]'), d = e.target.closest('[data-d]'), hh = e.target.closest('[data-h]'); if (c) { tf.com = c.dataset.com; } if (d) { tf.d = d.dataset.d; } if (hh) { tf.h = hh.dataset.h; } if (c || d || hh) { $$('[data-h]').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === tf.h)); $$('[data-com]').forEach(b => b.setAttribute('aria-pressed', b.dataset.com === tf.com)); $$('[data-d]').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === tf.d)); drawTrails(); } }
  if (curView === 'ospitalita') { const s = e.target.closest('[data-sf]'); if (s) { sf = s.dataset.sf; route(); } }
  if (curView === 'media') { const t = e.target.closest('[data-mt]'), a = e.target.closest('[data-ma]'); if (t) mf.type = t.dataset.mt; if (a) mf.album = a.dataset.ma; if (t || a) { mf.n = 24; $$('[data-mt]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mt === mf.type)); $$('[data-ma]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ma === mf.album)); drawMedia(); } if (e.target.id === 'more') { mf.n += 24; drawMedia(); } }
  if (curView === 'admin') { const at = e.target.closest('[data-at]'); if (at) { A.tab = at.dataset.at; A.edit = null; A.cur = null; A.confirm = null; drawAdmin(); } }
});
document.addEventListener('input', e => {
  if (e.target.id === 'tq') { tf.q = e.target.value; drawTrails(); }
  if (e.target.id === 'mq') { mf.q = e.target.value; mf.n = 24; drawMedia(); }
});
document.addEventListener('change', e => { if (e.target.id === 'mv') { mf.v = e.target.value; mf.n = 24; drawMedia(); } });
document.addEventListener('mouseover', e => { const c = e.target.closest('[data-hover]'); if (!c) return; $$('.trailpath').forEach(p => p.classList.toggle('on', p.dataset.trail === c.dataset.hover)); });
document.addEventListener('submit', e => { if (e.target.id === 'cform') { e.preventDefault(); const ok = $('#cok'); ok.textContent = U('sent'); ok.hidden = false; e.target.reset(); } });
route();
}
