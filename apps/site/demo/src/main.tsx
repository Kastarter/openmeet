// Entry point of the demo. "./boot" must stay the first import: it installs
// the browser patches (mock fetch, no camera or microphone, hash links)
// before any app module evaluates.

import "./boot";
import "@fontsource-variable/inter";
import "./demo.css";
import "./mock/domains";
import { createRoot } from "react-dom/client";
import { App } from "./app";
import { DemoNotFound, DemoRedirect } from "./shims/next-navigation";

const root = document.getElementById("root");
if (root) {
  createRoot(root, {
    // redirect() and notFound() from a page wrapper are control flow (the
    // route boundary turns them into navigation), not errors to report.
    onCaughtError(error, info) {
      if (error instanceof DemoRedirect || error instanceof DemoNotFound) return;
      console.error(error, info.componentStack);
    },
  }).render(<App />);
}
