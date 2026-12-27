const {chromium}=require('playwright');const [,,mode,...r]=process.argv;
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log(String(e)));
await p.goto('file://'+__dirname+'/index.html');await p.evaluate(()=>document.fonts.ready);const dec=()=>p.evaluate(()=>Promise.all([...document.images].filter(i=>i.getAttribute('src')&&i.offsetParent).map(i=>i.decode())));
if(mode=='t'){for(const t of r){await p.evaluate(t=>render(t),+t);await dec();await p.screenshot({path:`t/${(+t).toFixed(1).padStart(5,'0')}.jpg`,type:'jpeg',quality:85})}}
else{const w=+r[0],n=+r[1],F=Math.round(require('./cues.json').DUR*30);for(let i=w;i<F;i+=n){await p.evaluate(t=>render(t),i/30);await dec();await p.screenshot({path:`f/${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:95})}}
await br.close()})()
