import { t as g } from "./dist.js";
import { t as $ } from "./x.js";
import { t as v } from "./Button.js";
import { a as q, f as s, i as G, l as m, o as J, t as Q, u as U } from "./_shared.js";
import { a as Y, c as w, i as Z, l as ee, n as ae, s as te, t as oe } from "./DialogTrigger.js";
import { t as le } from "./DialogRoot.js";
import { t as re } from "./DialogViewport.js";
import * as u from "react";
import c from "react";
import { jsx as o, jsxs as x } from "react/jsx-runtime";
var se = g("", {
  variants: { size: {
    sm: "",
    md: "",
    lg: ""
  } },
  defaultVariants: { size: "sm" }
}), ie = {
  sm: "icon-sm",
  md: "icon",
  lg: "icon-lg"
}, E = u.forwardRef(({ className: e, size: a = "sm", "aria-label": t = "Close", ...l }, r) => /* @__PURE__ */ x(v, {
  ref: r,
  "data-slot": "close-button",
  appearance: "ghost",
  variant: "secondary",
  size: ie[a ?? "sm"],
  className: s(se({ size: a }), e),
  "aria-label": t,
  ...l,
  children: [/* @__PURE__ */ o($, {}), /* @__PURE__ */ o("span", {
    className: "sr-only",
    children: t
  })]
}));
E.displayName = "CloseButton";
var b = u.forwardRef(function({ ...a }, t) {
  return /* @__PURE__ */ o(le, {
    "data-slot": "dialog",
    ...a
  });
});
b.displayName = "Dialog.Root";
var P = u.forwardRef(function({ ...a }, t) {
  return /* @__PURE__ */ o(oe, {
    ref: t,
    "data-slot": "dialog-trigger",
    ...a
  });
});
P.displayName = "Dialog.Trigger";
function D({ ...e }) {
  return /* @__PURE__ */ o(Z, {
    "data-slot": "dialog-portal",
    ...e
  });
}
D.displayName = "Dialog.Portal";
var A = u.forwardRef(function({ ...a }, t) {
  return /* @__PURE__ */ o(w, {
    ref: t,
    "data-slot": "dialog-close",
    ...a
  });
});
A.displayName = "Dialog.Close";
var z = u.forwardRef(function({ className: a, disableAnimation: t, disableBackdropBlur: l, ...r }, i) {
  return /* @__PURE__ */ o(ee, {
    ref: i,
    "data-slot": "dialog-backdrop",
    className: s("bg-background/80/10 fixed inset-0 isolate z-50", !t && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 duration-100 motion-reduce:animate-none", !l && "supports-backdrop-filter:backdrop-blur-xs", a),
    ...r
  });
});
z.displayName = "Dialog.Backdrop";
var T = u.forwardRef(function({ className: a, children: t, ...l }, r) {
  return /* @__PURE__ */ o(re, {
    ref: r,
    "data-slot": "dialog-viewport",
    className: s("fixed inset-0 z-50 flex items-center justify-center p-4", a),
    ...l,
    children: t
  });
});
T.displayName = "Dialog.Viewport";
function j({ className: e, children: a, showCloseButton: t = !0, initialFocus: l, disableAnimation: r, disableBackdropBlur: i, ...n }) {
  return /* @__PURE__ */ x(D, { children: [/* @__PURE__ */ o(z, {
    disableAnimation: r,
    disableBackdropBlur: i
  }), /* @__PURE__ */ x(Y, {
    "data-slot": "dialog-popup",
    initialFocus: l,
    className: s("fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl border border-border bg-card p-6 text-sm text-card-foreground shadow-lg outline-none", !r && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 duration-150 motion-reduce:animate-none", e),
    ...n,
    children: [a, t && /* @__PURE__ */ o(w, { render: /* @__PURE__ */ o(E, { className: "absolute top-2 end-2" }) })]
  })] });
}
j.displayName = "PopupBase";
function O({ className: e, ...a }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "dialog-header",
    className: s("flex w-full", e),
    ...a
  });
}
O.displayName = "HeaderBase";
function H({ className: e, showCloseButton: a = !1, children: t, ...l }) {
  return /* @__PURE__ */ x("div", {
    "data-slot": "dialog-footer",
    className: s("flex", e),
    ...l,
    children: [t, a && /* @__PURE__ */ o(w, {
      render: /* @__PURE__ */ o(v, {
        appearance: "outline",
        variant: "secondary"
      }),
      children: "Close"
    })]
  });
}
H.displayName = "FooterBase";
function F({ className: e, ...a }) {
  return /* @__PURE__ */ o(ae, {
    "data-slot": "dialog-title",
    className: s("leading-none font-medium", e),
    ...a
  });
}
F.displayName = "TitleBase";
function W({ className: e, ...a }) {
  return /* @__PURE__ */ o(te, {
    "data-slot": "dialog-description",
    className: s("text-muted-foreground *:[a]:hover:text-foreground text-sm *:[a]:underline *:[a]:underline-offset-3", e),
    ...a
  });
}
W.displayName = "DescriptionBase";
var ne = g("", {
  variants: { size: {
    sm: "sm:max-w-[430px] overflow-hidden",
    md: "sm:max-w-[500px] overflow-hidden",
    lg: "sm:max-w-[560px] overflow-hidden",
    xl: "sm:max-w-[640px] overflow-hidden",
    full: "sm:max-w-[calc(100vw-2rem)] overflow-hidden"
  } },
  defaultVariants: { size: "sm" }
});
function B({ className: e, children: a, size: t, showCloseButton: l = !0, hideCloseButton: r = !1, initialFocus: i, disableEffects: n, disableAnimation: d, disableBackdropBlur: y, ...f }) {
  const p = d ?? n, M = y ?? n, X = l && !r;
  return /* @__PURE__ */ o(j, {
    className: s(ne({ size: t }), e),
    showCloseButton: X,
    initialFocus: i,
    disableAnimation: p,
    disableBackdropBlur: M,
    ...f,
    children: a
  });
}
B.displayName = "Dialog.Popup";
var de = g("flex shrink-0 items-center justify-center rounded-xl", {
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
function C({ className: e, variant: a, size: t, children: l, ...r }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "dialog-icon",
    className: s(de({
      variant: a,
      size: t
    }), e),
    ...r,
    children: l
  });
}
C.displayName = "Dialog.Icon";
var ce = g("group/dialog-header flex w-full gap-4", {
  variants: { layout: {
    stacked: "flex-col items-start text-left",
    horizontal: "flex-col items-start text-left sm:flex-row",
    centered: "flex flex-col items-center text-center"
  } },
  defaultVariants: { layout: "stacked" }
});
function k({ className: e, layout: a, children: t, divider: l = !1, paddingBottom: r = !1, ...i }) {
  const n = a ?? "stacked";
  return /* @__PURE__ */ o(O, {
    "data-layout": n,
    className: s(ce({ layout: n }), l && "border-b border-border", (l || r) && "pb-4", e),
    ...i,
    children: t
  });
}
k.displayName = "Dialog.Header";
function V({ className: e, children: a, ...t }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "dialog-header-content",
    className: s("flex min-w-0 flex-1 flex-col gap-1", "group-data-[layout=stacked]/dialog-header:w-full", "group-data-[layout=centered]/dialog-header:w-full group-data-[layout=centered]/dialog-header:items-center group-data-[layout=centered]/dialog-header:text-center", "group-data-[layout=horizontal]/dialog-header:w-full group-data-[layout=horizontal]/dialog-header:sm:w-auto", e),
    ...t,
    children: a
  });
}
V.displayName = "Dialog.HeaderContent";
function S({ className: e, ...a }) {
  return /* @__PURE__ */ o(F, {
    className: s("text-lg font-semibold leading-7 text-foreground", e),
    ...a
  });
}
S.displayName = "Dialog.Title";
function R({ className: e, ...a }) {
  return /* @__PURE__ */ o(W, {
    className: s("text-sm leading-5 text-secondary-foreground", e),
    ...a
  });
}
R.displayName = "Dialog.Description";
var ue = g("w-full gap-3", {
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
function _({ className: e, layout: a, children: t, divider: l = !1, ...r }) {
  const i = a ?? "horizontal-fill";
  return /* @__PURE__ */ o(H, {
    "data-layout": i,
    className: s(ue({ layout: i }), l && "border-t border-border pt-4", e),
    ...r,
    children: t
  });
}
_.displayName = "Dialog.Footer";
var I = u.forwardRef(function({ className: a, appearance: t = "solid", variant: l = "primary", size: r = "default", shape: i = "rounded", ...n }, d) {
  return /* @__PURE__ */ o(v, {
    ref: d,
    "data-slot": "dialog-action",
    appearance: t,
    variant: l,
    size: r,
    shape: i,
    className: s("rounded-xl", a),
    ...n
  });
});
I.displayName = "Dialog.Action";
var K = u.forwardRef(function({ className: a, appearance: t = "outline", variant: l = "secondary", size: r = "default", shape: i = "rounded", ...n }, d) {
  return /* @__PURE__ */ o(w, {
    ref: d,
    "data-slot": "dialog-cancel",
    className: s("rounded-xl", a),
    render: /* @__PURE__ */ o(v, {
      appearance: t,
      variant: l,
      size: r,
      shape: i
    }),
    ...n
  });
});
K.displayName = "Dialog.Cancel";
function h({ className: e, children: a, ...t }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "dialog-body",
    className: s("flex flex-col gap-4", e),
    ...t,
    children: a
  });
}
h.displayName = "Dialog.Body";
var fe = Object.assign(b, {
  Root: b,
  Trigger: P,
  Portal: D,
  Backdrop: z,
  Viewport: T,
  Popup: B,
  Header: k,
  HeaderContent: V,
  Body: h,
  Footer: _,
  Action: I,
  Cancel: K,
  Title: S,
  Description: R,
  Close: A,
  Icon: C
}), N = {
  open: "boolean",
  defaultOpen: "boolean",
  size: "string",
  iconVariant: "string",
  layout: "string",
  showCloseButton: "boolean",
  disableAnimation: "boolean",
  modal: "boolean"
}, L = class extends Q {
  get propDefs() {
    return N;
  }
  static get observedAttributes() {
    return Object.keys(N).map(G);
  }
  _renderReact() {
    const e = this._readAllProps(), a = this._getSlot("trigger"), t = this._getSlot("title"), l = this._getSlot("description"), r = this._getSlot("body"), i = this._getSlot("footer"), n = this._getSlot("icon"), d = [];
    if (t || l || n || e.iconVariant) {
      const f = [];
      (n || e.iconVariant) && f.push(c.createElement(C, {
        key: "icon",
        variant: e.iconVariant || "default"
      }, n ? m(n) : null));
      const p = [];
      t && p.push(c.createElement(S, { key: "title" }, m(t))), l && p.push(c.createElement(R, { key: "description" }, m(l))), p.length > 0 && f.push(c.createElement(V, { key: "header-content" }, ...p)), d.push(c.createElement(k, {
        key: "header",
        layout: e.layout || void 0
      }, ...f));
    }
    r && d.push(c.createElement(h, { key: "body" }, m(r)));
    const y = this._getDefaultSlot();
    return y && !r && d.push(c.createElement(h, { key: "default-body" }, m(y))), i && d.push(c.createElement(_, { key: "footer" }, m(i))), c.createElement(fe, {
      open: e.open,
      defaultOpen: e.defaultOpen || !1,
      onOpenChange: (f) => q(this, "open-change", f),
      modal: e.modal,
      trigger: a ? c.createElement("span", { style: { display: "contents" } }, m(a)) : void 0
    }, c.createElement(B, {
      size: e.size || void 0,
      showCloseButton: e.showCloseButton !== !1,
      disableAnimation: e.disableAnimation || !1
    }, ...d));
  }
};
J(L, N);
U("hf-dialog", L);
export {
  L as DialogWC,
  L as default
};

//# sourceMappingURL=hf-dialog.js.map