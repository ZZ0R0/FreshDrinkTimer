// FreshDrinkTimer — Tauri library: commands, plugins, setup

pub mod profiles;
pub mod thermo;

use thermo::{CoolingRequest, CoolingResult};

// ── Tauri commands ──────────────────────────────────────────────────

#[tauri::command]
fn compute_cooling_time(request: CoolingRequest) -> Result<CoolingResult, String> {
    thermo::compute_cooling_time(&request).map_err(|e| e.to_string())
}

#[tauri::command]
fn get_environment_temp(mode: thermo::CoolingMode) -> f64 {
    profiles::get_environment(&mode).t_env_c
}

// ── App builder ─────────────────────────────────────────────────────

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_http::init())
        .invoke_handler(tauri::generate_handler![
            compute_cooling_time,
            get_environment_temp,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
