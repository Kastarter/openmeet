import { a as R } from "./rolldown-runtime.js";
import { i as B, n as O, t as L } from "./vendor/react.js";
import { t as M } from "./dist.js";
import { t as $ } from "./circle-alert.js";
import { n as q, t as h } from "./triangle-alert.js";
import { t as H } from "./info.js";
import { t as I } from "./x.js";
import { t as S } from "./Button.js";
import { n as o } from "./utils.js";
import { c as W, s as x } from "./_shared.js";
var s = /* @__PURE__ */ R(B(), 1), a = L(), Z = M("relative flex gap-3 rounded-lg px-4 py-3 text-sm motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 [&>svg]:shrink-0 [&>svg]:size-4 [&>svg]:mt-0.5 [&>svg]:motion-safe:animate-in [&>svg]:motion-safe:fade-in-0 [&>svg]:motion-safe:zoom-in-75 [&>svg]:motion-safe:duration-300 [&>svg]:motion-safe:delay-75", {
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
  default: /* @__PURE__ */ (0, a.jsx)($, {}),
  info: /* @__PURE__ */ (0, a.jsx)(H, {}),
  success: /* @__PURE__ */ (0, a.jsx)(q, {}),
  warning: /* @__PURE__ */ (0, a.jsx)(h, {}),
  destructive: /* @__PURE__ */ (0, a.jsx)(h, {})
}, F = {
  default: "secondary",
  info: "info",
  success: "success",
  warning: "warning",
  destructive: "destructive"
}, G = {
  default: "primary",
  info: "info",
  success: "success",
  warning: "warning",
  destructive: "destructive"
}, b = {
  default: "text-primary",
  info: "text-info",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive"
}, _ = s.forwardRef(({ className: e, appearance: t = "outline", variant: r = "default", title: n, description: l, icon: g, closable: N = !1, onClose: u, action: d, children: j, dismissDuration: p = 200, ...k }, A) => {
  const [f, E] = s.useState(!1), m = s.useRef(null), i = r ?? "default";
  s.useImperativeHandle(A, () => m.current);
  const T = g !== !1 ? g || X[i] : null, z = s.useCallback(() => {
    if (p <= 0) {
      u?.();
      return;
    }
    if (m.current?.ownerDocument.defaultView?.matchMedia("(prefers-reduced-motion: reduce)").matches ?? !1) {
      u?.();
      return;
    }
    E(!0);
  }, [p, u]), V = () => t === "solid" ? {
    appearance: "outline",
    variant: "secondary",
    className: o("bg-background/90 border-background/20 hover:bg-background", b[i])
  } : t === "soft" ? {
    appearance: "solid",
    variant: G[i]
  } : {
    appearance: "outline",
    variant: F[i]
  }, D = i === "destructive" || i === "warning" ? "alert" : "status", P = () => t === "solid" ? "text-current/80 hover:text-current hover:bg-current/10" : t === "outline" || i === "default" ? "text-muted-foreground hover:text-foreground hover:bg-muted" : o("hover:bg-current/10", b[i]);
  return /* @__PURE__ */ (0, a.jsxs)("div", {
    ref: m,
    role: D,
    "data-slot": "alert",
    "data-dismissing": f || void 0,
    className: o(Z({
      appearance: t,
      variant: r
    }), f && "motion-safe:animate-out motion-safe:fade-out-0 motion-safe:slide-out-to-right-2", e),
    style: f ? { animationDuration: `${p}ms` } : void 0,
    onAnimationEnd: (v) => {
      f && v.target === v.currentTarget && u?.();
    },
    ...k,
    children: [
      T,
      /* @__PURE__ */ (0, a.jsxs)("div", {
        className: "flex flex-1 flex-col gap-0.5 min-w-0",
        children: [
          n && /* @__PURE__ */ (0, a.jsx)(y, { children: n }),
          l && /* @__PURE__ */ (0, a.jsx)(C, { children: l }),
          j
        ]
      }),
      d && /* @__PURE__ */ (0, a.jsx)(S, {
        size: "xs",
        shape: "rounded",
        onClick: d.onClick,
        ...V(),
        ...d.props,
        children: d.label
      }),
      N && /* @__PURE__ */ (0, a.jsx)("button", {
        type: "button",
        onClick: z,
        className: o("relative shrink-0 size-6 inline-flex items-center justify-center rounded transition-all duration-200 ease-smooth motion-reduce:transition-none", 'after:absolute after:inset-[-10px] after:content-[""]', "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:outline-none", "active:scale-90 motion-reduce:active:scale-100", P()),
        "aria-label": "Dismiss alert",
        children: /* @__PURE__ */ (0, a.jsx)(I, { className: "size-3.5" })
      })
    ]
  });
});
_.displayName = "Alert";
var y = s.forwardRef(({ className: e, children: t, ...r }, n) => /* @__PURE__ */ (0, a.jsx)("h5", {
  ref: n,
  "data-slot": "alert-title",
  className: o("font-medium leading-5", e),
  ...r,
  children: t
}));
y.displayName = "AlertTitle";
var C = s.forwardRef(({ className: e, children: t, ...r }, n) => /* @__PURE__ */ (0, a.jsx)("p", {
  ref: n,
  "data-slot": "alert-description",
  className: o("text-sm leading-5 opacity-80", e),
  ...r,
  children: t
}));
C.displayName = "AlertDescription";
var J = O();
function K(e) {
  return { onClose: (t) => {
    e.dispatchEvent(new CustomEvent("close", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function Q(e) {
  const { _hostElement: t, ...r } = e, n = s.useMemo(() => t ? K(t) : {}, [t]);
  return s.createElement(_, {
    ...r,
    ...n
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
}, w = class extends HTMLElement {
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
    this.appendChild(t), this._root = (0, J.createRoot)(t), this._render();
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
    for (const [r, n] of Object.entries(c)) if (r in this._props) e[r] = this._props[r];
    else {
      const l = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = x(this.getAttribute(l), n);
    }
    const t = s.createElement(Q, {
      ...e,
      _hostElement: this
    }, s.createElement("span", {
      ref: (r) => {
        r && this._childrenContainer && r.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(t);
  }
};
for (const e of Object.keys(c)) Object.defineProperty(w.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-alert") && customElements.define("hf-alert", w);
export {
  w as AlertWC,
  w as default
};

//# sourceMappingURL=hf-alert.js.map