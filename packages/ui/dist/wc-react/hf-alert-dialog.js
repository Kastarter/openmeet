import { t as T } from "./Button.js";
import { c as k, f as s, s as h } from "./_shared.js";
import { a as z, c as P, i as j, l as E, n as B, r as F, s as V, t as O } from "./DialogTrigger.js";
import { t as H } from "./DialogViewport.js";
import * as l from "react";
import L from "react";
import { createRoot as M } from "react-dom/client";
import { jsx as i, jsxs as $ } from "react/jsx-runtime";
function Z(t) {
  return F(t, "alert-dialog");
}
var S = O, u = l.forwardRef(function({ ...a }, e) {
  return /* @__PURE__ */ i(Z, {
    "data-slot": "alert-dialog",
    ...a
  });
});
u.displayName = "AlertDialog.Root";
var y = l.forwardRef(function({ ...a }, e) {
  return /* @__PURE__ */ i(S, {
    ref: e,
    "data-slot": "alert-dialog-trigger",
    ...a
  });
});
y.displayName = "AlertDialog.Trigger";
function f({ ...t }) {
  return /* @__PURE__ */ i(j, {
    "data-slot": "alert-dialog-portal",
    ...t
  });
}
f.displayName = "AlertDialog.Portal";
var g = l.forwardRef(function({ className: a, disableAnimation: e, disableBackdropBlur: r, ...o }, n) {
  return /* @__PURE__ */ i(E, {
    ref: n,
    "data-slot": "alert-dialog-backdrop",
    className: s("bg-background/80/10 fixed inset-0 isolate z-50", !e && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 duration-100 motion-reduce:animate-none", !r && "supports-backdrop-filter:backdrop-blur-xs", a),
    ...o
  });
});
g.displayName = "AlertDialog.Backdrop";
var _ = l.forwardRef(function({ className: a, children: e, ...r }, o) {
  return /* @__PURE__ */ i(H, {
    ref: o,
    "data-slot": "alert-dialog-viewport",
    className: s("fixed inset-0 z-50 flex items-center justify-center p-4", a),
    ...r,
    children: e
  });
});
_.displayName = "AlertDialog.Viewport";
var A = l.forwardRef(function({ className: a, size: e = "default", disableAnimation: r, disableBackdropBlur: o, ...n }, d) {
  return /* @__PURE__ */ $(f, { children: [/* @__PURE__ */ i(g, {
    disableAnimation: r,
    disableBackdropBlur: o
  }), /* @__PURE__ */ i(z, {
    ref: d,
    "data-slot": "alert-dialog-popup",
    "data-size": e,
    className: s("bg-background ring-foreground/10 flex w-[calc(100%-2rem)] max-w-[483px] flex-col items-start gap-4 rounded-xl p-6 ring-1 shadow-lg sm:w-[483px] data-[size=sm]:sm:max-w-sm group/alert-dialog-content fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 outline-none", !r && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 duration-150 motion-reduce:animate-none", a),
    ...n
  })] });
});
A.displayName = "AlertDialog.Popup";
var W = "gap-2 rounded-xl px-4", D = l.forwardRef(function({ className: a, align: e = "start", ...r }, o) {
  return /* @__PURE__ */ i("div", {
    ref: o,
    "data-slot": "alert-dialog-header",
    "data-align": e,
    className: s("flex w-full flex-col gap-2", e === "center" ? "items-center text-center" : "items-start text-left", a),
    ...r
  });
});
D.displayName = "AlertDialog.Header";
var w = l.forwardRef(function({ className: a, align: e = "start", ...r }, o) {
  return /* @__PURE__ */ i("div", {
    ref: o,
    "data-slot": "alert-dialog-footer",
    "data-align": e,
    className: s("flex w-full flex-row items-center gap-3", e === "center" ? "justify-center" : "justify-end", a),
    ...r
  });
});
w.displayName = "AlertDialog.Footer";
var x = l.forwardRef(function({ className: a, ...e }, r) {
  return /* @__PURE__ */ i("div", {
    ref: r,
    "data-slot": "alert-dialog-media",
    className: s("bg-muted mb-2 inline-flex size-16 items-center justify-center rounded-md *:[svg:not([class*='size-'])]:size-8", a),
    ...e
  });
});
x.displayName = "AlertDialog.Media";
var N = l.forwardRef(function({ className: a, ...e }, r) {
  return /* @__PURE__ */ i(B, {
    ref: r,
    "data-slot": "alert-dialog-title",
    className: s("text-lg leading-7 font-semibold", a),
    ...e
  });
});
N.displayName = "AlertDialog.Title";
var b = l.forwardRef(function({ className: a, ...e }, r) {
  return /* @__PURE__ */ i(V, {
    ref: r,
    "data-slot": "alert-dialog-description",
    className: s("text-muted-foreground *:[a]:hover:text-foreground text-sm leading-5 *:[a]:underline *:[a]:underline-offset-3", a),
    ...e
  });
});
b.displayName = "AlertDialog.Description";
var m = l.forwardRef(function({ className: a, dataSlot: e, shape: r = "rounded", size: o = "default", ...n }, d) {
  return /* @__PURE__ */ i(T, {
    ref: d,
    "data-slot": e,
    size: o,
    shape: r,
    className: s(W, a),
    ...n
  });
});
m.displayName = "AlertDialog.FooterActionButton";
var v = l.forwardRef(function({ className: a, appearance: e = "solid", variant: r = "primary", size: o = "default", shape: n = "rounded", ...d }, p) {
  return /* @__PURE__ */ i(m, {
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
v.displayName = "AlertDialog.Action";
var C = l.forwardRef(function({ className: a, appearance: e = "outline", variant: r = "secondary", size: o = "default", shape: n = "rounded", ...d }, p) {
  return /* @__PURE__ */ i(P, {
    ref: p,
    "data-slot": "alert-dialog-cancel",
    className: a,
    render: /* @__PURE__ */ i(m, {
      dataSlot: "alert-dialog-cancel",
      appearance: e,
      variant: r,
      size: o,
      shape: n
    }),
    ...d
  });
});
C.displayName = "AlertDialog.Cancel";
var X = Object.assign(u, {
  Root: u,
  Trigger: y,
  Portal: f,
  Backdrop: g,
  Viewport: _,
  Popup: A,
  Header: D,
  Footer: w,
  Title: N,
  Description: b,
  Action: v,
  Cancel: C,
  Media: x
}), c = {
  disableAnimation: "boolean",
  disableBackdropBlur: "boolean"
}, R = class extends HTMLElement {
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
    this.appendChild(a), this._root = M(a), this._render();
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
    this._props[t] = k(a, e), this._render();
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
    const a = L.createElement(X, {
      ...t,
      _hostElement: this
    });
    this._root.render(a);
  }
};
for (const t of Object.keys(c)) Object.defineProperty(R.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(a) {
    this._setProp(t, a);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-alert-dialog") && customElements.define("hf-alert-dialog", R);
export {
  R as AlertDialogWC,
  R as default
};

//# sourceMappingURL=hf-alert-dialog.js.map