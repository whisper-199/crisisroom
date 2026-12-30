(function(root){
const E=typeof module!=='undefined'?require('./engine.js'):root.Crisis;
const KEY='crisisroom-campaign-v1';
const fresh=()=>({records:{},active:{id:E.scenarios[0].id,moves:[]}});
function replay(id,moves){if(!E.scenarios.some(s=>s.id===id)||!Array.isArray(moves)||moves.length>4)throw Error('Invalid mission');return moves.reduce((s,a)=>E.apply(s,a),E.initial(id))}
function result(s){const sc=E.scenarios.find(x=>x.id===s.scenario),m=E.metrics(s),passed=s.turn===4&&m.service>=sc.target&&m.net>0,stars=passed?Math.min(3,1+m.service-sc.target):0;return {passed,stars,score:s.turn===4?m.service*100+Math.max(0,Math.round(m.net/1000)):0,...m}}
function unlocked(p,id){const i=E.scenarios.findIndex(s=>s.id===id);return i>=0&&E.scenarios.slice(0,i).every(sc=>!!p.records[sc.id])}
function record(p,id,moves){if(!unlocked(p,id))throw Error('Mission locked');const r=result(replay(id,moves));if(!r.passed)return p;const old=p.records[id],o=old&&result(replay(id,old));if(o&&(o.stars>r.stars||o.stars===r.stars&&o.score>=r.score))return p;return {...p,records:{...p.records,[id]:moves.slice()}}}
function restore(raw){let p=fresh();try{const j=JSON.parse(raw);if(!j||typeof j!=='object')return p;for(const sc of E.scenarios){if(!unlocked(p,sc.id))break;const moves=j.records?.[sc.id];if(!Array.isArray(moves))break;try{p=record(p,sc.id,moves)}catch{break}}if(j.active&&unlocked(p,j.active.id)){try{const s=replay(j.active.id,j.active.moves);p.active={id:s.scenario,moves:j.active.moves.slice()};if(s.turn===4)p=record(p,s.scenario,p.active.moves)}catch{}}}catch{}return p}
function totals(p){let stars=0,score=0,complete=0;for(const [id,moves] of Object.entries(p.records)){const r=result(replay(id,moves));stars+=r.stars;score+=r.score;complete++}return {stars,score,complete,rank:complete?E.scenarios[complete-1].rank:'Recruit'}}
const api={KEY,fresh,replay,result,unlocked,record,restore,totals};if(typeof module!=='undefined')module.exports=api;else root.Campaign=api;
})(typeof window!=='undefined'?window:globalThis);
