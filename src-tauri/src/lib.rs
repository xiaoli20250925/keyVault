use serde::{Deserialize, Serialize};
use std::sync::Mutex;
use tauri::State;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ApiKey {
    id: String,
    name: String,
    provider: String,
    api_key: String,
    created_at: String,
}

#[derive(Default)]
struct AppState {
    api_keys: Mutex<Vec<ApiKey>>,
}

#[tauri::command]
fn get_api_keys(state: State<AppState>) -> Result<Vec<ApiKey>, String> {
    let keys = state.api_keys.lock().map_err(|e| e.to_string())?;
    Ok(keys.clone())
}

#[tauri::command]
fn add_api_key(
    name: String,
    provider: String,
    api_key: String,
    state: State<AppState>,
) -> Result<ApiKey, String> {
    let id = uuid::Uuid::new_v4().to_string();
    let created_at = chrono::Local::now().to_rfc3339();
    
    let new_key = ApiKey {
        id: id.clone(),
        name,
        provider,
        api_key,
        created_at,
    };
    
    let mut keys = state.api_keys.lock().map_err(|e| e.to_string())?;
    keys.push(new_key.clone());
    
    Ok(new_key)
}

#[tauri::command]
fn update_api_key(
    id: String,
    name: String,
    provider: String,
    api_key: String,
    state: State<AppState>,
) -> Result<ApiKey, String> {
    let mut keys = state.api_keys.lock().map_err(|e| e.to_string())?;
    
    if let Some(key) = keys.iter_mut().find(|k| k.id == id) {
        key.name = name;
        key.provider = provider;
        key.api_key = api_key;
        Ok(key.clone())
    } else {
        Err("API key not found".to_string())
    }
}

#[tauri::command]
fn delete_api_key(id: String, state: State<AppState>) -> Result<(), String> {
    let mut keys = state.api_keys.lock().map_err(|e| e.to_string())?;
    keys.retain(|k| k.id != id);
    Ok(())
}

#[tauri::command]
async fn check_api_key(provider: String, api_key: String) -> Result<bool, String> {
    // 根据不同的provider检查API key的有效性
    match provider.as_str() {
        "OpenAI" => check_openai_key(api_key).await,
        "Anthropic" => check_anthropic_key(api_key).await,
        "Google" => check_google_key(api_key).await,
        "Mistral" => check_mistral_key(api_key).await,
        _ => Ok(true), // 默认返回true
    }
}

async fn check_openai_key(api_key: String) -> Result<bool, String> {
    let client = reqwest::Client::new();
    let response = client
        .get("https://api.openai.com/v1/models")
        .header("Authorization", format!("Bearer {}", api_key))
        .send()
        .await
        .map_err(|e| e.to_string())?;
    
    Ok(response.status().is_success())
}

async fn check_anthropic_key(api_key: String) -> Result<bool, String> {
    let client = reqwest::Client::new();
    let response = client
        .post("https://api.anthropic.com/v1/messages")
        .header("x-api-key", api_key)
        .header("anthropic-version", "2023-06-01")
        .header("content-type", "application/json")
        .body(r#"{"model":"claude-3-haiku-20240307","max_tokens":1,"messages":[{"role":"user","content":"test"}]}"#)
        .send()
        .await
        .map_err(|e| e.to_string())?;
    
    Ok(response.status().as_u16() == 200 || response.status().as_u16() == 400)
}

async fn check_google_key(api_key: String) -> Result<bool, String> {
    let client = reqwest::Client::new();
    let url = format!("https://generativelanguage.googleapis.com/v1beta/models?key={}", api_key);
    let response = client
        .get(&url)
        .send()
        .await
        .map_err(|e| e.to_string())?;
    
    Ok(response.status().is_success())
}

async fn check_mistral_key(api_key: String) -> Result<bool, String> {
    let client = reqwest::Client::new();
    let response = client
        .get("https://api.mistral.ai/v1/models")
        .header("Authorization", format!("Bearer {}", api_key))
        .send()
        .await
        .map_err(|e| e.to_string())?;
    
    Ok(response.status().is_success())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(AppState::default())
        .invoke_handler(tauri::generate_handler![
            get_api_keys,
            add_api_key,
            update_api_key,
            delete_api_key,
            check_api_key
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
