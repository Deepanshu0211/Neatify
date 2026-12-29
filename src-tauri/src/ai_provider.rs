use serde::Deserialize;
use serde_json::{json, Value};
#[derive(Deserialize)]
#[serde(rename_all="camelCase")]
pub struct AiConfig {pub provider:String,pub api_key:String,pub model:String,pub endpoint:String}
fn endpoint(c:&AiConfig) -> Result<String,String> {
    let url = match c.provider.as_str() {
        "openrouter" => "https://openrouter.ai/api/v1/chat/completions",
        "openai" => "https://api.openai.com/v1/chat/completions",
        "gemini" => "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
        "anthropic" => "https://api.anthropic.com/v1/messages",
        "custom" => c.endpoint.trim(),
        _ => return Err("Choose a supported AI provider.".into())
    };
    let parsed = reqwest::Url::parse(url).map_err(|_| "Enter a valid HTTPS endpoint.")?;
    if parsed.scheme() != "https" || parsed.host_str().is_none() || !parsed.username().is_empty() || parsed.password().is_some() || parsed.query().is_some() || parsed.fragment().is_some() {
        return Err("Use an HTTPS endpoint without credentials, query parameters or fragments.".into());
    }
    Ok(url.into())
}
pub async fn complete(c:AiConfig, messages:Vec<Value>, structured:bool) -> Result<String,String> {
    let url = endpoint(&c)?;
    if c.api_key.trim().is_empty() || c.model.trim().is_empty() {return Err("Add your API key and model in AI settings.".into());}
    let client = reqwest::Client::builder().timeout(std::time::Duration::from_secs(90)).redirect(reqwest::redirect::Policy::none()).build().map_err(|_| "Could not connect to AI")?;
    let mut body = json!({"model":c.model.trim(),"messages":messages});
    let mut request = client.post(url);
    if c.provider == "anthropic" {
        body["system"] = messages[0]["content"].clone();
        body["messages"] = json!(&messages[1..]);
        body["max_tokens"] = json!(if structured {8192} else {1000});
        request = request.header("x-api-key",c.api_key.trim()).header("anthropic-version","2023-06-01");
    } else {
        request = request.bearer_auth(c.api_key.trim());
        body[if c.provider == "openai" {"max_completion_tokens"} else {"max_tokens"}] = json!(if structured {8192} else {4096});
        if structured {body["response_format"] = json!({"type":"json_object"});}
    }
    let response = request.json(&body).send().await.map_err(|_| "Could not reach your AI provider. Check your connection and retry.")?;
    if !response.status().is_success() {return Err(format!("AI request failed (HTTP {}). Check your key, model, credits and provider compatibility.",response.status().as_u16()));}
    let body:Value = response.json().await.map_err(|_| "Your provider returned an unreadable reply.")?;
    let content = if c.provider == "anthropic" {body["content"].as_array().map(|parts| parts.iter().filter_map(|p| p["text"].as_str()).collect::<Vec<_>>().join("\n"))}
        else {body["choices"][0]["message"]["content"].as_str().map(str::to_string)};
    content.filter(|s| !s.trim().is_empty()).ok_or("The model returned no text. Try another model or retry.".into())
}
#[cfg(test)] mod tests {
    use super::*;
    #[test] fn custom_endpoints_cannot_leak_keys_through_urls() {
        let mut c = AiConfig{provider:"custom".into(),api_key:"".into(),model:"".into(),endpoint:"http://example.com".into()};
        assert!(endpoint(&c).is_err()); c.endpoint="https://user:pass@example.com".into(); assert!(endpoint(&c).is_err());
        c.endpoint="https://example.com/v1/chat/completions".into(); assert!(endpoint(&c).is_ok());
    }
}
