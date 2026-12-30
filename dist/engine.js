(function(root){
const scenarios=[
{id:'port',title:'Port shutdown',tag:'SUPPLY CHAIN',incident:'A coastal terminal closes unexpectedly. Inbound containers are stranded, and two distribution hubs are running low.',impacts:[58,48,39,26],zone:0,budget:80000,target:76,rank:'Cadet',events:['Port operations suspended; inbound stock delayed.','Retail replenishment windows are closing.','Alternate carriers are available at higher rates.','Partial terminal capacity returns.']},
{id:'power',title:'Power interruption',tag:'BUSINESS CONTINUITY',incident:'A fictional regional grid failure interrupts warehouse operations. Dispatch capacity falls while the city recovers.',impacts:[68,52,35,20],zone:2,budget:70000,target:76,rank:'Coordinator',events:['The north distribution hub loses power.','Backup logistics capacity remains limited.','Utility restoration reaches nearby districts.','Normal capacity starts returning.']},
{id:'supplier',title:'Supplier failure',tag:'VENDOR RESILIENCE',incident:'A critical supplier cancels deliveries. Inventory is constrained across the distribution network.',impacts:[43,63,47,33],zone:1,budget:62000,target:76,rank:'Strategist',events:['A primary supplier cannot fulfill orders.','Stockouts spread to downstream stores.','A secondary supplier can begin delivering.','Emergency sourcing stabilizes shipments.']},
{id:'surge',title:'Peak-season bottleneck',tag:'CAPACITY CRISIS',incident:'Holiday demand collides with constrained delivery capacity. Retail orders are piling up.',impacts:[55,70,57,38],zone:3,budget:64000,target:74,rank:'Director',events:['Retail orders pile up across the city.','Carrier availability falls during peak demand.','Backlogged transfers compete for capacity.','Demand begins to normalize.']},
{id:'cascade',title:'Chain reaction',tag:'EXECUTIVE FINAL',incident:'A port backlog spreads across the network as backup capacity becomes scarce. Protect fulfillment while preserving cash.',impacts:[76,68,58,46],zone:0,budget:58000,target:65,rank:'Executive',events:['A severe port backlog constrains the entire network.','Backup shipments compete for limited capacity.','Downstream hubs are strained by late deliveries.','External support starts to restore capacity.']}
];
const actions=[
{id:'reroute',title:'Activate alternate routes',icon:'↗',desc:'Pay for available carriers to improve this window and the next.',cost:18000,boost:24,carry:8},
{id:'reserve',title:'Release reserve inventory',icon:'▣',desc:'Use pre-positioned inventory; immediate relief, limited future impact.',cost:9000,boost:18,carry:2},
{id:'partners',title:'Mobilize partner capacity',icon:'◈',desc:'Higher initial spend, stronger continuing recovery.',cost:28000,boost:17,carry:16},
{id:'monitor',title:'Monitor and wait',icon:'◷',desc:'Conserve response funds; accept this window’s disruption.',cost:0,boost:0,carry:0}
];
const BUDGET=80000, DEMAND=1000, UNIT=140;
function initial(id){let scenario=scenarios.find(s=>s.id===id)||scenarios[0];return {scenario:scenario.id,turn:0,spend:0,carry:0,served:0,baselineServed:0,history:[]};}
function apply(s,id){const sc=scenarios.find(x=>x.id===s.scenario),a=actions.find(x=>x.id===id);if(!sc||!a||s.turn>=4||s.spend+a.cost>sc.budget)throw Error('Unavailable response');
const impact=sc.impacts[s.turn],baseline=DEMAND*(100-impact)/100,served=Math.round(DEMAND*Math.min(100,100-impact+s.carry+a.boost)/100),saved=served-baseline;
return {...s,turn:s.turn+1,spend:s.spend+a.cost,carry:Math.min(35,Math.round(s.carry*.6)+a.carry),served:s.served+served,baselineServed:s.baselineServed+baseline,history:s.history.concat({turn:s.turn+1,action:a.title,cost:a.cost,served,baseline,saved})};}
function scBudget(s){return scenarios.find(x=>x.id===s.scenario).budget;}
function metrics(s){const total=s.turn*DEMAND,missed=total-s.served,baseMiss=total-s.baselineServed;return {total,missed,exposure:missed*UNIT,baselineExposure:baseMiss*UNIT,improvement:(baseMiss-missed)*UNIT,net:(baseMiss-missed)*UNIT-s.spend,service:total?Math.round(s.served/total*100):null,remaining:scBudget(s)-s.spend};}
const api={scenarios,actions,initial,apply,metrics,BUDGET,DEMAND,UNIT};if(typeof module!=='undefined')module.exports=api;else root.Crisis=api;
})(typeof window!=='undefined'?window:globalThis);
