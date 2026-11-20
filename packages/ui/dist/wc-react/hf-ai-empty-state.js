import { c as A, f as a, s as m } from "./_shared.js";
import { n as E } from "./AIContainer.js";
import * as v from "react";
import C from "react";
import { createRoot as N } from "react-dom/client";
import { jsx as s, jsxs as u } from "react/jsx-runtime";
function c(t) {
  const i = v.useContext(E);
  if (!t || !i) return !1;
  const { inputHasText: e, inputIsFocused: o } = i;
  switch (t) {
    case "type":
      return e;
    case "focus":
      return o;
    case "both":
      return e || o;
  }
}
function p({ children: t, fadeOn: i, className: e, ...o }) {
  const n = c(i);
  return /* @__PURE__ */ s("div", {
    "data-slot": "ai-empty-state-icon",
    className: a("flex items-center justify-center text-text-quaternary transition-all duration-150 ease-out motion-reduce:transition-none", !n && "delight-stagger motion-reduce:animate-none", n && "opacity-0 -translate-y-5 pointer-events-none", e),
    ...o,
    children: t
  });
}
p.displayName = "AIEmptyState.Icon";
function y({ children: t, fadeOn: i, className: e, ...o }) {
  const n = c(i);
  return /* @__PURE__ */ s("div", {
    "data-slot": "ai-empty-state-title",
    className: a("flex flex-col items-center gap-4 transition-all duration-150 ease-out motion-reduce:transition-none", !n && "delight-stagger motion-reduce:animate-none", n && "opacity-0 -translate-y-5 pointer-events-none", e),
    style: n ? void 0 : { "--delight-delay": "100ms" },
    ...o,
    children: t
  });
}
y.displayName = "AIEmptyState.Title";
function h({ children: t, fadeOn: i, className: e, ...o }) {
  const n = c(i);
  return /* @__PURE__ */ s("p", {
    "data-slot": "ai-empty-state-description",
    className: a("text-xs text-muted-foreground transition-all duration-150 ease-out motion-reduce:transition-none", !n && "delight-stagger motion-reduce:animate-none", n && "opacity-0 -translate-y-5 pointer-events-none", e),
    style: n ? void 0 : { "--delight-delay": "200ms" },
    ...o,
    children: t
  });
}
h.displayName = "AIEmptyState.Description";
function g({ children: t, fadeOn: i, className: e, ...o }) {
  const n = c(i);
  return /* @__PURE__ */ s("div", {
    "data-slot": "ai-empty-state-actions",
    className: a("flex flex-wrap items-center justify-center gap-4 transition-opacity duration-200 ease-out motion-reduce:transition-none", !n && "delight-stagger motion-reduce:animate-none", n && "opacity-0 pointer-events-none", e),
    style: n ? void 0 : { "--delight-delay": "300ms" },
    ...o,
    children: t
  });
}
g.displayName = "AIEmptyState.Actions";
var I = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 md:grid-cols-4"
};
function f({ children: t, fadeOn: i, columns: e = 2, className: o, ...n }) {
  const r = c(i);
  return /* @__PURE__ */ s("div", {
    "data-slot": "ai-empty-state-suggestion-grid",
    className: a("grid gap-3 transition-opacity duration-200 ease-out motion-reduce:transition-none", I[e], !r && "delight-stagger motion-reduce:animate-none", r && "opacity-0 pointer-events-none", o),
    style: r ? void 0 : { "--delight-delay": "350ms" },
    ...n,
    children: t
  });
}
f.displayName = "AIEmptyState.SuggestionGrid";
function d({ children: t, className: i, ...e }) {
  return /* @__PURE__ */ s("div", {
    "data-slot": "ai-empty-state",
    className: a("flex flex-col items-center justify-center gap-6 size-full", i),
    ...e,
    children: t
  });
}
d.displayName = "AIEmptyState";
function _({ title: t, description: i, icon: e, children: o, className: n, ...r }) {
  return t ? /* @__PURE__ */ u(d, {
    className: n,
    ...r,
    children: [
      e && /* @__PURE__ */ s(p, { children: e }),
      /* @__PURE__ */ u("div", {
        className: "flex flex-col items-center gap-4",
        children: [/* @__PURE__ */ s("h1", {
          className: "text-2xl font-semibold text-foreground text-center",
          children: t
        }), i && /* @__PURE__ */ s("p", {
          className: "text-xs text-muted-foreground",
          children: i
        })]
      }),
      o && /* @__PURE__ */ s("div", {
        className: "flex flex-wrap items-center justify-center gap-4",
        children: o
      })
    ]
  }) : /* @__PURE__ */ s(d, {
    className: n,
    ...r,
    children: o
  });
}
_.displayName = "AIEmptyState";
var S = Object.assign(_, {
  Root: d,
  Icon: p,
  Title: y,
  Description: h,
  Actions: g,
  SuggestionGrid: f
}), l = {
  title: "string",
  description: "string",
  icon: "json"
}, x = class extends HTMLElement {
  _root = null;
  _childrenContainer = null;
  _props = {};
  _initialized = !1;
  connectedCallback() {
    setTimeout(() => this._initialize(), 0);
  }
  _initialize() {
    if (this._initialized) return;
    this._initialized = !0;
    const t = [];
    for (const e of Array.from(this.childNodes))
      e.nodeType === Node.TEXT_NODE && !e.textContent?.trim() || t.push(e);
    const i = document.createElement("div");
    for (i.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", t.forEach((e) => this._childrenContainer.appendChild(e)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(i), this._root = N(i), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, i, e) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(l).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, i) {
    const e = l[t] || "string";
    this._props[t] = A(i, e), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const i = t.replace(/([A-Z])/g, "-$1").toLowerCase(), e = l[t] || "string";
    return m(this.getAttribute(i), e);
  }
  _render() {
    if (!this._root) return;
    const t = {};
    for (const [e, o] of Object.entries(l)) if (e in this._props) t[e] = this._props[e];
    else {
      const n = e.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[e] = m(this.getAttribute(n), o);
    }
    const i = C.createElement(S, {
      ...t,
      _hostElement: this
    });
    this._root.render(i);
  }
};
for (const t of Object.keys(l)) Object.defineProperty(x.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(i) {
    this._setProp(t, i);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-empty-state") && customElements.define("hf-ai-empty-state", x);
export {
  x as AIEmptyStateWC,
  x as default
};

//# sourceMappingURL=hf-ai-empty-state.js.map