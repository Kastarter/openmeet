import { a as u } from "./rolldown-runtime.js";
import { i, t as x } from "./vendor/react.js";
import { n as c } from "./utils.js";
var e = /* @__PURE__ */ u(i(), 1), r = e.createContext(null);
function p() {
  return e.useContext(r);
}
var b = r.Provider, f = e.createContext(0), S = e.createContext({
  visible: !0,
  isMobile: !1
}), m = e.createContext(null);
function A() {
  return e.useContext(m);
}
var C = x();
function v({ className: a, children: s, ...l }) {
  const o = p(), n = o?.connected ?? !1, d = e.useContext(f), t = n && o ? o.getPanelPosition(d) : null;
  return /* @__PURE__ */ (0, C.jsx)("div", {
    "data-slot": "app-shell-content",
    className: c("flex flex-col h-full min-h-0 overflow-clip", "bg-card dark:bg-surface-1", "border border-border", "shadow-sm", !n && "rounded-2xl", n && t === "only" && "rounded-2xl", n && t === "first" && ["rounded-ss-2xl rounded-es-2xl", "rounded-se-none rounded-ee-none"], n && t === "last" && ["rounded-ss-none rounded-es-none", "rounded-se-2xl rounded-ee-2xl"], a),
    ...l,
    children: s
  });
}
v.displayName = "AppShell.Content";
export {
  S as a,
  f as i,
  b as n,
  A as o,
  m as r,
  v as t
};

//# sourceMappingURL=AppShellContent.js.map