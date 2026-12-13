const {open,closeAll}=require('./lib')
;(async()=>{
const {page:p,b,errs}=await open(process.argv[2] || 'qa.html',{hash:'#maps'})
try{await closeAll(p);console.log(await p.evaluate(()=>{
const s=Game.S,tests=[]
function ok(c,m){if(!c)throw Error(m);tests.push(m)}
ok(!BAL.worldPackOn&&BAL.mapsOn,'switch')
ok(Game.cost('minion')===0&&Game.buy('minion',1)&&Game.cost('minion')>0,'free')
s.attend={day:'2020-01-01',streak:5};ok(Game.attend()&&s.attend.streak===6&&!Game.attend(),'attendance')
s.last=Date.now()-8*3600000;s.offPaid=0;s.awayAt=0;s.offPend=null
const o=Game.offline(),t=s.offPend,v=s.souls
ok(o.secs===14400&&Math.abs(o.amt-Game.incomePerSec(true)*2880)<0.01,'4h 20%')
ok(Game.claimOffline(t,true)&&!Game.claimOffline(t,true)&&Math.abs(v+o.amt*2-s.souls)<.001,'double only once')
s.upg.ledger=40;ok(Game.offHours()===12,'12h')
let checks=0
for(let r=0;r<=6;r++)for(let rank=0;rank<9;rank++){
s.rank=rank;s.reborn=r;
for(let w=0;w<6;w++)for(let i=0;i<9;i++){
if(Game.mapCan(w,i)!==(r>w||r===w&&rank>=i))throw Error([r,rank,w,i].join('/'));checks++}}
ok(checks===3402,'3402 map locks')
return tests
}))}finally{console.log(errs);await b.close()}
})()
