import { t as v } from "./dist.js";
import { t as _ } from "./arrow-right.js";
import { t as f } from "./sparkles.js";
import { c as C, f as d, s as b } from "./_shared.js";
import * as N from "react";
import m from "react";
import { createRoot as A } from "react-dom/client";
import { jsx as i, jsxs as g } from "react/jsx-runtime";
var k = v("group inline-flex items-center gap-2 transition-all cursor-pointer", {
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
function w(e) {
  return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function E(e) {
  return typeof e == "number" && Number.isFinite(e) && e > 0 ? Math.floor(e) : null;
}
function P(e, r) {
  const t = w(r), s = e.split(new RegExp(`(${t})`, "gi")), n = r.toLowerCase();
  let a = 0;
  return s.map((o) => {
    const c = a;
    return a += o.length, {
      key: `${c}:${o.toLowerCase() === n ? "highlight" : "plain"}:${o}`,
      text: o,
      highlighted: o.toLowerCase() === n
    };
  });
}
function h({ children: e, onClick: r, icon: t, showArrow: s = !1, highlight: n, variant: a, size: o, className: c }) {
  const l = N.useMemo(() => n ? /* @__PURE__ */ i("span", { children: P(e, n).map((p) => p.highlighted ? /* @__PURE__ */ i("span", {
    className: "text-primary font-medium",
    children: p.text
  }, p.key) : /* @__PURE__ */ i("span", { children: p.text }, p.key)) }) : /* @__PURE__ */ i("span", { children: e }), [e, n]);
  return /* @__PURE__ */ g("button", {
    type: "button",
    "data-slot": "ai-prompt-suggestion",
    onClick: r,
    className: d(k({
      variant: a,
      size: o
    }), "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", c),
    children: [
      t && /* @__PURE__ */ i("span", {
        className: "shrink-0",
        "aria-hidden": "true",
        children: t
      }),
      l,
      s && a !== "highlight" && /* @__PURE__ */ i(_, {
        className: "size-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all motion-reduce:transition-none",
        "aria-hidden": "true"
      })
    ]
  });
}
h.displayName = "AIPromptSuggestion";
function x({ title: e, description: r, icon: t, onClick: s, featured: n = !1, className: a }) {
  return /* @__PURE__ */ g("button", {
    type: "button",
    "data-slot": "ai-prompt-suggestion-card",
    onClick: s,
    className: d("group flex flex-col items-start gap-2 p-4 rounded-xl border transition-all text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", n ? "border-primary bg-primary/10 hover:border-primary hover:shadow-md" : "border-border bg-background hover:border-border hover:shadow-md", a),
    children: [t && /* @__PURE__ */ i("div", {
      className: d("size-8 rounded-lg flex items-center justify-center", n ? "bg-primary/20 text-primary" : "bg-accent text-muted-foreground"),
      children: t
    }), /* @__PURE__ */ g("div", {
      className: "space-y-1",
      children: [/* @__PURE__ */ i("h4", {
        className: "text-sm font-medium text-foreground group-hover:text-primary transition-colors",
        children: e
      }), r && /* @__PURE__ */ i("p", {
        className: "text-xs text-text-quaternary line-clamp-2",
        children: r
      })]
    })]
  });
}
x.displayName = "AIPromptSuggestionCard";
function z({ suggestions: e, onSelect: r, variant: t = "default", direction: s = "horizontal", max: n, className: a }) {
  const o = E(n), c = o === null ? e : e.slice(0, o);
  return /* @__PURE__ */ i("section", {
    "data-slot": "ai-prompt-suggestion-list",
    "aria-label": "Prompt suggestions",
    className: d("flex gap-2", s === "horizontal" ? "flex-wrap" : "flex-col", a),
    children: c.map((l) => /* @__PURE__ */ i(h, {
      variant: t,
      icon: l.icon,
      onClick: () => r?.(l.text),
      children: l.text
    }, l.text))
  });
}
z.displayName = "AIPromptSuggestionList";
function S({ actions: e, onSelect: r, variant: t = "card", columns: s = 2, className: n }) {
  const a = {
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4"
  };
  return t === "pill" ? /* @__PURE__ */ i("div", {
    className: d("flex flex-wrap gap-2", n),
    children: e.map((o) => /* @__PURE__ */ i(h, {
      icon: o.icon || /* @__PURE__ */ i(f, { className: "size-4" }),
      onClick: () => r?.(o.prompt),
      children: o.title
    }, o.id))
  }) : /* @__PURE__ */ i("div", {
    className: d("grid gap-3", a[s], n),
    children: e.map((o) => /* @__PURE__ */ i(x, {
      title: o.title,
      description: o.description,
      icon: o.icon || /* @__PURE__ */ i(f, { className: "size-4" }),
      onClick: () => r?.(o.prompt)
    }, o.id))
  });
}
S.displayName = "AIQuickActions";
function T(e) {
  return { onClick: (r) => {
    e.dispatchEvent(new CustomEvent("click", {
      detail: r,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function I(e) {
  const { _hostElement: r, ...t } = e, s = m.useMemo(() => r ? T(r) : {}, [r]);
  return m.createElement(h, {
    ...t,
    ...s
  });
}
var u = {
  variant: "string",
  size: "string",
  icon: "json",
  showArrow: "boolean",
  highlight: "string",
  className: "string"
}, y = class extends HTMLElement {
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
    this.appendChild(r), this._root = A(r), this._render();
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
    this._props[e] = C(r, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = u[e] || "string";
    return b(this.getAttribute(r), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, s] of Object.entries(u)) if (t in this._props) e[t] = this._props[t];
    else {
      const n = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = b(this.getAttribute(n), s);
    }
    const r = m.createElement(I, {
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
for (const e of Object.keys(u)) Object.defineProperty(y.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-prompt-suggestion") && customElements.define("hf-ai-prompt-suggestion", y);
export {
  y as AIPromptSuggestionWC,
  y as default
};

//# sourceMappingURL=hf-ai-prompt-suggestion.js.map