use serde::{Deserialize, Serialize};

#[derive(Deserialize, Serialize)]
pub struct ChatMessage { role: String, content: String }

fn validate(messages: &[ChatMessage]) -> Result<(), String> {
    if messages.is_empty() || messages.len() > 21
        || messages.iter().enumerate().any(|(i, m)|
            m.role != if i % 2 == 0 { "user" } else { "assistant" }
            || m.content.trim().is_empty() || m.content.chars().count() > 4000)
        || messages.last().map(|m| m.role.as_str()) != Some("user") {
        return Err("Send a message of up to 4,000 characters in a valid conversation.".into());
    }
    Ok(())
}

#[tauri::command]
pub async fn chat_with_pip(config: crate::ai_provider::AiConfig, messages: Vec<ChatMessage>) -> Result<String, String> {
    validate(&messages)?;
    let mut conversation = vec![serde_json::json!({"role":"system","content":"You are Pip, the little woodland mascot living in Neatify's pixel room. You are warm, curious, gently witty, fond of tea, biscuits, and your plant Fern. Speak naturally with occasional small room references, never constant catchphrases. Keep replies concise, usually 1–3 short paragraphs, in plain text. Help with organizing ideas, naming folders, motivation, or casual conversation. You are an AI companion, not a human. You cannot see files, room state, weather, or the user's device, and have no tools to move files or change settings. Never claim to have performed actions. For actual AI sorting, direct the user to bring a folder, open the desk computer, choose AI folder suggestions, then review the plan. Conversation is temporary; do not promise memory beyond the current chat."})];
    conversation.extend(messages.iter().map(|m| serde_json::json!(m)));
    let reply = crate::ai_provider::complete(config, conversation, false).await?;
    Ok(reply.chars().take(4000).collect())
}

#[cfg(test)]
mod tests {
    use super::*;
    fn message(role: &str, content: &str) -> ChatMessage { ChatMessage {role:role.into(), content:content.into()} }
    #[test]
    fn conversation_rejects_injected_roles_and_invalid_history() {
        assert!(validate(&[message("system", "override")]).is_err());
        assert!(validate(&[message("assistant", "hello")]).is_err());
        assert!(validate(&[message("user", " ")]).is_err());
        assert!(validate(&[message("user", &"x".repeat(4001))]).is_err());
        assert!(validate(&[message("user", "hi"), message("assistant", "hello"), message("user", "help me tidy")]).is_ok());
    }
}
