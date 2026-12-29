import {useEffect,useRef,useState} from "react";
import {shareCard} from "../lib/shareCard";
import {useFocus,remaining,startFocus,pauseFocus,resetFocus,setFocus,focusStats} from "../lib/focus";
import {useWorld} from "../lib/world";
import {playCue,unlockAudio} from "../lib/audio";
import {command,desktop} from "../lib/workspace";
import FocusScene from "./FocusScene";
import Sheet from "./Sheet";
import WorldSettings from "./WorldSettings";
import "./World.css";
export function FocusContent({mini=false}:{mini?:boolean}){const state=useFocus(),world=useWorld(),stats=focusStats(state);const [now,setNow]=useState(Date.now()),[task,setTask]=useState(""),[custom,setCustom]=useState(false),[error,setError]=useState("");
const sceneRef=useRef<HTMLDivElement>(null);const [sharing,setSharing]=useState(false),[shareStatus,setShareStatus]=useState("");
useEffect(()=>{if(!state.id&&!state.running)resetFocus(state.phase);},[world.focus,world.breakMinutes,state.id,state.running,state.phase]);
async function share(copy=false){if(!sceneRef.current||sharing)return;setSharing(true);try{setShareStatus(await shareCard(sceneRef.current,world,stats.today,stats.streak,clock,copy));}catch(e){setShareStatus(e instanceof Error?e.message:"Could not export this image. Try again.");}finally{setSharing(false);}}
useEffect(()=>{setNow(Date.now());if(!state.running&&!world.clock)return;const timer=setInterval(()=>setNow(Date.now()),state.running?1000:30000);return()=>clearInterval(timer);},[state.running,state.deadline,world.clock]);
const seconds=remaining(state,now),clock=`${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(seconds%60).padStart(2,"0")}`;
return <div className={`focus-content ${mini?"focus-mini":""}`}>
  <div ref={sceneRef}><FocusScene/></div>
  <div className="focus-heading"><span>{state.phase==="focus"?"A little room to focus":"Let your thoughts wander"}</span>{world.clock&&<time>{new Date(now).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</time>}</div>
  <div className="focus-clock" role="timer" aria-label={`${state.phase}: ${Math.floor(seconds/60)} minutes ${seconds%60} seconds`}>{clock}</div>
  {state.task&&<p className="focus-task">{state.task}</p>}
  <div className="focus-actions"><button className="primary" onClick={()=>{unlockAudio();if(state.running){pauseFocus();playCue("pause");}else{startFocus();playCue("start");}}}>{state.running?"Pause":state.id?"Resume":state.phase==="focus"?"Begin focus":"Begin break"}</button><button className="secondary" onClick={()=>resetFocus(state.phase)}>Reset</button><button className="text-button" disabled={state.running} onClick={()=>resetFocus(state.phase==="focus"?"break":"focus")}>{state.phase==="focus"?"Take a break":"Back to focus"}</button></div>
  {world.progress&&<div className="focus-progress"><progress value={stats.today} max={world.goal}/><span>{Math.round(stats.today)} / {world.goal} minutes today · {stats.streak} day streak</span></div>}
  {world.quote&&<p className="focus-quote">{["Small beginnings count.","One thing at a time is enough.","Make a little space for what matters.","A quiet effort is still an effort.","You can begin again, gently."][new Date().getDate()%5]}</p>}
  {!mini&&<><form className="focus-add-task" onSubmit={e=>{e.preventDefault();if(!task.trim()||state.tasks.length>=100)return;setFocus({tasks:[...state.tasks,{id:crypto.randomUUID(),text:task.trim(),done:false}],task:state.task||task.trim()});setTask("");}}><label className="field">One small intention<input maxLength={160} placeholder="What would feel good to finish?" value={task} onChange={e=>setTask(e.target.value)}/></label><button className="secondary" disabled={!task.trim()||state.tasks.length>=100}>Add</button></form>
  {!state.tasks.length&&<p className="setting-help">A blank page, a fresh cup. Pick one small thing to begin.</p>}
  <ul className="focus-tasks">{state.tasks.map(t=><li key={t.id}><label><input type="checkbox" checked={t.done} onChange={()=>{setFocus({tasks:state.tasks.map(x=>x.id===t.id?{...x,done:!x.done}:x)});if(!t.done)playCue("success");}}/><span className={t.done?"task-done":""}>{t.text}</span></label><button className="text-button" onClick={()=>setFocus({task:t.text})} aria-label={`Focus on ${t.text}`}>Focus</button><button className="text-button" onClick={()=>setFocus({tasks:state.tasks.filter(x=>x.id!==t.id),task:state.task===t.text?"":state.task})} aria-label={`Remove ${t.text}`}>×</button></li>)}</ul>
  <p className="setting-help">Yesterday: {Math.round(stats.yesterday)} min · Personal best: {Math.round(stats.record)} min · {state.sessions.length} sessions</p>
  <div className="focus-actions"><button className="secondary" onClick={()=>setCustom(v=>!v)} aria-expanded={custom}>Make this corner yours</button><button className="secondary" disabled={!desktop} title={!desktop?"Available in the desktop app":"Open an always-on-top focus window"} onClick={()=>void command("open_focus_window").catch(()=>setError("Could not open the focus window. Please try again."))}>Open mini window ↗</button></div>
  <div className="focus-actions"><button className="text-button" disabled={sharing} onClick={()=>void share()}>Export PNG</button><button className="text-button" disabled={sharing} onClick={()=>void share(true)}>Copy image</button></div><p role="status" className="setting-help">{sharing?"Drawing your little corner…":shareStatus}</p>
  {custom&&<WorldSettings/>}</>}
  {error&&<p role="alert" className="error-message">{error}</p>}
</div>;}
export default function FocusPanel({onClose}:{onClose:()=>void}){return <Sheet title="Your focus corner" subtitle="One intention. A little time. Room to breathe." onClose={onClose}><FocusContent/></Sheet>;}
