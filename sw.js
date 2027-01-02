/* Service worker voor Amir: Sun and Bone.
 *
 * Twee caches, met opzet gescheiden:
 *
 *   SHELL   het spel zelf (HTML, manifest, iconen). Klein, en mag bij elke
 *           update vervangen worden. Network-first, zodat je online altijd de
 *           nieuwste versie speelt en offline de laatst bekende.
 *
 *   ASSETS  de sprites, achtergronden en geluiden. Honderd megabyte, dus die
 *           willen we juist nooit opnieuw ophalen. Cache-first: staat een
 *           bestand er eenmaal in, dan gaat er geen enkel verzoek meer het
 *           netwerk op.
 *
 * De assets komen er op twee manieren in. Tijdens het spelen wordt alles wat
 * het spel opvraagt onderweg bewaard, dus na een keer doorspelen staat het
 * grootste deel er al. En in het startmenu zit een knop die de hele lijst uit
 * offline-assets.json in een keer binnenhaalt, zodat het spel daarna ook
 * zonder verbinding compleet is.
 */

const SHELL_CACHE = 'amir-shell-v1';
// v2: de assetcache is cache-first en revalideert nooit, dus een vervangen sprite (zelfde
// bestandsnaam) bleef als oude versie in de cache hangen tot je hard herlaadde. Het ophogen van
// deze naam gooit de oude cache (v1) in een keer weg bij activate, zodat iedereen schoon opnieuw
// begint. Voor latere wijzigingen doet syncAssetVersion de rest (zie hieronder), zonder dat deze
// naam elke keer mee hoeft.
// v3: de schildbandiet tekent alleen nog uit lagen (lagen.json en executie.json); de oude complete
// sets zijn uit de repo, en zo gaat ook de oude set uit de cache op de telefoon.
// v4: de baviaan en het goudaapje hebben een halve set in klein/; een schone cache, zodat de telefoon
// die meteen binnenhaalt in plaats van de grote frames uit de oude cache te blijven gebruiken.
// v5: het goudaapje staat in klein/ op een kwart in plaats van de helft, onder dezelfde bestandsnamen;
// een schone cache, zodat de telefoon de halve frames niet uit de oude cache blijft gebruiken: het spel
// rekent nu met een kwart (KLEIN_BRON), dus een oud half frame zou twee keer te groot getekend worden.
// v6: de meelman heeft een halve set in klein/; een schone cache, zodat de telefoon die meteen
// binnenhaalt in plaats van de grote frames uit de oude cache te blijven gebruiken.
// v7: de kruisboogbandiet kreeg een nieuwe set onder dezelfde bestandsnamen (loop_00 tot 13, mik_00 tot 08)
// op een ander canvas; een schone cache, want een oud frame uit de cache werd ruim anderhalf keer te groot
// getekend tussen de nieuwe frames door.
// Na v7 hoeft deze naam niet meer omhoog voor een vervangen sprite: de hash per bestand in
// offline-assets.json ruimt precies die bestanden op (zie syncAssetVersion). Ophogen gooit alles weg.
const ASSET_CACHE = 'amir-assets-v7';

// Sleutel waaronder we in de assetcache bijhouden welke assetversie erin zit.
// Geen echt bestand, alleen een plek om een string te bewaren.
const VERSION_KEY = new URL('./__offline-version__', self.location).href;
// En daarnaast de inhoudshash per bestand van die versie (pad -> hash, als json), zodat we bij een nieuwe
// versie alleen weggooien wat echt veranderd is (zie syncAssetVersion).
const HASHES_KEY = new URL('./__offline-hashes__', self.location).href;
const isSleutel = (url) => url === VERSION_KEY || url === HASHES_KEY;

// Hashcontrole (19-12-2026). Vlak na een uitrol kan GitHub Pages nog een oud bestand geven terwijl de lijst al nieuw
// is: dan belandde de oude sprite onder de nieuwe versie in de cache en bleef hij daar (Tom zag de kooiman zonder kooi
// af en toe rechtop, de oude frames tussen de nieuwe). Daarom: elk eigen bestand dat we bewaren of uit de cache geven
// vergelijken we een keer met zijn hash in de lijst (de eerste 8 tekens van sha1, zie gen-offline-manifest.py).
// Klopt het niet, dan halen we het opnieuw met een ?h= erachter (dan slaat de CDN zijn oude kopie over) en bewaren
// we alleen wat klopt. Per bestand een keer per leven van de service worker, dus het kost bijna niets.
let hashKaartNu = null;            // pad -> hash, uit HASHES_KEY
const hashGoed = new Set();        // url's die al gecontroleerd zijn
async function verwachteHash(url) {
  if (!hashKaartNu) {
    try {
      const c = await caches.open(ASSET_CACHE);
      const r = await c.match(HASHES_KEY);
      hashKaartNu = r ? await r.json() : {};
    } catch (err) { hashKaartNu = {}; }
  }
  return hashKaartNu[new URL(url).pathname];
}
async function hashVan(res) {
  const buf = await res.clone().arrayBuffer();
  const d = new Uint8Array(await crypto.subtle.digest('SHA-1', buf));
  return Array.from(d.slice(0, 4), (b) => b.toString(16).padStart(2, '0')).join('');
}
// Geeft true als het antwoord de inhoud heeft die de lijst verwacht (of als de lijst het bestand niet kent).
async function klopt(url, res) {
  if (!res || !res.ok || res.type === 'opaque') return true;
  const want = await verwachteHash(url);
  if (!want) return true;
  try { return (await hashVan(res)) === want; } catch (err) { return true; }
}
// Haalt het bestand vers, langs de CDN-kopie heen, en geeft het terug als het nu klopt (anders null).
async function haalVers(url) {
  const want = await verwachteHash(url);
  const u = new URL(url);
  u.searchParams.set('h', want || String(Date.now()));
  try {
    const res = await haalMetHerkansing((signal) => fetch(new Request(u.href, { cache: 'reload', signal })));
    if (res && res.ok && (await klopt(url, res))) return res;
  } catch (err) { /* hieronder null */ }
  return null;
}

