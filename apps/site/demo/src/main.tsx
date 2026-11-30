// Entry point of the demo. "./boot" must stay the first import: it installs
// the browser patches (mock fetch, no camera or microphone, hash links)
// before any app module evaluates.

import "./boot";
import "@fontsource-variable/inter";
import "./demo.css";
import "./mock/domains";
import { createRoot } from "react-dom/client";
import { App } from "./app";

const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
