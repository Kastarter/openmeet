import { d as $, l as Oe } from "./floating-ui.utils.dom.js";
import { n as j, t as D } from "./useIsoLayoutEffect.js";
import { c as G, t as z, u as W } from "./useRenderElement.js";
import { $ as Ie, F as Ee, Q as we, S as Me, Y as De, _ as Ae, a as ke, c as He, et as M, f as Ve, h as Ne, m as Fe, n as Le, o as Ue, p as Be, r as ae, s as Xe, v as Ye } from "./popupStateMapping.js";
import { t as _e } from "./useValueAsRef.js";
import { t as Ge } from "./addEventListener.js";
import { n as le, t as je } from "./useTimeout.js";
import { k as ue } from "./composite.js";
import { n as Q, r as We } from "./shadowDom.js";
import { a as q, i as $e, n as Qe, r as qe, t as ze } from "./safePolygon.js";
import { T as Je, a as Ke, l as Ze, t as V, v as et, w as re } from "./createBaseUIEventDetails.js";
import { t as tt } from "./useBaseUiId.js";
import { i as nt, t as ot } from "./useOpenChangeComplete.js";
import { i as rt, n as st, r as it, t as at } from "./usePositioner.js";
import { n as lt, r as ut, t as ct } from "./store.js";
import { t as pt } from "./useFocus.js";
import { t as ft } from "./FloatingPortalLite.js";
import * as s from "react";
import { jsx as H, jsxs as dt } from "react/jsx-runtime";
var ce = /* @__PURE__ */ s.createContext({
  hasProvider: !1,
  timeoutMs: 0,
  delayRef: { current: 0 },
  initialDelayRef: { current: 0 },
  timeout: new je(),
  currentIdRef: { current: null },
  currentContextRef: { current: null }
});
function gt(n, e) {
  n.current = e.current;
}
function mt(n) {
  const { children: e, delay: t, timeoutMs: i = 0 } = n, o = s.useRef(t), r = s.useRef(t), u = s.useRef(null), c = s.useRef(null), d = le();
  return D(() => {
    if (r.current = t, !u.current) {
      o.current = t;
      return;
    }
    o.current = {
      open: q(o.current, "open"),
      close: q(t, "close")
    };
  }, [
    t,
    u,
    o,
    r
  ]), /* @__PURE__ */ H(ce.Provider, {
    value: s.useMemo(() => ({
      hasProvider: !0,
      delayRef: o,
      initialDelayRef: r,
      currentIdRef: u,
      timeoutMs: i,
      currentContextRef: c,
      timeout: d
    }), [i, d]),
    children: e
  });
}
function ht(n, e = { open: !1 }) {
  const { open: t } = e, i = "rootStore" in n ? n.rootStore : n, o = i.useState("floatingId"), { currentIdRef: r, delayRef: u, timeoutMs: c, initialDelayRef: d, currentContextRef: p, hasProvider: g, timeout: f } = s.useContext(ce), [P, T] = s.useState(!1), a = s.useRef(t), l = s.useRef(!1);
  return D(() => {
    a.current = t;
  }, [t]), D(() => () => {
    l.current = !0;
  }, []), D(() => {
    function h() {
      l.current || T(!1), p.current?.setIsInstantPhase(!1), r.current = null, p.current = null, u.current = d.current, f.clear();
    }
    if (r.current && !t && r.current === o) {
      if (T(!1), c) {
        const C = o;
        return f.start(c, () => {
          i.select("open") || r.current && r.current !== C || h();
        }), () => {
          (a.current || r.current !== C) && f.clear();
        };
      }
      h();
    }
  }, [
    t,
    o,
    r,
    u,
    c,
    d,
    p,
    f,
    i
  ]), D(() => {
    if (!t) return;
    const h = p.current, C = r.current;
    f.clear(), p.current = {
      onOpenChange: i.setOpen,
      setIsInstantPhase: T
    }, r.current = o, u.current = {
      open: 0,
      close: q(d.current, "close")
    }, C !== null && C !== o ? (T(!0), h?.setIsInstantPhase(!0), h?.onOpenChange(!1, V(et))) : (T(!1), h?.setIsInstantPhase(!1));
  }, [
    t,
    o,
    i,
    r,
    u,
    d,
    p,
    f
  ]), D(() => () => {
    if (r.current === o) {
      if (p.current = null, !a.current) return;
      r.current = null, gt(u, d), f.clear();
    }
  }, [
    p,
    r,
    u,
    o,
    d,
    f
  ]), s.useMemo(() => ({
    hasProvider: g,
    delayRef: u,
    isInstantPhase: P
  }), [
    g,
    u,
    P
  ]);
}
function vt(n, e) {
  let t = null, i = null, o = !1;
  return {
    contextElement: n || void 0,
    getBoundingClientRect() {
      const r = n?.getBoundingClientRect() || {
        width: 0,
        height: 0,
        x: 0,
        y: 0
      }, u = e.axis === "x" || e.axis === "both", c = e.axis === "y" || e.axis === "both", d = ["mouseenter", "mousemove"].includes(e.dataRef.current.openEvent?.type || "") && e.pointerType !== "touch";
      let p = r.width, g = r.height, f = r.x, P = r.y;
      return t == null && e.x && u && (t = r.x - e.x), i == null && e.y && c && (i = r.y - e.y), f -= t || 0, P -= i || 0, p = 0, g = 0, !o || d ? (p = e.axis === "y" ? r.width : 0, g = e.axis === "x" ? r.height : 0, f = u && e.x != null ? e.x : f, P = c && e.y != null ? e.y : P) : o && !d && (g = e.axis === "x" ? r.height : g, p = e.axis === "y" ? r.width : p), o = !0, {
        width: p,
        height: g,
        x: f,
        y: P,
        top: P,
        right: f + p,
        bottom: P + g,
        left: f
      };
    }
  };
}
function se(n) {
  return n != null && n.clientX != null;
}
function Pt(n, e = {}) {
  const { enabled: t = !0, axis: i = "both" } = e, o = "rootStore" in n ? n.rootStore : n, r = o.useState("open"), u = o.useState("floatingElement"), c = o.useState("domReferenceElement"), d = o.context.dataRef, p = s.useRef(!1), g = s.useRef(null), [f, P] = s.useState(), [T, a] = s.useState([]), l = j((m) => {
    o.set("positionReference", m);
  }), h = j((m, R, b) => {
    p.current || d.current.openEvent && !se(d.current.openEvent) || o.set("positionReference", vt(b ?? c, {
      x: m,
      y: R,
      axis: i,
      dataRef: d,
      pointerType: f
    }));
  }), C = j((m) => {
    r ? g.current || (h(m.clientX, m.clientY, m.currentTarget), a([])) : h(m.clientX, m.clientY, m.currentTarget);
  }), w = ue(f) ? u : r;
  s.useEffect(() => {
    if (!t) {
      l(c);
      return;
    }
    if (!w) return;
    function m() {
      g.current?.(), g.current = null;
    }
    const R = Oe(u);
    function b(x) {
      Q(u, We(x)) ? m() : h(x.clientX, x.clientY);
    }
    return !d.current.openEvent || se(d.current.openEvent) ? g.current = Ge(R, "mousemove", b) : l(c), m;
  }, [
    w,
    t,
    u,
    d,
    c,
    o,
    h,
    l,
    T
  ]), s.useEffect(() => () => {
    o.set("positionReference", null);
  }, [o]), s.useEffect(() => {
    t && !u && (p.current = !1);
  }, [t, u]), s.useEffect(() => {
    !t && r && (p.current = !0);
  }, [t, r]);
  const y = s.useMemo(() => {
    function m(R) {
      P(R.pointerType);
    }
    return {
      onPointerDown: m,
      onPointerEnter: m,
      onMouseMove: C,
      onMouseEnter: C
    };
  }, [C]);
  return s.useMemo(() => t ? {
    reference: y,
    trigger: y
  } : {}, [t, y]);
}
var pe = /* @__PURE__ */ s.createContext(void 0);
function B(n) {
  const e = s.useContext(pe);
  if (e === void 0 && !n) throw new Error(G(72));
  return e;
}
var yt = {
  ...ut,
  disabled: M((n) => n.disabled),
  instantType: M((n) => n.instantType),
  isInstantPhase: M((n) => n.isInstantPhase),
  trackCursorAxis: M((n) => n.trackCursorAxis),
  disableHoverablePopup: M((n) => n.disableHoverablePopup),
  lastOpenChangeReason: M((n) => n.openChangeReason),
  closeOnClick: M((n) => n.closeOnClick),
  closeDelay: M((n) => n.closeDelay),
  hasViewport: M((n) => n.hasViewport)
}, Tt = class fe extends De {
  constructor(e, t, i = !1) {
    const o = new Ue(), r = {
      ...Ct(),
      ...e
    };
    r.floatingRootContext = lt(o, t, i), super(r, {
      popupRef: /* @__PURE__ */ s.createRef(),
      onOpenChange: void 0,
      onOpenChangeComplete: void 0,
      triggerElements: o
    }, yt);
  }
  setOpen = (e, t) => {
    He(this, e, t, { extraState: { openChangeReason: t.reason } });
  };
  cancelPendingOpen(e) {
    this.state.floatingRootContext.dispatchOpenChange(!1, V(Je, e));
  }
  static useStore(e, t) {
    return Ae(e, (i, o) => new fe(t, i, o)).store;
  }
};
function Ct() {
  return {
    ...ct(),
    disabled: !1,
    instantType: void 0,
    isInstantPhase: !1,
    trackCursorAxis: "none",
    disableHoverablePopup: !1,
    openChangeReason: null,
    closeOnClick: !0,
    closeDelay: 0,
    hasViewport: !1
  };
}
var Wt = we(function(e) {
  const { disabled: t = !1, defaultOpen: i = !1, open: o, disableHoverablePopup: r = !1, trackCursorAxis: u = "none", actionsRef: c, onOpenChange: d, onOpenChangeComplete: p, handle: g, triggerId: f, defaultTriggerId: P = null, children: T } = e, a = Tt.useStore(g?.store, {
    open: i,
    openProp: o,
    activeTriggerId: P,
    triggerIdProp: f
  });
  Be(a, o, i, P), a.useControlledProp("openProp", o), a.useControlledProp("triggerIdProp", f), a.useContextCallback("onOpenChange", d), a.useContextCallback("onOpenChangeComplete", p);
  const l = a.useState("open"), h = !t && l, C = a.useState("activeTriggerId"), w = a.useState("mounted"), y = a.useState("payload");
  a.useSyncedValues({
    trackCursorAxis: u,
    disableHoverablePopup: r
  }), a.useSyncedValue("disabled", t), Ve(a, { closeOnActiveTriggerUnmount: !0 });
  const { forceUnmount: m, transitionStatus: R } = Fe(h, a), b = a.useState("isInstantPhase"), x = a.useState("instantType"), k = a.useState("lastOpenChangeReason"), A = s.useRef(null);
  D(() => {
    l && t && a.setOpen(!1, V(Ke));
  }, [
    l,
    t,
    a
  ]), D(() => {
    R === "ending" && k === "none" || R !== "ending" && b ? (x !== "delay" && (A.current = x), a.set("instantType", "delay")) : A.current !== null && (a.set("instantType", A.current), A.current = null);
  }, [
    R,
    b,
    k,
    x,
    a
  ]), D(() => {
    h && C == null && a.set("payload", void 0);
  }, [
    a,
    C,
    h
  ]);
  const E = s.useCallback(() => {
    a.setOpen(!1, V(Ze));
  }, [a]);
  s.useImperativeHandle(c, () => ({
    unmount: m,
    close: E
  }), [m, E]);
  const N = h || w || !t && u !== "none";
  return /* @__PURE__ */ dt(pe.Provider, {
    value: a,
    children: [N && /* @__PURE__ */ H(Rt, {
      store: a,
      disabled: t,
      trackCursorAxis: u
    }), typeof T == "function" ? T({ payload: y }) : T]
  });
});
function Rt({ store: n, disabled: e, trackCursorAxis: t }) {
  const i = n.useState("floatingRootContext"), o = Me(i, {
    enabled: !e,
    referencePress: () => n.select("closeOnClick")
  }), r = Pt(i, {
    enabled: !e && t !== "none",
    axis: t === "none" ? void 0 : t
  });
  return Ne(n, {
    activeTriggerProps: s.useMemo(() => W(r.reference, o.reference), [r.reference, o.reference]),
    inactiveTriggerProps: s.useMemo(() => W(r.trigger, o.trigger), [r.trigger, o.trigger]),
    popupProps: s.useMemo(() => W(Xe, r.floating, o.floating), [r.floating, o.floating])
  }), null;
}
var de = /* @__PURE__ */ s.createContext(void 0);
function St() {
  return s.useContext(de);
}
var xt = (function(n) {
  return n[n.popupOpen = Le.popupOpen] = "popupOpen", n.triggerDisabled = "data-trigger-disabled", n;
})({}), ge = "data-base-ui-tooltip-trigger";
function ie(n) {
  if ("composedPath" in n) {
    const t = n.composedPath();
    for (let i = 0; i < t.length; i += 1) {
      const o = t[i];
      if ($(o)) return o;
    }
  }
  const e = n.target;
  return $(e) ? e : null;
}
function bt(n) {
  let e = n;
  for (; e; ) {
    if (e.hasAttribute(ge)) return e;
    const t = e.parentElement;
    if (t) {
      e = t;
      continue;
    }
    const i = e.getRootNode();
    e = "host" in i && $(i.host) ? i.host : null;
  }
  return null;
}
var $t = Ie(function(e, t) {
  const { render: i, className: o, style: r, handle: u, payload: c, disabled: d, delay: p, closeOnClick: g = !0, closeDelay: f, id: P, ...T } = e, a = B(!0), l = u?.store ?? a;
  if (!l) throw new Error(G(82));
  const h = tt(P), C = l.useState("isTriggerActive", h), w = l.useState("isOpenedByTrigger", h), y = l.useState("floatingRootContext"), m = s.useRef(null), R = p ?? 600, b = f ?? 0, { registerTrigger: x, isMountedByThisTrigger: k } = Ye(h, m, l, {
    payload: c,
    closeOnClick: g,
    closeDelay: b
  }), A = St(), { delayRef: E, isInstantPhase: N, hasProvider: O } = ht(y, { open: w }), F = $e(y);
  l.useSyncedValue("isInstantPhase", N);
  const Pe = l.useState("disabled"), L = d ?? Pe, J = _e(L), K = l.useState("trackCursorAxis"), ye = l.useState("disableHoverablePopup"), U = s.useRef(!1), X = le(), Y = s.useRef(void 0);
  function Z() {
    const v = A?.delay, S = typeof E.current == "object" ? E.current.open : void 0;
    let I = R;
    return O && (S !== 0 ? I = p ?? v ?? R : I = 0), I;
  }
  function ee(v) {
    const S = m.current;
    if (!S || !v) return !1;
    const I = bt(v);
    return I !== null && I !== S && Q(S, I);
  }
  function Te(v) {
    const S = ee(v);
    return U.current = S, S && (F.openChangeTimeout.clear(), F.restTimeout.clear(), F.restTimeoutPending = !1, X.clear()), S;
  }
  const Ce = Qe(y, {
    enabled: !L,
    mouseOnly: !0,
    move: !1,
    handleClose: !ye && K !== "both" ? ze() : null,
    restMs: Z,
    delay() {
      const v = typeof E.current == "object" ? E.current.close : void 0;
      let S = b;
      return f == null && O && (S = v), { close: S };
    },
    triggerElementRef: m,
    isActiveTrigger: C,
    isClosing: () => l.select("transitionStatus") === "ending",
    shouldOpen() {
      return !U.current;
    }
  }), Re = pt(y, { enabled: !L }).reference, Se = (v) => {
    const S = U.current, I = ie(v), te = Te(I), _ = m.current, be = _ && I && Q(_, I);
    if (te && l.select("open") && l.select("lastOpenChangeReason") === "trigger-hover") {
      l.setOpen(!1, V(re, v));
      return;
    }
    if (S && !te && be && !J.current && !l.select("open") && _ && ue(Y.current)) {
      const ne = () => {
        !U.current && !J.current && !l.select("open") && l.setOpen(!0, V(re, v, _));
      }, oe = Z();
      oe === 0 ? (X.clear(), ne()) : X.start(oe, ne);
    }
  }, xe = l.useState("triggerProps", k);
  return z("button", e, {
    state: { open: w },
    ref: [
      t,
      x,
      m
    ],
    props: [
      Ce,
      Re,
      k || K !== "none" ? xe : void 0,
      {
        onMouseOver(v) {
          Se(v.nativeEvent);
        },
        onFocus(v) {
          ee(ie(v.nativeEvent)) && v.preventBaseUIHandler();
        },
        onMouseLeave() {
          U.current = !1, X.clear(), Y.current = void 0;
        },
        onPointerEnter(v) {
          Y.current = v.pointerType;
        },
        onPointerDown(v) {
          Y.current = v.pointerType, l.set("closeOnClick", g), g && !l.select("open") && l.cancelPendingOpen(v.nativeEvent);
        },
        onClick(v) {
          g && !l.select("open") && l.cancelPendingOpen(v.nativeEvent);
        },
        id: h,
        [xt.triggerDisabled]: L ? "" : void 0,
        [ge]: L ? void 0 : ""
      },
      T
    ],
    stateAttributesMapping: ke
  });
}), me = /* @__PURE__ */ s.createContext(void 0);
function Ot() {
  const n = s.useContext(me);
  if (n === void 0) throw new Error(G(70));
  return n;
}
var Qt = /* @__PURE__ */ s.forwardRef(function(e, t) {
  const { keepMounted: i = !1, ...o } = e;
  return B().useState("mounted") || i ? /* @__PURE__ */ H(me.Provider, {
    value: i,
    children: /* @__PURE__ */ H(ft, {
      ref: t,
      ...o
    })
  }) : null;
}), he = /* @__PURE__ */ s.createContext(void 0);
function ve() {
  const n = s.useContext(he);
  if (n === void 0) throw new Error(G(71));
  return n;
}
var qt = /* @__PURE__ */ s.forwardRef(function(e, t) {
  const { render: i, className: o, anchor: r, positionMethod: u = "absolute", side: c = "top", align: d = "center", sideOffset: p = 0, alignOffset: g = 0, collisionBoundary: f = "clipping-ancestors", collisionPadding: P = 5, arrowPadding: T = 5, sticky: a = !1, disableAnchorTracking: l = !1, collisionAvoidance: h = Ee, style: C, ...w } = e, y = B(), m = Ot(), R = y.useState("open"), b = y.useState("mounted"), x = y.useState("trackCursorAxis"), k = y.useState("disableHoverablePopup"), A = y.useState("floatingRootContext"), E = y.useState("instantType"), N = y.useState("transitionStatus"), O = it({
    anchor: r,
    positionMethod: u,
    floatingRootContext: A,
    mounted: b,
    side: c,
    sideOffset: p,
    align: d,
    alignOffset: g,
    collisionBoundary: f,
    collisionPadding: P,
    sticky: a,
    arrowPadding: T,
    disableAnchorTracking: l,
    keepMounted: m,
    collisionAvoidance: h,
    adaptiveOrigin: y.useState("hasViewport") ? rt : void 0
  }), F = at(e, s.useMemo(() => ({
    open: R,
    side: O.side,
    align: O.align,
    anchorHidden: O.anchorHidden,
    instant: x !== "none" ? "tracking-cursor" : E
  }), [
    R,
    O.side,
    O.align,
    O.anchorHidden,
    x,
    E
  ]), {
    styles: O.positionerStyles,
    transitionStatus: N,
    props: w,
    refs: [t, y.useStateSetter("positionerElement")],
    hidden: !b,
    inert: !R || x === "both" || k
  });
  return /* @__PURE__ */ H(he.Provider, {
    value: O,
    children: F
  });
}), It = {
  ...ae,
  ...nt
}, zt = /* @__PURE__ */ s.forwardRef(function(e, t) {
  const { render: i, className: o, style: r, ...u } = e, c = B(), { side: d, align: p } = ve(), g = c.useState("open"), f = c.useState("instantType"), P = c.useState("transitionStatus"), T = c.useState("popupProps"), a = c.useState("floatingRootContext"), l = c.useState("disabled"), h = c.useState("closeDelay");
  ot({
    open: g,
    ref: c.context.popupRef,
    onComplete() {
      g && c.context.onOpenChangeComplete?.(!0);
    }
  }), qe(a, {
    enabled: !l,
    closeDelay: h
  });
  const C = c.useStateSetter("popupElement");
  return z("div", e, {
    state: {
      open: g,
      side: d,
      align: p,
      instant: f,
      transitionStatus: P
    },
    ref: [
      t,
      c.context.popupRef,
      C
    ],
    props: [
      T,
      st(P),
      u
    ],
    stateAttributesMapping: It
  });
}), Jt = /* @__PURE__ */ s.forwardRef(function(e, t) {
  const { render: i, className: o, style: r, ...u } = e, c = B(), { arrowRef: d, side: p, align: g, arrowUncentered: f, arrowStyles: P } = ve();
  return z("div", e, {
    state: {
      open: c.useState("open"),
      side: p,
      align: g,
      uncentered: f,
      instant: c.useState("instantType")
    },
    ref: [t, d],
    props: [{
      style: P,
      "aria-hidden": !0
    }, u],
    stateAttributesMapping: ae
  });
}), Kt = function(e) {
  const { delay: t, closeDelay: i, timeout: o = 400 } = e, r = s.useMemo(() => ({
    delay: t,
    closeDelay: i
  }), [t, i]), u = s.useMemo(() => ({
    open: t,
    close: i
  }), [t, i]);
  return /* @__PURE__ */ H(de.Provider, {
    value: r,
    children: /* @__PURE__ */ H(mt, {
      delay: u,
      timeoutMs: o,
      children: e.children
    })
  });
};
export {
  Qt as a,
  qt as i,
  Jt as n,
  $t as o,
  zt as r,
  Wt as s,
  Kt as t
};

//# sourceMappingURL=TooltipProvider.js.map