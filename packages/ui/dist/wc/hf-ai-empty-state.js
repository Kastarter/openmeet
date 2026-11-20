import { a as A } from "./rolldown-runtime.js";
import { i as E, n as v, t as j } from "./vendor/react.js";
import { n as a } from "./utils.js";
import { c as C, s as m } from "./_shared.js";
import { n as N } from "./AIContainer.js";
var u = /* @__PURE__ */ A(E(), 1), o = j();
function c(t) {
  const i = u.useContext(N);
  if (!t || !i) return !1;
  const { inputHasText: e, inputIsFocused: n } = i;
  switch (t) {
    case "type":
      return e;
    case "focus":
      return n;
    case "both":
      return e || n;
  }
}
function p({ children: t, fadeOn: i, className: e, ...n }) {
  const s = c(i);
  return /* @__PURE__ */ (0, o.jsx)("div", {
    "data-slot": "ai-empty-state-icon",
    className: a("flex items-center justify-center text-text-quaternary transition-all duration-150 ease-out motion-reduce:transition-none", !s && "delight-stagger motion-reduce:animate-none", s && "opacity-0 -translate-y-5 pointer-events-none", e),
    ...n,
    children: t
  });
}
p.displayName = "AIEmptyState.Icon";
function y({ children: t, fadeOn: i, className: e, ...n }) {
  const s = c(i);
  return /* @__PURE__ */ (0, o.jsx)("div", {
    "data-slot": "ai-empty-state-title",
    className: a("flex flex-col items-center gap-4 transition-all duration-150 ease-out motion-reduce:transition-none", !s && "delight-stagger motion-reduce:animate-none", s && "opacity-0 -translate-y-5 pointer-events-none", e),
    style: s ? void 0 : { "--delight-delay": "100ms" },
    ...n,
    children: t
  });
}
y.displayName = "AIEmptyState.Title";
function h({ children: t, fadeOn: i, className: e, ...n }) {
  const s = c(i);
  return /* @__PURE__ */ (0, o.jsx)("p", {
    "data-slot": "ai-empty-state-description",
    className: a("text-xs text-muted-foreground transition-all duration-150 ease-out motion-reduce:transition-none", !s && "delight-stagger motion-reduce:animate-none", s && "opacity-0 -translate-y-5 pointer-events-none", e),
    style: s ? void 0 : { "--delight-delay": "200ms" },
    ...n,
    children: t
  });
}
h.displayName = "AIEmptyState.Description";
function g({ children: t, fadeOn: i, className: e, ...n }) {
  const s = c(i);
  return /* @__PURE__ */ (0, o.jsx)("div", {
    "data-slot": "ai-empty-state-actions",
    className: a("flex flex-wrap items-center justify-center gap-4 transition-opacity duration-200 ease-out motion-reduce:transition-none", !s && "delight-stagger motion-reduce:animate-none", s && "opacity-0 pointer-events-none", e),
    style: s ? void 0 : { "--delight-delay": "300ms" },
    ...n,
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
function f({ children: t, fadeOn: i, columns: e = 2, className: n, ...s }) {
  const r = c(i);
  return /* @__PURE__ */ (0, o.jsx)("div", {
    "data-slot": "ai-empty-state-suggestion-grid",
    className: a("grid gap-3 transition-opacity duration-200 ease-out motion-reduce:transition-none", I[e], !r && "delight-stagger motion-reduce:animate-none", r && "opacity-0 pointer-events-none", n),
    style: r ? void 0 : { "--delight-delay": "350ms" },
    ...s,
    children: t
  });
}
f.displayName = "AIEmptyState.SuggestionGrid";
function d({ children: t, className: i, ...e }) {
  return /* @__PURE__ */ (0, o.jsx)("div", {
    "data-slot": "ai-empty-state",
    className: a("flex flex-col items-center justify-center gap-6 size-full", i),
    ...e,
    children: t
  });
}
d.displayName = "AIEmptyState";
function _({ title: t, description: i, icon: e, children: n, className: s, ...r }) {
  return t ? /* @__PURE__ */ (0, o.jsxs)(d, {
    className: s,
    ...r,
    children: [
      e && /* @__PURE__ */ (0, o.jsx)(p, { children: e }),
      /* @__PURE__ */ (0, o.jsxs)("div", {
        className: "flex flex-col items-center gap-4",
        children: [/* @__PURE__ */ (0, o.jsx)("h1", {
          className: "text-2xl font-semibold text-foreground text-center",
          children: t
        }), i && /* @__PURE__ */ (0, o.jsx)("p", {
          className: "text-xs text-muted-foreground",
          children: i
        })]
      }),
      n && /* @__PURE__ */ (0, o.jsx)("div", {
        className: "flex flex-wrap items-center justify-center gap-4",
        children: n
      })
    ]
  }) : /* @__PURE__ */ (0, o.jsx)(d, {
    className: s,
    ...r,
    children: n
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
}), b = v(), l = {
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
    this.appendChild(i), this._root = (0, b.createRoot)(i), this._render();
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
    this._props[t] = C(i, e), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const i = t.replace(/([A-Z])/g, "-$1").toLowerCase(), e = l[t] || "string";
    return m(this.getAttribute(i), e);
  }
  _render() {
    if (!this._root) return;
    const t = {};
    for (const [e, n] of Object.entries(l)) if (e in this._props) t[e] = this._props[e];
    else {
      const s = e.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[e] = m(this.getAttribute(s), n);
    }
    const i = u.createElement(S, {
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