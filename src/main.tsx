import React, {lazy,Suspense} from "react";
import ReactDOM from "react-dom/client";
import { AiProvider } from "./lib/aiSettings";
import AppBoundary from "./components/AppBoundary";
const App=lazy(()=>import("./App"));
const MiniApp=lazy(()=>import("./components/MiniApp"));

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <AppBoundary><AiProvider><Suspense fallback={<main style={{padding:40,fontFamily:"monospace",background:"#e9dec2",minHeight:"100vh",color:"#514b3b"}} role="status">Neatify · Opening your corner…</main>}>{new URLSearchParams(location.search).has("mini")?<MiniApp/>:<App />}</Suspense></AiProvider></AppBoundary>
  </React.StrictMode>,
);
