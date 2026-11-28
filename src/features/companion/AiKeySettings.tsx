import { useEffect, useState } from "react";
import { isTauri } from "@tauri-apps/api/core";
import { aiProviderStatus, removeAiKey, saveAiKey, type AiProvider } from "../../services/aiKey";

/**
 * Settings row for the optional Claude key. The key goes to the Rust backend and is never read
 * back into the page; this shows which AI answers chat and planning, and Claude's last problem.
 */
export function AiKeySettings() {
  const [status, setStatus] = useState<AiProvider>({ claudeKey: false, lastClaudeError: "" });
  const configured = status.claudeKey;
  const refresh = () => aiProviderStatus().then(setStatus).catch(() => undefined);
  const [editing, setEditing] = useState(false);
  const [key, setKey] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => { void refresh(); }, []);
  if (!isTauri()) return <p className="setting-note">Claude key: desktop app only. The preview uses local Gemma.</p>;
  async function save() {
    try {
      await saveAiKey(key);
      setKey(""); setEditing(false); void refresh(); setMessage("Key saved on this computer. Chat and planning now ask Claude first.");
    } catch (error) { setMessage(error instanceof Error ? error.message : String(error)); }
  }
  async function remove() {
    try { await removeAiKey(); await refresh(); setMessage("Key removed. Using local Gemma."); }
    catch (error) { setMessage(error instanceof Error ? error.message : String(error)); }
  }
  return <div className="ai-settings">
    <p className="setting-row"><span>AI</span><span className="setting-value">{configured ? "Claude, then Gemma" : "Local Gemma"}</span></p>
    {!editing && <div className="ai-settings-actions">
      <button type="button" onClick={() => { setEditing(true); setMessage(""); }}>{configured ? "Change key" : "Add Anthropic key"}</button>
      {configured && <button type="button" onClick={() => void remove()}>Remove</button>}
    </div>}
    {editing && <form className="ai-settings-form" onSubmit={(event) => { event.preventDefault(); void save(); }}>
      <label>Anthropic API key<input type="password" autoComplete="off" value={key} placeholder="sk-ant-…"
        onChange={(event) => setKey(event.target.value)} /></label>
      <div className="ai-settings-actions"><button type="submit" disabled={!key.trim()}>Save</button>
        <button type="button" onClick={() => { setEditing(false); setKey(""); }}>Cancel</button></div>
    </form>}
    <p className="setting-note">With a key, chat and quest planning go to Claude (your Anthropic account); if Claude fails, local Gemma answers.</p>
    {configured && status.lastClaudeError && <p className="setting-note">Last Claude problem: {status.lastClaudeError}</p>}
    {message && <p className="setting-note" role="status">{message}</p>}
  </div>;
}