const SHELL = [
  './',
  './index.html',
  './amir-king-of-africa.html',   // het oude adres: stuurt door naar de map
  './manifest.webmanifest',
  './offline-assets.json',
  './ravijn/ravijn-effect.js',
  './snij/maten.js',                // de plek van elke bijgesneden sprite (SNIJ); hoort bij de html, dus ook altijd de nieuwste
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];

// Hoeveel bestanden we tegelijk ophalen bij het downloaden. Hoog genoeg om de
// lijn te vullen, laag genoeg om Safari niet te laten stikken in verzoeken.
const PARALLEL = 6;

// Is dit de fout van een volle opslag? Dan zegt het spel dat in plaats van "geen verbinding".
const isVol = (err) => !!err && (err.name === 'QuotaExceededError' || err.code === 22);

// Een runtime-cachefout (tijdens het spelen een bestand bewaren dat niet past) houdt het spel niet
// tegen: het bestand komt gewoon van het net. Maar stil wegeten maakte een volle opslag onzichtbaar.
// We onthouden het daarom, melden het een keer in de console en geven het mee met de status.
let runtimeVol = false;
let runtimeGemeld = false;
function runtimeFout(err) {
  if (isVol(err)) runtimeVol = true;
  if (!runtimeGemeld) {
    runtimeGemeld = true;
    console.warn('[sw] een bestand kon niet in de cache:', err && (err.name || err.message || err));
  }
}

// De json hoort erbij: de schildbandiet tekent uit lagen.json en executie.json, de hyena, de kooiman
// en de vogel lezen hun metadata.json. Die gingen eerst als "het spel zelf" network-first naar de
// shellcache, terwijl de downloadknop ze in de assetcache zette: offline vond de fetch-handler ze
// dan niet, en de schildbandiet (de enige die zijn json pas bij het eerste gebruik ophaalt) kwam
// niet binnen. De bestandslijst zelf blijft network-first, die moet juist vers zijn.
const isAsset = (url) =>
  /\.(png|jpe?g|webp|webm|mp3|json)$/i.test(url.pathname) && !/\/(offline-assets|versie)\.json$/.test(url.pathname);   // versie.json: tools/site_bouwen.py
