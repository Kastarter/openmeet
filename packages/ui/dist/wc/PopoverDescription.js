import { a as Z } from "./rolldown-runtime.js";
import { i as se, r as re, t as ae } from "./vendor/react.js";
import { f as ie } from "./floating-ui.utils.dom.js";
import { n as ce, t as ue } from "./useIsoLayoutEffect.js";
import { c as K, i as z, t as q, u as le } from "./useRenderElement.js";
import { t as pe } from "./useButton.js";
import { C as de, E as ge, F as fe, M as me, S as he, T as Pe, Y as ve, _ as Ce, a as Se, d as Te, et as P, f as xe, g as Ie, h as Re, i as ye, k as Ee, l as Oe, m as Me, o as Fe, p as be, q as Q, r as ke, s as $, u as we, v as je, w as _e } from "./popupStateMapping.js";
import { t as Ae } from "./useTimeout.js";
import { n as Be, r as He, t as Ne } from "./safePolygon.js";
import { l as Ve, t as Ge, w as Le } from "./createBaseUIEventDetails.js";
import { a as Ue, i as Ke, n as qe, o as De } from "./useScrollLock.js";
import { t as W } from "./useBaseUiId.js";
import { i as Ye, n as We, t as Je } from "./useOpenChangeComplete.js";
import { i as ze, n as Qe, r as Xe, t as Ze } from "./usePositioner.js";
import { n as $e, r as et, t as tt } from "./store.js";
import { t as ot } from "./inertValue.js";
import { t as nt } from "./useAnchoredPopupScrollLock.js";
import { t as st } from "./ToolbarRootContext.js";
import { o as rt } from "./composite2.js";
import { t as at } from "./useTriggerFocusGuards.js";
var s = /* @__PURE__ */ Z(se(), 1), ee = /* @__PURE__ */ s.createContext(void 0);
function b(e) {
  const o = s.useContext(ee);
  if (o === void 0 && !e) throw new Error(K(47));
  return o;
}
var it = /* @__PURE__ */ Z(re(), 1);
function ct() {
  return {
    ...tt(),
    disabled: !1,
    modal: !1,
    focusManagerModal: !1,
    instantType: void 0,
    openMethod: null,
    openChangeReason: null,
    titleElementId: void 0,
    descriptionElementId: void 0,
    stickIfOpen: !0,
    nested: !1,
    openOnHover: !1,
    closeDelay: 0,
    hasViewport: !1
  };
}
var ut = {
  ...et,
  disabled: P((e) => e.disabled),
  instantType: P((e) => e.instantType),
  openMethod: P((e) => e.openMethod),
  openChangeReason: P((e) => e.openChangeReason),
  modal: P((e) => e.modal),
  focusManagerModal: P((e) => e.focusManagerModal),
  stickIfOpen: P((e) => e.stickIfOpen),
  titleElementId: P((e) => e.titleElementId),
  descriptionElementId: P((e) => e.descriptionElementId),
  openOnHover: P((e) => e.openOnHover),
  closeDelay: P((e) => e.closeDelay),
  hasViewport: P((e) => e.hasViewport)
}, lt = class te extends ve {
  constructor(o, t, u = !1) {
    const l = {
      ...ct(),
      ...o
    }, g = new Fe();
    l.open && o?.mounted === void 0 && (l.mounted = !0), l.floatingRootContext = $e(g, t, u), super(l, {
      popupRef: /* @__PURE__ */ s.createRef(),
      backdropRef: /* @__PURE__ */ s.createRef(),
      internalBackdropRef: /* @__PURE__ */ s.createRef(),
      onOpenChange: void 0,
      onOpenChangeComplete: void 0,
      triggerFocusTargetRef: /* @__PURE__ */ s.createRef(),
      beforeContentFocusGuardRef: /* @__PURE__ */ s.createRef(),
      stickIfOpenTimeout: new Ae(),
      triggerElements: g
    }, ut);
  }
  setOpen = (o, t) => {
    const u = t.reason === Le, l = t.reason === "trigger-press" && t.event.detail === 0, g = !o && (t.reason === "escape-key" || t.reason == null), i = Oe(t), f = this.select("activeTriggerId");
    if (!o && t.reason === "close-press" && t.trigger == null && f != null && (t.trigger = this.context.triggerElements.getById(f) ?? this.select("activeTriggerElement") ?? void 0), this.context.onOpenChange?.(o, t), t.isCanceled) return;
    this.state.floatingRootContext.dispatchOpenChange(o, t);
    const p = () => {
      const n = {
        open: o,
        openChangeReason: t.reason
      };
      Te(n, o, t.trigger, i()), this.update(n);
    };
    u ? (this.set("stickIfOpen", !0), this.context.stickIfOpenTimeout.start(500, () => {
      this.set("stickIfOpen", !1);
    }), it.flushSync(p)) : p(), l || g ? this.set("instantType", l ? "click" : "dismiss") : t.reason === "focus-out" ? this.set("instantType", "focus") : this.set("instantType", void 0);
  };
  static useStore(o, t) {
    const { store: u, internalStore: l } = Ce(o, (g, i) => new te(t, g, i));
    return s.useEffect(() => l?.disposeEffect(), [l]), u;
  }
  disposeEffect = () => this.context.stickIfOpenTimeout.disposeEffect();
}, d = ae();
function X({ props: e }) {
  const { children: o, open: t, defaultOpen: u = !1, onOpenChange: l, onOpenChangeComplete: g, modal: i = !1, handle: f, triggerId: p, defaultTriggerId: n = null } = e, r = lt.useStore(f?.store, {
    modal: i,
    open: u,
    openProp: t,
    activeTriggerId: n,
    triggerIdProp: p
  });
  be(r, t, u, n), r.useControlledProp("openProp", t), r.useControlledProp("triggerIdProp", p);
  const v = r.useState("open"), R = r.useState("mounted"), O = r.useState("payload"), S = ge() != null;
  r.useContextCallback("onOpenChange", l), r.useContextCallback("onOpenChangeComplete", g), Ie(r, v), xe(r);
  const { forceUnmount: y } = Me(v, r, () => {
    r.update({
      stickIfOpen: !0,
      openChangeReason: null
    });
  });
  r.useSyncedValues({
    modal: i,
    nested: S
  }), s.useEffect(() => {
    v || r.context.stickIfOpenTimeout.clear();
  }, [r, v]);
  const c = s.useCallback(() => {
    r.setOpen(!1, Ge(Ve));
  }, [r]);
  s.useImperativeHandle(e.actionsRef, () => ({
    unmount: y,
    close: c
  }), [y, c]);
  const m = v || R, M = s.useMemo(() => ({ store: r }), [r]);
  return /* @__PURE__ */ (0, d.jsxs)(ee.Provider, {
    value: M,
    children: [m && /* @__PURE__ */ (0, d.jsx)(pt, {
      store: r,
      modal: i
    }), typeof o == "function" ? o({ payload: O }) : o]
  });
}
function Ut(e) {
  return b(!0) ? /* @__PURE__ */ (0, d.jsx)(X, { props: e }) : /* @__PURE__ */ (0, d.jsx)(_e, { children: /* @__PURE__ */ (0, d.jsx)(X, { props: e }) });
}
function pt({ store: e, modal: o }) {
  const t = he(e.useState("floatingRootContext"), { outsidePressEvent: {
    mouse: o === "trap-focus" ? "sloppy" : "intentional",
    touch: "sloppy"
  } });
  return Re(e, {
    activeTriggerProps: t.reference ?? z,
    inactiveTriggerProps: t.trigger ?? z,
    popupProps: s.useMemo(() => le($, t.floating), [t.floating])
  }), null;
}
var Kt = /* @__PURE__ */ s.forwardRef(function(o, t) {
  const { render: u, className: l, style: g, disabled: i = !1, nativeButton: f = !0, handle: p, payload: n, openOnHover: r = !1, delay: v = 300, closeDelay: R = 0, id: O, ...S } = o, y = b(!0), c = p?.store ?? y?.store;
  if (!c) throw new Error(K(74));
  const m = W(O), M = c.useState("isTriggerActive", m), a = c.useState("floatingRootContext"), k = c.useState("isOpenedByTrigger", m), w = c.useState("triggerPopupId", m), T = s.useRef(null), { registerTrigger: F, isMountedByThisTrigger: C } = je(m, T, c, {
    payload: n,
    disabled: i,
    openOnHover: r,
    closeDelay: R
  }), x = c.useState("openChangeReason"), j = c.useState("stickIfOpen"), _ = c.useState("openMethod"), V = c.useState("focusManagerModal"), A = Be(a, {
    enabled: !i && a != null && r && (_ !== "touch" || x !== "trigger-press"),
    mouseOnly: !0,
    move: !1,
    handleClose: Ne(),
    restMs: v,
    delay: { close: R },
    triggerElementRef: T,
    isActiveTrigger: M,
    isClosing: () => c.select("transitionStatus") === "ending"
  }), G = Ue(a, {
    enabled: a != null,
    stickIfOpen: j
  }), L = Ke(() => c.select("open"), (E) => {
    c.set("openMethod", E);
  }), B = c.useState("triggerProps", C), { getButtonProps: H, buttonRef: N } = pe({
    disabled: i,
    native: f
  }), h = { open(E) {
    return E && x === "trigger-press" ? ye.open(E) : Se.open(E);
  } }, { preFocusGuardRef: U, handlePreFocusGuardFocus: D, handleFocusTargetFocus: Y } = at(c, T), I = q("button", o, {
    state: {
      disabled: i,
      open: k
    },
    ref: [
      N,
      t,
      F,
      T
    ],
    props: [
      G.reference,
      A,
      B,
      L,
      {
        [me]: "",
        id: m,
        "aria-haspopup": "dialog",
        "aria-expanded": k,
        "aria-controls": w
      },
      S,
      H
    ],
    stateAttributesMapping: h
  });
  return C && !V ? /* @__PURE__ */ (0, d.jsxs)(s.Fragment, { children: [
    /* @__PURE__ */ (0, d.jsx)(Q, {
      ref: U,
      onFocus: D
    }),
    /* @__PURE__ */ (0, d.jsx)(s.Fragment, { children: I }, m),
    /* @__PURE__ */ (0, d.jsx)(Q, {
      ref: c.context.triggerFocusTargetRef,
      onFocus: Y
    })
  ] }) : /* @__PURE__ */ (0, d.jsx)(s.Fragment, { children: I }, m);
}), oe = /* @__PURE__ */ s.createContext(void 0);
function dt() {
  const e = s.useContext(oe);
  if (e === void 0) throw new Error(K(45));
  return e;
}
var qt = /* @__PURE__ */ s.forwardRef(function(o, t) {
  const { keepMounted: u = !1, ...l } = o, { store: g } = b();
  return g.useState("mounted") || u ? /* @__PURE__ */ (0, d.jsx)(oe.Provider, {
    value: u,
    children: /* @__PURE__ */ (0, d.jsx)(Ee, {
      ref: t,
      ...l
    })
  }) : null;
}), ne = /* @__PURE__ */ s.createContext(void 0);
function gt() {
  const e = s.useContext(ne);
  if (!e) throw new Error(K(46));
  return e;
}
var Dt = /* @__PURE__ */ s.forwardRef(function(o, t) {
  const { render: u, className: l, style: g, anchor: i, positionMethod: f = "absolute", side: p = "bottom", align: n = "center", sideOffset: r = 0, alignOffset: v = 0, collisionBoundary: R = "clipping-ancestors", collisionPadding: O = 5, arrowPadding: S = 5, sticky: y = !1, disableAnchorTracking: c = !1, collisionAvoidance: m = fe, ...M } = o, { store: a } = b(), k = dt(), w = Pe(), T = a.useState("floatingRootContext"), F = a.useState("mounted"), C = a.useState("open"), x = a.useState("openChangeReason"), j = a.useState("activeTriggerElement"), _ = a.useState("modal"), V = a.useState("openMethod"), A = a.useState("positionerElement"), G = a.useState("instantType"), L = a.useState("transitionStatus"), B = a.useState("hasViewport"), H = s.useRef(null), N = We(A, !1, !1), h = Xe({
    anchor: i,
    floatingRootContext: T,
    positionMethod: f,
    mounted: F,
    side: p,
    sideOffset: r,
    align: n,
    alignOffset: v,
    arrowPadding: S,
    collisionBoundary: R,
    collisionPadding: O,
    sticky: y,
    disableAnchorTracking: c,
    keepMounted: k,
    nodeId: w,
    collisionAvoidance: m,
    adaptiveOrigin: B ? ze : void 0
  }), U = T.useState("domReferenceElement");
  ue(() => {
    const I = U, E = H.current;
    if (I && (H.current = I), E && I && I !== E) {
      a.set("instantType", void 0);
      const J = new AbortController();
      return N(() => {
        a.set("instantType", "trigger-change");
      }, J.signal), () => {
        J.abort();
      };
    }
  }, [
    U,
    N,
    a
  ]), nt(C && _ === !0 && x !== "trigger-hover", V === "touch", A, j);
  const D = s.useCallback((I) => {
    a.set("positionerElement", I);
  }, [a]), Y = Ze(o, {
    open: C,
    side: h.side,
    align: h.align,
    anchorHidden: h.anchorHidden,
    instant: G
  }, {
    styles: h.positionerStyles,
    transitionStatus: L,
    props: M,
    refs: [t, D],
    hidden: !F,
    inert: !C
  });
  return /* @__PURE__ */ (0, d.jsxs)(ne.Provider, {
    value: h,
    children: [F && _ === !0 && x !== "trigger-hover" && /* @__PURE__ */ (0, d.jsx)(qe, {
      ref: a.context.internalBackdropRef,
      inert: ot(!C),
      cutout: j
    }), /* @__PURE__ */ (0, d.jsx)(de, {
      id: w,
      children: Y
    })]
  });
}), ft = /* @__PURE__ */ s.createContext(void 0);
function mt() {
  const [e, o] = s.useState(0), t = ce(() => (o((u) => u + 1), () => {
    o((u) => Math.max(0, u - 1));
  }));
  return {
    context: s.useMemo(() => ({ register: t }), [t]),
    hasClosePart: e > 0
  };
}
function ht(e) {
  const { value: o, children: t } = e;
  return /* @__PURE__ */ (0, d.jsx)(ft.Provider, {
    value: o,
    children: t
  });
}
var Pt = {
  ...ke,
  ...Ye
}, Yt = /* @__PURE__ */ s.forwardRef(function(o, t) {
  const { render: u, className: l, style: g, initialFocus: i, finalFocus: f, ...p } = o, { store: n } = b(), r = gt(), v = st(!0) != null, { context: R, hasClosePart: O } = mt(), S = n.useState("open"), y = n.useState("openMethod"), c = n.useState("instantType"), m = n.useState("transitionStatus"), M = n.useState("popupProps"), a = n.useState("titleElementId"), k = n.useState("descriptionElementId"), w = n.useState("modal"), T = n.useState("mounted"), F = n.useState("openChangeReason"), C = n.useState("activeTriggerElement"), x = n.useState("floatingRootContext"), j = x.useState("floatingId"), _ = n.useState("disabled"), V = n.useState("openOnHover"), A = n.useState("closeDelay"), G = p.id ?? j;
  Je({
    open: S,
    ref: n.context.popupRef,
    onComplete() {
      S && n.context.onOpenChangeComplete?.(!0);
    }
  }), He(x, {
    enabled: V && !_,
    closeDelay: A
  });
  const L = i === void 0 ? we(n.context.popupRef) : i, B = w !== !1 && O;
  n.useSyncedValue("focusManagerModal", B);
  const H = s.useCallback((h) => {
    n.set("popupElement", h);
  }, [n]), N = q("div", o, {
    state: {
      open: S,
      side: r.side,
      align: r.align,
      instant: c,
      transitionStatus: m
    },
    ref: [
      t,
      n.context.popupRef,
      H
    ],
    props: [
      M,
      {
        id: G,
        role: "dialog",
        ...$,
        "aria-labelledby": a,
        "aria-describedby": k,
        onKeyDown(h) {
          v && rt.has(h.key) && h.stopPropagation();
        }
      },
      Qe(m),
      p
    ],
    stateAttributesMapping: Pt
  });
  return /* @__PURE__ */ (0, d.jsx)(De, {
    context: x,
    openInteractionType: y,
    modal: B,
    disabled: !T || F === "trigger-hover",
    initialFocus: L,
    returnFocus: f,
    restoreFocus: "popup",
    previousFocusableElement: ie(C) ? C : void 0,
    nextFocusableElement: n.context.triggerFocusTargetRef,
    beforeContentFocusGuardRef: n.context.beforeContentFocusGuardRef,
    children: /* @__PURE__ */ (0, d.jsx)(ht, {
      value: R,
      children: N
    })
  });
}), Wt = /* @__PURE__ */ s.forwardRef(function(o, t) {
  const { render: u, className: l, style: g, ...i } = o, { store: f } = b(), p = W(i.id);
  return f.useSyncedValueWithCleanup("titleElementId", p), q("h2", o, {
    ref: t,
    props: [{ id: p }, i]
  });
}), Jt = /* @__PURE__ */ s.forwardRef(function(o, t) {
  const { render: u, className: l, style: g, ...i } = o, { store: f } = b(), p = W(i.id);
  return f.useSyncedValueWithCleanup("descriptionElementId", p), q("p", o, {
    ref: t,
    props: [{ id: p }, i]
  });
});
export {
  qt as a,
  Dt as i,
  Wt as n,
  Kt as o,
  Yt as r,
  Ut as s,
  Jt as t
};

//# sourceMappingURL=PopoverDescription.js.map