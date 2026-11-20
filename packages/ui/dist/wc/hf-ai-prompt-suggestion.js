import { a as _ } from "./rolldown-runtime.js";
import { i as y, n as v, t as C } from "./vendor/react.js";
import { t as j } from "./dist.js";
import { t as N } from "./arrow-right.js";
import { t as g } from "./sparkles.js";
import { n as d } from "./utils.js";
import { c as A, s as f } from "./_shared.js";
var m = /* @__PURE__ */ _(y(), 1), o = C(), k = j("group inline-flex items-center gap-2 transition-all cursor-pointer", {
  variants: {
    variant: {
      default: "px-4 py-2.5 rounded-full border border-border bg-background hover:border-border hover:shadow-sm text-secondary-foreground hover:text-foreground",
      outline: "px-4 py-2.5 rounded-full border border-border bg-transparent hover:bg-muted text-secondary-foreground hover:text-foreground",
      ghost: "px-3 py-2 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground",
      card: "flex-col items-start p-4 rounded-xl border border-border bg-background hover:border-primary hover:shadow-md",
      highlight: "text-primary hover:text-primary underline underline-offset-2"
    },
    size: {
      sm: "text-xs",
      md: "text-sm",
      lg: "text-base"
    }
  },
  defaultVariants: {
    variant: "default",
    size: "md"
  }
});
function E(e) {
  return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function w(e) {
  return typeof e == "number" && Number.isFinite(e) && e > 0 ? Math.floor(e) : null;
}
function P(e, r) {
  const t = E(r), n = e.split(new RegExp(`(${t})`, "gi")), s = r.toLowerCase();
  let a = 0;
  return n.map((i) => {
    const c = a;
    return a += i.length, {
      key: `${c}:${i.toLowerCase() === s ? "highlight" : "plain"}:${i}`,
      text: i,
      highlighted: i.toLowerCase() === s
    };
  });
}
function h({ children: e, onClick: r, icon: t, showArrow: n = !1, highlight: s, variant: a, size: i, className: c }) {
  const l = m.useMemo(() => s ? /* @__PURE__ */ (0, o.jsx)("span", { children: P(e, s).map((p) => p.highlighted ? /* @__PURE__ */ (0, o.jsx)("span", {
    className: "text-primary font-medium",
    children: p.text
  }, p.key) : /* @__PURE__ */ (0, o.jsx)("span", { children: p.text }, p.key)) }) : /* @__PURE__ */ (0, o.jsx)("span", { children: e }), [e, s]);
  return /* @__PURE__ */ (0, o.jsxs)("button", {
    type: "button",
    "data-slot": "ai-prompt-suggestion",
    onClick: r,
    className: d(k({
      variant: a,
      size: i
    }), "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", c),
    children: [
      t && /* @__PURE__ */ (0, o.jsx)("span", {
        className: "shrink-0",
        "aria-hidden": "true",
        children: t
      }),
      l,
      n && a !== "highlight" && /* @__PURE__ */ (0, o.jsx)(N, {
        className: "size-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all motion-reduce:transition-none",
        "aria-hidden": "true"
      })
    ]
  });
}
h.displayName = "AIPromptSuggestion";
function x({ title: e, description: r, icon: t, onClick: n, featured: s = !1, className: a }) {
  return /* @__PURE__ */ (0, o.jsxs)("button", {
    type: "button",
    "data-slot": "ai-prompt-suggestion-card",
    onClick: n,
    className: d("group flex flex-col items-start gap-2 p-4 rounded-xl border transition-all text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", s ? "border-primary bg-primary/10 hover:border-primary hover:shadow-md" : "border-border bg-background hover:border-border hover:shadow-md", a),
    children: [t && /* @__PURE__ */ (0, o.jsx)("div", {
      className: d("size-8 rounded-lg flex items-center justify-center", s ? "bg-primary/20 text-primary" : "bg-accent text-muted-foreground"),
      children: t
    }), /* @__PURE__ */ (0, o.jsxs)("div", {
      className: "space-y-1",
      children: [/* @__PURE__ */ (0, o.jsx)("h4", {
        className: "text-sm font-medium text-foreground group-hover:text-primary transition-colors",
        children: e
      }), r && /* @__PURE__ */ (0, o.jsx)("p", {
        className: "text-xs text-text-quaternary line-clamp-2",
        children: r
      })]
    })]
  });
}
x.displayName = "AIPromptSuggestionCard";
function z({ suggestions: e, onSelect: r, variant: t = "default", direction: n = "horizontal", max: s, className: a }) {
  const i = w(s), c = i === null ? e : e.slice(0, i);
  return /* @__PURE__ */ (0, o.jsx)("section", {
    "data-slot": "ai-prompt-suggestion-list",
    "aria-label": "Prompt suggestions",
    className: d("flex gap-2", n === "horizontal" ? "flex-wrap" : "flex-col", a),
    children: c.map((l) => /* @__PURE__ */ (0, o.jsx)(h, {
      variant: t,
      icon: l.icon,
      onClick: () => r?.(l.text),
      children: l.text
    }, l.text))
  });
}
z.displayName = "AIPromptSuggestionList";
function S({ actions: e, onSelect: r, variant: t = "card", columns: n = 2, className: s }) {
  const a = {
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4"
  };
  return t === "pill" ? /* @__PURE__ */ (0, o.jsx)("div", {
    className: d("flex flex-wrap gap-2", s),
    children: e.map((i) => /* @__PURE__ */ (0, o.jsx)(h, {
      icon: i.icon || /* @__PURE__ */ (0, o.jsx)(g, { className: "size-4" }),
      onClick: () => r?.(i.prompt),
      children: i.title
    }, i.id))
  }) : /* @__PURE__ */ (0, o.jsx)("div", {
    className: d("grid gap-3", a[n], s),
    children: e.map((i) => /* @__PURE__ */ (0, o.jsx)(x, {
      title: i.title,
      description: i.description,
      icon: i.icon || /* @__PURE__ */ (0, o.jsx)(g, { className: "size-4" }),
      onClick: () => r?.(i.prompt)
    }, i.id))
  });
}
S.displayName = "AIQuickActions";
var T = v();
function I(e) {
  return { onClick: (r) => {
    e.dispatchEvent(new CustomEvent("click", {
      detail: r,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function L(e) {
  const { _hostElement: r, ...t } = e, n = m.useMemo(() => r ? I(r) : {}, [r]);
  return m.createElement(h, {
    ...t,
    ...n
  });
}
var u = {
  variant: "string",
  size: "string",
  icon: "json",
  showArrow: "boolean",
  highlight: "string",
  className: "string"
}, b = class extends HTMLElement {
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
    const e = [];
    for (const t of Array.from(this.childNodes))
      t.nodeType === Node.TEXT_NODE && !t.textContent?.trim() || e.push(t);
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((t) => this._childrenContainer.appendChild(t)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = (0, T.createRoot)(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, r, t) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(u).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, r) {
    const t = u[e] || "string";
    this._props[e] = A(r, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = u[e] || "string";
    return f(this.getAttribute(r), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, n] of Object.entries(u)) if (t in this._props) e[t] = this._props[t];
    else {
      const s = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = f(this.getAttribute(s), n);
    }
    const r = m.createElement(L, {
      ...e,
      _hostElement: this
    }, m.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const e of Object.keys(u)) Object.defineProperty(b.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-prompt-suggestion") && customElements.define("hf-ai-prompt-suggestion", b);
export {
  b as AIPromptSuggestionWC,
  b as default
};

//# sourceMappingURL=hf-ai-prompt-suggestion.js.map