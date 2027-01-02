// De bestanden van het spel (notities/windows.md). Naast het programma staat een pak: spel.bin (bestanden achter elkaar) en lijst.json.
// Wat daar niet in zit (bij de kleine zip bijna alles) en elke update komt van de site, in de map van de speler: bij.bin, met bij.json
// (waar wat staat) en zo nodig een nieuwere lijst.json. De nieuwste lijst telt; een bestand zoeken we op zijn hash, in allebei.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');

const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json', css: 'text/css', png: 'image/png',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', mp3: 'audio/mpeg', wav: 'audio/wav', webm: 'video/webm',
  woff2: 'font/woff2', txt: 'text/plain; charset=utf-8', webmanifest: 'application/manifest+json' };
const PAD = /^[A-Za-z0-9_][^\\:*?"<>|]*$/, HASH = /^[0-9a-f]{20}$/;   // uit een lijst van het net nemen we alleen gewone paden en echte hashes aan
const TEGELIJK = 32, BEWAAR = 2000, GEDULD = 30000;                    // zoveel bestanden tegelijk ophalen, en om de zoveel ms bij.json bijwerken
const GENOEG = 0.98;                                   // de eerste keer: met zoveel van de bestanden kan het spel aan, de rest komt via het vangnet
const hashVan = buf => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 20);

function lijstGoed(l){
  return !!l && typeof l.tijd === 'string' && !isNaN(Date.parse(l.tijd)) && typeof l.som === 'string' && !!l.bestanden && !!l.bestanden['index.html'] &&
    Object.entries(l.bestanden).every(([p, v]) => PAD.test(p) && !p.split('/').includes('..') && Array.isArray(v) && HASH.test(v[0]) && v[1] >= 0 && (v[2] === undefined || (PAD.test(v[2]) && !v[2].split('/').includes('..'))));
}

