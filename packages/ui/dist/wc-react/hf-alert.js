import { t as O } from "./dist.js";
import { t as $ } from "./circle-alert.js";
import { n as L, t as b } from "./triangle-alert.js";
import { t as H } from "./info.js";
import { t as I } from "./x.js";
import { t as M } from "./Button.js";
import { c as W, f as o, s as x } from "./_shared.js";
import * as i from "react";
import p from "react";
import { createRoot as Z } from "react-dom/client";
import { jsx as a, jsxs as y } from "react/jsx-runtime";
var S = O("relative flex gap-3 rounded-lg px-4 py-3 text-sm motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 [&>svg]:shrink-0 [&>svg]:size-4 [&>svg]:mt-0.5 [&>svg]:motion-safe:animate-in [&>svg]:motion-safe:fade-in-0 [&>svg]:motion-safe:zoom-in-75 [&>svg]:motion-safe:duration-300 [&>svg]:motion-safe:delay-75", {
  variants: {
    appearance: {
      outline: "bg-card border",
      solid: "",
      soft: ""
    },
    variant: {
      default: "",
      info: "",
      success: "",
      warning: "",
      destructive: ""
    }
  },
  compoundVariants: [
    {
      appearance: "outline",
      variant: "default",
      className: "border-border text-card-foreground [&>svg]:text-muted-foreground"
    },
    {
      appearance: "outline",
      variant: "info",
      className: "border-info text-info [&>svg]:text-info"
    },
    {
      appearance: "outline",
      variant: "success",
      className: "border-success text-success [&>svg]:text-success"
    },
    {
      appearance: "outline",
      variant: "warning",
      className: "border-warning text-warning [&>svg]:text-warning"
    },
    {
      appearance: "outline",
      variant: "destructive",
      className: "border-destructive text-destructive [&>svg]:text-destructive"
    },
    {
      appearance: "solid",
      variant: "default",
      className: "bg-primary text-primary-foreground [&>svg]:text-primary-foreground"
    },
    {
      appearance: "solid",
      variant: "info",
      className: "bg-info text-primary-foreground [&>svg]:text-primary-foreground"
    },
    {
      appearance: "solid",
      variant: "success",
      className: "bg-success text-primary-foreground [&>svg]:text-primary-foreground"
    },
    {
      appearance: "solid",
      variant: "warning",
      className: "bg-warning text-primary-foreground [&>svg]:text-primary-foreground"
    },
    {
      appearance: "solid",
      variant: "destructive",
      className: "bg-destructive text-primary-foreground [&>svg]:text-primary-foreground"
    },
    {
      appearance: "soft",
      variant: "default",
      className: "bg-primary/10 text-card-foreground [&>svg]:text-primary dark:bg-primary/20"
    },
    {
      appearance: "soft",
      variant: "info",
      className: "bg-info/10 text-info [&>svg]:text-info dark:bg-info/20"
    },
    {
      appearance: "soft",
      variant: "success",
      className: "bg-success/10 text-success [&>svg]:text-success dark:bg-success/20"
    },
    {
      appearance: "soft",
      variant: "warning",
      className: "bg-warning/10 text-warning [&>svg]:text-warning dark:bg-warning/20"
    },
    {
      appearance: "soft",
      variant: "destructive",
      className: "bg-destructive/10 text-destructive [&>svg]:text-destructive dark:bg-destructive/20"
    }
  ],
  defaultVariants: {
    appearance: "outline",
    variant: "default"
  }
}), X = {
  default: /* @__PURE__ */ a($, {}),
  info: /* @__PURE__ */ a(H, {}),
  success: /* @__PURE__ */ a(L, {}),
  warning: /* @__PURE__ */ a(b, {}),
  destructive: /* @__PURE__ */ a(b, {})
}, q = {
  default: "secondary",
  info: "info",
  success: "success",
  warning: "warning",
  destructive: "destructive"
}, F = {
  default: "primary",
  info: "info",
  success: "success",
  warning: "warning",
  destructive: "destructive"
}, _ = {
  default: "text-primary",
  info: "text-info",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive"
}, C = i.forwardRef(({ className: e, appearance: t = "outline", variant: r = "default", title: s, description: l, icon: v, closable: A = !1, onClose: d, action: u, children: E, dismissDuration: m = 200, ...T }, j) => {
  const [f, z] = i.useState(!1), g = i.useRef(null), n = r ?? "default";
  i.useImperativeHandle(j, () => g.current);
  const V = v !== !1 ? v || X[n] : null, R = i.useCallback(() => {
    if (m <= 0) {
      d?.();
      return;
    }
    if (g.current?.ownerDocument.defaultView?.matchMedia("(prefers-reduced-motion: reduce)").matches ?? !1) {
      d?.();
      return;
    }
    z(!0);
  }, [m, d]), D = () => t === "solid" ? {
    appearance: "outline",
    variant: "secondary",
    className: o("bg-background/90 border-background/20 hover:bg-background", _[n])
  } : t === "soft" ? {
    appearance: "solid",
    variant: F[n]
  } : {
    appearance: "outline",
    variant: q[n]
  }, P = n === "destructive" || n === "warning" ? "alert" : "status", B = () => t === "solid" ? "text-current/80 hover:text-current hover:bg-current/10" : t === "outline" || n === "default" ? "text-muted-foreground hover:text-foreground hover:bg-muted" : o("hover:bg-current/10", _[n]);
  return /* @__PURE__ */ y("div", {
    ref: g,
    role: P,
    "data-slot": "alert",
    "data-dismissing": f || void 0,
    className: o(S({
      appearance: t,
      variant: r
    }), f && "motion-safe:animate-out motion-safe:fade-out-0 motion-safe:slide-out-to-right-2", e),
    style: f ? { animationDuration: `${m}ms` } : void 0,
    onAnimationEnd: (h) => {
      f && h.target === h.currentTarget && d?.();
    },
    ...T,
    children: [
      V,
      /* @__PURE__ */ y("div", {
        className: "flex flex-1 flex-col gap-0.5 min-w-0",
        children: [
          s && /* @__PURE__ */ a(w, { children: s }),
          l && /* @__PURE__ */ a(N, { children: l }),
          E
        ]
      }),
      u && /* @__PURE__ */ a(M, {
        size: "xs",
        shape: "rounded",
        onClick: u.onClick,
        ...D(),
        ...u.props,
        children: u.label
      }),
      A && /* @__PURE__ */ a("button", {
        type: "button",
        onClick: R,
        className: o("relative shrink-0 size-6 inline-flex items-center justify-center rounded transition-all duration-200 ease-smooth motion-reduce:transition-none", 'after:absolute after:inset-[-10px] after:content-[""]', "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:outline-none", "active:scale-90 motion-reduce:active:scale-100", B()),
        "aria-label": "Dismiss alert",
        children: /* @__PURE__ */ a(I, { className: "size-3.5" })
      })
    ]
  });
});
C.displayName = "Alert";
var w = i.forwardRef(({ className: e, children: t, ...r }, s) => /* @__PURE__ */ a("h5", {
  ref: s,
  "data-slot": "alert-title",
  className: o("font-medium leading-5", e),
  ...r,
  children: t
}));
w.displayName = "AlertTitle";
var N = i.forwardRef(({ className: e, children: t, ...r }, s) => /* @__PURE__ */ a("p", {
  ref: s,
  "data-slot": "alert-description",
  className: o("text-sm leading-5 opacity-80", e),
  ...r,
  children: t
}));
N.displayName = "AlertDescription";
function G(e) {
  return { onClose: (t) => {
    e.dispatchEvent(new CustomEvent("close", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function J(e) {
  const { _hostElement: t, ...r } = e, s = p.useMemo(() => t ? G(t) : {}, [t]);
  return p.createElement(C, {
    ...r,
    ...s
  });
}
var c = {
  appearance: "string",
  variant: "string",
  title: "json",
  description: "json",
  icon: "json",
  closable: "boolean",
  action: "json",
  dismissDuration: "number"
}, k = class extends HTMLElement {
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
    for (const r of Array.from(this.childNodes))
      r.nodeType === Node.TEXT_NODE && !r.textContent?.trim() || e.push(r);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((r) => this._childrenContainer.appendChild(r)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = Z(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(c).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = c[e] || "string";
    this._props[e] = W(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = c[e] || "string";
    return x(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [r, s] of Object.entries(c)) if (r in this._props) e[r] = this._props[r];
    else {
      const l = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = x(this.getAttribute(l), s);
    }
    const t = p.createElement(J, {
      ...e,
      _hostElement: this
    }, p.createElement("span", {
      ref: (r) => {
        r && this._childrenContainer && r.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(t);
  }
};
for (const e of Object.keys(c)) Object.defineProperty(k.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-alert") && customElements.define("hf-alert", k);
export {
  k as AlertWC,
  k as default
};

//# sourceMappingURL=hf-alert.js.map