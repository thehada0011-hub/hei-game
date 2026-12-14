// 카드 화면(html)을 setT(t)로 움직이며 30fps PNG로 찍어요: node cards.js <html> <query> <출력폴더> <장수>
const { chromium } = require('playwright'); const fs=require('fs');
const [,, html, query, out, nf]=process.argv;
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1920,height:1080}}); fs.mkdirSync(out,{recursive:true});
  await p.goto('file://'+html+(query?'?'+query:'')); await p.waitForTimeout(600);
  for(let i=0;i<+nf;i++){ await p.evaluate(t=>setT(t),i/30); await p.screenshot({path:`${out}/${String(i+1).padStart(4,'0')}.png`}); }
  await b.close(); })();
