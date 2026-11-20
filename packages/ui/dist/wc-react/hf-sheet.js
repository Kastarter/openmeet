import { t as K } from "./dist.js";
import { t as M } from "./x.js";
import { t as b } from "./Button.js";
import { a as X, f as i, i as $, l as p, o as q, t as G, u as I } from "./_shared.js";
import { t as J } from "./use-controllable-state.js";
import { a as Q, c as _, i as U, l as Y, n as Z, s as L, t as ee } from "./DialogTrigger.js";
import { t as te } from "./DialogRoot.js";
import { t as ae } from "./DialogViewport.js";
import * as f from "react";
import m from "react";
import { jsx as o, jsxs as c } from "react/jsx-runtime";
var oe = K("", {
  variants: { size: {
    sm: "",
    md: "",
    lg: ""
  } },
  defaultVariants: { size: "sm" }
}), se = {
  sm: "icon-sm",
  md: "icon",
  lg: "icon-lg"
}, w = f.forwardRef(({ className: e, size: t = "sm", "aria-label": a = "Close", ...s }, d) => /* @__PURE__ */ c(b, {
  ref: d,
  "data-slot": "close-button",
  appearance: "ghost",
  variant: "secondary",
  size: se[t ?? "sm"],
  className: i(oe({ size: t }), e),
  "aria-label": a,
  ...s,
  children: [/* @__PURE__ */ o(M, {}), /* @__PURE__ */ o("span", {
    className: "sr-only",
    children: a
  })]
}));
w.displayName = "CloseButton";
var S = f.forwardRef(function({ ...t }, a) {
  return /* @__PURE__ */ o(te, {
    "data-slot": "sheet",
    ...t
  });
});
S.displayName = "Sheet.Root";
var v = f.forwardRef(function({ ...t }, a) {
  return /* @__PURE__ */ o(ee, {
    ref: a,
    "data-slot": "sheet-trigger",
    ...t
  });
});
v.displayName = "Sheet.Trigger";
var x = f.forwardRef(function({ ...t }, a) {
  return /* @__PURE__ */ o(_, {
    ref: a,
    "data-slot": "sheet-close",
    ...t
  });
});
x.displayName = "Sheet.Close";
function C({ ...e }) {
  return /* @__PURE__ */ o(U, {
    "data-slot": "sheet-portal",
    ...e
  });
}
C.displayName = "Sheet.Portal";
var B = f.forwardRef(function({ className: t, disableAnimation: a, disableBackdropBlur: s, ...d }, r) {
  return /* @__PURE__ */ o(Y, {
    ref: r,
    "data-slot": "sheet-backdrop",
    className: i("bg-background/80/10 fixed inset-0 z-50", !a && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 duration-100 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:animate-none", !s && "supports-backdrop-filter:backdrop-blur-xs", t),
    ...d
  });
});
B.displayName = "Sheet.Backdrop";
var T = f.forwardRef(function({ className: t, children: a, ...s }, d) {
  return /* @__PURE__ */ o(ae, {
    ref: d,
    "data-slot": "sheet-viewport",
    className: i("fixed inset-0 z-50", t),
    ...s,
    children: a
  });
});
T.displayName = "Sheet.Viewport";
function z({ className: e, children: t, side: a = "right", showCloseButton: s = !0, disableAnimation: d, disableBackdropBlur: r, ...l }) {
  return /* @__PURE__ */ c(C, { children: [/* @__PURE__ */ o(B, {
    disableAnimation: d,
    disableBackdropBlur: r
  }), /* @__PURE__ */ c(Q, {
    "data-slot": "sheet-popup",
    "data-side": a,
    className: i("bg-background fixed z-50 flex flex-col gap-4 bg-clip-padding text-sm shadow-lg data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm", !d && "data-open:animate-in data-closed:animate-out data-[side=right]:data-closed:slide-out-to-right-full data-[side=right]:data-open:slide-in-from-right-full data-[side=left]:data-closed:slide-out-to-left-full data-[side=left]:data-open:slide-in-from-left-full data-[side=top]:data-closed:slide-out-to-top-full data-[side=top]:data-open:slide-in-from-top-full data-closed:fade-out-0 data-open:fade-in-0 data-[side=bottom]:data-closed:slide-out-to-bottom-full data-[side=bottom]:data-open:slide-in-from-bottom-full data-open:duration-300 data-closed:duration-200 data-open:ease-(--ease-decelerate) data-closed:ease-in motion-reduce:animate-none", e),
    ...l,
    children: [t, s && /* @__PURE__ */ o(_, { render: /* @__PURE__ */ o(w, { className: "absolute top-4 end-4" }) })]
  })] });
}
z.displayName = "PopupBase";
function O({ className: e, ...t }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "sheet-header",
    className: i("gap-1.5 p-4 flex flex-col", e),
    ...t
  });
}
O.displayName = "HeaderBase";
function y({ className: e, ...t }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "sheet-footer",
    className: i("gap-2 p-4 mt-auto flex flex-col", e),
    ...t
  });
}
y.displayName = "FooterBase";
function j({ className: e, ...t }) {
  return /* @__PURE__ */ o(Z, {
    "data-slot": "sheet-title",
    className: i("text-foreground font-medium", e),
    ...t
  });
}
j.displayName = "TitleBase";
function V({ className: e, ...t }) {
  return /* @__PURE__ */ o(L, {
    "data-slot": "sheet-description",
    className: i("text-muted-foreground text-sm", e),
    ...t
  });
}
V.displayName = "DescriptionBase";
function F({ trigger: e, open: t, defaultOpen: a = !1, onOpenChange: s, children: d, ...r }) {
  const [l, n] = J({
    value: t,
    defaultValue: a,
    onChange: s
  });
  return /* @__PURE__ */ c(S, {
    open: l,
    onOpenChange: n,
    ...r,
    children: [e && /* @__PURE__ */ o(v, { render: e }), d]
  });
}
F.displayName = "Sheet";
var de = {
  sm: "data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm",
  md: "data-[side=left]:sm:max-w-md data-[side=right]:sm:max-w-md",
  lg: "data-[side=left]:sm:max-w-lg data-[side=right]:sm:max-w-lg",
  xl: "data-[side=left]:sm:max-w-xl data-[side=right]:sm:max-w-xl",
  full: "data-[side=left]:sm:max-w-full data-[side=right]:sm:max-w-full"
};
function k({ className: e, width: t = "md", children: a, showCloseButton: s = !1, ...d }) {
  return /* @__PURE__ */ o(z, {
    className: i("shadow-xl border-border", de[t], e),
    showCloseButton: s,
    ...d,
    children: a
  });
}
k.displayName = "Sheet.Popup";
function D({ className: e, children: t, icon: a, showCloseButton: s = !0, onClose: d, ...r }) {
  return /* @__PURE__ */ c(O, {
    className: i("relative flex flex-row items-start gap-4 px-6 pt-6 pb-0", e),
    ...r,
    children: [
      a && /* @__PURE__ */ o("div", {
        className: "flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-background shadow-xs delight-bounce-in motion-reduce:!animate-none",
        children: /* @__PURE__ */ o("span", {
          className: "text-secondary-foreground [&>svg]:size-5",
          children: a
        })
      }),
      /* @__PURE__ */ o("div", {
        className: "flex min-w-0 flex-1 flex-col gap-0.5",
        children: t
      }),
      s && /* @__PURE__ */ o(x, {
        onClick: d,
        render: /* @__PURE__ */ o(w, {
          size: "md",
          className: "absolute end-4 top-3"
        })
      })
    ]
  });
}
D.displayName = "Sheet.Header";
function R({ className: e, ...t }) {
  return /* @__PURE__ */ o(j, {
    className: i("text-xl font-semibold text-foreground delight-stagger motion-reduce:!animate-none", e),
    ...t,
    style: { "--delight-delay": "50ms" }
  });
}
R.displayName = "Sheet.Title";
function P({ className: e, ...t }) {
  return /* @__PURE__ */ o(V, {
    className: i("text-sm text-tertiary-foreground delight-stagger motion-reduce:!animate-none", e),
    ...t,
    style: { "--delight-delay": "100ms" }
  });
}
P.displayName = "Sheet.Description";
function g({ className: e, children: t, ...a }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "sheet-body",
    className: i("flex flex-1 flex-col gap-6 overflow-y-auto px-6", e),
    ...a,
    children: t
  });
}
g.displayName = "Sheet.Body";
function H({ className: e, children: t, label: a, description: s, ...d }) {
  return /* @__PURE__ */ c("div", {
    "data-slot": "sheet-section",
    className: i("flex flex-col gap-4", e),
    ...d,
    children: [(a || s) && /* @__PURE__ */ c("div", {
      className: "flex flex-col gap-1",
      children: [a && /* @__PURE__ */ o("p", {
        className: "text-sm font-medium text-secondary-foreground",
        children: a
      }), s && /* @__PURE__ */ o("p", {
        className: "text-sm text-tertiary-foreground",
        children: s
      })]
    }), t]
  });
}
H.displayName = "Sheet.Section";
function W({ className: e, ...t }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "sheet-divider",
    className: i("h-px w-full bg-border-secondary", e),
    ...t
  });
}
W.displayName = "Sheet.Divider";
function E({ className: e, children: t, primaryAction: a, secondaryAction: s, onPrimaryAction: d, onSecondaryAction: r, primaryLoading: l, primaryDisabled: n, ...u }) {
  return t ? /* @__PURE__ */ o(y, {
    className: i("flex-row items-center justify-end gap-3 border-t border-border px-6 py-4", e),
    ...u,
    children: t
  }) : /* @__PURE__ */ c(y, {
    className: i("flex-row items-center justify-end gap-3 border-t border-border px-6 py-4", e),
    ...u,
    children: [s && /* @__PURE__ */ o(x, { render: /* @__PURE__ */ o(b, {
      appearance: "outline",
      variant: "secondary",
      onClick: r,
      children: s
    }) }), a && /* @__PURE__ */ o(b, {
      onClick: d,
      loading: l,
      disabled: n,
      children: a
    })]
  });
}
E.displayName = "Sheet.Footer";
var ie = Object.assign(F, {
  Root: S,
  Trigger: v,
  Portal: C,
  Backdrop: B,
  Viewport: T,
  Popup: k,
  Header: D,
  Body: g,
  Footer: E,
  Title: R,
  Description: P,
  Close: x,
  Section: H,
  Divider: W
}), N = {
  open: "boolean",
  defaultOpen: "boolean",
  side: "string",
  width: "string",
  showCloseButton: "boolean",
  disableAnimation: "boolean",
  modal: "boolean"
}, A = class extends G {
  get propDefs() {
    return N;
  }
  static get observedAttributes() {
    return Object.keys(N).map($);
  }
  _renderReact() {
    const e = this._readAllProps(), t = this._getSlot("trigger"), a = this._getSlot("title"), s = this._getSlot("description"), d = this._getSlot("body"), r = this._getSlot("footer"), l = this._getSlot("icon"), n = [];
    if (a || s || l) {
      const h = [];
      a && h.push(m.createElement(R, { key: "title" }, p(a))), s && h.push(m.createElement(P, { key: "description" }, p(s))), n.push(m.createElement(D, {
        key: "header",
        icon: l ? p(l) : void 0
      }, ...h));
    }
    d && n.push(m.createElement(g, { key: "body" }, p(d)));
    const u = this._getDefaultSlot();
    return u && !d && n.push(m.createElement(g, { key: "default-body" }, p(u))), r && n.push(m.createElement(E, { key: "footer" }, p(r))), m.createElement(ie, {
      open: e.open,
      defaultOpen: e.defaultOpen || !1,
      onOpenChange: (h) => X(this, "open-change", h),
      modal: e.modal,
      trigger: t ? m.createElement("span", { style: { display: "contents" } }, p(t)) : void 0
    }, m.createElement(k, {
      side: e.side || "right",
      width: e.width || "md",
      showCloseButton: e.showCloseButton !== !1,
      disableAnimation: e.disableAnimation || !1
    }, ...n));
  }
};
q(A, N);
I("hf-sheet", A);
export {
  A as SheetWC,
  A as default
};

//# sourceMappingURL=hf-sheet.js.map