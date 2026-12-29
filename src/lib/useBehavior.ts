import {useEffect,useRef,useState} from "react";
import {useReducedMotion} from "framer-motion";
import {Behavior,chooseBehavior,sessionHistory,nextDelay} from "./animationEngine";
import {useWorld} from "./world";
export function useBehavior(scene:string,focus=false,paused=false) {
  const world=useWorld(), reduced=useReducedMotion();
  const history=useRef(sessionHistory(scene)), lastActivity=useRef(Date.now());
  const [behavior,setBehavior]=useState<Behavior|null>(null);
  useEffect(()=>{
    let timer:ReturnType<typeof setTimeout>, finish:ReturnType<typeof setTimeout>;
    const active=()=>!document.hidden&&document.hasFocus()&&!paused&&world.idle&&!reduced&&world.motion!=="off";
    function schedule(){clearTimeout(timer);if(active())timer=setTimeout(play,nextDelay(world.motion));}
    function play(){if(!active())return;const hour=new Date().getHours();const choice=chooseBehavior({scene,focus,night:hour<6||hour>=20,idle:Date.now()-lastActivity.current,active:true,intensity:world.motion},history.current,Date.now());setBehavior(choice);finish=setTimeout(()=>{setBehavior(null);schedule();},choice==="walk"?4000:2600);}
    function activity(){lastActivity.current=Date.now();}
    function visibility(){clearTimeout(finish);setBehavior(null);schedule();}
    schedule();window.addEventListener("pointerdown",activity);window.addEventListener("keydown",activity);window.addEventListener("focus",visibility);window.addEventListener("blur",visibility);document.addEventListener("visibilitychange",visibility);
    return()=>{clearTimeout(timer);clearTimeout(finish);window.removeEventListener("pointerdown",activity);window.removeEventListener("keydown",activity);window.removeEventListener("focus",visibility);window.removeEventListener("blur",visibility);document.removeEventListener("visibilitychange",visibility);};
  },[scene,focus,paused,world.idle,world.motion,reduced]);
  return behavior;
}
