import { c as F, i as N, t as E } from "./useRenderElement.js";
import { t as V } from "./useButton.js";
import { M as H, S as J, Y as q, _ as z, a as Q, d as X, et as P, f as Z, g as ee, h as te, k as oe, m as ne, o as se, r as K, s as re, t as M, tt as ae, u as ie, v as le } from "./popupStateMapping.js";
import { n as ue, r as de } from "./shadowDom.js";
import { i as ce, l as pe, t as L } from "./createBaseUIEventDetails.js";
import { a as ge, i as fe, n as me, o as Se, t as Ce } from "./useScrollLock.js";
import { t as U } from "./useBaseUiId.js";
import { i as W, t as Pe } from "./useOpenChangeComplete.js";
import { n as Re, r as he, t as ve } from "./store.js";
import { t as Oe } from "./inertValue.js";
import { o as De } from "./composite2.js";
import * as i from "react";
import { jsx as k, jsxs as Y } from "react/jsx-runtime";
var Ie = /* @__PURE__ */ i.createContext(!1), j = /* @__PURE__ */ i.createContext(void 0);
function O(e) {
  const t = i.useContext(j);
  if (e === !1 && t === void 0) throw new Error(F(27));
  return t;
}
var Ee = {
  ...K,
  ...W
}, He = /* @__PURE__ */ i.forwardRef(function(t, n) {
  const { render: s, className: d, style: a, forceRender: l = !1, ...p } = t, { store: r } = O(), o = r.useState("open"), m = r.useState("nested"), S = r.useState("mounted");
  return E("div", t, {
    state: {
      open: o,
      transitionStatus: r.useState("transitionStatus")
    },
    ref: [r.context.backdropRef, n],
    stateAttributesMapping: Ee,
    props: [{
      role: "presentation",
      hidden: !S,
      style: {
        userSelect: "none",
        WebkitUserSelect: "none"
      }
    }, p],
    enabled: l || !m
  });
}), Je = /* @__PURE__ */ i.forwardRef(function(t, n) {
  const { render: s, className: d, style: a, disabled: l = !1, nativeButton: p = !0, ...r } = t, { store: o } = O(), m = o.useState("open"), { getButtonProps: S, buttonRef: C } = V({
    disabled: l,
    native: p
  }), g = { disabled: l };
  function u(f) {
    m && o.setOpen(!1, L(ce, f.nativeEvent));
  }
  return E("button", t, {
    state: g,
    ref: [n, C],
    props: [
      { onClick: u },
      r,
      S
    ]
  });
}), qe = /* @__PURE__ */ i.forwardRef(function(t, n) {
  const { render: s, className: d, style: a, id: l, ...p } = t, { store: r } = O(), o = U(l);
  return r.useSyncedValueWithCleanup("descriptionElementId", o), E("p", t, {
    ref: n,
    props: [{ id: o }, p]
  });
}), xe = /* @__PURE__ */ (function(e) {
  return e.nestedDialogs = "--nested-dialogs", e;
})({}), be = (function(e) {
  return e[e.open = M.open] = "open", e[e.closed = M.closed] = "closed", e[e.startingStyle = M.startingStyle] = "startingStyle", e[e.endingStyle = M.endingStyle] = "endingStyle", e.nested = "data-nested", e.nestedDialogOpen = "data-nested-dialog-open", e;
})({}), G = /* @__PURE__ */ i.createContext(void 0);
function ye() {
  const e = i.useContext(G);
  if (e === void 0) throw new Error(F(26));
  return e;
}
var Te = {
  ...K,
  ...W,
  nestedDialogOpen(e) {
    return e ? { [be.nestedDialogOpen]: "" } : null;
  }
}, ze = /* @__PURE__ */ i.forwardRef(function(t, n) {
  const { render: s, className: d, style: a, finalFocus: l, initialFocus: p, ...r } = t, { store: o } = O(), m = o.useState("descriptionElementId"), S = o.useState("disablePointerDismissal"), C = o.useState("floatingRootContext"), g = o.useState("popupProps"), u = o.useState("modal"), f = o.useState("mounted"), D = o.useState("nested"), I = o.useState("nestedOpenDialogCount"), R = o.useState("open"), h = o.useState("openMethod"), c = o.useState("titleElementId"), x = o.useState("transitionStatus"), b = o.useState("role"), y = C.useState("floatingId"), T = r.id ?? y;
  ye(), Pe({
    open: R,
    ref: o.context.popupRef,
    onComplete() {
      R && o.context.onOpenChangeComplete?.(!0);
    }
  });
  const w = p === void 0 ? ie(o.context.popupRef) : p, v = I > 0, B = o.useStateSetter("popupElement"), A = E("div", t, {
    state: {
      open: R,
      nested: D,
      transitionStatus: x,
      nestedDialogOpen: v
    },
    props: [
      g,
      {
        id: T,
        "aria-labelledby": c ?? void 0,
        "aria-describedby": m ?? void 0,
        role: b,
        ...re,
        hidden: !f,
        onKeyDown(_) {
          De.has(_.key) && _.stopPropagation();
        },
        style: { [xe.nestedDialogs]: I }
      },
      r
    ],
    ref: [
      n,
      o.context.popupRef,
      B
    ],
    stateAttributesMapping: Te
  });
  return /* @__PURE__ */ k(Se, {
    context: C,
    openInteractionType: h,
    disabled: !f,
    closeOnFocusOut: !S,
    initialFocus: w,
    returnFocus: l,
    modal: u !== !1,
    restoreFocus: "popup",
    children: A
  });
}), Qe = /* @__PURE__ */ i.forwardRef(function(t, n) {
  const { keepMounted: s = !1, ...d } = t, { store: a } = O(), l = a.useState("mounted"), p = a.useState("modal"), r = a.useState("open");
  return l || s ? /* @__PURE__ */ k(G.Provider, {
    value: s,
    children: /* @__PURE__ */ Y(oe, {
      ref: n,
      ...d,
      children: [l && p === !0 && /* @__PURE__ */ k(me, {
        ref: a.context.internalBackdropRef,
        inert: Oe(!r)
      }), t.children]
    })
  }) : null;
});
function we(e) {
  const { store: t, actionsRef: n } = e, s = t.useState("open");
  ee(t, s), Z(t);
  const { forceUnmount: d } = ne(s, t), a = i.useCallback(() => {
    t.setOpen(!1, L(pe));
  }, [t]);
  i.useImperativeHandle(n, () => ({
    unmount: d,
    close: a
  }), [d, a]);
}
function ke({ store: e, parentContext: t, isDrawer: n }) {
  const s = e.useState("open"), d = e.useState("disablePointerDismissal"), a = e.useState("modal"), l = e.useState("popupElement"), p = e.useState("floatingRootContext"), [r, o] = i.useState(0), [m, S] = i.useState(0), C = r === 0, g = J(p, {
    outsidePressEvent() {
      return e.context.internalBackdropRef.current || e.context.backdropRef.current ? "intentional" : {
        mouse: a === "trap-focus" ? "sloppy" : "intentional",
        touch: "sloppy"
      };
    },
    outsidePress(u) {
      if (!e.context.outsidePressEnabledRef.current || "button" in u && u.button !== 0 || "touches" in u && u.touches.length !== 1) return !1;
      const f = de(u);
      return C && !d ? a && (e.context.internalBackdropRef.current || e.context.backdropRef.current) ? e.context.internalBackdropRef.current === f || e.context.backdropRef.current === f || ue(f, l) && !f?.hasAttribute("data-base-ui-portal") : !0 : !1;
    },
    escapeKey: C
  });
  return Ce(s && a === !0, l), e.useContextCallback("onNestedDialogOpen", (u, f) => {
    o(u), S(f);
  }), e.useContextCallback("onNestedDialogClose", () => {
    o(0), S(0);
  }), i.useEffect(() => (t?.onNestedDialogOpen && s && t.onNestedDialogOpen(r + 1, m + (n ? 1 : 0)), t?.onNestedDialogClose && !s && t.onNestedDialogClose(), () => {
    t?.onNestedDialogClose && s && t.onNestedDialogClose();
  }), [
    n,
    s,
    r,
    m,
    t
  ]), te(e, {
    activeTriggerProps: g.reference ?? N,
    inactiveTriggerProps: g.trigger ?? N,
    popupProps: g.floating ?? N,
    nestedOpenDialogCount: r,
    nestedOpenDrawerCount: m
  }), null;
}
var Me = {
  ...he,
  modal: P((e) => e.modal),
  nested: P((e) => e.nested),
  nestedOpenDialogCount: P((e) => e.nestedOpenDialogCount),
  nestedOpenDrawerCount: P((e) => e.nestedOpenDrawerCount),
  disablePointerDismissal: P((e) => e.disablePointerDismissal),
  openMethod: P((e) => e.openMethod),
  descriptionElementId: P((e) => e.descriptionElementId),
  titleElementId: P((e) => e.titleElementId),
  viewportElement: P((e) => e.viewportElement),
  role: P((e) => e.role)
}, Be = class $ extends q {
  constructor(t, n, s = !1) {
    const d = new se(), a = Ne(t);
    a.floatingRootContext = Re(d, n, s), super(a, {
      popupRef: /* @__PURE__ */ i.createRef(),
      backdropRef: /* @__PURE__ */ i.createRef(),
      internalBackdropRef: /* @__PURE__ */ i.createRef(),
      outsidePressEnabledRef: { current: !0 },
      triggerElements: d,
      onOpenChange: void 0,
      onOpenChangeComplete: void 0
    }, Me);
  }
  setOpen = (t, n) => {
    if (n.preventUnmountOnClose = () => {
      this.set("preventUnmountingOnClose", !0);
    }, !t && n.trigger == null && this.state.activeTriggerId != null && (n.trigger = this.state.activeTriggerElement ?? void 0), this.context.onOpenChange?.(t, n), n.isCanceled) return;
    this.state.floatingRootContext.dispatchOpenChange(t, n);
    const s = { open: t };
    X(s, t, n.trigger), this.update(s);
  };
  static useStore(t, n) {
    return z(t, (s, d) => new $(n, s, d), !0).store;
  }
};
function Ne(e = {}) {
  return {
    ...ve(),
    modal: !0,
    disablePointerDismissal: !1,
    popupElement: null,
    viewportElement: null,
    descriptionElementId: void 0,
    titleElementId: void 0,
    openMethod: null,
    nested: !1,
    nestedOpenDialogCount: 0,
    nestedOpenDrawerCount: 0,
    role: "dialog",
    ...e
  };
}
function Xe(e, t = "dialog") {
  const { children: n, open: s, defaultOpen: d = !1, onOpenChange: a, onOpenChangeComplete: l, disablePointerDismissal: p = !1, modal: r = !0, actionsRef: o, handle: m, triggerId: S, defaultTriggerId: C = null } = e, g = t === "drawer", u = t === "alert-dialog", f = u ? !0 : r, D = u || p, I = u ? "alertdialog" : "dialog", R = O(!0), h = {
    modal: f,
    disablePointerDismissal: D,
    nested: !!R,
    role: I
  }, c = Be.useStore(m?.store, {
    open: d,
    openProp: s,
    activeTriggerId: C,
    triggerIdProp: S,
    ...h
  });
  ae(() => {
    const v = s === void 0 && c.state.open === !1 && d === !0 ? {
      open: !0,
      activeTriggerId: C
    } : null;
    u ? c.update(v ? {
      ...h,
      ...v
    } : h) : v && c.update(v);
  }), c.useControlledProp("openProp", s), c.useControlledProp("triggerIdProp", S), c.useSyncedValues(h), c.useContextCallback("onOpenChange", a), c.useContextCallback("onOpenChangeComplete", l);
  const x = c.useState("open"), b = c.useState("mounted"), y = c.useState("payload");
  we({
    store: c,
    actionsRef: o
  });
  const T = x || b, w = i.useMemo(() => ({ store: c }), [c]);
  return /* @__PURE__ */ k(Ie.Provider, {
    value: !1,
    children: /* @__PURE__ */ Y(j.Provider, {
      value: w,
      children: [T && /* @__PURE__ */ k(ke, {
        store: c,
        parentContext: R?.store.context,
        isDrawer: g
      }), typeof n == "function" ? n({ payload: y }) : n]
    })
  });
}
var Ze = /* @__PURE__ */ i.forwardRef(function(t, n) {
  const { render: s, className: d, style: a, id: l, ...p } = t, { store: r } = O(), o = U(l);
  return r.useSyncedValueWithCleanup("titleElementId", o), E("h2", t, {
    ref: n,
    props: [{ id: o }, p]
  });
}), et = /* @__PURE__ */ i.forwardRef(function(t, n) {
  const { render: s, className: d, style: a, disabled: l = !1, nativeButton: p = !0, id: r, payload: o, handle: m, ...S } = t, C = O(!0), g = m?.store ?? C?.store;
  if (!g) throw new Error(F(79));
  const u = U(r), f = g.useState("floatingRootContext"), D = g.useState("isOpenedByTrigger", u), I = g.useState("triggerPopupId", u), R = i.useRef(null), { registerTrigger: h, isMountedByThisTrigger: c } = le(u, R, g, { payload: o }), { getButtonProps: x, buttonRef: b } = V({
    disabled: l,
    native: p
  }), y = ge(f, { enabled: f != null }), T = fe(() => g.select("open"), (B) => {
    g.set("openMethod", B);
  }), w = {
    disabled: l,
    open: D
  }, v = g.useState("triggerProps", c);
  return E("button", t, {
    state: w,
    ref: [
      b,
      n,
      h,
      R
    ],
    props: [
      y.reference,
      v,
      T,
      {
        [H]: "",
        id: u,
        "aria-haspopup": "dialog",
        "aria-expanded": D,
        "aria-controls": I
      },
      S,
      x
    ],
    stateAttributesMapping: Q
  });
});
export {
  ze as a,
  Je as c,
  O as d,
  Qe as i,
  He as l,
  Ze as n,
  ye as o,
  Xe as r,
  qe as s,
  et as t,
  Ie as u
};

//# sourceMappingURL=DialogTrigger.js.map