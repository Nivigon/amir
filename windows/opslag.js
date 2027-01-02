// De bestanden van het spel (notities/windows.md). Het pak staat naast het programma: spel.bin (alle bestanden achter elkaar) en
// lijst.json. Een update komt ernaast, in de map van de speler: bestanden/<hash> en een nieuwe lijst.json. De nieuwste lijst telt;
// een bestand zoeken we op zijn hash, eerst in het pak en dan bij de updates.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');

const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json', css: 'text/css', png: 'image/png',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', mp3: 'audio/mpeg', wav: 'audio/wav', webm: 'video/webm',
  woff2: 'font/woff2', txt: 'text/plain; charset=utf-8', webmanifest: 'application/manifest+json' };
const PAD = /^[A-Za-z0-9_][^\\:*?"<>|]*$/, HASH = /^[0-9a-f]{20}$/;   // uit een lijst van het net nemen we alleen gewone paden en echte hashes aan
const TEGELIJK = 12;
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
    this.lijst = this.pak; this.nieuw = null; this.bezig = false; this.gemist = new Set();
    try {
      const l = JSON.parse(fs.readFileSync(path.join(this.eigen, 'lijst.json'), 'utf8'));
      if (lijstGoed(l) && Date.parse(l.tijd) > Date.parse(this.pak.tijd) && this.compleet(l)) this.lijst = l;   // een nieuwer programma gaat voor een oude update
    } catch (e) {}
  }
  los(h){ return path.join(this.eigen, 'bestanden', h); }
  staatEr(h, maat){ if (this.pak.plek[h]) return true; try { return fs.statSync(this.los(h)).size === maat; } catch (e) { return false; } }
  compleet(l){ return Object.values(l.bestanden).every(v => this.staatEr(v[0], v[1])); }
  async lees(pad){
    const v = this.lijst.bestanden[pad]; if (!v) return null;
    const q = this.pak.plek[v[0]];
    if (!q) return fs.promises.readFile(this.los(v[0]));
    const buf = Buffer.allocUnsafe(q[1]);
    await new Promise((ok, mis) => q[1] ? fs.read(this.bin, buf, 0, q[1], q[0], (e, n) => e || n !== q[1] ? mis(e || new Error('kort')) : ok()) : ok());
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
  mist(l){ const m = new Map(); for (const [p, v] of Object.entries(l.bestanden)) if (!this.staatEr(v[0], v[1])) m.set(v[0], [v[0], v[1], v[2] || p]); return [...m.values()]; }
  // alles ophalen en nakijken, en pas als alles er is de nieuwe lijst neerzetten. Valt het weg, dan gaat hij de volgende keer verder
  async haalNieuw(voortgang){
    if (!this.nieuw || this.bezig) throw new Error('niets te halen');
    this.bezig = true;
    try {
      const l = this.nieuw, rij = this.mist(l), totaal = rij.reduce((n, v) => n + v[1], 0) || 1; let klaar = 0;
      await fs.promises.mkdir(path.join(this.eigen, 'bestanden'), { recursive: true });
      const werk = async () => {
        for (let v; (v = rij.shift());){
          const [h, maat, pad] = v; let buf = null;
          for (let keer = 0; keer < 3 && !buf; keer++) try {
            const r = await this.haal(this.site + pad.split('/').map(encodeURIComponent).join('/') + '?h=' + h, { cache: 'no-store' });
            const b = r.ok ? Buffer.from(await r.arrayBuffer()) : null;
            if (b && hashVan(b) === h) buf = b;
          } catch (e) {}
          if (!buf){ rij.length = 0; throw new Error('mist ' + pad); }
          await fs.promises.writeFile(this.los(h) + '.deel', buf); await fs.promises.rename(this.los(h) + '.deel', this.los(h));
          klaar += maat; voortgang(klaar / totaal);
        }
      };
      await Promise.all(Array.from({ length: TEGELIJK }, werk));
      if (!this.compleet(l)) throw new Error('niet compleet');
      const doel = path.join(this.eigen, 'lijst.json');
      await fs.promises.writeFile(doel + '.deel', JSON.stringify(l)); await fs.promises.rename(doel + '.deel', doel);
    } finally { this.bezig = false; }
  }
  // bij de start: losse bestanden van een vorige update die niemand meer gebruikt
  ruimOp(){
    const nodig = new Set(Object.values(this.lijst.bestanden).map(v => v[0]));
    try { for (const f of fs.readdirSync(path.join(this.eigen, 'bestanden'))) if (!nodig.has(f)) fs.unlinkSync(this.los(f)); } catch (e) {}
  }
}
module.exports = { Opslag, lijstGoed, hashVan };