class Opslag {
  // pakMap: waar spel.bin staat; eigenMap: de map van de speler; site: waar updates vandaan komen; haal: fetch
  constructor(pakMap, eigenMap, site, haal){
    this.eigen = path.join(eigenMap, 'spel'); this.site = site; this.haal = haal;
    this.pak = JSON.parse(fs.readFileSync(path.join(pakMap, 'lijst.json'), 'utf8'));
    this.bin = fs.openSync(path.join(pakMap, 'spel.bin'), 'r');
    fs.mkdirSync(this.eigen, { recursive: true });
    this.bijPad = path.join(this.eigen, 'bij.bin'); this.bijPlek = {}; this.eind = 0;
    try {
      const b = JSON.parse(fs.readFileSync(path.join(this.eigen, 'bij.json'), 'utf8')), maat = fs.statSync(this.bijPad).size;
      for (const [h, q] of Object.entries(b)) if (HASH.test(h) && q[0] + q[1] <= maat){ this.bijPlek[h] = q; this.eind = Math.max(this.eind, q[0] + q[1]); }
    } catch (e) {}
    this.bij = fs.openSync(this.bijPad, fs.existsSync(this.bijPad) ? 'r+' : 'w+');
    this.lijst = this.pak; this.nieuw = null; this.bezig = false; this.gemist = new Set();
    try {
      const l = JSON.parse(fs.readFileSync(path.join(this.eigen, 'lijst.json'), 'utf8'));
      if (lijstGoed(l) && Date.parse(l.tijd) > Date.parse(this.pak.tijd) && this.genoeg(l)) this.lijst = l;   // een nieuwer programma gaat voor een oude update
    } catch (e) {}
  }
  staatEr(h){ return !!(this.pak.plek[h] || this.bijPlek[h]); }
  genoeg(l = this.lijst){ const v = Object.values(l.bestanden); return v.filter(q => this.staatEr(q[0])).length >= v.length * GENOEG; }
  async lees(pad){
    const v = this.lijst.bestanden[pad]; if (!v) return null;
    const p = this.pak.plek[v[0]], q = p || this.bijPlek[v[0]]; if (!q) return null;
    const buf = Buffer.allocUnsafe(q[1]);
    if (q[1]) await new Promise((ok, mis) => fs.read(p ? this.bin : this.bij, buf, 0, q[1], q[0], (e, n) => e || n !== q[1] ? mis(e || new Error('kort')) : ok()));
    return buf;
  }
  // het antwoord op een vraag van de pagina; met Range, want een <audio> spoelt daarmee
  async antwoord(verzoek){
    const pad = decodeURIComponent(new URL(verzoek.url).pathname).replace(/^\/+/, '') || 'index.html';
    let buf = null;
    try { buf = await this.lees(pad); } catch (e) {}
    if (!buf) buf = await this.vangnet(pad);
    if (!buf) return new Response('', { status: 404 });
    const kop = { 'Content-Type': TYPES[path.extname(pad).slice(1).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
    const r = /^bytes=(\d+)-(\d*)$/.exec(verzoek.headers.get('range') || '');
    if (r && +r[1] < buf.length){
      const van = +r[1], tot = Math.min(r[2] ? +r[2] : buf.length - 1, buf.length - 1);
      return new Response(buf.subarray(van, tot + 1), { status: 206, headers: { ...kop, 'Content-Range': `bytes ${van}-${tot}/${buf.length}`, 'Content-Length': String(tot + 1 - van) } });
    }
    return new Response(buf, { headers: { ...kop, 'Content-Length': String(buf.length) } });
  }
  // staat een plaatje of geluid toch niet in het pak, dan van de site (en onthouden dat hij ontbrak, voor de test)
  async vangnet(pad){
    if (!/^(karakters|enemies|design|items|klein|snij|sounds|music|ravijn|amir runc)\/.+\.\w+$/.test(pad) || pad.split('/').includes('..')) return null;
    this.gemist.add(pad);
    if (!this.site) return null;
    try { const r = await this.haal(this.site + pad.split('/').map(encodeURIComponent).join('/')); return r.ok ? Buffer.from(await r.arrayBuffer()) : null; }
    catch (e) { return null; }
  }
  // is er een nieuwere versie? Dan hoeveel er te halen is: alleen wat we nog niet hebben
  async kijk(){
    const r = await this.haal(this.site + 'app/lijst.json', { cache: 'no-store' });
    if (!r.ok) throw new Error('lijst ' + r.status);
    const l = await r.json();
    if (!lijstGoed(l)) throw new Error('lijst klopt niet');
    if (l.som === this.lijst.som || Date.parse(l.tijd) <= Date.parse(this.lijst.tijd)){ this.nieuw = null; return { nieuw: false, bytes: 0 }; }
    this.nieuw = l;
    return { nieuw: true, bytes: this.mist(l).reduce((n, v) => n + v[1], 0) };
  }
  mist(l){ const m = new Map(); for (const [p, v] of Object.entries(l.bestanden)) if (!this.staatEr(v[0])) m.set(v[0], [v[0], v[1], v[2] || p]); return [...m.values()]; }
  bewaar(){ const doel = path.join(this.eigen, 'bij.json'); fs.fsyncSync(this.bij); fs.writeFileSync(doel + '.deel', JSON.stringify(this.bijPlek)); fs.renameSync(doel + '.deel', doel); }
  // de bestanden uit rij ophalen en nakijken. Geeft terug wat niet lukte. Valt het weg, dan gaat hij de volgende keer verder
  async haalRij(rij, voortgang, streng){
    const totaal = rij.reduce((n, v) => n + v[1], 0) || 1, mislukt = []; let klaar = 0, laatst = Date.now(), opRij = 0, fout = null;
    rij = rij.slice();
    const werk = async () => {
      for (let v; !fout && (v = rij.shift());){
        const [h, maat, pad] = v; let buf = null;
        for (let keer = 0; keer < 3 && !buf && !fout; keer++) try {
          if (keer) await new Promise(r => setTimeout(r, 700 * keer));
          const r = await this.haal(this.site + pad.split('/').map(encodeURIComponent).join('/') + '?h=' + h, { cache: 'no-store', signal: AbortSignal.timeout(GEDULD + Math.round(maat / 20)) });   // een verbinding die stilvalt telt als mislukt
          const b = r.ok ? Buffer.from(await r.arrayBuffer()) : null;
          if (b && hashVan(b) === h) buf = b; else if (r.ok || r.status === 404) keer++;   // een ander bestand dan verwacht: hooguit nog een keer
        } catch (e) {}
        if (!buf){
          mislukt.push(pad);
          if (streng || ++opRij > 60) fout = new Error('mist ' + pad);          // het internet is weg, of de update klopt niet
          continue;
        }
        opRij = 0;
        try { const waar = this.eind; this.eind += buf.length; await new Promise((ok, mis) => fs.write(this.bij, buf, 0, buf.length, waar, (e, n) => e || n !== buf.length ? mis(e || new Error('kort')) : ok())); this.bijPlek[h] = [waar, buf.length]; }
        catch (e){ fout = e; continue; }                                      // de schijf is vol
        klaar += maat; voortgang(klaar / totaal, totaal);
        if (Date.now() - laatst > BEWAAR){ laatst = Date.now(); this.bewaar(); }
      }
    };
    await Promise.all(Array.from({ length: TEGELIJK }, werk));
    this.bewaar();
    this.laatst = { mislukt: mislukt.length, eerste: mislukt.slice(0, 8), fout: fout && fout.message };
    if (fout) throw fout;
    return mislukt;
  }
  async zetLijst(l){ const doel = path.join(this.eigen, 'lijst.json'); await fs.promises.writeFile(doel + '.deel', JSON.stringify(l)); await fs.promises.rename(doel + '.deel', doel); }
  async haalNieuw(voortgang){
    if (!this.nieuw || this.bezig) throw new Error('niets te halen');
    this.bezig = true;
    try { await this.haalRij(this.mist(this.nieuw), voortgang, true); await this.zetLijst(this.nieuw); } finally { this.bezig = false; }
  }
  // de eerste keer, met de kleine zip: meteen de nieuwste versie als de site er een heeft, anders de versie van de zip
  async begin(voortgang){
    if (this.bezig) throw new Error('bezig');
    this.bezig = true;
    try {
      try { await this.kijk(); } catch (e) {}
      const l = this.nieuw || this.lijst, mislukt = await this.haalRij(this.mist(l), voortgang, false);
      if (mislukt.length) console.log('niet opgehaald: ' + mislukt.length + ', ' + mislukt.slice(0, 5).join(', '));
      if (!this.genoeg(l)) throw new Error('te weinig');
      if (l !== this.lijst){ await this.zetLijst(l); this.lijst = l; } this.nieuw = null;
    } finally { this.bezig = false; }
  }
  // bij de start: gebruikt de helft van bij.bin niemand meer (oude updates), dan schuiven we wat nog telt bij elkaar
  ruimOp(){
    const nodig = new Set(Object.values(this.lijst.bestanden).map(v => v[0])), houd = Object.entries(this.bijPlek).filter(([h]) => nodig.has(h) && !this.pak.plek[h]).sort((a, b) => a[1][0] - b[1][0]);
    const maat = houd.reduce((n, [, q]) => n + q[1], 0);
    if (!houd.length || this.eind - maat < Math.max(maat, 3e8)) return;
    const nieuw = this.bijPad + '.nieuw', fd = fs.openSync(nieuw, 'w'), plek = {}; let waar = 0;
    try {
      for (const [h, q] of houd){ const b = Buffer.allocUnsafe(q[1]); fs.readSync(this.bij, b, 0, q[1], q[0]); fs.writeSync(fd, b, 0, q[1], waar); plek[h] = [waar, q[1]]; waar += q[1]; }
      fs.closeSync(fd); fs.closeSync(this.bij); fs.rmSync(path.join(this.eigen, 'bij.json'), { force: true });
      fs.renameSync(nieuw, this.bijPad); this.bij = fs.openSync(this.bijPad, 'r+'); this.bijPlek = plek; this.eind = waar; this.bewaar();
    } catch (e){ console.log('opruimen lukte niet: ' + e.message); }
  }
}
module.exports = { Opslag, lijstGoed, hashVan };
