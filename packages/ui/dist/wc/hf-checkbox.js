import { a as j } from "./rolldown-runtime.js";
import { i as w, n as E, t as z } from "./vendor/react.js";
import { t as F } from "./dist.js";
import { t as T } from "./minus.js";
import { n as g } from "./utils.js";
import { c as P, s as x } from "./_shared.js";
import { t as A } from "./FieldTooltip.js";
import { n as O, t as q } from "./field-props.js";
import { a as V, n as L, o as D, s as I, t as M, u as R } from "./Field.js";
import { n as Z, t as $ } from "./CheckboxIndicator.js";
import { n as S } from "./selection-group.js";
var l = /* @__PURE__ */ j(w(), 1), s = z(), W = F("relative flex shrink-0 items-center justify-center border shadow-xs transition-[border-color,background-color,color,box-shadow] duration-200 ease-out motion-reduce:transition-none focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50", {
  variants: {
    variant: {
      primary: "",
      secondary: "",
      info: "",
      success: "",
      warning: "",
      destructive: ""
    },
    size: {
      sm: "size-4 rounded-[4px]",
      md: "size-5 rounded-[5px]",
      lg: "size-6 rounded-[6px]"
    },
    checked: {
      true: "",
      false: ""
    }
  },
  compoundVariants: [
    {
      checked: !1,
      className: "bg-background border-border hover:border-primary hover:bg-primary/10"
    },
    {
      variant: "primary",
      checked: !0,
      className: "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
    },
    {
      variant: "secondary",
      checked: !0,
      className: "border-border bg-background text-foreground hover:bg-muted"
    },
    {
      variant: "info",
      checked: !0,
      className: "border-info bg-info text-primary-foreground hover:bg-info/90"
    },
    {
      variant: "success",
      checked: !0,
      className: "border-success bg-success text-primary-foreground hover:bg-success/90"
    },
    {
      variant: "warning",
      checked: !0,
      className: "border-warning bg-warning text-primary-foreground hover:bg-warning/90"
    },
    {
      variant: "destructive",
      checked: !0,
      className: "border-destructive bg-destructive text-primary-foreground hover:bg-destructive/90"
    }
  ],
  defaultVariants: {
    variant: "primary",
    size: "sm",
    checked: !1
  }
}), k = {
  sm: "size-3",
  md: "size-3.5",
  lg: "size-4"
}, f = l.forwardRef(({ className: e, variant: t, size: r = "sm", checked: a, defaultChecked: u = !1, onCheckedChange: n, ...c }, p) => {
  const [m, h] = l.useState(u), o = a !== void 0, i = o ? a : m, b = R()?.state === "destructive", _ = t ?? (b ? "destructive" : "primary"), N = l.useCallback((v) => {
    o || h(v), n?.(v);
  }, [o, n]);
  return /* @__PURE__ */ (0, s.jsx)(Z, {
    ref: p,
    "data-slot": "checkbox",
    "data-size": r,
    "data-variant": _,
    checked: i,
    onCheckedChange: N,
    className: g(W({
      variant: _,
      size: r,
      checked: i
    }), 'before:content-[""] before:absolute before:-inset-[4px] before:rounded-[inherit]', "focus-visible:ring-4 focus-visible:ring-bg-secondary focus-visible:shadow-[0_0_0_2px_var(--card),0_0_0_4px_var(--border)]", "dark:focus-visible:ring-bg-tertiary dark:focus-visible:shadow-[0_0_0_2px_var(--card),0_0_0_4px_var(--border)]", i && "delight-check-bounce", e),
    ...c,
    children: /* @__PURE__ */ (0, s.jsx)($, {
      "data-slot": "checkbox-indicator",
      className: "flex items-center justify-center text-current",
      children: c.indeterminate ? /* @__PURE__ */ (0, s.jsx)(T, {
        className: g(k[r], "animate-[scale-in_150ms_ease-out] motion-reduce:animate-none"),
        strokeWidth: 3
      }) : /* @__PURE__ */ (0, s.jsx)(S, { className: k[r] })
    })
  });
});
f.displayName = "CheckboxControl";
var y = l.forwardRef((e, t) => {
  const [r, a] = O(e), { ref: u, ...n } = a;
  if (!q(r)) return /* @__PURE__ */ (0, s.jsx)(f, {
    ref: t,
    ...n,
    required: r.required
  });
  const { label: c, required: p, labelIcon: m, tooltip: h, description: o, error: i, fieldClassName: b } = r;
  return /* @__PURE__ */ (0, s.jsxs)(M, {
    layout: "inline",
    state: i ? "destructive" : void 0,
    disabled: n.disabled,
    className: b,
    children: [
      /* @__PURE__ */ (0, s.jsx)(f, {
        ref: t,
        ...n,
        required: p
      }),
      c && /* @__PURE__ */ (0, s.jsxs)(I, {
        required: p,
        labelIcon: m,
        children: [c, h && /* @__PURE__ */ (0, s.jsx)(A, { content: h })]
      }),
      (i || o) && /* @__PURE__ */ (0, s.jsxs)(L, { children: [i && /* @__PURE__ */ (0, s.jsx)(D, { children: i }), !i && o && /* @__PURE__ */ (0, s.jsx)(V, { children: o })] })
    ]
  });
});
y.displayName = "Checkbox";
var B = E(), d = {}, C = class extends HTMLElement {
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
    this.appendChild(t), this._root = (0, B.createRoot)(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(d).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = d[e] || "string";
    this._props[e] = P(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = d[e] || "string";
    return x(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [r, a] of Object.entries(d)) if (r in this._props) e[r] = this._props[r];
    else {
      const u = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = x(this.getAttribute(u), a);
    }
    const t = l.createElement(y, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(d)) Object.defineProperty(C.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-checkbox") && customElements.define("hf-checkbox", C);
export {
  C as CheckboxWC,
  C as default
};

//# sourceMappingURL=hf-checkbox.js.map