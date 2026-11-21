//! OpenMeet desktop shell.
//!
//! The main window starts on a small local page (`shell/index.html`) that
//! checks the configured server and then navigates to it. The web app itself
//! always comes from the company's server; nothing of it is bundled here.

mod config;
mod updates;

use std::collections::HashSet;
use std::sync::Mutex;
use std::time::Duration;

use serde::Serialize;
use tauri::ipc::CapabilityBuilder;
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::webview::NewWindowResponse;
use tauri::{
  AppHandle, Manager, Runtime, State, Theme, Url, WebviewUrl, WebviewWindow, WebviewWindowBuilder,
};
use tauri_plugin_deep_link::DeepLinkExt;
use tauri_plugin_notification::NotificationExt;
use tauri_plugin_opener::OpenerExt;

use config::{ManagedSettings, ServerSource};

const MAIN_WINDOW: &str = "main";
const BRIDGE_JS: &str = include_str!("bridge.js");

/// Commands the configured server's pages may call. Everything else is denied
/// to remote content.
const REMOTE_PERMISSIONS: [&str; 4] = [
  "allow-desktop-hello",
  "allow-desktop-notify",
  "allow-desktop-badge",
  "allow-desktop-theme",
];

struct AppState {
  managed: ManagedSettings,
  /// Origin the main window currently shows, once the shell opened it.
  server: Mutex<Option<Url>>,
  /// Meeting slug from an `openmeet://join/<slug>` link that arrived before a
  /// server was configured.
  pending_slug: Mutex<Option<String>>,
  /// Origins that already received the remote capability.
  granted: Mutex<HashSet<String>>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ShellState {
  server: Option<String>,
  source: Option<ServerSource>,
  locked: bool,
  theme: Option<String>,
  version: String,
  managed_config_path: String,
}

#[derive(serde::Deserialize)]
struct HealthResponse {
  #[serde(default)]
  service: String,
}

/// Local URL of the setup page. Windows serves app assets from
/// `http://tauri.localhost`, macOS and Linux from `tauri://localhost`.
fn shell_url(query: &str) -> Url {
  let base = if cfg!(windows) {
    "http://tauri.localhost/index.html"
  } else {
    "tauri://localhost/index.html"
  };
  let mut url = Url::parse(base).expect("shell URL is valid");
  if !query.is_empty() {
    url.set_query(Some(query));
  }
  url
}

fn main_window<R: Runtime>(app: &AppHandle<R>) -> Option<WebviewWindow<R>> {
  app.get_webview_window(MAIN_WINDOW)
}

fn focus_main<R: Runtime>(app: &AppHandle<R>) {
  if let Some(window) = main_window(app) {
    let _ = window.unminimize();
    let _ = window.show();
    let _ = window.set_focus();
  }
}

fn same_origin(a: &Url, b: &Url) -> bool {
  a.origin() == b.origin()
}

async fn check_health(server: &Url) -> Result<(), String> {
  if rustls::crypto::CryptoProvider::get_default().is_none() {
    let _ = rustls::crypto::ring::default_provider().install_default();
  }
  let host = match (server.host_str(), server.port()) {
    (Some(host), Some(port)) => format!("{host}:{port}"),
    (Some(host), None) => host.to_owned(),
    _ => "the server".to_owned(),
  };
  let endpoint = server.join("api/health").map_err(|error| error.to_string())?;
  let client = reqwest::Client::builder()
    .timeout(Duration::from_secs(8))
    .build()
    .map_err(|error| error.to_string())?;

  let response = client
    .get(endpoint)
    .header("accept", "application/json")
    .send()
    .await
    .map_err(|_| format!("Could not reach {host}. Check the address and your network connection."))?;

  let not_openmeet = || format!("{host} responded, but it is not an OpenMeet server.");
  if !response.status().is_success() {
    return Err(not_openmeet());
  }
  let body: HealthResponse = response.json().await.map_err(|_| not_openmeet())?;
  if body.service != "openmeet" {
    return Err(not_openmeet());
  }
  Ok(())
}

/// Gives the server's pages access to the desktop bridge commands.
fn grant_remote(app: &AppHandle, server: &Url) -> Result<(), String> {
  let origin = server.origin().ascii_serialization();
  let state = app.state::<AppState>();
  let mut granted = state.granted.lock().unwrap();
  if granted.contains(&origin) {
    return Ok(());
  }
  let mut capability = CapabilityBuilder::new(format!("server-{}", granted.len()))
    .remote(format!("{origin}/*"))
    .window(MAIN_WINDOW);
  for permission in REMOTE_PERMISSIONS {
    capability = capability.permission(permission);
  }
  app
    .add_capability(capability)
    .map_err(|error| error.to_string())?;
  granted.insert(origin);
  Ok(())
}

/// Points the main window at the server, or at a pending meeting on it.
fn open_server_url(app: &AppHandle, server: Url) -> Result<(), String> {
  grant_remote(app, &server)?;
  let state = app.state::<AppState>();
  *state.server.lock().unwrap() = Some(server.clone());

  let target = match state.pending_slug.lock().unwrap().take() {
    Some(slug) => server.join(&format!("m/{slug}")).unwrap_or(server),
    None => server,
  };
  let window = main_window(app).ok_or("The main window is not open.")?;
  window.navigate(target).map_err(|error| error.to_string())
}

#[tauri::command]
fn shell_state(app: AppHandle, state: State<'_, AppState>) -> ShellState {
  let choice = config::resolve(&app, &state.managed);
  ShellState {
    server: choice.as_ref().map(|choice| choice.url.to_string()),
    source: choice.as_ref().map(|choice| choice.source),
    locked: choice.as_ref().is_some_and(|choice| choice.locked),
    theme: config::load_user(&app).theme,
    version: app.package_info().version.to_string(),
    managed_config_path: config::managed_config_path().display().to_string(),
  }
}

/// Validates an address the user typed. Returns the normalized origin.
#[tauri::command]
async fn check_server(url: String) -> Result<String, String> {
  let server = config::normalize_server(&url)?;
  check_health(&server).await?;
  Ok(server.to_string())
}

/// Validates, saves and opens a server the user chose on the setup screen.
#[tauri::command]
async fn save_server(app: AppHandle, url: String) -> Result<(), String> {
  let state = app.state::<AppState>();
  if config::resolve(&app, &state.managed).is_some_and(|choice| choice.locked) {
    return Err("Your organization manages the server address for this app.".into());
  }
  let server = config::normalize_server(&url)?;
  check_health(&server).await?;

  let mut settings = config::load_user(&app);
  settings.server = Some(server.to_string());
  config::save_user(&app, &settings).map_err(|error| format!("Could not save the address: {error}"))?;
  open_server_url(&app, server)
}

/// Opens the configured server after the shell confirmed it is reachable.
#[tauri::command]
async fn open_server(app: AppHandle) -> Result<(), String> {
  let state = app.state::<AppState>();
  let choice = config::resolve(&app, &state.managed).ok_or("No server is configured.")?;
  check_health(&choice.url).await?;
  open_server_url(&app, choice.url)
}

#[tauri::command]
fn desktop_hello() {}

#[tauri::command]
fn desktop_notify(app: AppHandle, title: String, body: String) -> Result<(), String> {
  let title: String = title.chars().take(120).collect();
  let body: String = body.chars().take(400).collect();
  app
    .notification()
    .builder()
    .title(if title.trim().is_empty() {
      "OpenMeet".to_owned()
    } else {
      title
    })
    .body(body)
    .show()
    .map_err(|error| error.to_string())
}

#[cfg(windows)]
fn badge_dot() -> tauri::image::Image<'static> {
  // 16x16 brand-red dot for the taskbar overlay. Windows has no numeric badge.
  let size = 16u32;
  let mut rgba = Vec::with_capacity((size * size * 4) as usize);
  for y in 0..size {
    for x in 0..size {
      let dx = x as f32 - 7.5;
      let dy = y as f32 - 7.5;
      let inside = dx * dx + dy * dy <= 56.0;
      rgba.extend_from_slice(if inside {
        &[0xD9, 0x2D, 0x33, 0xFF]
      } else {
        &[0, 0, 0, 0]
      });
    }
  }
  tauri::image::Image::new_owned(rgba, size, size)
}

