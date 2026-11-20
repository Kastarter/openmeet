import { t as Eo } from "./check.js";
import { t as gn } from "./chevron-down.js";
import { n as ue, t as Me } from "./useIsoLayoutEffect.js";
import { a as Ye, c as dt, d as hn, i as bn, r as Ot, s as Vn, t as ot, u as vn } from "./useRenderElement.js";
import { t as on } from "./useButton.js";
import { c as Ro, f as nt, s as xn } from "./_shared.js";
import { n as wn, t as Po } from "./visuallyHidden.js";
import { P as Vo, S as wo, X as So, Z as s, et as E, i as Ao, k as To, r as Mo, s as Oo, tt as ko } from "./popupStateMapping.js";
import { t as Zt } from "./useControlled.js";
import { t as No } from "./useValueAsRef.js";
import { t as Fo } from "./owner.js";
import { n as Sn } from "./useTimeout.js";
import { I as Lo, N as It, P as _o, n as Do, o as Ho } from "./composite.js";
import { t as In } from "./engine.js";
import { n as Je, r as Lt } from "./shadowDom.js";
import { d as kt, f as Ze, g as Bo, i as qo, m as zo, n as bt, p as Go, s as Uo, t as $, v as je } from "./createBaseUIEventDetails.js";
import { a as An, n as jo, o as Ko, r as Wo } from "./useScrollLock.js";
import { t as Tn } from "./useBaseUiId.js";
import { a as $o, i as Qo, t as Mn } from "./useOpenChangeComplete.js";
import { a as Xo, n as Yo, r as Zo, t as Jo } from "./usePositioner.js";
import { n as er, t as tr } from "./useTypeahead.js";
import { a as nr, c as or, i as rr, o as ir, r as On, s as rn, t as sr, u as ar } from "./FormContext.js";
import { t as kn } from "./useLabelableId.js";
import { a as fe, c as lr, d as ur, l as Jt, n as cr, o as vt, s as Ct, t as dr, u as pr } from "./resolveValueLabel.js";
import { n as Nn, r as fr } from "./resolveAriaLabelledBy.js";
import { t as Nt } from "./useValueChanged.js";
import { t as mr } from "./getPseudoElementBounds.js";
import { t as gr } from "./inertValue.js";
import { n as hr, t as br } from "./useCompositeListItem.js";
import { t as vr } from "./CompositeList.js";
import { n as Fn } from "./DirectionContext.js";
import { t as xr } from "./useAnchoredPopupScrollLock.js";
import { t as Ir } from "./FieldTooltip.js";
import { n as Cr, t as yr } from "./field-props.js";
import { a as Er, c as Rr, i as Pr, l as Vr, n as wr, o as Sr, r as Ar, s as Tr, t as Mr } from "./Field.js";
import { t as Or } from "./stringifyLocale.js";
import { t as kr } from "./Tag.js";
import * as o from "react";
import en from "react";
import { createRoot as Nr } from "react-dom/client";
import { Fragment as Ln, jsx as p, jsxs as le } from "react/jsx-runtime";
import * as Fr from "react-dom";
function Lr(e, t, r, u, g, C, y, h, b, i = 2) {
  const c = Do(r.current, {
    event: e,
    orientation: u,
    loopFocus: g,
    rtl: C,
    cols: i,
    disabledIndices: y,
    minIndex: h,
    maxIndex: b,
    prevIndex: t > b ? h : t,
    stopEvent: !0
  });
  return Ho(r.current, c) ? void 0 : c;
}
var _n = /* @__PURE__ */ o.createContext(void 0), Dn = /* @__PURE__ */ o.createContext(void 0), Hn = /* @__PURE__ */ o.createContext(void 0), Bn = /* @__PURE__ */ o.createContext(!1), qn = /* @__PURE__ */ o.createContext("");
function De() {
  const e = o.useContext(_n);
  if (!e) throw new Error(dt(22));
  return e;
}
function _t() {
  const e = o.useContext(Dn);
  if (!e) throw new Error(dt(23));
  return e;
}
function rt() {
  const e = o.useContext(Hn);
  if (!e) throw new Error(dt(24));
  return e;
}
function zn() {
  return o.useContext(qn);
}
function _r() {
  return o.useContext(Bn);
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
  hasNullItemLabel: E((e, t) => t ? dr(e.items) : !1),
  open: E((e) => e.open),
  mounted: E((e) => e.mounted),
  forceMounted: E((e) => e.forceMounted),
  inline: E((e) => e.inline),
  activeIndex: E((e) => e.activeIndex),
  selectedIndex: E((e) => e.selectedIndex),
  isActive: E((e, t) => e.activeIndex === t),
  isSelected: E((e, t) => {
    const r = e.isItemEqualToValue, u = e.selectedValue;
    return Array.isArray(u) ? u.some((g) => Ct(t, g, r)) : Ct(t, u, r);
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
function Gn(e) {
  return e == null ? void 0 : `${e}-popup`;
}
function Dr(e, t) {
  return (r, u) => {
    if (r == null) return !1;
    const g = fe(r, t);
    return e.contains(g, u);
  };
}
function Hr(e, t, r) {
  return (u, g) => {
    if (u == null) return !1;
    if (!g) return !0;
    const C = fe(u, t), y = r != null ? fe(r, t) : "";
    return y && e.contains(y, g) && y.length === g.length ? !0 : e.contains(C, g);
  };
}
var Cn = /* @__PURE__ */ new Map();
function Br(e = {}) {
  const t = {
    usage: "search",
    sensitivity: "base",
    ignorePunctuation: !0,
    ...e
  }, r = `${Or(e.locale)}|${JSON.stringify(t)}`, u = Cn.get(r);
  if (u) return u;
  const g = new Intl.Collator(e.locale, t), C = {
    contains(y, h, b) {
      if (!h) return !0;
      const i = fe(y, b);
      for (let c = 0; c <= i.length - h.length; c += 1) if (g.compare(i.slice(c, c + h.length), h) === 0) return !0;
      return !1;
    },
    startsWith(y, h, b) {
      if (!h) return !0;
      const i = fe(y, b);
      return g.compare(i.slice(0, h.length), h) === 0;
    },
    endsWith(y, h, b) {
      if (!h) return !0;
      const i = fe(y, b), c = h.length;
      return i.length >= c && g.compare(i.slice(i.length - c), h) === 0;
    }
  };
  return Cn.set(r, C), C;
}
var Un = Br, jn = /* @__PURE__ */ Symbol("none"), it = {
  value: jn,
  index: -1
};
function qr(e) {
  const { id: t, onOpenChangeComplete: r, defaultSelectedValue: u = null, selectedValue: g, onSelectedValueChange: C, defaultInputValue: y, inputValue: h, open: b, defaultOpen: i = !1, selectionMode: c = "none", onItemHighlighted: q, name: z, form: H, disabled: G = !1, readOnly: F = !1, required: I = !1, inputRef: v, grid: O = !1, items: n, filteredItems: K, filter: j, openOnInputClick: L = !0, autoHighlight: W = !1, keepHighlight: D = !1, highlightItemOnHover: k = !0, loopFocus: M = !0, itemToStringLabel: x, itemToStringValue: R, isItemEqualToValue: B = lr, virtualized: _ = !1, inline: J = !1, fillInputOnItemPress: X = !0, modal: Y = !1, limit: S = -1, autoComplete: Pe = "list", formAutoComplete: Ve, locale: Oe, submitOnItemClick: ee = !1 } = e, { clearErrors: He } = sr(), { setDirty: N, validityData: ne, setFilled: te, name: Be, disabled: ke, setTouched: et, setFocused: qe, validationMode: tt, validation: me } = rn(), Ke = Fn(), se = kn({ id: t }), ge = Un({ locale: Oe }), [he, ye] = o.useState(!1), [We, f] = o.useState(null), V = o.useRef([]), ce = o.useRef([]), be = o.useRef(null), oe = o.useRef(null), pt = o.useRef(null), d = o.useRef(null), T = o.useRef(null), ae = o.useRef(!0), de = o.useRef(!1), ze = o.useRef(null), Ne = o.useRef(null), Z = o.useRef(null), Q = o.useRef(it), ve = o.useRef(null), we = o.useRef([]), st = o.useRef([]), Se = ke || G, $e = Be ?? z, xe = c === "multiple", Ae = c === "single", at = h !== void 0 || y !== void 0, Qe = n !== void 0, Dt = K !== void 0;
  let Ie;
  W === "always" ? Ie = "always" : Ie = W ? "input-change" : !1;
  const [A, to] = Zt({
    controlled: g,
    default: xe ? u ?? Ot : u,
    name: "Combobox",
    state: "selectedValue"
  }), yt = o.useMemo(() => j === null ? () => !0 : j !== void 0 ? j : Ae && !he ? Hr(ge, x, A) : Dr(ge, x), [
    j,
    Ae,
    A,
    he,
    ge,
    x
  ]), an = hn(() => at ? y ?? "" : Ae ? fe(A, x) : "").current, [Ee, no] = Zt({
    controlled: h,
    default: an,
    name: "Combobox",
    state: "inputValue"
  }), [re, oo] = Zt({
    controlled: b,
    default: i,
    name: "Combobox",
    state: "open"
  }), Xe = cr(n), Ce = We ?? (Ee === "" ? "" : String(Ee).trim()), Ht = Ae ? fe(A, x) : "", ln = Ae && !he && Ce !== "" && Ht !== "" && Ht.length === Ce.length && ge.contains(Ht, Ce), ft = ln ? "" : Ce, un = Qe && Dt && ln, lt = o.useMemo(() => n ? Xe ? n.flatMap((l) => l.items) : n : Ot, [n, Xe]), mt = o.useMemo(() => {
    if (K && !un) return K;
    if (!n) return Ot;
    if (Xe) {
      const m = n, w = [];
      let U = 0;
      for (const ie of m) {
        if (S > -1 && U >= S) break;
        const pe = ft === "" ? ie.items : ie.items.filter((Mt) => yt(Mt, ft, x));
        if (pe.length === 0) continue;
        const Te = S > -1 ? S - U : 1 / 0, Ue = pe.slice(0, Te);
        if (Ue.length > 0) {
          const Mt = {
            ...ie,
            items: Ue
          };
          w.push(Mt), U += Ue.length;
        }
      }
      return w;
    }
    if (ft === "") return S > -1 ? lt.slice(0, S) : lt;
    const l = [];
    for (const m of lt) {
      if (S > -1 && l.length >= S) break;
      yt(m, ft, x) && l.push(m);
    }
    return l;
  }, [
    K,
    un,
    n,
    Xe,
    ft,
    S,
    yt,
    x,
    lt
  ]), Fe = o.useMemo(() => Xe ? mt.flatMap((l) => l.items) : mt, [mt, Xe]), P = hn(() => new So({
    id: se,
    labelId: void 0,
    selectedValue: A,
    open: re,
    filter: yt,
    query: Ce,
    items: n,
    selectionMode: c,
    listRef: V,
    labelsRef: ce,
    popupRef: be,
    emptyRef: T,
    inputRef: oe,
    startDismissRef: pt,
    endDismissRef: d,
    keyboardActiveRef: ae,
    chipsContainerRef: ze,
    clearRef: Ne,
    valuesRef: we,
    allValuesRef: st,
    selectionEventRef: Z,
    name: $e,
    form: H,
    disabled: Se,
    readOnly: F,
    required: I,
    grid: O,
    isGrouped: Xe,
    virtualized: _,
    openOnInputClick: L,
    itemToStringLabel: x,
    isItemEqualToValue: B,
    modal: Y,
    autoHighlight: Ie,
    submitOnItemClick: ee,
    hasInputValue: at,
    mounted: !1,
    forceMounted: !1,
    transitionStatus: "idle",
    inline: J,
    activeIndex: null,
    selectedIndex: null,
    popupProps: {},
    inputProps: {},
    triggerProps: {},
    itemProps: bn,
    positionerElement: null,
    listElement: null,
    popupId: void 0,
    triggerElement: null,
    inputElement: null,
    inputGroupElement: null,
    popupSide: null,
    openMethod: null,
    inputInsidePopup: !0,
    inputOwnsFormValue: c === "none",
    onOpenChangeComplete: r || Ye,
    setOpen: Ye,
    setInputValue: Ye,
    setSelectedValue: Ye,
    setIndices: Ye,
    onItemHighlighted: Ye,
    handleSelection: Ye,
    forceMount: Ye,
    requestSubmit: Ye
  })).current, ut = c === "none" ? Ee : A, ro = o.useMemo(() => c === "none" ? ut : Array.isArray(A) ? A.map((l) => vt(l, R)) : vt(A, R), [
    ut,
    R,
    c,
    A
  ]), Bt = ue(q), qt = ue(r), Et = s(P, a.activeIndex), io = s(P, a.selectedIndex), Rt = s(P, a.positionerElement), cn = s(P, a.listElement), gt = s(P, a.triggerElement), Pt = s(P, a.inputElement), so = s(P, a.inputGroupElement), Re = s(P, a.inline), Ge = s(P, a.inputInsidePopup), ao = s(P, a.inputOwnsFormValue), lo = No(gt), { mounted: dn, setMounted: uo, transitionStatus: zt } = $o(re), { openMethod: pn, triggerProps: Gt } = Wo(re), co = ue(() => ro);
  rr(Ge ? lo : oe, se, ut, co, !Se, z);
  const Vt = ue(() => {
    n ? ce.current = Fe.map((l) => fe(l, x)) : P.set("forceMounted", !0);
  }), po = o.useRef(A);
  Me(() => {
    A !== po.current && Vt();
  }, [Vt, A]);
  const Le = ue((l) => {
    P.update(l);
    const m = l.type || "none";
    if (l.activeIndex !== void 0)
      if (l.activeIndex === null)
        Q.current !== it && (Q.current = it, Bt(void 0, bt(m, void 0, { index: -1 })));
      else {
        const w = we.current[l.activeIndex];
        Q.current = {
          value: w,
          index: l.activeIndex
        }, Bt(w, bt(m, void 0, { index: l.activeIndex }));
      }
  }), _e = ue((l, m) => {
    if (de.current = m.reason === Ze, e.onInputValueChange?.(l, m), !m.isCanceled) {
      if (m.reason === "input-change") {
        const w = m.event, U = w.inputType;
        if (w.type === "compositionend" || U != null && U !== "" && U !== "insertReplacementText") {
          const ie = l.trim() !== "";
          ie && ye(!0), ve.current = { hasQuery: ie }, ie && Ie && P.state.activeIndex == null && P.set("activeIndex", 0);
        }
      }
      no(l);
    }
  }), ht = ue((l, m) => {
    if (re !== l && (m.reason === "escape-key" && Qe && Fe.length === 0 && !P.state.emptyRef.current && m.allowPropagation(), e.onOpenChange?.(l, m), !m.isCanceled && (l && xe && Ge && !Re && We !== null && (ye(!1), f(null), Ee !== "" && _e("", $(Ze, m.event))), !l && he && (Ae ? (Re || f(Ce), Ce === "" && ye(!1)) : xe && (Re || f(Ce), Ge && Le({ activeIndex: null }), (!Ge || Re) && _e("", $(Ze, m.event)))), oo(l), !l && Ge && (m.reason === "focus-out" || m.reason === "outside-press") && (et(!0), qe(!1), tt === "onBlur")))) {
      const w = c === "none" ? Ee : A;
      me.commit(w);
    }
  }), wt = ue((l, m) => {
    C?.(l, m), !m.isCanceled && (to(l), (c === "none" && be.current && X || Ae && !P.state.inputInsidePopup) && _e(fe(l, x), $(m.reason, m.event)), Ae && l != null && m.reason !== "input-change" && he && !Re && f(Ce));
  }), fo = ue((l, m) => {
    let w = m;
    if (w === void 0) {
      if (Et === null) return;
      w = we.current[Et];
    }
    const U = Lt(l), ie = Z.current ?? l;
    Z.current = null;
    const pe = $(zo, ie), Te = U?.closest("a")?.getAttribute("href");
    if (Te) {
      Te.startsWith("#") && ht(!1, pe);
      return;
    }
    if (xe) {
      const Ue = Array.isArray(A) ? A : [];
      if (wt(ur(Ue, w, P.state.isItemEqualToValue) ? pr(Ue, w, P.state.isItemEqualToValue) : [...Ue, w], pe), pe.isCanceled || !(oe.current && oe.current.value.trim() !== "")) return;
      P.state.inputInsidePopup ? _e("", $(Ze, pe.event)) : ht(!1, pe);
    } else {
      if (wt(w, pe), pe.isCanceled) return;
      ht(!1, pe);
    }
  }), Ut = ue(() => {
    if (!P.state.submitOnItemClick) return;
    const l = me.inputRef.current?.form ?? P.state.inputElement?.form;
    l && typeof l.requestSubmit == "function" && l.requestSubmit();
  }), jt = ue(() => {
    if (uo(!1), qt?.(!1), ye(!1), f(null), Le(c === "none" ? {
      activeIndex: null,
      selectedIndex: null
    } : { activeIndex: null }), xe && oe.current && oe.current.value !== "" && !de.current && _e("", $(Ze)), Ae) if (P.state.inputInsidePopup)
      oe.current && oe.current.value !== "" && _e("", $(Ze));
    else {
      const l = fe(A, x);
      oe.current && oe.current.value !== l && _e(l, $(l === "" ? Ze : je));
    }
  }), mo = o.useMemo(() => Re && Rt ? { current: Rt.closest('[role="dialog"]') } : be, [Re, Rt]);
  Mn({
    enabled: !e.actionsRef,
    open: re,
    ref: mo,
    onComplete() {
      re || jt();
    }
  }), o.useImperativeHandle(e.actionsRef, () => ({ unmount: jt }), [jt]), Me(function() {
    if (re || c === "none") return;
    const m = n ? lt : st.current;
    if (xe) {
      const w = Array.isArray(A) ? A : [], U = w[w.length - 1], ie = Jt(m, U, B);
      Le({ selectedIndex: ie === -1 ? null : ie });
    } else {
      const w = Jt(m, A, B);
      Le({ selectedIndex: w === -1 ? null : w });
    }
  }, [
    re,
    A,
    n,
    c,
    lt,
    xe,
    B,
    Le
  ]), Me(() => {
    n && (we.current = Fe, V.current.length = Fe.length);
  }, [n, Fe]), Me(() => {
    const l = ve.current;
    if (l && (l.hasQuery ? Ie && P.set("activeIndex", 0) : Ie === "always" && P.set("activeIndex", 0), ve.current = null), !re && !Re) return;
    const m = Qe || Dt ? Fe : we.current, w = P.state.activeIndex;
    if (w == null) {
      if (Ie === "always" && m.length > 0) {
        P.set("activeIndex", 0);
        return;
      }
      Q.current !== it && (Q.current = it, P.state.onItemHighlighted(void 0, bt(je, void 0, { index: -1 })));
      return;
    }
    if (w >= m.length) {
      Q.current !== it && (Q.current = it, P.state.onItemHighlighted(void 0, bt(je, void 0, { index: -1 }))), P.set("activeIndex", null);
      return;
    }
    const U = m[w], ie = Q.current.value, pe = ie !== jn && Ct(U, ie, P.state.isItemEqualToValue);
    (Q.current.index !== w || !pe) && (Q.current = {
      value: U,
      index: w
    }, P.state.onItemHighlighted(U, bt(je, void 0, { index: w })));
  }, [
    Et,
    Ie,
    Dt,
    Qe,
    Fe,
    Re,
    re,
    P
  ]), Me(() => {
    if (c === "none") {
      te(String(Ee) !== "");
      return;
    }
    te(xe ? Array.isArray(A) && A.length > 0 : A != null);
  }, [
    te,
    c,
    Ee,
    A,
    xe
  ]), o.useEffect(() => {
    Qe && Ie && Fe.length === 0 && Le({ activeIndex: null });
  }, [
    Qe,
    Ie,
    Fe.length,
    Le
  ]);
  function go(l) {
    const m = ne.initialValue;
    return Array.isArray(l) && Array.isArray(m) ? !fr(l, m, (w, U) => Ct(w, U, B)) : l !== m;
  }
  Nt(Ce, () => {
    !re || Ce === "" || Ce === String(an) || ye(!0);
  }), Nt(A, () => {
    if (c !== "none" && (He($e), N(go(A)), me.change(A), Ae && !at && !Ge)) {
      const l = fe(A, x);
      Ee !== l && _e(l, $(je));
    }
  }), Nt(Ee, () => {
    c === "none" && (He($e), N(Ee !== ne.initialValue), me.change(Ee));
  }), Nt(n, () => {
    if (!Ae || at || Ge || he) return;
    const l = fe(A, x);
    Ee !== l && _e(l, $(je));
  });
  const St = Xo({
    open: Re ? !0 : re,
    onOpenChange: ht,
    elements: {
      reference: Ge ? gt : Pt,
      floating: Rt
    }
  });
  let Kt, Wt;
  Re || (Kt = O ? "grid" : "listbox", Wt = re ? "true" : "false");
  const At = o.useMemo(() => {
    const l = Pt?.tagName === "INPUT", m = Pt == null || l, w = m || re, U = m ? {
      autoComplete: "off",
      spellCheck: "false",
      autoCorrect: "off",
      autoCapitalize: "none"
    } : {};
    return w && (U.role = "combobox", U["aria-expanded"] = Wt, U["aria-haspopup"] = Kt, U["aria-controls"] = re ? cn?.id : void 0, U["aria-autocomplete"] = Pe), {
      reference: U,
      floating: { role: "presentation" }
    };
  }, [
    Pt,
    re,
    Wt,
    Kt,
    cn?.id,
    Pe
  ]), fn = An(St, {
    enabled: !F && !Se && L,
    event: "mousedown-only",
    toggle: !1,
    touchOpenDelay: Ge ? 0 : 100,
    reason: Go
  }), Tt = wo(St, {
    enabled: !F && !Se && !Re,
    outsidePressEvent: {
      mouse: "sloppy",
      touch: "intentional"
    },
    bubbles: Re ? !0 : void 0,
    outsidePress(l) {
      const m = Lt(l);
      return !Je(gt, m) && !Je(Ne.current, m) && !Je(ze.current, m) && !Je(so, m);
    }
  }), ct = er(St, {
    enabled: !F && !Se,
    id: se,
    listRef: V,
    activeIndex: Et,
    selectedIndex: io,
    virtual: !0,
    loopFocus: M,
    allowEscape: M && !Ie,
    focusItemOnOpen: he || c === "none" && !Ie ? !1 : "auto",
    focusItemOnHover: k,
    resetOnPointerLeave: !D,
    orientation: O ? "horizontal" : void 0,
    rtl: Ke === "rtl",
    disabledIndices: Ot,
    grid: O ? Lr : void 0,
    onNavigate(l, m) {
      !m && !re || zt === "ending" || Le(m ? {
        activeIndex: l,
        type: ae.current ? "keyboard" : "pointer"
      } : { activeIndex: l });
    }
  }), $t = o.useMemo(() => vn(ct.reference, { onKeyDown(l) {
    O && P.state.activeIndex == null && (l.key === "ArrowLeft" || l.key === "ArrowRight") && l.preventBaseUIHandler();
  } }, Tt.reference, fn.reference, At.reference), [
    ct.reference,
    Tt.reference,
    fn.reference,
    At.reference,
    O,
    P
  ]), Qt = o.useMemo(() => vn(Oo, ct.floating, Tt.floating, At.floating), [
    ct.floating,
    Tt.floating,
    At.floating
  ]), Xt = o.useMemo(() => {
    const l = ct.item;
    return l ? {
      ...l,
      onFocus: void 0
    } : bn;
  }, [ct.item]);
  ko(() => {
    P.update({
      inline: J,
      popupProps: Qt,
      inputProps: $t,
      triggerProps: Gt,
      itemProps: Xt,
      setOpen: ht,
      setInputValue: _e,
      setSelectedValue: wt,
      setIndices: Le,
      onItemHighlighted: Bt,
      handleSelection: fo,
      forceMount: Vt,
      requestSubmit: Ut
    });
  }), Me(() => {
    P.update({
      id: se,
      selectedValue: A,
      open: re,
      mounted: dn,
      transitionStatus: zt,
      items: n,
      inline: J,
      popupProps: Qt,
      inputProps: $t,
      triggerProps: Gt,
      openMethod: pn,
      itemProps: Xt,
      selectionMode: c,
      name: $e,
      form: H,
      disabled: Se,
      readOnly: F,
      required: I,
      grid: O,
      isGrouped: Xe,
      virtualized: _,
      onOpenChangeComplete: qt,
      openOnInputClick: L,
      itemToStringLabel: x,
      modal: Y,
      autoHighlight: Ie,
      isItemEqualToValue: B,
      submitOnItemClick: ee,
      hasInputValue: at,
      requestSubmit: Ut,
      inputOwnsFormValue: c === "none" && (J || !P.state.inputInsidePopup)
    });
  }, [
    P,
    se,
    A,
    re,
    dn,
    zt,
    n,
    Qt,
    $t,
    Xt,
    pn,
    Gt,
    c,
    $e,
    Se,
    F,
    I,
    me,
    O,
    Xe,
    _,
    qt,
    L,
    x,
    Y,
    B,
    ee,
    at,
    J,
    Ut,
    Ie,
    H
  ]);
  const ho = Vn(v, me.inputRef), bo = o.useMemo(() => ({
    query: Ce,
    hasItems: Qe,
    filteredItems: mt,
    flatFilteredItems: Fe
  }), [
    Ce,
    Qe,
    mt,
    Fe
  ]), vo = o.useMemo(() => Array.isArray(ut) ? "" : vt(ut, R), [ut, R]), xo = xe && Array.isArray(A) && A.length > 0, Yt = xe || c === "none" && ao ? void 0 : $e, Io = o.useMemo(() => !xe || !Array.isArray(A) || !$e ? null : A.map((l) => {
    const m = vt(l, R);
    return /* @__PURE__ */ p("input", {
      type: "hidden",
      form: H,
      name: $e,
      value: m,
      disabled: Se
    }, m);
  }), [
    xe,
    A,
    H,
    $e,
    R,
    Se
  ]), Co = /* @__PURE__ */ le(o.Fragment, { children: [
    e.children,
    /* @__PURE__ */ p("input", {
      ...me.getValidationProps(Se, {
        onFocus() {
          if (Ge) {
            gt?.focus();
            return;
          }
          (oe.current || gt)?.focus();
        },
        onChange(l) {
          if (l.nativeEvent.defaultPrevented || Se || F) return;
          const m = l.currentTarget.value, w = m.toLowerCase(), U = $(je, l.nativeEvent), ie = () => we.current.findIndex((Te) => vt(Te, R).toLowerCase() === w || fe(Te, x).toLowerCase() === w);
          function pe() {
            if (xe) return;
            if (c === "none") {
              _e(m, U);
              return;
            }
            let Te = ie();
            Te === -1 && (Te = we.current.findIndex((Mt, yo) => {
              const mn = ce.current[yo];
              return mn != null && mn.toLowerCase() === w;
            }));
            const Ue = Te === -1 ? void 0 : we.current[Te];
            Ue != null && wt?.(Ue, U);
          }
          Ae && (Vt(), n && ie() === -1 && P.set("forceMounted", !0)), queueMicrotask(pe);
        }
      }),
      id: se && Yt == null ? `${se}-hidden-input` : void 0,
      form: H,
      name: Yt,
      autoComplete: Ve,
      disabled: Se,
      required: I && !xo,
      readOnly: F,
      value: vo,
      ref: ho,
      style: Yt ? wn : Po,
      tabIndex: -1,
      "aria-hidden": !0,
      suppressHydrationWarning: !0
    }),
    Io
  ] });
  return /* @__PURE__ */ p(_n.Provider, {
    value: P,
    children: /* @__PURE__ */ p(Dn.Provider, {
      value: St,
      children: /* @__PURE__ */ p(Bn.Provider, {
        value: Qe,
        children: /* @__PURE__ */ p(Hn.Provider, {
          value: bo,
          children: /* @__PURE__ */ p(qn.Provider, {
            value: Ee,
            children: Co
          })
        })
      })
    })
  });
}
function zr(e) {
  const { openOnInputClick: t = !1, value: r, defaultValue: u, onValueChange: g, mode: C = "list", itemToStringValue: y, ...h } = e, b = C === "inline" || C === "both", i = C === "inline" || C === "none", c = r !== void 0, [q, z] = o.useState(u ?? ""), [H, G] = o.useState("");
  o.useEffect(() => {
    c && G("");
  }, [r, c]);
  let F;
  b && H !== "" ? F = H : c ? F = r ?? "" : F = q;
  const I = Un(), v = o.useMemo(() => h.filter !== void 0 ? h.filter : I.contains, [h.filter, I]), O = String(c ? r : q).trim(), n = o.useMemo(() => C !== "both" ? i ? null : v : v === null ? null : (L, W, D) => v(L, O, D), [
    v,
    C,
    O,
    i
  ]);
  function K(L, W) {
    G(""), c || z(L), g?.(L, W);
  }
  function j(L, W) {
    e.onItemHighlighted?.(L, W), W.reason !== "pointer" && (b ? L == null ? G("") : G(fe(L, y)) : G(""));
  }
  return /* @__PURE__ */ p(qr, {
    ...h,
    itemToStringLabel: y,
    openOnInputClick: t,
    selectionMode: "none",
    fillInputOnItemPress: !0,
    filter: n,
    autoComplete: C,
    inputValue: F,
    defaultInputValue: u,
    onInputValueChange: K,
    onItemHighlighted: j
  });
}
var Kn = {
  ...Ao,
  ...ar,
  popupSide: (e) => e ? { "data-popup-side": e } : null,
  listEmpty: (e) => e ? { "data-list-empty": "" } : null
}, Ft = 2, Gr = /* @__PURE__ */ o.forwardRef(function(t, r) {
  const { render: u, className: g, nativeButton: C = !0, disabled: y = !1, id: h, style: b, ...i } = t, { state: c, disabled: q, setTouched: z, setFocused: H, validationMode: G, validation: F } = rn(), { labelId: I } = On(), v = De(), { filteredItems: O } = rt(), n = s(v, a.selectionMode), K = s(v, a.disabled), j = s(v, a.readOnly), L = s(v, a.required), W = s(v, a.mounted), D = s(v, a.popupSide), k = s(v, a.positionerElement), M = s(v, a.listElement), x = s(v, a.popupId), R = s(v, a.triggerProps), B = s(v, a.triggerElement), _ = s(v, a.inputInsidePopup), J = s(v, a.id), X = s(v, a.labelId), Y = s(v, a.open), S = s(v, a.selectedValue), Pe = s(v, a.activeIndex), Ve = s(v, a.selectedIndex), Oe = s(v, a.hasSelectedValue), ee = _t(), He = zn(), N = Sn(), ne = q || K || y, te = O.length === 0, Be = W && k ? D : null;
  kn({ id: _ ? h : void 0 });
  const ke = _ ? h ?? J : h, et = Nn(I, X);
  let qe;
  Y && _ ? qe = x ?? Gn(J) : Y && (qe = M?.id);
  const tt = o.useRef("");
  function me(f) {
    tt.current = f.pointerType;
  }
  const Ke = ee.useState("domReferenceElement");
  o.useEffect(() => {
    _ && B && B !== Ke && ee.set("domReferenceElement", B);
  }, [
    B,
    Ke,
    ee,
    _
  ]);
  const { reference: se } = tr(ee, {
    enabled: !Y && !j && !K && n === "single",
    listRef: v.state.labelsRef,
    activeIndex: Pe,
    selectedIndex: Ve,
    onMatch(f) {
      const V = v.state.valuesRef.current[f];
      V !== void 0 && v.state.setSelectedValue(V, $("none"));
    }
  }), { reference: ge } = An(ee, {
    enabled: !j && !K,
    event: "mousedown"
  }), { buttonRef: he, getButtonProps: ye } = on({
    native: C,
    disabled: ne
  }), We = {
    ...c,
    open: Y,
    disabled: ne,
    popupSide: Be,
    listEmpty: te,
    placeholder: n === "none" ? !1 : !Oe
  };
  return ot("button", t, {
    ref: [
      r,
      he,
      ue((f) => {
        v.set("triggerElement", f);
      })
    ],
    state: We,
    props: [
      R,
      ge,
      se,
      {
        id: ke,
        tabIndex: _ ? 0 : -1,
        role: _ ? "combobox" : void 0,
        "aria-expanded": Y ? "true" : "false",
        "aria-haspopup": _ ? "dialog" : "listbox",
        "aria-controls": qe,
        "aria-required": _ && L || void 0,
        "aria-labelledby": et,
        onPointerDown: me,
        onPointerEnter: me,
        onFocus() {
          H(!0), !(ne || j) && N.start(0, v.state.forceMount);
        },
        onBlur(f) {
          if (!Je(k, f.relatedTarget) && (z(!0), H(!1), G === "onBlur")) {
            const V = n === "none" ? He : S;
            F.commit(V);
          }
        },
        onMouseDown(f) {
          if (ne || j || (_ || ee.set("domReferenceElement", f.currentTarget), v.state.forceMount(), tt.current !== "touch" && (v.state.inputRef.current?.focus(), _ || f.preventDefault()), Y)) return;
          const V = Fo(f.currentTarget);
          function ce(be) {
            if (!B) return;
            const oe = Lt(be), pt = v.state.positionerElement, d = v.state.listElement;
            if (Je(B, oe) || Je(pt, oe) || Je(d, oe) || oe === B) return;
            const T = mr(B), ae = be.clientX >= T.left - Ft && be.clientX <= T.right + Ft, de = be.clientY >= T.top - Ft && be.clientY <= T.bottom + Ft;
            ae && de || v.state.setOpen(!1, $("cancel-open", be));
          }
          _ && V.addEventListener("mouseup", ce, { once: !0 });
        },
        onKeyDown(f) {
          ne || j || (f.key === "ArrowDown" || f.key === "ArrowUp") && (It(f), v.state.setOpen(!0, $(Bo, f.nativeEvent)), v.state.inputRef.current?.focus());
        }
      },
      F ? F.getValidationProps(ne, i) : i,
      ye
    ],
    stateAttributesMapping: Kn
  });
}), yn = Gr, Ur = /* @__PURE__ */ o.createContext(void 0);
function jr() {
  return o.useContext(Ur);
}
var Wn = /* @__PURE__ */ o.createContext(void 0);
function sn(e) {
  const t = o.useContext(Wn);
  if (t === void 0 && !e) throw new Error(dt(21));
  return t;
}
var $n = /* @__PURE__ */ o.forwardRef(function(t, r) {
  const u = De(), { buttonRef: g, getButtonProps: C } = on({ native: !1 }), y = Vn(r, g);
  function h(b) {
    u.state.setOpen(!1, $(qo, b.nativeEvent, b.currentTarget));
  }
  return /* @__PURE__ */ p("span", {
    ref: y,
    ...C({ onClick: h }),
    "aria-label": "Dismiss",
    tabIndex: void 0,
    style: wn
  });
}), En = /* @__PURE__ */ o.forwardRef(function(t, r) {
  const { render: u, className: g, disabled: C = !1, id: y, style: h, ...b } = t, { state: i, disabled: c, setTouched: q, setFocused: z, validationMode: H, validation: G } = rn(), { labelId: F } = On(), I = jr(), O = !!sn(!0), n = De(), { filteredItems: K } = rt(), j = zn(), L = Fn(), W = s(n, a.required), D = s(n, a.disabled), k = s(n, a.readOnly), M = s(n, a.name), x = s(n, a.form), R = s(n, a.selectionMode), B = s(n, a.autoHighlight), _ = s(n, a.inputProps), J = s(n, a.triggerProps), X = s(n, a.open), Y = s(n, a.mounted), S = s(n, a.selectedValue), Pe = s(n, a.popupSide), Ve = s(n, a.positionerElement), Oe = s(n, a.id), ee = s(n, a.inline), He = s(n, a.modal), N = !!B, ne = Y && Ve ? Pe : null, te = c || D || C, Be = K.length === 0, ke = O || ee, et = !ke || He, qe = Tn(y ?? (ke ? void 0 : Oe)), tt = Nn(F, void 0), me = O ? or : i, [Ke, se] = o.useState(null), ge = o.useRef(!1), he = o.useRef(null), ye = o.useRef(!1), We = R === "none" && !O, f = ue((d) => {
    const T = O || n.state.inline;
    T && !n.state.hasInputValue && n.state.setInputValue("", $(je)), n.update({
      inputElement: d,
      inputInsidePopup: T,
      inputOwnsFormValue: We
    });
  }), V = O || !G ? b : G.getValidationProps(te, b), ce = {
    ...me,
    open: X,
    disabled: te,
    readOnly: k,
    popupSide: ne,
    listEmpty: Be
  };
  function be(d) {
    if (!I) return;
    let T;
    const { highlightedChipIndex: ae } = I, de = I.chipsRef.current.length, ze = L === "rtl", Ne = ze ? "ArrowRight" : "ArrowLeft", Z = ze ? "ArrowLeft" : "ArrowRight";
    if (ae !== void 0) {
      if (d.key === Ne)
        d.preventDefault(), ae > 0 ? T = ae - 1 : T = void 0;
      else if (d.key === Z)
        d.preventDefault(), ae < de - 1 ? T = ae + 1 : T = void 0;
      else if (d.key === "Backspace" || d.key === "Delete") {
        d.preventDefault();
        const Q = ae >= S.length - 1 ? S.length - 2 : ae;
        T = Q >= 0 ? Q : void 0, n.state.setIndices({
          activeIndex: null,
          selectedIndex: null,
          type: "keyboard"
        });
      }
      return T;
    }
    return d.key === Ne && (d.currentTarget.selectionStart ?? 0) === 0 && S.length > 0 ? (d.preventDefault(), T = de > 0 ? de - 1 : void 0) : d.key === "Backspace" && d.currentTarget.value === "" && S.length > 0 && (n.state.setIndices({
      activeIndex: null,
      selectedIndex: null,
      type: "keyboard"
    }), d.preventDefault()), T;
  }
  const oe = ot("input", t, {
    state: ce,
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
        value: t.value ?? Ke ?? j,
        "aria-readonly": k || void 0,
        "aria-required": W || void 0,
        "aria-labelledby": tt,
        disabled: te,
        readOnly: k,
        required: R === "none" ? W : void 0,
        form: x,
        ...We && M && { name: M },
        id: qe,
        onFocus() {
          if (z(!0), !ee || !ye.current) return;
          ye.current = !1;
          const d = he.current;
          d == null || !Object.hasOwn(n.state.valuesRef.current, d) || n.state.setIndices({ activeIndex: d });
        },
        onBlur() {
          q(!0), z(!1);
          const d = n.state.activeIndex;
          if (ee && d !== null && B !== "always" && (he.current = d, ye.current = !0, n.state.setIndices({ activeIndex: null })), H === "onBlur") {
            const T = R === "none" ? j : S;
            G.commit(T);
          }
        },
        onCompositionStart(d) {
          _o || (ge.current = !0, se(d.currentTarget.value));
        },
        onCompositionEnd(d) {
          ge.current = !1;
          const T = d.currentTarget.value;
          se(null), n.state.setInputValue(T, $(kt, d.nativeEvent));
        },
        onChange(d) {
          const T = d.nativeEvent.inputType, ae = !T || T === "insertReplacementText", de = ge.current || !ae;
          if (ge.current) {
            const ve = d.currentTarget.value;
            se(ve), ve === "" && !n.state.openOnInputClick && !n.state.inputInsidePopup && n.state.setOpen(!1, $(Ze, d.nativeEvent));
            const we = ve.trim(), st = N && we !== "";
            !k && !te && we && de && (n.state.setOpen(!0, $(kt, d.nativeEvent)), N || n.state.setIndices({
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
          const ze = $(kt, d.nativeEvent);
          if (n.state.setInputValue(d.currentTarget.value, ze), ze.isCanceled) return;
          const Ne = d.currentTarget.value === "", Z = $(Ze, d.nativeEvent);
          Ne && !n.state.inputInsidePopup && (R === "single" && n.state.setSelectedValue(null, Z), n.state.openOnInputClick || n.state.setOpen(!1, Z));
          const Q = d.currentTarget.value.trim();
          !k && !te && Q && de && (n.state.setOpen(!0, $(kt, d.nativeEvent)), N || n.state.setIndices({
            activeIndex: null,
            selectedIndex: null,
            type: n.state.keyboardActiveRef.current ? "keyboard" : "pointer"
          })), X && n.state.activeIndex !== null && !N && n.state.setIndices({
            activeIndex: null,
            selectedIndex: null,
            type: n.state.keyboardActiveRef.current ? "keyboard" : "pointer"
          });
        },
        onKeyDown(d) {
          if (te || k || d.ctrlKey || d.shiftKey || d.altKey || d.metaKey) return;
          n.state.keyboardActiveRef.current = !0;
          const T = d.currentTarget, ae = T.scrollWidth - T.clientWidth, de = L === "rtl";
          if (d.key === "Home") {
            It(d);
            const Z = In && de ? T.value.length : 0;
            T.setSelectionRange(Z, Z), T.scrollLeft = 0;
            return;
          }
          if (d.key === "End") {
            It(d);
            const Z = In && de ? 0 : T.value.length;
            T.setSelectionRange(Z, Z), T.scrollLeft = de ? -ae : ae;
            return;
          }
          if (!Y && d.key === "Escape") {
            const Z = R === "multiple" && Array.isArray(S) ? S.length === 0 : S === null, Q = $(Uo, d.nativeEvent), ve = R === "multiple" ? [] : null;
            n.state.setInputValue("", Q), n.state.setSelectedValue(ve, Q), !Z && !n.state.inline && !Q.isPropagationAllowed && d.stopPropagation();
            return;
          }
          if (I && d.key === "Backspace" && T.value === "" && I.highlightedChipIndex === void 0 && Array.isArray(S) && S.length > 0) {
            const Z = I.chipsRef.current.length, Q = Z > 0 ? Z - 1 : S.length - 1, ve = S.filter((we, st) => st !== Q);
            n.state.setIndices({
              activeIndex: null,
              selectedIndex: null,
              type: n.state.keyboardActiveRef.current ? "keyboard" : "pointer"
            }), n.state.setSelectedValue(ve, $(je, d.nativeEvent));
            return;
          }
          const ze = I?.highlightedChipIndex !== void 0, Ne = be(d);
          if (I?.setHighlightedChipIndex(Ne), Ne !== void 0 ? I?.chipsRef.current[Ne]?.focus() : ze && n.state.inputRef.current?.focus(), d.which !== 229 && d.key === "Enter" && X) {
            const Z = n.state.activeIndex, Q = d.nativeEvent;
            if (Z === null) {
              if (ee) return;
              n.state.setOpen(!1, $(je, Q));
              return;
            }
            It(d);
            const ve = n.state.listRef.current[Z];
            ve && (n.state.selectionEventRef.current = Q, ve.click(), n.state.selectionEventRef.current = null);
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
    stateAttributesMapping: Kn
  }), pt = O ? /* @__PURE__ */ p(ir.Provider, {
    value: nr,
    children: oe
  }) : oe;
  return /* @__PURE__ */ le(o.Fragment, { children: [X && et && /* @__PURE__ */ p($n, { ref: n.state.startDismissRef }), pt] });
}), Qn = /* @__PURE__ */ o.createContext(null);
function Kr() {
  return o.useContext(Qn);
}
function Wr(e) {
  const { children: t, items: r } = e, u = o.useMemo(() => ({ items: r }), [r]);
  return /* @__PURE__ */ p(Qn.Provider, {
    value: u,
    children: t
  });
}
function tn(e) {
  const { children: t } = e, { filteredItems: r } = rt(), u = Kr(), g = u ? u.items : r;
  return g ? /* @__PURE__ */ p(o.Fragment, { children: g.map(t) }) : null;
}
var $r = /* @__PURE__ */ o.forwardRef(function(t, r) {
  var u;
  const { render: g, className: C, style: y, children: h, ...b } = t, i = De(), c = _t(), q = !!sn(!0), { filteredItems: z, hasItems: H } = rt(), G = s(i, a.selectionMode), F = s(i, a.grid), I = s(i, a.popupProps), v = s(i, a.virtualized), O = s(i, a.forceMounted), n = G === "multiple", K = z.length === 0, j = ue((R) => {
    i.set("positionerElement", R);
  }), L = ue((R) => {
    i.set("listElement", R);
  }), W = o.useMemo(() => typeof h == "function" ? u || (u = /* @__PURE__ */ p(tn, { children: h })) : h, [h]), D = { empty: K }, k = c.useState("floatingId"), M = ot("div", t, {
    state: D,
    ref: [
      r,
      L,
      q ? null : j
    ],
    props: [
      I,
      {
        children: W,
        tabIndex: -1,
        id: k,
        role: F ? "grid" : "listbox",
        "aria-multiselectable": n ? "true" : void 0,
        onKeyDown(R) {
          if (!(i.state.disabled || i.state.readOnly) && R.key === "Enter") {
            const B = i.state.activeIndex;
            if (B == null) return;
            It(R);
            const _ = R.nativeEvent, J = i.state.listRef.current[B];
            J && (i.state.selectionEventRef.current = _, J.click(), i.state.selectionEventRef.current = null);
          }
        },
        onKeyDownCapture() {
          i.state.keyboardActiveRef.current = !0;
        },
        onPointerMoveCapture() {
          i.state.keyboardActiveRef.current = !1;
        }
      },
      b
    ]
  });
  if (v) return M;
  const x = H && !O ? void 0 : i.state.labelsRef;
  return /* @__PURE__ */ p(vr, {
    elementsRef: i.state.listRef,
    labelsRef: x,
    children: M
  });
}), Qr = "⁠";
function Xr(e) {
  const t = e.ownerDocument.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  let r = null;
  for (; t.nextNode(); ) {
    const u = t.currentNode;
    u.nodeValue !== "" && (r = u);
  }
  return r;
}
function Yr() {
  const e = Sn(), t = o.useRef(null);
  return o.useEffect(() => {
    if (Lo) return;
    const r = t.current;
    if (r == null) return;
    const u = Xr(r);
    if (u == null) return;
    const g = u.nodeValue ?? "", C = `${g}${Qr}`;
    return u.nodeValue = C, e.start(200, () => {
      u.nodeValue === C && (u.nodeValue = g);
    }), () => {
      e.clear(), u.nodeValue === C && (u.nodeValue = g);
    };
  }, [t, e]), t;
}
var Xn = /* @__PURE__ */ o.createContext(void 0);
function Zr() {
  const e = o.useContext(Xn);
  if (e === void 0) throw new Error(dt(20));
  return e;
}
var Jr = /* @__PURE__ */ o.forwardRef(function(t, r) {
  const { keepMounted: u = !1, ...g } = t, C = De(), y = s(C, a.mounted), h = s(C, a.forceMounted);
  return y || u || h ? /* @__PURE__ */ p(Xn.Provider, {
    value: u,
    children: /* @__PURE__ */ p(To, {
      ref: r,
      ...g
    })
  }) : null;
}), ei = /* @__PURE__ */ o.forwardRef(function(t, r) {
  const { render: u, className: g, anchor: C, positionMethod: y = "absolute", side: h = "bottom", align: b = "center", sideOffset: i = 0, alignOffset: c = 0, collisionBoundary: q = "clipping-ancestors", collisionPadding: z = 5, arrowPadding: H = 5, sticky: G = !1, disableAnchorTracking: F = !1, collisionAvoidance: I = Vo, style: v, ...O } = t, n = De(), { filteredItems: K } = rt(), j = _t(), L = Zr(), W = s(n, a.modal), D = s(n, a.open), k = s(n, a.mounted), M = s(n, a.openMethod), x = s(n, a.positionerElement), R = s(n, a.triggerElement), B = s(n, a.inputElement), _ = s(n, a.inputGroupElement), J = s(n, a.inputInsidePopup), X = s(n, a.transitionStatus), Y = K.length === 0, S = Zo({
    anchor: C ?? (J ? R : _ ?? B),
    floatingRootContext: j,
    positionMethod: y,
    mounted: k,
    side: h,
    sideOffset: i,
    align: b,
    alignOffset: c,
    arrowPadding: H,
    collisionBoundary: q,
    collisionPadding: z,
    sticky: G,
    disableAnchorTracking: F,
    keepMounted: L,
    collisionAvoidance: I,
    lazyFlip: !0
  });
  xr(D && W, M === "touch", x, R);
  const Pe = {
    open: D,
    side: S.side,
    align: S.align,
    anchorHidden: S.anchorHidden,
    empty: Y
  };
  Me(() => {
    n.set("popupSide", S.side);
  }, [n, S.side]);
  const Ve = ue((ee) => {
    n.set("positionerElement", ee);
  }), Oe = Jo(t, Pe, {
    styles: S.positionerStyles,
    transitionStatus: X,
    props: O,
    refs: [r, Ve],
    hidden: !k,
    inert: !D
  });
  return /* @__PURE__ */ le(Wn.Provider, {
    value: S,
    children: [k && W && /* @__PURE__ */ p(jo, {
      inert: gr(!D),
      cutout: _ ?? B ?? R
    }), Oe]
  });
}), ti = {
  ...Mo,
  ...Qo
}, ni = /* @__PURE__ */ o.forwardRef(function(t, r) {
  const { render: u, className: g, style: C, initialFocus: y, finalFocus: h, ...b } = t, i = De(), c = sn(), q = _t(), { filteredItems: z } = rt(), H = s(i, a.mounted), G = s(i, a.open), F = s(i, a.openMethod), I = s(i, a.transitionStatus), v = s(i, a.inputInsidePopup), O = s(i, a.inputElement), n = s(i, a.modal), K = s(i, a.id), j = z.length === 0, L = b.id ?? (v ? Gn(K) : void 0);
  Me(() => (i.set("popupId", i.state.popupRef.current?.id || L), () => {
    i.set("popupId", void 0);
  }), [i, L]), Mn({
    open: G,
    ref: i.state.popupRef,
    onComplete() {
      G && i.state.onOpenChangeComplete(!0);
    }
  });
  const W = ot("div", t, {
    state: {
      open: G,
      side: c.side,
      align: c.align,
      anchorHidden: c.anchorHidden,
      transitionStatus: I,
      empty: j
    },
    ref: [r, i.state.popupRef],
    props: [
      {
        id: L,
        role: v ? "dialog" : "presentation",
        tabIndex: -1,
        onFocus(x) {
          const R = Lt(x.nativeEvent);
          F !== "touch" && (Je(i.state.listElement, R) || R === x.currentTarget) && i.state.inputRef.current?.focus();
        }
      },
      Yo(I),
      b
    ],
    stateAttributesMapping: ti
  }), D = y === void 0 ? v ? (x) => x === "touch" ? i.state.popupRef.current : O : !1 : y;
  let k;
  h != null ? k = h : k = v ? void 0 : !1;
  const M = !v || n;
  return /* @__PURE__ */ p(Ko, {
    context: q,
    disabled: !H,
    modal: M,
    openInteractionType: F,
    initialFocus: D,
    returnFocus: k,
    getInsideElements: () => [i.state.startDismissRef.current, i.state.endDismissRef.current],
    children: /* @__PURE__ */ le(o.Fragment, { children: [W, M && /* @__PURE__ */ p($n, { ref: i.state.endDismissRef })] })
  });
}), Yn = /* @__PURE__ */ o.createContext(void 0);
function oi() {
  const e = o.useContext(Yn);
  if (e === void 0) throw new Error(dt(18));
  return e;
}
var ri = /* @__PURE__ */ o.forwardRef(function(t, r) {
  const { render: u, className: g, style: C, items: y, ...h } = t, [b, i] = o.useState(), c = o.useMemo(() => ({
    labelId: b,
    setLabelId: i,
    items: y
  }), [
    b,
    i,
    y
  ]), q = ot("div", t, {
    ref: r,
    props: [{
      role: "group",
      "aria-labelledby": b
    }, h]
  }), z = /* @__PURE__ */ p(Yn.Provider, {
    value: c,
    children: q
  });
  return y ? /* @__PURE__ */ p(Wr, {
    items: y,
    children: z
  }) : z;
}), ii = /* @__PURE__ */ o.forwardRef(function(t, r) {
  const { render: u, className: g, style: C, id: y, ...h } = t, { setLabelId: b } = oi(), i = Tn(y);
  return Me(() => (b(i), () => {
    b(void 0);
  }), [i, b]), ot("div", t, {
    ref: r,
    props: [{ id: i }, h]
  });
}), si = /* @__PURE__ */ o.createContext(void 0), ai = /* @__PURE__ */ o.createContext(!1);
function li() {
  return o.useContext(ai);
}
function Zn(e) {
  const { componentProps: t, forwardedRef: r, virtualized: u, indexFromFilter: g } = e, { render: C, className: y, style: h, value: b = null, index: i, disabled: c = !1, nativeButton: q = !1, ...z } = t, H = o.useRef(!1), G = o.useRef(null), F = hr({
    index: i,
    textRef: G,
    indexGuessBehavior: br.GuessFromOrder
  }), I = De(), v = li(), O = _r(), n = s(I, a.open), K = s(I, a.selectionMode), j = s(I, a.readOnly), L = s(I, a.isItemEqualToValue), W = K !== "none", D = i ?? (u ? g ?? -1 : F.index), k = F.index !== -1, M = s(I, a.id), x = s(I, a.isActive, D), R = s(I, a.isSelected, b), B = s(I, a.itemProps), _ = o.useRef(null), J = M != null && k ? `${M}-${D}` : void 0, X = R && W;
  Me(() => {
    if (!(k && (u || i != null))) return;
    const N = I.state.listRef.current;
    return N[D] = _.current, () => {
      delete N[D];
    };
  }, [
    k,
    u,
    D,
    i,
    I
  ]), Me(() => {
    if (!k || O) return;
    const N = I.state.valuesRef.current;
    return N[D] = b, K !== "none" && I.state.allValuesRef.current.push(b), () => {
      delete N[D];
    };
  }, [
    k,
    O,
    D,
    b,
    I,
    K
  ]), Me(() => {
    if (!n) {
      H.current = !1;
      return;
    }
    if (!k || O) return;
    const N = I.state.selectedValue;
    Ct(b, Array.isArray(N) ? N[N.length - 1] : N, L) && I.set("selectedIndex", D);
  }, [
    k,
    O,
    n,
    I,
    D,
    b,
    L
  ]);
  const { getButtonProps: Y, buttonRef: S } = on({
    disabled: c,
    focusableWhenDisabled: !0,
    native: q,
    composite: !0
  }), Pe = {
    disabled: c,
    selected: X,
    highlighted: x
  };
  function Ve(N) {
    function ne() {
      I.state.handleSelection(N, b);
    }
    I.state.submitOnItemClick ? (Fr.flushSync(ne), I.state.requestSubmit()) : ne();
  }
  const Oe = {
    id: J,
    role: v ? "gridcell" : "option",
    "aria-selected": W ? X : void 0,
    tabIndex: void 0,
    onPointerDownCapture(N) {
      H.current = !0, N.preventDefault();
    },
    onMouseDown(N) {
      N.preventDefault();
    },
    onClick(N) {
      c || j || Ve(N.nativeEvent);
    },
    onMouseUp(N) {
      const ne = H.current;
      H.current = !1, !(c || j || N.button !== 0 || ne || !x) && Ve(N.nativeEvent);
    }
  }, ee = ot("div", t, {
    ref: [
      S,
      r,
      F.ref,
      _
    ],
    state: Pe,
    props: [
      B,
      Oe,
      z,
      Y
    ]
  }), He = o.useMemo(() => ({
    selected: X,
    textRef: G
  }), [X, G]);
  return /* @__PURE__ */ p(si.Provider, {
    value: He,
    children: ee
  });
}
function ui(e) {
  const { componentProps: t, forwardedRef: r } = e, u = s(De(), a.isItemEqualToValue), { flatFilteredItems: g } = rt();
  return /* @__PURE__ */ p(Zn, {
    componentProps: t,
    forwardedRef: r,
    virtualized: !0,
    indexFromFilter: Jt(g, t.value ?? null, u)
  });
}
var ci = /* @__PURE__ */ o.memo(/* @__PURE__ */ o.forwardRef(function(t, r) {
  const u = s(De(), a.virtualized);
  return u && t.index == null ? /* @__PURE__ */ p(ui, {
    componentProps: t,
    forwardedRef: r
  }) : /* @__PURE__ */ p(Zn, {
    componentProps: t,
    forwardedRef: r,
    virtualized: u,
    indexFromFilter: void 0
  });
})), di = ci, pi = /* @__PURE__ */ o.forwardRef(function(t, r) {
  const { render: u, className: g, style: C, children: y, ...h } = t, { filteredItems: b } = rt(), i = De(), c = Yr(), q = b.length === 0 ? y : null;
  return ot("div", t, {
    ref: [
      r,
      i.state.emptyRef,
      c
    ],
    props: [{
      children: q,
      role: "status",
      "aria-live": "polite",
      "aria-atomic": !0
    }, h]
  });
});
function fi({ item: e, size: t, disabled: r, customRender: u, onRemove: g }) {
  return u ? /* @__PURE__ */ p(Ln, { children: u(e, g) }) : /* @__PURE__ */ p(kr, {
    size: mi[t],
    avatar: e.avatar,
    icon: e.icon,
    removable: !r,
    onRemove: g,
    children: e.label
  });
}
var Rn = {
  sm: "h-8 px-2.5 text-sm",
  md: "h-10 px-3.5 text-base md:text-sm",
  lg: "h-11 px-4 text-base"
}, mi = {
  sm: "sm",
  md: "sm",
  lg: "md"
};
function nn({ placeholder: e = "Search...", items: t = [], groups: r, value: u, defaultValue: g, onValueChange: C, onSelect: y, disabled: h = !1, destructive: b = !1, startIcon: i, endIcon: c, showArrow: q = !0, showCheck: z = !0, filterFn: H, mode: G = "list", autoHighlight: F = !1, open: I, defaultOpen: v, onOpenChange: O, className: n, inputClassName: K, popupClassName: j, emptyText: L = "No results found", name: W, required: D, size: k = "md", multiple: M = !1, selectedItems: x = [], onSelectedItemsChange: R, renderSelectedItem: B, allowCreate: _ = !1, createItem: J, maxItems: X, preventDuplicates: Y = !0, backspaceRemovesLast: S = !0, "aria-label": Pe, "aria-labelledby": Ve, "aria-describedby": Oe, "aria-invalid": ee, "aria-required": He }) {
  const [N, ne] = o.useState(g ?? ""), te = u !== void 0 ? u : N, Be = !!i, ke = !!c || q, et = M && x.length > 0, qe = {
    "aria-label": Pe,
    "aria-labelledby": Ve,
    "aria-describedby": Oe,
    "aria-invalid": ee,
    "aria-required": He
  }, tt = o.useMemo(() => {
    if (H)
      return { filter: (f, V) => H(f, V) };
  }, [H]), me = o.useCallback((f, V) => {
    if (M && V?.reason === "item-press") {
      ne(""), C?.("");
      return;
    }
    ne(f), C?.(f);
  }, [M, C]), Ke = o.useCallback((f) => {
    if (M) {
      if (X !== void 0 && x.length >= X) return;
      const V = x.some((ce) => ce.id === f.id);
      if (Y && V) return;
      V || R?.([...x, f]);
    }
    y?.(f);
  }, [
    M,
    X,
    x,
    Y,
    R,
    y
  ]), se = o.useCallback((f) => {
    R?.(x.filter((V) => V.id !== f.id));
  }, [x, R]), ge = o.useCallback((f) => {
    if (!M || !_ || !f.trim() || X !== void 0 && x.length >= X) return;
    const V = f.trim();
    if (Y && x.some((be) => be.label.toLowerCase() === V.toLowerCase()))
      return;
    const ce = J ? J(V) : {
      id: V.toLowerCase().replace(/\s+/g, "-"),
      label: V
    };
    R?.([...x, ce]), C?.("");
  }, [
    M,
    _,
    X,
    Y,
    x,
    J,
    R,
    C
  ]), he = o.useCallback((f) => {
    if (f.key === "Enter" && _ && te?.trim() && (t.some((V) => V.label.toLowerCase().includes(te.toLowerCase())) || r?.some((V) => V.items.some((ce) => ce.label.toLowerCase().includes(te.toLowerCase()))) || (f.preventDefault(), ge(te))), f.key === "Backspace" && M && S && !te && x.length > 0) {
      const V = x[x.length - 1];
      V && se(V);
    }
  }, [
    _,
    te,
    t,
    r,
    ge,
    M,
    S,
    x,
    se
  ]), ye = o.useMemo(() => r ? r.map((f) => ({ items: f.items })) : t, [r, t]), We = o.useCallback((f) => f?.label ?? "", []);
  return /* @__PURE__ */ le(zr, {
    items: ye,
    value: te,
    onValueChange: me,
    mode: G,
    autoHighlight: F,
    highlightItemOnHover: !0,
    open: I,
    defaultOpen: v,
    onOpenChange: O,
    disabled: h,
    name: W,
    itemToStringValue: We,
    ...tt,
    children: [/* @__PURE__ */ p("div", {
      "data-slot": "autocomplete",
      className: nt("relative w-full", M && "rounded-xl border border-input bg-transparent shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50", M && b && "border-destructive ring-[3px] ring-destructive/20 focus-within:border-destructive focus-within:ring-destructive/20", M && h && "opacity-50 cursor-not-allowed", n),
      children: M ? /* @__PURE__ */ le("div", {
        className: "flex flex-col w-full",
        children: [/* @__PURE__ */ le("div", {
          className: "relative flex items-center w-full",
          children: [
            Be && /* @__PURE__ */ p("span", {
              className: "absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none [&>svg]:size-5",
              children: i
            }),
            /* @__PURE__ */ p(En, {
              placeholder: et ? "" : e,
              required: D,
              onKeyDown: he,
              ...qe,
              className: nt("flex-1 bg-transparent py-1 outline-none", "placeholder:text-muted-foreground", "disabled:pointer-events-none disabled:cursor-not-allowed", Be && "ps-10", ke && "pe-10", Rn[k], "border-none shadow-none focus:ring-0", K)
            }),
            ke && /* @__PURE__ */ le("span", {
              className: "absolute end-3 top-1/2 -translate-y-1/2 flex items-center gap-1",
              children: [c && /* @__PURE__ */ p("span", {
                className: "text-muted-foreground pointer-events-none [&>svg]:size-5",
                children: c
              }), q && /* @__PURE__ */ p(yn, {
                "aria-label": "Toggle suggestions",
                className: nt("text-muted-foreground", "hover:text-foreground transition-colors", "disabled:opacity-50 disabled:cursor-not-allowed"),
                children: /* @__PURE__ */ p(gn, { className: "size-4 transition-transform duration-200 motion-reduce:transition-none [[data-popup-open]>&]:rotate-180" })
              })]
            })
          ]
        }), et && /* @__PURE__ */ p("div", {
          className: "flex flex-wrap gap-1.5 px-3 pb-2.5",
          children: x.map((f) => /* @__PURE__ */ p(fi, {
            item: f,
            size: k,
            disabled: h,
            customRender: B,
            onRemove: () => se(f)
          }, f.id))
        })]
      }) : /* @__PURE__ */ le(Ln, { children: [
        Be && /* @__PURE__ */ p("span", {
          className: "absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none [&>svg]:size-5",
          children: i
        }),
        /* @__PURE__ */ p(En, {
          placeholder: e,
          required: D,
          ...qe,
          className: nt("w-full rounded-xl border bg-transparent py-1 shadow-xs transition-[color,box-shadow] outline-none", "border-input focus:border-ring focus:ring-[3px] focus:ring-ring/50", "placeholder:text-muted-foreground", "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50", b && "border-destructive ring-[3px] ring-destructive/20 focus:border-destructive focus:ring-destructive/20", Be && "ps-10", ke && "pe-10", Rn[k], K)
        }),
        ke && /* @__PURE__ */ le("span", {
          className: "absolute end-3 top-1/2 -translate-y-1/2 flex items-center gap-1",
          children: [c && /* @__PURE__ */ p("span", {
            className: "text-muted-foreground pointer-events-none [&>svg]:size-5",
            children: c
          }), q && /* @__PURE__ */ p(yn, {
            "aria-label": "Toggle suggestions",
            className: nt("text-muted-foreground", "hover:text-foreground transition-colors", "disabled:opacity-50 disabled:cursor-not-allowed"),
            children: /* @__PURE__ */ p(gn, { className: "size-4 transition-transform duration-200 motion-reduce:transition-none [[data-popup-open]>&]:rotate-180" })
          })]
        })
      ] })
    }), /* @__PURE__ */ p(Jr, { children: /* @__PURE__ */ p(ei, {
      sideOffset: 4,
      className: "z-50",
      children: /* @__PURE__ */ p(ni, {
        "data-slot": "autocomplete-popup",
        className: nt("w-[var(--anchor-width)] max-h-[300px] overflow-hidden rounded-xl border border-input bg-popover p-1 text-popover-foreground shadow-md", "origin-[var(--transform-origin)]", "transition-[transform,opacity] duration-150 motion-reduce:transition-none", "data-[ending-style]:scale-95 data-[ending-style]:opacity-0", "data-[starting-style]:scale-95 data-[starting-style]:opacity-0", j),
        children: /* @__PURE__ */ le($r, {
          className: "max-h-[292px] overflow-y-auto",
          children: [r ? r.map((f) => /* @__PURE__ */ le(ri, {
            items: f.items,
            children: [/* @__PURE__ */ p(ii, {
              className: "px-2 py-1.5 text-xs font-semibold text-muted-foreground",
              children: f.label
            }), /* @__PURE__ */ p(tn, { children: (V) => /* @__PURE__ */ p(Pn, {
              item: V,
              showCheck: z,
              onSelect: Ke,
              isSelected: M && x.some((ce) => ce.id === V.id)
            }, V.id) })]
          }, f.label)) : /* @__PURE__ */ p(tn, { children: (f) => /* @__PURE__ */ p(Pn, {
            item: f,
            showCheck: z,
            onSelect: Ke,
            isSelected: M && x.some((V) => V.id === f.id)
          }, f.id) }), /* @__PURE__ */ p(pi, {
            className: "px-2 py-6 text-center text-sm text-muted-foreground animate-in fade-in-0 duration-200 motion-reduce:animate-none",
            children: L
          })]
        })
      })
    }) })]
  });
}
function Pn({ item: e, showCheck: t, onSelect: r, isSelected: u }) {
  return /* @__PURE__ */ le(di, {
    "data-slot": "autocomplete-item",
    value: e,
    disabled: e.disabled,
    onClick: () => r?.(e),
    className: nt("group relative flex items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none cursor-default select-none transition-colors duration-100 motion-reduce:transition-none", "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground", "data-[disabled]:opacity-50 data-[disabled]:pointer-events-none", t && "ps-8", u && "bg-accent text-accent-foreground transition-colors duration-150 motion-reduce:transition-none"),
    children: [t && /* @__PURE__ */ p("span", {
      className: "absolute start-2 flex size-4 items-center justify-center",
      children: /* @__PURE__ */ p(Eo, { className: nt("size-4 transition-opacity duration-150 motion-reduce:transition-none", u ? "opacity-100" : "opacity-0 group-data-[highlighted]:opacity-100") })
    }), /* @__PURE__ */ p("span", {
      className: "truncate",
      children: e.label
    })]
  });
}
nn.displayName = "AutocompleteControl";
function Jn(e) {
  const [t, r] = Cr(e);
  if (!yr(t)) return /* @__PURE__ */ p(nn, {
    ...r,
    required: t.required
  });
  const { label: u, error: g, description: C, tooltip: y, labelIcon: h, topRight: b, bottomRight: i, fieldClassName: c } = t, q = r;
  return /* @__PURE__ */ le(Mr, {
    state: g ? "destructive" : void 0,
    className: c,
    children: [
      (u || b) && /* @__PURE__ */ le(Rr, { children: [u && /* @__PURE__ */ le(Tr, {
        required: t.required,
        labelIcon: h,
        children: [u, y && /* @__PURE__ */ p(Ir, { content: y })]
      }), b && /* @__PURE__ */ p(Vr, { children: b })] }),
      /* @__PURE__ */ p(Pr, { children: (z) => /* @__PURE__ */ p(nn, {
        ...q,
        "aria-describedby": z["aria-describedby"],
        "aria-invalid": z["aria-invalid"],
        "aria-required": z["aria-required"],
        "aria-label": typeof u == "string" ? u : void 0,
        required: t.required,
        destructive: !!g || q.destructive
      }) }),
      (g || C || i) && /* @__PURE__ */ le(wr, { children: [
        g && /* @__PURE__ */ p(Sr, { children: g }),
        !g && C && /* @__PURE__ */ p(Er, { children: C }),
        i && /* @__PURE__ */ p(Ar, {
          className: "ms-auto",
          children: i
        })
      ] })
    ]
  });
}
Jn.displayName = "Autocomplete";
function gi(e) {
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
function hi(e) {
  const { _hostElement: t, ...r } = e, u = en.useMemo(() => t ? gi(t) : {}, [t]);
  return en.createElement(Jn, {
    ...r,
    ...u
  });
}
var xt = {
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
}, eo = class extends HTMLElement {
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
    this.appendChild(t), this._root = Nr(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(xt).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = xt[e] || "string";
    this._props[e] = Ro(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = xt[e] || "string";
    return xn(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [r, u] of Object.entries(xt)) if (r in this._props) e[r] = this._props[r];
    else {
      const g = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = xn(this.getAttribute(g), u);
    }
    const t = en.createElement(hi, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(xt)) Object.defineProperty(eo.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-autocomplete") && customElements.define("hf-autocomplete", eo);
export {
  eo as AutocompleteWC,
  eo as default
};

//# sourceMappingURL=hf-autocomplete.js.map