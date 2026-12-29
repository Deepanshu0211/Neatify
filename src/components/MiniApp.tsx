import {FocusContent} from "./FocusPanel";
import WorldRuntime from "./WorldRuntime";
import {getCurrentWindow} from "@tauri-apps/api/window";
import {desktop} from "../lib/workspace";
import "@fontsource/silkscreen/400.css";
export default function MiniApp(){return <main className="mini-app"><WorldRuntime owner={false}/><header data-tauri-drag-region><strong data-tauri-drag-region>NEATIFY / FOCUS</strong><button aria-label="Close mini window" disabled={!desktop} title={!desktop?"Available in the desktop app":undefined} onClick={()=>void getCurrentWindow().close()}>×</button></header><FocusContent mini/></main>;}
