# Visita Socchieve — analisi generale e proposte

_Dicembre 2026. Confronto con siti turistici di realtà simili: Trentino, Alto Adige, Carnia/Sauris, borghi._

## Stato di avanzamento (3 dicembre 2026)

**Fatto nel sito demo:**
- [x] "Portami alla partenza" (Google Maps) su ogni percorso con punto di partenza noto.
- [x] Stato dei sentieri: semaforo nella scheda e nell'elenco, aggiornabile dal backoffice (scheda "Stato sentieri"). Nella demo resta solo nel browser.
- [x] Meteo reale (Open-Meteo) per Socchieve e Conca di Pani, con link a OSMER FVG.
- [x] Filtro per durata (fino a 1h30, 1h30–3h, oltre 3h).
- [x] Anteprime per i link condivisi (WhatsApp, Facebook) e dati strutturati per Google.
- [x] Una pagina vera per ogni percorso (`percorsi/<id>/`), sitemap.xml, robots.txt. Rigenerare con `node tools/build_pages.js` (cambiare BASE col dominio definitivo).
- [x] Sito installabile sul telefono e consultabile offline; pulsante "Salva per l'uso offline" in ogni percorso.
- [x] Pagine Privacy e Accessibilità (bozze da validare dal Comune/DPO; la dichiarazione ufficiale va fatta sul modulo AgID).
- [x] Racconti dei percorsi e pagina Conca di Pani in inglese e tedesco (`stories.en.js`, `stories.de.js`; sorgenti in `tools/i18n/`).
- [x] **QR già stampati (`visitasocchieve.it/go`)**: l'indirizzo resta valido. Apre la pagina "Sei sui sentieri" di Allerta i Sensi: con la posizione mostra il luogo più vicino (o "Sei qui" entro 400 m), senza posizione l'elenco dei luoghi. Coordinate prese da OpenStreetMap, da verificare sul posto; Ruvis Blances e Stavolo Cervias senza posizione.
- [x] I vecchi indirizzi del sito Drupal (`/territorio`, `/contatti`, `/percorsi-di-pietre/<percorso>`…) portano alle pagine nuove.
- [x] Corretti i testi copiati per errore dal vecchio sito: "Sentiero Val di Preone" mostrava il testo di Melarias, "Sentiero Spaia" quello del Monte Pura.

**Pagina "Proposte" sul sito (`#proposte`, link nel piè di pagina):** nove idee, ciascuna con cos'è, perché serve, cosa serve per realizzarla e un esempio dimostrativo da provare: caccia alle pietre (gioco a tappe con passaporto), audioguide, escursioni con guida, schede "adatto a…", segnala un problema, mappa reale con "dove sono", itinerari di più giorni, webcam, statistiche senza cookie.

**Resta da fare (servono dati o persone):**
- [ ] Tracce GPX vere (da registrare sul posto o da validare da CAI/OSM).
- [ ] Friulano dei testi lunghi; revisione delle traduzioni da un madrelingua.
- [ ] Testi veri per Spaia, Val di Preone e gli altri percorsi "in aggiornamento".
- [ ] Filtri famiglie / passeggino / cani / punti acqua: mancano i dati per ogni sentiero.
- [ ] Caccia alle pietre, audioguide, escursioni con guida: servono contenuti e persone del territorio.
- [ ] Modulo contatti collegato alla casella del Comune; loghi partner in alta risoluzione; foto 360.

## 1. Dove siamo oggi

**Punti forti** (già a livello dei siti migliori per un comune di queste dimensioni):
- Racconto forte: 18 "Percorsi di pietre" con storie, mappe illustrate e foto; pagina dedicata alla Conca di Pani.
- 4 lingue (it/en/de/fur): rara per un piccolo comune. Il friulano è un elemento distintivo.
- Funziona bene da telefono, è veloce e non ha bisogno di app.
- Demo del totem e backoffice già pensati.

**Cosa manca rispetto ai siti di riferimento:**

