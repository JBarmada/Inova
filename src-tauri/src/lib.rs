mod ai_key;
mod claude;
mod claude_schema;
mod floating;
mod lifecycle;
mod local_planner;
mod local_plan;
mod local_chat;

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::default().build())
        .invoke_handler(tauri::generate_handler![floating::resize_floating, lifecycle::quit_app, local_planner::local_quest, local_planner::local_model_available, local_plan::local_quest_plan, local_chat::local_companion_reply,
            ai_key::ai_key_status, ai_key::save_ai_key, ai_key::remove_ai_key, claude::ai_provider_status])
        .run(tauri::generate_context!())
        .expect("Inova could not start");
}
