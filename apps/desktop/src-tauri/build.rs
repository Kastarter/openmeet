fn main() {
  // OPENMEET_SERVER_URL can be baked in at build time; rebuild when it changes.
  println!("cargo:rerun-if-env-changed=OPENMEET_SERVER_URL");
  tauri_build::build()
}
