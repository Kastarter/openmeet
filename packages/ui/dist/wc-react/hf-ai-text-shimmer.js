import { t as A } from "./dist.js";
import { c as E, f as p, s as x } from "./_shared.js";
import { t as f } from "./proxy.js";
import { t as _ } from "./use-reduced-motion2.js";
import * as o from "react";
import y from "react";
import { createRoot as P } from "react-dom/client";
import { jsx as l, jsxs as w } from "react/jsx-runtime";
var b = A("inline-block", {
  variants: { size: {
    xs: "text-xs",
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
    xl: "text-xl"
  } },
  defaultVariants: { size: "md" }
}), O = {
  brand: "color-mix(in srgb, var(--primary) 60%, transparent)",
  silver: "color-mix(in srgb, var(--muted-foreground) 50%, transparent)"
}, I = o.forwardRef(({ children: e, size: r, duration: t = 2, variant: s = "brand", shimmerColor: a, baseColor: i = "var(--text-quaternary)", isActive: g = !0, className: n }, m) => {
  const d = _(), u = a ?? O[s];
  return !g || d ? /* @__PURE__ */ l("span", {
    ref: m,
    "data-slot": "ai-text-shimmer",
    className: p(b({ size: r }), n),
    style: { color: i },
    children: e
  }) : /* @__PURE__ */ l(f.span, {
    ref: m,
    "data-slot": "ai-text-shimmer",
    "aria-busy": "true",
    className: p(b({ size: r }), "bg-clip-text text-transparent bg-[length:200%_100%] will-change-[background-position]", n),
    style: { backgroundImage: `linear-gradient(
          90deg,
          ${i} 0%,
          ${i} 25%,
          ${u} 50%,
          ${i} 75%,
          ${i} 100%
        )` },
    animate: { backgroundPosition: ["200% 0", "-200% 0"] },
    transition: {
      duration: t,
      repeat: Number.POSITIVE_INFINITY,
      ease: "linear"
    },
    children: e
  });
});
I.displayName = "AITextShimmer";
var R = {
  sm: "size-1",
  md: "size-1.5",
  lg: "size-2"
}, S = {
  sm: "gap-0.5",
  md: "gap-1",
  lg: "gap-1.5"
}, k = o.forwardRef(({ size: e = "md", color: r = "bg-muted", className: t }, s) => {
  const a = _();
  return /* @__PURE__ */ l("span", {
    ref: s,
    "data-slot": "ai-loading-dots",
    role: "status",
    "aria-label": "Loading",
    className: p("inline-flex items-center", S[e], t),
    children: [
      0,
      1,
      2
    ].map((i) => /* @__PURE__ */ l(f.span, {
      className: p("rounded-full will-change-transform", R[e], r),
      animate: a ? {
        y: 0,
        opacity: 0.75
      } : {
        y: [
          0,
          -2,
          0
        ],
        opacity: [
          0.4,
          1,
          0.4
        ]
      },
      transition: a ? void 0 : {
        duration: 1,
        repeat: Number.POSITIVE_INFINITY,
        ease: [
          0.4,
          0,
          0.2,
          1
        ],
        delay: i * 0.15
      },
      "aria-hidden": "true"
    }, i))
  });
});
k.displayName = "AILoadingDots";
var z = o.forwardRef(({ texts: e, typingSpeed: r = 50, pauseDuration: t = 1500, className: s }, a) => {
  const [i, g] = o.useState(0), [n, m] = o.useState(""), [d, u] = o.useState(!1);
  return o.useEffect(() => {
    const h = e[i] ?? "", N = !d && n.length >= h.length, v = setTimeout(() => {
      d ? n.length > 0 ? m(h.slice(0, n.length - 1)) : (u(!1), g((C) => (C + 1) % e.length)) : n.length < h.length ? m(h.slice(0, n.length + 1)) : u(!0);
    }, N ? t : d ? r / 2 : r);
    return () => {
      clearTimeout(v);
    };
  }, [
    n,
    d,
    i,
    e,
    r,
    t
  ]), /* @__PURE__ */ w("span", {
    ref: a,
    "data-slot": "ai-typing-text",
    role: "status",
    "aria-label": e[i],
    className: p("inline-flex items-center", s),
    children: [n, /* @__PURE__ */ l(f.span, {
      className: "inline-block w-0.5 h-[1em] bg-muted-foreground ms-0.5 motion-reduce:animate-none motion-reduce:opacity-100",
      animate: { opacity: [
        1,
        0.15,
        1
      ] },
      transition: {
        duration: 1,
        repeat: Number.POSITIVE_INFINITY,
        ease: "easeInOut"
      },
      "aria-hidden": "true"
    })]
  });
});
z.displayName = "AITypingText";
var V = o.forwardRef(({ children: e, isActive: r = !0, className: t }, s) => {
  const a = _();
  return !r || a ? /* @__PURE__ */ l("span", {
    ref: s,
    "data-slot": "ai-pulse-text",
    role: "status",
    "aria-label": e,
    className: t,
    children: e
  }) : /* @__PURE__ */ l(f.span, {
    ref: s,
    "data-slot": "ai-pulse-text",
    role: "status",
    "aria-label": e,
    className: t,
    animate: { opacity: [
      0.4,
      1,
      0.7,
      1,
      0.4
    ] },
    transition: {
      duration: 2.5,
      repeat: Number.POSITIVE_INFINITY,
      times: [
        0,
        0.3,
        0.5,
        0.7,
        1
      ],
      ease: "easeInOut"
    },
    children: e
  });
});
V.displayName = "AIPulseText";
var c = {
  size: "string",
  duration: "number",
  variant: "string",
  shimmerColor: "string",
  baseColor: "string",
  isActive: "boolean",
  className: "string"
}, T = class extends HTMLElement {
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
    this.appendChild(r), this._root = P(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, r, t) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(c).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, r) {
    const t = c[e] || "string";
    this._props[e] = E(r, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = c[e] || "string";
    return x(this.getAttribute(r), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, s] of Object.entries(c)) if (t in this._props) e[t] = this._props[t];
    else {
      const a = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = x(this.getAttribute(a), s);
    }
    const r = y.createElement(I, {
      ...e,
      _hostElement: this
    }, y.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const e of Object.keys(c)) Object.defineProperty(T.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-text-shimmer") && customElements.define("hf-ai-text-shimmer", T);
export {
  T as AITextShimmerWC,
  T as default
};

//# sourceMappingURL=hf-ai-text-shimmer.js.map