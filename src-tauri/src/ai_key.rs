// The Anthropic API key lives only on the Rust side: an ANTHROPIC_API_KEY environment variable,
// or a key the user saved, kept in the app data folder with owner-only permissions.
// The webview can save or remove it, and ask whether one exists, but can never read it back.
use std::fs;
use std::path::PathBuf;
use tauri::Manager;

const FILE: &str = "anthropic-key";

fn key_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(|error| error.to_string())?;
    fs::create_dir_all(&dir).map_err(|error| error.to_string())?;
    Ok(dir.join(FILE))
}

pub fn read_key(app: &tauri::AppHandle) -> Option<String> {
    if let Ok(key) = std::env::var("ANTHROPIC_API_KEY") {
        if !key.trim().is_empty() {
            return Some(key.trim().to_string());
        }
    }
    let saved = fs::read_to_string(key_path(app).ok()?).ok()?;
    let saved = saved.trim();
    (!saved.is_empty()).then(|| saved.to_string())
}

#[tauri::command]
pub fn ai_key_status(app: tauri::AppHandle) -> bool {
    read_key(&app).is_some()
}

#[tauri::command]
pub fn save_ai_key(app: tauri::AppHandle, key: String) -> Result<(), String> {
    let key = key.trim();
    if !key.starts_with("sk-ant-") || key.len() < 20 || key.len() > 300 {
        return Err("That doesn't look like an Anthropic API key (it starts with sk-ant-).".into());
    }
    let path = key_path(&app)?;
    fs::write(&path, key).map_err(|error| error.to_string())?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        fs::set_permissions(&path, fs::Permissions::from_mode(0o600)).map_err(|error| error.to_string())?;
    }
    Ok(())
}

#[tauri::command]
pub fn remove_ai_key(app: tauri::AppHandle) -> Result<(), String> {
    let path = key_path(&app)?;
    if path.exists() {
        fs::remove_file(path).map_err(|error| error.to_string())?;
    }
    Ok(())
}
