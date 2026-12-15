const {chromium}=require('playwright');const fs=require('fs');const TM=JSON.parse(fs.readFileSync(__dirname+'/timing.json','utf8')).seg;
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:405,height:720},deviceScaleFactor:1});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('file://'+__dirname+'/page.html');await p.evaluate(()=>document.fonts.ready);
 const keys=Object.keys(TM),T=keys.reduce((a,k)=>a+TM[k],0);fs.mkdirSync('pv',{recursive:true});
 for(const s of process.argv.slice(2)){const [k,t]=s.split(':');let g=0;for(const x of keys){if(x===k)break;g+=TM[x];}
  await p.evaluate(([k,t,D,g,T])=>window.render(k,t,D,g,T),[k,+t,TM[k],g+ +t,T]);await p.waitForTimeout(150);await p.screenshot({path:`pv/${k}_${t}.png`});}
 await b.close();})();
