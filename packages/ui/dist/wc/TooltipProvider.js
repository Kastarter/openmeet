import { a as Oe } from "./rolldown-runtime.js";
import { i as Ie, t as Ee } from "./vendor/react.js";
import { d as q, l as Me } from "./floating-ui.utils.dom.js";
import { n as G, t as D } from "./useIsoLayoutEffect.js";
import { c as Y, t as z, u as W } from "./useRenderElement.js";
import { $ as we, F as De, Q as Ae, S as ke, Y as He, _ as Ve, a as _e, c as Ne, et as w, f as je, h as Fe, m as Le, n as Ue, o as Be, p as Xe, r as ae, s as Ye, v as Ge } from "./popupStateMapping.js";
import { t as We } from "./useValueAsRef.js";
import { t as qe } from "./addEventListener.js";
import { n as le, t as $e } from "./useTimeout.js";
import { k as ue } from "./composite.js";
import { n as $, r as Qe } from "./shadowDom.js";
import { a as Q, i as ze, n as Je, r as Ke, t as Ze } from "./safePolygon.js";
import { T as et, a as tt, l as nt, t as V, v as ot, w as re } from "./createBaseUIEventDetails.js";
import { t as rt } from "./useBaseUiId.js";
import { i as st, t as it } from "./useOpenChangeComplete.js";
import { i as at, n as lt, r as ut, t as ct } from "./usePositioner.js";
import { n as pt, r as ft, t as dt } from "./store.js";
import { t as gt } from "./useFocus.js";
import { t as mt } from "./FloatingPortalLite.js";
var s = /* @__PURE__ */ Oe(Ie(), 1), k = Ee(), ce = /* @__PURE__ */ s.createContext({
  hasProvider: !1,
  timeoutMs: 0,
  delayRef: { current: 0 },
  initialDelayRef: { current: 0 },
  timeout: new $e(),
  currentIdRef: { current: null },
  currentContextRef: { current: null }
});
function vt(n, e) {
  n.current = e.current;
}
function ht(n) {
  const { children: e, delay: t, timeoutMs: i = 0 } = n, o = s.useRef(t), r = s.useRef(t), u = s.useRef(null), c = s.useRef(null), d = le();
  return D(() => {
    if (r.current = t, !u.current) {
      o.current = t;
      return;
    }
    o.current = {
      open: Q(o.current, "open"),
      close: Q(t, "close")
    };
  }, [
    t,
    u,
    o,
    r
  ]), /* @__PURE__ */ (0, k.jsx)(ce.Provider, {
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
function Pt(n, e = { open: !1 }) {
  const { open: t } = e, i = "rootStore" in n ? n.rootStore : n, o = i.useState("floatingId"), { currentIdRef: r, delayRef: u, timeoutMs: c, initialDelayRef: d, currentContextRef: p, hasProvider: g, timeout: f } = s.useContext(ce), [P, T] = s.useState(!1), a = s.useRef(t), l = s.useRef(!1);
  return D(() => {
    a.current = t;
  }, [t]), D(() => () => {
    l.current = !0;
  }, []), D(() => {
    function v() {
      l.current || T(!1), p.current?.setIsInstantPhase(!1), r.current = null, p.current = null, u.current = d.current, f.clear();
    }
    if (r.current && !t && r.current === o) {
      if (T(!1), c) {
        const C = o;
        return f.start(c, () => {
          i.select("open") || r.current && r.current !== C || v();
        }), () => {
          (a.current || r.current !== C) && f.clear();
        };
      }
      v();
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
    const v = p.current, C = r.current;
    f.clear(), p.current = {
      onOpenChange: i.setOpen,
      setIsInstantPhase: T
    }, r.current = o, u.current = {
      open: 0,
      close: Q(d.current, "close")
    }, C !== null && C !== o ? (T(!0), v?.setIsInstantPhase(!0), v?.onOpenChange(!1, V(ot))) : (T(!1), v?.setIsInstantPhase(!1));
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
      r.current = null, vt(u, d), f.clear();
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
function yt(n, e) {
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
function Tt(n, e = {}) {
  const { enabled: t = !0, axis: i = "both" } = e, o = "rootStore" in n ? n.rootStore : n, r = o.useState("open"), u = o.useState("floatingElement"), c = o.useState("domReferenceElement"), d = o.context.dataRef, p = s.useRef(!1), g = s.useRef(null), [f, P] = s.useState(), [T, a] = s.useState([]), l = G((m) => {
    o.set("positionReference", m);
  }), v = G((m, R, b) => {
    p.current || d.current.openEvent && !se(d.current.openEvent) || o.set("positionReference", yt(b ?? c, {
      x: m,
      y: R,
      axis: i,
      dataRef: d,
      pointerType: f
    }));
  }), C = G((m) => {
    r ? g.current || (v(m.clientX, m.clientY, m.currentTarget), a([])) : v(m.clientX, m.clientY, m.currentTarget);
  }), M = ue(f) ? u : r;
  s.useEffect(() => {
    if (!t) {
      l(c);
      return;
    }
    if (!M) return;
    function m() {
      g.current?.(), g.current = null;
    }
    const R = Me(u);
    function b(x) {
      $(u, Qe(x)) ? m() : v(x.clientX, x.clientY);
    }
    return !d.current.openEvent || se(d.current.openEvent) ? g.current = qe(R, "mousemove", b) : l(c), m;
  }, [
    M,
    t,
    u,
    d,
    c,
    o,
    v,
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
function L(n) {
  const e = s.useContext(pe);
  if (e === void 0 && !n) throw new Error(Y(72));
  return e;
}
var Ct = {
  ...ft,
  disabled: w((n) => n.disabled),
  instantType: w((n) => n.instantType),
  isInstantPhase: w((n) => n.isInstantPhase),
  trackCursorAxis: w((n) => n.trackCursorAxis),
  disableHoverablePopup: w((n) => n.disableHoverablePopup),
  lastOpenChangeReason: w((n) => n.openChangeReason),
  closeOnClick: w((n) => n.closeOnClick),
  closeDelay: w((n) => n.closeDelay),
  hasViewport: w((n) => n.hasViewport)
}, Rt = class fe extends He {
  constructor(e, t, i = !1) {
    const o = new Be(), r = {
      ...St(),
      ...e
    };
    r.floatingRootContext = pt(o, t, i), super(r, {
      popupRef: /* @__PURE__ */ s.createRef(),
      onOpenChange: void 0,
      onOpenChangeComplete: void 0,
      triggerElements: o
    }, Ct);
  }
  setOpen = (e, t) => {
    Ne(this, e, t, { extraState: { openChangeReason: t.reason } });
  };
  cancelPendingOpen(e) {
    this.state.floatingRootContext.dispatchOpenChange(!1, V(et, e));
  }
  static useStore(e, t) {
    return Ve(e, (i, o) => new fe(t, i, o)).store;
  }
};
function St() {
  return {
    ...dt(),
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
var Qt = Ae(function(e) {
  const { disabled: t = !1, defaultOpen: i = !1, open: o, disableHoverablePopup: r = !1, trackCursorAxis: u = "none", actionsRef: c, onOpenChange: d, onOpenChangeComplete: p, handle: g, triggerId: f, defaultTriggerId: P = null, children: T } = e, a = Rt.useStore(g?.store, {
    open: i,
    openProp: o,
    activeTriggerId: P,
    triggerIdProp: f
  });
  Xe(a, o, i, P), a.useControlledProp("openProp", o), a.useControlledProp("triggerIdProp", f), a.useContextCallback("onOpenChange", d), a.useContextCallback("onOpenChangeComplete", p);
  const l = a.useState("open"), v = !t && l, C = a.useState("activeTriggerId"), M = a.useState("mounted"), y = a.useState("payload");
  a.useSyncedValues({
    trackCursorAxis: u,
    disableHoverablePopup: r
  }), a.useSyncedValue("disabled", t), je(a, { closeOnActiveTriggerUnmount: !0 });
  const { forceUnmount: m, transitionStatus: R } = Le(v, a), b = a.useState("isInstantPhase"), x = a.useState("instantType"), H = a.useState("lastOpenChangeReason"), A = s.useRef(null);
  D(() => {
    l && t && a.setOpen(!1, V(tt));
  }, [
    l,
    t,
    a
  ]), D(() => {
    R === "ending" && H === "none" || R !== "ending" && b ? (x !== "delay" && (A.current = x), a.set("instantType", "delay")) : A.current !== null && (a.set("instantType", A.current), A.current = null);
  }, [
    R,
    b,
    H,
    x,
    a
  ]), D(() => {
    v && C == null && a.set("payload", void 0);
  }, [
    a,
    C,
    v
  ]);
  const E = s.useCallback(() => {
    a.setOpen(!1, V(nt));
  }, [a]);
  s.useImperativeHandle(c, () => ({
    unmount: m,
    close: E
  }), [m, E]);
  const _ = v || M || !t && u !== "none";
  return /* @__PURE__ */ (0, k.jsxs)(pe.Provider, {
    value: a,
    children: [_ && /* @__PURE__ */ (0, k.jsx)(xt, {
      store: a,
      disabled: t,
      trackCursorAxis: u
    }), typeof T == "function" ? T({ payload: y }) : T]
  });
});
function xt({ store: n, disabled: e, trackCursorAxis: t }) {
  const i = n.useState("floatingRootContext"), o = ke(i, {
    enabled: !e,
    referencePress: () => n.select("closeOnClick")
  }), r = Tt(i, {
    enabled: !e && t !== "none",
    axis: t === "none" ? void 0 : t
  });
  return Fe(n, {
    activeTriggerProps: s.useMemo(() => W(r.reference, o.reference), [r.reference, o.reference]),
    inactiveTriggerProps: s.useMemo(() => W(r.trigger, o.trigger), [r.trigger, o.trigger]),
    popupProps: s.useMemo(() => W(Ye, r.floating, o.floating), [r.floating, o.floating])
  }), null;
}
var de = /* @__PURE__ */ s.createContext(void 0);
function bt() {
  return s.useContext(de);
}
var Ot = (function(n) {
  return n[n.popupOpen = Ue.popupOpen] = "popupOpen", n.triggerDisabled = "data-trigger-disabled", n;
})({}), ge = "data-base-ui-tooltip-trigger";
function ie(n) {
  if ("composedPath" in n) {
    const t = n.composedPath();
    for (let i = 0; i < t.length; i += 1) {
      const o = t[i];
      if (q(o)) return o;
    }
  }
  const e = n.target;
  return q(e) ? e : null;
}
function It(n) {
  let e = n;
  for (; e; ) {
    if (e.hasAttribute(ge)) return e;
    const t = e.parentElement;
    if (t) {
      e = t;
      continue;
    }
    const i = e.getRootNode();
    e = "host" in i && q(i.host) ? i.host : null;
  }
  return null;
}
var zt = we(function(e, t) {
  const { render: i, className: o, style: r, handle: u, payload: c, disabled: d, delay: p, closeOnClick: g = !0, closeDelay: f, id: P, ...T } = e, a = L(!0), l = u?.store ?? a;
  if (!l) throw new Error(Y(82));
  const v = rt(P), C = l.useState("isTriggerActive", v), M = l.useState("isOpenedByTrigger", v), y = l.useState("floatingRootContext"), m = s.useRef(null), R = p ?? 600, b = f ?? 0, { registerTrigger: x, isMountedByThisTrigger: H } = Ge(v, m, l, {
    payload: c,
    closeOnClick: g,
    closeDelay: b
  }), A = bt(), { delayRef: E, isInstantPhase: _, hasProvider: O } = Pt(y, { open: M }), N = ze(y);
  l.useSyncedValue("isInstantPhase", _);
  const Pe = l.useState("disabled"), j = d ?? Pe, J = We(j), K = l.useState("trackCursorAxis"), ye = l.useState("disableHoverablePopup"), F = s.useRef(!1), U = le(), B = s.useRef(void 0);
  function Z() {
    const h = A?.delay, S = typeof E.current == "object" ? E.current.open : void 0;
    let I = R;
    return O && (S !== 0 ? I = p ?? h ?? R : I = 0), I;
  }
  function ee(h) {
    const S = m.current;
    if (!S || !h) return !1;
    const I = It(h);
    return I !== null && I !== S && $(S, I);
  }
  function Te(h) {
    const S = ee(h);
    return F.current = S, S && (N.openChangeTimeout.clear(), N.restTimeout.clear(), N.restTimeoutPending = !1, U.clear()), S;
  }
  const Ce = Je(y, {
    enabled: !j,
    mouseOnly: !0,
    move: !1,
    handleClose: !ye && K !== "both" ? Ze() : null,
    restMs: Z,
    delay() {
      const h = typeof E.current == "object" ? E.current.close : void 0;
      let S = b;
      return f == null && O && (S = h), { close: S };
    },
    triggerElementRef: m,
    isActiveTrigger: C,
    isClosing: () => l.select("transitionStatus") === "ending",
    shouldOpen() {
      return !F.current;
    }
  }), Re = gt(y, { enabled: !j }).reference, Se = (h) => {
    const S = F.current, I = ie(h), te = Te(I), X = m.current, be = X && I && $(X, I);
    if (te && l.select("open") && l.select("lastOpenChangeReason") === "trigger-hover") {
      l.setOpen(!1, V(re, h));
      return;
    }
    if (S && !te && be && !J.current && !l.select("open") && X && ue(B.current)) {
      const ne = () => {
        !F.current && !J.current && !l.select("open") && l.setOpen(!0, V(re, h, X));
      }, oe = Z();
      oe === 0 ? (U.clear(), ne()) : U.start(oe, ne);
    }
  }, xe = l.useState("triggerProps", H);
  return z("button", e, {
    state: { open: M },
    ref: [
      t,
      x,
      m
    ],
    props: [
      Ce,
      Re,
      H || K !== "none" ? xe : void 0,
      {
        onMouseOver(h) {
          Se(h.nativeEvent);
        },
        onFocus(h) {
          ee(ie(h.nativeEvent)) && h.preventBaseUIHandler();
        },
        onMouseLeave() {
          F.current = !1, U.clear(), B.current = void 0;
        },
        onPointerEnter(h) {
          B.current = h.pointerType;
        },
        onPointerDown(h) {
          B.current = h.pointerType, l.set("closeOnClick", g), g && !l.select("open") && l.cancelPendingOpen(h.nativeEvent);
        },
        onClick(h) {
          g && !l.select("open") && l.cancelPendingOpen(h.nativeEvent);
        },
        id: v,
        [Ot.triggerDisabled]: j ? "" : void 0,
        [ge]: j ? void 0 : ""
      },
      T
    ],
    stateAttributesMapping: _e
  });
}), me = /* @__PURE__ */ s.createContext(void 0);
function Et() {
  const n = s.useContext(me);
  if (n === void 0) throw new Error(Y(70));
  return n;
}
var Jt = /* @__PURE__ */ s.forwardRef(function(e, t) {
  const { keepMounted: i = !1, ...o } = e;
  return L().useState("mounted") || i ? /* @__PURE__ */ (0, k.jsx)(me.Provider, {
    value: i,
    children: /* @__PURE__ */ (0, k.jsx)(mt, {
      ref: t,
      ...o
    })
  }) : null;
}), ve = /* @__PURE__ */ s.createContext(void 0);
function he() {
  const n = s.useContext(ve);
  if (n === void 0) throw new Error(Y(71));
  return n;
}
var Kt = /* @__PURE__ */ s.forwardRef(function(e, t) {
  const { render: i, className: o, anchor: r, positionMethod: u = "absolute", side: c = "top", align: d = "center", sideOffset: p = 0, alignOffset: g = 0, collisionBoundary: f = "clipping-ancestors", collisionPadding: P = 5, arrowPadding: T = 5, sticky: a = !1, disableAnchorTracking: l = !1, collisionAvoidance: v = De, style: C, ...M } = e, y = L(), m = Et(), R = y.useState("open"), b = y.useState("mounted"), x = y.useState("trackCursorAxis"), H = y.useState("disableHoverablePopup"), A = y.useState("floatingRootContext"), E = y.useState("instantType"), _ = y.useState("transitionStatus"), O = ut({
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
    collisionAvoidance: v,
    adaptiveOrigin: y.useState("hasViewport") ? at : void 0
  }), N = ct(e, s.useMemo(() => ({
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
    transitionStatus: _,
    props: M,
    refs: [t, y.useStateSetter("positionerElement")],
    hidden: !b,
    inert: !R || x === "both" || H
  });
  return /* @__PURE__ */ (0, k.jsx)(ve.Provider, {
    value: O,
    children: N
  });
}), Mt = {
  ...ae,
  ...st
}, Zt = /* @__PURE__ */ s.forwardRef(function(e, t) {
  const { render: i, className: o, style: r, ...u } = e, c = L(), { side: d, align: p } = he(), g = c.useState("open"), f = c.useState("instantType"), P = c.useState("transitionStatus"), T = c.useState("popupProps"), a = c.useState("floatingRootContext"), l = c.useState("disabled"), v = c.useState("closeDelay");
  it({
    open: g,
    ref: c.context.popupRef,
    onComplete() {
      g && c.context.onOpenChangeComplete?.(!0);
    }
  }), Ke(a, {
    enabled: !l,
    closeDelay: v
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
      lt(P),
      u
    ],
    stateAttributesMapping: Mt
  });
}), en = /* @__PURE__ */ s.forwardRef(function(e, t) {
  const { render: i, className: o, style: r, ...u } = e, c = L(), { arrowRef: d, side: p, align: g, arrowUncentered: f, arrowStyles: P } = he();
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
}), tn = function(e) {
  const { delay: t, closeDelay: i, timeout: o = 400 } = e, r = s.useMemo(() => ({
    delay: t,
    closeDelay: i
  }), [t, i]), u = s.useMemo(() => ({
    open: t,
    close: i
  }), [t, i]);
  return /* @__PURE__ */ (0, k.jsx)(de.Provider, {
    value: r,
    children: /* @__PURE__ */ (0, k.jsx)(ht, {
      delay: u,
      timeoutMs: o,
      children: e.children
    })
  });
};
export {
  Jt as a,
  Kt as i,
  en as n,
  zt as o,
  Zt as r,
  Qt as s,
  tn as t
};

//# sourceMappingURL=TooltipProvider.js.map