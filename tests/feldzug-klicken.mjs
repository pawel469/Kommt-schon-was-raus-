// Feldzug im echten Browser: verschlossene Kapitel, Geschichte lesen, gewinnen, nächstes Kapitel wird frei
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright'); import assert from 'node:assert/strict';
const fehler=[];
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
await Promise.all([['pc',{viewport:{width:1000,height:700}}],['handy',{viewport:{width:390,height:844},hasTouch:true,isMobile:true}],['quer',{viewport:{width:844,height:390},hasTouch:true,isMobile:true}]].map(async([n,o])=>{
 const p=await(await br.newContext(o)).newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>fehler.push(e.stack));
 await p.addInitScript(()=>localStorage.getItem('grenzstein.einst')??localStorage.setItem('grenzstein.einst',JSON.stringify({ton:false,musik:false,guete:'niedrig',hilfe:true})));
 await p.goto('file://'+process.cwd()+'/dist/index.html?pruefen');
 await p.click('[data-s=feldzug]'); assert.ok(await p.locator('[data-s="kapitel:1"]').isDisabled());
 await p.click('[data-s="kapitel:0"]'); await p.click('[data-s="los:0"]'); await p.waitForFunction(()=>window.spiel); await p.waitForTimeout(500);
 await p.evaluate(()=>{for(let i=0;i<90;i++)window.spiel.takt();});
 await p.evaluate(()=>window.spiel.knopf('tafel:ziel'));
 await p.evaluate(()=>{const s=window.spiel;s.w.voelker[0].ki={stufe:2,naechst:20,angriff:0,welle:0,ziel:0,merk:{}};s.pause=true;for(let i=0;i<9000&&s.w.sieger<0;i++){s.w.schritt();s.w.ereignisse.length=0;}s.takt();}); await p.waitForSelector('[data-s="kapitel:1"]');
 await p.click('[data-s="kapitel:1"]'); await p.click('[data-s=feldzug]'); assert.ok(!await p.locator('[data-s="kapitel:1"]').isDisabled());
}));
await br.close(); assert.deepEqual(fehler,[]); console.log('Feldzug in Ordnung');