#[tauri::command]
fn desktop_badge(window: WebviewWindow, count: i64) -> Result<(), String> {
  let count = count.clamp(0, 9999);
  #[cfg(windows)]
  {
    let icon = (count > 0).then(badge_dot);
    window.set_overlay_icon(icon).map_err(|error| error.to_string())
  }
  #[cfg(not(windows))]
  {
    window
      .set_badge_count((count > 0).then_some(count))
      .map_err(|error| error.to_string())
  }
}

#[tauri::command]
fn desktop_theme(app: AppHandle, window: WebviewWindow, theme: String) -> Result<(), String> {
  let native = match theme.as_str() {
    "light" => Some(Theme::Light),
    "dark" => Some(Theme::Dark),
    "system" => None,
    _ => return Ok(()),
  };
  let _ = window.set_theme(native);
  let mut settings = config::load_user(&app);
  if settings.theme.as_deref() != Some(theme.as_str()) {
    settings.theme = Some(theme);
    config::save_user(&app, &settings)?;
  }
  Ok(())
}

/// Handles `openmeet://join/<slug>`.
fn handle_deep_link(app: &AppHandle, url: &Url) {
  if url.scheme() != "openmeet" {
    return;
  }
  focus_main(app);
  let is_join = url.host_str() == Some("join");
  let slug = url.path().trim_matches('/').to_owned();
  let valid = !slug.is_empty()
    && slug.len() <= 128
    && slug
      .chars()
      .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_');
  if !is_join || !valid {
    log::warn!("ignoring deep link {url}");
    return;
  }

  let state = app.state::<AppState>();
  let current = state.server.lock().unwrap().clone();
  match current {
    Some(server) => {
      if let (Ok(target), Some(window)) = (server.join(&format!("m/{slug}")), main_window(app)) {
        let _ = window.navigate(target);
      }
    }
    // Opened once the shell connects to a server.
    None => *state.pending_slug.lock().unwrap() = Some(slug),
  }
}

