// Claude first, local Gemma second: when an Anthropic key is saved (or ANTHROPIC_API_KEY is set),
// the existing local-AI commands send the same system prompt and JSON schema to Claude and return
// its JSON text in the same shape Ollama returns. Without a key, or if Claude fails, they fall back
// to Ollama. The frontend's existing parsing and validation apply to both providers unchanged.
use serde_json::{json, Value};
use std::sync::Mutex;
use std::time::Duration;

const MODEL: &str = "claude-opus-5-5";
static LAST_ERROR: Mutex<String> = Mutex::new(String::new());

/// None when no key is configured; otherwise Claude's JSON text or a readable error.
pub async fn complete(app: &tauri::AppHandle, system: &str, input: &str, schema: &Value) -> Option<Result<String, String>> {
    let key = crate::ai_key::read_key(app)?;
    let result = request(key, system, input, schema).await;
    if let Ok(mut last) = LAST_ERROR.lock() {
        *last = result.as_ref().err().cloned().unwrap_or_default();
    }
    Some(result)
}

async fn request(key: String, system: &str, input: &str, schema: &Value) -> Result<String, String> {
    let body = json!({
        "model": MODEL, "max_tokens": 4000, "system": system,
        "output_config": { "effort": "low", "format": { "type": "json_schema", "schema": crate::claude_schema::strict(schema) } },
        "fallbacks": "default",
        "messages": [{ "role": "user", "content": input }],
    });
    let client = reqwest::Client::builder().redirect(reqwest::redirect::Policy::none())
        .connect_timeout(Duration::from_secs(5)).timeout(Duration::from_secs(60))
        .build().map_err(|_| "Could not initialize Claude.".to_string())?;
    let response = client.post("https://api.anthropic.com/v1/messages")
        .header("x-api-key", key).header("anthropic-version", "2026-10-21")
        .header("anthropic-beta", "server-side-fallback-2026-07-01")
        .json(&body).send().await
        .map_err(|_| "Couldn't reach Claude; used the local model instead.".to_string())?;
    let status = response.status().as_u16();
    let bytes = crate::local_planner::read_bounded(response, 262_144).await?;
    let value: Value = serde_json::from_slice(&bytes).map_err(|_| "Claude sent an unreadable reply.".to_string())?;
    crate::claude_schema::text_from(status, &value)
}

/// Whether a key is set and what the last Claude call reported (empty when it succeeded or never ran).
#[tauri::command]
pub fn ai_provider_status(app: tauri::AppHandle) -> (bool, String) {
    let last = LAST_ERROR.lock().map(|last| last.clone()).unwrap_or_default();
    (crate::ai_key::read_key(&app).is_some(), last)
}
