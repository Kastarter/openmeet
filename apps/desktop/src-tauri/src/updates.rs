//! Auto-update through tauri-plugin-updater against GitHub Releases.
//!
//! The update public key and endpoint are baked in at build time
//! (`OPENMEET_UPDATER_PUBKEY`, `OPENMEET_UPDATER_ENDPOINT`). A build without a
//! public key has updates turned off. See README.md for key setup.

use tauri::{AppHandle, Url};
use tauri_plugin_dialog::{DialogExt, MessageDialogButtons, MessageDialogKind};
use tauri_plugin_updater::UpdaterExt;

struct UpdaterSetup {
  pubkey: &'static str,
  endpoint: Url,
}

fn setup() -> Option<UpdaterSetup> {
  let pubkey = option_env!("OPENMEET_UPDATER_PUBKEY").unwrap_or("").trim();
  let endpoint = option_env!("OPENMEET_UPDATER_ENDPOINT").unwrap_or("").trim();
  if pubkey.is_empty() || endpoint.is_empty() {
    return None;
  }
  let endpoint = Url::parse(endpoint).ok()?;
  Some(UpdaterSetup { pubkey, endpoint })
}

fn tell(app: &AppHandle, title: &str, message: impl Into<String>) {
  app
    .dialog()
    .message(message)
    .title(title)
    .kind(MessageDialogKind::Info)
    .buttons(MessageDialogButtons::Ok)
    .show(|_| {});
}

/// Checks for an update. `interactive` is true when the user chose
/// "Check for updates", so every outcome gets a message. Background checks
/// stay silent unless an update is available.
pub fn check(app: AppHandle, interactive: bool, managed_allows: bool) {
  if !managed_allows && !interactive {
    return;
  }
  let Some(setup) = setup() else {
    if interactive {
      tell(
        &app,
        "Updates",
        "This build of OpenMeet does not have automatic updates set up. Ask your IT team for new versions.",
      );
    }
    return;
  };

  tauri::async_runtime::spawn(async move {
    if rustls::crypto::CryptoProvider::get_default().is_none() {
      let _ = rustls::crypto::ring::default_provider().install_default();
    }

    let updater = app
      .updater_builder()
      .pubkey(setup.pubkey)
      .endpoints(vec![setup.endpoint])
      .and_then(|builder| builder.build());
    let updater = match updater {
      Ok(updater) => updater,
      Err(error) => {
        log::warn!("updater setup failed: {error}");
        if interactive {
          tell(&app, "Updates", "Could not check for updates.");
        }
        return;
      }
    };

    let update = match updater.check().await {
      Ok(Some(update)) => update,
      Ok(None) => {
        if interactive {
          let version = app.package_info().version.to_string();
          tell(
            &app,
            "Updates",
            format!("You have the latest version ({version})."),
          );
        }
        return;
      }
      Err(error) => {
        log::warn!("update check failed: {error}");
        if interactive {
          tell(
            &app,
            "Updates",
            "Could not check for updates. Check your network and try again.",
          );
        }
        return;
      }
    };

    let message = format!(
      "OpenMeet {} is available. You have {}.\n\nInstall it now? OpenMeet restarts when the update is installed.",
      update.version, update.current_version
    );
    let handle = app.clone();
    app
      .dialog()
      .message(message)
      .title("Update available")
      .buttons(MessageDialogButtons::OkCancelCustom(
        "Install and restart".into(),
        "Later".into(),
      ))
      .show(move |install| {
        if !install {
          return;
        }
        tauri::async_runtime::spawn(async move {
          match update.download_and_install(|_, _| {}, || {}).await {
            Ok(()) => handle.restart(),
            Err(error) => {
              log::warn!("update install failed: {error}");
              tell(
                &handle,
                "Updates",
                "The update could not be installed. Try again later.",
              );
            }
          }
        });
      });
  });
}
