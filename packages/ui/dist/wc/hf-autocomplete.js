import { a as Rn } from "./rolldown-runtime.js";
import { i as Co, n as yo, r as Eo, t as Ro } from "./vendor/react.js";
import { t as Po } from "./check.js";
import { t as fn } from "./chevron-down.js";
import { n as le, t as Te } from "./useIsoLayoutEffect.js";
import { a as Xe, c as ct, d as mn, i as gn, r as Mt, s as Pn, t as nt, u as hn } from "./useRenderElement.js";
import { t as tn } from "./useButton.js";
import { n as tt } from "./utils.js";
import { c as Vo, s as xn } from "./_shared.js";
import { n as Vn, t as wo } from "./visuallyHidden.js";
import { P as So, S as Ao, X as To, Z as i, et as E, i as Mo, k as Oo, r as jo, s as ko, tt as No } from "./popupStateMapping.js";
import { t as Yt } from "./useControlled.js";
import { t as Fo } from "./useValueAsRef.js";
import { t as _o } from "./owner.js";
import { n as wn } from "./useTimeout.js";
import { I as Lo, N as vt, P as Do, n as Ho, o as qo } from "./composite.js";
import { t as bn } from "./engine.js";
import { n as Ze, r as Nt } from "./shadowDom.js";
import { d as Ot, f as Ye, g as Bo, i as zo, m as Go, n as ht, p as Uo, s as Ko, t as $, v as Ge } from "./createBaseUIEventDetails.js";
import { a as Sn, n as Wo, o as $o, r as Qo } from "./useScrollLock.js";
import { t as An } from "./useBaseUiId.js";
import { a as Xo, i as Yo, t as Tn } from "./useOpenChangeComplete.js";
import { a as Zo, n as Jo, r as er, t as tr } from "./usePositioner.js";
import { n as nr, t as or } from "./useTypeahead.js";
import { a as rr, c as sr, i as ir, o as ar, r as Mn, s as nn, t as lr, u as ur } from "./FormContext.js";
import { t as On } from "./useLabelableId.js";
import { a as pe, c as cr, d as dr, l as Zt, n as pr, o as xt, s as It, t as fr, u as mr } from "./resolveValueLabel.js";
import { n as jn, r as gr } from "./resolveAriaLabelledBy.js";
import { t as jt } from "./useValueChanged.js";
import { t as hr } from "./getPseudoElementBounds.js";
import { t as xr } from "./inertValue.js";
import { n as br, t as vr } from "./useCompositeListItem.js";
import { t as Ir } from "./CompositeList.js";
import { n as kn } from "./DirectionContext.js";
import { t as Cr } from "./useAnchoredPopupScrollLock.js";
import { t as yr } from "./FieldTooltip.js";
import { n as Er, t as Rr } from "./field-props.js";
import { a as Pr, c as Vr, i as wr, l as Sr, n as Ar, o as Tr, r as Mr, s as Or, t as jr } from "./Field.js";
import { t as kr } from "./stringifyLocale.js";
import { t as Nr } from "./Tag.js";
function Fr(e, t, r, c, g, C, y, h, x, s = 2) {
  const d = Ho(r.current, {
    event: e,
    orientation: c,
    loopFocus: g,
    rtl: C,
    cols: s,
    disabledIndices: y,
    minIndex: h,
    maxIndex: x,
    prevIndex: t > x ? h : t,
    stopEvent: !0
  });
  return qo(r.current, d) ? void 0 : d;
}
var o = /* @__PURE__ */ Rn(Co(), 1), Nn = /* @__PURE__ */ o.createContext(void 0), Fn = /* @__PURE__ */ o.createContext(void 0), _n = /* @__PURE__ */ o.createContext(void 0), Ln = /* @__PURE__ */ o.createContext(!1), Dn = /* @__PURE__ */ o.createContext("");
function _e() {
  const e = o.useContext(Nn);
  if (!e) throw new Error(ct(22));
  return e;
}
function Ft() {
  const e = o.useContext(Fn);
  if (!e) throw new Error(ct(23));
  return e;
}
function ot() {
  const e = o.useContext(_n);
  if (!e) throw new Error(ct(24));
  return e;
}
function Hn() {
  return o.useContext(Dn);
}
function _r() {
  return o.useContext(Ln);
}
var a = {
  id: E((e) => e.id),
  labelId: E((e) => e.labelId),
  items: E((e) => e.items),
  selectedValue: E((e) => e.selectedValue),
  hasSelectionChips: E((e) => {
    const t = e.selectedValue;
    return Array.isArray(t) && t.length > 0;
  }),
  hasSelectedValue: E((e) => {
    const { selectedValue: t, selectionMode: r } = e;
    return t == null ? !1 : r === "multiple" && Array.isArray(t) ? t.length > 0 : !0;
  }),
  hasNullItemLabel: E((e, t) => t ? fr(e.items) : !1),
  open: E((e) => e.open),
  mounted: E((e) => e.mounted),
  forceMounted: E((e) => e.forceMounted),
  inline: E((e) => e.inline),
  activeIndex: E((e) => e.activeIndex),
  selectedIndex: E((e) => e.selectedIndex),
  isActive: E((e, t) => e.activeIndex === t),
  isSelected: E((e, t) => {
    const r = e.isItemEqualToValue, c = e.selectedValue;
    return Array.isArray(c) ? c.some((g) => It(t, g, r)) : It(t, c, r);
  }),
  transitionStatus: E((e) => e.transitionStatus),
  popupProps: E((e) => e.popupProps),
  inputProps: E((e) => e.inputProps),
  triggerProps: E((e) => e.triggerProps),
  itemProps: E((e) => e.itemProps),
  positionerElement: E((e) => e.positionerElement),
  listElement: E((e) => e.listElement),
  popupId: E((e) => e.popupId),
  triggerElement: E((e) => e.triggerElement),
  inputElement: E((e) => e.inputElement),
  inputGroupElement: E((e) => e.inputGroupElement),
  popupSide: E((e) => e.popupSide),
  openMethod: E((e) => e.openMethod),
  inputInsidePopup: E((e) => e.inputInsidePopup),
  inputOwnsFormValue: E((e) => e.inputOwnsFormValue),
  selectionMode: E((e) => e.selectionMode),
  name: E((e) => e.name),
  form: E((e) => e.form),
  disabled: E((e) => e.disabled),
  readOnly: E((e) => e.readOnly),
  required: E((e) => e.required),
  grid: E((e) => e.grid),
  virtualized: E((e) => e.virtualized),
  itemToStringLabel: E((e) => e.itemToStringLabel),
  isItemEqualToValue: E((e) => e.isItemEqualToValue),
  modal: E((e) => e.modal),
  autoHighlight: E((e) => e.autoHighlight),
  submitOnItemClick: E((e) => e.submitOnItemClick)
};
function qn(e) {
  return e == null ? void 0 : `${e}-popup`;
}
function Lr(e, t) {
  return (r, c) => {
    if (r == null) return !1;
    const g = pe(r, t);
    return e.contains(g, c);
  };
}
function Dr(e, t, r) {
  return (c, g) => {
    if (c == null) return !1;
    if (!g) return !0;
    const C = pe(c, t), y = r != null ? pe(r, t) : "";
    return y && e.contains(y, g) && y.length === g.length ? !0 : e.contains(C, g);
  };
}
var vn = /* @__PURE__ */ new Map();
function Hr(e = {}) {
  const t = {
    usage: "search",
    sensitivity: "base",
    ignorePunctuation: !0,
    ...e
  }, r = `${kr(e.locale)}|${JSON.stringify(t)}`, c = vn.get(r);
  if (c) return c;
  const g = new Intl.Collator(e.locale, t), C = {
    contains(y, h, x) {
      if (!h) return !0;
      const s = pe(y, x);
      for (let d = 0; d <= s.length - h.length; d += 1) if (g.compare(s.slice(d, d + h.length), h) === 0) return !0;
      return !1;
    },
    startsWith(y, h, x) {
      if (!h) return !0;
      const s = pe(y, x);
      return g.compare(s.slice(0, h.length), h) === 0;
    },
    endsWith(y, h, x) {
      if (!h) return !0;
      const s = pe(y, x), d = h.length;
      return s.length >= d && g.compare(s.slice(s.length - d), h) === 0;
    }
  };
  return vn.set(r, C), C;
}
var Bn = Hr, zn = /* @__PURE__ */ Symbol("none"), rt = {
  value: zn,
  index: -1
}, u = Ro();
function qr(e) {
  const { id: t, onOpenChangeComplete: r, defaultSelectedValue: c = null, selectedValue: g, onSelectedValueChange: C, defaultInputValue: y, inputValue: h, open: x, defaultOpen: s = !1, selectionMode: d = "none", onItemHighlighted: q, name: B, form: D, disabled: z = !1, readOnly: N = !1, required: I = !1, inputRef: b, grid: O = !1, items: n, filteredItems: K, filter: U, openOnInputClick: F = !0, autoHighlight: W = !1, keepHighlight: L = !1, highlightItemOnHover: j = !0, loopFocus: M = !0, itemToStringLabel: v, itemToStringValue: R, isItemEqualToValue: H = cr, virtualized: _ = !1, inline: J = !1, fillInputOnItemPress: X = !0, modal: Y = !1, limit: S = -1, autoComplete: Re = "list", formAutoComplete: Pe, locale: Me, submitOnItemClick: ee = !1 } = e, { clearErrors: Le } = lr(), { setDirty: k, validityData: ne, setFilled: te, name: De, disabled: Oe, setTouched: Je, setFocused: He, validationMode: et, validation: fe } = nn(), Ue = kn(), ie = On({ id: t }), me = Bn({ locale: Me }), [ge, Ce] = o.useState(!1), [Ke, f] = o.useState(null), V = o.useRef([]), ue = o.useRef([]), he = o.useRef(null), oe = o.useRef(null), dt = o.useRef(null), p = o.useRef(null), T = o.useRef(null), ae = o.useRef(!0), ce = o.useRef(!1), qe = o.useRef(null), je = o.useRef(null), Z = o.useRef(null), Q = o.useRef(rt), xe = o.useRef(null), Ve = o.useRef([]), st = o.useRef([]), we = Oe || z, We = De ?? B, be = d === "multiple", Se = d === "single", it = h !== void 0 || y !== void 0, $e = n !== void 0, _t = K !== void 0;
  let ve;
  W === "always" ? ve = "always" : ve = W ? "input-change" : !1;
  const [A, Jn] = Yt({
    controlled: g,
    default: be ? c ?? Mt : c,
    name: "Combobox",
    state: "selectedValue"
  }), Ct = o.useMemo(() => U === null ? () => !0 : U !== void 0 ? U : Se && !ge ? Dr(me, v, A) : Lr(me, v), [
    U,
    Se,
    A,
    ge,
    me,
    v
  ]), rn = mn(() => it ? y ?? "" : Se ? pe(A, v) : "").current, [ye, eo] = Yt({
    controlled: h,
    default: rn,
    name: "Combobox",
    state: "inputValue"
  }), [re, to] = Yt({
    controlled: x,
    default: s,
    name: "Combobox",
    state: "open"
  }), Qe = pr(n), Ie = Ke ?? (ye === "" ? "" : String(ye).trim()), Lt = Se ? pe(A, v) : "", sn = Se && !ge && Ie !== "" && Lt !== "" && Lt.length === Ie.length && me.contains(Lt, Ie), pt = sn ? "" : Ie, an = $e && _t && sn, at = o.useMemo(() => n ? Qe ? n.flatMap((l) => l.items) : n : Mt, [n, Qe]), ft = o.useMemo(() => {
    if (K && !an) return K;
    if (!n) return Mt;
    if (Qe) {
      const m = n, w = [];
      let G = 0;
      for (const se of m) {
        if (S > -1 && G >= S) break;
        const de = pt === "" ? se.items : se.items.filter((Tt) => Ct(Tt, pt, v));
        if (de.length === 0) continue;
        const Ae = S > -1 ? S - G : 1 / 0, ze = de.slice(0, Ae);
        if (ze.length > 0) {
          const Tt = {
            ...se,
            items: ze
          };
          w.push(Tt), G += ze.length;
        }
      }
      return w;
    }
    if (pt === "") return S > -1 ? at.slice(0, S) : at;
    const l = [];
    for (const m of at) {
      if (S > -1 && l.length >= S) break;
      Ct(m, pt, v) && l.push(m);
    }
    return l;
  }, [
    K,
    an,
    n,
    Qe,
    pt,
    S,
    Ct,
    v,
    at
  ]), ke = o.useMemo(() => Qe ? ft.flatMap((l) => l.items) : ft, [ft, Qe]), P = mn(() => new To({
    id: ie,
    labelId: void 0,
    selectedValue: A,
    open: re,
    filter: Ct,
    query: Ie,
    items: n,
    selectionMode: d,
    listRef: V,
    labelsRef: ue,
    popupRef: he,
    emptyRef: T,
    inputRef: oe,
    startDismissRef: dt,
    endDismissRef: p,
    keyboardActiveRef: ae,
    chipsContainerRef: qe,
    clearRef: je,
    valuesRef: Ve,
    allValuesRef: st,
    selectionEventRef: Z,
    name: We,
    form: D,
    disabled: we,
    readOnly: N,
    required: I,
    grid: O,
    isGrouped: Qe,
    virtualized: _,
    openOnInputClick: F,
    itemToStringLabel: v,
    isItemEqualToValue: H,
    modal: Y,
    autoHighlight: ve,
    submitOnItemClick: ee,
    hasInputValue: it,
    mounted: !1,
    forceMounted: !1,
    transitionStatus: "idle",
    inline: J,
    activeIndex: null,
    selectedIndex: null,
    popupProps: {},
    inputProps: {},
    triggerProps: {},
    itemProps: gn,
    positionerElement: null,
    listElement: null,
    popupId: void 0,
    triggerElement: null,
    inputElement: null,
    inputGroupElement: null,
    popupSide: null,
    openMethod: null,
    inputInsidePopup: !0,
    inputOwnsFormValue: d === "none",
    onOpenChangeComplete: r || Xe,
    setOpen: Xe,
    setInputValue: Xe,
    setSelectedValue: Xe,
    setIndices: Xe,
    onItemHighlighted: Xe,
    handleSelection: Xe,
    forceMount: Xe,
    requestSubmit: Xe
  })).current, lt = d === "none" ? ye : A, no = o.useMemo(() => d === "none" ? lt : Array.isArray(A) ? A.map((l) => xt(l, R)) : xt(A, R), [
    lt,
    R,
    d,
    A
  ]), Dt = le(q), Ht = le(r), yt = i(P, a.activeIndex), oo = i(P, a.selectedIndex), Et = i(P, a.positionerElement), ln = i(P, a.listElement), mt = i(P, a.triggerElement), Rt = i(P, a.inputElement), ro = i(P, a.inputGroupElement), Ee = i(P, a.inline), Be = i(P, a.inputInsidePopup), so = i(P, a.inputOwnsFormValue), io = Fo(mt), { mounted: un, setMounted: ao, transitionStatus: qt } = Xo(re), { openMethod: cn, triggerProps: Bt } = Qo(re), lo = le(() => no);
  ir(Be ? io : oe, ie, lt, lo, !we, B);
  const Pt = le(() => {
    n ? ue.current = ke.map((l) => pe(l, v)) : P.set("forceMounted", !0);
  }), uo = o.useRef(A);
  Te(() => {
    A !== uo.current && Pt();
  }, [Pt, A]);
  const Ne = le((l) => {
    P.update(l);
    const m = l.type || "none";
    if (l.activeIndex !== void 0)
      if (l.activeIndex === null)
        Q.current !== rt && (Q.current = rt, Dt(void 0, ht(m, void 0, { index: -1 })));
      else {
        const w = Ve.current[l.activeIndex];
        Q.current = {
          value: w,
          index: l.activeIndex
        }, Dt(w, ht(m, void 0, { index: l.activeIndex }));
      }
  }), Fe = le((l, m) => {
    if (ce.current = m.reason === Ye, e.onInputValueChange?.(l, m), !m.isCanceled) {
      if (m.reason === "input-change") {
        const w = m.event, G = w.inputType;
        if (w.type === "compositionend" || G != null && G !== "" && G !== "insertReplacementText") {
          const se = l.trim() !== "";
          se && Ce(!0), xe.current = { hasQuery: se }, se && ve && P.state.activeIndex == null && P.set("activeIndex", 0);
        }
      }
      eo(l);
    }
  }), gt = le((l, m) => {
    if (re !== l && (m.reason === "escape-key" && $e && ke.length === 0 && !P.state.emptyRef.current && m.allowPropagation(), e.onOpenChange?.(l, m), !m.isCanceled && (l && be && Be && !Ee && Ke !== null && (Ce(!1), f(null), ye !== "" && Fe("", $(Ye, m.event))), !l && ge && (Se ? (Ee || f(Ie), Ie === "" && Ce(!1)) : be && (Ee || f(Ie), Be && Ne({ activeIndex: null }), (!Be || Ee) && Fe("", $(Ye, m.event)))), to(l), !l && Be && (m.reason === "focus-out" || m.reason === "outside-press") && (Je(!0), He(!1), et === "onBlur")))) {
      const w = d === "none" ? ye : A;
      fe.commit(w);
    }
  }), Vt = le((l, m) => {
    C?.(l, m), !m.isCanceled && (Jn(l), (d === "none" && he.current && X || Se && !P.state.inputInsidePopup) && Fe(pe(l, v), $(m.reason, m.event)), Se && l != null && m.reason !== "input-change" && ge && !Ee && f(Ie));
  }), co = le((l, m) => {
    let w = m;
    if (w === void 0) {
      if (yt === null) return;
      w = Ve.current[yt];
    }
    const G = Nt(l), se = Z.current ?? l;
    Z.current = null;
    const de = $(Go, se), Ae = G?.closest("a")?.getAttribute("href");
    if (Ae) {
      Ae.startsWith("#") && gt(!1, de);
      return;
    }
    if (be) {
      const ze = Array.isArray(A) ? A : [];
      if (Vt(dr(ze, w, P.state.isItemEqualToValue) ? mr(ze, w, P.state.isItemEqualToValue) : [...ze, w], de), de.isCanceled || !(oe.current && oe.current.value.trim() !== "")) return;
      P.state.inputInsidePopup ? Fe("", $(Ye, de.event)) : gt(!1, de);
    } else {
      if (Vt(w, de), de.isCanceled) return;
      gt(!1, de);
    }
  }), zt = le(() => {
    if (!P.state.submitOnItemClick) return;
    const l = fe.inputRef.current?.form ?? P.state.inputElement?.form;
    l && typeof l.requestSubmit == "function" && l.requestSubmit();
  }), Gt = le(() => {
    if (ao(!1), Ht?.(!1), Ce(!1), f(null), Ne(d === "none" ? {
      activeIndex: null,
      selectedIndex: null
    } : { activeIndex: null }), be && oe.current && oe.current.value !== "" && !ce.current && Fe("", $(Ye)), Se) if (P.state.inputInsidePopup)
      oe.current && oe.current.value !== "" && Fe("", $(Ye));
    else {
      const l = pe(A, v);
      oe.current && oe.current.value !== l && Fe(l, $(l === "" ? Ye : Ge));
    }
  }), po = o.useMemo(() => Ee && Et ? { current: Et.closest('[role="dialog"]') } : he, [Ee, Et]);
  Tn({
    enabled: !e.actionsRef,
    open: re,
    ref: po,
    onComplete() {
      re || Gt();
    }
  }), o.useImperativeHandle(e.actionsRef, () => ({ unmount: Gt }), [Gt]), Te(function() {
    if (re || d === "none") return;
    const m = n ? at : st.current;
    if (be) {
      const w = Array.isArray(A) ? A : [], G = w[w.length - 1], se = Zt(m, G, H);
      Ne({ selectedIndex: se === -1 ? null : se });
    } else {
      const w = Zt(m, A, H);
      Ne({ selectedIndex: w === -1 ? null : w });
    }
  }, [
    re,
    A,
    n,
    d,
    at,
    be,
    H,
    Ne
  ]), Te(() => {
    n && (Ve.current = ke, V.current.length = ke.length);
  }, [n, ke]), Te(() => {
    const l = xe.current;
    if (l && (l.hasQuery ? ve && P.set("activeIndex", 0) : ve === "always" && P.set("activeIndex", 0), xe.current = null), !re && !Ee) return;
    const m = $e || _t ? ke : Ve.current, w = P.state.activeIndex;
    if (w == null) {
      if (ve === "always" && m.length > 0) {
        P.set("activeIndex", 0);
        return;
      }
      Q.current !== rt && (Q.current = rt, P.state.onItemHighlighted(void 0, ht(Ge, void 0, { index: -1 })));
      return;
    }
    if (w >= m.length) {
      Q.current !== rt && (Q.current = rt, P.state.onItemHighlighted(void 0, ht(Ge, void 0, { index: -1 }))), P.set("activeIndex", null);
      return;
    }
    const G = m[w], se = Q.current.value, de = se !== zn && It(G, se, P.state.isItemEqualToValue);
    (Q.current.index !== w || !de) && (Q.current = {
      value: G,
      index: w
    }, P.state.onItemHighlighted(G, ht(Ge, void 0, { index: w })));
  }, [
    yt,
    ve,
    _t,
    $e,
    ke,
    Ee,
    re,
    P
  ]), Te(() => {
    if (d === "none") {
      te(String(ye) !== "");
      return;
    }
    te(be ? Array.isArray(A) && A.length > 0 : A != null);
  }, [
    te,
    d,
    ye,
    A,
    be
  ]), o.useEffect(() => {
    $e && ve && ke.length === 0 && Ne({ activeIndex: null });
  }, [
    $e,
    ve,
    ke.length,
    Ne
  ]);
  function fo(l) {
    const m = ne.initialValue;
    return Array.isArray(l) && Array.isArray(m) ? !gr(l, m, (w, G) => It(w, G, H)) : l !== m;
  }
  jt(Ie, () => {
    !re || Ie === "" || Ie === String(rn) || Ce(!0);
  }), jt(A, () => {
    if (d !== "none" && (Le(We), k(fo(A)), fe.change(A), Se && !it && !Be)) {
      const l = pe(A, v);
      ye !== l && Fe(l, $(Ge));
    }
  }), jt(ye, () => {
    d === "none" && (Le(We), k(ye !== ne.initialValue), fe.change(ye));
  }), jt(n, () => {
    if (!Se || it || Be || ge) return;
    const l = pe(A, v);
    ye !== l && Fe(l, $(Ge));
  });
  const wt = Zo({
    open: Ee ? !0 : re,
    onOpenChange: gt,
    elements: {
      reference: Be ? mt : Rt,
      floating: Et
    }
  });
  let Ut, Kt;
  Ee || (Ut = O ? "grid" : "listbox", Kt = re ? "true" : "false");
  const St = o.useMemo(() => {
    const l = Rt?.tagName === "INPUT", m = Rt == null || l, w = m || re, G = m ? {
      autoComplete: "off",
      spellCheck: "false",
      autoCorrect: "off",
      autoCapitalize: "none"
    } : {};
    return w && (G.role = "combobox", G["aria-expanded"] = Kt, G["aria-haspopup"] = Ut, G["aria-controls"] = re ? ln?.id : void 0, G["aria-autocomplete"] = Re), {
      reference: G,
      floating: { role: "presentation" }
    };
  }, [
    Rt,
    re,
    Kt,
    Ut,
    ln?.id,
    Re
  ]), dn = Sn(wt, {
    enabled: !N && !we && F,
    event: "mousedown-only",
    toggle: !1,
    touchOpenDelay: Be ? 0 : 100,
    reason: Uo
  }), At = Ao(wt, {
    enabled: !N && !we && !Ee,
    outsidePressEvent: {
      mouse: "sloppy",
      touch: "intentional"
    },
    bubbles: Ee ? !0 : void 0,
    outsidePress(l) {
      const m = Nt(l);
      return !Ze(mt, m) && !Ze(je.current, m) && !Ze(qe.current, m) && !Ze(ro, m);
    }
  }), ut = nr(wt, {
    enabled: !N && !we,
    id: ie,
    listRef: V,
    activeIndex: yt,
    selectedIndex: oo,
    virtual: !0,
    loopFocus: M,
    allowEscape: M && !ve,
    focusItemOnOpen: ge || d === "none" && !ve ? !1 : "auto",
    focusItemOnHover: j,
    resetOnPointerLeave: !L,
    orientation: O ? "horizontal" : void 0,
    rtl: Ue === "rtl",
    disabledIndices: Mt,
    grid: O ? Fr : void 0,
    onNavigate(l, m) {
      !m && !re || qt === "ending" || Ne(m ? {
        activeIndex: l,
        type: ae.current ? "keyboard" : "pointer"
      } : { activeIndex: l });
    }
  }), Wt = o.useMemo(() => hn(ut.reference, { onKeyDown(l) {
    O && P.state.activeIndex == null && (l.key === "ArrowLeft" || l.key === "ArrowRight") && l.preventBaseUIHandler();
  } }, At.reference, dn.reference, St.reference), [
    ut.reference,
    At.reference,
    dn.reference,
    St.reference,
    O,
    P
  ]), $t = o.useMemo(() => hn(ko, ut.floating, At.floating, St.floating), [
    ut.floating,
    At.floating,
    St.floating
  ]), Qt = o.useMemo(() => {
    const l = ut.item;
    return l ? {
      ...l,
      onFocus: void 0
    } : gn;
  }, [ut.item]);
  No(() => {
    P.update({
      inline: J,
      popupProps: $t,
      inputProps: Wt,
      triggerProps: Bt,
      itemProps: Qt,
      setOpen: gt,
      setInputValue: Fe,
      setSelectedValue: Vt,
      setIndices: Ne,
      onItemHighlighted: Dt,
      handleSelection: co,
      forceMount: Pt,
      requestSubmit: zt
    });
  }), Te(() => {
    P.update({
      id: ie,
      selectedValue: A,
      open: re,
      mounted: un,
      transitionStatus: qt,
      items: n,
      inline: J,
      popupProps: $t,
      inputProps: Wt,
      triggerProps: Bt,
      openMethod: cn,
      itemProps: Qt,
      selectionMode: d,
      name: We,
      form: D,
      disabled: we,
      readOnly: N,
      required: I,
      grid: O,
      isGrouped: Qe,
      virtualized: _,
      onOpenChangeComplete: Ht,
      openOnInputClick: F,
      itemToStringLabel: v,
      modal: Y,
      autoHighlight: ve,
      isItemEqualToValue: H,
      submitOnItemClick: ee,
      hasInputValue: it,
      requestSubmit: zt,
      inputOwnsFormValue: d === "none" && (J || !P.state.inputInsidePopup)
    });
  }, [
    P,
    ie,
    A,
    re,
    un,
    qt,
    n,
    $t,
    Wt,
    Qt,
    cn,
    Bt,
    d,
    We,
    we,
    N,
    I,
    fe,
    O,
    Qe,
    _,
    Ht,
    F,
    v,
    Y,
    H,
    ee,
    it,
    J,
    zt,
    ve,
    D
  ]);
  const mo = Pn(b, fe.inputRef), go = o.useMemo(() => ({
    query: Ie,
    hasItems: $e,
    filteredItems: ft,
    flatFilteredItems: ke
  }), [
    Ie,
    $e,
    ft,
    ke
  ]), ho = o.useMemo(() => Array.isArray(lt) ? "" : xt(lt, R), [lt, R]), xo = be && Array.isArray(A) && A.length > 0, Xt = be || d === "none" && so ? void 0 : We, bo = o.useMemo(() => !be || !Array.isArray(A) || !We ? null : A.map((l) => {
    const m = xt(l, R);
    return /* @__PURE__ */ (0, u.jsx)("input", {
      type: "hidden",
      form: D,
      name: We,
      value: m,
      disabled: we
    }, m);
  }), [
    be,
    A,
    D,
    We,
    R,
    we
  ]), vo = /* @__PURE__ */ (0, u.jsxs)(o.Fragment, { children: [
    e.children,
    /* @__PURE__ */ (0, u.jsx)("input", {
      ...fe.getValidationProps(we, {
        onFocus() {
          if (Be) {
            mt?.focus();
            return;
          }
          (oe.current || mt)?.focus();
        },
        onChange(l) {
          if (l.nativeEvent.defaultPrevented || we || N) return;
          const m = l.currentTarget.value, w = m.toLowerCase(), G = $(Ge, l.nativeEvent), se = () => Ve.current.findIndex((Ae) => xt(Ae, R).toLowerCase() === w || pe(Ae, v).toLowerCase() === w);
          function de() {
            if (be) return;
            if (d === "none") {
              Fe(m, G);
              return;
            }
            let Ae = se();
            Ae === -1 && (Ae = Ve.current.findIndex((Tt, Io) => {
              const pn = ue.current[Io];
              return pn != null && pn.toLowerCase() === w;
            }));
            const ze = Ae === -1 ? void 0 : Ve.current[Ae];
            ze != null && Vt?.(ze, G);
          }
          Se && (Pt(), n && se() === -1 && P.set("forceMounted", !0)), queueMicrotask(de);
        }
      }),
      id: ie && Xt == null ? `${ie}-hidden-input` : void 0,
      form: D,
      name: Xt,
      autoComplete: Pe,
      disabled: we,
      required: I && !xo,
      readOnly: N,
      value: ho,
      ref: mo,
      style: Xt ? Vn : wo,
      tabIndex: -1,
      "aria-hidden": !0,
      suppressHydrationWarning: !0
    }),
    bo
  ] });
  return /* @__PURE__ */ (0, u.jsx)(Nn.Provider, {
    value: P,
    children: /* @__PURE__ */ (0, u.jsx)(Fn.Provider, {
      value: wt,
      children: /* @__PURE__ */ (0, u.jsx)(Ln.Provider, {
        value: $e,
        children: /* @__PURE__ */ (0, u.jsx)(_n.Provider, {
          value: go,
          children: /* @__PURE__ */ (0, u.jsx)(Dn.Provider, {
            value: ye,
            children: vo
          })
        })
      })
    })
  });
}
function Br(e) {
  const { openOnInputClick: t = !1, value: r, defaultValue: c, onValueChange: g, mode: C = "list", itemToStringValue: y, ...h } = e, x = C === "inline" || C === "both", s = C === "inline" || C === "none", d = r !== void 0, [q, B] = o.useState(c ?? ""), [D, z] = o.useState("");
  o.useEffect(() => {
    d && z("");
  }, [r, d]);
  let N;
  x && D !== "" ? N = D : d ? N = r ?? "" : N = q;
  const I = Bn(), b = o.useMemo(() => h.filter !== void 0 ? h.filter : I.contains, [h.filter, I]), O = String(d ? r : q).trim(), n = o.useMemo(() => C !== "both" ? s ? null : b : b === null ? null : (F, W, L) => b(F, O, L), [
    b,
    C,
    O,
    s
  ]);
  function K(F, W) {
    z(""), d || B(F), g?.(F, W);
  }
  function U(F, W) {
    e.onItemHighlighted?.(F, W), W.reason !== "pointer" && (x ? F == null ? z("") : z(pe(F, y)) : z(""));
  }
  return /* @__PURE__ */ (0, u.jsx)(qr, {
    ...h,
    itemToStringLabel: y,
    openOnInputClick: t,
    selectionMode: "none",
    fillInputOnItemPress: !0,
    filter: n,
    autoComplete: C,
    inputValue: N,
    defaultInputValue: c,
    onInputValueChange: K,
    onItemHighlighted: U
  });
}
var Gn = {
  ...Mo,
  ...ur,
  popupSide: (e) => e ? { "data-popup-side": e } : null,
  listEmpty: (e) => e ? { "data-list-empty": "" } : null
}, kt = 2, zr = /* @__PURE__ */ o.forwardRef(function(t, r) {
  const { render: c, className: g, nativeButton: C = !0, disabled: y = !1, id: h, style: x, ...s } = t, { state: d, disabled: q, setTouched: B, setFocused: D, validationMode: z, validation: N } = nn(), { labelId: I } = Mn(), b = _e(), { filteredItems: O } = ot(), n = i(b, a.selectionMode), K = i(b, a.disabled), U = i(b, a.readOnly), F = i(b, a.required), W = i(b, a.mounted), L = i(b, a.popupSide), j = i(b, a.positionerElement), M = i(b, a.listElement), v = i(b, a.popupId), R = i(b, a.triggerProps), H = i(b, a.triggerElement), _ = i(b, a.inputInsidePopup), J = i(b, a.id), X = i(b, a.labelId), Y = i(b, a.open), S = i(b, a.selectedValue), Re = i(b, a.activeIndex), Pe = i(b, a.selectedIndex), Me = i(b, a.hasSelectedValue), ee = Ft(), Le = Hn(), k = wn(), ne = q || K || y, te = O.length === 0, De = W && j ? L : null;
  On({ id: _ ? h : void 0 });
  const Oe = _ ? h ?? J : h, Je = jn(I, X);
  let He;
  Y && _ ? He = v ?? qn(J) : Y && (He = M?.id);
  const et = o.useRef("");
  function fe(f) {
    et.current = f.pointerType;
  }
  const Ue = ee.useState("domReferenceElement");
  o.useEffect(() => {
    _ && H && H !== Ue && ee.set("domReferenceElement", H);
  }, [
    H,
    Ue,
    ee,
    _
  ]);
  const { reference: ie } = or(ee, {
    enabled: !Y && !U && !K && n === "single",
    listRef: b.state.labelsRef,
    activeIndex: Re,
    selectedIndex: Pe,
    onMatch(f) {
      const V = b.state.valuesRef.current[f];
      V !== void 0 && b.state.setSelectedValue(V, $("none"));
    }
  }), { reference: me } = Sn(ee, {
    enabled: !U && !K,
    event: "mousedown"
  }), { buttonRef: ge, getButtonProps: Ce } = tn({
    native: C,
    disabled: ne
  }), Ke = {
    ...d,
    open: Y,
    disabled: ne,
    popupSide: De,
    listEmpty: te,
    placeholder: n === "none" ? !1 : !Me
  };
  return nt("button", t, {
    ref: [
      r,
      ge,
      le((f) => {
        b.set("triggerElement", f);
      })
    ],
    state: Ke,
    props: [
      R,
      me,
      ie,
      {
        id: Oe,
        tabIndex: _ ? 0 : -1,
        role: _ ? "combobox" : void 0,
        "aria-expanded": Y ? "true" : "false",
        "aria-haspopup": _ ? "dialog" : "listbox",
        "aria-controls": He,
        "aria-required": _ && F || void 0,
        "aria-labelledby": Je,
        onPointerDown: fe,
        onPointerEnter: fe,
        onFocus() {
          D(!0), !(ne || U) && k.start(0, b.state.forceMount);
        },
        onBlur(f) {
          if (!Ze(j, f.relatedTarget) && (B(!0), D(!1), z === "onBlur")) {
            const V = n === "none" ? Le : S;
            N.commit(V);
          }
        },
        onMouseDown(f) {
          if (ne || U || (_ || ee.set("domReferenceElement", f.currentTarget), b.state.forceMount(), et.current !== "touch" && (b.state.inputRef.current?.focus(), _ || f.preventDefault()), Y)) return;
          const V = _o(f.currentTarget);
          function ue(he) {
            if (!H) return;
            const oe = Nt(he), dt = b.state.positionerElement, p = b.state.listElement;
            if (Ze(H, oe) || Ze(dt, oe) || Ze(p, oe) || oe === H) return;
            const T = hr(H), ae = he.clientX >= T.left - kt && he.clientX <= T.right + kt, ce = he.clientY >= T.top - kt && he.clientY <= T.bottom + kt;
            ae && ce || b.state.setOpen(!1, $("cancel-open", he));
          }
          _ && V.addEventListener("mouseup", ue, { once: !0 });
        },
        onKeyDown(f) {
          ne || U || (f.key === "ArrowDown" || f.key === "ArrowUp") && (vt(f), b.state.setOpen(!0, $(Bo, f.nativeEvent)), b.state.inputRef.current?.focus());
        }
      },
      N ? N.getValidationProps(ne, s) : s,
      Ce
    ],
    stateAttributesMapping: Gn
  });
}), In = zr, Gr = /* @__PURE__ */ o.createContext(void 0);
function Ur() {
  return o.useContext(Gr);
}
var Un = /* @__PURE__ */ o.createContext(void 0);
function on(e) {
  const t = o.useContext(Un);
  if (t === void 0 && !e) throw new Error(ct(21));
  return t;
}
var Kn = /* @__PURE__ */ o.forwardRef(function(t, r) {
  const c = _e(), { buttonRef: g, getButtonProps: C } = tn({ native: !1 }), y = Pn(r, g);
  function h(x) {
    c.state.setOpen(!1, $(zo, x.nativeEvent, x.currentTarget));
  }
  return /* @__PURE__ */ (0, u.jsx)("span", {
    ref: y,
    ...C({ onClick: h }),
    "aria-label": "Dismiss",
    tabIndex: void 0,
    style: Vn
  });
}), Cn = /* @__PURE__ */ o.forwardRef(function(t, r) {
  const { render: c, className: g, disabled: C = !1, id: y, style: h, ...x } = t, { state: s, disabled: d, setTouched: q, setFocused: B, validationMode: D, validation: z } = nn(), { labelId: N } = Mn(), I = Ur(), O = !!on(!0), n = _e(), { filteredItems: K } = ot(), U = Hn(), F = kn(), W = i(n, a.required), L = i(n, a.disabled), j = i(n, a.readOnly), M = i(n, a.name), v = i(n, a.form), R = i(n, a.selectionMode), H = i(n, a.autoHighlight), _ = i(n, a.inputProps), J = i(n, a.triggerProps), X = i(n, a.open), Y = i(n, a.mounted), S = i(n, a.selectedValue), Re = i(n, a.popupSide), Pe = i(n, a.positionerElement), Me = i(n, a.id), ee = i(n, a.inline), Le = i(n, a.modal), k = !!H, ne = Y && Pe ? Re : null, te = d || L || C, De = K.length === 0, Oe = O || ee, Je = !Oe || Le, He = An(y ?? (Oe ? void 0 : Me)), et = jn(N, void 0), fe = O ? sr : s, [Ue, ie] = o.useState(null), me = o.useRef(!1), ge = o.useRef(null), Ce = o.useRef(!1), Ke = R === "none" && !O, f = le((p) => {
    const T = O || n.state.inline;
    T && !n.state.hasInputValue && n.state.setInputValue("", $(Ge)), n.update({
      inputElement: p,
      inputInsidePopup: T,
      inputOwnsFormValue: Ke
    });
  }), V = O || !z ? x : z.getValidationProps(te, x), ue = {
    ...fe,
    open: X,
    disabled: te,
    readOnly: j,
    popupSide: ne,
    listEmpty: De
  };
  function he(p) {
    if (!I) return;
    let T;
    const { highlightedChipIndex: ae } = I, ce = I.chipsRef.current.length, qe = F === "rtl", je = qe ? "ArrowRight" : "ArrowLeft", Z = qe ? "ArrowLeft" : "ArrowRight";
    if (ae !== void 0) {
      if (p.key === je)
        p.preventDefault(), ae > 0 ? T = ae - 1 : T = void 0;
      else if (p.key === Z)
        p.preventDefault(), ae < ce - 1 ? T = ae + 1 : T = void 0;
      else if (p.key === "Backspace" || p.key === "Delete") {
        p.preventDefault();
        const Q = ae >= S.length - 1 ? S.length - 2 : ae;
        T = Q >= 0 ? Q : void 0, n.state.setIndices({
          activeIndex: null,
          selectedIndex: null,
          type: "keyboard"
        });
      }
      return T;
    }
    return p.key === je && (p.currentTarget.selectionStart ?? 0) === 0 && S.length > 0 ? (p.preventDefault(), T = ce > 0 ? ce - 1 : void 0) : p.key === "Backspace" && p.currentTarget.value === "" && S.length > 0 && (n.state.setIndices({
      activeIndex: null,
      selectedIndex: null,
      type: "keyboard"
    }), p.preventDefault()), T;
  }
  const oe = nt("input", t, {
    state: ue,
    ref: [
      r,
      n.state.inputRef,
      f
    ],
    props: [
      _,
      J,
      {
        type: "text",
        value: t.value ?? Ue ?? U,
        "aria-readonly": j || void 0,
        "aria-required": W || void 0,
        "aria-labelledby": et,
        disabled: te,
        readOnly: j,
        required: R === "none" ? W : void 0,
        form: v,
        ...Ke && M && { name: M },
        id: He,
        onFocus() {
          if (B(!0), !ee || !Ce.current) return;
          Ce.current = !1;
          const p = ge.current;
          p == null || !Object.hasOwn(n.state.valuesRef.current, p) || n.state.setIndices({ activeIndex: p });
        },
        onBlur() {
          q(!0), B(!1);
          const p = n.state.activeIndex;
          if (ee && p !== null && H !== "always" && (ge.current = p, Ce.current = !0, n.state.setIndices({ activeIndex: null })), D === "onBlur") {
            const T = R === "none" ? U : S;
            z.commit(T);
          }
        },
        onCompositionStart(p) {
          Do || (me.current = !0, ie(p.currentTarget.value));
        },
        onCompositionEnd(p) {
          me.current = !1;
          const T = p.currentTarget.value;
          ie(null), n.state.setInputValue(T, $(Ot, p.nativeEvent));
        },
        onChange(p) {
          const T = p.nativeEvent.inputType, ae = !T || T === "insertReplacementText", ce = me.current || !ae;
          if (me.current) {
            const xe = p.currentTarget.value;
            ie(xe), xe === "" && !n.state.openOnInputClick && !n.state.inputInsidePopup && n.state.setOpen(!1, $(Ye, p.nativeEvent));
            const Ve = xe.trim(), st = k && Ve !== "";
            !j && !te && Ve && ce && (n.state.setOpen(!0, $(Ot, p.nativeEvent)), k || n.state.setIndices({
              activeIndex: null,
              selectedIndex: null,
              type: n.state.keyboardActiveRef.current ? "keyboard" : "pointer"
            })), X && n.state.activeIndex !== null && !st && n.state.setIndices({
              activeIndex: null,
              selectedIndex: null,
              type: n.state.keyboardActiveRef.current ? "keyboard" : "pointer"
            });
            return;
          }
          const qe = $(Ot, p.nativeEvent);
          if (n.state.setInputValue(p.currentTarget.value, qe), qe.isCanceled) return;
          const je = p.currentTarget.value === "", Z = $(Ye, p.nativeEvent);
          je && !n.state.inputInsidePopup && (R === "single" && n.state.setSelectedValue(null, Z), n.state.openOnInputClick || n.state.setOpen(!1, Z));
          const Q = p.currentTarget.value.trim();
          !j && !te && Q && ce && (n.state.setOpen(!0, $(Ot, p.nativeEvent)), k || n.state.setIndices({
            activeIndex: null,
            selectedIndex: null,
            type: n.state.keyboardActiveRef.current ? "keyboard" : "pointer"
          })), X && n.state.activeIndex !== null && !k && n.state.setIndices({
            activeIndex: null,
            selectedIndex: null,
            type: n.state.keyboardActiveRef.current ? "keyboard" : "pointer"
          });
        },
        onKeyDown(p) {
          if (te || j || p.ctrlKey || p.shiftKey || p.altKey || p.metaKey) return;
          n.state.keyboardActiveRef.current = !0;
          const T = p.currentTarget, ae = T.scrollWidth - T.clientWidth, ce = F === "rtl";
          if (p.key === "Home") {
            vt(p);
            const Z = bn && ce ? T.value.length : 0;
            T.setSelectionRange(Z, Z), T.scrollLeft = 0;
            return;
          }
          if (p.key === "End") {
            vt(p);
            const Z = bn && ce ? 0 : T.value.length;
            T.setSelectionRange(Z, Z), T.scrollLeft = ce ? -ae : ae;
            return;
          }
          if (!Y && p.key === "Escape") {
            const Z = R === "multiple" && Array.isArray(S) ? S.length === 0 : S === null, Q = $(Ko, p.nativeEvent), xe = R === "multiple" ? [] : null;
            n.state.setInputValue("", Q), n.state.setSelectedValue(xe, Q), !Z && !n.state.inline && !Q.isPropagationAllowed && p.stopPropagation();
            return;
          }
          if (I && p.key === "Backspace" && T.value === "" && I.highlightedChipIndex === void 0 && Array.isArray(S) && S.length > 0) {
            const Z = I.chipsRef.current.length, Q = Z > 0 ? Z - 1 : S.length - 1, xe = S.filter((Ve, st) => st !== Q);
            n.state.setIndices({
              activeIndex: null,
              selectedIndex: null,
              type: n.state.keyboardActiveRef.current ? "keyboard" : "pointer"
            }), n.state.setSelectedValue(xe, $(Ge, p.nativeEvent));
            return;
          }
          const qe = I?.highlightedChipIndex !== void 0, je = he(p);
          if (I?.setHighlightedChipIndex(je), je !== void 0 ? I?.chipsRef.current[je]?.focus() : qe && n.state.inputRef.current?.focus(), p.which !== 229 && p.key === "Enter" && X) {
            const Z = n.state.activeIndex, Q = p.nativeEvent;
            if (Z === null) {
              if (ee) return;
              n.state.setOpen(!1, $(Ge, Q));
              return;
            }
            vt(p);
            const xe = n.state.listRef.current[Z];
            xe && (n.state.selectionEventRef.current = Q, xe.click(), n.state.selectionEventRef.current = null);
          }
        },
        onPointerMove() {
          n.state.keyboardActiveRef.current = !1;
        },
        onPointerDown() {
          n.state.keyboardActiveRef.current = !1;
        }
      },
      V
    ],
    stateAttributesMapping: Gn
  }), dt = O ? /* @__PURE__ */ (0, u.jsx)(ar.Provider, {
    value: rr,
    children: oe
  }) : oe;
  return /* @__PURE__ */ (0, u.jsxs)(o.Fragment, { children: [X && Je && /* @__PURE__ */ (0, u.jsx)(Kn, { ref: n.state.startDismissRef }), dt] });
}), Wn = /* @__PURE__ */ o.createContext(null);
function Kr() {
  return o.useContext(Wn);
}
function Wr(e) {
  const { children: t, items: r } = e, c = o.useMemo(() => ({ items: r }), [r]);
  return /* @__PURE__ */ (0, u.jsx)(Wn.Provider, {
    value: c,
    children: t
  });
}
function Jt(e) {
  const { children: t } = e, { filteredItems: r } = ot(), c = Kr(), g = c ? c.items : r;
  return g ? /* @__PURE__ */ (0, u.jsx)(o.Fragment, { children: g.map(t) }) : null;
}
var $r = /* @__PURE__ */ o.forwardRef(function(t, r) {
  var c;
  const { render: g, className: C, style: y, children: h, ...x } = t, s = _e(), d = Ft(), q = !!on(!0), { filteredItems: B, hasItems: D } = ot(), z = i(s, a.selectionMode), N = i(s, a.grid), I = i(s, a.popupProps), b = i(s, a.virtualized), O = i(s, a.forceMounted), n = z === "multiple", K = B.length === 0, U = le((R) => {
    s.set("positionerElement", R);
  }), F = le((R) => {
    s.set("listElement", R);
  }), W = o.useMemo(() => typeof h == "function" ? c || (c = /* @__PURE__ */ (0, u.jsx)(Jt, { children: h })) : h, [h]), L = { empty: K }, j = d.useState("floatingId"), M = nt("div", t, {
    state: L,
    ref: [
      r,
      F,
      q ? null : U
    ],
    props: [
      I,
      {
        children: W,
        tabIndex: -1,
        id: j,
        role: N ? "grid" : "listbox",
        "aria-multiselectable": n ? "true" : void 0,
        onKeyDown(R) {
          if (!(s.state.disabled || s.state.readOnly) && R.key === "Enter") {
            const H = s.state.activeIndex;
            if (H == null) return;
            vt(R);
            const _ = R.nativeEvent, J = s.state.listRef.current[H];
            J && (s.state.selectionEventRef.current = _, J.click(), s.state.selectionEventRef.current = null);
          }
        },
        onKeyDownCapture() {
          s.state.keyboardActiveRef.current = !0;
        },
        onPointerMoveCapture() {
          s.state.keyboardActiveRef.current = !1;
        }
      },
      x
    ]
  });
  if (b) return M;
  const v = D && !O ? void 0 : s.state.labelsRef;
  return /* @__PURE__ */ (0, u.jsx)(Ir, {
    elementsRef: s.state.listRef,
    labelsRef: v,
    children: M
  });
}), Qr = "⁠";
function Xr(e) {
  const t = e.ownerDocument.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  let r = null;
  for (; t.nextNode(); ) {
    const c = t.currentNode;
    c.nodeValue !== "" && (r = c);
  }
  return r;
}
function Yr() {
  const e = wn(), t = o.useRef(null);
  return o.useEffect(() => {
    if (Lo) return;
    const r = t.current;
    if (r == null) return;
    const c = Xr(r);
    if (c == null) return;
    const g = c.nodeValue ?? "", C = `${g}${Qr}`;
    return c.nodeValue = C, e.start(200, () => {
      c.nodeValue === C && (c.nodeValue = g);
    }), () => {
      e.clear(), c.nodeValue === C && (c.nodeValue = g);
    };
  }, [t, e]), t;
}
var $n = /* @__PURE__ */ o.createContext(void 0);
function Zr() {
  const e = o.useContext($n);
  if (e === void 0) throw new Error(ct(20));
  return e;
}
var Jr = /* @__PURE__ */ o.forwardRef(function(t, r) {
  const { keepMounted: c = !1, ...g } = t, C = _e(), y = i(C, a.mounted), h = i(C, a.forceMounted);
  return y || c || h ? /* @__PURE__ */ (0, u.jsx)($n.Provider, {
    value: c,
    children: /* @__PURE__ */ (0, u.jsx)(Oo, {
      ref: r,
      ...g
    })
  }) : null;
}), es = /* @__PURE__ */ o.forwardRef(function(t, r) {
  const { render: c, className: g, anchor: C, positionMethod: y = "absolute", side: h = "bottom", align: x = "center", sideOffset: s = 0, alignOffset: d = 0, collisionBoundary: q = "clipping-ancestors", collisionPadding: B = 5, arrowPadding: D = 5, sticky: z = !1, disableAnchorTracking: N = !1, collisionAvoidance: I = So, style: b, ...O } = t, n = _e(), { filteredItems: K } = ot(), U = Ft(), F = Zr(), W = i(n, a.modal), L = i(n, a.open), j = i(n, a.mounted), M = i(n, a.openMethod), v = i(n, a.positionerElement), R = i(n, a.triggerElement), H = i(n, a.inputElement), _ = i(n, a.inputGroupElement), J = i(n, a.inputInsidePopup), X = i(n, a.transitionStatus), Y = K.length === 0, S = er({
    anchor: C ?? (J ? R : _ ?? H),
    floatingRootContext: U,
    positionMethod: y,
    mounted: j,
    side: h,
    sideOffset: s,
    align: x,
    alignOffset: d,
    arrowPadding: D,
    collisionBoundary: q,
    collisionPadding: B,
    sticky: z,
    disableAnchorTracking: N,
    keepMounted: F,
    collisionAvoidance: I,
    lazyFlip: !0
  });
  Cr(L && W, M === "touch", v, R);
  const Re = {
    open: L,
    side: S.side,
    align: S.align,
    anchorHidden: S.anchorHidden,
    empty: Y
  };
  Te(() => {
    n.set("popupSide", S.side);
  }, [n, S.side]);
  const Pe = le((ee) => {
    n.set("positionerElement", ee);
  }), Me = tr(t, Re, {
    styles: S.positionerStyles,
    transitionStatus: X,
    props: O,
    refs: [r, Pe],
    hidden: !j,
    inert: !L
  });
  return /* @__PURE__ */ (0, u.jsxs)(Un.Provider, {
    value: S,
    children: [j && W && /* @__PURE__ */ (0, u.jsx)(Wo, {
      inert: xr(!L),
      cutout: _ ?? H ?? R
    }), Me]
  });
}), ts = {
  ...jo,
  ...Yo
}, ns = /* @__PURE__ */ o.forwardRef(function(t, r) {
  const { render: c, className: g, style: C, initialFocus: y, finalFocus: h, ...x } = t, s = _e(), d = on(), q = Ft(), { filteredItems: B } = ot(), D = i(s, a.mounted), z = i(s, a.open), N = i(s, a.openMethod), I = i(s, a.transitionStatus), b = i(s, a.inputInsidePopup), O = i(s, a.inputElement), n = i(s, a.modal), K = i(s, a.id), U = B.length === 0, F = x.id ?? (b ? qn(K) : void 0);
  Te(() => (s.set("popupId", s.state.popupRef.current?.id || F), () => {
    s.set("popupId", void 0);
  }), [s, F]), Tn({
    open: z,
    ref: s.state.popupRef,
    onComplete() {
      z && s.state.onOpenChangeComplete(!0);
    }
  });
  const W = nt("div", t, {
    state: {
      open: z,
      side: d.side,
      align: d.align,
      anchorHidden: d.anchorHidden,
      transitionStatus: I,
      empty: U
    },
    ref: [r, s.state.popupRef],
    props: [
      {
        id: F,
        role: b ? "dialog" : "presentation",
        tabIndex: -1,
        onFocus(v) {
          const R = Nt(v.nativeEvent);
          N !== "touch" && (Ze(s.state.listElement, R) || R === v.currentTarget) && s.state.inputRef.current?.focus();
        }
      },
      Jo(I),
      x
    ],
    stateAttributesMapping: ts
  }), L = y === void 0 ? b ? (v) => v === "touch" ? s.state.popupRef.current : O : !1 : y;
  let j;
  h != null ? j = h : j = b ? void 0 : !1;
  const M = !b || n;
  return /* @__PURE__ */ (0, u.jsx)($o, {
    context: q,
    disabled: !D,
    modal: M,
    openInteractionType: N,
    initialFocus: L,
    returnFocus: j,
    getInsideElements: () => [s.state.startDismissRef.current, s.state.endDismissRef.current],
    children: /* @__PURE__ */ (0, u.jsxs)(o.Fragment, { children: [W, M && /* @__PURE__ */ (0, u.jsx)(Kn, { ref: s.state.endDismissRef })] })
  });
}), Qn = /* @__PURE__ */ o.createContext(void 0);
function os() {
  const e = o.useContext(Qn);
  if (e === void 0) throw new Error(ct(18));
  return e;
}
var rs = /* @__PURE__ */ o.forwardRef(function(t, r) {
  const { render: c, className: g, style: C, items: y, ...h } = t, [x, s] = o.useState(), d = o.useMemo(() => ({
    labelId: x,
    setLabelId: s,
    items: y
  }), [
    x,
    s,
    y
  ]), q = nt("div", t, {
    ref: r,
    props: [{
      role: "group",
      "aria-labelledby": x
    }, h]
  }), B = /* @__PURE__ */ (0, u.jsx)(Qn.Provider, {
    value: d,
    children: q
  });
  return y ? /* @__PURE__ */ (0, u.jsx)(Wr, {
    items: y,
    children: B
  }) : B;
}), ss = /* @__PURE__ */ o.forwardRef(function(t, r) {
  const { render: c, className: g, style: C, id: y, ...h } = t, { setLabelId: x } = os(), s = An(y);
  return Te(() => (x(s), () => {
    x(void 0);
  }), [s, x]), nt("div", t, {
    ref: r,
    props: [{ id: s }, h]
  });
}), is = /* @__PURE__ */ o.createContext(void 0), as = /* @__PURE__ */ o.createContext(!1);
function ls() {
  return o.useContext(as);
}
var us = /* @__PURE__ */ Rn(Eo(), 1);
function Xn(e) {
  const { componentProps: t, forwardedRef: r, virtualized: c, indexFromFilter: g } = e, { render: C, className: y, style: h, value: x = null, index: s, disabled: d = !1, nativeButton: q = !1, ...B } = t, D = o.useRef(!1), z = o.useRef(null), N = br({
    index: s,
    textRef: z,
    indexGuessBehavior: vr.GuessFromOrder
  }), I = _e(), b = ls(), O = _r(), n = i(I, a.open), K = i(I, a.selectionMode), U = i(I, a.readOnly), F = i(I, a.isItemEqualToValue), W = K !== "none", L = s ?? (c ? g ?? -1 : N.index), j = N.index !== -1, M = i(I, a.id), v = i(I, a.isActive, L), R = i(I, a.isSelected, x), H = i(I, a.itemProps), _ = o.useRef(null), J = M != null && j ? `${M}-${L}` : void 0, X = R && W;
  Te(() => {
    if (!(j && (c || s != null))) return;
    const k = I.state.listRef.current;
    return k[L] = _.current, () => {
      delete k[L];
    };
  }, [
    j,
    c,
    L,
    s,
    I
  ]), Te(() => {
    if (!j || O) return;
    const k = I.state.valuesRef.current;
    return k[L] = x, K !== "none" && I.state.allValuesRef.current.push(x), () => {
      delete k[L];
    };
  }, [
    j,
    O,
    L,
    x,
    I,
    K
  ]), Te(() => {
    if (!n) {
      D.current = !1;
      return;
    }
    if (!j || O) return;
    const k = I.state.selectedValue;
    It(x, Array.isArray(k) ? k[k.length - 1] : k, F) && I.set("selectedIndex", L);
  }, [
    j,
    O,
    n,
    I,
    L,
    x,
    F
  ]);
  const { getButtonProps: Y, buttonRef: S } = tn({
    disabled: d,
    focusableWhenDisabled: !0,
    native: q,
    composite: !0
  }), Re = {
    disabled: d,
    selected: X,
    highlighted: v
  };
  function Pe(k) {
    function ne() {
      I.state.handleSelection(k, x);
    }
    I.state.submitOnItemClick ? (us.flushSync(ne), I.state.requestSubmit()) : ne();
  }
  const Me = {
    id: J,
    role: b ? "gridcell" : "option",
    "aria-selected": W ? X : void 0,
    tabIndex: void 0,
    onPointerDownCapture(k) {
      D.current = !0, k.preventDefault();
    },
    onMouseDown(k) {
      k.preventDefault();
    },
    onClick(k) {
      d || U || Pe(k.nativeEvent);
    },
    onMouseUp(k) {
      const ne = D.current;
      D.current = !1, !(d || U || k.button !== 0 || ne || !v) && Pe(k.nativeEvent);
    }
  }, ee = nt("div", t, {
    ref: [
      S,
      r,
      N.ref,
      _
    ],
    state: Re,
    props: [
      H,
      Me,
      B,
      Y
    ]
  }), Le = o.useMemo(() => ({
    selected: X,
    textRef: z
  }), [X, z]);
  return /* @__PURE__ */ (0, u.jsx)(is.Provider, {
    value: Le,
    children: ee
  });
}
function cs(e) {
  const { componentProps: t, forwardedRef: r } = e, c = i(_e(), a.isItemEqualToValue), { flatFilteredItems: g } = ot();
  return /* @__PURE__ */ (0, u.jsx)(Xn, {
    componentProps: t,
    forwardedRef: r,
    virtualized: !0,
    indexFromFilter: Zt(g, t.value ?? null, c)
  });
}
var ds = /* @__PURE__ */ o.memo(/* @__PURE__ */ o.forwardRef(function(t, r) {
  const c = i(_e(), a.virtualized);
  return c && t.index == null ? /* @__PURE__ */ (0, u.jsx)(cs, {
    componentProps: t,
    forwardedRef: r
  }) : /* @__PURE__ */ (0, u.jsx)(Xn, {
    componentProps: t,
    forwardedRef: r,
    virtualized: c,
    indexFromFilter: void 0
  });
})), ps = ds, fs = /* @__PURE__ */ o.forwardRef(function(t, r) {
  const { render: c, className: g, style: C, children: y, ...h } = t, { filteredItems: x } = ot(), s = _e(), d = Yr(), q = x.length === 0 ? y : null;
  return nt("div", t, {
    ref: [
      r,
      s.state.emptyRef,
      d
    ],
    props: [{
      children: q,
      role: "status",
      "aria-live": "polite",
      "aria-atomic": !0
    }, h]
  });
});
function ms({ item: e, size: t, disabled: r, customRender: c, onRemove: g }) {
  return c ? /* @__PURE__ */ (0, u.jsx)(u.Fragment, { children: c(e, g) }) : /* @__PURE__ */ (0, u.jsx)(Nr, {
    size: gs[t],
    avatar: e.avatar,
    icon: e.icon,
    removable: !r,
    onRemove: g,
    children: e.label
  });
}
var yn = {
  sm: "h-8 px-2.5 text-sm",
  md: "h-10 px-3.5 text-base md:text-sm",
  lg: "h-11 px-4 text-base"
}, gs = {
  sm: "sm",
  md: "sm",
  lg: "md"
};
function en({ placeholder: e = "Search...", items: t = [], groups: r, value: c, defaultValue: g, onValueChange: C, onSelect: y, disabled: h = !1, destructive: x = !1, startIcon: s, endIcon: d, showArrow: q = !0, showCheck: B = !0, filterFn: D, mode: z = "list", autoHighlight: N = !1, open: I, defaultOpen: b, onOpenChange: O, className: n, inputClassName: K, popupClassName: U, emptyText: F = "No results found", name: W, required: L, size: j = "md", multiple: M = !1, selectedItems: v = [], onSelectedItemsChange: R, renderSelectedItem: H, allowCreate: _ = !1, createItem: J, maxItems: X, preventDuplicates: Y = !0, backspaceRemovesLast: S = !0, "aria-label": Re, "aria-labelledby": Pe, "aria-describedby": Me, "aria-invalid": ee, "aria-required": Le }) {
  const [k, ne] = o.useState(g ?? ""), te = c !== void 0 ? c : k, De = !!s, Oe = !!d || q, Je = M && v.length > 0, He = {
    "aria-label": Re,
    "aria-labelledby": Pe,
    "aria-describedby": Me,
    "aria-invalid": ee,
    "aria-required": Le
  }, et = o.useMemo(() => {
    if (D)
      return { filter: (f, V) => D(f, V) };
  }, [D]), fe = o.useCallback((f, V) => {
    if (M && V?.reason === "item-press") {
      ne(""), C?.("");
      return;
    }
    ne(f), C?.(f);
  }, [M, C]), Ue = o.useCallback((f) => {
    if (M) {
      if (X !== void 0 && v.length >= X) return;
      const V = v.some((ue) => ue.id === f.id);
      if (Y && V) return;
      V || R?.([...v, f]);
    }
    y?.(f);
  }, [
    M,
    X,
    v,
    Y,
    R,
    y
  ]), ie = o.useCallback((f) => {
    R?.(v.filter((V) => V.id !== f.id));
  }, [v, R]), me = o.useCallback((f) => {
    if (!M || !_ || !f.trim() || X !== void 0 && v.length >= X) return;
    const V = f.trim();
    if (Y && v.some((he) => he.label.toLowerCase() === V.toLowerCase()))
      return;
    const ue = J ? J(V) : {
      id: V.toLowerCase().replace(/\s+/g, "-"),
      label: V
    };
    R?.([...v, ue]), C?.("");
  }, [
    M,
    _,
    X,
    Y,
    v,
    J,
    R,
    C
  ]), ge = o.useCallback((f) => {
    if (f.key === "Enter" && _ && te?.trim() && (t.some((V) => V.label.toLowerCase().includes(te.toLowerCase())) || r?.some((V) => V.items.some((ue) => ue.label.toLowerCase().includes(te.toLowerCase()))) || (f.preventDefault(), me(te))), f.key === "Backspace" && M && S && !te && v.length > 0) {
      const V = v[v.length - 1];
      V && ie(V);
    }
  }, [
    _,
    te,
    t,
    r,
    me,
    M,
    S,
    v,
    ie
  ]), Ce = o.useMemo(() => r ? r.map((f) => ({ items: f.items })) : t, [r, t]), Ke = o.useCallback((f) => f?.label ?? "", []);
  return /* @__PURE__ */ (0, u.jsxs)(Br, {
    items: Ce,
    value: te,
    onValueChange: fe,
    mode: z,
    autoHighlight: N,
    highlightItemOnHover: !0,
    open: I,
    defaultOpen: b,
    onOpenChange: O,
    disabled: h,
    name: W,
    itemToStringValue: Ke,
    ...et,
    children: [/* @__PURE__ */ (0, u.jsx)("div", {
      "data-slot": "autocomplete",
      className: tt("relative w-full", M && "rounded-xl border border-input bg-transparent shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50", M && x && "border-destructive ring-[3px] ring-destructive/20 focus-within:border-destructive focus-within:ring-destructive/20", M && h && "opacity-50 cursor-not-allowed", n),
      children: M ? /* @__PURE__ */ (0, u.jsxs)("div", {
        className: "flex flex-col w-full",
        children: [/* @__PURE__ */ (0, u.jsxs)("div", {
          className: "relative flex items-center w-full",
          children: [
            De && /* @__PURE__ */ (0, u.jsx)("span", {
              className: "absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none [&>svg]:size-5",
              children: s
            }),
            /* @__PURE__ */ (0, u.jsx)(Cn, {
              placeholder: Je ? "" : e,
              required: L,
              onKeyDown: ge,
              ...He,
              className: tt("flex-1 bg-transparent py-1 outline-none", "placeholder:text-muted-foreground", "disabled:pointer-events-none disabled:cursor-not-allowed", De && "ps-10", Oe && "pe-10", yn[j], "border-none shadow-none focus:ring-0", K)
            }),
            Oe && /* @__PURE__ */ (0, u.jsxs)("span", {
              className: "absolute end-3 top-1/2 -translate-y-1/2 flex items-center gap-1",
              children: [d && /* @__PURE__ */ (0, u.jsx)("span", {
                className: "text-muted-foreground pointer-events-none [&>svg]:size-5",
                children: d
              }), q && /* @__PURE__ */ (0, u.jsx)(In, {
                "aria-label": "Toggle suggestions",
                className: tt("text-muted-foreground", "hover:text-foreground transition-colors", "disabled:opacity-50 disabled:cursor-not-allowed"),
                children: /* @__PURE__ */ (0, u.jsx)(fn, { className: "size-4 transition-transform duration-200 motion-reduce:transition-none [[data-popup-open]>&]:rotate-180" })
              })]
            })
          ]
        }), Je && /* @__PURE__ */ (0, u.jsx)("div", {
          className: "flex flex-wrap gap-1.5 px-3 pb-2.5",
          children: v.map((f) => /* @__PURE__ */ (0, u.jsx)(ms, {
            item: f,
            size: j,
            disabled: h,
            customRender: H,
            onRemove: () => ie(f)
          }, f.id))
        })]
      }) : /* @__PURE__ */ (0, u.jsxs)(u.Fragment, { children: [
        De && /* @__PURE__ */ (0, u.jsx)("span", {
          className: "absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none [&>svg]:size-5",
          children: s
        }),
        /* @__PURE__ */ (0, u.jsx)(Cn, {
          placeholder: e,
          required: L,
          ...He,
          className: tt("w-full rounded-xl border bg-transparent py-1 shadow-xs transition-[color,box-shadow] outline-none", "border-input focus:border-ring focus:ring-[3px] focus:ring-ring/50", "placeholder:text-muted-foreground", "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50", x && "border-destructive ring-[3px] ring-destructive/20 focus:border-destructive focus:ring-destructive/20", De && "ps-10", Oe && "pe-10", yn[j], K)
        }),
        Oe && /* @__PURE__ */ (0, u.jsxs)("span", {
          className: "absolute end-3 top-1/2 -translate-y-1/2 flex items-center gap-1",
          children: [d && /* @__PURE__ */ (0, u.jsx)("span", {
            className: "text-muted-foreground pointer-events-none [&>svg]:size-5",
            children: d
          }), q && /* @__PURE__ */ (0, u.jsx)(In, {
            "aria-label": "Toggle suggestions",
            className: tt("text-muted-foreground", "hover:text-foreground transition-colors", "disabled:opacity-50 disabled:cursor-not-allowed"),
            children: /* @__PURE__ */ (0, u.jsx)(fn, { className: "size-4 transition-transform duration-200 motion-reduce:transition-none [[data-popup-open]>&]:rotate-180" })
          })]
        })
      ] })
    }), /* @__PURE__ */ (0, u.jsx)(Jr, { children: /* @__PURE__ */ (0, u.jsx)(es, {
      sideOffset: 4,
      className: "z-50",
      children: /* @__PURE__ */ (0, u.jsx)(ns, {
        "data-slot": "autocomplete-popup",
        className: tt("w-[var(--anchor-width)] max-h-[300px] overflow-hidden rounded-xl border border-input bg-popover p-1 text-popover-foreground shadow-md", "origin-[var(--transform-origin)]", "transition-[transform,opacity] duration-150 motion-reduce:transition-none", "data-[ending-style]:scale-95 data-[ending-style]:opacity-0", "data-[starting-style]:scale-95 data-[starting-style]:opacity-0", U),
        children: /* @__PURE__ */ (0, u.jsxs)($r, {
          className: "max-h-[292px] overflow-y-auto",
          children: [r ? r.map((f) => /* @__PURE__ */ (0, u.jsxs)(rs, {
            items: f.items,
            children: [/* @__PURE__ */ (0, u.jsx)(ss, {
              className: "px-2 py-1.5 text-xs font-semibold text-muted-foreground",
              children: f.label
            }), /* @__PURE__ */ (0, u.jsx)(Jt, { children: (V) => /* @__PURE__ */ (0, u.jsx)(En, {
              item: V,
              showCheck: B,
              onSelect: Ue,
              isSelected: M && v.some((ue) => ue.id === V.id)
            }, V.id) })]
          }, f.label)) : /* @__PURE__ */ (0, u.jsx)(Jt, { children: (f) => /* @__PURE__ */ (0, u.jsx)(En, {
            item: f,
            showCheck: B,
            onSelect: Ue,
            isSelected: M && v.some((V) => V.id === f.id)
          }, f.id) }), /* @__PURE__ */ (0, u.jsx)(fs, {
            className: "px-2 py-6 text-center text-sm text-muted-foreground animate-in fade-in-0 duration-200 motion-reduce:animate-none",
            children: F
          })]
        })
      })
    }) })]
  });
}
function En({ item: e, showCheck: t, onSelect: r, isSelected: c }) {
  return /* @__PURE__ */ (0, u.jsxs)(ps, {
    "data-slot": "autocomplete-item",
    value: e,
    disabled: e.disabled,
    onClick: () => r?.(e),
    className: tt("group relative flex items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none cursor-default select-none transition-colors duration-100 motion-reduce:transition-none", "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground", "data-[disabled]:opacity-50 data-[disabled]:pointer-events-none", t && "ps-8", c && "bg-accent text-accent-foreground transition-colors duration-150 motion-reduce:transition-none"),
    children: [t && /* @__PURE__ */ (0, u.jsx)("span", {
      className: "absolute start-2 flex size-4 items-center justify-center",
      children: /* @__PURE__ */ (0, u.jsx)(Po, { className: tt("size-4 transition-opacity duration-150 motion-reduce:transition-none", c ? "opacity-100" : "opacity-0 group-data-[highlighted]:opacity-100") })
    }), /* @__PURE__ */ (0, u.jsx)("span", {
      className: "truncate",
      children: e.label
    })]
  });
}
en.displayName = "AutocompleteControl";
function Yn(e) {
  const [t, r] = Er(e);
  if (!Rr(t)) return /* @__PURE__ */ (0, u.jsx)(en, {
    ...r,
    required: t.required
  });
  const { label: c, error: g, description: C, tooltip: y, labelIcon: h, topRight: x, bottomRight: s, fieldClassName: d } = t, q = r;
  return /* @__PURE__ */ (0, u.jsxs)(jr, {
    state: g ? "destructive" : void 0,
    className: d,
    children: [
      (c || x) && /* @__PURE__ */ (0, u.jsxs)(Vr, { children: [c && /* @__PURE__ */ (0, u.jsxs)(Or, {
        required: t.required,
        labelIcon: h,
        children: [c, y && /* @__PURE__ */ (0, u.jsx)(yr, { content: y })]
      }), x && /* @__PURE__ */ (0, u.jsx)(Sr, { children: x })] }),
      /* @__PURE__ */ (0, u.jsx)(wr, { children: (B) => /* @__PURE__ */ (0, u.jsx)(en, {
        ...q,
        "aria-describedby": B["aria-describedby"],
        "aria-invalid": B["aria-invalid"],
        "aria-required": B["aria-required"],
        "aria-label": typeof c == "string" ? c : void 0,
        required: t.required,
        destructive: !!g || q.destructive
      }) }),
      (g || C || s) && /* @__PURE__ */ (0, u.jsxs)(Ar, { children: [
        g && /* @__PURE__ */ (0, u.jsx)(Tr, { children: g }),
        !g && C && /* @__PURE__ */ (0, u.jsx)(Pr, { children: C }),
        s && /* @__PURE__ */ (0, u.jsx)(Mr, {
          className: "ms-auto",
          children: s
        })
      ] })
    ]
  });
}
Yn.displayName = "Autocomplete";
var hs = yo();
function xs(e) {
  return {
    onValueChange: (t) => {
      e.dispatchEvent(new CustomEvent("value-change", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onSelect: (t) => {
      e.dispatchEvent(new CustomEvent("select", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onOpenChange: (t) => {
      e.dispatchEvent(new CustomEvent("open-change", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onSelectedItemsChange: (t) => {
      e.dispatchEvent(new CustomEvent("selected-items-change", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function bs(e) {
  const { _hostElement: t, ...r } = e, c = o.useMemo(() => t ? xs(t) : {}, [t]);
  return o.createElement(Yn, {
    ...r,
    ...c
  });
}
var bt = {
  placeholder: "string",
  items: "json",
  groups: "json",
  value: "string",
  defaultValue: "string",
  disabled: "boolean",
  destructive: "boolean",
  startIcon: "json",
  endIcon: "json",
  showArrow: "boolean",
  showCheck: "boolean",
  filterFn: "json",
  mode: "string",
  autoHighlight: "string",
  open: "boolean",
  defaultOpen: "boolean",
  className: "string",
  inputClassName: "string",
  popupClassName: "string",
  emptyText: "string",
  name: "string",
  required: "boolean",
  size: "string",
  multiple: "boolean",
  selectedItems: "json",
  renderSelectedItem: "json",
  allowCreate: "boolean",
  createItem: "json",
  maxItems: "number",
  preventDuplicates: "boolean",
  backspaceRemovesLast: "boolean",
  "'aria-label'": "string",
  "'aria-labelledby'": "string",
  "'aria-describedby'": "string",
  "'aria-invalid'": "boolean",
  "'aria-required'": "boolean"
}, Zn = class extends HTMLElement {
  _root = null;
  _childrenContainer = null;
  _props = {};
  _initialized = !1;
  connectedCallback() {
    setTimeout(() => this._initialize(), 0);
  }
  _initialize() {
    if (this._initialized) return;
    this._initialized = !0;
    const e = [];
    for (const r of Array.from(this.childNodes))
      r.nodeType === Node.TEXT_NODE && !r.textContent?.trim() || e.push(r);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((r) => this._childrenContainer.appendChild(r)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = (0, hs.createRoot)(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(bt).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = bt[e] || "string";
    this._props[e] = Vo(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = bt[e] || "string";
    return xn(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [r, c] of Object.entries(bt)) if (r in this._props) e[r] = this._props[r];
    else {
      const g = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = xn(this.getAttribute(g), c);
    }
    const t = o.createElement(bs, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(bt)) Object.defineProperty(Zn.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-autocomplete") && customElements.define("hf-autocomplete", Zn);
export {
  Zn as AutocompleteWC,
  Zn as default
};

//# sourceMappingURL=hf-autocomplete.js.map