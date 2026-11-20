import { f as u } from "./_shared.js";
import * as e from "react";
import { jsx as x } from "react/jsx-runtime";
var r = e.createContext(null);
function c() {
  return e.useContext(r);
}
var v = r.Provider, i = e.createContext(0), h = e.createContext({
  visible: !0,
  isMobile: !1
}), p = e.createContext(null);
function P() {
  return e.useContext(p);
}
function f({ className: l, children: s, ...a }) {
  const o = c(), n = o?.connected ?? !1, d = e.useContext(i), t = n && o ? o.getPanelPosition(d) : null;
  return /* @__PURE__ */ x("div", {
    "data-slot": "app-shell-content",
    className: u("flex flex-col h-full min-h-0 overflow-clip", "bg-card dark:bg-surface-1", "border border-border", "shadow-sm", !n && "rounded-2xl", n && t === "only" && "rounded-2xl", n && t === "first" && ["rounded-ss-2xl rounded-es-2xl", "rounded-se-none rounded-ee-none"], n && t === "last" && ["rounded-ss-none rounded-es-none", "rounded-se-2xl rounded-ee-2xl"], l),
    ...a,
    children: s
  });
}
f.displayName = "AppShell.Content";
export {
  h as a,
  i,
  v as n,
  P as o,
  p as r,
  f as t
};

//# sourceMappingURL=AppShellContent.js.map