const isFontHost = (url) =>
  url.host === 'fonts.googleapis.com' || url.host === 'fonts.gstatic.com';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      // Langs de HTTP-cache van de browser heen (reload): anders kan hier een versie van minuten oud in komen,
      // en na de verhuizing van het spel naar index.html was dat de oude doorverwijzing.
      // addAll faalt in zijn geheel als er een bestand ontbreekt, en dan zou
      // de service worker niet installeren. Per bestand dus, en missers negeren.
      .then((cache) => Promise.all(SHELL.map((p) => cache.add(new Request(p, { cache: 'reload' })).catch(() => {}))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((n) => n !== SHELL_CACHE && n !== ASSET_CACHE)
            .map((n) => caches.delete(n)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Lettertypen van Google: cache-first, en desnoods opaak. Lukt het niet, dan
  // valt de CSS terug op Helvetica en Arial, die al in de font-stack staan.
  if (isFontHost(url)) {
    event.respondWith(cacheFirst(req, SHELL_CACHE, { crossOrigin: true }));
    return;
  }

  if (url.origin !== self.location.origin) return;
  // Het Windows-programma (150 MB in delen) en zijn downloadpagina: niet bewaren (notities/windows.md)
  if (/\/(app\/[^/]+|windows(\.html)?)$/.test(url.pathname)) return;

  // Sprites en geluiden: nooit opnieuw van het net als ze er al staan.
  if (isAsset(url)) {
    // Safari vraagt audio in stukken op. Een heel bestand terugsturen op zo'n
    // deelvraag laat het afspelen stukgaan, dus dan snijden we zelf een 206.
    event.respondWith(
      req.headers.has('range') ? rangeFromCache(req) : cacheFirst(req, ASSET_CACHE),
    );
    return;
  }

  // Het spel zelf en de lijst: online de nieuwste, offline de bewaarde.
  event.respondWith(networkFirst(event, SHELL_CACHE));
  // Een nieuwe pagina is het moment waarop een update binnenkomt: dan de assetcache meteen bijwerken
  // (alleen de veranderde bestanden weg), zodat de sprites die het spel zo meteen vraagt al kloppen.
  if (req.mode === 'navigate') event.waitUntil(syncStart());
});

// Een bestand van het net, en een keer opnieuw als dat mislukt (een verbinding die even hapert, een
// 5xx van de server midden in een uitrol). Een tweede poging scheelt een laadfout in het spel.
// Een verzoek dat helemaal niet antwoordt telt ook als mislukt: na NET_GEDULD breken we het af. Zonder die grens
// bleef zo'n verzoek eeuwig open, kreeg het spel geen fout en dus ook geen herkansing, en ontbrak het plaatje
// het hele potje (losse stukken gevel in Ishmul, de oude winkel). maak(signal) geeft het signaal aan fetch.
const NET_GEDULD = 15000;
async function metGeduld(maak) {
  const ab = new AbortController();
  const klok = setTimeout(() => ab.abort(), NET_GEDULD);
  try { return await maak(ab.signal); } finally { clearTimeout(klok); }
}
async function haalMetHerkansing(maak) {
  try {
    const res = await metGeduld(maak);
    if (res && (res.ok || res.type === 'opaque' || res.status < 500)) return res;
  } catch (err) {
    // hieronder nog een keer
  }
  await new Promise((klaar) => setTimeout(klaar, 400));
  return metGeduld(maak);
}

// Het spel vraagt een plaatje dat bleef hangen opnieuw op met ?herh=n erachter (laadWaak in de HTML), zodat de browser
// het niet aan het oude verzoek hangt. Voor de cache en het net is het hetzelfde bestand: zonder herh.
function zonderHerh(req) {
  const u = new URL(req.url);
  if (!u.searchParams.has('herh')) return req;
  u.searchParams.delete('herh');
  return new Request(u.href);
}

async function cacheFirst(req, cacheName, opts = {}) {
  req = zonderHerh(req);
  // Loopt de assetcache net bij (een nieuwe versie), dan daar even op wachten, zodat we geen oude
  // sprite uitserveren die zo meteen weggegooid wordt. Nooit langer dan NET_WACHT.
  if (cacheName === ASSET_CACHE && syncBezig) {
    await Promise.race([syncBezig, new Promise((klaar) => setTimeout(klaar, NET_WACHT))]);
  }
  const cache = await caches.open(cacheName);
  const eigen = cacheName === ASSET_CACHE && !opts.crossOrigin;
  const hit = await cache.match(req, { ignoreVary: true });
  if (hit) {
    if (!eigen || hashGoed.has(req.url) || (await klopt(req.url, hit))) { hashGoed.add(req.url); return hit; }
    // een oude kopie in de cache (bewaard tijdens een uitrol): weg ermee en vers halen
    await cache.delete(req).catch(runtimeFout);
    const vers = await haalVers(req.url);
    if (vers) { hashGoed.add(req.url); cache.put(req, vers.clone()).catch(runtimeFout); return vers; }
    return hit;
  }

  try {
    // Eigen bestanden met no-cache: de browser mag zijn HTTP-cache alleen gebruiken als de server zegt
    // dat het bestand niet veranderd is (een 304). Anders kon na een update de oude sprite uit de
    // HTTP-cache (GitHub Pages bewaart tien minuten) alsnog in onze cache belanden.
    const res = await haalMetHerkansing((signal) =>
      fetch(opts.crossOrigin ? new Request(req.url, { mode: 'no-cors', signal }) : new Request(req.url, { cache: 'no-cache', signal })),
    );
    // Een opaak antwoord (status 0) bewaren we ook; de browser kan het
    // uitserveren, alleen wij kunnen er niet in kijken.
    if (res && (res.ok || res.type === 'opaque')) {
      if (eigen && !(await klopt(req.url, res))) {
        const vers = await haalVers(req.url);           // de server gaf nog de oude: niet bewaren
        if (vers) { hashGoed.add(req.url); cache.put(req, vers.clone()).catch(runtimeFout); return vers; }
        return res;
      }
      if (eigen) hashGoed.add(req.url);
      cache.put(req, res.clone()).catch(runtimeFout);
    }
    return res;
  } catch (err) {
    // Offline en niet in deze cache. Misschien wel in een andere: de json van een vijand stond tot
    // de vorige versie in de shellcache (zie isAsset), en wie hem daar nog heeft speelt gewoon door.
    const elders = await caches.match(req, { ignoreVary: true });
    if (elders) return elders;
    return new Response('', { status: 504, statusText: 'offline' });
  }
}

// Safari vraagt een geluidsbestand in vele kleine stukken op. Het hele bestand
// telkens opnieuw uit de cache naar een ArrayBuffer kopiëren (5 MB voor de
// muziek) is zonde van de CPU op een telefoon, dus de laatste paar bestanden
// houden we uitgepakt bij de hand.
const RANGE_KEEP = 4;
const rangeBufs = new Map();   // url -> { buf, headers }
async function rangeBuffer(req) {
  req = zonderHerh(req);   // een geluid dat het spel opnieuw laadt (?herh=, geluidHerstel) is hetzelfde bestand
  const had = rangeBufs.get(req.url);
  if (had) {
    // opnieuw achteraan zetten: de oudste valt er als eerste uit
    rangeBufs.delete(req.url);
    rangeBufs.set(req.url, had);
    return had;
  }
  const cache = await caches.open(ASSET_CACHE);
  // De cache is gevuld met hele bestanden, dus matchen zonder het Range-verzoek.
  const plain = new Request(req.url);
  let hit = await cache.match(plain, { ignoreVary: true });

  if (!hit) {
    // Nog niet in de cache: het hele bestand halen en bewaren, dan snijden.
    const res = await haalMetHerkansing((signal) => fetch(new Request(req.url, { cache: 'no-cache', signal })));
    if (!res.ok) return null;
    // past het niet in de cache (opslag vol), dan toch afspelen: alleen niet bewaren
    try { await cache.put(plain, res.clone()); } catch (err) { runtimeFout(err); }
    hit = res;
  }
  const entry = { buf: await hit.arrayBuffer(), headers: hit.headers };
  rangeBufs.set(req.url, entry);
  while (rangeBufs.size > RANGE_KEEP) rangeBufs.delete(rangeBufs.keys().next().value);
  return entry;
}

/** Beantwoordt een Range-verzoek uit de assetcache met een echte 206. */
async function rangeFromCache(req) {
  let hit;
  try {
    hit = await rangeBuffer(req);
  } catch (err) {
    return new Response('', { status: 504, statusText: 'offline' });
  }
  if (!hit) return fetch(req);

  const buf = hit.buf;
  const header = req.headers.get('range') || '';
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m) return new Response(buf, { status: 200, headers: hit.headers });

  const size = buf.byteLength;
  let start;
  let end;
  if (m[1] === '') {
    // "bytes=-500": de laatste 500 bytes.
    const len = parseInt(m[2], 10);
    if (!Number.isFinite(len)) return new Response(buf, { status: 200, headers: hit.headers });
    start = Math.max(0, size - len);
    end = size - 1;
  } else {
    start = parseInt(m[1], 10);
    end = m[2] === '' ? size - 1 : Math.min(parseInt(m[2], 10), size - 1);
  }

  if (!(start >= 0 && start < size && end >= start)) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${size}` },
    });
  }

  return new Response(buf.slice(start, end + 1), {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': hit.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Length': String(end - start + 1),
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Accept-Ranges': 'bytes',
    },
  });
}

// Hoe lang het spel bij het opstarten op het net wacht als er al een versie in de cache staat.
// Zonder grens hing de app op een zwakke verbinding (een streepje bereik, wifi die net wegvalt)
// op het beginscherm: de fetch faalde niet, hij duurde alleen eindeloos, en pas een fout gaf de
// bewaarde versie. Nu wint de cache na deze tijd, en loopt de fetch op de achtergrond door, zodat
// de nieuwe versie er de volgende keer wel staat.
const NET_WACHT = 3000;

// Cloudflare stuurt /index.html door naar / (en /verhuis.html naar /verhuis). Een browser weigert een doorgestuurd antwoord
// van een service worker bij het openen van een pagina, dus dan maken we er een gewoon antwoord van.
const zonderOmweg = (res) => (res && res.redirected ? new Response(res.body, { status: res.status, statusText: res.statusText, headers: res.headers }) : res);

async function networkFirst(event, cacheName) {
  const req = event.request;
  const cache = await caches.open(cacheName);

  // Bij een navigatie liever het spel uit de cache dan een foutpagina.
  const uitCache = async () => {
    const hit = await cache.match(req, { ignoreVary: true });
    if (hit) return zonderOmweg(hit);
    if (req.mode === 'navigate') return zonderOmweg((await cache.match('./', { ignoreVary: true })) || await cache.match('./index.html', { ignoreVary: true }));
    return undefined;
  };

  // Zonder de HTTP-cache van de browser (no-cache: alleen een 304 als er niets veranderd is), zodat een
  // gewone F5 de nieuwste versie geeft. Ctrl+Shift+R is dan niet meer nodig, en die is juist duur: een
  // harde herlaad gaat langs de service worker heen en haalt elk bestand opnieuw van het net.
  // net is klaar zodra de server antwoordt (de headers), niet pas als de hele HTML binnen is: het bewaren in de
  // cache loopt op de achtergrond door. Eerst wachtte de race hieronder op het bewaren van het hele bestand (ruim
  // 2 MB ingepakt), en op een trage lijn won de oude versie uit de cache het dan van NET_WACHT, ook als de server
  // allang een nieuwere had gestuurd. Dat was de oude datum linksboven na een gewone herlaad.
  // snij/maten.js hoort bij de sprites van nu, dus ook die niet uit de HTTP-cache.
  const net = fetch(req.mode === 'navigate' || req.url.endsWith('/snij/maten.js') ? new Request(req.url, { cache: 'no-cache' }) : req).then((ruw) => {
    const res = zonderOmweg(ruw);
    if (res && res.ok) event.waitUntil(cache.put(req, res.clone()).catch(runtimeFout));
    return res;
  });
  // De fetch mag na de grens doorlopen: de service worker blijft wakker tot hij binnen is.
  event.waitUntil(net.catch(() => {}));

  const reserve = await uitCache();
  if (!reserve) {
    // Niets bewaard (de eerste keer): dan blijft het net de enige weg.
    try {
      return await net;
    } catch (err) {
      return new Response('', { status: 504, statusText: 'offline' });
    }
  }

  let klok;
  const wacht = new Promise((klaar) => { klok = setTimeout(() => klaar(reserve), NET_WACHT); });
  try {
    const res = await Promise.race([net, wacht]);
    // Een foutstatus van de server (een 404 of 500 midden in een update) is ook geen reden om
    // de werkende versie niet te laten zien.
    return res && res.ok ? res : reserve;
  } catch (err) {
    return reserve;
  } finally {
    clearTimeout(klok);
  }
}

/* ---- berichten vanuit het spel ------------------------------------- */

// Naast de set (klein of groot) kan het spel een deel noemen: een naam uit manifest.delen (nu
// alleen 'arena', uit gen-offline-manifest.py), of 'spel' (alles zonder de testlevels), dan tellen en
// downloaden alleen die bestanden.
// Zonder deel (of een onbekend deel) is het de hele lijst. Elk antwoord noemt het deel terug,
// zodat het spel weet bij welke knop het hoort.
self.addEventListener('message', (event) => {
  const data = event.data || {};
  const set = data.set === 'klein' || data.set === 'groot' ? data.set : null;
  const deel = typeof data.deel === 'string' && data.deel ? data.deel : null;
  // bij de arena: welke soorten uit manifest.soorten erbij horen (de vijanden die in de arena aan staan)
  const soorten = Array.isArray(data.soorten) ? data.soorten.filter((k) => typeof k === 'string') : [];
  if (data.type === 'precache') event.waitUntil(precacheAll(set, deel, soorten, data.vervolg === true));
  else if (data.type === 'status') event.waitUntil(reportStatus(set, deel, soorten));
  else if (data.type === 'clear') event.waitUntil(clearAssets(set, deel, soorten));
});

/* Van sommige sprites staat er een halve versie in klein/ (tools/gen-klein.py).
 * Een toestel speelt er maar één van, dus de andere hoeft het ook niet binnen te
 * halen. Dat scheelt op een telefoon ruim de helft van de download.
 *
 * Welke bestanden een kleine versie hebben leidt de lijst zelf af: alles wat met
 * klein/ begint. Het spel hoeft hier dus niets over door te geven behalve welke
 * set het speelt, en een nieuwe familie in gen-klein.py werkt vanzelf mee.
 */
// Een bijgesneden sprite (snij/, tools/gen-snij.py) staat in de lijst in plaats van zijn volle plaatje: voor de set en het
// deel telt het pad van dat plaatje.
const zonderSnij = (rel) => (rel.indexOf('snij/') === 0 ? rel.slice('snij/'.length).replace(/\.\d+_\d+_\d+_\d+\.png$/, '.png') : rel);
function voorSet(assets, set, grootOok = []) {
  if (!set) return assets;
  const klein = new Set();
  for (const r of assets) {
    const rel = zonderSnij(r);
    if (rel.indexOf('klein/') === 0) klein.add(rel.slice('klein/'.length));
  }
  return assets.filter((r) => {
    const rel = zonderSnij(r);
    const isKlein = rel.indexOf('klein/') === 0;
    if (set === 'groot') return !isKlein;
    // de kleine set: de halve versies, van de rest alles waar er geen van is, en wat het spel altijd groot vraagt
    return isKlein || !klein.has(rel) || grootOok.some((p) => rel.indexOf(p) === 0);
  });
}

/** De bestanden van een deel uit de lijst (plus die van de genoemde soorten), of de hele lijst zonder
 *  (of met een onbekend) deel. De volgorde blijft die van manifest.assets. */
function voorDeel(manifest, deel, soorten) {
  // 'spel': alles behalve wat alleen in testlevels zit (manifest.alleenTest), voor wie geen designer is
  if (deel === 'spel') {
    const test = manifest.alleenTest || [];
    return manifest.assets.filter((r) => {
      const rel = zonderSnij(r);
      const kaal = rel.indexOf('klein/') === 0 ? rel.slice('klein/'.length) : rel;
      return !test.some((p) => kaal.indexOf(p) === 0);
    });
  }
  const lijst = deel && manifest.delen && Array.isArray(manifest.delen[deel]) ? manifest.delen[deel] : null;
  if (!lijst) return manifest.assets;
  const erin = new Set(lijst);
  const per = manifest.soorten || {};
  for (const k of soorten || []) {
    if (Array.isArray(per[k])) for (const rel of per[k]) erin.add(rel);
  }
  return manifest.assets.filter((rel) => erin.has(rel));
}

async function post(msg) {
  const clients = await self.clients.matchAll({ includeUncontrolled: true });
  for (const client of clients) client.postMessage(msg);
}

async function loadManifest(wacht) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    // Bewust langs de HTTP-cache heen: we willen weten of de lijst veranderd is. Met een grens
    // (wacht, in ms) wint na die tijd de bewaarde lijst, zoals bij networkFirst.
    const net = fetch('./offline-assets.json', { cache: 'no-cache' });
    const res = wacht
      ? await Promise.race([net, new Promise((_, nee) => setTimeout(() => nee(new Error('traag')), wacht))])
      : await net;
    if (res.ok) {
      cache.put('./offline-assets.json', res.clone()).catch(() => {});
      return res.json();
    }
  } catch (err) {
    // Geen verbinding. Hieronder de bewaarde lijst.
  }
  // Verzoeken vanuit de service worker gaan niet door zijn eigen fetch-handler,
  // dus die terugval moeten we hier zelf doen. Zonder dit zou het spel offline
  // melden dat het de lijst niet kan lezen, terwijl alles gewoon opgeslagen staat.
  const hit = await cache.match('./offline-assets.json', { ignoreVary: true });
  if (hit) return hit.json();
  throw new Error('de bestandslijst is niet te bereiken');
}

// De assetcache is cache-first en haalt een bestand nooit opnieuw op zodra het erin staat. Dat is
// goed voor de gigabyte sprites en geluiden, maar het betekent ook dat een vervangen sprite (zelfde
// bestandsnaam, andere inhoud) als oude versie blijft hangen. gen-offline-manifest.py geeft bij elke
// assetwijziging een nieuwe versie, en per bestand een hash van de inhoud. Verandert de versie, dan
// gooien we alleen de bestanden weg waarvan de hash anders is of die niet meer in de lijst staan; de
// rest blijft staan. Vroeger ging hier de hele cache weg, en moest een tester na elke update alles
// opnieuw downloaden voor een veranderd plaatje.
// Een cache zonder bewaarde hashes (van voor deze regeling) kunnen we niet controleren: die gaat nog
// een laatste keer helemaal weg. Een eerste keer (nog geen stempel) gooit niets weg: dan onthouden we
// alleen de huidige versie en hashes.
function hashKaart(manifest) {
  const h = manifest.hashes;
  if (!Array.isArray(h) || h.length !== manifest.assets.length) return null;
  const kaart = {};
  manifest.assets.forEach((rel, i) => { kaart[new URL(rel, self.location).pathname] = h[i]; });
  return kaart;
}

async function syncAssetVersionNu(manifest) {
  let cache = await caches.open(ASSET_CACHE);
  const stamp = await cache.match(VERSION_KEY);
  const seen = stamp ? await stamp.text() : null;
  if (seen === manifest.version) return cache;

  const nieuw = hashKaart(manifest);
  if (seen !== null) {
    const oudRes = await cache.match(HASHES_KEY);
    const oud = oudRes ? await oudRes.json().catch(() => null) : null;
    if (oud && nieuw) {
      // Niet via cache.keys(): bij een grote cache (de offline-download) gooit Chrome daar "Operation too large", en
      // dan liep deze bijwerking nooit af en bleven oude sprites voor altijd staan (19-12-2026). De lijst van de vorige
      // versie zegt al welke bestanden er kunnen staan: die lopen we langs.
      let weg = 0;
      const wis = [];
      for (const pad of Object.keys(oud)) {
        if (nieuw[pad] === undefined || oud[pad] !== nieuw[pad]) wis.push(new URL(pad, self.location.origin).href);
      }
      for (let i = 0; i < wis.length; i += 100) {
        const uit = await Promise.all(wis.slice(i, i + 100).map((u) => cache.delete(u).catch(() => false)));
        weg += uit.filter(Boolean).length;
      }
      console.log('[sw] nieuwe assetversie ' + manifest.version + ': ' + weg + ' bestanden ververst');
    } else {
      await caches.delete(ASSET_CACHE);
      cache = await caches.open(ASSET_CACHE);
    }
  }
  // eerst de hashes, dan pas de versie: valt er halverwege iets om, dan probeert de volgende keer het opnieuw
  hashKaartNu = nieuw || {}; hashGoed.clear();
  if (nieuw) await cache.put(HASHES_KEY, new Response(JSON.stringify(nieuw), { headers: { 'Content-Type': 'application/json' } }));
  else await cache.delete(HASHES_KEY);
  await cache.put(VERSION_KEY, new Response(manifest.version));
  return cache;
}

// Nooit twee tegelijk: de navigatie, de status en de download vragen er allemaal om.
let syncKetting = Promise.resolve();
function syncAssetVersion(manifest) {
  const p = syncKetting.then(() => syncAssetVersionNu(manifest));
  syncKetting = p.catch(() => {});
  return p;
}

// De bijwerking die bij een navigatie begint (zie de fetch-handler); cacheFirst wacht erop zolang hij loopt.
let syncBezig = null;
function syncStart() {
  if (syncBezig) return syncBezig;
  syncBezig = loadManifest(NET_WACHT)
    .then((manifest) => syncAssetVersion(manifest))
    .catch(() => {})
    .then(() => { syncBezig = null; });
  return syncBezig;
}

// Welke van deze bestanden er al in de cache staan, als set van paden. Eerst in een keer met cache.keys(); bij een
// grote cache weigert Chrome dat ("Operation too large"), dan per bestand met cache.match, in groepjes.
async function aanwezig(cache, assets) {
  try {
    return new Set((await cache.keys()).map((r) => new URL(r.url).pathname));
  } catch (err) {
    const have = new Set();
    for (let i = 0; i < assets.length; i += 200) {
      const stuk = assets.slice(i, i + 200).map((rel) => new URL(rel, self.location));
      const hits = await Promise.all(stuk.map((u) => cache.match(u.href, { ignoreVary: true }).catch(() => null)));
      hits.forEach((h, j) => { if (h) have.add(stuk[j].pathname); });
    }
    return have;
  }
}

/** Hoeveel bytes deze lijst (al gekozen op set, deel en soorten) telt. De lijst heeft per bestand zijn
 *  grootte (manifest.groottes, in de volgorde van manifest.assets); een oude lijst zonder valt terug
 *  op de totalen per set. */
function bytesVoor(manifest, set, assets) {
  const g = manifest.groottes;
  if (Array.isArray(g) && g.length === manifest.assets.length) {
    const idx = new Map();
    manifest.assets.forEach((rel, i) => idx.set(rel, i));
    let som = 0;
    for (const rel of assets) som += g[idx.get(rel)] || 0;
    return som;
  }
  const per = manifest.bytesSet;
  if (set && per && typeof per[set] === 'number') return per[set];
  return manifest.bytes;
}

async function reportStatus(set, deel, soorten) {
  try {
    const manifest = await loadManifest();
    const assets = voorSet(voorDeel(manifest, deel, soorten), set, manifest.grootOok);
    // zijn de assets sinds de vorige keer vervangen, dan hier de oude cache weggooien, zodat de
    // gewone speler na een update verse sprites krijgt in plaats van de oude uit de cache
    const cache = await syncAssetVersion(manifest);
    const have = await aanwezig(cache, assets);
    // Via de URL-parser vergelijken, niet via plakken: bestandsnamen met een
    // spatie staan in de cache als %20 en zouden anders als missend tellen.
    let done = 0;
    for (const rel of assets) {
      if (have.has(new URL(rel, self.location).pathname)) done++;
    }
    await post({
      type: 'status',
      deel,
      done,
      total: assets.length,
      bytes: bytesVoor(manifest, set, assets),
      version: manifest.version,
      vol: runtimeVol,
    });
  } catch (err) {
    await post({ type: 'status', deel, error: String(err.message || err) });
  }
}

// Wissen is altijd alles: de delen overlappen (de arena zit in het hele spel), dus een deel apart
// weghalen zou ook bestanden van een ander deel raken. Het spel zet de knop ook zo neer.
async function clearAssets(set, deel, soorten) {
  await caches.delete(ASSET_CACHE);
  await post({ type: 'cleared' });
  await reportStatus(set, deel, soorten);
}

// De download loopt in rondes. Chrome zet een service worker stil als een opdracht langer dan ongeveer vijf minuten
// duurt (het bericht van de knop is zo'n opdracht), en dan bleef de balk staan: op een Chromebook stopte hij steeds
// rond 7930 van de 20885 bestanden (13-12-2026). Nu stopt een ronde na PRECACHE_RONDE ms met nieuwe bestanden pakken
// en meldt 'precache-pauze'; het spel stuurt dan meteen een nieuw bericht, en die ronde slaat over wat er al staat.
// Een bestand mag samen met het bewaren hooguit BESTAND_GEDULD ms duren; daarna breken we het af (telt als mislukt,
// een latere ronde of poging probeert het opnieuw). Zonder die grens hield een hangend verzoek een werker voorgoed vast.
const PRECACHE_RONDE = 60000;
const BESTAND_GEDULD = 60000;
let precacheBezig = false;   // nooit twee rondes tegelijk (het spel stuurt opnieuw als het niets meer hoort)
// Wat in een ronde van deze download mislukte (pad -> waarom). Een volgende ronde slaat het over: anders begon elke
// ronde weer met dezelfde bestanden die een minuut duurden en afbraken, en kwam de download niet verder (op een
// Chromebook bleef hij rond 20100 van de 20885 staan, 13-12-2026). Pas als de rest gedaan is komt het klaarbericht met
// wat ontbreekt; een nieuwe klik (geen vervolg) begint met een lege lijst en probeert ze opnieuw.
const mislukt = new Map();

async function precacheAll(set, deel, soorten, vervolg) {
  if (precacheBezig) return;
  if (!vervolg) mislukt.clear();
  precacheBezig = true;
  try { await precacheRonde(set, deel, soorten); } finally { precacheBezig = false; }
}

// De bestandslijst is 3 MB: niet elke ronde opnieuw ophalen en inlezen (op een Chromebook seconden), maar een paar
// minuten onthouden. Een nieuwe versie in die tijd komt bij de volgende download of navigatie alsnog binnen.
const LIJST_VERS = 300000;
let lijstKlad = null;   // { manifest, t }

async function precacheRonde(set, deel, soorten) {
  let manifest;
  try {
    if (lijstKlad && Date.now() - lijstKlad.t < LIJST_VERS) manifest = lijstKlad.manifest;
    else {
      manifest = await loadManifest();
      lijstKlad = { manifest, t: Date.now() };
    }
  } catch (err) {
    await post({ type: 'precache-error', deel, message: String(err.message || err) });
    return;
  }
  const assets = voorSet(voorDeel(manifest, deel, soorten), set, manifest.grootOok);

  // Zijn de assets sinds de vorige keer vervangen, dan is wat we hebben niet meer te vertrouwen en
  // beginnen we schoon opnieuw (gedeeld met de gewone start, zie syncAssetVersion).
  const cache = await syncAssetVersion(manifest);

  // Wat er al staat in een keer uit de cache (via de URL-parser, zie reportStatus), zodat een volgende ronde niet
  // duizenden keren cache.match hoeft te doen voor bestanden die er al zijn.
  const have = await aanwezig(cache, assets);
  const queue = assets.filter((rel) => !have.has(new URL(rel, self.location).pathname) && !mislukt.has(rel));

  const total = assets.length;
  let done = total - queue.length;   // ook wat in een eerdere ronde mislukte telt als gedaan
  let vol = 0;            // waarvan omdat de opslag vol is (QuotaExceededError)
  const eind = Date.now() + PRECACHE_RONDE;
  let pauze = false;
  // meteen een eerste stand, zodat de balk niet wacht tot er vijf nieuwe bestanden binnen zijn
  await post({ type: 'precache-progress', deel, done, total, failed: mislukt.size });

  function noteer(rel, waarom) {
    mislukt.set(rel, waarom);
  }

  async function haal(rel) {
    const ab = new AbortController();
    const klok = setTimeout(() => ab.abort(), BESTAND_GEDULD);
    try {
      const req = new Request(rel, { cache: 'no-cache', signal: ab.signal });
      let res = await fetch(req);
      if (res.ok && !(await klopt(req.url, res))) res = (await haalVers(req.url)) || res;   // zie de hashcontrole
      if (res.ok) await cache.put(new Request(rel), res);
      else noteer(rel, 'HTTP ' + res.status);
    } finally {
      clearTimeout(klok);
    }
  }

  async function worker() {
    for (;;) {
      if (Date.now() > eind) { if (queue.length) pauze = true; return; }
      const rel = queue.shift();
      if (rel === undefined) return;
      try {
        await haal(rel);
      } catch (err) {
        if (isVol(err)) vol++;
        noteer(rel, isVol(err) ? 'opslag vol' : (err && err.name === 'AbortError') ? 'duurde te lang' : String((err && err.message) || err));
      }
      done++;
      // Niet bij elk bestand een bericht: dat zou honderden keren per seconde
      // de hoofdthread onderbreken terwijl de balk toch maar een pixel opschuift.
      if (done % 5 === 0 || done === total) {
        await post({ type: 'precache-progress', deel, done, total, failed: mislukt.size });
      }
    }
  }

  await Promise.all(Array.from({ length: PARALLEL }, worker));

  // Tijd op en nog niet alles geprobeerd: het spel stuurt meteen een volgende ronde (bij een volle opslag niet,
  // dat wordt in de volgende ronde niet beter).
  if (pauze && !vol) {
    await post({ type: 'precache-pauze', deel, done, total, failed: mislukt.size });
    return;
  }

  // De versie alleen bevestigen als alles binnen is. Mislukte er iets, dan blijft het bij de stempel
  // die syncAssetVersion aan het begin zette: die zegt alleen van welke versie de bestanden zijn die er
  // wel staan, en reportStatus telt per bestand, dus de knop blijft op "Download voor offline" en een
  // volgende poging haalt alleen het ontbrekende op. Ook bij een volle opslag mag deze
  // laatste put het klaarbericht niet tegenhouden: zonder dat bleef de knop voorgoed op "Bezig" staan.
  let failed = mislukt.size + (pauze ? queue.length : 0);
  if (failed === 0) {
    try {
      await cache.put(VERSION_KEY, new Response(manifest.version));
    } catch (err) {
      noteer('versie', isVol(err) ? 'opslag vol' : String((err && err.message) || err));
      if (isVol(err)) vol++;
      failed++;
    }
  }
  // de eerste paar die niet lukten, voor de console van het spel
  const mist = [];
  for (const [rel, waarom] of mislukt) { if (mist.length >= 5) break; mist.push(rel + ' (' + waarom + ')'); }
  // Geen reportStatus erachteraan: die zou de klaarmelding meteen weer
  // overschrijven met een telling. Het spel weet uit dit bericht genoeg.
  await post({ type: 'precache-done', deel, total, failed, vol, mist, bytes: bytesVoor(manifest, set, assets) });
}
