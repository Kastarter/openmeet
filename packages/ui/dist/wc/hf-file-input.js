import { a as V } from "./rolldown-runtime.js";
import { i as Z, n as H, t as W } from "./vendor/react.js";
import { t as U } from "./createLucideIcon.js";
import { t as X } from "./trash-2.js";
import { n as h } from "./utils.js";
import { c as G, s as k } from "./_shared.js";
import { t as J } from "./FieldTooltip.js";
import { n as K, t as Q } from "./field-props.js";
import { a as Y, c as ee, d as te, i as re, l as se, n as oe, o as ie, r as ne, s as ae, t as le } from "./Field.js";
var de = [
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
], ce = U("cloud-upload", de), l = /* @__PURE__ */ V(Z(), 1), s = W(), pe = {
  xs: "h-[26px]",
  sm: "h-8",
  md: "h-9",
  lg: "h-10"
}, T = {
  xs: "rounded-[10px] px-2 text-xs gap-1.5",
  sm: "rounded-[10px] px-2 text-xs gap-1.5",
  md: "rounded-lg px-2 text-xs gap-1.5",
  lg: "rounded-lg px-2 text-xs gap-1.5"
}, P = "relative flex items-center justify-center h-full font-medium disabled:cursor-not-allowed before:absolute before:-inset-y-1.5 before:inset-x-0 before:min-h-11 transition-[background-color,transform,box-shadow] duration-150 motion-reduce:transition-none not-disabled:hover:shadow-sm not-disabled:active:scale-[0.97] motion-reduce:hover:shadow-none motion-reduce:active:scale-100", F = l.forwardRef(({ className: e, size: t = "md", success: r = !1, disabled: o, value: i, onChange: f, defaultValue: C, accept: b, placeholder: d = "Choose a file", browseLabel: p = "Browse", browseIcon: u, deleteLabel: n = "Delete", deleteIcon: y, ...x }, j) => {
  const c = te(), a = o ?? c.disabled, N = c["aria-invalid"], z = c["aria-describedby"], B = c.id, [D, E] = l.useState(C ?? null), w = i !== void 0, g = w ? i : D, _ = g !== null, v = l.useRef(null), L = () => {
    a || v.current?.click();
  }, q = (S) => {
    const I = S.target.files?.[0] ?? null;
    w || E(I), f?.(I);
  }, O = () => {
    w || E(null), f?.(null), v.current && (v.current.value = "");
  }, M = u ?? /* @__PURE__ */ (0, s.jsx)(ce, { className: "size-4" }), $ = y ?? /* @__PURE__ */ (0, s.jsx)(X, { className: "size-4" });
  return /* @__PURE__ */ (0, s.jsxs)("div", {
    ref: j,
    id: B,
    "data-slot": "file-input",
    className: h("flex flex-col w-full", a && "opacity-50", e),
    ...x,
    children: [/* @__PURE__ */ (0, s.jsx)("input", {
      ref: v,
      type: "file",
      accept: b,
      disabled: a,
      onChange: q,
      className: "sr-only",
      tabIndex: -1,
      "aria-label": d
    }), /* @__PURE__ */ (0, s.jsxs)("div", {
      "data-slot": "file-input-control",
      "aria-invalid": N || void 0,
      "aria-describedby": z,
      className: h("flex items-center gap-0.5 rounded-xl border bg-background/50 transition-[colors,box-shadow] duration-150 motion-reduce:transition-none", "pl-0.5 pr-3 py-0.5", pe[t], N ? "border-destructive" : r ? "border-success" : "border-input", "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50", !a && "hover:border-ring/30 hover:shadow-[0_0_0_3px_var(--ring)/0.08]", a && "cursor-not-allowed"),
      children: [_ ? /* @__PURE__ */ (0, s.jsxs)("button", {
        type: "button",
        onClick: O,
        disabled: a,
        "aria-label": `${n} ${g?.name}`,
        className: h("group/delete", P, "bg-destructive/10 text-destructive hover:bg-destructive/15", T[t]),
        children: [$, /* @__PURE__ */ (0, s.jsx)("span", { children: n })]
      }) : /* @__PURE__ */ (0, s.jsxs)("button", {
        type: "button",
        onClick: L,
        disabled: a,
        className: h("group/browse", P, "bg-primary/10 text-primary hover:bg-primary/15", T[t]),
        children: [M, /* @__PURE__ */ (0, s.jsx)("span", { children: p })]
      }), /* @__PURE__ */ (0, s.jsx)("span", {
        className: h("flex-1 truncate text-sm", _ ? "text-foreground" : "text-muted-foreground"),
        title: _ ? g.name : void 0,
        children: _ ? g.name : d
      })]
    })]
  });
});
F.displayName = "FileInputControl";
var R = l.forwardRef((e, t) => {
  const [r, o] = K(e);
  if (!Q(r)) return /* @__PURE__ */ (0, s.jsx)(F, {
    ref: t,
    ...o
  });
  const { label: i, required: f, labelIcon: C, tooltip: b, topRight: d, description: p, bottomRight: u, error: n, fieldClassName: y } = r, x = o, j = i || d, c = p || u || n;
  return /* @__PURE__ */ (0, s.jsxs)(le, {
    state: n ? "destructive" : void 0,
    disabled: x.disabled,
    className: y,
    children: [
      j && /* @__PURE__ */ (0, s.jsxs)(ee, { children: [i && /* @__PURE__ */ (0, s.jsxs)(ae, {
        required: f,
        labelIcon: C,
        children: [i, b && /* @__PURE__ */ (0, s.jsx)(J, { content: b })]
      }), d && /* @__PURE__ */ (0, s.jsx)(se, { children: d })] }),
      /* @__PURE__ */ (0, s.jsx)(re, { children: () => /* @__PURE__ */ (0, s.jsx)(F, {
        ref: t,
        ...x
      }) }),
      c && /* @__PURE__ */ (0, s.jsxs)(oe, { children: [
        n && /* @__PURE__ */ (0, s.jsx)(ie, { children: n }),
        !n && p && /* @__PURE__ */ (0, s.jsx)(Y, { children: p }),
        u && /* @__PURE__ */ (0, s.jsx)(ne, {
          className: "ms-auto",
          children: u
        })
      ] })
    ]
  });
});
R.displayName = "FileInput";
var ue = H();
function he(e) {
  return { onChange: (t) => {
    e.dispatchEvent(new CustomEvent("change", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function me(e) {
  const { _hostElement: t, ...r } = e, o = l.useMemo(() => t ? he(t) : {}, [t]);
  return l.createElement(R, {
    ...r,
    ...o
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
}, A = class extends HTMLElement {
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
    this.appendChild(t), this._root = (0, ue.createRoot)(t), this._render();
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
    this._props[e] = G(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = m[e] || "string";
    return k(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [r, o] of Object.entries(m)) if (r in this._props) e[r] = this._props[r];
    else {
      const i = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = k(this.getAttribute(i), o);
    }
    const t = l.createElement(me, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(m)) Object.defineProperty(A.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-file-input") && customElements.define("hf-file-input", A);
export {
  A as FileInputWC,
  A as default
};

//# sourceMappingURL=hf-file-input.js.map