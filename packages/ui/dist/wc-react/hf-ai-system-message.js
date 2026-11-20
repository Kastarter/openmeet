import { t as b } from "./dist.js";
import { t as k } from "./circle-alert.js";
import { n as M, t as V } from "./triangle-alert.js";
import { t as g } from "./info.js";
import { t as x } from "./x.js";
import { t as j } from "./Button.js";
import { c as T, f as c, s as y } from "./_shared.js";
import { t as _ } from "./proxy.js";
import { t as v } from "./AnimatePresence.js";
import * as C from "react";
import l from "react";
import { createRoot as S } from "react-dom/client";
import { jsx as i, jsxs as m } from "react/jsx-runtime";
var D = b("flex items-start gap-3 px-4 py-3 rounded-xl border", {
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
}), P = b("shrink-0 mt-0.5", {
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
}), N = {
  info: g,
  success: M,
  warning: V,
  error: k,
  neutral: g
};
function w({ children: t, title: e, variant: s = "info", size: r = "md", dismissible: n = !1, onDismiss: d, icon: p, hideIcon: u = !1, actions: o, className: h }) {
  const [f, A] = C.useState(!0), E = () => {
    A(!1), d?.();
  }, I = N[s || "info"];
  return /* @__PURE__ */ i(v, { children: f && /* @__PURE__ */ m(_.div, {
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
    className: c(D({
      variant: s,
      size: r
    }), "motion-reduce:transition-none", h),
    children: [
      !u && /* @__PURE__ */ i("div", {
        className: P({
          variant: s,
          size: r
        }),
        "aria-hidden": "true",
        children: p || /* @__PURE__ */ i(I, { className: "size-full" })
      }),
      /* @__PURE__ */ m("div", {
        className: "flex-1 min-w-0",
        children: [
          e && /* @__PURE__ */ i("p", {
            className: "font-medium mb-0.5",
            children: e
          }),
          /* @__PURE__ */ i("div", {
            className: c(!e && "leading-snug"),
            children: t
          }),
          o && /* @__PURE__ */ i("div", {
            className: "flex items-center gap-2 mt-2",
            children: o
          })
        ]
      }),
      n && /* @__PURE__ */ i(j, {
        appearance: "ghost",
        variant: "secondary",
        size: "sm",
        onClick: E,
        "aria-label": "Dismiss message",
        className: "size-6 p-0 shrink-0 -mt-0.5 -me-1 hover:bg-foreground/5",
        children: /* @__PURE__ */ i(x, { className: "size-4" })
      })
    ]
  }) });
}
w.displayName = "AISystemMessage";
function B({ children: t, variant: e = "info", dismissible: s = !1, onDismiss: r, icon: n, action: d, className: p }) {
  const [u, o] = C.useState(!0), h = () => {
    o(!1), r?.();
  }, f = N[e || "info"];
  return /* @__PURE__ */ i(v, { children: u && /* @__PURE__ */ m(_.div, {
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
    className: c("w-full px-4 py-2 flex items-center justify-center gap-3 motion-reduce:transition-none", e === "info" && "bg-primary/10 text-primary", e === "success" && "bg-success/10 text-success", e === "warning" && "bg-warning/10 text-warning", e === "error" && "bg-destructive/10 text-destructive", e === "neutral" && "bg-muted text-secondary-foreground", p),
    children: [/* @__PURE__ */ m("div", {
      className: "flex items-center gap-2 flex-1 justify-center",
      children: [
        n || /* @__PURE__ */ i(f, {
          "aria-hidden": "true",
          className: c("size-4 shrink-0", e === "info" && "text-primary", e === "success" && "text-success", e === "warning" && "text-warning", e === "error" && "text-destructive", e === "neutral" && "text-text-quaternary")
        }),
        /* @__PURE__ */ i("span", {
          className: "text-sm",
          children: t
        }),
        d
      ]
    }), s && /* @__PURE__ */ i("button", {
      type: "button",
      onClick: h,
      "aria-label": "Dismiss banner",
      className: "p-1 rounded hover:bg-foreground/5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      children: /* @__PURE__ */ i(x, { className: "size-4" })
    })]
  }) });
}
B.displayName = "AISystemMessageBanner";
function O(t) {
  return { onDismiss: (e) => {
    t.dispatchEvent(new CustomEvent("dismiss", {
      detail: e,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function L(t) {
  const { _hostElement: e, ...s } = t, r = l.useMemo(() => e ? O(e) : {}, [e]);
  return l.createElement(w, {
    ...s,
    ...r
  });
}
var a = {
  variant: "string",
  size: "string",
  title: "string",
  dismissible: "boolean",
  icon: "json",
  hideIcon: "boolean",
  actions: "json",
  className: "string"
}, z = class extends HTMLElement {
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
    this.appendChild(e), this._root = S(e), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, e, s) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(a).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, e) {
    const s = a[t] || "string";
    this._props[t] = T(e, s), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const e = t.replace(/([A-Z])/g, "-$1").toLowerCase(), s = a[t] || "string";
    return y(this.getAttribute(e), s);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [s, r] of Object.entries(a)) if (s in this._props) t[s] = this._props[s];
    else {
      const n = s.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[s] = y(this.getAttribute(n), r);
    }
    const e = l.createElement(L, {
      ...t,
      _hostElement: this
    }, l.createElement("span", {
      ref: (s) => {
        s && this._childrenContainer && s.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(e);
  }
};
for (const t of Object.keys(a)) Object.defineProperty(z.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(e) {
    this._setProp(t, e);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-system-message") && customElements.define("hf-ai-system-message", z);
export {
  z as AISystemMessageWC,
  z as default
};

//# sourceMappingURL=hf-ai-system-message.js.map