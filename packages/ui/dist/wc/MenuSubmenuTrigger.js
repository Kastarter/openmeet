import { a as $e } from "./rolldown-runtime.js";
import { i as ze, t as Ze } from "./vendor/react.js";
import { n as De, t as he } from "./useIsoLayoutEffect.js";
import { c as J, d as et, i as Pe, r as tt, s as nt, t as Q, u as ve } from "./useRenderElement.js";
import { t as ot } from "./useButton.js";
import { C as rt, E as st, F as at, O as it, P as lt, Q as ut, S as ct, T as dt, Y as pt, a as ft, b as gt, d as mt, et as k, f as vt, h as ht, k as xt, l as bt, m as Ct, o as Rt, p as yt, r as It, s as Mt, w as Pt, y as St } from "./popupStateMapping.js";
import { t as je } from "./useControlled.js";
import { n as Me } from "./useTimeout.js";
import { L as Et } from "./composite.js";
import { n as Tt, r as kt, t as Ot } from "./safePolygon.js";
import { l as wt, m as Se, t as oe, x as Ie } from "./createBaseUIEventDetails.js";
import { a as Nt, n as At, o as Ft, r as Lt } from "./useScrollLock.js";
import { n as Fe, t as pe } from "./useBaseUiId.js";
import { a as Ue, i as Ve, n as Dt, t as Ee } from "./useOpenChangeComplete.js";
import { i as jt, n as Ut, r as Vt, t as _t } from "./usePositioner.js";
import { r as Bt, t as Ht } from "./store.js";
import { n as Gt, t as Kt } from "./useTypeahead.js";
import { t as Yt } from "./inertValue.js";
import { n as xe } from "./useCompositeListItem.js";
import { t as Wt } from "./CompositeList.js";
import { n as qt } from "./DirectionContext.js";
import { t as Jt } from "./useAnchoredPopupScrollLock.js";
import { t as Qt } from "./ToolbarRootContext.js";
import { o as Xt } from "./composite2.js";
var o = /* @__PURE__ */ $e(ze(), 1), _e = /* @__PURE__ */ o.createContext(void 0);
function fe(e) {
  const r = o.useContext(_e);
  if (r === void 0 && !e) throw new Error(J(33));
  return r;
}
var Be = /* @__PURE__ */ o.createContext(void 0);
function z(e) {
  const r = o.useContext(Be);
  if (r === void 0 && !e) throw new Error(J(36));
  return r;
}
var $t = /* @__PURE__ */ o.createContext(void 0);
function Te(e = !0) {
  const r = o.useContext($t);
  if (r === void 0 && !e) throw new Error(J(25));
  return r;
}
var He = /* @__PURE__ */ o.createContext(void 0);
function zt() {
  const e = o.useContext(He);
  if (e === void 0) throw new Error(J(30));
  return e;
}
function Zt(e) {
  const { closeOnClick: r, highlighted: a, id: m, nodeId: y, store: g, typingRef: d, itemRef: c, itemMetadata: n } = e, { events: l } = g.useState("floatingTreeRoot"), x = g.useState("open"), v = Te(!0), b = v !== void 0;
  return o.useMemo(() => ({
    id: m,
    role: "menuitem",
    tabIndex: x && a ? 0 : -1,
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
        if (v.initialCursorPointRef.current = null, b && C && Math.abs(p.clientX - C.x) <= 1 && Math.abs(p.clientY - C.y) <= 1 || b && !Et && p.button === 2) return;
      }
      c.current && g.context.allowMouseUpTriggerRef.current && (!b || p.button === 2) && (!n || n.type === "regular-item") && c.current.click();
    }
  }), [
    r,
    a,
    m,
    l,
    y,
    x,
    g,
    d,
    c,
    v,
    b,
    n
  ]);
}
var ke = { type: "regular-item" };
function be(e) {
  const { closeOnClick: r, disabled: a = !1, highlighted: m, id: y, store: g, typingRef: d = g.context.typingRef, nativeButton: c, itemMetadata: n, nodeId: l } = e, x = g.useState("disabled"), v = a || x, b = o.useRef(null), { getButtonProps: p, buttonRef: C } = ot({
    disabled: v,
    focusableWhenDisabled: !0,
    native: c,
    composite: !0
  }), S = Zt({
    closeOnClick: r,
    highlighted: m,
    id: y,
    nodeId: l,
    store: g,
    typingRef: d,
    itemRef: b,
    itemMetadata: n
  }), i = o.useCallback((u) => ve(S, { onMouseEnter() {
    n.type === "submenu-trigger" && n.setActive();
  } }, u, p), [
    S,
    p,
    n
  ]), h = nt(b, C);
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
  ...Ve
}, D = Ze(), Gn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, id: g, label: d, nativeButton: c = !1, disabled: n = !1, closeOnClick: l = !1, checked: x, defaultChecked: v, onCheckedChange: b, style: p, ...C } = r, S = xe({ label: d }), i = fe(!0), h = pe(g), { store: u } = z(), s = u.useState("isActive", S.index), j = u.useState("itemProps"), [N, t] = je({
    controlled: x,
    default: v ?? !1,
    name: "MenuCheckboxItem",
    state: "checked"
  }), { getItemProps: U, itemRef: R } = be({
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
    b?.(!N, O), !O.isCanceled && t((_) => !_);
  }
  const M = Q("div", r, {
    state: A,
    stateAttributesMapping: Ce,
    props: [
      j,
      {
        role: "menuitemcheckbox",
        "aria-checked": N,
        onClick: I
      },
      C,
      U
    ],
    ref: [
      R,
      a,
      S.ref
    ]
  });
  return /* @__PURE__ */ (0, D.jsx)(He.Provider, {
    value: A,
    children: M
  });
}), Kn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, style: g, keepMounted: d = !1, ...c } = r, n = zt(), l = o.useRef(null), { transitionStatus: x, setMounted: v } = Ue(n.checked);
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
      transitionStatus: x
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
function en() {
  const e = o.useContext(Oe);
  if (e === void 0) throw new Error(J(31));
  return e;
}
var Yn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, style: g, ...d } = r, [c, n] = o.useState(void 0), l = Q("div", r, {
    ref: a,
    props: {
      role: "group",
      "aria-labelledby": c,
      ...d
    }
  });
  return /* @__PURE__ */ (0, D.jsx)(Oe.Provider, {
    value: n,
    children: l
  });
}), Wn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, style: g, id: d, ...c } = r, n = pe(d), l = en();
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
}), qn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, id: g, label: d, nativeButton: c = !1, disabled: n = !1, closeOnClick: l = !0, style: x, ...v } = r, b = xe({ label: d }), p = fe(!0), C = pe(g), { store: S } = z(), i = S.useState("isActive", b.index), h = S.useState("itemProps"), { getItemProps: u, itemRef: s } = be({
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
      b.ref
    ]
  });
}), tn = {
  ...It,
  ...Ve
}, Jn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, style: g, finalFocus: d, ...c } = r, { store: n } = z(), { side: l, align: x } = fe(), v = Qt(!0) != null, b = n.useState("open"), p = n.useState("transitionStatus"), C = n.useState("popupProps"), S = n.useState("mounted"), i = n.useState("instantType"), h = n.useState("activeTriggerElement"), u = n.useState("parent"), s = n.useState("lastOpenChangeReason"), j = n.useState("rootId"), N = n.useState("floatingRootContext"), t = n.useState("floatingTreeRoot"), U = n.useState("closeDelay"), R = n.useState("activeTriggerElement"), A = n.useState("hoverEnabled"), I = n.useState("disabled"), M = n.useState("openMethod"), P = u.type === "context-menu";
  Ee({
    open: b,
    ref: n.context.popupRef,
    onComplete() {
      b && n.context.onOpenChangeComplete?.(!0);
    }
  }), o.useEffect(() => {
    function w(Z) {
      n.setOpen(!1, oe(Z.reason, Z.domEvent));
    }
    return t.events.on("close", w), () => {
      t.events.off("close", w);
    };
  }, [t.events, n]), kt(N, {
    enabled: A && !I && !P && u.type !== "menubar",
    closeDelay: U
  });
  const O = o.useCallback((w) => {
    n.set("popupElement", w);
  }, [n]), _ = Q("div", r, {
    state: {
      transitionStatus: p,
      side: l,
      align: x,
      open: b,
      nested: u.type === "menu",
      instant: i
    },
    ref: [
      a,
      n.context.popupRef,
      O
    ],
    stateAttributesMapping: tn,
    props: [
      C,
      { onKeyDown(w) {
        v && Xt.has(w.key) && w.stopPropagation();
      } },
      Ut(p),
      c,
      { "data-rootownerid": j }
    ]
  });
  let Y = u.type === void 0 || P;
  return (h || u.type === "menubar" && s !== "outside-press") && (Y = !0), /* @__PURE__ */ (0, D.jsx)(Ft, {
    context: N,
    openInteractionType: M,
    modal: P,
    disabled: !S,
    returnFocus: d === void 0 ? Y : d,
    initialFocus: u.type !== "menu",
    restoreFocus: !0,
    externalTree: u.type !== "menubar" ? t : void 0,
    previousFocusableElement: R,
    nextFocusableElement: u.type === void 0 ? n.context.triggerFocusTargetRef : void 0,
    beforeContentFocusGuardRef: u.type === void 0 ? n.context.beforeContentFocusGuardRef : void 0,
    children: _
  });
}), Ge = /* @__PURE__ */ o.createContext(void 0);
function nn() {
  const e = o.useContext(Ge);
  if (e === void 0) throw new Error(J(32));
  return e;
}
var Qn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { keepMounted: m = !1, ...y } = r, { store: g } = z();
  return g.useState("mounted") || m ? /* @__PURE__ */ (0, D.jsx)(Ge.Provider, {
    value: m,
    children: /* @__PURE__ */ (0, D.jsx)(xt, {
      ref: a,
      ...y
    })
  }) : null;
}), Xn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { anchor: m, positionMethod: y = "absolute", className: g, render: d, side: c, align: n, sideOffset: l = 0, alignOffset: x = 0, collisionBoundary: v = "clipping-ancestors", collisionPadding: b = 5, arrowPadding: p = 5, sticky: C = !1, disableAnchorTracking: S = !1, collisionAvoidance: i = lt, style: h, ...u } = r, { store: s } = z(), j = nn(), N = Te(!0), t = s.useState("parent"), U = s.useState("floatingRootContext"), R = s.useState("floatingTreeRoot"), A = s.useState("mounted"), I = s.useState("open"), M = s.useState("modal"), P = s.useState("openMethod"), O = s.useState("activeTriggerElement"), _ = s.useState("transitionStatus"), Y = s.useState("positionerElement"), w = s.useState("instantType"), Z = s.useState("hasViewport"), E = s.useState("lastOpenChangeReason"), B = s.useState("floatingNodeId"), ie = s.useState("floatingParentNodeId"), le = U.useState("domReferenceElement"), X = o.useRef(null), H = Dt(Y, !1, !1);
  let ee = m, re = l, ce = x, se = n, ue = i;
  t.type === "context-menu" && (ee = m ?? t.context?.anchor, se = se ?? "start", !c && se !== "center" && (ce = r.alignOffset ?? 2, re = r.sideOffset ?? -5));
  let W = c, te = se;
  t.type === "menu" ? (W = W ?? "inline-end", te = te ?? "start", ue = r.collisionAvoidance ?? at) : t.type === "menubar" && (W = W ?? (t.context.orientation === "vertical" ? "inline-end" : "bottom"), te = te ?? "start");
  const ne = t.type === "context-menu", G = Vt({
    anchor: ee,
    floatingRootContext: U,
    positionMethod: N ? "fixed" : y,
    mounted: A,
    side: W,
    sideOffset: re,
    align: te,
    alignOffset: ce,
    arrowPadding: ne ? 0 : p,
    collisionBoundary: v,
    collisionPadding: b,
    sticky: C,
    nodeId: B,
    keepMounted: j,
    disableAnchorTracking: S,
    collisionAvoidance: ue,
    shiftCrossAxis: ne && !("side" in ue && ue.side === "flip"),
    externalTree: R,
    adaptiveOrigin: Z ? jt : void 0
  });
  o.useEffect(() => {
    function F(T) {
      T.open && (T.parentNodeId === B && s.set("hoverEnabled", !1), T.nodeId !== B && T.parentNodeId === s.select("floatingParentNodeId") && s.setOpen(!1, oe(Ie)));
    }
    return R.events.on("menuopenchange", F), () => {
      R.events.off("menuopenchange", F);
    };
  }, [
    s,
    R.events,
    B
  ]), o.useEffect(() => {
    if (s.select("floatingParentNodeId") == null) return;
    function F(T) {
      if (T.open || T.nodeId !== s.select("floatingParentNodeId")) return;
      const $ = T.reason ?? "sibling-open";
      s.setOpen(!1, oe($));
    }
    return R.events.on("menuopenchange", F), () => {
      R.events.off("menuopenchange", F);
    };
  }, [R.events, s]);
  const q = Me();
  o.useEffect(() => {
    I || q.clear();
  }, [I, q]), o.useEffect(() => {
    function F(T) {
      if (!(!I || T.nodeId !== s.select("floatingParentNodeId")))
        if (T.target && O && O !== T.target) {
          const $ = s.select("closeDelay");
          $ > 0 ? q.isStarted() || q.start($, () => {
            s.setOpen(!1, oe(Ie));
          }) : s.setOpen(!1, oe(Ie));
        } else q.clear();
    }
    return R.events.on("itemhover", F), () => {
      R.events.off("itemhover", F);
    };
  }, [
    R.events,
    I,
    O,
    s,
    q
  ]), o.useEffect(() => {
    const F = {
      open: I,
      nodeId: B,
      parentNodeId: ie,
      reason: s.select("lastOpenChangeReason")
    };
    R.events.emit("menuopenchange", F);
  }, [
    R.events,
    I,
    s,
    B,
    ie
  ]), he(() => {
    const F = le, T = X.current;
    if (F && (X.current = F), T && F && F !== T) {
      s.set("instantType", void 0);
      const $ = new AbortController();
      return H(() => {
        s.set("instantType", "trigger-change");
      }, $.signal), () => {
        $.abort();
      };
    }
  }, [
    le,
    H,
    s
  ]);
  const ge = {
    open: I,
    side: G.side,
    align: G.align,
    anchorHidden: G.anchorHidden,
    nested: t.type === "menu",
    instant: w
  }, de = t.type === "menubar" && t.context.modal;
  Jt(I && (de || M && E !== "trigger-hover"), P === "touch", Y, O);
  const Re = _t(r, ge, {
    styles: G.positionerStyles,
    transitionStatus: _,
    props: u,
    refs: [a, s.useStateSetter("positionerElement")],
    hidden: !A,
    inert: !I
  }), ye = A && t.type !== "menu" && (t.type !== "menubar" && M && E !== "trigger-hover" || t.type === "menubar" && t.context.modal);
  let K = null;
  return t.type === "menubar" ? K = t.context.contentElement : t.type === void 0 && (K = O), /* @__PURE__ */ (0, D.jsxs)(_e.Provider, {
    value: G,
    children: [ye && /* @__PURE__ */ (0, D.jsx)(At, {
      ref: t.type === "context-menu" || t.type === "nested-context-menu" ? t.context.internalBackdropRef : null,
      inert: Yt(!I),
      cutout: K
    }), /* @__PURE__ */ (0, D.jsx)(rt, {
      id: B,
      children: /* @__PURE__ */ (0, D.jsx)(Wt, {
        elementsRef: s.context.itemDomElements,
        labelsRef: s.context.itemLabels,
        children: Re
      })
    })]
  });
}), Ke = /* @__PURE__ */ o.createContext(void 0);
function on() {
  const e = o.useContext(Ke);
  if (e === void 0) throw new Error(J(34));
  return e;
}
var $n = /* @__PURE__ */ o.memo(/* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, value: g, defaultValue: d, onValueChange: c, disabled: n = !1, style: l, "aria-labelledby": x, ...v } = r, [b, p] = o.useState(void 0), [C, S] = je({
    controlled: g,
    default: d,
    name: "MenuRadioGroup"
  }), i = De((s, j) => {
    c?.(s, j), !j.isCanceled && S(s);
  }), h = Q("div", r, {
    state: { disabled: n },
    ref: a,
    props: {
      role: "group",
      "aria-labelledby": x ?? b,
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
  return /* @__PURE__ */ (0, D.jsx)(Oe.Provider, {
    value: p,
    children: /* @__PURE__ */ (0, D.jsx)(Ke.Provider, {
      value: u,
      children: h
    })
  });
})), Ye = /* @__PURE__ */ o.createContext(void 0);
function rn() {
  const e = o.useContext(Ye);
  if (e === void 0) throw new Error(J(35));
  return e;
}
var zn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, id: g, label: d, nativeButton: c = !1, disabled: n = !1, closeOnClick: l = !1, value: x, style: v, ...b } = r, p = xe({ label: d }), C = fe(!0), S = pe(g), { store: i } = z(), h = i.useState("isActive", p.index), u = i.useState("itemProps"), { value: s, setValue: j, disabled: N } = on(), t = N || n, U = s === x, { getItemProps: R, itemRef: A } = be({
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
    checked: U
  }), [
    t,
    h,
    U
  ]);
  function M(O) {
    j(x, oe(Se, O.nativeEvent, void 0, { preventUnmountOnClose() {
    } }));
  }
  const P = Q("div", r, {
    state: I,
    stateAttributesMapping: Ce,
    props: [
      u,
      {
        role: "menuitemradio",
        "aria-checked": U,
        onClick: M
      },
      b,
      R
    ],
    ref: [
      A,
      a,
      p.ref
    ]
  });
  return /* @__PURE__ */ (0, D.jsx)(Ye.Provider, {
    value: I,
    children: P
  });
}), Zn = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, style: g, keepMounted: d = !1, ...c } = r, n = rn(), l = o.useRef(null), { transitionStatus: x, setMounted: v } = Ue(n.checked);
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
      transitionStatus: x
    },
    stateAttributesMapping: Ce,
    ref: [a, l],
    props: {
      "aria-hidden": !0,
      ...c
    },
    enabled: d || n.checked
  });
}), sn = /* @__PURE__ */ o.createContext(null);
function an(e) {
  const r = o.useContext(sn);
  if (r === null && !e) throw new Error(J(5));
  return r;
}
var ln = {
  ...Bt,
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
}, un = class We extends pt {
  constructor(r) {
    super({
      ...cn(),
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
      triggerElements: new Rt()
    }, ln), this.unsubscribeParentListener = this.observe("parent", (a) => {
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
    const m = et(() => new We(a)).current;
    return r ?? m;
  }
  unsubscribeParentListener = null;
};
function cn() {
  return {
    ...Ht(),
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
    floatingTreeRoot: new it(),
    floatingNodeId: void 0,
    floatingParentNodeId: null,
    itemProps: Pe,
    keyboardEventRelay: void 0,
    closeDelay: 0,
    hasViewport: !1
  };
}
var qe = /* @__PURE__ */ o.createContext(void 0);
function Je() {
  return o.useContext(qe);
}
var dn = ut(function(r) {
  const { children: a, open: m, onOpenChange: y, onOpenChangeComplete: g, defaultOpen: d = !1, disabled: c = !1, modal: n, loopFocus: l = !0, orientation: x = "vertical", actionsRef: v, closeParentOnEsc: b = !1, handle: p, triggerId: C, defaultTriggerId: S = null, highlightItemOnHover: i = !0 } = r, h = Te(!0), u = z(!0), s = an(!0), j = Je(), N = o.useMemo(() => j && u ? {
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
    j
  ]), t = un.useStore(p?.store, {
    open: d,
    openProp: m,
    activeTriggerId: S,
    triggerIdProp: C,
    parent: N
  });
  yt(t, m, d, S), t.useControlledProp("openProp", m), t.useControlledProp("triggerIdProp", C), t.useContextCallback("onOpenChangeComplete", g);
  const U = Fe(), R = Fe(), A = t.useState("floatingTreeRoot"), I = dt(A), M = st(), P = t.useState("open"), O = t.useState("activeTriggerElement"), _ = t.useState("positionerElement"), Y = t.useState("hoverEnabled"), w = t.useState("disabled"), Z = t.useState("lastOpenChangeReason"), E = t.useState("parent"), B = t.useState("activeIndex"), ie = t.useState("payload"), le = t.useState("floatingParentNodeId"), X = o.useRef(null), H = o.useRef(E.type !== "context-menu"), ee = Me(), re = o.useRef(!0), ce = Me(), se = le != null, { openMethod: ue, triggerProps: W } = Lt(P);
  t.useSyncedValues({
    disabled: c,
    highlightItemOnHover: i,
    modal: E.type === void 0 ? n : void 0,
    openMethod: ue,
    rootId: U
  }), vt(t);
  const { forceUnmount: te } = Ct(P, t, () => {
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
        ee.clear(), H.current = !1;
        return;
      }
      ee.start(500, () => {
        H.current = !0;
      });
    }
  }, [
    ee,
    P,
    E.type
  ]), he(() => {
    !P && !Y && t.set("hoverEnabled", !0);
  }, [
    P,
    Y,
    t
  ]);
  const ne = De((f, L) => {
    const V = L.reason;
    if (P === f && L.trigger === O && Z === V) return;
    const Qe = bt(L);
    if (!f && L.trigger == null && (L.trigger = O ?? void 0), y?.(f, L), L.isCanceled) return;
    t.state.floatingRootContext.dispatchOpenChange(f, L);
    const me = L.event;
    if (f === !1 && me?.type === "click" && me.pointerType === "touch" && !re.current) return;
    f && V === "trigger-focus" ? (re.current = !1, ce.start(300, () => {
      re.current = !0;
    })) : (re.current = !0, ce.clear());
    const Ne = (V === "trigger-press" || V === "item-press") && me.detail === 0 && me?.isTrusted, Xe = !f && (V === "escape-key" || V == null), Ae = {
      open: f,
      openChangeReason: V
    };
    X.current = L.event ?? null, mt(Ae, f, L.trigger, Qe()), t.update(Ae), E.type === "menubar" && (V === "trigger-focus" || V === "focus-out" || V === "trigger-hover" || V === "list-navigation" || V === "sibling-open") ? t.set("instantType", "group") : Ne || Xe ? t.set("instantType", Ne ? "click" : "dismiss") : t.set("instantType", void 0);
  }), G = gt({
    popupStore: t,
    floatingId: R,
    nested: M != null,
    onOpenChange: ne
  }), q = G.context.events;
  o.useEffect(() => {
    const f = ({ open: L, eventDetails: V }) => ne(L, V);
    return q.on("setOpen", f), () => {
      q?.off("setOpen", f);
    };
  }, [q, ne]);
  const ge = o.useCallback(() => {
    t.setOpen(!1, oe(wt));
  }, [t]);
  o.useImperativeHandle(v, () => ({
    unmount: te,
    close: ge
  }), [te, ge]);
  let de;
  E.type === "context-menu" && (de = E.context), o.useImperativeHandle(de?.positionerRef, () => _, [_]), o.useImperativeHandle(de?.actionsRef, () => ({ setOpen: ne }), [ne]);
  const ae = ct(G, {
    enabled: !w,
    bubbles: { escapeKey: b && E.type === "menu" },
    outsidePress() {
      return E.type !== "context-menu" || X.current?.type === "contextmenu" ? !0 : H.current;
    },
    externalTree: se ? A : void 0
  }), Re = qt(), ye = o.useCallback((f) => {
    t.select("activeIndex") !== f && t.set("activeIndex", f);
  }, [t]), K = Gt(G, {
    enabled: !w,
    listRef: t.context.itemDomElements,
    activeIndex: B,
    nested: E.type !== void 0,
    loopFocus: l,
    orientation: x,
    parentOrientation: E.type === "menubar" ? E.context.orientation : void 0,
    rtl: Re === "rtl",
    disabledIndices: tt,
    onNavigate: ye,
    openOnArrowKeyDown: E.type !== "context-menu",
    externalTree: se ? A : void 0,
    focusItemOnHover: i
  }), F = o.useCallback((f) => {
    t.context.typingRef.current = f;
  }, [t]), T = Kt(G, {
    enabled: !w,
    listRef: t.context.itemLabels,
    elementsRef: t.context.itemDomElements,
    activeIndex: B,
    resetMs: 500,
    onMatch: (f) => {
      P && f !== B && t.set("activeIndex", f);
    },
    onTyping: F
  });
  ht(t, {
    floatingRootContext: G,
    activeTriggerProps: o.useMemo(() => {
      const f = ve(T.reference, K.reference, ae.reference, { onMouseMove() {
        t.set("allowMouseEnter", !0);
      } }, W);
      return f["aria-haspopup"] = "menu", f["aria-expanded"] = P, f;
    }, [
      t,
      T.reference,
      K.reference,
      ae.reference,
      W,
      P
    ]),
    inactiveTriggerProps: o.useMemo(() => {
      const f = ve(K.trigger, ae.trigger, W);
      return f["aria-haspopup"] = "menu", f["aria-expanded"] = !1, f;
    }, [
      K.trigger,
      ae.trigger,
      W
    ]),
    popupProps: o.useMemo(() => ve(Mt, {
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
    }, T.floating, K.floating, ae.floating), [
      O,
      R,
      E.type,
      t,
      T.floating,
      K.floating,
      ae.floating
    ]),
    itemProps: K.item ?? Pe
  });
  const $ = o.useMemo(() => ({
    store: t,
    parent: N
  }), [t, N]), we = /* @__PURE__ */ (0, D.jsx)(Be.Provider, {
    value: $,
    children: typeof a == "function" ? a({ payload: ie }) : a
  });
  return E.type === void 0 || E.type === "context-menu" ? /* @__PURE__ */ (0, D.jsx)(Pt, {
    externalTree: A,
    children: we
  }) : we;
});
function eo(e) {
  const r = z().store, a = o.useMemo(() => ({ parentMenu: r }), [r]);
  return /* @__PURE__ */ (0, D.jsx)(qe.Provider, {
    value: a,
    children: /* @__PURE__ */ (0, D.jsx)(dn, { ...e })
  });
}
var to = /* @__PURE__ */ o.forwardRef(function(r, a) {
  const { render: m, className: y, style: g, label: d, id: c, nativeButton: n = !1, openOnHover: l = !0, delay: x = 100, closeDelay: v = 0, disabled: b = !1, ...p } = r, C = xe({ label: d }), S = fe(), { store: i } = z(), h = pe(c), u = i.useState("open"), s = i.useState("floatingRootContext"), j = i.useState("floatingTreeRoot"), N = i.useState("triggerPopupId", h), t = St(h, i), U = o.useCallback((H) => {
    const ee = t(H);
    return H !== null && i.select("open") && i.select("activeTriggerId") == null && i.update({
      activeTriggerId: h,
      activeTriggerElement: H,
      closeDelay: v
    }), ee;
  }, [
    t,
    v,
    i,
    h
  ]), R = o.useRef(null), A = o.useCallback((H) => {
    R.current = H, i.set("activeTriggerElement", H);
  }, [i]), I = Je();
  if (!I?.parentMenu) throw new Error(J(37));
  i.useSyncedValue("closeDelay", v);
  const M = I.parentMenu, P = i.useState("disabled"), O = M.useState("disabled"), _ = b || P || O, Y = M.useState("itemProps"), w = M.useState("isActive", C.index), Z = o.useMemo(() => ({
    type: "submenu-trigger",
    setActive() {
      M.select("highlightItemOnHover") && M.set("activeIndex", C.index);
    }
  }), [M, C.index]), { getItemProps: E, itemRef: B } = be({
    closeOnClick: !1,
    disabled: _,
    highlighted: w,
    id: h,
    store: i,
    typingRef: M.context.typingRef,
    nativeButton: n,
    itemMetadata: Z,
    nodeId: S?.context.nodeId
  }), ie = Tt(s, {
    enabled: i.useState("hoverEnabled") && l && !_,
    handleClose: Ot({ blockPointerEvents: !0 }),
    mouseOnly: !0,
    move: !0,
    restMs: x,
    delay: {
      open: x,
      close: v
    },
    shouldOpen: x > 0 ? () => M.select("allowMouseEnter") : void 0,
    triggerElementRef: R,
    externalTree: j,
    isClosing: () => i.select("transitionStatus") === "ending"
  }), le = Nt(s, {
    enabled: !_,
    event: "mousedown",
    toggle: !l,
    ignoreMouse: l,
    stickIfOpen: !1
  }).reference ?? Pe, X = i.useState("triggerProps", !0);
  return delete X.id, Q("div", r, {
    state: {
      disabled: _,
      highlighted: w,
      open: u
    },
    stateAttributesMapping: ft,
    props: [
      le,
      ie,
      X,
      Y,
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
      B,
      U,
      A
    ]
  });
});
export {
  z as _,
  Zn as a,
  Xn as c,
  qn as d,
  Wn as f,
  Te as g,
  Gn as h,
  an as i,
  Qn as l,
  Kn as m,
  eo as n,
  zn as o,
  Yn as p,
  dn as r,
  $n as s,
  to as t,
  Jn as u
};

//# sourceMappingURL=MenuSubmenuTrigger.js.map