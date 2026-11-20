import { a as K } from "./rolldown-runtime.js";
import { i as L, t as X } from "./vendor/react.js";
import { t as p } from "./dist.js";
import { t as G } from "./x.js";
import { t as y } from "./Button.js";
import { n as i } from "./utils.js";
import { a as J, i as Q, l as f, o as U, t as Y, u as Z } from "./_shared.js";
import { a as $, c as h, i as ee, l as ae, n as te, s as oe, t as re } from "./DialogTrigger.js";
import { t as se } from "./DialogRoot.js";
import { t as le } from "./DialogViewport.js";
var l = /* @__PURE__ */ K(L(), 1), o = X(), ie = p("", {
  variants: { size: {
    sm: "",
    md: "",
    lg: ""
  } },
  defaultVariants: { size: "sm" }
}), ne = {
  sm: "icon-sm",
  md: "icon",
  lg: "icon-lg"
}, S = l.forwardRef(({ className: e, size: a = "sm", "aria-label": t = "Close", ...r }, s) => /* @__PURE__ */ (0, o.jsxs)(y, {
  ref: s,
  "data-slot": "close-button",
  appearance: "ghost",
  variant: "secondary",
  size: ne[a ?? "sm"],
  className: i(ie({ size: a }), e),
  "aria-label": t,
  ...r,
  children: [/* @__PURE__ */ (0, o.jsx)(G, {}), /* @__PURE__ */ (0, o.jsx)("span", {
    className: "sr-only",
    children: t
  })]
}));
S.displayName = "CloseButton";
var v = l.forwardRef(function({ ...a }, t) {
  return /* @__PURE__ */ (0, o.jsx)(se, {
    "data-slot": "dialog",
    ...a
  });
});
v.displayName = "Dialog.Root";
var V = l.forwardRef(function({ ...a }, t) {
  return /* @__PURE__ */ (0, o.jsx)(re, {
    ref: t,
    "data-slot": "dialog-trigger",
    ...a
  });
});
V.displayName = "Dialog.Trigger";
function b({ ...e }) {
  return /* @__PURE__ */ (0, o.jsx)(ee, {
    "data-slot": "dialog-portal",
    ...e
  });
}
b.displayName = "Dialog.Portal";
var R = l.forwardRef(function({ ...a }, t) {
  return /* @__PURE__ */ (0, o.jsx)(h, {
    ref: t,
    "data-slot": "dialog-close",
    ...a
  });
});
R.displayName = "Dialog.Close";
var N = l.forwardRef(function({ className: a, disableAnimation: t, disableBackdropBlur: r, ...s }, n) {
  return /* @__PURE__ */ (0, o.jsx)(ae, {
    ref: n,
    "data-slot": "dialog-backdrop",
    className: i("bg-background/80/10 fixed inset-0 isolate z-50", !t && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 duration-100 motion-reduce:animate-none", !r && "supports-backdrop-filter:backdrop-blur-xs", a),
    ...s
  });
});
N.displayName = "Dialog.Backdrop";
var E = l.forwardRef(function({ className: a, children: t, ...r }, s) {
  return /* @__PURE__ */ (0, o.jsx)(le, {
    ref: s,
    "data-slot": "dialog-viewport",
    className: i("fixed inset-0 z-50 flex items-center justify-center p-4", a),
    ...r,
    children: t
  });
});
E.displayName = "Dialog.Viewport";
function P({ className: e, children: a, showCloseButton: t = !0, initialFocus: r, disableAnimation: s, disableBackdropBlur: n, ...d }) {
  return /* @__PURE__ */ (0, o.jsxs)(b, { children: [/* @__PURE__ */ (0, o.jsx)(N, {
    disableAnimation: s,
    disableBackdropBlur: n
  }), /* @__PURE__ */ (0, o.jsxs)($, {
    "data-slot": "dialog-popup",
    initialFocus: r,
    className: i("fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl border border-border bg-card p-6 text-sm text-card-foreground shadow-lg outline-none", !s && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 duration-150 motion-reduce:animate-none", e),
    ...d,
    children: [a, t && /* @__PURE__ */ (0, o.jsx)(h, { render: /* @__PURE__ */ (0, o.jsx)(S, { className: "absolute top-2 end-2" }) })]
  })] });
}
P.displayName = "PopupBase";
function A({ className: e, ...a }) {
  return /* @__PURE__ */ (0, o.jsx)("div", {
    "data-slot": "dialog-header",
    className: i("flex w-full", e),
    ...a
  });
}
A.displayName = "HeaderBase";
function T({ className: e, showCloseButton: a = !1, children: t, ...r }) {
  return /* @__PURE__ */ (0, o.jsxs)("div", {
    "data-slot": "dialog-footer",
    className: i("flex", e),
    ...r,
    children: [t, a && /* @__PURE__ */ (0, o.jsx)(h, {
      render: /* @__PURE__ */ (0, o.jsx)(y, {
        appearance: "outline",
        variant: "secondary"
      }),
      children: "Close"
    })]
  });
}
T.displayName = "FooterBase";
function O({ className: e, ...a }) {
  return /* @__PURE__ */ (0, o.jsx)(te, {
    "data-slot": "dialog-title",
    className: i("leading-none font-medium", e),
    ...a
  });
}
O.displayName = "TitleBase";
function H({ className: e, ...a }) {
  return /* @__PURE__ */ (0, o.jsx)(oe, {
    "data-slot": "dialog-description",
    className: i("text-muted-foreground *:[a]:hover:text-foreground text-sm *:[a]:underline *:[a]:underline-offset-3", e),
    ...a
  });
}
H.displayName = "DescriptionBase";
var de = p("", {
  variants: { size: {
    sm: "sm:max-w-[430px] overflow-hidden",
    md: "sm:max-w-[500px] overflow-hidden",
    lg: "sm:max-w-[560px] overflow-hidden",
    xl: "sm:max-w-[640px] overflow-hidden",
    full: "sm:max-w-[calc(100vw-2rem)] overflow-hidden"
  } },
  defaultVariants: { size: "sm" }
});
function j({ className: e, children: a, size: t, showCloseButton: r = !0, hideCloseButton: s = !1, initialFocus: n, disableEffects: d, disableAnimation: c, disableBackdropBlur: g, ...u }) {
  const m = c ?? d, I = g ?? d, M = r && !s;
  return /* @__PURE__ */ (0, o.jsx)(P, {
    className: i(de({ size: t }), e),
    showCloseButton: M,
    initialFocus: n,
    disableAnimation: m,
    disableBackdropBlur: I,
    ...u,
    children: a
  });
}
j.displayName = "Dialog.Popup";
var ce = p("flex shrink-0 items-center justify-center rounded-xl", {
  variants: {
    variant: {
      default: "bg-primary/10 text-primary",
      success: "bg-success/10 text-success",
      warning: "bg-warning/10 text-warning",
      destructive: "bg-destructive/10 text-destructive",
      info: "bg-primary/10 text-primary"
    },
    size: {
      sm: "size-8 [&_svg]:size-4",
      md: "size-10 [&_svg]:size-5",
      lg: "size-12 [&_svg]:size-6"
    }
  },
  defaultVariants: {
    variant: "default",
    size: "md"
  }
});
function D({ className: e, variant: a, size: t, children: r, ...s }) {
  return /* @__PURE__ */ (0, o.jsx)("div", {
    "data-slot": "dialog-icon",
    className: i(ce({
      variant: a,
      size: t
    }), e),
    ...s,
    children: r
  });
}
D.displayName = "Dialog.Icon";
var ue = p("group/dialog-header flex w-full gap-4", {
  variants: { layout: {
    stacked: "flex-col items-start text-left",
    horizontal: "flex-col items-start text-left sm:flex-row",
    centered: "flex flex-col items-center text-center"
  } },
  defaultVariants: { layout: "stacked" }
});
function z({ className: e, layout: a, children: t, divider: r = !1, paddingBottom: s = !1, ...n }) {
  const d = a ?? "stacked";
  return /* @__PURE__ */ (0, o.jsx)(A, {
    "data-layout": d,
    className: i(ue({ layout: d }), r && "border-b border-border", (r || s) && "pb-4", e),
    ...n,
    children: t
  });
}
z.displayName = "Dialog.Header";
function B({ className: e, children: a, ...t }) {
  return /* @__PURE__ */ (0, o.jsx)("div", {
    "data-slot": "dialog-header-content",
    className: i("flex min-w-0 flex-1 flex-col gap-1", "group-data-[layout=stacked]/dialog-header:w-full", "group-data-[layout=centered]/dialog-header:w-full group-data-[layout=centered]/dialog-header:items-center group-data-[layout=centered]/dialog-header:text-center", "group-data-[layout=horizontal]/dialog-header:w-full group-data-[layout=horizontal]/dialog-header:sm:w-auto", e),
    ...t,
    children: a
  });
}
B.displayName = "Dialog.HeaderContent";
function C({ className: e, ...a }) {
  return /* @__PURE__ */ (0, o.jsx)(O, {
    className: i("text-lg font-semibold leading-7 text-foreground", e),
    ...a
  });
}
C.displayName = "Dialog.Title";
function k({ className: e, ...a }) {
  return /* @__PURE__ */ (0, o.jsx)(H, {
    className: i("text-sm leading-5 text-secondary-foreground", e),
    ...a
  });
}
k.displayName = "Dialog.Description";
var fe = p("w-full gap-3", {
  variants: { layout: {
    horizontal: "flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end",
    "horizontal-fill": "flex flex-col-reverse sm:flex-row sm:items-center [&>*]:w-full [&>*]:sm:flex-1",
    "horizontal-right": "flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end",
    stacked: "flex flex-col [&>*]:w-full",
    "vertical-fill": "flex flex-col [&>*]:w-full",
    wizard: "flex flex-col items-stretch sm:flex-row sm:items-center sm:justify-between"
  } },
  defaultVariants: { layout: "horizontal-fill" }
});
function _({ className: e, layout: a, children: t, divider: r = !1, ...s }) {
  const n = a ?? "horizontal-fill";
  return /* @__PURE__ */ (0, o.jsx)(T, {
    "data-layout": n,
    className: i(fe({ layout: n }), r && "border-t border-border pt-4", e),
    ...s,
    children: t
  });
}
_.displayName = "Dialog.Footer";
var F = l.forwardRef(function({ className: a, appearance: t = "solid", variant: r = "primary", size: s = "default", shape: n = "rounded", ...d }, c) {
  return /* @__PURE__ */ (0, o.jsx)(y, {
    ref: c,
    "data-slot": "dialog-action",
    appearance: t,
    variant: r,
    size: s,
    shape: n,
    className: i("rounded-xl", a),
    ...d
  });
});
F.displayName = "Dialog.Action";
var W = l.forwardRef(function({ className: a, appearance: t = "outline", variant: r = "secondary", size: s = "default", shape: n = "rounded", ...d }, c) {
  return /* @__PURE__ */ (0, o.jsx)(h, {
    ref: c,
    "data-slot": "dialog-cancel",
    className: i("rounded-xl", a),
    render: /* @__PURE__ */ (0, o.jsx)(y, {
      appearance: t,
      variant: r,
      size: s,
      shape: n
    }),
    ...d
  });
});
W.displayName = "Dialog.Cancel";
function x({ className: e, children: a, ...t }) {
  return /* @__PURE__ */ (0, o.jsx)("div", {
    "data-slot": "dialog-body",
    className: i("flex flex-col gap-4", e),
    ...t,
    children: a
  });
}
x.displayName = "Dialog.Body";
var me = Object.assign(v, {
  Root: v,
  Trigger: V,
  Portal: b,
  Backdrop: N,
  Viewport: E,
  Popup: j,
  Header: z,
  HeaderContent: B,
  Body: x,
  Footer: _,
  Action: F,
  Cancel: W,
  Title: C,
  Description: k,
  Close: R,
  Icon: D
}), w = {
  open: "boolean",
  defaultOpen: "boolean",
  size: "string",
  iconVariant: "string",
  layout: "string",
  showCloseButton: "boolean",
  disableAnimation: "boolean",
  modal: "boolean"
}, q = class extends Y {
  get propDefs() {
    return w;
  }
  static get observedAttributes() {
    return Object.keys(w).map(Q);
  }
  _renderReact() {
    const e = this._readAllProps(), a = this._getSlot("trigger"), t = this._getSlot("title"), r = this._getSlot("description"), s = this._getSlot("body"), n = this._getSlot("footer"), d = this._getSlot("icon"), c = [];
    if (t || r || d || e.iconVariant) {
      const u = [];
      (d || e.iconVariant) && u.push(l.createElement(D, {
        key: "icon",
        variant: e.iconVariant || "default"
      }, d ? f(d) : null));
      const m = [];
      t && m.push(l.createElement(C, { key: "title" }, f(t))), r && m.push(l.createElement(k, { key: "description" }, f(r))), m.length > 0 && u.push(l.createElement(B, { key: "header-content" }, ...m)), c.push(l.createElement(z, {
        key: "header",
        layout: e.layout || void 0
      }, ...u));
    }
    s && c.push(l.createElement(x, { key: "body" }, f(s)));
    const g = this._getDefaultSlot();
    return g && !s && c.push(l.createElement(x, { key: "default-body" }, f(g))), n && c.push(l.createElement(_, { key: "footer" }, f(n))), l.createElement(me, {
      open: e.open,
      defaultOpen: e.defaultOpen || !1,
      onOpenChange: (u) => J(this, "open-change", u),
      modal: e.modal,
      trigger: a ? l.createElement("span", { style: { display: "contents" } }, f(a)) : void 0
    }, l.createElement(j, {
      size: e.size || void 0,
      showCloseButton: e.showCloseButton !== !1,
      disableAnimation: e.disableAnimation || !1
    }, ...c));
  }
};
U(q, w);
Z("hf-dialog", q);
export {
  q as DialogWC,
  q as default
};

//# sourceMappingURL=hf-dialog.js.map