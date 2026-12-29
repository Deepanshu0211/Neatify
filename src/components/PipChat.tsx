import { useEffect, useRef, useState } from "react";
import { AiConnection, useAi, providers } from "../lib/aiSettings";
import Sheet from "./Sheet";
import NeatifyMascot from "./NeatifyMascot";
import { command } from "../lib/workspace";
import "./PipChat.css";

type Message = { role: "user" | "assistant"; content: string };
export default function PipChat({ onClose }: { onClose: () => void }) {
  const {config} = useAi();
  const [consent, setConsent] = useState(false);
  useEffect(()=>setConsent(false),[config.provider,config.endpoint,config.model]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [settings, setSettings] = useState(true);
  const active = useRef(true);
  const inFlight = useRef(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { active.current = true; return () => { active.current = false; }; }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages, pending]);
  async function send() {
    const text = draft.trim();
    if (!text || inFlight.current || !config.apiKey.trim() || !config.model.trim() || !consent) return;
    const next: Message[] = [...messages.slice(-20), { role: "user", content: text }];
    inFlight.current = true; setPending(true); setError(""); setSettings(false);
    try {
      const reply = await command<string>("chat_with_pip", { config, messages: next });
      if (!active.current) return;
      setMessages([...next, { role: "assistant", content: reply }]); setDraft("");

    } catch (e) { if (active.current) setError(String(e)); }
    finally { inFlight.current = false; if (active.current) setPending(false); }
  }
  return <Sheet className="pip-chat" title="Tea with Pip" subtitle="Your little room companion · AI conversation" onClose={onClose}>
    <div className="pip-chat-welcome"><NeatifyMascot size={72} state={pending ? "idle" : "happy"}/><p>{pending ? "Let me think over a sip of tea…" : "Pull up a chair. A tidy plan, a small question, or just a hello?"}</p></div>
    <div className="pip-chat-tools"><button className="text-button" onClick={() => setSettings(v => !v)} aria-expanded={settings}>Connection {settings ? "−" : "+"}</button><button className="text-button" disabled={pending || !messages.length} onClick={() => {setMessages([]); setError("");}}>Clear conversation</button></div>
    {settings && <div className="pip-chat-connection">
      <AiConnection disabled={pending}/>
      <p className="setting-help">Chat is cleared on close. The latest 10 exchanges are sent with each message; files are never attached.</p>
      <label className="check-row"><input type="checkbox" checked={consent} disabled={pending} onChange={e => setConsent(e.target.checked)}/>Allow sending my conversation to {providers[config.provider]}{config.provider === "custom" ? ` (${config.endpoint})` : ""}.</label>
    </div>}
    <div className="pip-chat-log" role="log" aria-label="Conversation with Pip" aria-live="polite">
      {messages.map((m, i) => <div key={i} className={`pip-message ${m.role}`}><small>{m.role === "user" ? "You" : "Pip"}</small><p>{m.content}</p></div>)}
      {pending && <><div className="pip-message user"><small>You</small><p>{draft}</p></div><p role="status" className="pip-thinking">Pip is thinking<span aria-hidden="true"> · · ·</span></p></>}
      <div ref={end}/>
    </div>
    {!messages.length && !pending && <div className="pip-chat-prompts">{["Help me start a five-minute tidy", "How should I name my folders?", "Tell me about your room"].map(prompt => <button key={prompt} onClick={() => setDraft(prompt)}>{prompt}</button>)}</div>}
    <form onSubmit={e => {e.preventDefault(); void send();}}>
      <label className="field">Message Pip<textarea rows={3} maxLength={4000} placeholder="What’s on your mind?" value={draft} disabled={pending} onChange={e => setDraft(e.target.value)}/></label>
      {error && <p role="alert" className="error-message">{error} Your message is still below; you can retry.</p>}
      <footer className="sheet-footer"><small>Closing clears this chat. Pip can suggest, but cannot move files.</small><button className="primary" disabled={pending || !draft.trim() || !config.apiKey.trim() || !config.model.trim() || !consent} type="submit">{pending ? "Thinking…" : error ? "Retry message →" : "Send to Pip →"}</button></footer>
    </form>
  </Sheet>;
}