| Cosa | Oggi | Nei siti di riferimento |
|---|---|---|
| Tracce GPX scaricabili | pulsante disattivato ("da caricare") | standard: SAT Trentino pubblica tutta la rete in GPX/KML con licenza aperta; Garda Trentino mette il GPX in ogni scheda |
| Navigazione sul sentiero | solo mappa illustrata | mappa reale con la posizione GPS (app Südtirol Guide, Komoot, Outdooractive) |
| Meteo | valori di esempio | meteo reale + meteo in montagna + webcam (suedtirol.info, Alpe di Siusi) |
| Stato dei sentieri | assente | avvisi di chiusura/frane, a cura dell'ente che fa la manutenzione (Provincia di Trento) |
| Testi lunghi in en/de/fur | ancora in italiano | completi nelle lingue offerte |
| Anteprima quando il link si condivide (WhatsApp, Facebook) | nessuna immagine/titolo | sempre presente |
| Visibilità su Google | pagina unica con link `#…`: Google vede quasi solo la home | una pagina vera per ogni sentiero/luogo |
| Uso senza rete in montagna | no | app o pagine salvabili offline |
| Esperienze/guide prenotabili | no | Visit Zoncolan (escursioni con guida), Silent Alps (sentiero sonoro), Sauris (cinetrekking, caccia al fossile) |
| Proposte per famiglie/bambini | poche | filtri "adatto a famiglie", cacce al tesoro (Touring Club: "Caccia ai Tesori Arancioni") |
| Card/vantaggi | assente | Trentino Guest Card, FVG Card (musei, trasporti) |

## 2. Proposte, in ordine di utilità/costo

### A. Subito, costo basso (contenuti e piccoli lavori)
1. **GPX vero per ogni percorso + pulsante "Apri in Google Maps/Komoot"** per arrivare al punto di partenza. Le tracce si possono ricavare dai rilievi GPS (vedi anche il giro per le foto 360) o dalla rete CAI/OSM. È la cosa che l'escursionista cerca per prima.
2. **Meteo reale** (es. Open-Meteo, gratuito e senza chiave) per Socchieve e per la Conca di Pani / quota media dei sentieri. Link al bollettino montagna dell'OSMER FVG.
3. **Box "Stato dei sentieri"** gestito dal backoffice: verde/giallo/rosso con data dell'ultimo controllo e nota (es. "frana dopo il ponte, deviazione segnata"). Basta un campo per sentiero.
4. **Anteprima per i link condivisi** (titolo, descrizione, foto) e dati per Google: costo minimo, effetto immediato su WhatsApp/Facebook.
5. **Filtri pratici** nelle schede: durata (<2h, mezza giornata, giornata), "adatto a famiglie", "con passeggino", "cani ammessi", "stagione consigliata", "punto acqua", "punto di ristoro".
6. **Completare le traduzioni** di storie e pagina Pani almeno in inglese e tedesco (sono i turisti stranieri più probabili in Carnia: Austria, Germania).

### B. Medio periodo (vale la spesa)
7. **Pagine vere per ogni percorso** (un indirizzo per sentiero invece di `#sentiero-…`), più sitemap: è la condizione per comparire su Google cercando "sentiero Nolia" o "Conca di Pani".
8. **Funzionamento offline** (sito installabile sul telefono): le schede e le mappe aperte restano consultabili senza campo. In Carnia la copertura è spesso assente: qui è un vantaggio concreto.
9. **Mappa reale con posizione GPS** del visitatore sopra la mappa del sentiero ("dove sono?"), basata sul GPX.
10. **Pubblicare i percorsi anche su Komoot/Outdooractive/Wikiloc** con link al sito: lì cercano gli escursionisti, e porta visite al sito.
11. **Calendario eventi aggiornabile dal backoffice**, con "aggiungi al calendario" (il .ics esiste già nella demo) ed eventi esportabili verso il portale regionale turismofvg.it.

