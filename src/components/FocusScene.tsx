import NeatifyMascot from "./NeatifyMascot";
import {useWorld,sceneNames} from "../lib/world";
import {useBehavior} from "../lib/useBehavior";
import {useFocus} from "../lib/focus";
export default function FocusScene(){const world=useWorld(),focus=useFocus(),behavior=useBehavior(world.scene,focus.running&&focus.phase==="focus");const hour=new Date().getHours();const night=world.scene==="night"||world.scene==="tech"||hour>=20||hour<6;return <div className={`focus-scene scene-${world.scene} outfit-${world.outfit} behavior-${behavior||"rest"} ${night?"scene-dark":""}`} aria-label={sceneNames[world.scene]}>
  <svg viewBox="0 0 480 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true" shapeRendering="crispEdges">
    <rect width="480" height="220" fill={night?"#303b4b":"#d4d7bd"}/><path d="M0 162h480v58H0z" fill={night?"#60544d":"#b89c75"}/>
    {world.scene==="forest"?<g><rect width="480" height="162" fill="#b9cebd"/>{[20,95,350,430].map((x,i)=><g key={x}><rect x={x} y={20+i*5} width="14" height="160" fill="#75684e"/><path d={`M${x-42} 95l50-90 50 90zm0 38 50-90 50 90z`} fill={i%2?"#6c8567":"#819b76"}/></g>)}<path d="M0 175h480v45H0z" fill="#849774"/></g>:<g><rect x="34" y="24" width="152" height="118" fill="#766c55"/><rect x="42" y="32" width="136" height="102" fill={night?"#253950":"#9cbcb9"}/><path d="M108 32v102M42 83h136" stroke="#766c55" strokeWidth="6"/>{night?<path d="M148 45h14v14h-14zM60 53h3v3h-3zM81 108h3v3h-3z" fill="#e5d4a0"/>:<path d="M55 113l28-31 27 24 30-34 38 42v20H42z" fill="#759479"/>}</g>}
    {world.scene==="rain"&&<g className="scene-rain" stroke="#c3d8d8" strokeWidth="2">{Array.from({length:12},(_,i)=><path key={i} d={`M${48+i*10} ${35+i%3*26}l-3 15`}/>)}</g>}
    {world.scene==="cafe"&&<g><path d="M0 0h480v19H0z" fill="#a3755d"/><path d="M240 28h120v66H240z" fill="#485c50"/><text x="256" y="53" fill="#e9dec2" fontSize="12">TODAY / TAKE IT SLOW</text><path d="M18 160h85v9H18m20 0v40m45-40v40" stroke="#77644d" strokeWidth="8"/></g>}
    {world.scene==="bedroom"&&<g><path d="M15 164h145v38H15z" fill="#bc9791"/><path d="M15 154h42v20H15z" fill="#eadac3"/><path d="M220 18h220" stroke="#847657"/>{[240,280,320,360,400].map(x=><rect key={x} x={x} y="20" width="5" height="8" fill="#d5b776"/>)}</g>}
    {world.scene==="tech"&&<g stroke="#869f9b" fill="none"><circle cx="95" cy="78" r="40"/><path d="M55 78h80M95 38v80M245 35h160v55H245zM260 50h60m-60 12h100m-100 12h75"/></g>}
    {world.scene!=="minimal"&&<g><path d="M205 149h245v12H205m14 0h9v59h-9m204-59h9v59h-9" fill="#7b694f"/><rect x="264" y="82" width="82" height="59" fill="#655e4c"/><rect x="270" y="88" width="70" height="46" fill="#36564e"/><path d="M280 100h42m-42 9h29m-29 9h36" stroke="#9cb995" strokeWidth="3"/><path d="M301 140v9h-13m13 0h16" stroke="#655e4c" strokeWidth="4"/><path d="M235 135h15v14h-15m15-11h5v7h-5" fill="#e2cea3"/><path d="M390 97h35l-5-22h-24zm16 0v52h-10m10 0h17" stroke="#7f8d69" strokeWidth="5" fill="#7f8d69"/>{world.light&&<path d="M390 101h35l15 45h-66z" fill="#edda8c" opacity=".25"/>}</g>}
    {behavior==="bird"&&<path className="scene-bird" d="M55 49l7 4 7-4" stroke="#4e6757" strokeWidth="3" fill="none"/>}
    {behavior==="spark"&&<path d="M410 47v12m-6-6h12" stroke="#d8caa8" strokeWidth="2"/>}
    {(behavior==="sip"||behavior==="steam")&&<path className="scene-steam" d="M240 126v-10m7 10v-7" stroke="#f1e6cd" strokeWidth="2"/>}
  </svg>
  {world.scene!=="minimal"&&<div className={`focus-friend friend-${world.position}`}><NeatifyMascot size={85} state={behavior==="sleepy"?"sleepy":behavior==="wave"?"happy":focus.running&&focus.phase==="focus"?"working":behavior==="read"?"sitting":behavior==="look"?"curious":"idle"}/></div>}
</div>;}
