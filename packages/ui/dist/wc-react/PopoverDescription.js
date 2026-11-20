import { f as se } from "./floating-ui.utils.dom.js";
import { n as re, t as ae } from "./useIsoLayoutEffect.js";
import { c as D, i as z, t as Y, u as ie } from "./useRenderElement.js";
import { t as ce } from "./useButton.js";
import { C as le, E as ue, F as pe, M as de, S as ge, T as fe, Y as me, _ as he, a as Pe, d as ve, et as P, f as Ce, g as Se, h as Te, i as Ie, k as Re, l as ye, m as Ee, o as Oe, p as xe, q as Q, r as Me, s as Z, u as Fe, v as be, w as ke } from "./popupStateMapping.js";
import { t as we } from "./useTimeout.js";
import { n as Ae, r as Be, t as He } from "./safePolygon.js";
import { l as Ne, t as Ve, w as Ge } from "./createBaseUIEventDetails.js";
import { a as _e, i as Le, n as Ue, o as Ke } from "./useScrollLock.js";
import { t as q } from "./useBaseUiId.js";
import { i as De, n as Ye, t as je } from "./useOpenChangeComplete.js";
import { i as We, n as qe, r as Je, t as $e } from "./usePositioner.js";
import { n as ze, r as Qe, t as Xe } from "./store.js";
import { t as Ze } from "./inertValue.js";
import { t as et } from "./useAnchoredPopupScrollLock.js";
import { t as tt } from "./ToolbarRootContext.js";
import { o as ot } from "./composite2.js";
import { t as nt } from "./useTriggerFocusGuards.js";
import * as s from "react";
import { jsx as g, jsxs as J } from "react/jsx-runtime";
import * as st from "react-dom";
var ee = /* @__PURE__ */ s.createContext(void 0);
function b(e) {
  const o = s.useContext(ee);
  if (o === void 0 && !e) throw new Error(D(47));
  return o;
}
function rt() {
  return {
    ...Xe(),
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
var at = {
  ...Qe,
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
}, it = class te extends me {
  constructor(o, t, l = !1) {
    const u = {
      ...rt(),
      ...o
    }, d = new Oe();
    u.open && o?.mounted === void 0 && (u.mounted = !0), u.floatingRootContext = ze(d, t, l), super(u, {
      popupRef: /* @__PURE__ */ s.createRef(),
      backdropRef: /* @__PURE__ */ s.createRef(),
      internalBackdropRef: /* @__PURE__ */ s.createRef(),
      onOpenChange: void 0,
      onOpenChangeComplete: void 0,
      triggerFocusTargetRef: /* @__PURE__ */ s.createRef(),
      beforeContentFocusGuardRef: /* @__PURE__ */ s.createRef(),
      stickIfOpenTimeout: new we(),
      triggerElements: d
    }, at);
  }
  setOpen = (o, t) => {
    const l = t.reason === Ge, u = t.reason === "trigger-press" && t.event.detail === 0, d = !o && (t.reason === "escape-key" || t.reason == null), i = ye(t), f = this.select("activeTriggerId");
    if (!o && t.reason === "close-press" && t.trigger == null && f != null && (t.trigger = this.context.triggerElements.getById(f) ?? this.select("activeTriggerElement") ?? void 0), this.context.onOpenChange?.(o, t), t.isCanceled) return;
    this.state.floatingRootContext.dispatchOpenChange(o, t);
    const p = () => {
      const n = {
        open: o,
        openChangeReason: t.reason
      };
      ve(n, o, t.trigger, i()), this.update(n);
    };
    l ? (this.set("stickIfOpen", !0), this.context.stickIfOpenTimeout.start(500, () => {
      this.set("stickIfOpen", !1);
    }), st.flushSync(p)) : p(), u || d ? this.set("instantType", u ? "click" : "dismiss") : t.reason === "focus-out" ? this.set("instantType", "focus") : this.set("instantType", void 0);
  };
  static useStore(o, t) {
    const { store: l, internalStore: u } = he(o, (d, i) => new te(t, d, i));
    return s.useEffect(() => u?.disposeEffect(), [u]), l;
  }
  disposeEffect = () => this.context.stickIfOpenTimeout.disposeEffect();
};
function X({ props: e }) {
  const { children: o, open: t, defaultOpen: l = !1, onOpenChange: u, onOpenChangeComplete: d, modal: i = !1, handle: f, triggerId: p, defaultTriggerId: n = null } = e, r = it.useStore(f?.store, {
    modal: i,
    open: l,
    openProp: t,
    activeTriggerId: n,
    triggerIdProp: p
  });
  xe(r, t, l, n), r.useControlledProp("openProp", t), r.useControlledProp("triggerIdProp", p);
  const v = r.useState("open"), y = r.useState("mounted"), x = r.useState("payload"), S = ue() != null;
  r.useContextCallback("onOpenChange", u), r.useContextCallback("onOpenChangeComplete", d), Se(r, v), Ce(r);
  const { forceUnmount: E } = Ee(v, r, () => {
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
    r.setOpen(!1, Ve(Ne));
  }, [r]);
  s.useImperativeHandle(e.actionsRef, () => ({
    unmount: E,
    close: c
  }), [E, c]);
  const m = v || y, M = s.useMemo(() => ({ store: r }), [r]);
  return /* @__PURE__ */ J(ee.Provider, {
    value: M,
    children: [m && /* @__PURE__ */ g(ct, {
      store: r,
      modal: i
    }), typeof o == "function" ? o({ payload: x }) : o]
  });
}
function Gt(e) {
  return b(!0) ? /* @__PURE__ */ g(X, { props: e }) : /* @__PURE__ */ g(ke, { children: /* @__PURE__ */ g(X, { props: e }) });
}
function ct({ store: e, modal: o }) {
  const t = ge(e.useState("floatingRootContext"), { outsidePressEvent: {
    mouse: o === "trap-focus" ? "sloppy" : "intentional",
    touch: "sloppy"
  } });
  return Te(e, {
    activeTriggerProps: t.reference ?? z,
    inactiveTriggerProps: t.trigger ?? z,
    popupProps: s.useMemo(() => ie(Z, t.floating), [t.floating])
  }), null;
}
var _t = /* @__PURE__ */ s.forwardRef(function(o, t) {
  const { render: l, className: u, style: d, disabled: i = !1, nativeButton: f = !0, handle: p, payload: n, openOnHover: r = !1, delay: v = 300, closeDelay: y = 0, id: x, ...S } = o, E = b(!0), c = p?.store ?? E?.store;
  if (!c) throw new Error(D(74));
  const m = q(x), M = c.useState("isTriggerActive", m), a = c.useState("floatingRootContext"), k = c.useState("isOpenedByTrigger", m), w = c.useState("triggerPopupId", m), T = s.useRef(null), { registerTrigger: F, isMountedByThisTrigger: C } = be(m, T, c, {
    payload: n,
    disabled: i,
    openOnHover: r,
    closeDelay: y
  }), I = c.useState("openChangeReason"), A = c.useState("stickIfOpen"), B = c.useState("openMethod"), _ = c.useState("focusManagerModal"), H = Ae(a, {
    enabled: !i && a != null && r && (B !== "touch" || I !== "trigger-press"),
    mouseOnly: !0,
    move: !1,
    handleClose: He(),
    restMs: v,
    delay: { close: y },
    triggerElementRef: T,
    isActiveTrigger: M,
    isClosing: () => c.select("transitionStatus") === "ending"
  }), L = _e(a, {
    enabled: a != null,
    stickIfOpen: A
  }), U = Le(() => c.select("open"), (O) => {
    c.set("openMethod", O);
  }), N = c.useState("triggerProps", C), { getButtonProps: V, buttonRef: G } = ce({
    disabled: i,
    native: f
  }), h = { open(O) {
    return O && I === "trigger-press" ? Ie.open(O) : Pe.open(O);
  } }, { preFocusGuardRef: K, handlePreFocusGuardFocus: j, handleFocusTargetFocus: W } = nt(c, T), R = Y("button", o, {
    state: {
      disabled: i,
      open: k
    },
    ref: [
      G,
      t,
      F,
      T
    ],
    props: [
      L.reference,
      H,
      N,
      U,
      {
        [de]: "",
        id: m,
        "aria-haspopup": "dialog",
        "aria-expanded": k,
        "aria-controls": w
      },
      S,
      V
    ],
    stateAttributesMapping: h
  });
  return C && !_ ? /* @__PURE__ */ J(s.Fragment, { children: [
    /* @__PURE__ */ g(Q, {
      ref: K,
      onFocus: j
    }),
    /* @__PURE__ */ g(s.Fragment, { children: R }, m),
    /* @__PURE__ */ g(Q, {
      ref: c.context.triggerFocusTargetRef,
      onFocus: W
    })
  ] }) : /* @__PURE__ */ g(s.Fragment, { children: R }, m);
}), oe = /* @__PURE__ */ s.createContext(void 0);
function lt() {
  const e = s.useContext(oe);
  if (e === void 0) throw new Error(D(45));
  return e;
}
var Lt = /* @__PURE__ */ s.forwardRef(function(o, t) {
  const { keepMounted: l = !1, ...u } = o, { store: d } = b();
  return d.useState("mounted") || l ? /* @__PURE__ */ g(oe.Provider, {
    value: l,
    children: /* @__PURE__ */ g(Re, {
      ref: t,
      ...u
    })
  }) : null;
}), ne = /* @__PURE__ */ s.createContext(void 0);
function ut() {
  const e = s.useContext(ne);
  if (!e) throw new Error(D(46));
  return e;
}
var Ut = /* @__PURE__ */ s.forwardRef(function(o, t) {
  const { render: l, className: u, style: d, anchor: i, positionMethod: f = "absolute", side: p = "bottom", align: n = "center", sideOffset: r = 0, alignOffset: v = 0, collisionBoundary: y = "clipping-ancestors", collisionPadding: x = 5, arrowPadding: S = 5, sticky: E = !1, disableAnchorTracking: c = !1, collisionAvoidance: m = pe, ...M } = o, { store: a } = b(), k = lt(), w = fe(), T = a.useState("floatingRootContext"), F = a.useState("mounted"), C = a.useState("open"), I = a.useState("openChangeReason"), A = a.useState("activeTriggerElement"), B = a.useState("modal"), _ = a.useState("openMethod"), H = a.useState("positionerElement"), L = a.useState("instantType"), U = a.useState("transitionStatus"), N = a.useState("hasViewport"), V = s.useRef(null), G = Ye(H, !1, !1), h = Je({
    anchor: i,
    floatingRootContext: T,
    positionMethod: f,
    mounted: F,
    side: p,
    sideOffset: r,
    align: n,
    alignOffset: v,
    arrowPadding: S,
    collisionBoundary: y,
    collisionPadding: x,
    sticky: E,
    disableAnchorTracking: c,
    keepMounted: k,
    nodeId: w,
    collisionAvoidance: m,
    adaptiveOrigin: N ? We : void 0
  }), K = T.useState("domReferenceElement");
  ae(() => {
    const R = K, O = V.current;
    if (R && (V.current = R), O && R && R !== O) {
      a.set("instantType", void 0);
      const $ = new AbortController();
      return G(() => {
        a.set("instantType", "trigger-change");
      }, $.signal), () => {
        $.abort();
      };
    }
  }, [
    K,
    G,
    a
  ]), et(C && B === !0 && I !== "trigger-hover", _ === "touch", H, A);
  const j = s.useCallback((R) => {
    a.set("positionerElement", R);
  }, [a]), W = $e(o, {
    open: C,
    side: h.side,
    align: h.align,
    anchorHidden: h.anchorHidden,
    instant: L
  }, {
    styles: h.positionerStyles,
    transitionStatus: U,
    props: M,
    refs: [t, j],
    hidden: !F,
    inert: !C
  });
  return /* @__PURE__ */ J(ne.Provider, {
    value: h,
    children: [F && B === !0 && I !== "trigger-hover" && /* @__PURE__ */ g(Ue, {
      ref: a.context.internalBackdropRef,
      inert: Ze(!C),
      cutout: A
    }), /* @__PURE__ */ g(le, {
      id: w,
      children: W
    })]
  });
}), pt = /* @__PURE__ */ s.createContext(void 0);
function dt() {
  const [e, o] = s.useState(0), t = re(() => (o((l) => l + 1), () => {
    o((l) => Math.max(0, l - 1));
  }));
  return {
    context: s.useMemo(() => ({ register: t }), [t]),
    hasClosePart: e > 0
  };
}
function gt(e) {
  const { value: o, children: t } = e;
  return /* @__PURE__ */ g(pt.Provider, {
    value: o,
    children: t
  });
}
var ft = {
  ...Me,
  ...De
}, Kt = /* @__PURE__ */ s.forwardRef(function(o, t) {
  const { render: l, className: u, style: d, initialFocus: i, finalFocus: f, ...p } = o, { store: n } = b(), r = ut(), v = tt(!0) != null, { context: y, hasClosePart: x } = dt(), S = n.useState("open"), E = n.useState("openMethod"), c = n.useState("instantType"), m = n.useState("transitionStatus"), M = n.useState("popupProps"), a = n.useState("titleElementId"), k = n.useState("descriptionElementId"), w = n.useState("modal"), T = n.useState("mounted"), F = n.useState("openChangeReason"), C = n.useState("activeTriggerElement"), I = n.useState("floatingRootContext"), A = I.useState("floatingId"), B = n.useState("disabled"), _ = n.useState("openOnHover"), H = n.useState("closeDelay"), L = p.id ?? A;
  je({
    open: S,
    ref: n.context.popupRef,
    onComplete() {
      S && n.context.onOpenChangeComplete?.(!0);
    }
  }), Be(I, {
    enabled: _ && !B,
    closeDelay: H
  });
  const U = i === void 0 ? Fe(n.context.popupRef) : i, N = w !== !1 && x;
  n.useSyncedValue("focusManagerModal", N);
  const V = s.useCallback((h) => {
    n.set("popupElement", h);
  }, [n]), G = Y("div", o, {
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
      V
    ],
    props: [
      M,
      {
        id: L,
        role: "dialog",
        ...Z,
        "aria-labelledby": a,
        "aria-describedby": k,
        onKeyDown(h) {
          v && ot.has(h.key) && h.stopPropagation();
        }
      },
      qe(m),
      p
    ],
    stateAttributesMapping: ft
  });
  return /* @__PURE__ */ g(Ke, {
    context: I,
    openInteractionType: E,
    modal: N,
    disabled: !T || F === "trigger-hover",
    initialFocus: U,
    returnFocus: f,
    restoreFocus: "popup",
    previousFocusableElement: se(C) ? C : void 0,
    nextFocusableElement: n.context.triggerFocusTargetRef,
    beforeContentFocusGuardRef: n.context.beforeContentFocusGuardRef,
    children: /* @__PURE__ */ g(gt, {
      value: y,
      children: G
    })
  });
}), Dt = /* @__PURE__ */ s.forwardRef(function(o, t) {
  const { render: l, className: u, style: d, ...i } = o, { store: f } = b(), p = q(i.id);
  return f.useSyncedValueWithCleanup("titleElementId", p), Y("h2", o, {
    ref: t,
    props: [{ id: p }, i]
  });
}), Yt = /* @__PURE__ */ s.forwardRef(function(o, t) {
  const { render: l, className: u, style: d, ...i } = o, { store: f } = b(), p = q(i.id);
  return f.useSyncedValueWithCleanup("descriptionElementId", p), Y("p", o, {
    ref: t,
    props: [{ id: p }, i]
  });
});
export {
  Lt as a,
  Ut as i,
  Dt as n,
  _t as o,
  Kt as r,
  Gt as s,
  Yt as t
};

//# sourceMappingURL=PopoverDescription.js.map