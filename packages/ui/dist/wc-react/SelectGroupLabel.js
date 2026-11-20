import { l as ut } from "./floating-ui.utils.dom.js";
import { n as Re, t as de } from "./useIsoLayoutEffect.js";
import { c as je, d as qt, i as zt, r as Tt, s as _t, t as Se, u as pt } from "./useRenderElement.js";
import { t as Et } from "./useButton.js";
import { n as $t, t as Gt } from "./visuallyHidden.js";
import { P as Xt, S as jt, X as Kt, Z as l, a as Zt, et as A, i as Jt, k as Qt, r as eo, s as to, tt as oo } from "./popupStateMapping.js";
import { t as ro } from "./isElementDisabled.js";
import { t as Mt } from "./useControlled.js";
import { t as Vt } from "./useValueAsRef.js";
import { t as mt } from "./owner.js";
import { t as no } from "./addEventListener.js";
import { n as so } from "./useAnimationFrame.js";
import { n as tt } from "./useTimeout.js";
import { T as lo, j as io } from "./composite.js";
import { n as ao } from "./engine.js";
import { n as dt } from "./shadowDom.js";
import { t as co } from "./element.js";
import { E as uo, m as ft, r as fo, t as Ee, v as ht } from "./createBaseUIEventDetails.js";
import { a as po, n as mo, o as go, r as ho } from "./useScrollLock.js";
import { t as So } from "./useBaseUiId.js";
import { a as St, i as vt, t as st } from "./useOpenChangeComplete.js";
import { a as vo, n as yo, o as xo, r as bo, t as Ro } from "./usePositioner.js";
import { n as wo, t as Io } from "./useTypeahead.js";
import { i as To, r as Mo, s as Ht, t as Ao, u as Co } from "./FormContext.js";
import { t as Lt } from "./useLabelableId.js";
import { a as Po, c as Eo, d as Vo, i as Ho, l as Xe, o as Ne, r as Lo, s as ot, t as Oo, u as Do } from "./resolveValueLabel.js";
import { n as Uo, r as Fo } from "./resolveAriaLabelledBy.js";
import { t as Bo } from "./useValueChanged.js";
import { t as Ze } from "./clamp.js";
import { n as yt, r as rt, t as gt } from "./styles.js";
import { t as ko } from "./getPseudoElementBounds.js";
import { t as No } from "./inertValue.js";
import { n as Yo, t as Wo } from "./useCompositeListItem.js";
import { t as qo } from "./CompositeList.js";
import { n as zo } from "./DirectionContext.js";
import { t as _o } from "./useAnchoredPopupScrollLock.js";
import { t as $o } from "./ToolbarRootContext.js";
import { o as Go } from "./composite2.js";
import { t as Xo } from "./CSPContext.js";
import * as o from "react";
import { jsx as fe, jsxs as xt } from "react/jsx-runtime";
function jo(e) {
  const [t, i] = o.useState({
    current: e,
    previous: null
  });
  return e !== t.current && i({
    current: e,
    previous: t.current
  }), t.previous;
}
var Ot = /* @__PURE__ */ o.createContext(null), Dt = /* @__PURE__ */ o.createContext(null);
function we() {
  const e = o.useContext(Ot);
  if (e === null) throw new Error(je(60));
  return e;
}
function Ut() {
  const e = o.useContext(Dt);
  if (e === null) throw new Error(je(61));
  return e;
}
var n = {
  id: A((e) => e.id),
  labelId: A((e) => e.labelId),
  modal: A((e) => e.modal),
  multiple: A((e) => e.multiple),
  items: A((e) => e.items),
  itemToStringLabel: A((e) => e.itemToStringLabel),
  itemToStringValue: A((e) => e.itemToStringValue),
  isItemEqualToValue: A((e) => e.isItemEqualToValue),
  value: A((e) => e.value),
  hasSelectedValue: A((e) => {
    const { value: t, multiple: i, itemToStringValue: p } = e;
    return t == null ? !1 : i && Array.isArray(t) ? t.length > 0 : Ne(t, p) !== "";
  }),
  hasNullItemLabel: A((e, t) => t ? Oo(e.items) : !1),
  open: A((e) => e.open),
  mounted: A((e) => e.mounted),
  forceMount: A((e) => e.forceMount),
  transitionStatus: A((e) => e.transitionStatus),
  openMethod: A((e) => e.openMethod),
  activeIndex: A((e) => e.activeIndex),
  selectedIndex: A((e) => e.selectedIndex),
  isActive: A((e, t) => e.activeIndex === t),
  isSelected: A((e, t) => {
    const i = e.isItemEqualToValue, p = e.value;
    return e.multiple ? Array.isArray(p) && p.some((w) => ot(t, w, i)) : ot(t, p, i);
  }),
  isSelectedByFocus: A((e, t) => e.selectedIndex === t),
  popupProps: A((e) => e.popupProps),
  triggerProps: A((e) => e.triggerProps),
  triggerElement: A((e) => e.triggerElement),
  positionerElement: A((e) => e.positionerElement),
  listElement: A((e) => e.listElement),
  popupSide: A((e) => e.popupSide),
  scrollUpArrowVisible: A((e) => e.scrollUpArrowVisible),
  scrollDownArrowVisible: A((e) => e.scrollDownArrowVisible),
  hasScrollArrows: A((e) => e.hasScrollArrows)
};
function Xr(e) {
  const { id: t, value: i, defaultValue: p = null, onValueChange: w, open: V, defaultOpen: f = !1, onOpenChange: h, name: a, form: c, autoComplete: m, disabled: y = !1, readOnly: I = !1, required: S = !1, modal: T = !0, actionsRef: j, inputRef: b, onOpenChangeComplete: z, items: U, multiple: R = !1, itemToStringLabel: d, itemToStringValue: H, isItemEqualToValue: E = Eo, highlightItemOnHover: le = !0, children: G } = e, { clearErrors: Y } = Ao(), { setDirty: K, setTouched: oe, setFocused: se, validityData: C, setFilled: B, name: P, disabled: re, validation: L, validationMode: Z } = Ht(), _ = Lt({ id: t }), O = re || y, r = P ?? a, [u, J] = Mt({
    controlled: i,
    default: R ? p ?? Tt : p,
    name: "Select",
    state: "value"
  }), [D, ce] = Mt({
    controlled: V,
    default: f,
    name: "Select",
    state: "open"
  }), ie = o.useRef([]), s = o.useRef([]), x = o.useRef(null), ne = o.useRef(null), Ie = o.useRef(0), M = o.useRef(null), W = o.useRef([]), F = o.useRef(!1), ve = o.useRef(null), Q = o.useRef(null), q = o.useRef({
    allowSelectedMouseUp: !1,
    allowUnselectedMouseUp: !1,
    dragY: 0
  }), ae = o.useRef(!1), { mounted: ee, setMounted: te, transitionStatus: N } = St(D), { openMethod: $, triggerProps: ge } = ho(D), v = qt(() => new Kt({
    id: _,
    labelId: void 0,
    modal: T,
    multiple: R,
    itemToStringLabel: d,
    itemToStringValue: H,
    isItemEqualToValue: E,
    value: u,
    open: D,
    mounted: ee,
    transitionStatus: N,
    items: U,
    forceMount: !1,
    openMethod: null,
    activeIndex: null,
    selectedIndex: null,
    popupProps: {},
    triggerProps: {},
    triggerElement: null,
    positionerElement: null,
    listElement: null,
    popupSide: null,
    scrollUpArrowVisible: !1,
    scrollDownArrowVisible: !1,
    hasScrollArrows: !1
  })).current, Ve = l(v, n.activeIndex), he = l(v, n.selectedIndex), ye = l(v, n.triggerElement), Te = l(v, n.positionerElement), He = jo($), Ue = $ ?? He ?? null, _e = o.useMemo(() => R ? "" : Ne(u, H), [
    R,
    u,
    H
  ]), Me = o.useMemo(() => R && Array.isArray(u) ? u.map((g) => Ne(g, H)) : Ne(u, H), [
    R,
    u,
    H
  ]);
  To(Vt(v.state.triggerElement), _, u, Re(() => Me), !O, a);
  const Le = o.useRef(u), X = R ? Array.isArray(u) && u.length > 0 : u != null && Ne(u, H) !== "";
  de(() => {
    u !== Le.current && v.set("forceMount", !0);
  }, [v, u]), de(() => {
    B(X);
  }, [X, B]), de(function() {
    const k = W.current;
    let me;
    if (R) {
      const ue = Array.isArray(u) ? u : [];
      if (ue.length === 0) me = null;
      else {
        const De = ue[ue.length - 1], ke = Xe(k, De, E);
        me = ke === -1 ? null : ke;
      }
    } else {
      const ue = Xe(k, u, E);
      me = ue === -1 ? null : ue;
    }
    me === null && (Q.current = null), !D && v.set("selectedIndex", me);
  }, [
    X,
    R,
    D,
    u,
    W,
    E,
    v,
    Q
  ]);
  function Oe(g) {
    const k = C.initialValue;
    return Array.isArray(g) && Array.isArray(k) ? !Fo(g, k, (me, ue) => ot(me, ue, E)) : g !== k;
  }
  Bo(u, () => {
    Y(r), K(Oe(u)), L.change(u);
  });
  const Ae = Re((g, k) => {
    h?.(g, k), !k.isCanceled && (ce(g), !g && (k.reason === "focus-out" || k.reason === "outside-press") && (oe(!0), se(!1), Z === "onBlur" && L.commit(u)));
  }), pe = Re(() => {
    te(!1), v.update({
      activeIndex: null,
      openMethod: null
    }), z?.(!1);
  });
  st({
    enabled: !j,
    open: D,
    ref: x,
    onComplete() {
      D || pe();
    }
  }), o.useImperativeHandle(j, () => ({ unmount: pe }), [pe]);
  const Fe = Re((g, k) => {
    w?.(g, k), !k.isCanceled && J(g);
  }), $e = Re(() => {
    const g = v.state.listElement || x.current;
    if (!g) return;
    const k = yt(g.scrollHeight, g.clientHeight), me = rt(g.scrollTop, k), ue = me > 0, De = me < k;
    v.state.scrollUpArrowVisible !== ue && v.set("scrollUpArrowVisible", ue), v.state.scrollDownArrowVisible !== De && v.set("scrollDownArrowVisible", De);
  }), Ce = vo({
    open: D,
    onOpenChange: Ae,
    elements: {
      reference: ye,
      floating: Te
    }
  }), xe = po(Ce, {
    enabled: !I && !O,
    event: "mousedown"
  }), Ye = jt(Ce), Pe = wo(Ce, {
    enabled: !I && !O,
    listRef: ie,
    activeIndex: Ve,
    selectedIndex: he,
    disabledIndices: Tt,
    onNavigate(g) {
      g === null && !D || v.set("activeIndex", g);
    },
    focusItemOnHover: le
  }), We = Io(Ce, {
    enabled: !I && !O && (D || !R),
    listRef: s,
    activeIndex: Ve,
    selectedIndex: he,
    disabledIndices: (g) => ro(ie.current[g]),
    onMatch(g) {
      D ? v.set("activeIndex", g) : Fe(W.current[g], Ee("none"));
    },
    onTyping(g) {
      F.current = g;
    }
  }), qe = o.useMemo(() => {
    const g = pt(We.reference, Pe.reference, Ye.reference, xe.reference, ge);
    return _ && (g.id = _), g;
  }, [
    xe.reference,
    We.reference,
    Pe.reference,
    Ye.reference,
    ge,
    _
  ]), ze = o.useMemo(() => pt(to, We.floating, Pe.floating, Ye.floating), [
    We.floating,
    Pe.floating,
    Ye.floating
  ]), Ke = Pe.item ?? zt;
  oo(() => {
    v.update({
      popupProps: ze,
      triggerProps: qe
    });
  }), de(() => {
    v.update({
      id: _,
      modal: T,
      multiple: R,
      value: u,
      open: D,
      mounted: ee,
      transitionStatus: N,
      popupProps: ze,
      triggerProps: qe,
      items: U,
      itemToStringLabel: d,
      itemToStringValue: H,
      isItemEqualToValue: E,
      openMethod: Ue
    });
  }, [
    v,
    _,
    T,
    R,
    u,
    D,
    ee,
    N,
    ze,
    qe,
    U,
    d,
    H,
    E,
    Ue
  ]);
  const lt = o.useMemo(() => ({
    store: v,
    name: r,
    required: S,
    disabled: O,
    readOnly: I,
    multiple: R,
    highlightItemOnHover: le,
    setValue: Fe,
    setOpen: Ae,
    listRef: ie,
    popupRef: x,
    scrollHandlerRef: ne,
    handleScrollArrowVisibility: $e,
    scrollArrowsMountedCountRef: Ie,
    itemProps: Ke,
    valueRef: M,
    valuesRef: W,
    labelsRef: s,
    typingRef: F,
    selectionRef: q,
    firstItemTextRef: ve,
    selectedItemTextRef: Q,
    validation: L,
    onOpenChangeComplete: z,
    alignItemWithTriggerActiveRef: ae,
    initialValueRef: Le
  }), [
    v,
    r,
    S,
    O,
    I,
    R,
    le,
    Fe,
    Ae,
    Ke,
    L,
    z,
    $e
  ]), it = _t(b, L.inputRef), be = R && Array.isArray(u) && u.length > 0, Be = R ? void 0 : r, at = o.useMemo(() => !R || !Array.isArray(u) || !r ? null : u.map((g) => {
    const k = Ne(g, H);
    return /* @__PURE__ */ fe("input", {
      type: "hidden",
      form: c,
      name: r,
      value: k,
      disabled: O
    }, k);
  }), [
    R,
    u,
    c,
    r,
    H,
    O
  ]);
  return /* @__PURE__ */ fe(Ot.Provider, {
    value: lt,
    children: /* @__PURE__ */ xt(Dt.Provider, {
      value: Ce,
      children: [
        G,
        /* @__PURE__ */ fe("input", {
          ...L.getValidationProps(O, {
            onFocus() {
              v.state.triggerElement?.focus({ focusVisible: !0 });
            },
            onChange(g) {
              if (g.nativeEvent.defaultPrevented || O || I) return;
              const k = g.currentTarget.value, me = Ee(ht, g.nativeEvent);
              function ue() {
                if (R) return;
                const De = k.toLowerCase();
                let ke = W.current.findIndex((ct) => Ne(ct, H).toLowerCase() === De || Po(ct, d).toLowerCase() === De);
                ke === -1 && (ke = W.current.findIndex((ct, Wt) => {
                  const It = s.current[Wt];
                  return It != null && It.toLowerCase() === De;
                }));
                const wt = ke === -1 ? void 0 : W.current[ke];
                wt != null && Fe(wt, me);
              }
              v.set("forceMount", !0), queueMicrotask(ue);
            }
          }),
          id: _ && Be == null ? `${_}-hidden-input` : void 0,
          form: c,
          name: Be,
          autoComplete: m,
          value: _e,
          disabled: O,
          required: S && !be,
          readOnly: I,
          ref: it,
          style: r ? $t : Gt,
          tabIndex: -1,
          "aria-hidden": !0,
          suppressHydrationWarning: !0
        }),
        at
      ]
    })
  });
}
var Je = 2, Ko = 400, Zo = {
  ...Jt,
  ...Co,
  popupSide: (e) => e ? { "data-popup-side": e } : null,
  value: () => null
}, jr = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { render: p, className: w, id: V, disabled: f = !1, nativeButton: h = !0, style: a, ...c } = t, { setTouched: m, setFocused: y, validationMode: I, state: S, disabled: T } = Ht(), { labelId: j } = Mo(), { store: b, setOpen: z, selectionRef: U, validation: R, readOnly: d, required: H, alignItemWithTriggerActiveRef: E, disabled: le } = we(), G = T || le || f, Y = l(b, n.open), K = l(b, n.mounted), oe = l(b, n.value), se = l(b, n.triggerProps), C = l(b, n.positionerElement), B = l(b, n.listElement), P = l(b, n.popupSide), re = l(b, n.id), L = l(b, n.labelId), Z = l(b, n.hasSelectedValue), _ = K && C ? P : null, O = V ?? re, r = Uo(j, L);
  Lt({ id: O });
  const u = Vt(C), J = o.useRef(null), { getButtonProps: D, buttonRef: ce } = Et({
    disabled: G,
    native: h
  }), ie = Re((F) => {
    b.set("triggerElement", F);
  }), s = tt(), x = tt(), ne = tt();
  o.useEffect(() => {
    if (Y)
      return ne.start(Ko, () => {
        U.current.allowUnselectedMouseUp = !0, U.current.allowSelectedMouseUp = !0;
      }), () => {
        ne.clear();
      };
    U.current = {
      allowSelectedMouseUp: !1,
      allowUnselectedMouseUp: !1,
      dragY: 0
    }, x.clear();
  }, [
    Y,
    U,
    x,
    ne
  ]);
  const Ie = pt(se, {
    id: O,
    role: "combobox",
    "aria-expanded": Y ? "true" : "false",
    "aria-haspopup": "listbox",
    "aria-controls": Y ? B?.id ?? co(C)?.id : void 0,
    "aria-labelledby": r,
    "aria-readonly": d || void 0,
    "aria-required": H || void 0,
    tabIndex: G ? -1 : 0,
    onFocus(F) {
      y(!0), Y && E.current && z(!1, Ee(ht, F.nativeEvent)), s.start(0, () => {
        b.set("forceMount", !0);
      });
    },
    onBlur(F) {
      dt(C, F.relatedTarget) || (m(!0), y(!1), I === "onBlur" && R.commit(oe));
    },
    onMouseDown(F) {
      if (Y) return;
      const ve = mt(F.currentTarget);
      function Q(q) {
        if (!J.current) return;
        const ae = q.target;
        if (dt(J.current, ae) || dt(u.current, ae)) return;
        const ee = ko(J.current);
        q.clientX >= ee.left - Je && q.clientX <= ee.right + Je && q.clientY >= ee.top - Je && q.clientY <= ee.bottom + Je || z(!1, Ee(fo, q));
      }
      x.start(0, () => {
        ve.addEventListener("mouseup", Q, { once: !0 });
      });
    }
  }, c, D), M = R.getValidationProps(G, Ie);
  M.role = "combobox";
  const W = {
    ...S,
    open: Y,
    disabled: G,
    value: oe,
    readOnly: d,
    popupSide: _,
    placeholder: !Z
  };
  return Se("button", t, {
    ref: [
      i,
      J,
      ce,
      ie
    ],
    state: W,
    stateAttributesMapping: Zo,
    props: M
  });
}), Jo = { value: () => null }, Kr = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { className: p, render: w, children: V, placeholder: f, style: h, ...a } = t, { store: c, valueRef: m } = we(), y = l(c, n.value), I = l(c, n.items), S = l(c, n.itemToStringLabel), T = l(c, n.hasSelectedValue), j = !T && f != null && V == null, b = l(c, n.hasNullItemLabel, j), z = {
    value: y,
    placeholder: !T
  };
  let U = null;
  return typeof V == "function" ? U = V(y) : V != null ? U = V : !T && f != null && !b ? U = f : Array.isArray(y) ? U = Lo(y, I, S) : U = Ho(y, I, S), Se("span", t, {
    state: z,
    ref: [i, m],
    props: [{ children: U }, a],
    stateAttributesMapping: Jo
  });
}), Zr = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { render: p, className: w, style: V, ...f } = t, { store: h } = we();
  return Se("span", t, {
    state: { open: l(h, n.open) },
    ref: i,
    props: [{
      "aria-hidden": !0,
      children: "▼"
    }, f],
    stateAttributesMapping: Zt
  });
}), Qo = /* @__PURE__ */ o.createContext(void 0), Jr = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { store: p } = we(), w = l(p, n.mounted), V = l(p, n.forceMount);
  return w || V ? /* @__PURE__ */ fe(Qo.Provider, {
    value: !0,
    children: /* @__PURE__ */ fe(Qt, {
      ref: i,
      ...t
    })
  }) : null;
}), Ft = /* @__PURE__ */ o.createContext(void 0);
function bt() {
  const e = o.useContext(Ft);
  if (!e) throw new Error(je(59));
  return e;
}
function nt(e, t) {
  e && Object.assign(e.style, t);
}
var Bt = {
  position: "relative",
  maxHeight: "100%",
  overflowX: "hidden",
  overflowY: "auto"
}, er = { position: "fixed" }, Qr = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { anchor: p, positionMethod: w = "absolute", className: V, render: f, side: h = "bottom", align: a = "center", sideOffset: c = 0, alignOffset: m = 0, collisionBoundary: y = "clipping-ancestors", collisionPadding: I, arrowPadding: S = 5, sticky: T = !1, disableAnchorTracking: j, alignItemWithTrigger: b = !0, collisionAvoidance: z = Xt, style: U, ...R } = t, { store: d, listRef: H, labelsRef: E, alignItemWithTriggerActiveRef: le, selectedItemTextRef: G, valuesRef: Y, initialValueRef: K, popupRef: oe, setValue: se } = we(), C = Ut(), B = l(d, n.open), P = l(d, n.mounted), re = l(d, n.modal), L = l(d, n.value), Z = l(d, n.openMethod), _ = l(d, n.positionerElement), O = l(d, n.triggerElement), r = l(d, n.isItemEqualToValue), u = l(d, n.transitionStatus), J = o.useRef(null), D = o.useRef(null), [ce, ie] = o.useState(b), s = P && ce && Z !== "touch";
  !P && ce !== b && ie(b), de(() => {
    P || (n.scrollUpArrowVisible(d.state) && d.set("scrollUpArrowVisible", !1), n.scrollDownArrowVisible(d.state) && d.set("scrollDownArrowVisible", !1));
  }, [d, P]), o.useImperativeHandle(le, () => s), _o((s || re) && B, Z === "touch", _, O);
  const x = bo({
    anchor: p,
    floatingRootContext: C,
    positionMethod: w,
    mounted: P,
    side: h,
    sideOffset: c,
    align: a,
    alignOffset: m,
    arrowPadding: S,
    collisionBoundary: y,
    collisionPadding: I,
    sticky: T,
    disableAnchorTracking: j ?? s,
    collisionAvoidance: z,
    keepMounted: !0
  }), ne = s ? "none" : x.side, Ie = s ? er : x.positionerStyles, M = {
    open: B,
    side: ne,
    align: x.align,
    anchorHidden: x.anchorHidden
  };
  de(() => {
    d.set("popupSide", x.side);
  }, [d, x.side]);
  const W = Ro(t, M, {
    styles: Ie,
    transitionStatus: u,
    props: R,
    refs: [i, Re((q) => {
      d.set("positionerElement", q);
    })],
    hidden: !P,
    inert: !B
  }), F = o.useRef(0), ve = Re((q) => {
    if (q.size === 0 && F.current === 0 || Y.current.length === 0) return;
    const ae = F.current;
    if (F.current = q.size, q.size === ae) return;
    const ee = Ee(ht);
    if (ae !== 0 && !d.state.multiple && L !== null && Xe(Y.current, L, r) === -1) {
      const te = K.current, N = te != null && Xe(Y.current, te, r) !== -1 ? te : null;
      se(N, ee), N === null && (d.set("selectedIndex", null), G.current = null);
    }
    if (ae !== 0 && d.state.multiple && Array.isArray(L)) {
      const te = ($) => Xe(Y.current, $, r) !== -1, N = L.filter(($) => te($));
      (N.length !== L.length || N.some(($) => !Vo(L, $, r))) && (se(N, ee), N.length === 0 && (d.set("selectedIndex", null), G.current = null));
    }
    if (B && s) {
      d.update({
        scrollUpArrowVisible: !1,
        scrollDownArrowVisible: !1
      });
      const te = { height: "" };
      nt(_, te), nt(oe.current, te);
    }
  }), Q = o.useMemo(() => ({
    ...x,
    side: ne,
    alignItemWithTriggerActive: s,
    setControlledAlignItemWithTrigger: ie,
    scrollUpArrowRef: J,
    scrollDownArrowRef: D
  }), [
    x,
    ne,
    s,
    ie
  ]);
  return /* @__PURE__ */ fe(qo, {
    elementsRef: H,
    labelsRef: E,
    onMapChange: ve,
    children: /* @__PURE__ */ xt(Ft.Provider, {
      value: Q,
      children: [P && re && /* @__PURE__ */ fe(mo, {
        inert: No(!B),
        cutout: O
      }), W]
    })
  });
}), tr = {
  ...eo,
  ...vt
}, en = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { render: p, className: w, style: V, finalFocus: f, ...h } = t, { store: a, popupRef: c, onOpenChangeComplete: m, setOpen: y, valueRef: I, firstItemTextRef: S, selectedItemTextRef: T, multiple: j, handleScrollArrowVisibility: b, scrollHandlerRef: z, listRef: U, highlightItemOnHover: R } = we(), { side: d, align: H, alignItemWithTriggerActive: E, isPositioned: le, setControlledAlignItemWithTrigger: G } = bt(), Y = $o(!0) != null, K = Ut(), oe = zo(), { nonce: se, disableStyleElements: C } = Xo(), B = l(a, n.id), P = l(a, n.open), re = l(a, n.openMethod), L = l(a, n.mounted), Z = l(a, n.popupProps), _ = l(a, n.transitionStatus), O = l(a, n.triggerElement), r = l(a, n.positionerElement), u = l(a, n.listElement), J = o.useRef(!1), D = o.useRef(!1), ce = o.useRef({}), ie = so(), s = Re((M) => {
    if (!r || !c.current || !D.current) return;
    if (J.current || !E) {
      b();
      return;
    }
    const W = r.style.top === "0px", F = r.style.bottom === "0px";
    if (!W && !F) {
      b();
      return;
    }
    const ve = Ct(r), Q = Ge(r.getBoundingClientRect().height, "y", ve), q = mt(r), ae = ut(r), ee = ae.getComputedStyle(r), te = parseFloat(ee.marginTop), N = parseFloat(ee.marginBottom), $ = At(ae.getComputedStyle(c.current)), ge = Math.min(q.documentElement.clientHeight - te - N, $), v = M.scrollTop, Ve = Qe(M);
    let he = 0, ye = null, Te = !1, He = !1;
    const Ue = (X) => {
      r.style.height = `${X}px`;
    }, _e = (X, Oe) => {
      const Ae = Ze(X, 0, ge - Q);
      Ae > 0 && Ue(Q + Ae), M.scrollTop = Oe, ge - (Q + Ae) <= 1 && (J.current = !0), b();
    }, Me = W ? Ve - v : v, Le = Math.min(Q + Me, ge);
    if (he = Le, Me <= 1) {
      _e(Me, W ? Ve : 0);
      return;
    }
    if (ge - Le > 1 ? W ? He = !0 : ye = 0 : (Te = !0, F && v < Ve && (ye = v - (Me - (Q + Me - ge)))), he = Math.ceil(he), he !== 0 && Ue(he), He || ye != null) {
      const X = Qe(M), Oe = He ? X : Ze(ye, 0, X);
      Math.abs(M.scrollTop - Oe) > 1 && (M.scrollTop = Oe);
    }
    (Te || he >= ge - 1) && (J.current = !0), b();
  });
  o.useImperativeHandle(z, () => s, [s]), st({
    open: P,
    ref: c,
    onComplete() {
      P && m?.(!0);
    }
  });
  const x = {
    open: P,
    transitionStatus: _,
    side: d,
    align: H
  };
  de(() => {
    !r || !c.current || Object.keys(ce.current).length || (ce.current = {
      top: r.style.top || "0",
      left: r.style.left || "0",
      right: r.style.right,
      height: r.style.height,
      bottom: r.style.bottom,
      minHeight: r.style.minHeight,
      maxHeight: r.style.maxHeight,
      marginTop: r.style.marginTop,
      marginBottom: r.style.marginBottom
    });
  }, [c, r]), de(() => {
    P || E || (D.current = !1, J.current = !1, nt(r, ce.current));
  }, [
    P,
    E,
    r,
    c
  ]), de(() => {
    const M = c.current;
    if (!P || !O || !r || !M || E && !le || a.state.transitionStatus === "ending") return;
    if (!E) {
      D.current = !0, ie.request(b), M.style.removeProperty("--transform-origin");
      return;
    }
    const W = or(M);
    M.style.removeProperty("--transform-origin");
    try {
      let F = T.current;
      F?.isConnected || (F = !n.hasSelectedValue(a.state) && S.current?.isConnected ? S.current : null);
      const ve = I.current, Q = ut(r), q = Q.getComputedStyle(r), ae = Q.getComputedStyle(M), ee = mt(O), te = Ct(O), N = et(O.getBoundingClientRect(), te), $ = et(r.getBoundingClientRect(), te), ge = N.height, v = u || M, Ve = v.scrollHeight, he = parseFloat(ae.borderBottomWidth), ye = parseFloat(q.marginTop) || 10, Te = parseFloat(q.marginBottom) || 10, He = parseFloat(q.minHeight) || 100, Ue = At(ae), _e = 5, Me = 5, Le = 20, X = ee.documentElement.clientHeight - ye - Te, Oe = ee.documentElement.clientWidth, Ae = X - N.bottom + ge;
      let pe, Fe = oe === "rtl" ? N.right - $.width : N.left, $e = 0;
      if (F && ve) {
        const be = et(ve.getBoundingClientRect(), te);
        pe = et(F.getBoundingClientRect(), te), Fe = $.left + (oe === "rtl" ? be.right - pe.right : be.left - pe.left);
        const Be = be.top - N.top + be.height / 2;
        $e = pe.top - $.top + pe.height / 2 - Be;
      }
      const Ce = Ae + $e + Te + he;
      let xe = Math.min(X, Ce);
      const Ye = X - ye - Te, Pe = Ce - xe, We = Oe - Me;
      r.style.left = `${Ze(Fe, _e, We - $.width)}px`, r.style.height = `${xe}px`, r.style.maxHeight = "none", r.style.marginTop = `${ye}px`, r.style.marginBottom = `${Te}px`, M.style.height = "100%";
      const qe = Qe(v), ze = Pe >= qe - 1;
      ze && (xe = Math.min(X, $.height) - (Pe - qe));
      const Ke = N.top < Le || N.bottom > X - Le || Math.ceil(xe) + 1 < Math.min(Ve, He), lt = (Q.visualViewport?.scale ?? 1) !== 1 && ao;
      if (Ke || lt) {
        D.current = !0, nt(r, ce.current), G(!1);
        return;
      }
      const it = Math.max(He, xe);
      if (ze) {
        const be = Math.max(0, X - Ce);
        r.style.top = $.height >= Ye ? "0" : `${be}px`, r.style.height = `${xe}px`, v.scrollTop = Qe(v);
      } else
        r.style.bottom = "0", v.scrollTop = Pe;
      if (pe) {
        const be = $.top, Be = $.height, at = pe.top + pe.height / 2, g = Ze(Be > 0 ? (at - be) / Be * 100 : 50, 0, 100);
        M.style.setProperty("--transform-origin", `50% ${g}%`);
      }
      (it === X || xe >= Ue) && (J.current = !0), b(), R && a.state.selectedIndex === null && a.state.activeIndex === null && U.current[0] != null && a.set("activeIndex", 0), D.current = !0;
    } finally {
      W();
    }
  }, [
    a,
    P,
    r,
    O,
    I,
    S,
    T,
    c,
    b,
    E,
    G,
    ie,
    u,
    U,
    R,
    oe,
    le
  ]), o.useEffect(() => {
    if (!E || !r || !P) return;
    const M = ut(r);
    function W(F) {
      y(!1, Ee(uo, F));
    }
    return no(M, "resize", W);
  }, [
    y,
    E,
    r,
    P
  ]);
  const ne = {
    ...u ? {
      role: "presentation",
      "aria-orientation": void 0
    } : {
      role: "listbox",
      "aria-multiselectable": j || void 0,
      id: `${B}-list`
    },
    onKeyDown(M) {
      Y && Go.has(M.key) && M.stopPropagation();
    },
    onScroll(M) {
      u || s(M.currentTarget);
    },
    ...E && { style: u ? { height: "100%" } : Bt }
  }, Ie = Se("div", t, {
    ref: [i, c],
    state: x,
    stateAttributesMapping: tr,
    props: [
      Z,
      ne,
      yo(_),
      { className: !u && E ? gt.className : void 0 },
      h
    ]
  });
  return /* @__PURE__ */ xt(o.Fragment, { children: [!C && gt.getElement(se), /* @__PURE__ */ fe(go, {
    context: K,
    modal: !1,
    disabled: !L,
    openInteractionType: re,
    returnFocus: f,
    restoreFocus: !0,
    children: Ie
  })] });
});
function At(e) {
  const t = e.maxHeight || "";
  return t.endsWith("px") && parseFloat(t) || 1 / 0;
}
function Qe(e) {
  return yt(e.scrollHeight, e.clientHeight);
}
function Ct(e) {
  return xo.getScale(e);
}
function Ge(e, t, i) {
  return e / i[t];
}
function et(e, t) {
  return lo({
    x: Ge(e.x, "x", t),
    y: Ge(e.y, "y", t),
    width: Ge(e.width, "x", t),
    height: Ge(e.height, "y", t)
  });
}
var Pt = [
  ["transform", "none"],
  ["scale", "1"],
  ["translate", "0 0"]
];
function or(e) {
  const { style: t } = e, i = {};
  for (const [p, w] of Pt)
    i[p] = t.getPropertyValue(p), t.setProperty(p, w, "important");
  return () => {
    for (const [p] of Pt) {
      const w = i[p];
      w ? t.setProperty(p, w) : t.removeProperty(p);
    }
  };
}
var tn = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { render: p, className: w, style: V, ...f } = t, { store: h, scrollHandlerRef: a } = we(), { alignItemWithTriggerActive: c } = bt(), m = l(h, n.hasScrollArrows), y = l(h, n.openMethod), I = l(h, n.multiple), S = {
    id: `${l(h, n.id)}-list`,
    role: "listbox",
    "aria-multiselectable": I || void 0,
    onScroll(T) {
      a.current?.(T.currentTarget);
    },
    ...c && { style: Bt },
    className: m && y !== "touch" ? gt.className : void 0
  };
  return Se("div", t, {
    ref: [i, Re((T) => {
      h.set("listElement", T);
    })],
    props: [S, f]
  });
}), kt = /* @__PURE__ */ o.createContext(void 0);
function Rt() {
  const e = o.useContext(kt);
  if (!e) throw new Error(je(57));
  return e;
}
var on = /* @__PURE__ */ o.memo(/* @__PURE__ */ o.forwardRef(function(t, i) {
  const { render: p, className: w, style: V, value: f = null, label: h, disabled: a = !1, nativeButton: c = !1, ...m } = t, y = o.useRef(null), I = Yo({
    label: h,
    textRef: y,
    indexGuessBehavior: Wo.GuessFromOrder
  }), { store: S, itemProps: T, setOpen: j, setValue: b, selectionRef: z, typingRef: U, valuesRef: R, multiple: d, selectedItemTextRef: H, disabled: E, readOnly: le } = we(), G = l(S, n.isActive, I.index), Y = l(S, n.open), K = l(S, n.isSelected, f), oe = l(S, n.isSelectedByFocus, I.index), se = l(S, n.isItemEqualToValue), C = I.index, B = C !== -1, P = o.useRef(null);
  de(() => {
    if (!B) return;
    const s = R.current;
    return s[C] = f, () => {
      delete s[C];
    };
  }, [
    B,
    C,
    f,
    R
  ]), de(() => {
    if (!B) return;
    const s = S.state.value;
    let x = s;
    d && Array.isArray(s) && (x = s.length > 0 ? s[s.length - 1] : void 0), x !== void 0 && ot(f, x, se) && (S.set("selectedIndex", C), y.current && (H.current = y.current));
  }, [
    B,
    C,
    d,
    se,
    S,
    f,
    H
  ]);
  const re = o.useRef(null), L = o.useRef("mouse"), Z = o.useRef(!1), { getButtonProps: _, buttonRef: O } = Et({
    disabled: a,
    focusableWhenDisabled: !0,
    native: c,
    composite: !0
  }), r = {
    disabled: a,
    selected: K,
    highlighted: G
  };
  function u(s) {
    if (E || le) return;
    const x = S.state.value;
    if (d) {
      const ne = Array.isArray(x) ? x : [];
      b(K ? Do(ne, f, se) : [...ne, f], Ee(ft, s));
    } else
      b(f, Ee(ft, s)), j(!1, Ee(ft, s));
  }
  function J() {
    z.current.dragY = 0;
  }
  const D = {
    role: "option",
    "aria-selected": K,
    tabIndex: Y && G ? 0 : -1,
    onKeyDown(s) {
      re.current = s.key, S.set("activeIndex", C), s.key === " " && U.current && s.preventDefault();
    },
    onClick(s) {
      const x = s.type === "click" && L.current !== "touch", ne = s.nativeEvent.pointerType, Ie = x && io(s.nativeEvent) && (ne !== void 0 || G), M = x && !Ie && !Z.current;
      Z.current = !1, !(s.type === "keydown" && re.current === null) && (a || s.type === "keydown" && re.current === " " && U.current || M || (re.current = null, u(s.nativeEvent)));
    },
    onPointerEnter(s) {
      L.current = s.pointerType;
    },
    onPointerMove(s) {
      if (s.pointerType === "mouse" && s.buttons === 1) {
        const x = z.current;
        x.dragY += s.movementY, x.dragY ** 2 >= 64 && (x.allowUnselectedMouseUp = !0);
      }
    },
    onPointerDown(s) {
      L.current = s.pointerType, Z.current = !0, J();
    },
    onMouseUp() {
      if (J(), a || L.current === "touch" || Z.current) return;
      const s = !z.current.allowSelectedMouseUp && K, x = !z.current.allowUnselectedMouseUp && !K;
      s || x || (Z.current = !0, P.current?.click(), Z.current = !1);
    }
  }, ce = Se("div", t, {
    ref: [
      O,
      i,
      I.ref,
      P
    ],
    state: r,
    props: [
      T,
      D,
      m,
      _
    ]
  }), ie = o.useMemo(() => ({
    selected: K,
    index: C,
    textRef: y,
    selectedByFocus: oe,
    hasRegistered: B
  }), [
    K,
    C,
    y,
    oe,
    B
  ]);
  return /* @__PURE__ */ fe(kt.Provider, {
    value: ie,
    children: ce
  });
})), rn = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const p = t.keepMounted ?? !1, { selected: w } = Rt();
  return p || w ? /* @__PURE__ */ fe(rr, {
    ...t,
    ref: i
  }) : null;
}), rr = /* @__PURE__ */ o.memo(/* @__PURE__ */ o.forwardRef((e, t) => {
  const { render: i, className: p, style: w, keepMounted: V, ...f } = e, { selected: h } = Rt(), a = o.useRef(null), { transitionStatus: c, setMounted: m } = St(h), y = Se("span", e, {
    ref: [t, a],
    state: {
      selected: h,
      transitionStatus: c
    },
    props: [{
      "aria-hidden": !0,
      children: "✔️"
    }, f],
    stateAttributesMapping: vt
  });
  return st({
    open: h,
    ref: a,
    onComplete() {
      h || m(!1);
    }
  }), y;
})), nn = /* @__PURE__ */ o.memo(/* @__PURE__ */ o.forwardRef(function(t, i) {
  const { index: p, textRef: w, selectedByFocus: V, hasRegistered: f } = Rt(), { firstItemTextRef: h, selectedItemTextRef: a } = we(), { render: c, className: m, style: y, ...I } = t;
  return Se("div", t, {
    ref: [
      o.useCallback((S) => {
        S && (f && p === 0 && (h.current = S), f && V && (a.current = S));
      }, [
        h,
        a,
        p,
        V,
        f
      ]),
      i,
      w
    ],
    props: I
  });
})), Nt = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { render: p, className: w, style: V, direction: f, keepMounted: h = !1, ...a } = t, c = f === "up", { store: m, popupRef: y, listRef: I, handleScrollArrowVisibility: S, scrollArrowsMountedCountRef: T } = we(), { side: j, scrollDownArrowRef: b, scrollUpArrowRef: z } = bt(), U = l(m, c ? n.scrollUpArrowVisible : n.scrollDownArrowVisible), R = l(m, n.openMethod), d = U && R !== "touch", H = tt(), E = c ? z : b, { mounted: le, transitionStatus: G, setMounted: Y } = St(d);
  de(() => (T.current += 1, m.state.hasScrollArrows || m.set("hasScrollArrows", !0), () => {
    T.current = Math.max(0, T.current - 1), T.current === 0 && m.state.hasScrollArrows && m.set("hasScrollArrows", !1);
  }), [m, T]), st({
    open: d,
    ref: E,
    onComplete() {
      d || Y(!1);
    }
  });
  const K = Se("div", t, {
    ref: [i, E],
    state: {
      direction: f,
      visible: d,
      side: j,
      transitionStatus: G
    },
    props: [{
      "aria-hidden": !0,
      children: c ? "▲" : "▼",
      style: { position: "absolute" },
      onMouseMove(oe) {
        if (oe.movementX === 0 && oe.movementY === 0 || H.isStarted()) return;
        m.set("activeIndex", null);
        function se() {
          const C = m.state.listElement ?? y.current;
          if (!C) return;
          m.set("activeIndex", null), S();
          const B = yt(C.scrollHeight, C.clientHeight), P = rt(C.scrollTop, B), re = P === (c ? 0 : B), L = I.current;
          if (P !== C.scrollTop && (C.scrollTop = P), L.length === 0 && m.set(c ? "scrollUpArrowVisible" : "scrollDownArrowVisible", !re), re) {
            H.clear();
            return;
          }
          if (L.length > 0) {
            const Z = E.current?.offsetHeight || 0;
            C.scrollTop = nr(L, c, P, C.clientHeight, Z, B);
          }
          H.start(40, se);
        }
        H.start(40, se);
      },
      onMouseLeave() {
        H.clear();
      }
    }, a],
    stateAttributesMapping: vt
  });
  return le || h ? K : null;
});
function nr(e, t, i, p, w, V) {
  if (t) {
    let m = 0;
    const y = i + w - 1;
    for (let T = 0; T < e.length; T += 1) {
      const j = e[T];
      if (j && j.offsetTop >= y) {
        m = T;
        break;
      }
    }
    const I = Math.max(0, m - 1), S = e[I];
    return I < m && S ? rt(S.offsetTop - w, V) : 0;
  }
  let f = e.length - 1;
  const h = i + p - w + 1;
  for (let m = 0; m < e.length; m += 1) {
    const y = e[m];
    if (y && y.offsetTop + y.offsetHeight > h) {
      f = Math.max(0, m - 1);
      break;
    }
  }
  const a = Math.min(e.length - 1, f + 1), c = e[a];
  return a > f && c ? rt(c.offsetTop + c.offsetHeight - p + w, V) : V;
}
var sn = /* @__PURE__ */ o.forwardRef(function(t, i) {
  return /* @__PURE__ */ fe(Nt, {
    ...t,
    ref: i,
    direction: "down"
  });
}), ln = /* @__PURE__ */ o.forwardRef(function(t, i) {
  return /* @__PURE__ */ fe(Nt, {
    ...t,
    ref: i,
    direction: "up"
  });
}), Yt = /* @__PURE__ */ o.createContext(void 0);
function sr() {
  const e = o.useContext(Yt);
  if (e === void 0) throw new Error(je(56));
  return e;
}
var an = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { render: p, className: w, style: V, ...f } = t, [h, a] = o.useState(), c = o.useMemo(() => ({
    labelId: h,
    setLabelId: a
  }), [h, a]), m = Se("div", t, {
    ref: i,
    props: [{
      role: "group",
      "aria-labelledby": h
    }, f]
  });
  return /* @__PURE__ */ fe(Yt.Provider, {
    value: c,
    children: m
  });
}), cn = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { render: p, className: w, style: V, id: f, ...h } = t, { setLabelId: a } = sr(), c = So(f);
  return de(() => {
    a(c);
  }, [c, a]), Se("div", t, {
    ref: i,
    props: [{ id: c }, h]
  });
});
export {
  nn as a,
  tn as c,
  Jr as d,
  Zr as f,
  Xr as h,
  sn as i,
  en as l,
  jr as m,
  an as n,
  rn as o,
  Kr as p,
  ln as r,
  on as s,
  cn as t,
  Qr as u
};

//# sourceMappingURL=SelectGroupLabel.js.map