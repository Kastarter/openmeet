//! Where the desktop app finds its OpenMeet server.
//!
//! Resolution order, first match wins:
//! 1. `OPENMEET_SERVER_URL` in the environment at runtime (developer override).
//! 2. The managed config file with `"lockServer": true` (set by IT).
//! 3. The server the user saved on the setup screen.
//! 4. The managed config file's `defaultServer`.
//! 5. `OPENMEET_DESKTOP_DEFAULT_SERVER` baked in at build time
//!    (`OPENMEET_SERVER_URL` at build time is still read for older scripts).
//!
//! With none of these, the app shows the setup screen.

use std::path::PathBuf;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager, Url};

/// Settings the user changes from the app. Stored as JSON in the app config dir.
#[derive(Debug, Default, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UserSettings {
  /// Origin of the saved OpenMeet server.
  #[serde(default, skip_serializing_if = "Option::is_none")]
  pub server: Option<String>,
  /// Last theme the web app reported: "light", "dark" or "system".
  #[serde(default, skip_serializing_if = "Option::is_none")]
  pub theme: Option<String>,
}

/// Settings an administrator deploys next to the app. Read only.
#[derive(Debug, Default, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ManagedSettings {
  #[serde(default)]
  pub default_server: Option<String>,
  /// When true, users cannot change the server.
  #[serde(default)]
  pub lock_server: bool,
  /// When false, the app never checks for updates on its own.
  #[serde(default = "default_true")]
  pub auto_update: bool,
}

