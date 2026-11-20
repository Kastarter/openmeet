import { a as jt } from "./rolldown-runtime.js";
import { i as Yt, t as qt } from "./vendor/react.js";
import { l as ut } from "./floating-ui.utils.dom.js";
import { n as Re, t as fe } from "./useIsoLayoutEffect.js";
import { c as Xe, d as Wt, i as zt, r as It, s as $t, t as Se, u as pt } from "./useRenderElement.js";
import { t as Pt } from "./useButton.js";
import { n as Gt, t as Xt } from "./visuallyHidden.js";
import { P as Kt, S as Zt, X as Jt, Z as l, a as Qt, et as A, i as eo, k as to, r as oo, s as ro, tt as no } from "./popupStateMapping.js";
import { t as so } from "./isElementDisabled.js";
import { t as Tt } from "./useControlled.js";
import { t as Et } from "./useValueAsRef.js";
import { t as mt } from "./owner.js";
import { t as lo } from "./addEventListener.js";
import { n as io } from "./useAnimationFrame.js";
import { n as tt } from "./useTimeout.js";
import { T as ao, j as co } from "./composite.js";
import { n as uo } from "./engine.js";
import { n as dt } from "./shadowDom.js";
import { t as fo } from "./element.js";
import { E as po, m as ft, r as mo, t as Ee, v as ht } from "./createBaseUIEventDetails.js";
import { a as go, n as ho, o as So, r as vo } from "./useScrollLock.js";
import { t as xo } from "./useBaseUiId.js";
import { a as St, i as vt, t as st } from "./useOpenChangeComplete.js";
import { a as yo, n as bo, o as Ro, r as wo, t as Io } from "./usePositioner.js";
import { n as To, t as Mo } from "./useTypeahead.js";
import { i as Ao, r as Co, s as Vt, t as Po, u as Eo } from "./FormContext.js";
import { t as Ht } from "./useLabelableId.js";
import { a as Vo, c as Ho, d as Lo, i as Oo, l as Ge, o as Ne, r as Do, s as ot, t as Uo, u as Fo } from "./resolveValueLabel.js";
import { n as Bo, r as ko } from "./resolveAriaLabelledBy.js";
import { t as No } from "./useValueChanged.js";
import { t as Ze } from "./clamp.js";
import { n as xt, r as rt, t as gt } from "./styles.js";
import { t as _o } from "./getPseudoElementBounds.js";
import { t as jo } from "./inertValue.js";
import { n as Yo, t as qo } from "./useCompositeListItem.js";
import { t as Wo } from "./CompositeList.js";
import { n as zo } from "./DirectionContext.js";
import { t as $o } from "./useAnchoredPopupScrollLock.js";
import { t as Go } from "./ToolbarRootContext.js";
import { o as Xo } from "./composite2.js";
import { t as Ko } from "./CSPContext.js";
var o = /* @__PURE__ */ jt(Yt(), 1);
function Zo(e) {
  const [t, i] = o.useState({
    current: e,
    previous: null
  });
  return e !== t.current && i({
    current: e,
    previous: t.current
  }), t.previous;
}
var Lt = /* @__PURE__ */ o.createContext(null), Ot = /* @__PURE__ */ o.createContext(null);
function we() {
  const e = o.useContext(Lt);
  if (e === null) throw new Error(Xe(60));
  return e;
}
function Dt() {
  const e = o.useContext(Ot);
  if (e === null) throw new Error(Xe(61));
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
  hasNullItemLabel: A((e, t) => t ? Uo(e.items) : !1),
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
}, se = qt();
function Zr(e) {
  const { id: t, value: i, defaultValue: p = null, onValueChange: w, open: V, defaultOpen: f = !1, onOpenChange: h, name: a, form: c, autoComplete: m, disabled: x = !1, readOnly: I = !1, required: S = !1, modal: T = !0, actionsRef: X, inputRef: b, onOpenChangeComplete: q, items: U, multiple: R = !1, itemToStringLabel: d, itemToStringValue: H, isItemEqualToValue: E = Ho, highlightItemOnHover: ie = !0, children: $ } = e, { clearErrors: _ } = Po(), { setDirty: K, setTouched: oe, setFocused: le, validityData: C, setFilled: B, name: P, disabled: re, validation: L, validationMode: Z } = Vt(), W = Ht({ id: t }), O = re || x, r = P ?? a, [u, J] = Tt({
    controlled: i,
    default: R ? p ?? It : p,
    name: "Select",
    state: "value"
  }), [D, ue] = Tt({
    controlled: V,
    default: f,
    name: "Select",
    state: "open"
  }), ae = o.useRef([]), s = o.useRef([]), y = o.useRef(null), ne = o.useRef(null), Ie = o.useRef(0), M = o.useRef(null), j = o.useRef([]), F = o.useRef(!1), ve = o.useRef(null), Q = o.useRef(null), Y = o.useRef({
    allowSelectedMouseUp: !1,
    allowUnselectedMouseUp: !1,
    dragY: 0
  }), ce = o.useRef(!1), { mounted: ee, setMounted: te, transitionStatus: N } = St(D), { openMethod: z, triggerProps: ge } = vo(D), v = Wt(() => new Jt({
    id: W,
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
  })).current, Ve = l(v, n.activeIndex), he = l(v, n.selectedIndex), xe = l(v, n.triggerElement), Te = l(v, n.positionerElement), He = Zo(z), Ue = z ?? He ?? null, We = o.useMemo(() => R ? "" : Ne(u, H), [
    R,
    u,
    H
  ]), Me = o.useMemo(() => R && Array.isArray(u) ? u.map((g) => Ne(g, H)) : Ne(u, H), [
    R,
    u,
    H
  ]);
  Ao(Et(v.state.triggerElement), W, u, Re(() => Me), !O, a);
  const Le = o.useRef(u), G = R ? Array.isArray(u) && u.length > 0 : u != null && Ne(u, H) !== "";
  fe(() => {
    u !== Le.current && v.set("forceMount", !0);
  }, [v, u]), fe(() => {
    B(G);
  }, [G, B]), fe(function() {
    const k = j.current;
    let me;
    if (R) {
      const de = Array.isArray(u) ? u : [];
      if (de.length === 0) me = null;
      else {
        const De = de[de.length - 1], ke = Ge(k, De, E);
        me = ke === -1 ? null : ke;
      }
    } else {
      const de = Ge(k, u, E);
      me = de === -1 ? null : de;
    }
    me === null && (Q.current = null), !D && v.set("selectedIndex", me);
  }, [
    G,
    R,
    D,
    u,
    j,
    E,
    v,
    Q
  ]);
  function Oe(g) {
    const k = C.initialValue;
    return Array.isArray(g) && Array.isArray(k) ? !ko(g, k, (me, de) => ot(me, de, E)) : g !== k;
  }
  No(u, () => {
    _(r), K(Oe(u)), L.change(u);
  });
  const Ae = Re((g, k) => {
    h?.(g, k), !k.isCanceled && (ue(g), !g && (k.reason === "focus-out" || k.reason === "outside-press") && (oe(!0), le(!1), Z === "onBlur" && L.commit(u)));
  }), pe = Re(() => {
    te(!1), v.update({
      activeIndex: null,
      openMethod: null
    }), q?.(!1);
  });
  st({
    enabled: !X,
    open: D,
    ref: y,
    onComplete() {
      D || pe();
    }
  }), o.useImperativeHandle(X, () => ({ unmount: pe }), [pe]);
  const Fe = Re((g, k) => {
    w?.(g, k), !k.isCanceled && J(g);
  }), ze = Re(() => {
    const g = v.state.listElement || y.current;
    if (!g) return;
    const k = xt(g.scrollHeight, g.clientHeight), me = rt(g.scrollTop, k), de = me > 0, De = me < k;
    v.state.scrollUpArrowVisible !== de && v.set("scrollUpArrowVisible", de), v.state.scrollDownArrowVisible !== De && v.set("scrollDownArrowVisible", De);
  }), Ce = yo({
    open: D,
    onOpenChange: Ae,
    elements: {
      reference: xe,
      floating: Te
    }
  }), ye = go(Ce, {
    enabled: !I && !O,
    event: "mousedown"
  }), _e = Zt(Ce), Pe = To(Ce, {
    enabled: !I && !O,
    listRef: ae,
    activeIndex: Ve,
    selectedIndex: he,
    disabledIndices: It,
    onNavigate(g) {
      g === null && !D || v.set("activeIndex", g);
    },
    focusItemOnHover: ie
  }), je = Mo(Ce, {
    enabled: !I && !O && (D || !R),
    listRef: s,
    activeIndex: Ve,
    selectedIndex: he,
    disabledIndices: (g) => so(ae.current[g]),
    onMatch(g) {
      D ? v.set("activeIndex", g) : Fe(j.current[g], Ee("none"));
    },
    onTyping(g) {
      F.current = g;
    }
  }), Ye = o.useMemo(() => {
    const g = pt(je.reference, Pe.reference, _e.reference, ye.reference, ge);
    return W && (g.id = W), g;
  }, [
    ye.reference,
    je.reference,
    Pe.reference,
    _e.reference,
    ge,
    W
  ]), qe = o.useMemo(() => pt(ro, je.floating, Pe.floating, _e.floating), [
    je.floating,
    Pe.floating,
    _e.floating
  ]), Ke = Pe.item ?? zt;
  no(() => {
    v.update({
      popupProps: qe,
      triggerProps: Ye
    });
  }), fe(() => {
    v.update({
      id: W,
      modal: T,
      multiple: R,
      value: u,
      open: D,
      mounted: ee,
      transitionStatus: N,
      popupProps: qe,
      triggerProps: Ye,
      items: U,
      itemToStringLabel: d,
      itemToStringValue: H,
      isItemEqualToValue: E,
      openMethod: Ue
    });
  }, [
    v,
    W,
    T,
    R,
    u,
    D,
    ee,
    N,
    qe,
    Ye,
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
    highlightItemOnHover: ie,
    setValue: Fe,
    setOpen: Ae,
    listRef: ae,
    popupRef: y,
    scrollHandlerRef: ne,
    handleScrollArrowVisibility: ze,
    scrollArrowsMountedCountRef: Ie,
    itemProps: Ke,
    valueRef: M,
    valuesRef: j,
    labelsRef: s,
    typingRef: F,
    selectionRef: Y,
    firstItemTextRef: ve,
    selectedItemTextRef: Q,
    validation: L,
    onOpenChangeComplete: q,
    alignItemWithTriggerActiveRef: ce,
    initialValueRef: Le
  }), [
    v,
    r,
    S,
    O,
    I,
    R,
    ie,
    Fe,
    Ae,
    Ke,
    L,
    q,
    ze
  ]), it = $t(b, L.inputRef), be = R && Array.isArray(u) && u.length > 0, Be = R ? void 0 : r, at = o.useMemo(() => !R || !Array.isArray(u) || !r ? null : u.map((g) => {
    const k = Ne(g, H);
    return /* @__PURE__ */ (0, se.jsx)("input", {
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
  return /* @__PURE__ */ (0, se.jsx)(Lt.Provider, {
    value: lt,
    children: /* @__PURE__ */ (0, se.jsxs)(Ot.Provider, {
      value: Ce,
      children: [
        $,
        /* @__PURE__ */ (0, se.jsx)("input", {
          ...L.getValidationProps(O, {
            onFocus() {
              v.state.triggerElement?.focus({ focusVisible: !0 });
            },
            onChange(g) {
              if (g.nativeEvent.defaultPrevented || O || I) return;
              const k = g.currentTarget.value, me = Ee(ht, g.nativeEvent);
              function de() {
                if (R) return;
                const De = k.toLowerCase();
                let ke = j.current.findIndex((ct) => Ne(ct, H).toLowerCase() === De || Vo(ct, d).toLowerCase() === De);
                ke === -1 && (ke = j.current.findIndex((ct, _t) => {
                  const wt = s.current[_t];
                  return wt != null && wt.toLowerCase() === De;
                }));
                const Rt = ke === -1 ? void 0 : j.current[ke];
                Rt != null && Fe(Rt, me);
              }
              v.set("forceMount", !0), queueMicrotask(de);
            }
          }),
          id: W && Be == null ? `${W}-hidden-input` : void 0,
          form: c,
          name: Be,
          autoComplete: m,
          value: We,
          disabled: O,
          required: S && !be,
          readOnly: I,
          ref: it,
          style: r ? Gt : Xt,
          tabIndex: -1,
          "aria-hidden": !0,
          suppressHydrationWarning: !0
        }),
        at
      ]
    })
  });
}
var Je = 2, Jo = 400, Qo = {
  ...eo,
  ...Eo,
  popupSide: (e) => e ? { "data-popup-side": e } : null,
  value: () => null
}, Jr = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { render: p, className: w, id: V, disabled: f = !1, nativeButton: h = !0, style: a, ...c } = t, { setTouched: m, setFocused: x, validationMode: I, state: S, disabled: T } = Vt(), { labelId: X } = Co(), { store: b, setOpen: q, selectionRef: U, validation: R, readOnly: d, required: H, alignItemWithTriggerActiveRef: E, disabled: ie } = we(), $ = T || ie || f, _ = l(b, n.open), K = l(b, n.mounted), oe = l(b, n.value), le = l(b, n.triggerProps), C = l(b, n.positionerElement), B = l(b, n.listElement), P = l(b, n.popupSide), re = l(b, n.id), L = l(b, n.labelId), Z = l(b, n.hasSelectedValue), W = K && C ? P : null, O = V ?? re, r = Bo(X, L);
  Ht({ id: O });
  const u = Et(C), J = o.useRef(null), { getButtonProps: D, buttonRef: ue } = Pt({
    disabled: $,
    native: h
  }), ae = Re((F) => {
    b.set("triggerElement", F);
  }), s = tt(), y = tt(), ne = tt();
  o.useEffect(() => {
    if (_)
      return ne.start(Jo, () => {
        U.current.allowUnselectedMouseUp = !0, U.current.allowSelectedMouseUp = !0;
      }), () => {
        ne.clear();
      };
    U.current = {
      allowSelectedMouseUp: !1,
      allowUnselectedMouseUp: !1,
      dragY: 0
    }, y.clear();
  }, [
    _,
    U,
    y,
    ne
  ]);
  const Ie = pt(le, {
    id: O,
    role: "combobox",
    "aria-expanded": _ ? "true" : "false",
    "aria-haspopup": "listbox",
    "aria-controls": _ ? B?.id ?? fo(C)?.id : void 0,
    "aria-labelledby": r,
    "aria-readonly": d || void 0,
    "aria-required": H || void 0,
    tabIndex: $ ? -1 : 0,
    onFocus(F) {
      x(!0), _ && E.current && q(!1, Ee(ht, F.nativeEvent)), s.start(0, () => {
        b.set("forceMount", !0);
      });
    },
    onBlur(F) {
      dt(C, F.relatedTarget) || (m(!0), x(!1), I === "onBlur" && R.commit(oe));
    },
    onMouseDown(F) {
      if (_) return;
      const ve = mt(F.currentTarget);
      function Q(Y) {
        if (!J.current) return;
        const ce = Y.target;
        if (dt(J.current, ce) || dt(u.current, ce)) return;
        const ee = _o(J.current);
        Y.clientX >= ee.left - Je && Y.clientX <= ee.right + Je && Y.clientY >= ee.top - Je && Y.clientY <= ee.bottom + Je || q(!1, Ee(mo, Y));
      }
      y.start(0, () => {
        ve.addEventListener("mouseup", Q, { once: !0 });
      });
    }
  }, c, D), M = R.getValidationProps($, Ie);
  M.role = "combobox";
  const j = {
    ...S,
    open: _,
    disabled: $,
    value: oe,
    readOnly: d,
    popupSide: W,
    placeholder: !Z
  };
  return Se("button", t, {
    ref: [
      i,
      J,
      ue,
      ae
    ],
    state: j,
    stateAttributesMapping: Qo,
    props: M
  });
}), er = { value: () => null }, Qr = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { className: p, render: w, children: V, placeholder: f, style: h, ...a } = t, { store: c, valueRef: m } = we(), x = l(c, n.value), I = l(c, n.items), S = l(c, n.itemToStringLabel), T = l(c, n.hasSelectedValue), X = !T && f != null && V == null, b = l(c, n.hasNullItemLabel, X), q = {
    value: x,
    placeholder: !T
  };
  let U = null;
  return typeof V == "function" ? U = V(x) : V != null ? U = V : !T && f != null && !b ? U = f : Array.isArray(x) ? U = Do(x, I, S) : U = Oo(x, I, S), Se("span", t, {
    state: q,
    ref: [i, m],
    props: [{ children: U }, a],
    stateAttributesMapping: er
  });
}), en = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { render: p, className: w, style: V, ...f } = t, { store: h } = we();
  return Se("span", t, {
    state: { open: l(h, n.open) },
    ref: i,
    props: [{
      "aria-hidden": !0,
      children: "▼"
    }, f],
    stateAttributesMapping: Qt
  });
}), tr = /* @__PURE__ */ o.createContext(void 0), tn = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { store: p } = we(), w = l(p, n.mounted), V = l(p, n.forceMount);
  return w || V ? /* @__PURE__ */ (0, se.jsx)(tr.Provider, {
    value: !0,
    children: /* @__PURE__ */ (0, se.jsx)(to, {
      ref: i,
      ...t
    })
  }) : null;
}), Ut = /* @__PURE__ */ o.createContext(void 0);
function yt() {
  const e = o.useContext(Ut);
  if (!e) throw new Error(Xe(59));
  return e;
}
function nt(e, t) {
  e && Object.assign(e.style, t);
}
var Ft = {
  position: "relative",
  maxHeight: "100%",
  overflowX: "hidden",
  overflowY: "auto"
}, or = { position: "fixed" }, on = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { anchor: p, positionMethod: w = "absolute", className: V, render: f, side: h = "bottom", align: a = "center", sideOffset: c = 0, alignOffset: m = 0, collisionBoundary: x = "clipping-ancestors", collisionPadding: I, arrowPadding: S = 5, sticky: T = !1, disableAnchorTracking: X, alignItemWithTrigger: b = !0, collisionAvoidance: q = Kt, style: U, ...R } = t, { store: d, listRef: H, labelsRef: E, alignItemWithTriggerActiveRef: ie, selectedItemTextRef: $, valuesRef: _, initialValueRef: K, popupRef: oe, setValue: le } = we(), C = Dt(), B = l(d, n.open), P = l(d, n.mounted), re = l(d, n.modal), L = l(d, n.value), Z = l(d, n.openMethod), W = l(d, n.positionerElement), O = l(d, n.triggerElement), r = l(d, n.isItemEqualToValue), u = l(d, n.transitionStatus), J = o.useRef(null), D = o.useRef(null), [ue, ae] = o.useState(b), s = P && ue && Z !== "touch";
  !P && ue !== b && ae(b), fe(() => {
    P || (n.scrollUpArrowVisible(d.state) && d.set("scrollUpArrowVisible", !1), n.scrollDownArrowVisible(d.state) && d.set("scrollDownArrowVisible", !1));
  }, [d, P]), o.useImperativeHandle(ie, () => s), $o((s || re) && B, Z === "touch", W, O);
  const y = wo({
    anchor: p,
    floatingRootContext: C,
    positionMethod: w,
    mounted: P,
    side: h,
    sideOffset: c,
    align: a,
    alignOffset: m,
    arrowPadding: S,
    collisionBoundary: x,
    collisionPadding: I,
    sticky: T,
    disableAnchorTracking: X ?? s,
    collisionAvoidance: q,
    keepMounted: !0
  }), ne = s ? "none" : y.side, Ie = s ? or : y.positionerStyles, M = {
    open: B,
    side: ne,
    align: y.align,
    anchorHidden: y.anchorHidden
  };
  fe(() => {
    d.set("popupSide", y.side);
  }, [d, y.side]);
  const j = Io(t, M, {
    styles: Ie,
    transitionStatus: u,
    props: R,
    refs: [i, Re((Y) => {
      d.set("positionerElement", Y);
    })],
    hidden: !P,
    inert: !B
  }), F = o.useRef(0), ve = Re((Y) => {
    if (Y.size === 0 && F.current === 0 || _.current.length === 0) return;
    const ce = F.current;
    if (F.current = Y.size, Y.size === ce) return;
    const ee = Ee(ht);
    if (ce !== 0 && !d.state.multiple && L !== null && Ge(_.current, L, r) === -1) {
      const te = K.current, N = te != null && Ge(_.current, te, r) !== -1 ? te : null;
      le(N, ee), N === null && (d.set("selectedIndex", null), $.current = null);
    }
    if (ce !== 0 && d.state.multiple && Array.isArray(L)) {
      const te = (z) => Ge(_.current, z, r) !== -1, N = L.filter((z) => te(z));
      (N.length !== L.length || N.some((z) => !Lo(L, z, r))) && (le(N, ee), N.length === 0 && (d.set("selectedIndex", null), $.current = null));
    }
    if (B && s) {
      d.update({
        scrollUpArrowVisible: !1,
        scrollDownArrowVisible: !1
      });
      const te = { height: "" };
      nt(W, te), nt(oe.current, te);
    }
  }), Q = o.useMemo(() => ({
    ...y,
    side: ne,
    alignItemWithTriggerActive: s,
    setControlledAlignItemWithTrigger: ae,
    scrollUpArrowRef: J,
    scrollDownArrowRef: D
  }), [
    y,
    ne,
    s,
    ae
  ]);
  return /* @__PURE__ */ (0, se.jsx)(Wo, {
    elementsRef: H,
    labelsRef: E,
    onMapChange: ve,
    children: /* @__PURE__ */ (0, se.jsxs)(Ut.Provider, {
      value: Q,
      children: [P && re && /* @__PURE__ */ (0, se.jsx)(ho, {
        inert: jo(!B),
        cutout: O
      }), j]
    })
  });
}), rr = {
  ...oo,
  ...vt
}, rn = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { render: p, className: w, style: V, finalFocus: f, ...h } = t, { store: a, popupRef: c, onOpenChangeComplete: m, setOpen: x, valueRef: I, firstItemTextRef: S, selectedItemTextRef: T, multiple: X, handleScrollArrowVisibility: b, scrollHandlerRef: q, listRef: U, highlightItemOnHover: R } = we(), { side: d, align: H, alignItemWithTriggerActive: E, isPositioned: ie, setControlledAlignItemWithTrigger: $ } = yt(), _ = Go(!0) != null, K = Dt(), oe = zo(), { nonce: le, disableStyleElements: C } = Ko(), B = l(a, n.id), P = l(a, n.open), re = l(a, n.openMethod), L = l(a, n.mounted), Z = l(a, n.popupProps), W = l(a, n.transitionStatus), O = l(a, n.triggerElement), r = l(a, n.positionerElement), u = l(a, n.listElement), J = o.useRef(!1), D = o.useRef(!1), ue = o.useRef({}), ae = io(), s = Re((M) => {
    if (!r || !c.current || !D.current) return;
    if (J.current || !E) {
      b();
      return;
    }
    const j = r.style.top === "0px", F = r.style.bottom === "0px";
    if (!j && !F) {
      b();
      return;
    }
    const ve = At(r), Q = $e(r.getBoundingClientRect().height, "y", ve), Y = mt(r), ce = ut(r), ee = ce.getComputedStyle(r), te = parseFloat(ee.marginTop), N = parseFloat(ee.marginBottom), z = Mt(ce.getComputedStyle(c.current)), ge = Math.min(Y.documentElement.clientHeight - te - N, z), v = M.scrollTop, Ve = Qe(M);
    let he = 0, xe = null, Te = !1, He = !1;
    const Ue = (G) => {
      r.style.height = `${G}px`;
    }, We = (G, Oe) => {
      const Ae = Ze(G, 0, ge - Q);
      Ae > 0 && Ue(Q + Ae), M.scrollTop = Oe, ge - (Q + Ae) <= 1 && (J.current = !0), b();
    }, Me = j ? Ve - v : v, Le = Math.min(Q + Me, ge);
    if (he = Le, Me <= 1) {
      We(Me, j ? Ve : 0);
      return;
    }
    if (ge - Le > 1 ? j ? He = !0 : xe = 0 : (Te = !0, F && v < Ve && (xe = v - (Me - (Q + Me - ge)))), he = Math.ceil(he), he !== 0 && Ue(he), He || xe != null) {
      const G = Qe(M), Oe = He ? G : Ze(xe, 0, G);
      Math.abs(M.scrollTop - Oe) > 1 && (M.scrollTop = Oe);
    }
    (Te || he >= ge - 1) && (J.current = !0), b();
  });
  o.useImperativeHandle(q, () => s, [s]), st({
    open: P,
    ref: c,
    onComplete() {
      P && m?.(!0);
    }
  });
  const y = {
    open: P,
    transitionStatus: W,
    side: d,
    align: H
  };
  fe(() => {
    !r || !c.current || Object.keys(ue.current).length || (ue.current = {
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
  }, [c, r]), fe(() => {
    P || E || (D.current = !1, J.current = !1, nt(r, ue.current));
  }, [
    P,
    E,
    r,
    c
  ]), fe(() => {
    const M = c.current;
    if (!P || !O || !r || !M || E && !ie || a.state.transitionStatus === "ending") return;
    if (!E) {
      D.current = !0, ae.request(b), M.style.removeProperty("--transform-origin");
      return;
    }
    const j = nr(M);
    M.style.removeProperty("--transform-origin");
    try {
      let F = T.current;
      F?.isConnected || (F = !n.hasSelectedValue(a.state) && S.current?.isConnected ? S.current : null);
      const ve = I.current, Q = ut(r), Y = Q.getComputedStyle(r), ce = Q.getComputedStyle(M), ee = mt(O), te = At(O), N = et(O.getBoundingClientRect(), te), z = et(r.getBoundingClientRect(), te), ge = N.height, v = u || M, Ve = v.scrollHeight, he = parseFloat(ce.borderBottomWidth), xe = parseFloat(Y.marginTop) || 10, Te = parseFloat(Y.marginBottom) || 10, He = parseFloat(Y.minHeight) || 100, Ue = Mt(ce), We = 5, Me = 5, Le = 20, G = ee.documentElement.clientHeight - xe - Te, Oe = ee.documentElement.clientWidth, Ae = G - N.bottom + ge;
      let pe, Fe = oe === "rtl" ? N.right - z.width : N.left, ze = 0;
      if (F && ve) {
        const be = et(ve.getBoundingClientRect(), te);
        pe = et(F.getBoundingClientRect(), te), Fe = z.left + (oe === "rtl" ? be.right - pe.right : be.left - pe.left);
        const Be = be.top - N.top + be.height / 2;
        ze = pe.top - z.top + pe.height / 2 - Be;
      }
      const Ce = Ae + ze + Te + he;
      let ye = Math.min(G, Ce);
      const _e = G - xe - Te, Pe = Ce - ye, je = Oe - Me;
      r.style.left = `${Ze(Fe, We, je - z.width)}px`, r.style.height = `${ye}px`, r.style.maxHeight = "none", r.style.marginTop = `${xe}px`, r.style.marginBottom = `${Te}px`, M.style.height = "100%";
      const Ye = Qe(v), qe = Pe >= Ye - 1;
      qe && (ye = Math.min(G, z.height) - (Pe - Ye));
      const Ke = N.top < Le || N.bottom > G - Le || Math.ceil(ye) + 1 < Math.min(Ve, He), lt = (Q.visualViewport?.scale ?? 1) !== 1 && uo;
      if (Ke || lt) {
        D.current = !0, nt(r, ue.current), $(!1);
        return;
      }
      const it = Math.max(He, ye);
      if (qe) {
        const be = Math.max(0, G - Ce);
        r.style.top = z.height >= _e ? "0" : `${be}px`, r.style.height = `${ye}px`, v.scrollTop = Qe(v);
      } else
        r.style.bottom = "0", v.scrollTop = Pe;
      if (pe) {
        const be = z.top, Be = z.height, at = pe.top + pe.height / 2, g = Ze(Be > 0 ? (at - be) / Be * 100 : 50, 0, 100);
        M.style.setProperty("--transform-origin", `50% ${g}%`);
      }
      (it === G || ye >= Ue) && (J.current = !0), b(), R && a.state.selectedIndex === null && a.state.activeIndex === null && U.current[0] != null && a.set("activeIndex", 0), D.current = !0;
    } finally {
      j();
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
    $,
    ae,
    u,
    U,
    R,
    oe,
    ie
  ]), o.useEffect(() => {
    if (!E || !r || !P) return;
    const M = ut(r);
    function j(F) {
      x(!1, Ee(po, F));
    }
    return lo(M, "resize", j);
  }, [
    x,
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
      "aria-multiselectable": X || void 0,
      id: `${B}-list`
    },
    onKeyDown(M) {
      _ && Xo.has(M.key) && M.stopPropagation();
    },
    onScroll(M) {
      u || s(M.currentTarget);
    },
    ...E && { style: u ? { height: "100%" } : Ft }
  }, Ie = Se("div", t, {
    ref: [i, c],
    state: y,
    stateAttributesMapping: rr,
    props: [
      Z,
      ne,
      bo(W),
      { className: !u && E ? gt.className : void 0 },
      h
    ]
  });
  return /* @__PURE__ */ (0, se.jsxs)(o.Fragment, { children: [!C && gt.getElement(le), /* @__PURE__ */ (0, se.jsx)(So, {
    context: K,
    modal: !1,
    disabled: !L,
    openInteractionType: re,
    returnFocus: f,
    restoreFocus: !0,
    children: Ie
  })] });
});
function Mt(e) {
  const t = e.maxHeight || "";
  return t.endsWith("px") && parseFloat(t) || 1 / 0;
}
function Qe(e) {
  return xt(e.scrollHeight, e.clientHeight);
}
function At(e) {
  return Ro.getScale(e);
}
function $e(e, t, i) {
  return e / i[t];
}
function et(e, t) {
  return ao({
    x: $e(e.x, "x", t),
    y: $e(e.y, "y", t),
    width: $e(e.width, "x", t),
    height: $e(e.height, "y", t)
  });
}
var Ct = [
  ["transform", "none"],
  ["scale", "1"],
  ["translate", "0 0"]
];
function nr(e) {
  const { style: t } = e, i = {};
  for (const [p, w] of Ct)
    i[p] = t.getPropertyValue(p), t.setProperty(p, w, "important");
  return () => {
    for (const [p] of Ct) {
      const w = i[p];
      w ? t.setProperty(p, w) : t.removeProperty(p);
    }
  };
}
var nn = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { render: p, className: w, style: V, ...f } = t, { store: h, scrollHandlerRef: a } = we(), { alignItemWithTriggerActive: c } = yt(), m = l(h, n.hasScrollArrows), x = l(h, n.openMethod), I = l(h, n.multiple), S = {
    id: `${l(h, n.id)}-list`,
    role: "listbox",
    "aria-multiselectable": I || void 0,
    onScroll(T) {
      a.current?.(T.currentTarget);
    },
    ...c && { style: Ft },
    className: m && x !== "touch" ? gt.className : void 0
  };
  return Se("div", t, {
    ref: [i, Re((T) => {
      h.set("listElement", T);
    })],
    props: [S, f]
  });
}), Bt = /* @__PURE__ */ o.createContext(void 0);
function bt() {
  const e = o.useContext(Bt);
  if (!e) throw new Error(Xe(57));
  return e;
}
var sn = /* @__PURE__ */ o.memo(/* @__PURE__ */ o.forwardRef(function(t, i) {
  const { render: p, className: w, style: V, value: f = null, label: h, disabled: a = !1, nativeButton: c = !1, ...m } = t, x = o.useRef(null), I = Yo({
    label: h,
    textRef: x,
    indexGuessBehavior: qo.GuessFromOrder
  }), { store: S, itemProps: T, setOpen: X, setValue: b, selectionRef: q, typingRef: U, valuesRef: R, multiple: d, selectedItemTextRef: H, disabled: E, readOnly: ie } = we(), $ = l(S, n.isActive, I.index), _ = l(S, n.open), K = l(S, n.isSelected, f), oe = l(S, n.isSelectedByFocus, I.index), le = l(S, n.isItemEqualToValue), C = I.index, B = C !== -1, P = o.useRef(null);
  fe(() => {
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
  ]), fe(() => {
    if (!B) return;
    const s = S.state.value;
    let y = s;
    d && Array.isArray(s) && (y = s.length > 0 ? s[s.length - 1] : void 0), y !== void 0 && ot(f, y, le) && (S.set("selectedIndex", C), x.current && (H.current = x.current));
  }, [
    B,
    C,
    d,
    le,
    S,
    f,
    H
  ]);
  const re = o.useRef(null), L = o.useRef("mouse"), Z = o.useRef(!1), { getButtonProps: W, buttonRef: O } = Pt({
    disabled: a,
    focusableWhenDisabled: !0,
    native: c,
    composite: !0
  }), r = {
    disabled: a,
    selected: K,
    highlighted: $
  };
  function u(s) {
    if (E || ie) return;
    const y = S.state.value;
    if (d) {
      const ne = Array.isArray(y) ? y : [];
      b(K ? Fo(ne, f, le) : [...ne, f], Ee(ft, s));
    } else
      b(f, Ee(ft, s)), X(!1, Ee(ft, s));
  }
  function J() {
    q.current.dragY = 0;
  }
  const D = {
    role: "option",
    "aria-selected": K,
    tabIndex: _ && $ ? 0 : -1,
    onKeyDown(s) {
      re.current = s.key, S.set("activeIndex", C), s.key === " " && U.current && s.preventDefault();
    },
    onClick(s) {
      const y = s.type === "click" && L.current !== "touch", ne = s.nativeEvent.pointerType, Ie = y && co(s.nativeEvent) && (ne !== void 0 || $), M = y && !Ie && !Z.current;
      Z.current = !1, !(s.type === "keydown" && re.current === null) && (a || s.type === "keydown" && re.current === " " && U.current || M || (re.current = null, u(s.nativeEvent)));
    },
    onPointerEnter(s) {
      L.current = s.pointerType;
    },
    onPointerMove(s) {
      if (s.pointerType === "mouse" && s.buttons === 1) {
        const y = q.current;
        y.dragY += s.movementY, y.dragY ** 2 >= 64 && (y.allowUnselectedMouseUp = !0);
      }
    },
    onPointerDown(s) {
      L.current = s.pointerType, Z.current = !0, J();
    },
    onMouseUp() {
      if (J(), a || L.current === "touch" || Z.current) return;
      const s = !q.current.allowSelectedMouseUp && K, y = !q.current.allowUnselectedMouseUp && !K;
      s || y || (Z.current = !0, P.current?.click(), Z.current = !1);
    }
  }, ue = Se("div", t, {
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
      W
    ]
  }), ae = o.useMemo(() => ({
    selected: K,
    index: C,
    textRef: x,
    selectedByFocus: oe,
    hasRegistered: B
  }), [
    K,
    C,
    x,
    oe,
    B
  ]);
  return /* @__PURE__ */ (0, se.jsx)(Bt.Provider, {
    value: ae,
    children: ue
  });
})), ln = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const p = t.keepMounted ?? !1, { selected: w } = bt();
  return p || w ? /* @__PURE__ */ (0, se.jsx)(sr, {
    ...t,
    ref: i
  }) : null;
}), sr = /* @__PURE__ */ o.memo(/* @__PURE__ */ o.forwardRef((e, t) => {
  const { render: i, className: p, style: w, keepMounted: V, ...f } = e, { selected: h } = bt(), a = o.useRef(null), { transitionStatus: c, setMounted: m } = St(h), x = Se("span", e, {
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
  }), x;
})), an = /* @__PURE__ */ o.memo(/* @__PURE__ */ o.forwardRef(function(t, i) {
  const { index: p, textRef: w, selectedByFocus: V, hasRegistered: f } = bt(), { firstItemTextRef: h, selectedItemTextRef: a } = we(), { render: c, className: m, style: x, ...I } = t;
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
})), kt = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { render: p, className: w, style: V, direction: f, keepMounted: h = !1, ...a } = t, c = f === "up", { store: m, popupRef: x, listRef: I, handleScrollArrowVisibility: S, scrollArrowsMountedCountRef: T } = we(), { side: X, scrollDownArrowRef: b, scrollUpArrowRef: q } = yt(), U = l(m, c ? n.scrollUpArrowVisible : n.scrollDownArrowVisible), R = l(m, n.openMethod), d = U && R !== "touch", H = tt(), E = c ? q : b, { mounted: ie, transitionStatus: $, setMounted: _ } = St(d);
  fe(() => (T.current += 1, m.state.hasScrollArrows || m.set("hasScrollArrows", !0), () => {
    T.current = Math.max(0, T.current - 1), T.current === 0 && m.state.hasScrollArrows && m.set("hasScrollArrows", !1);
  }), [m, T]), st({
    open: d,
    ref: E,
    onComplete() {
      d || _(!1);
    }
  });
  const K = Se("div", t, {
    ref: [i, E],
    state: {
      direction: f,
      visible: d,
      side: X,
      transitionStatus: $
    },
    props: [{
      "aria-hidden": !0,
      children: c ? "▲" : "▼",
      style: { position: "absolute" },
      onMouseMove(oe) {
        if (oe.movementX === 0 && oe.movementY === 0 || H.isStarted()) return;
        m.set("activeIndex", null);
        function le() {
          const C = m.state.listElement ?? x.current;
          if (!C) return;
          m.set("activeIndex", null), S();
          const B = xt(C.scrollHeight, C.clientHeight), P = rt(C.scrollTop, B), re = P === (c ? 0 : B), L = I.current;
          if (P !== C.scrollTop && (C.scrollTop = P), L.length === 0 && m.set(c ? "scrollUpArrowVisible" : "scrollDownArrowVisible", !re), re) {
            H.clear();
            return;
          }
          if (L.length > 0) {
            const Z = E.current?.offsetHeight || 0;
            C.scrollTop = lr(L, c, P, C.clientHeight, Z, B);
          }
          H.start(40, le);
        }
        H.start(40, le);
      },
      onMouseLeave() {
        H.clear();
      }
    }, a],
    stateAttributesMapping: vt
  });
  return ie || h ? K : null;
});
function lr(e, t, i, p, w, V) {
  if (t) {
    let m = 0;
    const x = i + w - 1;
    for (let T = 0; T < e.length; T += 1) {
      const X = e[T];
      if (X && X.offsetTop >= x) {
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
    const x = e[m];
    if (x && x.offsetTop + x.offsetHeight > h) {
      f = Math.max(0, m - 1);
      break;
    }
  }
  const a = Math.min(e.length - 1, f + 1), c = e[a];
  return a > f && c ? rt(c.offsetTop + c.offsetHeight - p + w, V) : V;
}
var cn = /* @__PURE__ */ o.forwardRef(function(t, i) {
  return /* @__PURE__ */ (0, se.jsx)(kt, {
    ...t,
    ref: i,
    direction: "down"
  });
}), un = /* @__PURE__ */ o.forwardRef(function(t, i) {
  return /* @__PURE__ */ (0, se.jsx)(kt, {
    ...t,
    ref: i,
    direction: "up"
  });
}), Nt = /* @__PURE__ */ o.createContext(void 0);
function ir() {
  const e = o.useContext(Nt);
  if (e === void 0) throw new Error(Xe(56));
  return e;
}
var dn = /* @__PURE__ */ o.forwardRef(function(t, i) {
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
  return /* @__PURE__ */ (0, se.jsx)(Nt.Provider, {
    value: c,
    children: m
  });
}), fn = /* @__PURE__ */ o.forwardRef(function(t, i) {
  const { render: p, className: w, style: V, id: f, ...h } = t, { setLabelId: a } = ir(), c = xo(f);
  return fe(() => {
    a(c);
  }, [c, a]), Se("div", t, {
    ref: i,
    props: [{ id: c }, h]
  });
});
export {
  an as a,
  nn as c,
  tn as d,
  en as f,
  Zr as h,
  cn as i,
  rn as l,
  Jr as m,
  dn as n,
  ln as o,
  Qr as p,
  un as r,
  sn as s,
  fn as t,
  on as u
};

//# sourceMappingURL=SelectGroupLabel.js.map