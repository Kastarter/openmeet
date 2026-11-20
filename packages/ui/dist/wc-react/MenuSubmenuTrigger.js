import { n as De, t as he } from "./useIsoLayoutEffect.js";
import { c as J, d as qe, i as Pe, r as ze, s as Ze, t as Q, u as ve } from "./useRenderElement.js";
import { t as et } from "./useButton.js";
import { C as tt, E as nt, F as ot, O as rt, P as st, Q as at, S as it, T as lt, Y as ut, a as ct, b as dt, d as pt, et as k, f as ft, h as gt, k as mt, l as vt, m as ht, o as bt, p as xt, r as Ct, s as Rt, w as yt, y as It } from "./popupStateMapping.js";
import { t as Ue } from "./useControlled.js";
import { n as Me } from "./useTimeout.js";
import { L as Mt } from "./composite.js";
import { n as Pt, r as St, t as Et } from "./safePolygon.js";
import { l as Tt, m as Se, t as oe, x as Ie } from "./createBaseUIEventDetails.js";
import { a as kt, n as Ot, o as wt, r as Nt } from "./useScrollLock.js";
import { n as Fe, t as pe } from "./useBaseUiId.js";
import { a as Ve, i as Be, n as At, t as Ee } from "./useOpenChangeComplete.js";
import { i as Ft, n as Lt, r as Dt, t as Ut } from "./usePositioner.js";
import { r as Vt, t as Bt } from "./store.js";
import { n as Ht, t as Gt } from "./useTypeahead.js";
import { t as _t } from "./inertValue.js";
import { n as be } from "./useCompositeListItem.js";
import { t as Kt } from "./CompositeList.js";
import { n as Yt } from "./DirectionContext.js";
import { t as Wt } from "./useAnchoredPopupScrollLock.js";
import { t as $t } from "./ToolbarRootContext.js";
import { o as jt } from "./composite2.js";
import * as o from "react";
import { jsx as U, jsxs as Jt } from "react/jsx-runtime";
var He = /* @__PURE__ */ o.createContext(void 0);
function fe(e) {
  const r = o.useContext(He);
  if (r === void 0 && !e) throw new Error(J(33));
  return r;
}
var Ge = /* @__PURE__ */ o.createContext(void 0);
function z(e) {
  const r = o.useContext(Ge);
  if (r === void 0 && !e) throw new Error(J(36));
  return r;
}
var Qt = /* @__PURE__ */ o.createContext(void 0);
function Te(e = !0) {
  const r = o.useContext(Qt);
  if (r === void 0 && !e) throw new Error(J(25));
  return r;
}
var _e = /* @__PURE__ */ o.createContext(void 0);
function Xt() {
  const e = o.useContext(_e);
  if (e === void 0) throw new Error(J(30));
  return e;
}
function qt(e) {
  const { closeOnClick: r, highlighted: a, id: m, nodeId: y, store: g, typingRef: d, itemRef: c, itemMetadata: n } = e, { events: l } = g.useState("floatingTreeRoot"), b = g.useState("open"), v = Te(!0), x = v !== void 0;
  return o.useMemo(() => ({
    id: m,
    role: "menuitem",
    tabIndex: b && a ? 0 : -1,
    onKeyDown(p) {
      p.key === " " && d?.current && p.preventDefault();
    },
    onMouseMove(p) {
      y && l.emit("itemhover", {
        nodeId: y,
        target: p.currentTarget
      });
    },
    onClick(p) {
      r && l.emit("close", {
        domEvent: p,
        reason: Se
      });
    },
    onMouseUp(p) {
      if (v) {
        const C = v.initialCursorPointRef.current;
        if (v.initialCursorPointRef.current = null, x && C && Math.abs(p.clientX - C.x) <= 1 && Math.abs(p.clientY - C.y) <= 1 || x && !Mt && p.button === 2) return;
      }
      c.current && g.context.allowMouseUpTriggerRef.current && (!x || p.button === 2) && (!n || n.type === "regular-item") && c.current.click();
    }
  }), [
    r,
    a,
    m,
    l,
    y,
    b,
    g,
    d,
    c,
    v,
    x,
    n
  ]);
}
var ke = { type: "regular-item" };
function xe(e) {
  const { closeOnClick: r, disabled: a = !1, highlighted: m, id: y, store: g, typingRef: d = g.context.typingRef, nativeButton: c, itemMetadata: n, nodeId: l } = e, b = g.useState("disabled"), v = a || b, x = o.useRef(null), { getButtonProps: p, buttonRef: C } = et({
    disabled: v,
    focusableWhenDisabled: !0,
    native: c,
    composite: !0
  }), S = qt({
    closeOnClick: r,
    highlighted: m,
    id: y,
    nodeId: l,
    store: g,
    typingRef: d,
    itemRef: x,
    itemMetadata: n
  }), i = o.useCallback((u) => ve(S, { onMouseEnter() {
    n.type === "submenu-trigger" && n.setActive();
  } }, u, p), [
    S,
    p,
    n
  ]), h = Ze(x, C);
  return o.useMemo(() => ({
    getItemProps: i,
    itemRef: h
  }), [i, h]);
}
var Le = /* @__PURE__ */ (function(e) {
  return e.checked = "data-checked", e.unchecked = "data-unchecked", e.disabled = "data-disabled", e.highlighted = "data-highlighted", e;
})({}), Ce = {
  checked(e) {
    return e ? { [Le.checked]: "" } : { [Le.unchecked]: "" };
  },
  ...Be
}, Hn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, id: g, label: d, nativeButton: c = !1, disabled: n = !1, closeOnClick: l = !1, checked: b, defaultChecked: v, onCheckedChange: x, style: p, ...C } = r, S = be({ label: d }), i = fe(!0), h = pe(g), { store: u } = z(), s = u.useState("isActive", S.index), D = u.useState("itemProps"), [N, t] = Ue({
    controlled: b,
    default: v ?? !1,
    name: "MenuCheckboxItem",
    state: "checked"
  }), { getItemProps: V, itemRef: R } = xe({
    closeOnClick: l,
    disabled: n,
    highlighted: s,
    id: h,
    store: u,
    nativeButton: c,
    nodeId: i?.context.nodeId,
    itemMetadata: ke
  }), A = o.useMemo(() => ({
    disabled: n,
    highlighted: s,
    checked: N
  }), [
    n,
    s,
    N
  ]);
  function I(P) {
    const O = oe(Se, P.nativeEvent, void 0, { preventUnmountOnClose() {
    } });
    x?.(!N, O), !O.isCanceled && t((H) => !H);
  }
  const M = Q("div", r, {
    state: A,
    stateAttributesMapping: Ce,
    props: [
      D,
      {
        role: "menuitemcheckbox",
        "aria-checked": N,
        onClick: I
      },
      C,
      V
    ],
    ref: [
      R,
      a,
      S.ref
    ]
  });
  return /* @__PURE__ */ U(_e.Provider, {
    value: A,
    children: M
  });
}), Gn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, style: g, keepMounted: d = !1, ...c } = r, n = Xt(), l = o.useRef(null), { transitionStatus: b, setMounted: v } = Ve(n.checked);
  return Ee({
    open: n.checked,
    ref: l,
    onComplete() {
      n.checked || v(!1);
    }
  }), Q("span", r, {
    state: {
      checked: n.checked,
      disabled: n.disabled,
      highlighted: n.highlighted,
      transitionStatus: b
    },
    ref: [a, l],
    stateAttributesMapping: Ce,
    props: {
      "aria-hidden": !0,
      ...c
    },
    enabled: d || n.checked
  });
}), Oe = /* @__PURE__ */ o.createContext(void 0);
function zt() {
  const e = o.useContext(Oe);
  if (e === void 0) throw new Error(J(31));
  return e;
}
var _n = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, style: g, ...d } = r, [c, n] = o.useState(void 0), l = Q("div", r, {
    ref: a,
    props: {
      role: "group",
      "aria-labelledby": c,
      ...d
    }
  });
  return /* @__PURE__ */ U(Oe.Provider, {
    value: n,
    children: l
  });
}), Kn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, style: g, id: d, ...c } = r, n = pe(d), l = zt();
  return he(() => (l(n), () => {
    l(void 0);
  }), [l, n]), Q("div", r, {
    ref: a,
    props: {
      id: n,
      role: "presentation",
      ...c
    }
  });
}), Yn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, id: g, label: d, nativeButton: c = !1, disabled: n = !1, closeOnClick: l = !0, style: b, ...v } = r, x = be({ label: d }), p = fe(!0), C = pe(g), { store: S } = z(), i = S.useState("isActive", x.index), h = S.useState("itemProps"), { getItemProps: u, itemRef: s } = xe({
    closeOnClick: l,
    disabled: n,
    highlighted: i,
    id: C,
    store: S,
    nativeButton: c,
    nodeId: p?.context.nodeId,
    itemMetadata: ke
  });
  return Q("div", r, {
    state: {
      disabled: n,
      highlighted: i
    },
    props: [
      h,
      v,
      u
    ],
    ref: [
      s,
      a,
      x.ref
    ]
  });
}), Zt = {
  ...Ct,
  ...Be
}, Wn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, style: g, finalFocus: d, ...c } = r, { store: n } = z(), { side: l, align: b } = fe(), v = $t(!0) != null, x = n.useState("open"), p = n.useState("transitionStatus"), C = n.useState("popupProps"), S = n.useState("mounted"), i = n.useState("instantType"), h = n.useState("activeTriggerElement"), u = n.useState("parent"), s = n.useState("lastOpenChangeReason"), D = n.useState("rootId"), N = n.useState("floatingRootContext"), t = n.useState("floatingTreeRoot"), V = n.useState("closeDelay"), R = n.useState("activeTriggerElement"), A = n.useState("hoverEnabled"), I = n.useState("disabled"), M = n.useState("openMethod"), P = u.type === "context-menu";
  Ee({
    open: x,
    ref: n.context.popupRef,
    onComplete() {
      x && n.context.onOpenChangeComplete?.(!0);
    }
  }), o.useEffect(() => {
    function w(Z) {
      n.setOpen(!1, oe(Z.reason, Z.domEvent));
    }
    return t.events.on("close", w), () => {
      t.events.off("close", w);
    };
  }, [t.events, n]), St(N, {
    enabled: A && !I && !P && u.type !== "menubar",
    closeDelay: V
  });
  const O = o.useCallback((w) => {
    n.set("popupElement", w);
  }, [n]), H = Q("div", r, {
    state: {
      transitionStatus: p,
      side: l,
      align: b,
      open: x,
      nested: u.type === "menu",
      instant: i
    },
    ref: [
      a,
      n.context.popupRef,
      O
    ],
    stateAttributesMapping: Zt,
    props: [
      C,
      { onKeyDown(w) {
        v && jt.has(w.key) && w.stopPropagation();
      } },
      Lt(p),
      c,
      { "data-rootownerid": D }
    ]
  });
  let W = u.type === void 0 || P;
  return (h || u.type === "menubar" && s !== "outside-press") && (W = !0), /* @__PURE__ */ U(wt, {
    context: N,
    openInteractionType: M,
    modal: P,
    disabled: !S,
    returnFocus: d === void 0 ? W : d,
    initialFocus: u.type !== "menu",
    restoreFocus: !0,
    externalTree: u.type !== "menubar" ? t : void 0,
    previousFocusableElement: R,
    nextFocusableElement: u.type === void 0 ? n.context.triggerFocusTargetRef : void 0,
    beforeContentFocusGuardRef: u.type === void 0 ? n.context.beforeContentFocusGuardRef : void 0,
    children: H
  });
}), Ke = /* @__PURE__ */ o.createContext(void 0);
function en() {
  const e = o.useContext(Ke);
  if (e === void 0) throw new Error(J(32));
  return e;
}
var $n = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { keepMounted: m = !1, ...y } = r, { store: g } = z();
  return g.useState("mounted") || m ? /* @__PURE__ */ U(Ke.Provider, {
    value: m,
    children: /* @__PURE__ */ U(mt, {
      ref: a,
      ...y
    })
  }) : null;
}), jn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { anchor: m, positionMethod: y = "absolute", className: g, render: d, side: c, align: n, sideOffset: l = 0, alignOffset: b = 0, collisionBoundary: v = "clipping-ancestors", collisionPadding: x = 5, arrowPadding: p = 5, sticky: C = !1, disableAnchorTracking: S = !1, collisionAvoidance: i = st, style: h, ...u } = r, { store: s } = z(), D = en(), N = Te(!0), t = s.useState("parent"), V = s.useState("floatingRootContext"), R = s.useState("floatingTreeRoot"), A = s.useState("mounted"), I = s.useState("open"), M = s.useState("modal"), P = s.useState("openMethod"), O = s.useState("activeTriggerElement"), H = s.useState("transitionStatus"), W = s.useState("positionerElement"), w = s.useState("instantType"), Z = s.useState("hasViewport"), E = s.useState("lastOpenChangeReason"), G = s.useState("floatingNodeId"), ie = s.useState("floatingParentNodeId"), le = V.useState("domReferenceElement"), X = o.useRef(null), _ = At(W, !1, !1);
  let ee = m, re = l, ce = b, se = n, ue = i;
  t.type === "context-menu" && (ee = m ?? t.context?.anchor, se = se ?? "start", !c && se !== "center" && (ce = r.alignOffset ?? 2, re = r.sideOffset ?? -5));
  let $ = c, te = se;
  t.type === "menu" ? ($ = $ ?? "inline-end", te = te ?? "start", ue = r.collisionAvoidance ?? ot) : t.type === "menubar" && ($ = $ ?? (t.context.orientation === "vertical" ? "inline-end" : "bottom"), te = te ?? "start");
  const ne = t.type === "context-menu", K = Dt({
    anchor: ee,
    floatingRootContext: V,
    positionMethod: N ? "fixed" : y,
    mounted: A,
    side: $,
    sideOffset: re,
    align: te,
    alignOffset: ce,
    arrowPadding: ne ? 0 : p,
    collisionBoundary: v,
    collisionPadding: x,
    sticky: C,
    nodeId: G,
    keepMounted: D,
    disableAnchorTracking: S,
    collisionAvoidance: ue,
    shiftCrossAxis: ne && !("side" in ue && ue.side === "flip"),
    externalTree: R,
    adaptiveOrigin: Z ? Ft : void 0
  });
  o.useEffect(() => {
    function F(T) {
      T.open && (T.parentNodeId === G && s.set("hoverEnabled", !1), T.nodeId !== G && T.parentNodeId === s.select("floatingParentNodeId") && s.setOpen(!1, oe(Ie)));
    }
    return R.events.on("menuopenchange", F), () => {
      R.events.off("menuopenchange", F);
    };
  }, [
    s,
    R.events,
    G
  ]), o.useEffect(() => {
    if (s.select("floatingParentNodeId") == null) return;
    function F(T) {
      if (T.open || T.nodeId !== s.select("floatingParentNodeId")) return;
      const q = T.reason ?? "sibling-open";
      s.setOpen(!1, oe(q));
    }
    return R.events.on("menuopenchange", F), () => {
      R.events.off("menuopenchange", F);
    };
  }, [R.events, s]);
  const j = Me();
  o.useEffect(() => {
    I || j.clear();
  }, [I, j]), o.useEffect(() => {
    function F(T) {
      if (!(!I || T.nodeId !== s.select("floatingParentNodeId")))
        if (T.target && O && O !== T.target) {
          const q = s.select("closeDelay");
          q > 0 ? j.isStarted() || j.start(q, () => {
            s.setOpen(!1, oe(Ie));
          }) : s.setOpen(!1, oe(Ie));
        } else j.clear();
    }
    return R.events.on("itemhover", F), () => {
      R.events.off("itemhover", F);
    };
  }, [
    R.events,
    I,
    O,
    s,
    j
  ]), o.useEffect(() => {
    const F = {
      open: I,
      nodeId: G,
      parentNodeId: ie,
      reason: s.select("lastOpenChangeReason")
    };
    R.events.emit("menuopenchange", F);
  }, [
    R.events,
    I,
    s,
    G,
    ie
  ]), he(() => {
    const F = le, T = X.current;
    if (F && (X.current = F), T && F && F !== T) {
      s.set("instantType", void 0);
      const q = new AbortController();
      return _(() => {
        s.set("instantType", "trigger-change");
      }, q.signal), () => {
        q.abort();
      };
    }
  }, [
    le,
    _,
    s
  ]);
  const ge = {
    open: I,
    side: K.side,
    align: K.align,
    anchorHidden: K.anchorHidden,
    nested: t.type === "menu",
    instant: w
  }, de = t.type === "menubar" && t.context.modal;
  Wt(I && (de || M && E !== "trigger-hover"), P === "touch", W, O);
  const Re = Ut(r, ge, {
    styles: K.positionerStyles,
    transitionStatus: H,
    props: u,
    refs: [a, s.useStateSetter("positionerElement")],
    hidden: !A,
    inert: !I
  }), ye = A && t.type !== "menu" && (t.type !== "menubar" && M && E !== "trigger-hover" || t.type === "menubar" && t.context.modal);
  let Y = null;
  return t.type === "menubar" ? Y = t.context.contentElement : t.type === void 0 && (Y = O), /* @__PURE__ */ Jt(He.Provider, {
    value: K,
    children: [ye && /* @__PURE__ */ U(Ot, {
      ref: t.type === "context-menu" || t.type === "nested-context-menu" ? t.context.internalBackdropRef : null,
      inert: _t(!I),
      cutout: Y
    }), /* @__PURE__ */ U(tt, {
      id: G,
      children: /* @__PURE__ */ U(Kt, {
        elementsRef: s.context.itemDomElements,
        labelsRef: s.context.itemLabels,
        children: Re
      })
    })]
  });
}), Ye = /* @__PURE__ */ o.createContext(void 0);
function tn() {
  const e = o.useContext(Ye);
  if (e === void 0) throw new Error(J(34));
  return e;
}
var Jn = /* @__PURE__ */ o.memo(/* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, value: g, defaultValue: d, onValueChange: c, disabled: n = !1, style: l, "aria-labelledby": b, ...v } = r, [x, p] = o.useState(void 0), [C, S] = Ue({
    controlled: g,
    default: d,
    name: "MenuRadioGroup"
  }), i = De((s, D) => {
    c?.(s, D), !D.isCanceled && S(s);
  }), h = Q("div", r, {
    state: { disabled: n },
    ref: a,
    props: {
      role: "group",
      "aria-labelledby": b ?? x,
      "aria-disabled": n || void 0,
      ...v
    }
  }), u = o.useMemo(() => ({
    value: C,
    setValue: i,
    disabled: n
  }), [
    C,
    i,
    n
  ]);
  return /* @__PURE__ */ U(Oe.Provider, {
    value: p,
    children: /* @__PURE__ */ U(Ye.Provider, {
      value: u,
      children: h
    })
  });
})), We = /* @__PURE__ */ o.createContext(void 0);
function nn() {
  const e = o.useContext(We);
  if (e === void 0) throw new Error(J(35));
  return e;
}
var Qn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, id: g, label: d, nativeButton: c = !1, disabled: n = !1, closeOnClick: l = !1, value: b, style: v, ...x } = r, p = be({ label: d }), C = fe(!0), S = pe(g), { store: i } = z(), h = i.useState("isActive", p.index), u = i.useState("itemProps"), { value: s, setValue: D, disabled: N } = tn(), t = N || n, V = s === b, { getItemProps: R, itemRef: A } = xe({
    closeOnClick: l,
    disabled: t,
    highlighted: h,
    id: S,
    store: i,
    nativeButton: c,
    nodeId: C?.context.nodeId,
    itemMetadata: ke
  }), I = o.useMemo(() => ({
    disabled: t,
    highlighted: h,
    checked: V
  }), [
    t,
    h,
    V
  ]);
  function M(O) {
    D(b, oe(Se, O.nativeEvent, void 0, { preventUnmountOnClose() {
    } }));
  }
  const P = Q("div", r, {
    state: I,
    stateAttributesMapping: Ce,
    props: [
      u,
      {
        role: "menuitemradio",
        "aria-checked": V,
        onClick: M
      },
      x,
      R
    ],
    ref: [
      A,
      a,
      p.ref
    ]
  });
  return /* @__PURE__ */ U(We.Provider, {
    value: I,
    children: P
  });
}), Xn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, style: g, keepMounted: d = !1, ...c } = r, n = nn(), l = o.useRef(null), { transitionStatus: b, setMounted: v } = Ve(n.checked);
  return Ee({
    open: n.checked,
    ref: l,
    onComplete() {
      n.checked || v(!1);
    }
  }), Q("span", r, {
    state: {
      checked: n.checked,
      disabled: n.disabled,
      highlighted: n.highlighted,
      transitionStatus: b
    },
    stateAttributesMapping: Ce,
    ref: [a, l],
    props: {
      "aria-hidden": !0,
      ...c
    },
    enabled: d || n.checked
  });
}), on = /* @__PURE__ */ o.createContext(null);
function rn(e) {
  const r = o.useContext(on);
  if (r === null && !e) throw new Error(J(5));
  return r;
}
var sn = {
  ...Vt,
  disabled: k((e) => e.parent.type === "menubar" && e.parent.context.disabled || e.disabled),
  modal: k((e) => (e.parent.type === void 0 || e.parent.type === "context-menu") && (e.modal ?? !0)),
  openMethod: k((e) => e.openMethod),
  allowMouseEnter: k((e) => e.allowMouseEnter),
  highlightItemOnHover: k((e) => e.highlightItemOnHover),
  stickIfOpen: k((e) => e.stickIfOpen),
  parent: k((e) => e.parent),
  rootId: k((e) => e.parent.type === "menu" ? e.parent.store.select("rootId") : e.parent.type !== void 0 ? e.parent.context.rootId : e.rootId),
  activeIndex: k((e) => e.activeIndex),
  isActive: k((e, r) => e.activeIndex === r),
  hoverEnabled: k((e) => e.hoverEnabled),
  instantType: k((e) => e.instantType),
  lastOpenChangeReason: k((e) => e.openChangeReason),
  floatingTreeRoot: k((e) => e.parent.type === "menu" ? e.parent.store.select("floatingTreeRoot") : e.floatingTreeRoot),
  floatingNodeId: k((e) => e.floatingNodeId),
  floatingParentNodeId: k((e) => e.floatingParentNodeId),
  itemProps: k((e) => e.itemProps),
  closeDelay: k((e) => e.closeDelay),
  hasViewport: k((e) => e.hasViewport),
  keyboardEventRelay: k((e) => {
    if (e.keyboardEventRelay) return e.keyboardEventRelay;
    if (e.parent.type === "menu") return e.parent.store.select("keyboardEventRelay");
  })
}, an = class $e extends ut {
  constructor(r) {
    super({
      ...ln(),
      ...r
    }, {
      positionerRef: /* @__PURE__ */ o.createRef(),
      popupRef: /* @__PURE__ */ o.createRef(),
      typingRef: { current: !1 },
      itemDomElements: { current: [] },
      itemLabels: { current: [] },
      allowMouseUpTriggerRef: { current: !1 },
      triggerFocusTargetRef: /* @__PURE__ */ o.createRef(),
      beforeContentFocusGuardRef: /* @__PURE__ */ o.createRef(),
      onOpenChangeComplete: void 0,
      triggerElements: new bt()
    }, sn), this.unsubscribeParentListener = this.observe("parent", (a) => {
      if (this.unsubscribeParentListener?.(), a.type === "menu") {
        let m = a.store.select("rootId"), y = a.store.select("floatingTreeRoot"), g = a.store.select("keyboardEventRelay");
        this.unsubscribeParentListener = a.store.subscribe(() => {
          const d = a.store.select("rootId"), c = a.store.select("floatingTreeRoot"), n = a.store.select("keyboardEventRelay");
          m === d && y === c && g === n || (m = d, y = c, g = n, this.notifyAll());
        }), this.context.allowMouseUpTriggerRef = a.store.context.allowMouseUpTriggerRef;
        return;
      }
      a.type !== void 0 && (this.context.allowMouseUpTriggerRef = a.context.allowMouseUpTriggerRef), this.unsubscribeParentListener = null;
    });
  }
  setOpen(r, a) {
    this.state.floatingRootContext.context.events.emit("setOpen", {
      open: r,
      eventDetails: a
    });
  }
  static useStore(r, a) {
    const m = qe(() => new $e(a)).current;
    return r ?? m;
  }
  unsubscribeParentListener = null;
};
function ln() {
  return {
    ...Bt(),
    disabled: !1,
    modal: !0,
    openMethod: null,
    allowMouseEnter: !1,
    highlightItemOnHover: !0,
    stickIfOpen: !0,
    parent: { type: void 0 },
    rootId: void 0,
    activeIndex: null,
    hoverEnabled: !0,
    instantType: void 0,
    openChangeReason: null,
    floatingTreeRoot: new rt(),
    floatingNodeId: void 0,
    floatingParentNodeId: null,
    itemProps: Pe,
    keyboardEventRelay: void 0,
    closeDelay: 0,
    hasViewport: !1
  };
}
var je = /* @__PURE__ */ o.createContext(void 0);
function Je() {
  return o.useContext(je);
}
var un = at(function(r) {
  const { children: a, open: m, onOpenChange: y, onOpenChangeComplete: g, defaultOpen: d = !1, disabled: c = !1, modal: n, loopFocus: l = !0, orientation: b = "vertical", actionsRef: v, closeParentOnEsc: x = !1, handle: p, triggerId: C, defaultTriggerId: S = null, highlightItemOnHover: i = !0 } = r, h = Te(!0), u = z(!0), s = rn(!0), D = Je(), N = o.useMemo(() => D && u ? {
    type: "menu",
    store: u.store
  } : s ? {
    type: "menubar",
    context: s
  } : h && !u ? {
    type: "context-menu",
    context: h
  } : { type: void 0 }, [
    h,
    u,
    s,
    D
  ]), t = an.useStore(p?.store, {
    open: d,
    openProp: m,
    activeTriggerId: S,
    triggerIdProp: C,
    parent: N
  });
  xt(t, m, d, S), t.useControlledProp("openProp", m), t.useControlledProp("triggerIdProp", C), t.useContextCallback("onOpenChangeComplete", g);
  const V = Fe(), R = Fe(), A = t.useState("floatingTreeRoot"), I = lt(A), M = nt(), P = t.useState("open"), O = t.useState("activeTriggerElement"), H = t.useState("positionerElement"), W = t.useState("hoverEnabled"), w = t.useState("disabled"), Z = t.useState("lastOpenChangeReason"), E = t.useState("parent"), G = t.useState("activeIndex"), ie = t.useState("payload"), le = t.useState("floatingParentNodeId"), X = o.useRef(null), _ = o.useRef(E.type !== "context-menu"), ee = Me(), re = o.useRef(!0), ce = Me(), se = le != null, { openMethod: ue, triggerProps: $ } = Nt(P);
  t.useSyncedValues({
    disabled: c,
    highlightItemOnHover: i,
    modal: E.type === void 0 ? n : void 0,
    openMethod: ue,
    rootId: V
  }), ft(t);
  const { forceUnmount: te } = ht(P, t, () => {
    t.update({
      allowMouseEnter: !1,
      stickIfOpen: !0
    });
  });
  he(() => {
    h && !u ? t.update({
      parent: {
        type: "context-menu",
        context: h
      },
      floatingNodeId: I,
      floatingParentNodeId: M
    }) : u && t.update({
      floatingNodeId: I,
      floatingParentNodeId: M
    });
  }, [
    h,
    u,
    I,
    M,
    t
  ]), o.useEffect(() => {
    if (P || (X.current = null), E.type === "context-menu") {
      if (!P) {
        ee.clear(), _.current = !1;
        return;
      }
      ee.start(500, () => {
        _.current = !0;
      });
    }
  }, [
    ee,
    P,
    E.type
  ]), he(() => {
    !P && !W && t.set("hoverEnabled", !0);
  }, [
    P,
    W,
    t
  ]);
  const ne = De((f, L) => {
    const B = L.reason;
    if (P === f && L.trigger === O && Z === B) return;
    const Qe = vt(L);
    if (!f && L.trigger == null && (L.trigger = O ?? void 0), y?.(f, L), L.isCanceled) return;
    t.state.floatingRootContext.dispatchOpenChange(f, L);
    const me = L.event;
    if (f === !1 && me?.type === "click" && me.pointerType === "touch" && !re.current) return;
    f && B === "trigger-focus" ? (re.current = !1, ce.start(300, () => {
      re.current = !0;
    })) : (re.current = !0, ce.clear());
    const Ne = (B === "trigger-press" || B === "item-press") && me.detail === 0 && me?.isTrusted, Xe = !f && (B === "escape-key" || B == null), Ae = {
      open: f,
      openChangeReason: B
    };
    X.current = L.event ?? null, pt(Ae, f, L.trigger, Qe()), t.update(Ae), E.type === "menubar" && (B === "trigger-focus" || B === "focus-out" || B === "trigger-hover" || B === "list-navigation" || B === "sibling-open") ? t.set("instantType", "group") : Ne || Xe ? t.set("instantType", Ne ? "click" : "dismiss") : t.set("instantType", void 0);
  }), K = dt({
    popupStore: t,
    floatingId: R,
    nested: M != null,
    onOpenChange: ne
  }), j = K.context.events;
  o.useEffect(() => {
    const f = ({ open: L, eventDetails: B }) => ne(L, B);
    return j.on("setOpen", f), () => {
      j?.off("setOpen", f);
    };
  }, [j, ne]);
  const ge = o.useCallback(() => {
    t.setOpen(!1, oe(Tt));
  }, [t]);
  o.useImperativeHandle(v, () => ({
    unmount: te,
    close: ge
  }), [te, ge]);
  let de;
  E.type === "context-menu" && (de = E.context), o.useImperativeHandle(de?.positionerRef, () => H, [H]), o.useImperativeHandle(de?.actionsRef, () => ({ setOpen: ne }), [ne]);
  const ae = it(K, {
    enabled: !w,
    bubbles: { escapeKey: x && E.type === "menu" },
    outsidePress() {
      return E.type !== "context-menu" || X.current?.type === "contextmenu" ? !0 : _.current;
    },
    externalTree: se ? A : void 0
  }), Re = Yt(), ye = o.useCallback((f) => {
    t.select("activeIndex") !== f && t.set("activeIndex", f);
  }, [t]), Y = Ht(K, {
    enabled: !w,
    listRef: t.context.itemDomElements,
    activeIndex: G,
    nested: E.type !== void 0,
    loopFocus: l,
    orientation: b,
    parentOrientation: E.type === "menubar" ? E.context.orientation : void 0,
    rtl: Re === "rtl",
    disabledIndices: ze,
    onNavigate: ye,
    openOnArrowKeyDown: E.type !== "context-menu",
    externalTree: se ? A : void 0,
    focusItemOnHover: i
  }), F = o.useCallback((f) => {
    t.context.typingRef.current = f;
  }, [t]), T = Gt(K, {
    enabled: !w,
    listRef: t.context.itemLabels,
    elementsRef: t.context.itemDomElements,
    activeIndex: G,
    resetMs: 500,
    onMatch: (f) => {
      P && f !== G && t.set("activeIndex", f);
    },
    onTyping: F
  });
  gt(t, {
    floatingRootContext: K,
    activeTriggerProps: o.useMemo(() => {
      const f = ve(T.reference, Y.reference, ae.reference, { onMouseMove() {
        t.set("allowMouseEnter", !0);
      } }, $);
      return f["aria-haspopup"] = "menu", f["aria-expanded"] = P, f;
    }, [
      t,
      T.reference,
      Y.reference,
      ae.reference,
      $,
      P
    ]),
    inactiveTriggerProps: o.useMemo(() => {
      const f = ve(Y.trigger, ae.trigger, $);
      return f["aria-haspopup"] = "menu", f["aria-expanded"] = !1, f;
    }, [
      Y.trigger,
      ae.trigger,
      $
    ]),
    popupProps: o.useMemo(() => ve(Rt, {
      id: R,
      role: "menu",
      "aria-labelledby": O?.id,
      onMouseMove() {
        t.set("allowMouseEnter", !0), E.type === "menu" && t.set("hoverEnabled", !1);
      },
      onClick() {
        t.select("hoverEnabled") && t.set("hoverEnabled", !1);
      },
      onKeyDown(f) {
        const L = t.select("keyboardEventRelay");
        L && !f.isPropagationStopped() && L(f);
      }
    }, T.floating, Y.floating, ae.floating), [
      O,
      R,
      E.type,
      t,
      T.floating,
      Y.floating,
      ae.floating
    ]),
    itemProps: Y.item ?? Pe
  });
  const q = o.useMemo(() => ({
    store: t,
    parent: N
  }), [t, N]), we = /* @__PURE__ */ U(Ge.Provider, {
    value: q,
    children: typeof a == "function" ? a({ payload: ie }) : a
  });
  return E.type === void 0 || E.type === "context-menu" ? /* @__PURE__ */ U(yt, {
    externalTree: A,
    children: we
  }) : we;
});
function qn(e) {
  const r = z().store, a = o.useMemo(() => ({ parentMenu: r }), [r]);
  return /* @__PURE__ */ U(je.Provider, {
    value: a,
    children: /* @__PURE__ */ U(un, { ...e })
  });
}
var zn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, style: g, label: d, id: c, nativeButton: n = !1, openOnHover: l = !0, delay: b = 100, closeDelay: v = 0, disabled: x = !1, ...p } = r, C = be({ label: d }), S = fe(), { store: i } = z(), h = pe(c), u = i.useState("open"), s = i.useState("floatingRootContext"), D = i.useState("floatingTreeRoot"), N = i.useState("triggerPopupId", h), t = It(h, i), V = o.useCallback((_) => {
    const ee = t(_);
    return _ !== null && i.select("open") && i.select("activeTriggerId") == null && i.update({
      activeTriggerId: h,
      activeTriggerElement: _,
      closeDelay: v
    }), ee;
  }, [
    t,
    v,
    i,
    h
  ]), R = o.useRef(null), A = o.useCallback((_) => {
    R.current = _, i.set("activeTriggerElement", _);
  }, [i]), I = Je();
  if (!I?.parentMenu) throw new Error(J(37));
  i.useSyncedValue("closeDelay", v);
  const M = I.parentMenu, P = i.useState("disabled"), O = M.useState("disabled"), H = x || P || O, W = M.useState("itemProps"), w = M.useState("isActive", C.index), Z = o.useMemo(() => ({
    type: "submenu-trigger",
    setActive() {
      M.select("highlightItemOnHover") && M.set("activeIndex", C.index);
    }
  }), [M, C.index]), { getItemProps: E, itemRef: G } = xe({
    closeOnClick: !1,
    disabled: H,
    highlighted: w,
    id: h,
    store: i,
    typingRef: M.context.typingRef,
    nativeButton: n,
    itemMetadata: Z,
    nodeId: S?.context.nodeId
  }), ie = Pt(s, {
    enabled: i.useState("hoverEnabled") && l && !H,
    handleClose: Et({ blockPointerEvents: !0 }),
    mouseOnly: !0,
    move: !0,
    restMs: b,
    delay: {
      open: b,
      close: v
    },
    shouldOpen: b > 0 ? () => M.select("allowMouseEnter") : void 0,
    triggerElementRef: R,
    externalTree: D,
    isClosing: () => i.select("transitionStatus") === "ending"
  }), le = kt(s, {
    enabled: !H,
    event: "mousedown",
    toggle: !l,
    ignoreMouse: l,
    stickIfOpen: !1
  }).reference ?? Pe, X = i.useState("triggerProps", !0);
  return delete X.id, Q("div", r, {
    state: {
      disabled: H,
      highlighted: w,
      open: u
    },
    stateAttributesMapping: ct,
    props: [
      le,
      ie,
      X,
      W,
      {
        "aria-controls": N,
        tabIndex: u || w ? 0 : -1,
        onBlur() {
          w && M.set("activeIndex", null);
        }
      },
      p,
      E
    ],
    ref: [
      a,
      C.ref,
      G,
      V,
      A
    ]
  });
});
export {
  z as _,
  Xn as a,
  jn as c,
  Yn as d,
  Kn as f,
  Te as g,
  Hn as h,
  rn as i,
  $n as l,
  Gn as m,
  qn as n,
  Qn as o,
  _n as p,
  un as r,
  Jn as s,
  zn as t,
  Wn as u
};

//# sourceMappingURL=MenuSubmenuTrigger.js.map