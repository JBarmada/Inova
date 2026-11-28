// Adapts the Ollama JSON schemas for Claude structured outputs, and reads Claude's reply.
use serde_json::{Map, Value};

/// Claude structured outputs need `additionalProperties: false` on every object; numeric and
/// length bounds are dropped here because the frontend validators already enforce them.
pub fn strict(schema: &Value) -> Value {
    match schema {
        Value::Object(fields) => {
            let mut out = Map::new();
            for (key, value) in fields {
                if matches!(key.as_str(), "minimum" | "maximum" | "minItems" | "maxItems") { continue; }
                out.insert(key.clone(), strict(value));
            }
            if out.get("type").and_then(Value::as_str) == Some("object") {
                out.insert("additionalProperties".into(), Value::Bool(false));
            }
            Value::Object(out)
        }
        Value::Array(items) => Value::Array(items.iter().map(strict).collect()),
        other => other.clone(),
    }
}

pub fn text_from(status: u16, body: &Value) -> Result<String, String> {
    match status {
        200 => {}
        401 | 403 => return Err("Claude didn't accept the API key; used the local model instead.".into()),
        429 => return Err("Claude was busy; used the local model instead.".into()),
        _ => return Err(format!("Claude couldn't answer ({status}); used the local model instead.")),
    }
    match body["stop_reason"].as_str() {
        Some("refusal") => return Err("Claude declined; used the local model instead.".into()),
        Some("max_tokens") => return Err("Claude's answer was cut off; used the local model instead.".into()),
        _ => {}
    }
    body["content"].as_array()
        .and_then(|blocks| blocks.iter().find(|block| block["type"] == "text"))
        .and_then(|block| block["text"].as_str())
        .map(str::to_owned)
        .ok_or_else(|| "Claude returned no answer; used the local model instead.".into())
}

#[cfg(test)]
mod tests {
    use super::{strict, text_from};
    use serde_json::json;

    #[test]
    fn makes_objects_strict_and_drops_bounds() {
        let schema = json!({"type":"object","properties":{"steps":{"type":"array","maxItems":3,
            "items":{"type":"object","properties":{"minutes":{"type":"integer","minimum":1}}}}}});
        let out = strict(&schema);
        assert_eq!(out["additionalProperties"], false);
        assert_eq!(out["properties"]["steps"]["items"]["additionalProperties"], false);
        assert!(out["properties"]["steps"].get("maxItems").is_none());
        assert!(out["properties"]["steps"]["items"]["properties"]["minutes"].get("minimum").is_none());
    }

    #[test]
    fn reads_text_and_reports_failures() {
        let ok = json!({"stop_reason":"end_turn","content":[{"type":"thinking","thinking":""},{"type":"text","text":"{\"reply\":\"hi\"}"}]});
        assert_eq!(text_from(200, &ok).unwrap(), "{\"reply\":\"hi\"}");
        assert!(text_from(401, &json!({})).unwrap_err().contains("API key"));
        assert!(text_from(200, &json!({"stop_reason":"refusal","content":[]})).unwrap_err().contains("declined"));
    }
}
