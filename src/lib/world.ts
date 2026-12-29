import { useSyncExternalStore } from "react";
export const scenes = ["desk","rain","night","cafe","forest","tech","bedroom","minimal"] as const;
export type Scene = typeof scenes[number];
export const sceneNames:Record<Scene,string> = {desk:"Cozy desk",rain:"Rainy window",night:"Night study",cafe:"Corner café",forest:"Forest clearing",tech:"Quiet observatory",bedroom:"Bedroom studio",minimal:"Just the essentials"};
export type World = {scene:Scene;outfit:"sage"|"rose"|"blue";position:"left"|"right";light:boolean;clock:boolean;quote:boolean;progress:boolean;motion:"full"|"gentle"|"off";contrast:boolean;idle:boolean;master:number;ui:number;ambient:number;notification:number;muted:boolean;soundscape:"off"|"rain"|"forest"|"fireplace"|"cafe"|"night";focus:number;breakMinutes:number;goal:number};
export const worldDefaults:World = {scene:"desk",outfit:"sage",position:"right",light:true,clock:true,quote:true,progress:true,motion:"gentle",contrast:false,idle:true,master:.4,ui:.25,ambient:.3,notification:.5,muted:true,soundscape:"off",focus:25,breakMinutes:5,goal:60};
export function validateWorld(value:unknown):World {
  if (!value || typeof value!=="object") return {...worldDefaults};
  const v=value as Record<string,unknown>, result={...worldDefaults};
  for(const key of Object.keys(result) as (keyof World)[]) {
    const item=v[key];
    if(typeof result[key]==="boolean" && typeof item==="boolean") Object.assign(result,{[key]:item});
  }
  for(const [key,min,max] of [["master",0,1],["ui",0,1],["ambient",0,1],["notification",0,1],["focus",1,180],["breakMinutes",1,60],["goal",5,480]] as const) if(typeof v[key]==="number" && Number.isFinite(v[key])) result[key]=Math.min(max,Math.max(min,v[key] as number));
  for(const [key,allowed] of Object.entries({scene:scenes,outfit:["sage","rose","blue"],position:["left","right"],motion:["full","gentle","off"],soundscape:["off","rain","forest","fireplace","cafe","night"]})) if(allowed.includes(v[key] as never)) Object.assign(result,{[key]:v[key]});
  return result;
}
function read():World {try{return validateWorld(JSON.parse(localStorage.getItem("neatify-world-v1")||"null"));}catch{return {...worldDefaults};}}
let world=read(); const listeners=new Set<()=>void>();
export function updateWorld(patch:Partial<World>) {world=validateWorld({...world,...patch});localStorage.setItem("neatify-world-v1",JSON.stringify(world));listeners.forEach(fn=>fn());}
window.addEventListener("storage",e=>{if(e.key==="neatify-world-v1"){world=read();listeners.forEach(fn=>fn());}});
export function useWorld(){return useSyncExternalStore(fn=>{listeners.add(fn);return()=>{listeners.delete(fn);};},()=>world);}
export const getWorld=()=>world;
