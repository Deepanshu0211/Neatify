import { useEffect, useState } from "react";
import { AiConnection, useAi, providers } from "../lib/aiSettings";
import Sheet from "./Sheet";
import { command, Move } from "../lib/workspace";
import { rulesFor } from "../lib/preferences";

export type AiRules = ReturnType<typeof rulesFor> & { fileCategories?: Record<string, string> };
export type AiResult = { files: Move[]; rules: AiRules };
export default function AiSort({ path, sources, rules, onClose, onPlan }: {
  path: string; sources: string[] | null; rules: AiRules;
  onClose: () => void; onPlan: (plan: AiResult) => void;
}) {
  const {config} = useAi();
  const [instructions, setInstructions] = useState("");
  const [consent, setConsent] = useState(false);
  useEffect(()=>setConsent(false),[config.provider,config.endpoint,config.model]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function suggest() {
    if (pending || !consent || !config.apiKey.trim() || !config.model.trim()) return;
    setPending(true); setError("");
    try {
      const result = await command<AiResult>("suggest_ai_plan", {path, sources, rules, config, instructions});
      if (!result.files.length) throw new Error("No files remain eligible for this plan. Check your exclusions and duplicate settings.");
      onPlan(result);
    } catch (e) { setError(String(e)); }
    finally { setPending(false); }
  }
  return <Sheet title="Ask Pip to plan a tidy" subtitle="AI suggests the folders. You approve every move." onClose={() => { if (!pending) onClose(); }}>
    <p className="help-box">Only eligible filenames are sent to your selected provider. Contents and full paths stay local. Up to 300 files per plan; choose a model that supports JSON output.</p>
    <AiConnection disabled={pending}/>
    <label className="field">How would you like things grouped?<textarea rows={3} maxLength={2000} disabled={pending} placeholder="Group by project. Keep invoices together by year." value={instructions} onChange={e => setInstructions(e.target.value)}/></label>
    <label className="check-row"><input type="checkbox" checked={consent} disabled={pending} onChange={e=>setConsent(e.target.checked)}/>Send these filenames to {providers[config.provider]}{config.provider === "custom" ? ` (${config.endpoint})` : ""} to generate suggestions.</label>
    {error && <p className="error-message" role="alert">{error}</p>}
    <footer className="sheet-footer"><button className="secondary" disabled={pending} onClick={onClose}>Cancel</button><button className="primary" disabled={pending || !consent || !config.apiKey.trim() || !config.model.trim()} onClick={() => void suggest()}>{pending ? "Pip is planning…" : "Generate a reviewable plan"}</button></footer>
    {pending && <p role="status" className="setting-help">Reading filenames and checking destinations. Your files have not moved.</p>}
  </Sheet>;
}
