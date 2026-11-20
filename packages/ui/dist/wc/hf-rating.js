import { a as U } from "./rolldown-runtime.js";
import { i as X, n as G, t as J } from "./vendor/react.js";
import { t as Q } from "./createLucideIcon.js";
import { t as p } from "./star.js";
import { n as u } from "./utils.js";
import { c as Y, s as M } from "./_shared.js";
var B = [["path", {
  d: "M12 18.338a2.1 2.1 0 0 0-.987.244L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16l2.309-4.679A.53.53 0 0 1 12 2",
  key: "2ksp49"
}]], ee = Q("star-half", B), h = /* @__PURE__ */ U(X(), 1), a = J(), te = {
  sm: "size-4",
  md: "size-5",
  lg: "size-6"
}, re = {
  warning: "text-warning",
  primary: "text-primary"
};
function ne(e, t) {
  return Number.isFinite(e) ? Math.min(t, Math.max(0, e)) : 0;
}
function ie(e) {
  return Number.isFinite(e) ? Math.max(1, Math.floor(e)) : 5;
}
function k(e, t) {
  const r = e >= t;
  return {
    isFull: r,
    isHalf: !r && e >= t - 0.5
  };
}
function ae(e, t) {
  const r = Math.round(e);
  return r <= 0 ? null : Math.min(t, Math.max(1, r));
}
function R({ isFull: e, isHalf: t, sizeClass: r, filledColor: s, emptyColor: c }) {
  return e ? /* @__PURE__ */ (0, a.jsx)(p, {
    "aria-hidden": "true",
    className: u(r, s, "fill-current")
  }) : t ? /* @__PURE__ */ (0, a.jsxs)("span", {
    className: "relative",
    children: [/* @__PURE__ */ (0, a.jsx)(p, {
      "aria-hidden": "true",
      className: u(r, c)
    }), /* @__PURE__ */ (0, a.jsx)(ee, {
      "aria-hidden": "true",
      className: u(r, s, "fill-current absolute inset-0")
    })]
  }) : /* @__PURE__ */ (0, a.jsx)(p, {
    "aria-hidden": "true",
    className: u(r, c)
  });
}
function S({ value: e, onChange: t, max: r = 5, size: s = "md", color: c = "warning", readOnly: L, name: O, className: f, "aria-label": T, "aria-labelledby": g, onMouseLeave: P, ..._ }) {
  const y = L !== !0 && typeof t == "function", z = !y, [H, b] = h.useState(null), $ = h.useId(), D = O ?? $, o = ie(r), x = ne(e, o), v = ae(x, o), N = y ? v ?? 0 : x, C = Math.round((H ?? N) * 2) / 2, F = `Rating: ${N} out of ${o}`, w = g ? { "aria-labelledby": g } : { "aria-label": T ?? F }, E = te[s], j = re[c], A = "text-muted-foreground/30";
  function I(i, l) {
    let n = null;
    i.key === "ArrowRight" || i.key === "ArrowUp" ? n = Math.min(o, l + 1) : i.key === "ArrowLeft" || i.key === "ArrowDown" ? n = Math.max(1, l - 1) : i.key === "Home" ? n = 1 : i.key === "End" && (n = o), n != null && (i.preventDefault(), t?.(n), i.currentTarget.closest('[data-slot="rating"]')?.querySelectorAll('input[type="radio"]')?.[n - 1]?.focus());
  }
  const q = Array.from({ length: o }, (i, l) => {
    const { isFull: n, isHalf: m } = k(C, l + 1);
    return /* @__PURE__ */ (0, a.jsx)("span", {
      className: "inline-flex shrink-0",
      children: /* @__PURE__ */ (0, a.jsx)(R, {
        isFull: n,
        isHalf: m,
        sizeClass: E,
        filledColor: j,
        emptyColor: A
      })
    }, l);
  });
  if (z) return /* @__PURE__ */ (0, a.jsx)("div", {
    ..._,
    "data-slot": "rating",
    className: u("inline-flex items-center gap-0.5", f),
    ...w,
    role: "img",
    children: q
  });
  const Z = Array.from({ length: o }, (i, l) => {
    const n = l + 1, { isFull: m, isHalf: K } = k(C, n);
    return /* @__PURE__ */ (0, a.jsxs)("label", {
      className: "inline-flex shrink-0 cursor-pointer rounded-sm focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1",
      onMouseEnter: () => b(n),
      children: [/* @__PURE__ */ (0, a.jsx)("input", {
        type: "radio",
        name: D,
        value: n,
        checked: v === n,
        className: "sr-only",
        onChange: () => t?.(n),
        onKeyDown: (W) => I(W, n),
        "aria-label": `Rate ${n} of ${o}`
      }), /* @__PURE__ */ (0, a.jsx)(R, {
        isFull: m,
        isHalf: K,
        sizeClass: E,
        filledColor: j,
        emptyColor: A
      })]
    }, l);
  });
  return /* @__PURE__ */ (0, a.jsx)("div", {
    ..._,
    "data-slot": "rating",
    className: u("inline-flex items-center gap-0.5", f),
    onMouseLeave: (i) => {
      P?.(i), b(null);
    },
    ...w,
    role: "radiogroup",
    children: Z
  });
}
S.displayName = "Rating";
var se = G();
function oe(e) {
  return { onChange: (t) => {
    e.dispatchEvent(new CustomEvent("change", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function le(e) {
  const { _hostElement: t, ...r } = e, s = h.useMemo(() => t ? oe(t) : {}, [t]);
  return h.createElement(S, {
    ...r,
    ...s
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
}, V = class extends HTMLElement {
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
    this.appendChild(t), this._root = (0, se.createRoot)(t), this._render();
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
    this._props[e] = Y(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = d[e] || "string";
    return M(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [r, s] of Object.entries(d)) if (r in this._props) e[r] = this._props[r];
    else {
      const c = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = M(this.getAttribute(c), s);
    }
    const t = h.createElement(le, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(d)) Object.defineProperty(V.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-rating") && customElements.define("hf-rating", V);
export {
  V as RatingWC,
  V as default
};

//# sourceMappingURL=hf-rating.js.map