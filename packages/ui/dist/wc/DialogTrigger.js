import { a as A } from "./rolldown-runtime.js";
import { i as H, t as J } from "./vendor/react.js";
import { c as F, i as N, t as E } from "./useRenderElement.js";
import { t as U } from "./useButton.js";
import { M as $, S as z, Y as Q, _ as X, a as Z, d as ee, et as P, f as te, g as oe, h as ne, k as se, m as re, o as ae, r as V, s as ie, t as M, tt as le, u as ue, v as de } from "./popupStateMapping.js";
import { n as ce, r as pe } from "./shadowDom.js";
import { i as ge, l as fe, t as K } from "./createBaseUIEventDetails.js";
import { a as me, i as Se, n as Ce, o as Pe, t as Re } from "./useScrollLock.js";
import { t as _ } from "./useBaseUiId.js";
import { i as L, t as he } from "./useOpenChangeComplete.js";
import { n as ve, r as Oe, t as De } from "./store.js";
import { t as xe } from "./inertValue.js";
import { o as Ie } from "./composite2.js";
var i = /* @__PURE__ */ A(H(), 1), Ee = /* @__PURE__ */ i.createContext(!1), W = /* @__PURE__ */ i.createContext(void 0);
function O(e) {
  const t = i.useContext(W);
  if (e === !1 && t === void 0) throw new Error(F(27));
  return t;
}
var be = {
  ...V,
  ...L
}, ze = /* @__PURE__ */ i.forwardRef(function(t, n) {
  const { render: s, className: d, style: a, forceRender: l = !1, ...p } = t, { store: r } = O(), o = r.useState("open"), m = r.useState("nested"), S = r.useState("mounted");
  return E("div", t, {
    state: {
      open: o,
      transitionStatus: r.useState("transitionStatus")
    },
    ref: [r.context.backdropRef, n],
    stateAttributesMapping: be,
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
}), Qe = /* @__PURE__ */ i.forwardRef(function(t, n) {
  const { render: s, className: d, style: a, disabled: l = !1, nativeButton: p = !0, ...r } = t, { store: o } = O(), m = o.useState("open"), { getButtonProps: S, buttonRef: C } = U({
    disabled: l,
    native: p
  }), g = { disabled: l };
  function u(f) {
    m && o.setOpen(!1, K(ge, f.nativeEvent));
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
}), Xe = /* @__PURE__ */ i.forwardRef(function(t, n) {
  const { render: s, className: d, style: a, id: l, ...p } = t, { store: r } = O(), o = _(l);
  return r.useSyncedValueWithCleanup("descriptionElementId", o), E("p", t, {
    ref: n,
    props: [{ id: o }, p]
  });
}), ye = /* @__PURE__ */ (function(e) {
  return e.nestedDialogs = "--nested-dialogs", e;
})({}), Te = (function(e) {
  return e[e.open = M.open] = "open", e[e.closed = M.closed] = "closed", e[e.startingStyle = M.startingStyle] = "startingStyle", e[e.endingStyle = M.endingStyle] = "endingStyle", e.nested = "data-nested", e.nestedDialogOpen = "data-nested-dialog-open", e;
})({}), Y = /* @__PURE__ */ i.createContext(void 0);
function we() {
  const e = i.useContext(Y);
  if (e === void 0) throw new Error(F(26));
  return e;
}
var D = J(), ke = {
  ...V,
  ...L,
  nestedDialogOpen(e) {
    return e ? { [Te.nestedDialogOpen]: "" } : null;
  }
}, Ze = /* @__PURE__ */ i.forwardRef(function(t, n) {
  const { render: s, className: d, style: a, finalFocus: l, initialFocus: p, ...r } = t, { store: o } = O(), m = o.useState("descriptionElementId"), S = o.useState("disablePointerDismissal"), C = o.useState("floatingRootContext"), g = o.useState("popupProps"), u = o.useState("modal"), f = o.useState("mounted"), x = o.useState("nested"), I = o.useState("nestedOpenDialogCount"), R = o.useState("open"), h = o.useState("openMethod"), c = o.useState("titleElementId"), b = o.useState("transitionStatus"), y = o.useState("role"), T = C.useState("floatingId"), w = r.id ?? T;
  we(), he({
    open: R,
    ref: o.context.popupRef,
    onComplete() {
      R && o.context.onOpenChangeComplete?.(!0);
    }
  });
  const k = p === void 0 ? ue(o.context.popupRef) : p, v = I > 0, B = o.useStateSetter("popupElement"), G = E("div", t, {
    state: {
      open: R,
      nested: x,
      transitionStatus: b,
      nestedDialogOpen: v
    },
    props: [
      g,
      {
        id: w,
        "aria-labelledby": c ?? void 0,
        "aria-describedby": m ?? void 0,
        role: y,
        ...ie,
        hidden: !f,
        onKeyDown(j) {
          Ie.has(j.key) && j.stopPropagation();
        },
        style: { [ye.nestedDialogs]: I }
      },
      r
    ],
    ref: [
      n,
      o.context.popupRef,
      B
    ],
    stateAttributesMapping: ke
  });
  return /* @__PURE__ */ (0, D.jsx)(Pe, {
    context: C,
    openInteractionType: h,
    disabled: !f,
    closeOnFocusOut: !S,
    initialFocus: k,
    returnFocus: l,
    modal: u !== !1,
    restoreFocus: "popup",
    children: G
  });
}), et = /* @__PURE__ */ i.forwardRef(function(t, n) {
  const { keepMounted: s = !1, ...d } = t, { store: a } = O(), l = a.useState("mounted"), p = a.useState("modal"), r = a.useState("open");
  return l || s ? /* @__PURE__ */ (0, D.jsx)(Y.Provider, {
    value: s,
    children: /* @__PURE__ */ (0, D.jsxs)(se, {
      ref: n,
      ...d,
      children: [l && p === !0 && /* @__PURE__ */ (0, D.jsx)(Ce, {
        ref: a.context.internalBackdropRef,
        inert: xe(!r)
      }), t.children]
    })
  }) : null;
});
function Me(e) {
  const { store: t, actionsRef: n } = e, s = t.useState("open");
  oe(t, s), te(t);
  const { forceUnmount: d } = re(s, t), a = i.useCallback(() => {
    t.setOpen(!1, K(fe));
  }, [t]);
  i.useImperativeHandle(n, () => ({
    unmount: d,
    close: a
  }), [d, a]);
}
function Be({ store: e, parentContext: t, isDrawer: n }) {
  const s = e.useState("open"), d = e.useState("disablePointerDismissal"), a = e.useState("modal"), l = e.useState("popupElement"), p = e.useState("floatingRootContext"), [r, o] = i.useState(0), [m, S] = i.useState(0), C = r === 0, g = z(p, {
    outsidePressEvent() {
      return e.context.internalBackdropRef.current || e.context.backdropRef.current ? "intentional" : {
        mouse: a === "trap-focus" ? "sloppy" : "intentional",
        touch: "sloppy"
      };
    },
    outsidePress(u) {
      if (!e.context.outsidePressEnabledRef.current || "button" in u && u.button !== 0 || "touches" in u && u.touches.length !== 1) return !1;
      const f = pe(u);
      return C && !d ? a && (e.context.internalBackdropRef.current || e.context.backdropRef.current) ? e.context.internalBackdropRef.current === f || e.context.backdropRef.current === f || ce(f, l) && !f?.hasAttribute("data-base-ui-portal") : !0 : !1;
    },
    escapeKey: C
  });
  return Re(s && a === !0, l), e.useContextCallback("onNestedDialogOpen", (u, f) => {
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
  ]), ne(e, {
    activeTriggerProps: g.reference ?? N,
    inactiveTriggerProps: g.trigger ?? N,
    popupProps: g.floating ?? N,
    nestedOpenDialogCount: r,
    nestedOpenDrawerCount: m
  }), null;
}
var Ne = {
  ...Oe,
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
}, Fe = class q extends Q {
  constructor(t, n, s = !1) {
    const d = new ae(), a = _e(t);
    a.floatingRootContext = ve(d, n, s), super(a, {
      popupRef: /* @__PURE__ */ i.createRef(),
      backdropRef: /* @__PURE__ */ i.createRef(),
      internalBackdropRef: /* @__PURE__ */ i.createRef(),
      outsidePressEnabledRef: { current: !0 },
      triggerElements: d,
      onOpenChange: void 0,
      onOpenChangeComplete: void 0
    }, Ne);
  }
  setOpen = (t, n) => {
    if (n.preventUnmountOnClose = () => {
      this.set("preventUnmountingOnClose", !0);
    }, !t && n.trigger == null && this.state.activeTriggerId != null && (n.trigger = this.state.activeTriggerElement ?? void 0), this.context.onOpenChange?.(t, n), n.isCanceled) return;
    this.state.floatingRootContext.dispatchOpenChange(t, n);
    const s = { open: t };
    ee(s, t, n.trigger), this.update(s);
  };
  static useStore(t, n) {
    return X(t, (s, d) => new q(n, s, d), !0).store;
  }
};
function _e(e = {}) {
  return {
    ...De(),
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
function tt(e, t = "dialog") {
  const { children: n, open: s, defaultOpen: d = !1, onOpenChange: a, onOpenChangeComplete: l, disablePointerDismissal: p = !1, modal: r = !0, actionsRef: o, handle: m, triggerId: S, defaultTriggerId: C = null } = e, g = t === "drawer", u = t === "alert-dialog", f = u ? !0 : r, x = u || p, I = u ? "alertdialog" : "dialog", R = O(!0), h = {
    modal: f,
    disablePointerDismissal: x,
    nested: !!R,
    role: I
  }, c = Fe.useStore(m?.store, {
    open: d,
    openProp: s,
    activeTriggerId: C,
    triggerIdProp: S,
    ...h
  });
  le(() => {
    const v = s === void 0 && c.state.open === !1 && d === !0 ? {
      open: !0,
      activeTriggerId: C
    } : null;
    u ? c.update(v ? {
      ...h,
      ...v
    } : h) : v && c.update(v);
  }), c.useControlledProp("openProp", s), c.useControlledProp("triggerIdProp", S), c.useSyncedValues(h), c.useContextCallback("onOpenChange", a), c.useContextCallback("onOpenChangeComplete", l);
  const b = c.useState("open"), y = c.useState("mounted"), T = c.useState("payload");
  Me({
    store: c,
    actionsRef: o
  });
  const w = b || y, k = i.useMemo(() => ({ store: c }), [c]);
  return /* @__PURE__ */ (0, D.jsx)(Ee.Provider, {
    value: !1,
    children: /* @__PURE__ */ (0, D.jsxs)(W.Provider, {
      value: k,
      children: [w && /* @__PURE__ */ (0, D.jsx)(Be, {
        store: c,
        parentContext: R?.store.context,
        isDrawer: g
      }), typeof n == "function" ? n({ payload: T }) : n]
    })
  });
}
var ot = /* @__PURE__ */ i.forwardRef(function(t, n) {
  const { render: s, className: d, style: a, id: l, ...p } = t, { store: r } = O(), o = _(l);
  return r.useSyncedValueWithCleanup("titleElementId", o), E("h2", t, {
    ref: n,
    props: [{ id: o }, p]
  });
}), nt = /* @__PURE__ */ i.forwardRef(function(t, n) {
  const { render: s, className: d, style: a, disabled: l = !1, nativeButton: p = !0, id: r, payload: o, handle: m, ...S } = t, C = O(!0), g = m?.store ?? C?.store;
  if (!g) throw new Error(F(79));
  const u = _(r), f = g.useState("floatingRootContext"), x = g.useState("isOpenedByTrigger", u), I = g.useState("triggerPopupId", u), R = i.useRef(null), { registerTrigger: h, isMountedByThisTrigger: c } = de(u, R, g, { payload: o }), { getButtonProps: b, buttonRef: y } = U({
    disabled: l,
    native: p
  }), T = me(f, { enabled: f != null }), w = Se(() => g.select("open"), (B) => {
    g.set("openMethod", B);
  }), k = {
    disabled: l,
    open: x
  }, v = g.useState("triggerProps", c);
  return E("button", t, {
    state: k,
    ref: [
      y,
      n,
      h,
      R
    ],
    props: [
      T.reference,
      v,
      w,
      {
        [$]: "",
        id: u,
        "aria-haspopup": "dialog",
        "aria-expanded": x,
        "aria-controls": I
      },
      S,
      b
    ],
    stateAttributesMapping: Z
  });
});
export {
  Ze as a,
  Qe as c,
  O as d,
  et as i,
  ze as l,
  ot as n,
  we as o,
  tt as r,
  Xe as s,
  nt as t,
  Ee as u
};

//# sourceMappingURL=DialogTrigger.js.map