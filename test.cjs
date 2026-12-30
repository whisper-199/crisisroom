const assert=require('node:assert/strict'),E=require('./dist/engine.js');let count=0;
for(const sc of E.scenarios){let s=E.initial(sc.id);assert.equal(s.turn,0);count++;let base=s;for(let i=0;i<4;i++)base=E.apply(base,'monitor');assert.equal(E.metrics(base).net,0);assert.equal(base.served,base.baselineServed);count+=2;assert.throws(()=>E.apply(base,'monitor'));count++;let p=s;for(let i=0;i<4;i++)p=E.apply(p,'reserve');assert.equal(p.turn,4);assert.ok(p.served>base.served);assert.ok(p.served<=4000);assert.equal(E.metrics(p).remaining,sc.budget-36000);assert.equal(E.metrics(p).net,E.metrics(p).improvement-p.spend);count+=5;let a=E.apply(E.apply(s,'partners'),'partners');assert.throws(()=>E.apply(a,'partners'));count++;}console.log(count+' model checks passed');
const C=require('./dist/camera.js');let camera=C.initial();for(let i=0;i<4;i++)camera=C.rotate(camera,1);assert.deepEqual(camera,C.initial());assert.equal(C.rotate(camera,-1).quarter,3);assert.equal(C.zoom(camera,10).zoom,1.6);assert.equal(C.zoom(camera,-10).zoom,.8);for(let q=0;q<4;q++){assert.deepEqual(C.project(8.5,6.5,0,q,12,400,300),[200,165]);assert.ok(C.project(8,7,40,q,12,400,300)[1]<C.project(8,7,0,q,12,400,300)[1])}console.log('12 camera checks passed')
const G=require('./dist/campaign.js');
let p=G.fresh(),passes=0,pathCount=0,prior=Infinity;
assert.equal(G.unlocked(p,'port'),true);assert.equal(G.unlocked(p,'power'),false);
assert.throws(()=>G.record(p,'power',['reserve','reserve','reserve','reserve']));
let failure=Array(4).fill('monitor');assert.equal(G.result(G.replay('port',failure)).passed,false);assert.deepEqual(G.record(p,'port',failure),p);
for(const sc of E.scenarios){
  let routes=[];function walk(s,moves){if(s.turn===4){routes.push({moves,r:G.result(s)});return}for(const a of E.actions){try{walk(E.apply(s,a.id),[...moves,a.id])}catch(e){if(e.message!=='Unavailable response')throw e}}}walk(E.initial(sc.id),[]);pathCount+=routes.length;
  const winners=routes.filter(x=>x.r.passed).sort((a,b)=>b.r.stars-a.r.stars||b.r.score-a.r.score);
  assert.ok(winners.length>0);assert.ok(winners[0].r.stars===3);assert.ok(winners.length<prior);prior=winners.length;
  assert.ok(G.unlocked(p,sc.id));p=G.record(p,sc.id,winners[0].moves);passes++;
  assert.deepEqual(G.record(p,sc.id,winners.at(-1).moves),p);
  assert.deepEqual(G.restore(JSON.stringify(p)).records,p.records);
}
assert.equal(passes,5);assert.equal(G.totals(p).stars,15);assert.equal(G.totals(p).rank,'Executive');
p.active={id:'cascade',moves:['reroute','reserve']};
assert.deepEqual(G.restore(JSON.stringify(p)),p);
assert.deepEqual(G.restore('not valid'),G.fresh());
assert.equal(G.restore(JSON.stringify({records:{cascade:['reroute','reroute','reserve','reserve']},active:{id:'cascade',moves:[]}})).active.id,'port');
assert.equal(G.restore(JSON.stringify({records:{},active:{id:'port',moves:['partners','partners','partners']}})).active.moves.length,0);
console.log('Campaign progression, three-star attainability, difficulty, persistence, failed and locked mission checks passed; enumerated '+pathCount+' legal paths.');
