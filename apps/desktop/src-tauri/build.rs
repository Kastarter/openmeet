fn main() {
  // Build-time settings baked into the binary; rebuild when they change.
  for var in [
    "OPENMEET_DESKTOP_DEFAULT_SERVER",
    "OPENMEET_SERVER_URL",
    "OPENMEET_UPDATER_PUBKEY",
    "OPENMEET_UPDATER_ENDPOINT",
  ] {
    println!("cargo:rerun-if-env-changed={var}");
  }

  // Declaring the app's commands creates `allow-<command>` permissions, so
  // capabilities can grant them one by one. Remote pages (the OpenMeet
  // server) get only the desktop_* bridge commands; see lib.rs.
  let manifest = tauri_build::AppManifest::new().commands(&[
    "shell_state",
    "check_server",
    "save_server",
    "open_server",
    "desktop_hello",
    "desktop_notify",
    "desktop_badge",
    "desktop_theme",
  ]);
  tauri_build::try_build(tauri_build::Attributes::new().app_manifest(manifest))
    .expect("failed to run the Tauri build script");
}