fn show_change_server(app: &AppHandle) {
  focus_main(app);
  if let Some(window) = main_window(app) {
    let _ = window.navigate(shell_url("change=1"));
  }
}

fn build_menu(app: &AppHandle) -> tauri::Result<Menu<tauri::Wry>> {
  let menu = Menu::default(app)?;
  let change = MenuItem::with_id(app, "change-server", "Change server...", true, None::<&str>)?;
  let reload = MenuItem::with_id(app, "reload", "Reload", true, Some("CmdOrCtrl+R"))?;
  let updates = MenuItem::with_id(app, "check-updates", "Check for updates...", true, None::<&str>)?;
  let separator = PredefinedMenuItem::separator(app)?;

  // macOS: the app menu, after "About". Elsewhere: the top of the File menu.
  if let Some(first) = menu.items()?.first().and_then(|item| item.as_submenu().cloned()) {
    let start = if cfg!(target_os = "macos") { 1 } else { 0 };
    first.insert(&separator, start)?;
    first.insert(&updates, start)?;
    first.insert(&reload, start)?;
    first.insert(&change, start)?;
  }
  Ok(menu)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    // Must be first: a second launch (or a deep link on Windows and Linux)
    // focuses the running app instead of opening another one.
    .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
      focus_main(app);
    }))
    .plugin(tauri_plugin_deep_link::init())
    .plugin(tauri_plugin_window_state::Builder::default().build())
    .plugin(tauri_plugin_notification::init())
    .plugin(tauri_plugin_opener::init())
    .plugin(tauri_plugin_dialog::init())
    .plugin(tauri_plugin_updater::Builder::new().build())
    .manage(AppState {
      managed: config::load_managed(),
      server: Mutex::new(None),
      pending_slug: Mutex::new(None),
      granted: Mutex::new(HashSet::new()),
    })
    .invoke_handler(tauri::generate_handler![
      shell_state,
      check_server,
      save_server,
      open_server,
      desktop_hello,
      desktop_notify,
      desktop_badge,
      desktop_theme,
    ])
    .menu(build_menu)
    .on_menu_event(|app, event| match event.id().as_ref() {
      "change-server" => show_change_server(app),
      "reload" => {
        if let Some(window) = main_window(app) {
          let _ = window.eval("window.location.reload()");
        }
      }
      "check-updates" => {
        let allowed = app.state::<AppState>().managed.auto_update;
        updates::check(app.clone(), true, allowed);
      }
      _ => {}
    })
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }

      let handle = app.handle().clone();
      let new_window_handle = handle.clone();
      let navigation_handle = handle.clone();

      let window = WebviewWindowBuilder::new(app, MAIN_WINDOW, WebviewUrl::App("index.html".into()))
        .title("OpenMeet")
        .inner_size(1280.0, 840.0)
        .min_inner_size(380.0, 560.0)
        .resizable(true)
        .initialization_script(BRIDGE_JS)
        // Links that would open a new tab: the server's own pages stay in the
        // main window, everything else goes to the system browser.
        .on_new_window(move |url, _features| {
          let server = new_window_handle
            .state::<AppState>()
            .server
            .lock()
            .unwrap()
            .clone();
          match server {
            Some(server) if same_origin(&server, &url) => {
              if let Some(window) = main_window(&new_window_handle) {
                let _ = window.navigate(url);
              }
            }
            _ if matches!(url.scheme(), "http" | "https" | "mailto" | "tel") => {
              let _ = new_window_handle.opener().open_url(url.as_str(), None::<&str>);
            }
            _ => log::warn!("blocked new window for {url}"),
          }
          NewWindowResponse::Deny
        })
        // Top-level navigation stays in the window (sign-in providers need
        // it), except for schemes the system should handle.
        .on_navigation(move |url| match url.scheme() {
          "mailto" | "tel" => {
            let _ = navigation_handle.opener().open_url(url.as_str(), None::<&str>);
            false
          }
          _ => true,
        })
        .build()?;

      if let Some(theme) = config::load_user(&handle).theme {
        match theme.as_str() {
          "light" => {
            let _ = window.set_theme(Some(Theme::Light));
          }
          "dark" => {
            let _ = window.set_theme(Some(Theme::Dark));
          }
          _ => {}
        }
      }

      // Deep links. On Windows and Linux, dev builds must register the scheme
      // at runtime; installers register it for release builds.
      #[cfg(any(windows, target_os = "linux"))]
      {
        let _ = app.deep_link().register_all();
      }
      let link_handle = handle.clone();
      app.deep_link().on_open_url(move |event| {
        for url in event.urls() {
          handle_deep_link(&link_handle, &url);
        }
      });
      if let Ok(Some(urls)) = app.deep_link().get_current() {
        for url in urls {
          handle_deep_link(&handle, &url);
        }
      }

      // Quiet background update check shortly after launch.
      let update_handle = handle.clone();
      let auto_update = handle.state::<AppState>().managed.auto_update;
      std::thread::spawn(move || {
        std::thread::sleep(Duration::from_secs(15));
        updates::check(update_handle, false, auto_update);
      });

      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while running OpenMeet");
}
