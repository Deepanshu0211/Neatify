import {useEffect,useState} from "react";
import {useWorld} from "../lib/world";
import {completeFocus,useFocus} from "../lib/focus";
import {playCue,startAmbience,unlockAudio} from "../lib/audio";
export default function WorldRuntime({owner=true}:{owner?:boolean}){const world=useWorld(),focus=useFocus();const [awake,setAwake]=useState(false),[visible,setVisible]=useState(!document.hidden);
const [notice,setNotice]=useState("");
useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(""),6000);return()=>clearTimeout(timer);},[notice]);
useEffect(()=>{const click=(event:MouseEvent)=>{const target=(event.target as Element)?.closest('button,summary,input[type="checkbox"]');if(!target||target.hasAttribute("disabled"))return;unlockAudio();playCue(target.tagName==="INPUT"?"toggle":target.tagName==="SUMMARY"?"open":"tap");};document.addEventListener("click",click);return()=>document.removeEventListener("click",click);},[]);
useEffect(()=>{const wake=()=>{unlockAudio();setAwake(true);};const visibility=()=>setVisible(!document.hidden);window.addEventListener("pointerdown",wake);window.addEventListener("keydown",wake);document.addEventListener("visibilitychange",visibility);return()=>{window.removeEventListener("pointerdown",wake);window.removeEventListener("keydown",wake);document.removeEventListener("visibilitychange",visibility);};},[]);
useEffect(()=>{document.documentElement.dataset.motion=world.motion;document.documentElement.dataset.contrast=String(world.contrast);},[world.motion,world.contrast]);
useEffect(()=>{if(awake&&visible&&owner)return startAmbience();},[awake,visible,owner,world.soundscape,world.master,world.ambient,world.muted]);
useEffect(()=>{if(!focus.running)return;const tick=()=>{const finish=()=>{if(completeFocus()){playCue("complete");setNotice(focus.phase==="focus"?"A little progress, well earned. Your break is ready when you are.":"Welcome back. Pick one small thing for your next session.");}};if(navigator.locks)void navigator.locks.request("neatify-focus-completion",finish);else finish();};tick();const timer=setInterval(tick,visible?1000:10000);return()=>clearInterval(timer);},[focus.running,focus.deadline,focus.phase,visible,owner]);
useEffect(()=>{document.documentElement.dataset.visible=String(visible);},[visible]);
return notice?<div role="status" className="world-notice">{notice}</div>:null;}
