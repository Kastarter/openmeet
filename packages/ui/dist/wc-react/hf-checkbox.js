import { t as E } from "./dist.js";
import { t as z } from "./minus.js";
import { c as F, f as k, s as y } from "./_shared.js";
import { t as T } from "./FieldTooltip.js";
import { n as j, t as P } from "./field-props.js";
import { a as A, n as O, o as V, s as L, t as R, u as $ } from "./Field.js";
import { n as q, t as D } from "./CheckboxIndicator.js";
import { n as I } from "./selection-group.js";
import * as u from "react";
import Z from "react";
import { createRoot as M } from "react-dom/client";
import { jsx as i, jsxs as f } from "react/jsx-runtime";
var W = E("relative flex shrink-0 items-center justify-center border shadow-xs transition-[border-color,background-color,color,box-shadow] duration-200 ease-out motion-reduce:transition-none focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50", {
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
}), x = {
  sm: "size-3",
  md: "size-3.5",
  lg: "size-4"
}, _ = u.forwardRef(({ className: e, variant: t, size: r = "sm", checked: a, defaultChecked: l = !1, onCheckedChange: n, ...c }, h) => {
  const [m, p] = u.useState(l), s = a !== void 0, o = s ? a : m, b = $()?.state === "destructive", g = t ?? (b ? "destructive" : "primary"), w = u.useCallback((v) => {
    s || p(v), n?.(v);
  }, [s, n]);
  return /* @__PURE__ */ i(q, {
    ref: h,
    "data-slot": "checkbox",
    "data-size": r,
    "data-variant": g,
    checked: o,
    onCheckedChange: w,
    className: k(W({
      variant: g,
      size: r,
      checked: o
    }), 'before:content-[""] before:absolute before:-inset-[4px] before:rounded-[inherit]', "focus-visible:ring-4 focus-visible:ring-bg-secondary focus-visible:shadow-[0_0_0_2px_var(--card),0_0_0_4px_var(--border)]", "dark:focus-visible:ring-bg-tertiary dark:focus-visible:shadow-[0_0_0_2px_var(--card),0_0_0_4px_var(--border)]", o && "delight-check-bounce", e),
    ...c,
    children: /* @__PURE__ */ i(D, {
      "data-slot": "checkbox-indicator",
      className: "flex items-center justify-center text-current",
      children: c.indeterminate ? /* @__PURE__ */ i(z, {
        className: k(x[r], "animate-[scale-in_150ms_ease-out] motion-reduce:animate-none"),
        strokeWidth: 3
      }) : /* @__PURE__ */ i(I, { className: x[r] })
    })
  });
});
_.displayName = "CheckboxControl";
var C = u.forwardRef((e, t) => {
  const [r, a] = j(e), { ref: l, ...n } = a;
  if (!P(r)) return /* @__PURE__ */ i(_, {
    ref: t,
    ...n,
    required: r.required
  });
  const { label: c, required: h, labelIcon: m, tooltip: p, description: s, error: o, fieldClassName: b } = r;
  return /* @__PURE__ */ f(R, {
    layout: "inline",
    state: o ? "destructive" : void 0,
    disabled: n.disabled,
    className: b,
    children: [
      /* @__PURE__ */ i(_, {
        ref: t,
        ...n,
        required: h
      }),
      c && /* @__PURE__ */ f(L, {
        required: h,
        labelIcon: m,
        children: [c, p && /* @__PURE__ */ i(T, { content: p })]
      }),
      (o || s) && /* @__PURE__ */ f(O, { children: [o && /* @__PURE__ */ i(V, { children: o }), !o && s && /* @__PURE__ */ i(A, { children: s })] })
    ]
  });
});
C.displayName = "Checkbox";
var d = {}, N = class extends HTMLElement {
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
    this.appendChild(t), this._root = M(t), this._render();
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
    this._props[e] = F(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = d[e] || "string";
    return y(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [r, a] of Object.entries(d)) if (r in this._props) e[r] = this._props[r];
    else {
      const l = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = y(this.getAttribute(l), a);
    }
    const t = Z.createElement(C, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(d)) Object.defineProperty(N.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-checkbox") && customElements.define("hf-checkbox", N);
export {
  N as CheckboxWC,
  N as default
};

//# sourceMappingURL=hf-checkbox.js.map