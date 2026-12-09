// [복원] 23편 녹화 스크립트 (서버 대화 기록에서 꺼냄, 최종 수정 반영). lib.js 와 같은 폴더에서 실행.
const {chromium,fs,M,open}=require('./lib.js');
const meta={R:{}};const save=()=>fs.writeFileSync(M+'meta.json',JSON.stringify(meta));
async function seq(p,name,maxSec,each){const d=M+'seq/'+name;fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true});let n=0;
 for(let i=0;i<maxSec*30;i++){const r=each?await each(i):0;if(r==='stop')break;await p.clock.runFor(1000/30);await p.screenshot({path:d+'/'+String(n).padStart(3,'0')+'.jpg',type:'jpeg',quality:86});n++;}meta[name]=n;console.log(name,n);}
const rect=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height];},sel);
(async()=>{const b=await chromium.launch();
 let p=await open(b,{time:'2026-12-09T14:00:00+09:00'});
 await p.evaluate(()=>{const s=Game.S;s.rank=3;s.snowOff=true;s.jade=1000;s.tickets=0;Game.apply();Game.save();
  Board.mails=async()=>[{id:'m1000',title:'🎉 1,000명 돌파 기념 선물!',body:'저승사자 키우기가 1,000명을 넘었어요! 함께해 주신 차사님들께 감사의 마음을 담아 선물을 보내드려요.',jade:500,tickets:100,hours:3,at:Date.now()-60e3,until:Date.now()+7*864e5,to:'all'}];});
 await p.clock.runFor(1500);
 await seq(p,'map',7);
 // 우편함
 await p.evaluate(()=>UI._mail());await p.clock.runFor(200);
 await seq(p,'mailo',1.2);
 meta.R.mg=await rect(p,'[data-mg]');meta.R.row=await rect(p,'.ml-row');
 await p.screenshot({path:M+'still/mail.png'});
 await seq(p,'claim',4,async i=>{if(i===20)await p.evaluate(()=>document.querySelector('[data-mg]').click());if(i===22){meta.R.got=await rect(p,'#modal.on .got, #modal.on');}});
 await p.evaluate(()=>{const m=document.querySelector('#modal');m.classList.remove('on');m.innerHTML='';});
 // 소환: 신규처럼 소환권 500장
 await p.evaluate(()=>{const s=Game.S;s.tickets=500;s.pity=0;s.jade=500;Game.save();document.querySelector('[data-tab=pet]').click();});await p.clock.runFor(600);
 await p.evaluate(()=>{const g=document.querySelector('.gacha.pbox');if(g)g.scrollIntoView({block:'center'});});await p.clock.runFor(300);
 meta.R.gd=await rect(p,'.gacha .gd');meta.R.t10=await rect(p,'[data-pull="ticket10"]');meta.R.gbox=await rect(p,'.gacha.pbox');
 await seq(p,'gbox',1.5);
 await p.evaluate(()=>{window.__R={};['SS','SSS','SSSS'].forEach(g=>{__R[g]=PET_GRADES[g].rate;PET_GRADES[g].rate=0;});});
 await seq(p,'pull1',4.5,async i=>{if(i===8)await p.evaluate(()=>document.querySelector('[data-pull="ticket10"]').click());});
 meta.R.ten=await rect(p,'#gs-ten');
 // 490번 뽑은 뒤 → 천장
 await p.evaluate(()=>{Object.keys(__R).forEach(g=>PET_GRADES[g].rate=__R[g]);const s=Game.S;s.pity=490;s.tickets=10;Game.save();});
 await seq(p,'pull2',6,async i=>{if(i===6)await p.evaluate(()=>document.getElementById('gs-ten').click());});
 meta.best2=await p.evaluate(()=>[...document.querySelectorAll('.gs-card')].map(c=>c.className).join('|'));
 save();console.log(p.errs.slice(0,3));await b.close();})();
