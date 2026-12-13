// De filterbak (FILTER_BAK) nameten: The Heist in Co-op solo, ronde 9c (13 vijanden, een bruine schildbandiet), met en
// zonder de bak en zonder tint, en twee schermafdrukken (aan.png, uit.png) om het beeld te vergelijken.
// Draai eerst python3 -m http.server 8765 in de map van het spel. node tools/filterbak_meet.js [uitmap]
const { chromium } = require('playwright');
const UIT = process.argv[2] || '.';
(async()=>{
  const b = await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const page = await (await b.newContext({viewport:{width:1536,height:702}})).newPage();
  const fouten=[]; page.on('pageerror',e=>fouten.push(String(e)));
  await page.goto('http://127.0.0.1:8765/amir-king-of-africa.html'); await page.waitForTimeout(3000);
  await page.evaluate(()=>{ mpSoloOpen(); mpWijzig(()=>{ pvp.inst.modus='coop'; pvp.inst.kaart='heist'; Object.assign(pvp.inst.coop,{start:2,erbij:1,pauze:5}); }); });
  await page.waitForTimeout(500); await page.evaluate(()=>mpStart());
  for(let i=0;i<60;i++){ if(await page.evaluate(()=>running&&!laadWacht))break; await page.waitForTimeout(500);}
  await page.evaluate(()=>{ godMode=true; heistTrek=()=>HEIST.puzzels.find(p=>p.id==='8f'); pvp.coop.klok=0.2; });
  for(let i=0;i<60;i++){ if(await page.evaluate(()=>pvp.coop.ronde>=1&&kv&&!kv.pauze))break; await page.waitForTimeout(500);}
  await page.evaluate(()=>{ kv.opDak=false; kv.t=1e4; });
  for(let i=0;i<120;i++){ if(await page.evaluate(()=>kv.fase==='staat'))break; await page.waitForTimeout(250);}
  await page.evaluate(()=>{ world = kv.x + 600; kvAlarm(); }); await page.waitForTimeout(2500);
  const fps=async(l)=>{ await page.evaluate(()=>{window.__f=[];const o=klogStap;klogStap=(n,j)=>{__f.push(n)};}); await page.waitForTimeout(5000); const f=await page.evaluate(()=>__f); const d=(f[f.length-1]-f[0])/(f.length-1); console.log(l.padEnd(30),'beeld '+d.toFixed(1)+' ms ('+(1000/d).toFixed(1)+' fps)'); };
  console.log(await page.evaluate(()=>'vijanden '+meterVijanden()+', getint '+schildmannen.filter(s=>s.tint).length));
  await fps('filterbak aan');
  console.log(await page.evaluate(()=>JSON.stringify(filterTel)+' '+Math.round(filterPx*4/1048576)+' MB'));
  await page.evaluate(()=>{ FILTER_BAK.aan=false; }); await fps('filterbak uit');
  await page.evaluate(()=>{ FILTER_BAK.aan=true; for(const s of schildmannen) s.tint=null; }); await fps('zonder tint (ondergrens)');
  // beeldvergelijking: alles bevroren, een beeld met en zonder bak
  await page.evaluate(()=>{ for(const s of schildmannen) if(s.niveau==='makkelijk') s.tint=SCHB_TINT.makkelijk; paused=true; });
  await page.waitForTimeout(500);
  const shot=async(n)=>page.screenshot({path:UIT+'/'+n+'.png'});
  await shot('aan'); await page.evaluate(()=>{ FILTER_BAK.aan=false; }); await page.waitForTimeout(400); await shot('uit');
  console.log('fouten:', fouten.length ? fouten.slice(0,3) : 'geen');
  await b.close();
})();
