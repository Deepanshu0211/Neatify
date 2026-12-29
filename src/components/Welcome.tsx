import NeatifyMascot from "./NeatifyMascot";
import Sheet from "./Sheet";
import "./Welcome.css";
import {useState} from "react";
import {useWorld,updateWorld,scenes,sceneNames} from "../lib/world";
import {startFocus} from "../lib/focus";
import {unlockAudio} from "../lib/audio";

export type AppMode = "classic" | "room";
export function Opening() {
  return <div className="opening-screen" role="status" aria-label="Opening Neatify">
    <div className="opening-vignette" aria-hidden="true"><div className="opening-window">✦</div><div className="opening-desk"/><div className="opening-lamp"/><div className="opening-mascot"><NeatifyMascot state="carrying" size={112}/></div><span className="opening-folder">▰</span></div>
    <h1>neatify</h1><p>Putting the kettle on…</p>
    <div className="opening-track"><span/></div><small>YOUR FILES. A LITTLE MORE AT HOME.</small>
  </div>;
}
export function ModeChooser({ onChoose }: { onChoose: (mode: AppMode) => void }) {
  const [mode,setMode]=useState<AppMode>("room"),[step,setStep]=useState(0);const world=useWorld();
  if(step>0)return <Sheet title={step===1?"Make a corner of your own":"Settle into your rhythm"} subtitle={`Welcome home · ${step+1} of 3`} onClose={()=>onChoose(mode)}>
    {step===1?<><NeatifyMascot size={80} state="happy"/><p>Pip is your companion. Choose his outfit and a place to focus.</p><label className="field">Pip’s outfit<select value={world.outfit} onChange={e=>updateWorld({outfit:e.target.value as typeof world.outfit})}><option value="sage">Sage</option><option value="rose">Rose</option><option value="blue">Blue</option></select></label><div className="scene-choices">{scenes.map(scene=><button className={`scene-choice swatch-${scene}`} key={scene} aria-pressed={world.scene===scene} onClick={()=>updateWorld({scene})}>{sceneNames[scene]}</button>)}</div></>:<><p>A small start is enough. You can change these whenever you like.</p><label className="field">Focus minutes<input type="number" min="1" max="180" value={world.focus} onChange={e=>{if(e.target.value)updateWorld({focus:Number(e.target.value)});}}/></label><label className="field">Break minutes<input type="number" min="1" max="60" value={world.breakMinutes} onChange={e=>{if(e.target.value)updateWorld({breakMinutes:Number(e.target.value)});}}/></label><label className="check-row"><input type="checkbox" checked={!world.muted} onChange={e=>{unlockAudio();updateWorld({muted:!e.target.checked});}}/>Enable gentle sound cues</label><p className="setting-help">Sound is optional. Your system’s reduced-motion preference is respected.</p></>}
    <footer className="sheet-footer"><button className="secondary" onClick={()=>setStep(step-1)}>Back</button>{step===1?<button className="primary" onClick={()=>setStep(2)}>Find my rhythm →</button>:<><button className="secondary" onClick={()=>onChoose(mode)}>Explore first</button><button className="primary" onClick={()=>{startFocus();onChoose(mode);}}>Start my first focus</button></>}</footer>
  </Sheet>;
  return <Sheet title="How do you like to work?" subtitle="Same files, two ways to feel at home. You can switch whenever you like." onClose={() => onChoose("classic")}>
    <div className="mode-choices">
      <button onClick={() => {setMode("classic");setStep(1);}}><span aria-hidden="true">▤</span><strong>Classic workspace</strong><p>Folders, lists, and familiar controls. Straight to the task.</p></button>
      <button onClick={() => {setMode("room");setStep(1);}}><span aria-hidden="true">⌂</span><strong>Pip’s room</strong><p>A desk to work at. A lamp to switch on. A small friend to keep you company.</p></button>
    </div>
  </Sheet>;
}
