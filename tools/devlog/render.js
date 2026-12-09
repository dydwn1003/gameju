const {chromium}=require('playwright');const fs=require('fs');const TM=JSON.parse(fs.readFileSync(__dirname+'/timing.json','utf8')).seg;
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:405,height:720},deviceScaleFactor:1080/405});
 await p.goto('file://'+__dirname+'/page.html');await p.evaluate(()=>document.fonts.ready);
 const out=__dirname+'/frames';const only=process.env.ONLY?process.env.ONLY.split(','):null;if(!only){fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);}
 const keys=Object.keys(TM),T=keys.reduce((a,k)=>a+TM[k],0);let g=0,f=0;
 for(const k of keys){const D=TM[k],n=Math.round(D*30);for(let i=0;i<n;i++){const t=i/30;if(!only||only.includes(k)){await p.evaluate(([k,t,D,g,T])=>window.render(k,t,D,g,T),[k,t,D,g+t,T]);await p.evaluate(()=>Promise.all([...document.images].map(im=>im.complete&&im.naturalWidth?(im.decode?im.decode().catch(()=>{}):0):new Promise(r=>{im.onload=()=>r();im.onerror=()=>r();setTimeout(r,3000);}))));await p.screenshot({path:out+'/'+String(f).padStart(5,'0')+'.jpg',type:'jpeg',quality:90});}f++;}g+=D;}
 console.log('frames',f);await b.close();})();
// 공통: 테스트 페이지 열기 + 예시 순위 데이터
