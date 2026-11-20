import { t as G } from "./createLucideIcon.js";
import { t as f } from "./star.js";
import { c as J, f as u, s as M } from "./_shared.js";
import * as R from "react";
import p from "react";
import { createRoot as Q } from "react-dom/client";
import { jsx as a, jsxs as L } from "react/jsx-runtime";
var Y = [["path", {
  d: "M12 18.338a2.1 2.1 0 0 0-.987.244L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16l2.309-4.679A.53.53 0 0 1 12 2",
  key: "2ksp49"
}]], B = G("star-half", Y), ee = {
  sm: "size-4",
  md: "size-5",
  lg: "size-6"
}, te = {
  warning: "text-warning",
  primary: "text-primary"
};
function re(e, t) {
  return Number.isFinite(e) ? Math.min(t, Math.max(0, e)) : 0;
}
function ne(e) {
  return Number.isFinite(e) ? Math.max(1, Math.floor(e)) : 5;
}
function S(e, t) {
  const r = e >= t;
  return {
    isFull: r,
    isHalf: !r && e >= t - 0.5
  };
}
function ie(e, t) {
  const r = Math.round(e);
  return r <= 0 ? null : Math.min(t, Math.max(1, r));
}
function V({ isFull: e, isHalf: t, sizeClass: r, filledColor: o, emptyColor: c }) {
  return e ? /* @__PURE__ */ a(f, {
    "aria-hidden": "true",
    className: u(r, o, "fill-current")
  }) : t ? /* @__PURE__ */ L("span", {
    className: "relative",
    children: [/* @__PURE__ */ a(f, {
      "aria-hidden": "true",
      className: u(r, c)
    }), /* @__PURE__ */ a(B, {
      "aria-hidden": "true",
      className: u(r, o, "fill-current absolute inset-0")
    })]
  }) : /* @__PURE__ */ a(f, {
    "aria-hidden": "true",
    className: u(r, c)
  });
}
function O({ value: e, onChange: t, max: r = 5, size: o = "md", color: c = "warning", readOnly: P, name: z, className: m, "aria-label": H, "aria-labelledby": g, onMouseLeave: $, ..._ }) {
  const y = P !== !0 && typeof t == "function", j = !y, [D, b] = R.useState(null), F = R.useId(), I = z ?? F, s = ne(r), v = re(e, s), N = ie(v, s), C = y ? N ?? 0 : v, w = Math.round((D ?? C) * 2) / 2, Z = `Rating: ${C} out of ${s}`, E = g ? { "aria-labelledby": g } : { "aria-label": H ?? Z }, A = ee[o], k = te[c], x = "text-muted-foreground/30";
  function K(i, l) {
    let n = null;
    i.key === "ArrowRight" || i.key === "ArrowUp" ? n = Math.min(s, l + 1) : i.key === "ArrowLeft" || i.key === "ArrowDown" ? n = Math.max(1, l - 1) : i.key === "Home" ? n = 1 : i.key === "End" && (n = s), n != null && (i.preventDefault(), t?.(n), i.currentTarget.closest('[data-slot="rating"]')?.querySelectorAll('input[type="radio"]')?.[n - 1]?.focus());
  }
  const W = Array.from({ length: s }, (i, l) => {
    const { isFull: n, isHalf: h } = S(w, l + 1);
    return /* @__PURE__ */ a("span", {
      className: "inline-flex shrink-0",
      children: /* @__PURE__ */ a(V, {
        isFull: n,
        isHalf: h,
        sizeClass: A,
        filledColor: k,
        emptyColor: x
      })
    }, l);
  });
  if (j) return /* @__PURE__ */ a("div", {
    ..._,
    "data-slot": "rating",
    className: u("inline-flex items-center gap-0.5", m),
    ...E,
    role: "img",
    children: W
  });
  const q = Array.from({ length: s }, (i, l) => {
    const n = l + 1, { isFull: h, isHalf: U } = S(w, n);
    return /* @__PURE__ */ L("label", {
      className: "inline-flex shrink-0 cursor-pointer rounded-sm focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1",
      onMouseEnter: () => b(n),
      children: [/* @__PURE__ */ a("input", {
        type: "radio",
        name: I,
        value: n,
        checked: N === n,
        className: "sr-only",
        onChange: () => t?.(n),
        onKeyDown: (X) => K(X, n),
        "aria-label": `Rate ${n} of ${s}`
      }), /* @__PURE__ */ a(V, {
        isFull: h,
        isHalf: U,
        sizeClass: A,
        filledColor: k,
        emptyColor: x
      })]
    }, l);
  });
  return /* @__PURE__ */ a("div", {
    ..._,
    "data-slot": "rating",
    className: u("inline-flex items-center gap-0.5", m),
    onMouseLeave: (i) => {
      $?.(i), b(null);
    },
    ...E,
    role: "radiogroup",
    children: q
  });
}
O.displayName = "Rating";
function ae(e) {
  return { onChange: (t) => {
    e.dispatchEvent(new CustomEvent("change", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function oe(e) {
  const { _hostElement: t, ...r } = e, o = p.useMemo(() => t ? ae(t) : {}, [t]);
  return p.createElement(O, {
    ...r,
    ...o
  });
}
var d = {
  value: "number",
  max: "number",
  size: "string",
  color: "string",
  readOnly: "boolean",
  name: "string",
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
    for (const r of Array.from(this.childNodes))
      r.nodeType === Node.TEXT_NODE && !r.textContent?.trim() || e.push(r);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((r) => this._childrenContainer.appendChild(r)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = Q(t), this._render();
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
    this._props[e] = J(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = d[e] || "string";
    return M(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [r, o] of Object.entries(d)) if (r in this._props) e[r] = this._props[r];
    else {
      const c = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = M(this.getAttribute(c), o);
    }
    const t = p.createElement(oe, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(d)) Object.defineProperty(T.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-rating") && customElements.define("hf-rating", T);
export {
  T as RatingWC,
  T as default
};

//# sourceMappingURL=hf-rating.js.map