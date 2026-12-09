const {chromium}=require('playwright');const fs=require('fs');const M=__dirname+'/media/';
const STUB=()=>{
 const N=[['u1','저승차사','m',8,3,99],['u2','검은갓','f',8,2,97],['u3','혼불지기','m',8,1,95],['u4','달빛차사','f',7,1,92],['u5','명부서기','m',7,0,90],['u6','붉은도포','f',7,0,88],['u7','야행귀','m',6,0,85],['u8','저승꽃','f',6,0,83],['u9','삼도천뱃사공','m',6,0,80],['u10','망자수집가','f',5,0,78]];
 const base=N.map(([id,name,kind,rank,rb,lv],i)=>({id,name,kind,rank,rb,lv,pt:(420-i*31)*3600+1200,dc:''}));
 window.__CH={u2:['wt1','wc2'],u1:['ww2'],u3:['wt2'],u4:['ww3'],u5:['wc3'],u6:['wt3']};window.__CH.me=['wc1','ww1'];
 Board.online=()=>true;Board.myId=()=>'me';Board.checkOwner=async()=>false;Board.isOwner=()=>false;Board.canMail=()=>true;Board.friends=async()=>[];
 Board.champOf=id=>(window.__CH[id]||[]).slice();
 Board.top=async by=>({rows:base.map(r=>Object.assign({},r)),my:214,total:1287});
 const me=()=>{const s=Game.S;return {id:'me',me:true,name:s.name,kind:s.kind,rank:s.rank,rb:s.reborn||0,lv:Game.level(),dc:''};};
 Board.weekTop=async by=>{const W={wc:[['me',87],['u2',81],['u5',76],['u7',70],['u9',64],['u3',61],['u8',55],['u10',49],['u4',44],['u6',40]],ww:[['me',412],['u1',388],['u4',351],['u2',320],['u8',290],['u6',268],['u3',240],['u9',212],['u5',190],['u10',171]],wt:[['u2',30,1342],['u3',30,1498],['u6',28,1610],['me',27,1388],['u1',26,1502],['u5',24,1290],['u4',22,1450],['u8',20,1100],['u7',18,990],['u9',15,800]]}[by];
  return {rows:W.map(([id,v,t])=>{const r=id==='me'?me():Object.assign({},base.find(x=>x.id===id));if(by==='wt'){r.tf=v;r.tt=t;}else r[by]=v;return r;}),my:by==='wt'?4:1,total:1287};};
 Board.office=async id=>{const r=base.find(x=>x.id===id);return Object.assign({},r,{score:2480,likes:37,notes:[],likedToday:false});};
 Board.mails=async()=>[{id:'mw_ww',title:'🏆 주간 원귀 사냥 1위 보상',body:'지난주 주간 원귀 사냥 1위 (412마리)! 다음 순위 보상까지 칭호와 혼 수확량 보너스가 적용돼요.',jade:50,tickets:8,at:Date.now()-2*3600e3,until:Date.now()+13*864e5,to:'all'},{id:'mw_wc',title:'🏆 주간 콤보 1위 보상',body:'지난주 주간 콤보 1위 (87콤보)!',jade:50,tickets:8,at:Date.now()-2*3600e3+1000,until:Date.now()+13*864e5,to:'all'},{id:'mw_j',title:'🏮 주간 순위 참여 보상',body:'지난주 주간 순위에 참여해 주셔서 고마워요!',jade:10,tickets:1,at:Date.now()-2*3600e3+2000,until:Date.now()+13*864e5,to:'all'}];
};
async function open(b,opt={}){const p=await b.newPage({viewport:{width:405,height:720},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.errs=errs;
 await p.clock.install({time:Date.parse(opt.time||'2026-12-09T21:00:00+09:00')});
 await p.addInitScript(()=>{localStorage.setItem('reaper_lang','ko');localStorage.setItem('t109_tp','0');document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='#tp,#toasts{display:none!important}';document.head.appendChild(s);});});
 await p.goto('file://'+__dirname+'/'+(opt.old?'old':'new')+'.html#reset');for(let i=0;i<24;i++){await p.clock.runFor(250);await p.waitForTimeout(20);}
 await p.evaluate(()=>{document.querySelectorAll('body > button').forEach(x=>{if(/테스트/.test(x.textContent))x.remove();});const m=document.querySelector('#modal');m.classList.remove('on');m.innerHTML='';const s=Game.S;s.rank=6;s.reborn=0;s.snowOff=true;s.rmGuide={rooms:1,riddle:1};Game.save();Game.apply&&Game.apply();});
 await p.evaluate(STUB);await p.clock.runFor(800);return p;}
const clr=p=>p.evaluate(()=>{const m=document.querySelector('#modal');m.classList.remove('on');m.innerHTML='';});
async function rec(p,name,sec,each,meta){const d=M+'seq/'+name;fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true});const n=Math.round(sec*30);
 for(let i=0;i<n;i++){if(each)await each(i);await p.clock.runFor(1000/30);await p.screenshot({path:d+'/'+String(i).padStart(3,'0')+'.jpg',type:'jpeg',quality:86});}meta[name]=n;console.log(name,n);}
module.exports={chromium,fs,M,open,clr,rec};