fn default_true() -> bool {
  true
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum ServerSource {
  Environment,
  Managed,
  User,
  BuildDefault,
}

#[derive(Debug, Clone)]
pub struct ServerChoice {
  pub url: Url,
  pub source: ServerSource,
  /// True when the user cannot change the server from the app.
  pub locked: bool,
}

/// Path of the machine-wide managed config file. `OPENMEET_DESKTOP_CONFIG`
/// points somewhere else, which is useful for testing.
pub fn managed_config_path() -> PathBuf {
  if let Ok(path) = std::env::var("OPENMEET_DESKTOP_CONFIG") {
    if !path.trim().is_empty() {
      return PathBuf::from(path);
    }
  }

  #[cfg(target_os = "macos")]
  {
    PathBuf::from("/Library/Application Support/OpenMeet/managed.json")
  }
  #[cfg(target_os = "windows")]
  {
    let base = std::env::var("ProgramData").unwrap_or_else(|_| "C:\\ProgramData".into());
    PathBuf::from(base).join("OpenMeet").join("managed.json")
  }
  #[cfg(not(any(target_os = "macos", target_os = "windows")))]
  {
    PathBuf::from("/etc/openmeet/managed.json")
  }
}

pub fn load_managed() -> ManagedSettings {
  let path = managed_config_path();
  match std::fs::read_to_string(&path) {
    Ok(text) => serde_json::from_str(&text).unwrap_or_else(|error| {
      log::warn!("ignoring managed config {}: {error}", path.display());
      ManagedSettings::default()
    }),
    Err(_) => ManagedSettings::default(),
  }
}

fn settings_path(app: &AppHandle) -> Option<PathBuf> {
  app
    .path()
    .app_config_dir()
    .ok()
    .map(|dir| dir.join("settings.json"))
}

pub fn load_user(app: &AppHandle) -> UserSettings {
  settings_path(app)
    .and_then(|path| std::fs::read_to_string(path).ok())
    .and_then(|text| serde_json::from_str(&text).ok())
    .unwrap_or_default()
}

pub fn save_user(app: &AppHandle, settings: &UserSettings) -> Result<(), String> {
  let path = settings_path(app).ok_or("No settings folder is available.")?;
  if let Some(dir) = path.parent() {
    std::fs::create_dir_all(dir).map_err(|error| error.to_string())?;
  }
  let text = serde_json::to_string_pretty(settings).map_err(|error| error.to_string())?;
  std::fs::write(path, text).map_err(|error| error.to_string())
}

/// True for hosts where plain http is acceptable (camera and microphone still
/// work there because browsers treat loopback as a secure context).
fn is_loopback(url: &Url) -> bool {
  match url.host_str() {
    Some("localhost") | Some("127.0.0.1") | Some("[::1]") | Some("::1") => true,
    Some(host) => host.ends_with(".localhost"),
    None => false,
  }
}

/// Turns user input such as `meet.example.com` into a server origin.
pub fn normalize_server(input: &str) -> Result<Url, String> {
  let trimmed = input.trim().trim_end_matches('/');
  if trimmed.is_empty() {
    return Err("Enter your server address.".into());
  }

  let with_scheme = if trimmed.contains("://") {
    trimmed.to_owned()
  } else if trimmed.starts_with("localhost") || trimmed.starts_with("127.0.0.1") {
    format!("http://{trimmed}")
  } else {
    format!("https://{trimmed}")
  };

  let url = Url::parse(&with_scheme).map_err(|_| "That does not look like a web address.".to_string())?;
  if url.host_str().is_none() {
    return Err("That does not look like a web address.".into());
  }
  match url.scheme() {
    "https" => {}
    "http" if is_loopback(&url) => {}
    "http" => return Err(
      "Use an https:// address. Plain http only works for localhost, because calls need a secure connection."
        .into(),
    ),
    _ => return Err("Use an address that starts with https://.".into()),
  }

  Url::parse(&url.origin().ascii_serialization()).map_err(|error| error.to_string())
}

fn parse_candidate(value: Option<String>, label: &str) -> Option<Url> {
  let value = value?;
  if value.trim().is_empty() {
    return None;
  }
  match normalize_server(&value) {
    Ok(url) => Some(url),
    Err(error) => {
      log::warn!("ignoring {label}: {error}");
      None
    }
  }
}

pub fn resolve(app: &AppHandle, managed: &ManagedSettings) -> Option<ServerChoice> {
  if let Some(url) = parse_candidate(std::env::var("OPENMEET_SERVER_URL").ok(), "OPENMEET_SERVER_URL") {
    return Some(ServerChoice {
      url,
      source: ServerSource::Environment,
      locked: true,
    });
  }

  let managed_default = parse_candidate(managed.default_server.clone(), "managed defaultServer");
  if managed.lock_server {
    if let Some(url) = managed_default.clone() {
      return Some(ServerChoice {
        url,
        source: ServerSource::Managed,
        locked: true,
      });
    }
  }

  if let Some(url) = parse_candidate(load_user(app).server, "saved server") {
    return Some(ServerChoice {
      url,
      source: ServerSource::User,
      locked: false,
    });
  }

  if let Some(url) = managed_default {
    return Some(ServerChoice {
      url,
      source: ServerSource::Managed,
      locked: false,
    });
  }

  let build_default = option_env!("OPENMEET_DESKTOP_DEFAULT_SERVER")
    .or(option_env!("OPENMEET_SERVER_URL"))
    .map(str::to_owned);
  parse_candidate(build_default, "build-time default server").map(|url| ServerChoice {
    url,
    source: ServerSource::BuildDefault,
    locked: false,
  })
}

#[cfg(test)]
mod tests {
  use super::normalize_server;

  #[test]
  fn adds_https_and_strips_paths() {
    assert_eq!(
      normalize_server("meet.example.com/login").unwrap().as_str(),
      "https://meet.example.com/"
    );
  }

  #[test]
  fn allows_http_only_on_loopback() {
    assert_eq!(
      normalize_server("localhost:3001").unwrap().as_str(),
      "http://localhost:3001/"
    );
    assert!(normalize_server("http://meet.example.com").is_err());
    assert!(normalize_server("ftp://meet.example.com").is_err());
    assert!(normalize_server("  ").is_err());
  }
}
