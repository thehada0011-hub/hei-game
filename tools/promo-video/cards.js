const { chromium } = require('playwright'); const fs=require('fs');
const [,, kind, bg, out, nf, ...rest]=process.argv; const extra=rest[0]||'';
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1920,height:1080}});
  fs.mkdirSync(out,{recursive:true});
  if(kind==='card'){ await p.goto(`file://'+__dirname+'/card.html?bg=${encodeURIComponent('file://'+bg)}${extra}`); await p.waitForTimeout(500);
    for(let i=0;i<+nf;i++){ await p.evaluate(t=>setT(t),i/30); await p.screenshot({path:`${out}/${String(i+1).padStart(4,'0')}.png`}); } }
  else { const caps=JSON.parse(fs.readFileSync(bg,'utf8')); for(const [k,c] of Object.entries(caps)){ await p.goto(`file://'+__dirname+'/cap.html?n=${encodeURIComponent(c.n)}&t=${encodeURIComponent(c.t)}${c.y?'&y='+c.y:''}`); await p.waitForTimeout(200); await p.screenshot({path:`${out}/${k}.png`,omitBackground:true}); } }
  await b.close(); })();
