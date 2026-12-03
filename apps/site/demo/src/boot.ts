// Runs first (main.tsx imports it before anything else; ES imports evaluate
// in order), so the browser patches are in place before any app module loads.

import { installDemoRuntime, blockedRequests } from "./mock/install";
import { unhandled } from "./mock/http";
import { missingActions } from "./mock/actions";
import { applyThemeFromQuery } from "./theme";
import { normalizeAddress } from "./router";
import { installEmbedScrolling } from "./embed";

installDemoRuntime();
installEmbedScrolling();
applyThemeFromQuery();
normalizeAddress();

// For the smoke test and scripts/shot.mjs: what the demo could not serve.
(window as unknown as { __demoDebug: () => unknown }).__demoDebug = () => ({
  blocked: [...blockedRequests],
  missingActions: [...missingActions],
  unhandled: [...unhandled],
});
