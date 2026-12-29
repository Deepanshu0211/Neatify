export type Behavior = "look"|"stretch"|"sip"|"read"|"walk"|"sleepy"|"wave"|"bird"|"steam"|"spark";
export type BehaviorContext = {focus:boolean;night:boolean;idle:number;scene:string;active:boolean;intensity:"full"|"gentle"|"off"};
export type History = {recent:Behavior[];last:Partial<Record<Behavior,number>>;counts:Partial<Record<Behavior,number>>};
export const newHistory=():History=>({recent:[],last:{},counts:{}});
const histories=new Map<string,History>();
export function sessionHistory(key:string){if(!histories.has(key))histories.set(key,newHistory());return histories.get(key)!;}
const pool:{id:Behavior;weight:number;cooldown:number;valid:(c:BehaviorContext)=>boolean}[]=[
  {id:"look",weight:35,cooldown:30000,valid:()=>true},
  {id:"read",weight:25,cooldown:45000,valid:c=>c.focus||c.scene==="desk"||c.scene==="bedroom"},
  {id:"sip",weight:12,cooldown:80000,valid:c=>c.scene!=="forest"},
  {id:"stretch",weight:10,cooldown:90000,valid:c=>!c.focus&&c.idle>20000},
  {id:"walk",weight:12,cooldown:70000,valid:c=>!c.focus&&c.idle>30000},
  {id:"sleepy",weight:15,cooldown:90000,valid:c=>c.night&&!c.focus&&c.idle>60000},
  {id:"steam",weight:12,cooldown:60000,valid:c=>["cafe","rain","desk"].includes(c.scene)},
  {id:"bird",weight:5,cooldown:120000,valid:c=>c.scene==="forest"&&!c.night},
  {id:"spark",weight:5,cooldown:100000,valid:c=>["tech","night"].includes(c.scene)},
  {id:"wave",weight:.3,cooldown:600000,valid:c=>!c.focus&&c.idle>45000}
];
export function chooseBehavior(context:BehaviorContext,history:History,now:number,random= Math.random):Behavior|null {
  if(!context.active||context.intensity==="off")return null;
  const eligible=pool.filter(p=>p.valid(context)&&now-(history.last[p.id]??-Infinity)>=p.cooldown&&p.id!==history.recent[history.recent.length-1]);
  let choices=eligible.filter(p=>!history.recent.includes(p.id)); if(!choices.length)choices=eligible;
  if(!choices.length)return null;
  const weights=choices.map(p=>p.weight/(1+(history.counts[p.id]||0)*.15));
  let pick=random()*weights.reduce((a,b)=>a+b,0), selected=choices[choices.length-1].id;
  for(let i=0;i<choices.length;i++){pick-=weights[i];if(pick<0){selected=choices[i].id;break;}}
  history.recent=[...history.recent,selected].slice(-4);history.last[selected]=now;history.counts[selected]=(history.counts[selected]||0)+1;
  return selected;
}
export function nextDelay(intensity:"full"|"gentle"|"off",random=Math.random){return (intensity==="full"?15000:25000)+random()*35000;}