### C. Esperienze (servono persone del territorio, non solo tecnologia)
12. **"Caccia alle pietre" per famiglie:** un percorso a tappe nel paese/frazioni con indizi sul telefono e un piccolo ricordo alla fine. Modello: Caccia ai Tesori Arancioni del Touring (sei tappe, circa un'ora e mezza, passaporto da timbrare).
13. **Audioguide brevi** (2–3 minuti) per i luoghi principali, anche in friulano: legate alle storie già scritte, ascoltabili sul sentiero e al totem.
14. **Escursioni con guida prenotabili** (Conca di Pani, luoghi della battaglia) con guide naturalistiche/accompagnatori locali: una pagina "Esperienze" con data, prezzo e contatto. Per iniziare basta un modulo di richiesta.
15. **Collegamento con la rete:** inserire Socchieve nei percorsi e materiali di PromoTurismoFVG, segnalare i vantaggi FVG Card nei dintorni (es. musei della Carnia), collegarsi con Sauris (destinazione sostenibile certificata GSTC) e i borghi dell'Alta Val Tagliamento per proposte di più giorni.

### D. Cose da chiudere prima di andare in produzione
- Pagine **Privacy** e **Accessibilità** (obbligatorie per un ente pubblico: dichiarazione di accessibilità AgID).
- **Modulo contatti** collegato davvero alla casella del Comune.
- **Loghi dei partner** in buona risoluzione.
- **Foto 360** da rifare (vedi `FOTO-360.md`).
- Al passaggio di dominio: **non togliere la cartella `go/`** (è il link dei QR) e rigenerare le pagine con `BASE=https://visitasocchieve.it/ node tools/build_pages.js`.
- Dominio definitivo (visitasocchieve.it) e statistiche di visita rispettose della privacy, per capire cosa usano davvero i visitatori.

## 3. Cosa consiglierei di fare per primo
Se si sceglie solo tre cose: **GPX + "portami alla partenza"**, **stato dei sentieri dal backoffice**, **anteprime dei link + pagine vere per Google**. Sono le più richieste da chi arriva, costano poco e rendono il sito utile anche sul sentiero, non solo prima di partire.

## Fonti consultate
- [OpenStreetMap wiki: Trentino/Sentieri (rete SAT in GPX/KML, licenza ODbL)](https://wiki.openstreetmap.org/wiki/Trentino/Sentieri)
- [Provincia di Trento: tracciati alpini e vie ferrate](https://www.provincia.tn.it/News/Approfondimenti/Tracciati-alpini-e-vie-ferrate)
- [Garda Trentino: mappa MTB con GPX](https://www.gardatrentino.it/outdooractive/pdf_new/alto_garda/GT_Map_AltoGarda_EinzelPDF_MTB_italienisch_neu_1910.pdf)
- [Visit Trentino: passeggiate](https://www.visittrentino.it/en/guide/summer-sports/walks)
- [Trentino Guest Card](https://www.visittrentino.info/it/esperienze/trentino-guest-card)
- [Alto Adige: meteo e webcam](https://www.suedtirol.info/en/en/information/about-south-tyrol/weather-and-webcams)
- [Alpe di Siusi: mappa del sito](https://www.seiseralm.it/en/site-map.html)
- [Siviaggia: attività in Carnia (Visit Zoncolan, Silent Alps, Sauris)](https://siviaggia.it/idee-di-viaggio/non-solo-sci-attivita-da-fare-in-carnia-nel-tarvisiano-e-a-piancavallo/264793/amp/)
- [Italia.it: Alta Val Tagliamento, 8 borghi montani](https://www.italia.it/it/friuli-venezia-giulia/cosa-fare/alta-val-tagliamento-8-borghi-montani-da-visitare)
- [Sauris-Zahre destinazione sostenibile certificata](https://siviaggia.it/notizie/sauris-zahre-friuli-venezia-giulia-destinazione-turistica-sostenibile-gstc/588715/)
- [Touring Club: Caccia ai Tesori Arancioni](https://www.touringclub.it/notizie/bandiere-arancioni/la-piu-grande-caccia-al-tesoro-ditalia-ti-aspetta-nei-borghi-bandiera-arancione-del-touring-club-italiano)
- [FVG Card: vantaggi (PDF)](https://www.turismofvg.it/proxyvfs.axd/null/r211635/fvgcard-benefits-pdf?ext=.pdf)
