import { a as E } from "./rolldown-runtime.js";
import { i as A, n as I, t as M } from "./vendor/react.js";
import { t as x } from "./dist.js";
import { t as k } from "./circle-alert.js";
import { n as V, t as T } from "./triangle-alert.js";
import { t as f } from "./info.js";
import { t as y } from "./x.js";
import { t as S } from "./Button.js";
import { n as l } from "./utils.js";
import { c as D, s as g } from "./_shared.js";
import { t as b } from "./proxy.js";
import { t as _ } from "./AnimatePresence.js";
var n = /* @__PURE__ */ E(A(), 1), i = M(), P = x("flex items-start gap-3 px-4 py-3 rounded-xl border", {
  variants: {
    variant: {
      info: "bg-primary/10 border-primary text-primary",
      success: "bg-success/10 border-success/50 text-success",
      warning: "bg-warning/10 border-warning/50 text-warning",
      error: "bg-destructive/10 border-destructive/50 text-destructive",
      neutral: "bg-muted border-border text-secondary-foreground"
    },
    size: {
      sm: "px-3 py-2 text-xs",
      md: "px-4 py-3 text-sm",
      lg: "px-5 py-4 text-base"
    }
  },
  defaultVariants: {
    variant: "info",
    size: "md"
  }
}), q = x("shrink-0 mt-0.5", {
  variants: {
    variant: {
      info: "text-primary",
      success: "text-success",
      warning: "text-warning",
      error: "text-destructive",
      neutral: "text-text-quaternary"
    },
    size: {
      sm: "size-4",
      md: "size-5",
      lg: "size-6"
    }
  },
  defaultVariants: {
    variant: "info",
    size: "md"
  }
}), v = {
  info: f,
  success: V,
  warning: T,
  error: k,
  neutral: f
};
function C({ children: t, title: e, variant: s = "info", size: r = "md", dismissible: a = !1, onDismiss: m, icon: d, hideIcon: p = !1, actions: c, className: u }) {
  const [h, N] = n.useState(!0), w = () => {
    N(!1), m?.();
  }, z = v[s || "info"];
  return /* @__PURE__ */ (0, i.jsx)(_, { children: h && /* @__PURE__ */ (0, i.jsxs)(b.div, {
    "data-slot": "ai-system-message",
    role: "status",
    "aria-live": "polite",
    initial: {
      opacity: 0,
      y: -10
    },
    animate: {
      opacity: 1,
      y: 0
    },
    exit: {
      opacity: 0,
      y: -10,
      height: 0,
      marginBottom: 0
    },
    transition: {
      duration: 0.2,
      ease: [
        0.4,
        0,
        0.2,
        1
      ]
    },
    className: l(P({
      variant: s,
      size: r
    }), "motion-reduce:transition-none", u),
    children: [
      !p && /* @__PURE__ */ (0, i.jsx)("div", {
        className: q({
          variant: s,
          size: r
        }),
        "aria-hidden": "true",
        children: d || /* @__PURE__ */ (0, i.jsx)(z, { className: "size-full" })
      }),
      /* @__PURE__ */ (0, i.jsxs)("div", {
        className: "flex-1 min-w-0",
        children: [
          e && /* @__PURE__ */ (0, i.jsx)("p", {
            className: "font-medium mb-0.5",
            children: e
          }),
          /* @__PURE__ */ (0, i.jsx)("div", {
            className: l(!e && "leading-snug"),
            children: t
          }),
          c && /* @__PURE__ */ (0, i.jsx)("div", {
            className: "flex items-center gap-2 mt-2",
            children: c
          })
        ]
      }),
      a && /* @__PURE__ */ (0, i.jsx)(S, {
        appearance: "ghost",
        variant: "secondary",
        size: "sm",
        onClick: w,
        "aria-label": "Dismiss message",
        className: "size-6 p-0 shrink-0 -mt-0.5 -me-1 hover:bg-foreground/5",
        children: /* @__PURE__ */ (0, i.jsx)(y, { className: "size-4" })
      })
    ]
  }) });
}
C.displayName = "AISystemMessage";
function B({ children: t, variant: e = "info", dismissible: s = !1, onDismiss: r, icon: a, action: m, className: d }) {
  const [p, c] = n.useState(!0), u = () => {
    c(!1), r?.();
  }, h = v[e || "info"];
  return /* @__PURE__ */ (0, i.jsx)(_, { children: p && /* @__PURE__ */ (0, i.jsxs)(b.div, {
    "data-slot": "ai-system-message-banner",
    role: "status",
    "aria-live": "polite",
    initial: {
      opacity: 0,
      height: 0
    },
    animate: {
      opacity: 1,
      height: "auto"
    },
    exit: {
      opacity: 0,
      height: 0
    },
    transition: {
      duration: 0.2,
      ease: [
        0.4,
        0,
        0.2,
        1
      ]
    },
    className: l("w-full px-4 py-2 flex items-center justify-center gap-3 motion-reduce:transition-none", e === "info" && "bg-primary/10 text-primary", e === "success" && "bg-success/10 text-success", e === "warning" && "bg-warning/10 text-warning", e === "error" && "bg-destructive/10 text-destructive", e === "neutral" && "bg-muted text-secondary-foreground", d),
    children: [/* @__PURE__ */ (0, i.jsxs)("div", {
      className: "flex items-center gap-2 flex-1 justify-center",
      children: [
        a || /* @__PURE__ */ (0, i.jsx)(h, {
          "aria-hidden": "true",
          className: l("size-4 shrink-0", e === "info" && "text-primary", e === "success" && "text-success", e === "warning" && "text-warning", e === "error" && "text-destructive", e === "neutral" && "text-text-quaternary")
        }),
        /* @__PURE__ */ (0, i.jsx)("span", {
          className: "text-sm",
          children: t
        }),
        m
      ]
    }), s && /* @__PURE__ */ (0, i.jsx)("button", {
      type: "button",
      onClick: u,
      "aria-label": "Dismiss banner",
      className: "p-1 rounded hover:bg-foreground/5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      children: /* @__PURE__ */ (0, i.jsx)(y, { className: "size-4" })
    })]
  }) });
}
B.displayName = "AISystemMessageBanner";
var O = I();
function L(t) {
  return { onDismiss: (e) => {
    t.dispatchEvent(new CustomEvent("dismiss", {
      detail: e,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function W(t) {
  const { _hostElement: e, ...s } = t, r = n.useMemo(() => e ? L(e) : {}, [e]);
  return n.createElement(C, {
    ...s,
    ...r
  });
}
var o = {
  variant: "string",
  size: "string",
  title: "string",
  dismissible: "boolean",
  icon: "json",
  hideIcon: "boolean",
  actions: "json",
  className: "string"
}, j = class extends HTMLElement {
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
    for (const s of Array.from(this.childNodes))
      s.nodeType === Node.TEXT_NODE && !s.textContent?.trim() || t.push(s);
    const e = document.createElement("div");
    for (e.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", t.forEach((s) => this._childrenContainer.appendChild(s)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(e), this._root = (0, O.createRoot)(e), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, e, s) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(o).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, e) {
    const s = o[t] || "string";
    this._props[t] = D(e, s), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const e = t.replace(/([A-Z])/g, "-$1").toLowerCase(), s = o[t] || "string";
    return g(this.getAttribute(e), s);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [s, r] of Object.entries(o)) if (s in this._props) t[s] = this._props[s];
    else {
      const a = s.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[s] = g(this.getAttribute(a), r);
    }
    const e = n.createElement(W, {
      ...t,
      _hostElement: this
    }, n.createElement("span", {
      ref: (s) => {
        s && this._childrenContainer && s.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(e);
  }
};
for (const t of Object.keys(o)) Object.defineProperty(j.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(e) {
    this._setProp(t, e);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-system-message") && customElements.define("hf-ai-system-message", j);
export {
  j as AISystemMessageWC,
  j as default
};

//# sourceMappingURL=hf-ai-system-message.js.map