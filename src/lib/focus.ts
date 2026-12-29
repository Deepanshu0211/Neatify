import {useSyncExternalStore} from "react";
import {getWorld} from "./world";
export type FocusState={id:string;phase:"focus"|"break";running:boolean;deadline:number;remaining:number;duration:number;task:string;tasks:{id:string;text:string;done:boolean}[];sessions:{id:string;day:string;minutes:number}[]};
const initial:FocusState={id:"",phase:"focus",running:false,deadline:0,remaining:1500,duration:1500,task:"",tasks:[],sessions:[]};
export function localDay(date=new Date()){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;}
function read():FocusState {
  try {
    const v=JSON.parse(localStorage.getItem("neatify-focus-v1")||"null");
    if(!v||!Array.isArray(v.sessions)||!Array.isArray(v.tasks)||!["focus","break"].includes(v.phase)||!Number.isFinite(v.remaining)||!Number.isFinite(v.deadline)||!Number.isFinite(v.duration)||v.duration<60||v.duration>10800||typeof v.id!=="string"||typeof v.task!=="string"||typeof v.running!=="boolean") return {...initial};
    return {id:v.id,phase:v.phase,running:v.running&&v.deadline>0&&!!v.id,deadline:v.deadline,remaining:Math.min(v.duration,Math.max(0,v.remaining)),duration:v.duration,task:v.task.slice(0,160),
      tasks:v.tasks.filter((t:FocusState["tasks"][0])=>t&&typeof t.text==="string"&&typeof t.id==="string"&&typeof t.done==="boolean").slice(0,100).map((t:FocusState["tasks"][0])=>({...t,text:t.text.slice(0,160)})),
      sessions:v.sessions.filter((s:FocusState["sessions"][0])=>s&&typeof s.id==="string"&&typeof s.day==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s.day)&&Number.isFinite(s.minutes)&&s.minutes>0&&s.minutes<=180).slice(-730)};
  } catch {return {...initial};}
}
let state=read();const listeners=new Set<()=>void>();
export function setFocus(patch:Partial<FocusState>){state={...read(),...patch};localStorage.setItem("neatify-focus-v1",JSON.stringify(state));listeners.forEach(fn=>fn());}
window.addEventListener("storage",e=>{if(e.key==="neatify-focus-v1"){state=read();listeners.forEach(fn=>fn());}});
export function useFocus(){return useSyncExternalStore(fn=>{listeners.add(fn);return()=>{listeners.delete(fn);};},()=>state);}
export function remaining(s:FocusState,now=Date.now()){return s.running?Math.min(s.duration,Math.max(0,Math.ceil((s.deadline-now)/1000))):s.remaining;}
export function startFocus(){const s=read();if(s.running)return;const duration=s.id?s.remaining:Math.round((s.phase==="focus"?getWorld().focus:getWorld().breakMinutes)*60);setFocus({running:true,remaining:duration,duration:s.id?s.duration:duration,deadline:Date.now()+duration*1000,id:s.id||crypto.randomUUID()});}
export function pauseFocus(){const s=read();if(s.running){if(remaining(s)===0){completeFocus();return;}setFocus({running:false,remaining:remaining(s)});}}
export function resetFocus(phase:"focus"|"break"="focus"){const seconds=Math.round((phase==="focus"?getWorld().focus:getWorld().breakMinutes)*60);setFocus({phase,running:false,id:"",deadline:0,remaining:seconds,duration:seconds});}
export function completeFocus(){const s=read();if(!s.running||remaining(s)>0)return false;const sessions=s.phase==="focus"&&!s.sessions.some(x=>x.id===s.id)?[...s.sessions,{id:s.id,day:localDay(new Date(s.deadline)),minutes:s.duration/60}].slice(-730):s.sessions;const phase=s.phase==="focus"?"break":"focus",duration=Math.round((phase==="focus"?getWorld().focus:getWorld().breakMinutes)*60);setFocus({sessions,phase,duration,remaining:duration,id:"",running:false,deadline:0});return true;}
export function focusStats(s:FocusState){const today=localDay(),yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);const totals=s.sessions.reduce<Record<string,number>>((a,x)=>({...a,[x.day]:(a[x.day]||0)+x.minutes}),{});let streak=0,day=new Date();if(!totals[today])day.setDate(day.getDate()-1);while(totals[localDay(day)]){streak++;day.setDate(day.getDate()-1);}return {today:totals[today]||0,yesterday:totals[localDay(yesterday)]||0,streak,record:Math.max(0,...Object.values(totals))};}
