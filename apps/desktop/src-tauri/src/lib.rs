use tauri::{Url, WebviewUrl, WebviewWindowBuilder};

/// Server the desktop window opens when nothing else is configured.
const DEFAULT_SERVER_URL: &str = "http://localhost:3000";

/// Resolves the OpenMeet server URL.
///
/// Order: `OPENMEET_SERVER_URL` at runtime, then `OPENMEET_SERVER_URL` at
/// build time (baked into the binary), then `DEFAULT_SERVER_URL`.
fn server_url() -> Url {
  let candidates = [
    std::env::var("OPENMEET_SERVER_URL").ok(),
    option_env!("OPENMEET_SERVER_URL").map(str::to_owned),
  ];

  for candidate in candidates.into_iter().flatten() {
    let trimmed = candidate.trim();
    if trimmed.is_empty() {
      continue;
    }
    match Url::parse(trimmed) {
      Ok(url) if matches!(url.scheme(), "http" | "https") => return url,
      _ => log::warn!("ignoring invalid OPENMEET_SERVER_URL: {trimmed}"),
    }
  }

  Url::parse(DEFAULT_SERVER_URL).expect("default server URL is valid")
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }

      WebviewWindowBuilder::new(app, "main", WebviewUrl::External(server_url()))
        .title("OpenMeet")
        .inner_size(1280.0, 840.0)
        .min_inner_size(900.0, 600.0)
        .resizable(true)
        .fullscreen(false)
        .build()?;

      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while running OpenMeet");
}
