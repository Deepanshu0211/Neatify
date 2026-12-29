import { createContext, ReactNode, useContext, useState } from "react";
export const providers = {openrouter:"OpenRouter",openai:"OpenAI (ChatGPT models)",anthropic:"Anthropic (Claude)",gemini:"Google Gemini",custom:"Custom OpenAI-compatible"};
export type AiConfig = {provider:keyof typeof providers; apiKey:string; model:string; endpoint:string};
const empty: AiConfig = {provider:"openrouter",apiKey:"",model:"",endpoint:""};
const Context = createContext({config:empty, update:(_v:AiConfig) => {}});
export function AiProvider({children}:{children:ReactNode}) {
  const [config, setConfig] = useState(empty);
  const [profiles, setProfiles] = useState<Partial<Record<AiConfig["provider"],AiConfig>>>({});
  function update(next:AiConfig) {
    setProfiles(p => ({...p,[config.provider]:config}));
    setConfig(next.provider === config.provider ? next : profiles[next.provider] || {...empty,provider:next.provider});
  }
  return <Context.Provider value={{config,update}}>{children}</Context.Provider>;
}
export const useAi = () => useContext(Context);
export function AiConnection({disabled=false}:{disabled?:boolean}) {
  const {config,update} = useAi();
  return <fieldset disabled={disabled} className="ai-connection"><legend>AI connection</legend>
    <label className="field">Provider<select value={config.provider} onChange={e => update({...config,provider:e.target.value as AiConfig["provider"]})}>{Object.entries(providers).map(([id,label]) => <option key={id} value={id}>{label}</option>)}</select></label>
    {config.provider === "custom" && <label className="field">Chat completions URL<input type="url" placeholder="https://your-provider.com/v1/chat/completions" value={config.endpoint} onChange={e=>update({...config,endpoint:e.target.value,apiKey:""})}/><small>Enter the full HTTPS endpoint. Changing it clears this key.</small></label>}
    <label className="field">API key<input type="password" autoComplete="off" spellCheck={false} value={config.apiKey} onChange={e=>update({...config,apiKey:e.target.value})}/></label>
    <label className="field">Model ID<input placeholder={config.provider === "openrouter" ? "provider/model-id" : "Model ID from your provider"} value={config.model} onChange={e=>update({...config,model:e.target.value})}/></label>
    <p className="setting-help">Used by Pip chat and AI sorting. Keys stay in memory for this app session, never in saved preferences. API billing is separate from chat subscriptions. Custom providers must support chat completions.</p>
    <button className="text-button" type="button" onClick={()=>update({...config,apiKey:""})}>Clear this key</button>
  </fieldset>;
}
