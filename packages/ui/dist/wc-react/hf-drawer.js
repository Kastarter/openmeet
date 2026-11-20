import { a as X, f as i, i as Y, l as w, o as Z, t as aa, u as ea } from "./_shared.js";
import { a as E, c as O, i as B, l as _, n as H, s as F, t as j } from "./DialogTrigger.js";
import { t as z } from "./DialogRoot.js";
import { t as ta } from "./DialogViewport.js";
import * as d from "react";
import s from "react";
import { jsx as o, jsxs as f } from "react/jsx-runtime";
var b = d.createContext("bottom");
function A() {
  return d.useContext(b);
}
function V({ direction: e = "bottom", ...a }) {
  return /* @__PURE__ */ o(b.Provider, {
    value: e,
    children: /* @__PURE__ */ o(z, {
      "data-slot": "drawer",
      ...a
    })
  });
}
function W({ ...e }) {
  return /* @__PURE__ */ o(j, {
    "data-slot": "drawer-trigger",
    ...e
  });
}
function h({ ...e }) {
  return /* @__PURE__ */ o(B, {
    "data-slot": "drawer-portal",
    ...e
  });
}
function $({ ...e }) {
  return /* @__PURE__ */ o(O, {
    "data-slot": "drawer-close",
    ...e
  });
}
function x({ className: e, disableAnimation: a, disableBackdropBlur: t, ...r }) {
  return /* @__PURE__ */ o(_, {
    "data-slot": "drawer-overlay",
    className: i("bg-background/80/10 fixed inset-0 z-50", !a && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0", !t && "supports-backdrop-filter:backdrop-blur-xs", e),
    ...r
  });
}
function K({ className: e, children: a, disableAnimation: t, disableBackdropBlur: r, ...l }) {
  const n = A();
  return /* @__PURE__ */ f(h, {
    "data-slot": "drawer-portal",
    children: [/* @__PURE__ */ o(x, {
      disableAnimation: t,
      disableBackdropBlur: r
    }), /* @__PURE__ */ f(E, {
      "data-slot": "drawer-content",
      "data-vaul-drawer-direction": n,
      className: i("bg-background flex h-auto flex-col text-sm data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:mt-24 data-[vaul-drawer-direction=bottom]:max-h-[80vh] data-[vaul-drawer-direction=bottom]:rounded-t-xl data-[vaul-drawer-direction=bottom]:border-t data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-3/4 data-[vaul-drawer-direction=left]:rounded-r-xl data-[vaul-drawer-direction=left]:border-r data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=right]:rounded-l-xl data-[vaul-drawer-direction=right]:border-l data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[80vh] data-[vaul-drawer-direction=top]:rounded-b-xl data-[vaul-drawer-direction=top]:border-b data-[vaul-drawer-direction=left]:sm:max-w-sm data-[vaul-drawer-direction=right]:sm:max-w-sm group/drawer-content fixed z-50", e),
      ...l,
      children: [/* @__PURE__ */ o("div", { className: "bg-muted mx-auto mt-4 hidden h-1.5 w-[100px] shrink-0 rounded-full group-data-[vaul-drawer-direction=bottom]/drawer-content:block" }), a]
    })]
  });
}
function q({ className: e, ...a }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "drawer-header",
    className: i("gap-0.5 p-4 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-center group-data-[vaul-drawer-direction=top]/drawer-content:text-center md:gap-1.5 md:text-left flex flex-col", e),
    ...a
  });
}
function G({ className: e, ...a }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "drawer-footer",
    className: i("gap-2 p-4 mt-auto flex flex-col", e),
    ...a
  });
}
function I({ className: e, ...a }) {
  return /* @__PURE__ */ o(H, {
    "data-slot": "drawer-title",
    className: i("text-foreground font-medium", e),
    ...a
  });
}
function J({ className: e, ...a }) {
  return /* @__PURE__ */ o(F, {
    "data-slot": "drawer-description",
    className: i("text-muted-foreground text-sm", e),
    ...a
  });
}
W.displayName = "Drawer.Trigger";
h.displayName = "Drawer.Portal";
$.displayName = "Drawer.Close";
x.displayName = "Drawer.Overlay";
K.displayName = "Drawer.Content";
q.displayName = "Drawer.Header";
G.displayName = "Drawer.Footer";
I.displayName = "Drawer.Title";
J.displayName = "Drawer.Description";
V.displayName = "Drawer";
var ca = Object.assign(V, {
  Trigger: W,
  Portal: h,
  Close: $,
  Overlay: x,
  Content: K,
  Header: q,
  Footer: G,
  Title: I,
  Description: J
}), v = d.forwardRef(function({ direction: a = "bottom", defaultOpen: t = !1, onOpenChange: r, children: l, ...n }, c) {
  const [m, p] = d.useState(t), u = d.useCallback((S) => {
    p(S), r?.(S);
  }, [r]);
  return /* @__PURE__ */ o(b.Provider, {
    value: a,
    children: /* @__PURE__ */ o(z, {
      "data-slot": "drawer",
      open: m,
      onOpenChange: u,
      ...n,
      children: l
    })
  });
});
v.displayName = "Drawer.Root";
var D = d.forwardRef(function({ ...a }, t) {
  return /* @__PURE__ */ o(j, {
    ref: t,
    "data-slot": "drawer-trigger",
    ...a
  });
});
D.displayName = "Drawer.Trigger";
function y({ ...e }) {
  return /* @__PURE__ */ o(B, {
    "data-slot": "drawer-portal",
    ...e
  });
}
y.displayName = "Drawer.Portal";
var L = d.forwardRef(function({ ...a }, t) {
  return /* @__PURE__ */ o(O, {
    ref: t,
    "data-slot": "drawer-close",
    ...a
  });
});
L.displayName = "Drawer.Close";
var N = d.forwardRef(function({ className: a, disableAnimation: t, disableBackdropBlur: r, ...l }, n) {
  return /* @__PURE__ */ o(_, {
    ref: n,
    "data-slot": "drawer-backdrop",
    className: i("bg-background/80/10 fixed inset-0 z-50", !t && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 motion-reduce:animate-none", !r && "supports-backdrop-filter:backdrop-blur-xs", a),
    ...l
  });
});
N.displayName = "Drawer.Backdrop";
var M = d.forwardRef(function({ className: a, children: t, ...r }, l) {
  return /* @__PURE__ */ o(ta, {
    ref: l,
    "data-slot": "drawer-viewport",
    className: i("fixed inset-0 z-50", a),
    ...r,
    children: t
  });
});
M.displayName = "Drawer.Viewport";
var k = d.forwardRef(function({ className: a, children: t, disableAnimation: r, disableBackdropBlur: l, ...n }, c) {
  const m = A();
  return /* @__PURE__ */ f(y, {
    "data-slot": "drawer-portal",
    children: [/* @__PURE__ */ o(N, {
      disableAnimation: r,
      disableBackdropBlur: l
    }), /* @__PURE__ */ f(E, {
      ref: c,
      "data-slot": "drawer-popup",
      "data-vaul-drawer-direction": m,
      className: i("bg-background flex h-auto flex-col text-sm data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:mt-24 data-[vaul-drawer-direction=bottom]:max-h-[80vh] data-[vaul-drawer-direction=bottom]:rounded-t-xl data-[vaul-drawer-direction=bottom]:border-t data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-3/4 data-[vaul-drawer-direction=left]:rounded-r-xl data-[vaul-drawer-direction=left]:border-r data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=right]:rounded-l-xl data-[vaul-drawer-direction=right]:border-l data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[80vh] data-[vaul-drawer-direction=top]:rounded-b-xl data-[vaul-drawer-direction=top]:border-b data-[vaul-drawer-direction=left]:sm:max-w-sm data-[vaul-drawer-direction=right]:sm:max-w-sm group/drawer-content fixed z-50", !r && "data-open:animate-in data-closed:animate-out data-open:duration-300 data-closed:duration-200 data-open:ease-(--ease-decelerate) data-closed:ease-in data-[vaul-drawer-direction=bottom]:data-open:slide-in-from-bottom-full data-[vaul-drawer-direction=bottom]:data-closed:slide-out-to-bottom-full data-[vaul-drawer-direction=top]:data-open:slide-in-from-top-full data-[vaul-drawer-direction=top]:data-closed:slide-out-to-top-full data-[vaul-drawer-direction=left]:data-open:slide-in-from-left-full data-[vaul-drawer-direction=left]:data-closed:slide-out-to-left-full data-[vaul-drawer-direction=right]:data-open:slide-in-from-right-full data-[vaul-drawer-direction=right]:data-closed:slide-out-to-right-full motion-reduce:animate-none", a),
      ...n,
      children: [/* @__PURE__ */ o("div", {
        "aria-hidden": "true",
        className: "bg-muted mx-auto mt-4 hidden h-1.5 w-[100px] shrink-0 rounded-full group-data-[vaul-drawer-direction=bottom]/drawer-content:block delight-fade-in motion-reduce:!animate-none"
      }), t]
    })]
  });
});
k.displayName = "Drawer.Popup";
var C = d.forwardRef(function({ className: a, ...t }, r) {
  return /* @__PURE__ */ o("div", {
    ref: r,
    "data-slot": "drawer-header",
    className: i("gap-0.5 p-4 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-center group-data-[vaul-drawer-direction=top]/drawer-content:text-center md:gap-1.5 md:text-left flex flex-col", a),
    ...t
  });
});
C.displayName = "Drawer.Header";
var R = d.forwardRef(function({ className: a, ...t }, r) {
  return /* @__PURE__ */ o("div", {
    ref: r,
    "data-slot": "drawer-footer",
    className: i("gap-2 p-4 mt-auto flex flex-col", a),
    ...t
  });
});
R.displayName = "Drawer.Footer";
var P = d.forwardRef(function({ className: a, ...t }, r) {
  return /* @__PURE__ */ o(H, {
    ref: r,
    "data-slot": "drawer-title",
    className: i("text-foreground font-medium delight-stagger motion-reduce:!animate-none", a),
    ...t,
    style: { "--delight-delay": "50ms" }
  });
});
P.displayName = "Drawer.Title";
var T = d.forwardRef(function({ className: a, ...t }, r) {
  return /* @__PURE__ */ o(F, {
    ref: r,
    "data-slot": "drawer-description",
    className: i("text-muted-foreground text-sm delight-stagger motion-reduce:!animate-none", a),
    ...t,
    style: { "--delight-delay": "100ms" }
  });
});
T.displayName = "Drawer.Description";
var Q = d.forwardRef(function({ className: a, ...t }, r) {
  return /* @__PURE__ */ o("div", {
    ref: r,
    "data-slot": "drawer-handle",
    "aria-hidden": "true",
    className: i("bg-muted mx-auto mt-4 h-1.5 w-[100px] shrink-0 rounded-full", a),
    ...t
  });
});
Q.displayName = "Drawer.Handle";
var ra = Object.assign(v, {
  Root: v,
  Trigger: D,
  Portal: y,
  Backdrop: N,
  Viewport: M,
  Popup: k,
  Header: C,
  Footer: R,
  Title: P,
  Description: T,
  Close: L,
  Handle: Q
}), g = {
  defaultOpen: "boolean",
  direction: "string",
  disableAnimation: "boolean",
  disableBackdropBlur: "boolean"
}, U = class extends aa {
  get propDefs() {
    return g;
  }
  static get observedAttributes() {
    return Object.keys(g).map(Y);
  }
  _renderReact() {
    const e = this._readAllProps(), a = this._getSlot("trigger"), t = this._getSlot("title"), r = this._getSlot("description"), l = this._getSlot("body"), n = this._getSlot("footer"), c = [];
    if (t || r) {
      const u = [];
      t && u.push(s.createElement(P, { key: "title" }, w(t))), r && u.push(s.createElement(T, { key: "description" }, w(r))), c.push(s.createElement(C, { key: "header" }, ...u));
    }
    l && c.push(s.createElement("div", {
      key: "body",
      className: "flex-1 overflow-y-auto px-4"
    }, w(l)));
    const m = this._getDefaultSlot();
    m && !l && c.push(s.createElement("div", {
      key: "default-body",
      className: "flex-1 overflow-y-auto px-4"
    }, w(m))), n && c.push(s.createElement(R, { key: "footer" }, w(n)));
    const p = [];
    return a && p.push(s.createElement(D, {
      key: "trigger",
      render: s.createElement("span", { style: { display: "contents" } }, w(a))
    })), p.push(s.createElement(k, {
      key: "content",
      disableAnimation: e.disableAnimation || !1,
      disableBackdropBlur: e.disableBackdropBlur || !1
    }, ...c)), s.createElement(ra, {
      direction: e.direction || "bottom",
      defaultOpen: e.defaultOpen || !1,
      onOpenChange: (u) => X(this, "open-change", u)
    }, ...p);
  }
};
Z(U, g);
ea("hf-drawer", U);
export {
  U as DrawerWC,
  U as default
};

//# sourceMappingURL=hf-drawer.js.map