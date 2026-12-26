const {chromium}=require('/opt/node22/lib/node_modules/playwright');const http=require('http'),fs=require('fs'),{execFile}=require('child_process');
const mt={html:'text/html',js:'text/javascript',png:'image/png',webp:'image/webp',jpg:'image/jpeg',json:'application/json',css:'text/css'};let n=0;const R='/home/claude/live/',C='/home/claude/pano/cache_live/';fs.mkdirSync(C,{recursive:true});
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]).slice(1)||'index.html';const e=p.split('.').pop();r.setHeader('content-type',mt[e]||'application/octet-stream');
 if(/mp3|ogg|wav|m4a/.test(e)||p.includes('..')){r.statusCode=404;return r.end()}
 if((/^(enemies|items|amir runc|ravijn)\//.test(p)&&!/hyena\/(idle|loop|snuif)/.test(p))||(/^karakters\//.test(p)&&!fs.existsSync(C+p.replace(/\//g,'__')))){r.statusCode=404;return r.end()}
 if(fs.existsSync(R+p)&&fs.statSync(R+p).isFile())return r.end(fs.readFileSync(R+p));const c=C+p.replace(/\//g,'__');if(fs.existsSync(c))return r.end(fs.readFileSync(c));
 execFile('git',['-C','/home/claude/repo','show','refs/live:'+p],{encoding:'buffer',maxBuffer:1e8},(er,o)=>{if(er){r.statusCode=404;return r.end()}n++;fs.writeFileSync(c,o);r.end(o)})}).listen(8141);
const [W,Hh]=[+process.env.W||4300,+process.env.H||864];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader']});const g=await b.newPage({viewport:{width:W,height:Hh}});g.on('pageerror',e=>console.log('ERR',String(e).slice(0,200)));
await g.goto('http://localhost:8141/',{waitUntil:'domcontentloaded',timeout:120000});await g.waitForTimeout(12000);console.log('opgehaald',n);
console.log(await g.evaluate(()=>{try{mpSoloOpen();pvp.inst.modus='coop';pvp.inst.kaart='dye';
 huisMargeStapOud=huisMargeStap;
 const L0=MP_COOP_LEVEL.stad,LV=MP_COOP_LEVEL;
 L0.kramen[0].x=-328;L0.kramen[1].x=-2986;L0.voet[0].x=-136;L0.voet[1].x=-1828;L0.voet[2].x=-3534;LV.wapenrekken[0].x=-2036;
 L0.pleinpoorten=[{x:11300,hek:'dicht'}];L0.voet.push({x:9250,stuk:'kruik'});
 LV.grondSoort=[{van:-4500,tot:-14000,soort:'savanne'}];
 LV.props=LV.props.concat([{x:-4640,k:'acacia_jong',s:1,f:1,v:0},{x:-4450,k:'gras_c',s:1.1,f:0,v:0},{x:-4960,k:'struik_c',s:1,f:0,v:0},{x:-5130,k:'gras_a',s:.9,f:1,v:0}]);
 LV.savGrond=true;GRONDSOORT.breed.savanne=760;LV.dierkooien=[{x:1372,maat:'laag',dier:'hyena',deur:'l'},{x:1712,maat:'hoog',doek:'half',f:1,dier:'hyena',deur:'l'}];
 mpStart();return 'ok '+level.name}catch(e){return e.stack.slice(0,500)}}));
await g.waitForTimeout(6000);
for(let k=0;k<30;k++){await g.waitForTimeout(3000);const q=await g.evaluate(()=>{const v=Object.keys(stadImgs||{});return [v.length,v.filter(k=>!stadKlaar(k)).length,v.filter(k=>!stadKlaar(k)).slice(0,5).join()]});if(k%3==0)console.log(k,q.join(' '),n);if(q[0]&&!q[1])break}
console.log(await g.evaluate(()=>JSON.stringify({x:playerX(),world,CHAR_H,sc:nowScale(),rand:level.randR,klif:level.cliffs,ends:level.ends,iw:innerWidth,ih:innerHeight,c:[...document.querySelectorAll('canvas')].map(c=>[c.id,c.width,c.height])})));
for(const l of (process.env.L||'stad_dag').split(',')){const d=await g.evaluate(async([l,x])=>{try{window.requestAnimationFrame=()=>0;level.view=0.5;level.hpBalk=false;level.rand=false;randAan=()=>false;level.camera=false;camReset();hpBalkAan=()=>false;if(typeof mpHpBalk=="function")mpHpBalk=()=>{};level.rechtsWall=1e6;STAD_STROOK=false;
 const bgi=new Image();bgi.src='achter_tmp.png';await bgi.decode();stadAchter=()=>{ctx.drawImage(bgi,0,0,W,H)};huisMargeStap=()=>{};drawVoorgrond=()=>{};level.lagen=l;level.spawns=[];if(x!=null)world=x;let t=performance.now();for(let i=0;i<14;i++){t+=33;if(x!=null){world=x;camEase=x}loop(t);if(i%10==0)await new Promise(r=>setTimeout(r,100))}t+=33;if(x!=null){world=x;camEase=x}loop(t);if(x!=null){for(let i=0;i<3;i++){camEase=x;world=x+16000;loop(t)}};const c=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0];return c.toDataURL('image/png')}catch(e){return e.stack}},[l,process.env.X?+process.env.X:null]);
 if(d.startsWith('data'))fs.writeFileSync('court_'+l+(process.env.X||'')+'.png',Buffer.from(d.split(',')[1],'base64'));else console.log(d.slice(0,400))}
console.log(await g.evaluate(()=>JSON.stringify({x:playerX(),world})));await b.close();srv.close();process.exit()})()
