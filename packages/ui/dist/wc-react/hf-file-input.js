import { t as H } from "./createLucideIcon.js";
import { t as W } from "./trash-2.js";
import { c as U, f as h, s as P } from "./_shared.js";
import { t as X } from "./FieldTooltip.js";
import { n as G, t as J } from "./field-props.js";
import { a as K, c as Q, d as Y, i as ee, l as te, n as re, o as oe, r as ie, s as se, t as ne } from "./Field.js";
import * as C from "react";
import E from "react";
import { createRoot as le } from "react-dom/client";
import { jsx as o, jsxs as l } from "react/jsx-runtime";
var ae = [
  ["path", {
    d: "M12 13v8",
    key: "1l5pq0"
  }],
  ["path", {
    d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242",
    key: "1pljnt"
  }],
  ["path", {
    d: "m8 17 4-4 4 4",
    key: "1quai1"
  }]
], de = H("cloud-upload", ae), ce = {
  xs: "h-[26px]",
  sm: "h-8",
  md: "h-9",
  lg: "h-10"
}, j = {
  xs: "rounded-[10px] px-2 text-xs gap-1.5",
  sm: "rounded-[10px] px-2 text-xs gap-1.5",
  md: "rounded-lg px-2 text-xs gap-1.5",
  lg: "rounded-lg px-2 text-xs gap-1.5"
}, A = "relative flex items-center justify-center h-full font-medium disabled:cursor-not-allowed before:absolute before:-inset-y-1.5 before:inset-x-0 before:min-h-11 transition-[background-color,transform,box-shadow] duration-150 motion-reduce:transition-none not-disabled:hover:shadow-sm not-disabled:active:scale-[0.97] motion-reduce:hover:shadow-none motion-reduce:active:scale-100", I = C.forwardRef(({ className: e, size: t = "md", success: r = !1, disabled: i, value: s, onChange: f, defaultValue: y, accept: b, placeholder: d = "Choose a file", browseLabel: p = "Browse", browseIcon: u, deleteLabel: n = "Delete", deleteIcon: w, ...g }, F) => {
  const c = Y(), a = i ?? c.disabled, k = c["aria-invalid"], D = c["aria-describedby"], L = c.id, [O, T] = C.useState(y ?? null), N = s !== void 0, v = N ? s : O, _ = v !== null, x = C.useRef(null), $ = () => {
    a || x.current?.click();
  }, M = (Z) => {
    const R = Z.target.files?.[0] ?? null;
    N || T(R), f?.(R);
  }, V = () => {
    N || T(null), f?.(null), x.current && (x.current.value = "");
  }, q = u ?? /* @__PURE__ */ o(de, { className: "size-4" }), S = w ?? /* @__PURE__ */ o(W, { className: "size-4" });
  return /* @__PURE__ */ l("div", {
    ref: F,
    id: L,
    "data-slot": "file-input",
    className: h("flex flex-col w-full", a && "opacity-50", e),
    ...g,
    children: [/* @__PURE__ */ o("input", {
      ref: x,
      type: "file",
      accept: b,
      disabled: a,
      onChange: M,
      className: "sr-only",
      tabIndex: -1,
      "aria-label": d
    }), /* @__PURE__ */ l("div", {
      "data-slot": "file-input-control",
      "aria-invalid": k || void 0,
      "aria-describedby": D,
      className: h("flex items-center gap-0.5 rounded-xl border bg-background/50 transition-[colors,box-shadow] duration-150 motion-reduce:transition-none", "pl-0.5 pr-3 py-0.5", ce[t], k ? "border-destructive" : r ? "border-success" : "border-input", "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50", !a && "hover:border-ring/30 hover:shadow-[0_0_0_3px_var(--ring)/0.08]", a && "cursor-not-allowed"),
      children: [_ ? /* @__PURE__ */ l("button", {
        type: "button",
        onClick: V,
        disabled: a,
        "aria-label": `${n} ${v?.name}`,
        className: h("group/delete", A, "bg-destructive/10 text-destructive hover:bg-destructive/15", j[t]),
        children: [S, /* @__PURE__ */ o("span", { children: n })]
      }) : /* @__PURE__ */ l("button", {
        type: "button",
        onClick: $,
        disabled: a,
        className: h("group/browse", A, "bg-primary/10 text-primary hover:bg-primary/15", j[t]),
        children: [q, /* @__PURE__ */ o("span", { children: p })]
      }), /* @__PURE__ */ o("span", {
        className: h("flex-1 truncate text-sm", _ ? "text-foreground" : "text-muted-foreground"),
        title: _ ? v.name : void 0,
        children: _ ? v.name : d
      })]
    })]
  });
});
I.displayName = "FileInputControl";
var z = C.forwardRef((e, t) => {
  const [r, i] = G(e);
  if (!J(r)) return /* @__PURE__ */ o(I, {
    ref: t,
    ...i
  });
  const { label: s, required: f, labelIcon: y, tooltip: b, topRight: d, description: p, bottomRight: u, error: n, fieldClassName: w } = r, g = i, F = s || d, c = p || u || n;
  return /* @__PURE__ */ l(ne, {
    state: n ? "destructive" : void 0,
    disabled: g.disabled,
    className: w,
    children: [
      F && /* @__PURE__ */ l(Q, { children: [s && /* @__PURE__ */ l(se, {
        required: f,
        labelIcon: y,
        children: [s, b && /* @__PURE__ */ o(X, { content: b })]
      }), d && /* @__PURE__ */ o(te, { children: d })] }),
      /* @__PURE__ */ o(ee, { children: () => /* @__PURE__ */ o(I, {
        ref: t,
        ...g
      }) }),
      c && /* @__PURE__ */ l(re, { children: [
        n && /* @__PURE__ */ o(oe, { children: n }),
        !n && p && /* @__PURE__ */ o(K, { children: p }),
        u && /* @__PURE__ */ o(ie, {
          className: "ms-auto",
          children: u
        })
      ] })
    ]
  });
});
z.displayName = "FileInput";
function pe(e) {
  return { onChange: (t) => {
    e.dispatchEvent(new CustomEvent("change", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function ue(e) {
  const { _hostElement: t, ...r } = e, i = E.useMemo(() => t ? pe(t) : {}, [t]);
  return E.createElement(z, {
    ...r,
    ...i
  });
}
var m = {
  size: "string",
  success: "boolean",
  disabled: "boolean",
  value: "string",
  defaultValue: "string",
  accept: "string",
  placeholder: "string",
  browseLabel: "string",
  browseIcon: "json",
  deleteLabel: "string",
  deleteIcon: "json"
}, B = class extends HTMLElement {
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
    this.appendChild(t), this._root = le(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(m).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = m[e] || "string";
    this._props[e] = U(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = m[e] || "string";
    return P(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [r, i] of Object.entries(m)) if (r in this._props) e[r] = this._props[r];
    else {
      const s = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = P(this.getAttribute(s), i);
    }
    const t = E.createElement(ue, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(m)) Object.defineProperty(B.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-file-input") && customElements.define("hf-file-input", B);
export {
  B as FileInputWC,
  B as default
};

//# sourceMappingURL=hf-file-input.js.map