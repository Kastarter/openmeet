import { a as R } from "./rolldown-runtime.js";
import { i as T, n as k, t as z } from "./vendor/react.js";
import { t as E } from "./Button.js";
import { n as s } from "./utils.js";
import { c as P, s as h } from "./_shared.js";
import { a as B, c as F, i as V, l as O, n as M, r as H, s as L, t as q } from "./DialogTrigger.js";
import { t as S } from "./DialogViewport.js";
function Z(t) {
  return H(t, "alert-dialog");
}
var $ = q, l = /* @__PURE__ */ R(T(), 1), i = z(), u = l.forwardRef(function({ ...a }, e) {
  return /* @__PURE__ */ (0, i.jsx)(Z, {
    "data-slot": "alert-dialog",
    ...a
  });
});
u.displayName = "AlertDialog.Root";
var x = l.forwardRef(function({ ...a }, e) {
  return /* @__PURE__ */ (0, i.jsx)($, {
    ref: e,
    "data-slot": "alert-dialog-trigger",
    ...a
  });
});
x.displayName = "AlertDialog.Trigger";
function f({ ...t }) {
  return /* @__PURE__ */ (0, i.jsx)(V, {
    "data-slot": "alert-dialog-portal",
    ...t
  });
}
f.displayName = "AlertDialog.Portal";
var m = l.forwardRef(function({ className: a, disableAnimation: e, disableBackdropBlur: r, ...o }, n) {
  return /* @__PURE__ */ (0, i.jsx)(O, {
    ref: n,
    "data-slot": "alert-dialog-backdrop",
    className: s("bg-background/80/10 fixed inset-0 isolate z-50", !e && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 duration-100 motion-reduce:animate-none", !r && "supports-backdrop-filter:backdrop-blur-xs", a),
    ...o
  });
});
m.displayName = "AlertDialog.Backdrop";
var _ = l.forwardRef(function({ className: a, children: e, ...r }, o) {
  return /* @__PURE__ */ (0, i.jsx)(S, {
    ref: o,
    "data-slot": "alert-dialog-viewport",
    className: s("fixed inset-0 z-50 flex items-center justify-center p-4", a),
    ...r,
    children: e
  });
});
_.displayName = "AlertDialog.Viewport";
var y = l.forwardRef(function({ className: a, size: e = "default", disableAnimation: r, disableBackdropBlur: o, ...n }, d) {
  return /* @__PURE__ */ (0, i.jsxs)(f, { children: [/* @__PURE__ */ (0, i.jsx)(m, {
    disableAnimation: r,
    disableBackdropBlur: o
  }), /* @__PURE__ */ (0, i.jsx)(B, {
    ref: d,
    "data-slot": "alert-dialog-popup",
    "data-size": e,
    className: s("bg-background ring-foreground/10 flex w-[calc(100%-2rem)] max-w-[483px] flex-col items-start gap-4 rounded-xl p-6 ring-1 shadow-lg sm:w-[483px] data-[size=sm]:sm:max-w-sm group/alert-dialog-content fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 outline-none", !r && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 duration-150 motion-reduce:animate-none", a),
    ...n
  })] });
});
y.displayName = "AlertDialog.Popup";
var W = "gap-2 rounded-xl px-4", A = l.forwardRef(function({ className: a, align: e = "start", ...r }, o) {
  return /* @__PURE__ */ (0, i.jsx)("div", {
    ref: o,
    "data-slot": "alert-dialog-header",
    "data-align": e,
    className: s("flex w-full flex-col gap-2", e === "center" ? "items-center text-center" : "items-start text-left", a),
    ...r
  });
});
A.displayName = "AlertDialog.Header";
var D = l.forwardRef(function({ className: a, align: e = "start", ...r }, o) {
  return /* @__PURE__ */ (0, i.jsx)("div", {
    ref: o,
    "data-slot": "alert-dialog-footer",
    "data-align": e,
    className: s("flex w-full flex-row items-center gap-3", e === "center" ? "justify-center" : "justify-end", a),
    ...r
  });
});
D.displayName = "AlertDialog.Footer";
var v = l.forwardRef(function({ className: a, ...e }, r) {
  return /* @__PURE__ */ (0, i.jsx)("div", {
    ref: r,
    "data-slot": "alert-dialog-media",
    className: s("bg-muted mb-2 inline-flex size-16 items-center justify-center rounded-md *:[svg:not([class*='size-'])]:size-8", a),
    ...e
  });
});
v.displayName = "AlertDialog.Media";
var w = l.forwardRef(function({ className: a, ...e }, r) {
  return /* @__PURE__ */ (0, i.jsx)(M, {
    ref: r,
    "data-slot": "alert-dialog-title",
    className: s("text-lg leading-7 font-semibold", a),
    ...e
  });
});
w.displayName = "AlertDialog.Title";
var N = l.forwardRef(function({ className: a, ...e }, r) {
  return /* @__PURE__ */ (0, i.jsx)(L, {
    ref: r,
    "data-slot": "alert-dialog-description",
    className: s("text-muted-foreground *:[a]:hover:text-foreground text-sm leading-5 *:[a]:underline *:[a]:underline-offset-3", a),
    ...e
  });
});
N.displayName = "AlertDialog.Description";
var g = l.forwardRef(function({ className: a, dataSlot: e, shape: r = "rounded", size: o = "default", ...n }, d) {
  return /* @__PURE__ */ (0, i.jsx)(E, {
    ref: d,
    "data-slot": e,
    size: o,
    shape: r,
    className: s(W, a),
    ...n
  });
});
g.displayName = "AlertDialog.FooterActionButton";
var b = l.forwardRef(function({ className: a, appearance: e = "solid", variant: r = "primary", size: o = "default", shape: n = "rounded", ...d }, p) {
  return /* @__PURE__ */ (0, i.jsx)(g, {
    ref: p,
    dataSlot: "alert-dialog-action",
    appearance: e,
    variant: r,
    size: o,
    shape: n,
    className: a,
    ...d
  });
});
b.displayName = "AlertDialog.Action";
var j = l.forwardRef(function({ className: a, appearance: e = "outline", variant: r = "secondary", size: o = "default", shape: n = "rounded", ...d }, p) {
  return /* @__PURE__ */ (0, i.jsx)(F, {
    ref: p,
    "data-slot": "alert-dialog-cancel",
    className: a,
    render: /* @__PURE__ */ (0, i.jsx)(g, {
      dataSlot: "alert-dialog-cancel",
      appearance: e,
      variant: r,
      size: o,
      shape: n
    }),
    ...d
  });
});
j.displayName = "AlertDialog.Cancel";
var X = Object.assign(u, {
  Root: u,
  Trigger: x,
  Portal: f,
  Backdrop: m,
  Viewport: _,
  Popup: y,
  Header: A,
  Footer: D,
  Title: w,
  Description: N,
  Action: b,
  Cancel: j,
  Media: v
}), G = k(), c = {
  disableAnimation: "boolean",
  disableBackdropBlur: "boolean"
}, C = class extends HTMLElement {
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
    for (const e of Array.from(this.childNodes))
      e.nodeType === Node.TEXT_NODE && !e.textContent?.trim() || t.push(e);
    const a = document.createElement("div");
    for (a.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", t.forEach((e) => this._childrenContainer.appendChild(e)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(a), this._root = (0, G.createRoot)(a), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, a, e) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(c).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, a) {
    const e = c[t] || "string";
    this._props[t] = P(a, e), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const a = t.replace(/([A-Z])/g, "-$1").toLowerCase(), e = c[t] || "string";
    return h(this.getAttribute(a), e);
  }
  _render() {
    if (!this._root) return;
    const t = {};
    for (const [e, r] of Object.entries(c)) if (e in this._props) t[e] = this._props[e];
    else {
      const o = e.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[e] = h(this.getAttribute(o), r);
    }
    const a = l.createElement(X, {
      ...t,
      _hostElement: this
    });
    this._root.render(a);
  }
};
for (const t of Object.keys(c)) Object.defineProperty(C.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(a) {
    this._setProp(t, a);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-alert-dialog") && customElements.define("hf-alert-dialog", C);
export {
  C as AlertDialogWC,
  C as default
};

//# sourceMappingURL=hf-alert-dialog.js.map