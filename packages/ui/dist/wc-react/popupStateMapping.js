import { Et as Ct, Tt as Ot } from "./vendor/recharts.js";
import { a as H, c as It, d as J, f as Z, g as Ve, m as Pt, p as pe, t as Ke } from "./floating-ui.utils.dom.js";
import { n as y, t as R } from "./useIsoLayoutEffect.js";
import { a as xt, c as Nt, d as We, i as re, o as wt, t as Mt } from "./useRenderElement.js";
import { t as _t } from "./visuallyHidden.js";
import { t as Y } from "./owner.js";
import { t as b } from "./addEventListener.js";
import { n as Ae, t as De } from "./useTimeout.js";
import { A as Ft, F as kt, O as At, a as Dt } from "./composite.js";
import { n as Ge } from "./engine.js";
import { a as Ht } from "./constants.js";
import { n as G, r as ge, t as Bt } from "./shadowDom.js";
import { i as Lt, n as he } from "./element.js";
import { T as Ut, s as Vt, t as Q, v as Kt, w as Wt, y as Gt } from "./createBaseUIEventDetails.js";
import { n as Re } from "./useBaseUiId.js";
import { a as jt, r as He, t as Yt } from "./useOpenChangeComplete.js";
import * as d from "react";
import { jsx as j, jsxs as Be } from "react/jsx-runtime";
import * as Ce from "react-dom";
function Xt(e) {
  const t = d.useRef(!0);
  t.current && (t.current = !1, e());
}
var W = (e, t, n, r, s, o, ...p) => {
  if (p.length > 0) throw new Error(Nt(1));
  let c;
  if (e && t && n && r && s && o) c = (a, u, i, g) => o(e(a, u, i, g), t(a, u, i, g), n(a, u, i, g), r(a, u, i, g), s(a, u, i, g), u, i, g);
  else if (e && t && n && r && s) c = (a, u, i, g) => s(e(a, u, i, g), t(a, u, i, g), n(a, u, i, g), r(a, u, i, g), u, i, g);
  else if (e && t && n && r) c = (a, u, i, g) => r(e(a, u, i, g), t(a, u, i, g), n(a, u, i, g), u, i, g);
  else if (e && t && n) c = (a, u, i, g) => n(e(a, u, i, g), t(a, u, i, g), u, i, g);
  else if (e && t) c = (a, u, i, g) => t(e(a, u, i, g), u, i, g);
  else if (e) c = e;
  else throw new Error("Missing arguments");
  return c;
}, je = Ct(), $t = Ot(), Se = [], be = void 0;
function qt() {
  return be;
}
function zt(e) {
  Se.push(e);
}
function Jt(e) {
  const t = (n, r) => {
    const s = We(Qt).current;
    let o;
    try {
      be = s;
      for (const p of Se) p.before(s);
      o = e(n, r);
      for (const p of Se) p.after(s);
      s.didInitialize = !0;
    } finally {
      be = void 0;
    }
    return o;
  };
  return t.displayName = e.displayName || e.name, t;
}
function tr(e) {
  return /* @__PURE__ */ d.forwardRef(Jt(e));
}
function Qt() {
  return { didInitialize: !1 };
}
var Zt = wt(19) ? tn : nn;
function Ye(e, t, n, r, s) {
  return Zt(e, t, n, r, s);
}
function en(e, t, n, r, s) {
  const o = d.useCallback(() => t(e.getSnapshot(), n, r, s), [
    e,
    t,
    n,
    r,
    s
  ]);
  return (0, je.useSyncExternalStore)(e.subscribe, o, o);
}
zt({
  before(e) {
    e.syncIndex = 0, e.didInitialize || (e.syncTick = 1, e.syncHooks = [], e.didChangeStore = !0, e.getSnapshot = () => {
      let t = !1;
      for (let n = 0; n < e.syncHooks.length; n += 1) {
        const r = e.syncHooks[n], s = r.selector(r.store.state, r.a1, r.a2, r.a3);
        Object.is(r.value, s) || (t = !0, r.value = s);
      }
      return t && (e.syncTick += 1), e.syncTick;
    });
  },
  after(e) {
    e.syncHooks.length > 0 && (e.didChangeStore && (e.didChangeStore = !1, e.subscribe = (t) => {
      const n = /* @__PURE__ */ new Set();
      for (const s of e.syncHooks) n.add(s.store);
      const r = [];
      for (const s of n) r.push(s.subscribe(t));
      return () => {
        for (const s of r) s();
      };
    }), (0, je.useSyncExternalStore)(e.subscribe, e.getSnapshot, e.getSnapshot));
  }
});
function tn(e, t, n, r, s) {
  const o = qt();
  if (!o) return en(e, t, n, r, s);
  const p = o.syncIndex;
  o.syncIndex += 1;
  let c;
  return o.didInitialize ? (c = o.syncHooks[p], (c.store !== e || c.selector !== t || !Object.is(c.a1, n) || !Object.is(c.a2, r) || !Object.is(c.a3, s)) && (c.store !== e && (o.didChangeStore = !0), c.store = e, c.selector = t, c.a1 = n, c.a2 = r, c.a3 = s, c.value = t(e.getSnapshot(), n, r, s))) : (c = {
    store: e,
    selector: t,
    a1: n,
    a2: r,
    a3: s,
    value: t(e.getSnapshot(), n, r, s)
  }, o.syncHooks.push(c)), c.value;
}
function nn(e, t, n, r, s) {
  return (0, $t.useSyncExternalStoreWithSelector)(e.subscribe, e.getSnapshot, e.getSnapshot, (o) => t(o, n, r, s));
}
var rn = class {
  constructor(e) {
    this.state = e, this.listeners = /* @__PURE__ */ new Set(), this.updateTick = 0;
  }
  subscribe = (e) => (this.listeners.add(e), () => {
    this.listeners.delete(e);
  });
  getSnapshot = () => this.state;
  setState(e) {
    if (this.state === e) return;
    this.state = e, this.updateTick += 1;
    const t = this.updateTick;
    for (const n of this.listeners) {
      if (t !== this.updateTick) return;
      n(e);
    }
  }
  update(e) {
    for (const t in e) if (!Object.is(this.state[t], e[t])) {
      this.setState({
        ...this.state,
        ...e
      });
      return;
    }
  }
  set(e, t) {
    Object.is(this.state[e], t) || this.setState({
      ...this.state,
      [e]: t
    });
  }
  notifyAll() {
    const e = { ...this.state };
    this.setState(e);
  }
  use(e, t, n, r) {
    return Ye(this, e, t, n, r);
  }
}, sn = class extends rn {
  constructor(e, t = {}, n) {
    super(e), this.context = t, this.selectors = n;
  }
  useSyncedValue(e, t) {
    d.useDebugValue(e);
    const n = this;
    R(() => {
      n.state[e] !== t && n.set(e, t);
    }, [
      n,
      e,
      t
    ]);
  }
  useSyncedValueWithCleanup(e, t) {
    const n = this;
    R(() => (n.state[e] !== t && n.set(e, t), () => {
      n.set(e, void 0);
    }), [
      n,
      e,
      t
    ]);
  }
  useSyncedValues(e) {
    const t = this;
    R(() => {
      t.update(e);
    }, [t, ...Object.values(e)]);
  }
  useControlledProp(e, t) {
    d.useDebugValue(e);
    const n = this, r = t !== void 0;
    R(() => {
      r && !Object.is(n.state[e], t) && n.setState({
        ...n.state,
        [e]: t
      });
    }, [
      n,
      e,
      t,
      r
    ]);
  }
  select(e, t, n, r) {
    const s = this.selectors[e];
    return s(this.state, t, n, r);
  }
  useState(e, t, n, r) {
    return d.useDebugValue(e), Ye(this, this.selectors[e], t, n, r);
  }
  useContextCallback(e, t) {
    d.useDebugValue(e);
    const n = y(t ?? xt);
    this.context[e] = n;
  }
  useStateSetter(e) {
    const t = d.useRef(void 0);
    return t.current === void 0 && (t.current = (n) => {
      this.set(e, n);
    }), t.current;
  }
  observe(e, t) {
    let n;
    typeof e == "function" ? n = e : n = this.selectors[e];
    let r = n(this.state);
    return t(r, r, this), this.subscribe((s) => {
      const o = n(s);
      if (!Object.is(r, o)) {
        const p = r;
        r = o, t(o, p, this);
      }
    });
  }
};
function se(...e) {
  return () => {
    for (let t = 0; t < e.length; t += 1) {
      const n = e[t];
      n && n();
    }
  };
}
var on = kt, Le = /* @__PURE__ */ d.forwardRef(function(t, n) {
  const [r, s] = d.useState();
  return R(() => {
    on && Ge && s("button");
  }, []), /* @__PURE__ */ j("span", {
    ...t,
    ref: n,
    style: _t,
    "aria-hidden": r ? void 0 : !0,
    ...{
      tabIndex: 0,
      role: r
    },
    "data-base-ui-focus-guard": ""
  });
}), un = 'a[href],button,input,select,textarea,summary,details,iframe,object,embed,[tabindex],[contenteditable]:not([contenteditable="false"]),audio[controls],video[controls]';
function an(e) {
  const t = e.assignedSlot;
  if (t) return t;
  if (e.parentElement) return e.parentElement;
  const n = e.getRootNode();
  return Ve(n) ? n.host : null;
}
function Te(e) {
  for (const t of Array.from(e.children)) if (H(t) === "summary") return t;
  return null;
}
function cn(e, t) {
  const n = Te(t);
  return !!n && (e === n || G(n, e));
}
function Xe(e) {
  const t = e ? H(e) : "";
  return e != null && e.matches(un) && (t !== "summary" || e.parentElement != null && H(e.parentElement) === "details" && Te(e.parentElement) === e) && (t !== "details" || Te(e) == null) && (t !== "input" || e.type !== "hidden");
}
function $e(e) {
  if (!Xe(e) || !e.isConnected || e.matches(":disabled")) return !1;
  for (let t = e; t; t = an(t)) {
    const n = t !== e, r = H(t) === "slot";
    if (t.hasAttribute("inert") || n && H(t) === "details" && !t.open && !cn(e, t) || t.hasAttribute("hidden") || !r && !ln(t, n)) return !1;
  }
  return !0;
}
function ln(e, t) {
  const n = Ke(e);
  return t ? n.display !== "none" : Dt(e, n);
}
function qe(e) {
  const t = e.tabIndex;
  if (t < 0) {
    const n = H(e);
    if (n === "details" || n === "audio" || n === "video" || Z(e) && e.isContentEditable) return 0;
  }
  return t;
}
function me(e) {
  if (H(e) !== "input") return null;
  const t = e;
  return t.type === "radio" && t.name !== "" ? t : null;
}
function fn(e, t) {
  const n = me(e);
  if (!n) return !0;
  const r = t.find((s) => {
    const o = me(s);
    return o?.name === n.name && o.form === n.form && o.checked;
  });
  return r ? r === n : t.find((s) => {
    const o = me(s);
    return o?.name === n.name && o.form === n.form;
  }) === n;
}
function ze(e) {
  if (Z(e) && H(e) === "slot") {
    const t = e.assignedElements({ flatten: !0 });
    if (t.length > 0) return t;
  }
  return Z(e) && e.shadowRoot ? Array.from(e.shadowRoot.children) : Array.from(e.children);
}
function Je(e, t) {
  ze(e).forEach((n) => {
    Xe(n) && t.push(n), Je(n, t);
  });
}
function Qe(e, t, n) {
  ze(e).forEach((r) => {
    Z(r) && r.matches(t) && n.push(r), Qe(r, t, n);
  });
}
function nr(e) {
  return $e(e) && qe(e) >= 0;
}
function dn(e) {
  const t = [];
  return Je(e, t), t.filter($e);
}
function Oe(e) {
  const t = dn(e);
  return t.filter((n) => qe(n) >= 0 && fn(n, t));
}
function Ze(e, t) {
  const n = Oe(e), r = n.length;
  if (r === 0) return;
  const s = Bt(Y(e)), o = n.indexOf(s);
  return n[o === -1 ? t === 1 ? 0 : r - 1 : o + t];
}
function pn(e) {
  return Ze(Y(e).body, 1) || e;
}
function gn(e) {
  return Ze(Y(e).body, -1) || e;
}
function et(e, t) {
  if (!e) return null;
  const n = Oe(Y(e).body), r = n.length;
  if (r === 0) return null;
  const s = n.indexOf(e);
  return s === -1 ? null : n[(s + t + r) % r];
}
function rr(e) {
  return et(e, 1);
}
function sr(e) {
  return et(e, -1);
}
function Ee(e, t) {
  const n = t || e.currentTarget, r = e.relatedTarget;
  return !r || !G(n, r);
}
function hn(e) {
  Oe(e).forEach((t) => {
    t.dataset.tabindex = t.getAttribute("tabindex") || "", t.setAttribute("tabindex", "-1");
  });
}
function Ue(e) {
  const t = [];
  Qe(e, "[data-tabindex]", t), t.forEach((n) => {
    const r = n.dataset.tabindex;
    delete n.dataset.tabindex, r ? n.setAttribute("tabindex", r) : n.removeAttribute("tabindex");
  });
}
function ve(e, t, n = !0) {
  return e.filter((r) => r.parentId === t).flatMap((r) => [...!n || r.context?.open ? [r] : [], ...ve(e, r.id, n)]);
}
function or(e, t) {
  let n = [], r = e.find((s) => s.id === t)?.parentId;
  for (; r; ) {
    const s = e.find((o) => o.id === r);
    r = s?.parentId, s && (n = n.concat(s));
  }
  return n;
}
function tt(e) {
  return `data-base-ui-${e}`;
}
var ir = { style: { transition: "none" } }, ur = "data-base-ui-click-trigger", mn = "data-base-ui-swipe-ignore", En = "data-swipe-ignore", ar = `[${mn}]`, cr = `[${En}]`, lr = { fallbackAxisSide: "none" }, fr = { fallbackAxisSide: "end" }, Sn = {
  clipPath: "inset(50%)",
  position: "fixed",
  top: 0,
  left: 0
}, nt = /* @__PURE__ */ d.createContext(null), bn = () => d.useContext(nt), Tn = tt("portal");
function vn(e = {}) {
  const { ref: t, container: n, componentProps: r = re, elementProps: s } = e, o = Re(), p = bn()?.portalNode, [c, a] = d.useState(null), [u, i] = d.useState(null), g = y((S) => {
    S !== null && i(S);
  }), m = d.useRef(null);
  R(() => {
    if (n === null) {
      m.current && (m.current = null, i(null), a(null));
      return;
    }
    if (o == null) return;
    const S = (n && (Pt(n) ? n : n.current)) ?? p ?? document.body;
    if (S == null) {
      m.current && (m.current = null, i(null), a(null));
      return;
    }
    m.current !== S && (m.current = S, i(null), a(S));
  }, [
    n,
    p,
    o
  ]);
  const E = Mt("div", r, {
    ref: [t, g],
    props: [{
      id: o,
      [Tn]: ""
    }, s]
  });
  return {
    portalNode: u,
    portalSubtree: c && E ? /* @__PURE__ */ Ce.createPortal(E, c) : null
  };
}
var dr = /* @__PURE__ */ d.forwardRef(function(t, n) {
  const { render: r, className: s, style: o, children: p, container: c, renderGuards: a, ...u } = t, { portalNode: i, portalSubtree: g } = vn({
    container: c,
    ref: n,
    componentProps: t,
    elementProps: u
  }), m = d.useRef(null), E = d.useRef(null), S = d.useRef(null), N = d.useRef(null), [T, ee] = d.useState(null), w = d.useRef(!1), X = T?.modal, F = T?.open, k = typeof a == "boolean" ? a : !!T && !T.modal && T.open && !!i;
  d.useEffect(() => {
    if (!i || X) return;
    function P(B) {
      i && B.relatedTarget && Ee(B) && (B.type === "focusin" ? w.current && (Ue(i), w.current = !1) : (hn(i), w.current = !0));
    }
    return se(b(i, "focusin", P, !0), b(i, "focusout", P, !0));
  }, [i, X]), R(() => {
    !i || F !== !0 || !w.current || (Ue(i), w.current = !1);
  }, [F, i]);
  const _ = d.useMemo(() => ({
    beforeOutsideRef: m,
    afterOutsideRef: E,
    beforeInsideRef: S,
    afterInsideRef: N,
    portalNode: i,
    setFocusManagerState: ee
  }), [i]);
  return /* @__PURE__ */ Be(d.Fragment, { children: [g, /* @__PURE__ */ Be(nt.Provider, {
    value: _,
    children: [
      k && i && /* @__PURE__ */ j(Le, {
        "data-type": "outside",
        ref: m,
        onFocus: (P) => {
          Ee(P, i) ? S.current?.focus() : gn(T ? T.domReference : null)?.focus();
        }
      }),
      k && i && /* @__PURE__ */ j("span", {
        "aria-owns": i.id,
        style: Sn
      }),
      i && /* @__PURE__ */ Ce.createPortal(p, i),
      k && i && /* @__PURE__ */ j(Le, {
        "data-type": "outside",
        ref: E,
        onFocus: (P) => {
          Ee(P, i) ? N.current?.focus() : (pn(T ? T.domReference : null)?.focus(), T?.closeOnFocusOut && T?.onOpenChange(!1, Q("focus-out", P.nativeEvent)));
        }
      })
    ]
  })] });
});
function rt() {
  const e = /* @__PURE__ */ new Map();
  return {
    emit(t, n) {
      e.get(t)?.forEach((r) => r(n));
    },
    on(t, n) {
      e.has(t) || e.set(t, /* @__PURE__ */ new Set()), e.get(t).add(n);
    },
    off(t, n) {
      e.get(t)?.delete(n);
    }
  };
}
var yn = class {
  nodesRef = { current: [] };
  events = rt();
  addNode(e) {
    this.nodesRef.current.push(e);
  }
  removeNode(e) {
    const t = this.nodesRef.current.findIndex((n) => n === e);
    t !== -1 && this.nodesRef.current.splice(t, 1);
  }
}, st = /* @__PURE__ */ d.createContext(null), ot = /* @__PURE__ */ d.createContext(null), Ie = () => d.useContext(st)?.id || null, it = (e) => {
  const t = d.useContext(ot);
  return e ?? t;
};
function pr(e) {
  const t = Re(), n = it(e), r = Ie();
  return R(() => {
    if (!t) return;
    const s = {
      id: t,
      parentId: r
    };
    return n?.addNode(s), () => {
      n?.removeNode(s);
    };
  }, [
    n,
    t,
    r
  ]), t;
}
function gr(e) {
  const { children: t, id: n } = e, r = Ie();
  return /* @__PURE__ */ j(st.Provider, {
    value: d.useMemo(() => ({
      id: n,
      parentId: r
    }), [n, r]),
    children: t
  });
}
function hr(e) {
  const { children: t, externalTree: n } = e, r = We(() => n ?? new yn()).current;
  return /* @__PURE__ */ j(ot.Provider, {
    value: r,
    children: t
  });
}
function Rn() {
  return !1;
}
function Cn(e) {
  return {
    escapeKey: typeof e == "boolean" ? e : e?.escapeKey ?? !1,
    outsidePress: typeof e == "boolean" ? e : e?.outsidePress ?? !0
  };
}
function mr(e, t = {}) {
  const { enabled: n = !0, escapeKey: r = !0, outsidePress: s = !0, outsidePressEvent: o = "sloppy", referencePress: p = Rn, bubbles: c, externalTree: a } = t, u = "rootStore" in e ? e.rootStore : e, i = u.useState("open"), g = u.useState("floatingElement"), { dataRef: m } = u.context, E = it(a), S = y(typeof s == "function" ? s : () => !1), N = typeof s == "function" ? S : s, T = N !== !1, ee = y(() => o), { escapeKey: w, outsidePress: X } = Cn(c), F = d.useRef(!1), k = d.useRef(!1), _ = d.useRef(!1), P = d.useRef(!1), B = d.useRef(""), v = d.useRef(null), $ = Ae(), xe = Ae(), A = y(() => {
    xe.clear(), m.current.insideReactTree = !1;
  }), oe = y((h) => {
    const x = m.current.floatingContext?.nodeId;
    return (E ? ve(E.nodesRef.current, x) : []).some((D) => D.context?.open && !D.context.dataRef.current[h]);
  }), L = y((h) => he(h, u.select("floatingElement")) || he(h, u.select("domReferenceElement"))), ie = y((h) => {
    p() && u.setOpen(!1, Q(Ut, h.nativeEvent));
  }), K = y((h) => {
    if (!i || !n || !r || h.key !== "Escape" || P.current || !w && oe("__escapeKeyBubbles")) return;
    const x = Ft(h) ? h.nativeEvent : h, D = Q(Vt, x);
    u.setOpen(!1, D), D.isCanceled || h.preventDefault(), !w && !D.isPropagationAllowed && h.stopPropagation();
  }), U = y(() => {
    m.current.insideReactTree = !0, xe.start(0, A);
  }), ue = y((h) => {
    if (!i || !n || h.button !== 0) return;
    const x = ge(h.nativeEvent);
    G(u.select("floatingElement"), x) && (F.current || (F.current = !0, k.current = !1));
  }), ae = y((h) => {
    !i || !n || (h.defaultPrevented || h.nativeEvent.defaultPrevented) && F.current && (k.current = !0);
  });
  d.useEffect(() => {
    if (!i || !n) return;
    m.current.__escapeKeyBubbles = w, m.current.__outsidePressBubbles = X;
    const h = new De(), x = new De();
    function D() {
      h.clear(), P.current = !0;
    }
    function ut() {
      h.start(Ge ? 5 : 0, () => {
        P.current = !1;
      });
    }
    function we() {
      _.current = !0, x.start(0, () => {
        _.current = !1;
      });
    }
    function Me() {
      F.current = !1, k.current = !1;
    }
    function V() {
      const l = B.current, f = l === "pen" || !l ? "mouse" : l, C = ee(), O = typeof C == "function" ? C() : C;
      return typeof O == "string" ? O : O[f];
    }
    function at(l) {
      const f = V();
      return f === "intentional" && l.type !== "click" || f === "sloppy" && l.type === "click";
    }
    function _e(l) {
      const f = m.current.floatingContext?.nodeId, C = E && ve(E.nodesRef.current, f).some((O) => he(l, O.context?.elements.floating));
      return L(l) || C;
    }
    function te(l) {
      if (at(l)) {
        l.type !== "click" && !L(l) && (x.clear(), _.current = !1), A();
        return;
      }
      if (m.current.insideReactTree) {
        A();
        return;
      }
      const f = ge(l), C = `[${tt("inert")}]`, O = J(f) ? f.getRootNode() : null, q = Array.from((Ve(O) ? O : Y(u.select("floatingElement"))).querySelectorAll(C)), Fe = u.context.triggerElements;
      if (f && (Fe.hasElement(f) || Fe.hasMatchingElement((M) => G(M, f)))) return;
      let z = J(f) ? f : null;
      for (; z && !pe(z); ) {
        const M = It(z);
        if (pe(M) || !J(M)) break;
        z = M;
      }
      if (!(q.length && J(f) && !Lt(f) && !G(f, u.select("floatingElement")) && q.every((M) => !G(z, M)))) {
        if (Z(f) && !("touches" in l)) {
          const M = pe(f), de = Ke(f), ke = /auto|scroll/, Et = M || ke.test(de.overflowX), St = M || ke.test(de.overflowY), bt = Et && f.clientWidth > 0 && f.scrollWidth > f.clientWidth, Tt = St && f.clientHeight > 0 && f.scrollHeight > f.clientHeight, vt = de.direction === "rtl", yt = Tt && (vt ? l.offsetX <= f.offsetWidth - f.clientWidth : l.offsetX > f.clientWidth), Rt = bt && l.offsetY > f.clientHeight;
          if (yt || Rt) return;
        }
        if (!_e(l)) {
          if (V() === "intentional" && _.current) {
            x.clear(), _.current = !1;
            return;
          }
          typeof N == "function" && !N(l) || oe("__outsidePressBubbles") || (u.setOpen(!1, Q(Gt, l)), A());
        }
      }
    }
    function ct(l) {
      V() !== "sloppy" || l.pointerType === "touch" || !u.select("open") || !n || L(l) || te(l);
    }
    function lt(l) {
      if (V() !== "sloppy" || !u.select("open") || !n || L(l)) return;
      const f = l.touches[0];
      f && (v.current = {
        startTime: Date.now(),
        startX: f.clientX,
        startY: f.clientY,
        dismissOnTouchEnd: !1,
        dismissOnMouseDown: !0
      }, $.start(1e3, () => {
        v.current && (v.current.dismissOnTouchEnd = !1, v.current.dismissOnMouseDown = !1);
      }));
    }
    function ne(l, f) {
      const C = ge(l);
      if (!C) return;
      const O = b(C, l.type, () => {
        f(l), O();
      });
    }
    function ft(l) {
      B.current = "touch", ne(l, lt);
    }
    function le(l) {
      $.clear(), l.type === "pointerdown" && (B.current = l.pointerType), !(l.type === "mousedown" && v.current && !v.current.dismissOnMouseDown) && ne(l, (f) => {
        f.type === "pointerdown" ? ct(f) : te(f);
      });
    }
    function fe(l) {
      if (!F.current) return;
      const f = k.current;
      if (Me(), V() === "intentional") {
        if (l.type === "pointercancel") {
          f && we();
          return;
        }
        if (!_e(l)) {
          if (f) {
            we();
            return;
          }
          typeof N == "function" && !N(l) || (x.clear(), _.current = !0, A());
        }
      }
    }
    function dt(l) {
      if (V() !== "sloppy" || !v.current || L(l)) return;
      const f = l.touches[0];
      if (!f) return;
      const C = Math.abs(f.clientX - v.current.startX), O = Math.abs(f.clientY - v.current.startY), q = Math.sqrt(C * C + O * O);
      q > 5 && (v.current.dismissOnTouchEnd = !0), q > 10 && (te(l), $.clear(), v.current = null);
    }
    function pt(l) {
      ne(l, dt);
    }
    function gt(l) {
      V() !== "sloppy" || !v.current || L(l) || (v.current.dismissOnTouchEnd && te(l), $.clear(), v.current = null);
    }
    function ht(l) {
      ne(l, gt);
    }
    const I = Y(g), mt = se(r && se(b(I, "keydown", K), b(I, "compositionstart", D), b(I, "compositionend", ut)), T && se(b(I, "click", le, !0), b(I, "pointerdown", le, !0), b(I, "pointerup", fe, !0), b(I, "pointercancel", fe, !0), b(I, "mousedown", le, !0), b(I, "mouseup", fe, !0), b(I, "touchstart", ft, !0), b(I, "touchmove", pt, !0), b(I, "touchend", ht, !0)));
    return () => {
      mt(), h.clear(), x.clear(), Me(), _.current = !1;
    };
  }, [
    m,
    g,
    r,
    T,
    N,
    i,
    n,
    w,
    X,
    K,
    A,
    ee,
    oe,
    L,
    E,
    u,
    $
  ]), d.useEffect(A, [N, A]);
  const ce = d.useMemo(() => ({
    onKeyDown: K,
    onPointerDown: ie,
    onClick: ie
  }), [K, ie]), Ne = d.useMemo(() => ({
    onKeyDown: K,
    onPointerDown: ae,
    onMouseDown: ae,
    onClickCapture: U,
    onMouseDownCapture(h) {
      U(), ue(h);
    },
    onPointerDownCapture(h) {
      U(), ue(h);
    },
    onMouseUpCapture: U,
    onTouchEndCapture: U,
    onTouchMoveCapture: U
  }), [
    K,
    U,
    ue,
    ae
  ]);
  return d.useMemo(() => n ? {
    reference: ce,
    floating: Ne,
    trigger: ce
  } : {}, [
    n,
    ce,
    Ne
  ]);
}
var On = {
  open: W((e) => e.open),
  transitionStatus: W((e) => e.transitionStatus),
  domReferenceElement: W((e) => e.domReferenceElement),
  referenceElement: W((e) => e.positionReference ?? e.referenceElement),
  floatingElement: W((e) => e.floatingElement),
  floatingId: W((e) => e.floatingId)
}, In = class extends sn {
  constructor(e) {
    const { syncOnly: t, nested: n, onOpenChange: r, triggerElements: s, ...o } = e;
    super({
      ...o,
      positionReference: o.referenceElement,
      domReferenceElement: o.referenceElement
    }, {
      onOpenChange: r,
      dataRef: { current: {} },
      events: rt(),
      nested: n,
      triggerElements: s
    }, On), this.syncOnly = t;
  }
  syncOpenEvent = (e, t) => {
    (!e || !this.state.open || t != null && At(t)) && (this.context.dataRef.current.openEvent = e ? t : void 0);
  };
  dispatchOpenChange = (e, t) => {
    this.syncOpenEvent(e, t.event);
    const n = {
      open: e,
      reason: t.reason,
      nativeEvent: t.event,
      nested: this.context.nested,
      triggerElement: t.trigger
    };
    this.context.events.emit("openchange", n);
  };
  setOpen = (e, t) => {
    if (this.syncOnly) {
      this.context.onOpenChange?.(e, t);
      return;
    }
    this.dispatchOpenChange(e, t), this.context.onOpenChange?.(e, t);
  };
};
function Pn(e) {
  const { popupStore: t, treatPopupAsFloatingElement: n = !1, floatingRootContext: r, floatingId: s, nested: o, onOpenChange: p } = e, c = t.useState("open"), a = t.useState("activeTriggerElement"), u = t.useState(n ? "popupElement" : "positionerElement"), i = t.context.triggerElements, g = p, m = d.useRef(null);
  r === void 0 && m.current === null && (m.current = new In({
    open: c,
    transitionStatus: void 0,
    referenceElement: a,
    floatingElement: u,
    triggerElements: i,
    onOpenChange: g,
    floatingId: s,
    syncOnly: !0,
    nested: o
  }));
  const E = r ?? m.current;
  return t.useSyncedValue("floatingId", s), R(() => {
    const S = {
      open: c,
      floatingId: s,
      referenceElement: a,
      floatingElement: u
    };
    J(a) && (S.domReferenceElement = a), E.state.positionReference === E.state.referenceElement && (S.positionReference = a), E.update(S);
  }, [
    c,
    s,
    a,
    u,
    E
  ]), E.context.onOpenChange = g, E.context.nested = o, E;
}
var Er = {
  tabIndex: -1,
  [Ht]: ""
};
function Sr(e) {
  return (t) => t === "touch" ? e.current : !0;
}
function br(e, t, n = !1) {
  const r = Re(), s = Ie() != null, o = d.useRef(null);
  e === void 0 && o.current === null && (o.current = t(r, s));
  const p = e ?? o.current;
  return Pn({
    popupStore: p,
    treatPopupAsFloatingElement: n,
    floatingRootContext: p.state.floatingRootContext,
    floatingId: r,
    nested: s,
    onOpenChange: p.setOpen
  }), {
    store: p,
    internalStore: o.current
  };
}
function xn(e, t) {
  const n = d.useRef(null), r = d.useRef(null);
  return d.useCallback((s) => {
    if (e === void 0) return;
    let o = !1;
    if (n.current !== null) {
      const p = n.current, c = r.current, a = t.context.triggerElements.getById(p);
      c && a === c && (t.context.triggerElements.delete(p), o = !0), n.current = null, r.current = null;
    }
    if (s !== null && (n.current = e, r.current = s, t.context.triggerElements.add(e, s), o = !0), o) {
      const p = t.context.triggerElements.size;
      t.select("open") && t.state.triggerCount !== p && t.set("triggerCount", p);
    }
  }, [t, e]);
}
function Nn(e, t, n, r = !1) {
  t ? e.preventUnmountingOnClose = !1 : r && (e.preventUnmountingOnClose = !0);
  const s = n?.id ?? null;
  (s || t) && (e.activeTriggerId = s, e.activeTriggerElement = n ?? null);
}
function wn(e) {
  let t = !1;
  return e.preventUnmountOnClose = () => {
    t = !0;
  }, () => t;
}
function Tr(e, t, n, r = {}) {
  const s = n.reason, o = s === Wt, p = t && s === "trigger-focus", c = !t && (s === "trigger-press" || s === "escape-key"), a = wn(n);
  if (e.context.onOpenChange?.(t, n), n.isCanceled) return;
  r.onBeforeDispatch?.(), e.state.floatingRootContext.dispatchOpenChange(t, n);
  const u = () => {
    const i = {
      ...r.extraState,
      open: t
    };
    p ? i.instantType = "focus" : c ? i.instantType = "dismiss" : o && (i.instantType = void 0), Nn(i, t, n.trigger, a()), e.update(i);
  };
  o ? Ce.flushSync(u) : u();
}
function vr(e, t, n, r) {
  Xt(() => {
    t === void 0 && e.state.open === !1 && n && (e.state = {
      ...e.state,
      open: !0,
      activeTriggerId: r,
      preventUnmountingOnClose: !1
    });
  });
}
function yr(e, t, n, r) {
  const s = n.useState("isMountedByTrigger", e), o = xn(e, n), p = y((c) => {
    if (o(c), !c) return;
    const a = n.select("open"), u = n.select("activeTriggerId");
    if (u === e) {
      n.update({
        activeTriggerElement: c,
        ...a ? r : null
      });
      return;
    }
    u == null && a && n.update({
      activeTriggerId: e,
      activeTriggerElement: c,
      ...r
    });
  });
  return R(() => {
    s && n.update({
      activeTriggerElement: t.current,
      ...r
    });
  }, [
    s,
    n,
    t,
    ...Object.values(r)
  ]), {
    registerTrigger: p,
    isMountedByThisTrigger: s
  };
}
function Rr(e, t = {}) {
  const { closeOnActiveTriggerUnmount: n = !1 } = t, r = e.useState("open");
  R(() => {
    if (!r) {
      e.state.triggerCount !== 0 && e.set("triggerCount", 0);
      return;
    }
    const s = e.context.triggerElements.size, o = {};
    e.state.triggerCount !== s && (o.triggerCount = s);
    const p = e.select("activeTriggerId");
    let c = null;
    if (p) {
      const a = e.context.triggerElements.getById(p);
      a ? a !== e.state.activeTriggerElement && (o.activeTriggerElement = a) : c = p;
    }
    if (!c && !p && s === 1) {
      const a = e.context.triggerElements.entries().next();
      if (!a.done) {
        const [u, i] = a.value;
        o.activeTriggerId = u, o.activeTriggerElement = i;
      }
    }
    (o.triggerCount !== void 0 || o.activeTriggerId !== void 0 || o.activeTriggerElement !== void 0) && e.update(o), c && n && queueMicrotask(() => {
      if (e.select("open") && e.select("activeTriggerId") === c && !e.context.triggerElements.getById(c)) {
        const a = Q(Kt);
        e.setOpen(!1, a), a.isCanceled || e.update({
          activeTriggerId: null,
          activeTriggerElement: null
        });
      }
    });
  }, [
    r,
    e,
    e.useState("triggerCount"),
    n
  ]);
}
function Cr(e, t, n) {
  const { mounted: r, setMounted: s, transitionStatus: o } = jt(e), p = t.useState("preventUnmountingOnClose"), c = e ? !1 : p;
  t.useSyncedValues({
    mounted: r,
    transitionStatus: o,
    preventUnmountingOnClose: c
  });
  const a = y(() => {
    s(!1), t.update({
      activeTriggerId: null,
      activeTriggerElement: null,
      mounted: !1,
      preventUnmountingOnClose: !1
    }), n?.(), t.context.onOpenChangeComplete?.(!1);
  });
  return Yt({
    enabled: r && !e && !c,
    open: e,
    ref: t.context.popupRef,
    onComplete() {
      e || a();
    }
  }), {
    forceUnmount: a,
    transitionStatus: o
  };
}
function Or(e, t) {
  e.useSyncedValues(t), R(() => () => {
    e.update({
      activeTriggerProps: re,
      inactiveTriggerProps: re,
      popupProps: re
    });
  }, [e]);
}
function Ir(e, t) {
  R(() => {
    !t && e.state.openMethod !== null && e.set("openMethod", null);
  }, [t, e]), R(() => () => {
    e.state.openMethod !== null && e.set("openMethod", null);
  }, [e]);
}
var Pr = class {
  constructor() {
    this.elementsSet = /* @__PURE__ */ new Set(), this.idMap = /* @__PURE__ */ new Map();
  }
  add(e, t) {
    const n = this.idMap.get(e);
    n !== t && (n !== void 0 && this.elementsSet.delete(n), this.elementsSet.add(t), this.idMap.set(e, t));
  }
  delete(e) {
    const t = this.idMap.get(e);
    t && (this.elementsSet.delete(t), this.idMap.delete(e));
  }
  hasElement(e) {
    return this.elementsSet.has(e);
  }
  hasMatchingElement(e) {
    for (const t of this.elementsSet) if (e(t)) return !0;
    return !1;
  }
  getById(e) {
    return this.idMap.get(e);
  }
  entries() {
    return this.idMap.entries();
  }
  elements() {
    return this.elementsSet.values();
  }
  get size() {
    return this.idMap.size;
  }
}, Pe = (function(e) {
  return e.open = "data-open", e.closed = "data-closed", e[e.startingStyle = He.startingStyle] = "startingStyle", e[e.endingStyle = He.endingStyle] = "endingStyle", e.anchorHidden = "data-anchor-hidden", e.side = "data-side", e.align = "data-align", e;
})({}), ye = /* @__PURE__ */ (function(e) {
  return e.popupOpen = "data-popup-open", e.pressed = "data-pressed", e;
})({}), Mn = { [ye.popupOpen]: "" }, _n = {
  [ye.popupOpen]: "",
  [ye.pressed]: ""
}, Fn = { [Pe.open]: "" }, kn = { [Pe.closed]: "" }, An = { [Pe.anchorHidden]: "" }, xr = { open(e) {
  return e ? Mn : null;
} }, Nr = { open(e) {
  return e ? _n : null;
} }, wr = {
  open(e) {
    return e ? Fn : kn;
  },
  anchorHidden(e) {
    return e ? An : null;
  }
};
export {
  tr as $,
  vn as A,
  pn as B,
  gr as C,
  it as D,
  Ie as E,
  fr as F,
  nr as G,
  rr as H,
  tt as I,
  se as J,
  Oe as K,
  or as L,
  ur as M,
  ir as N,
  yn as O,
  lr as P,
  Jt as Q,
  ve as R,
  mr as S,
  pr as T,
  sr as U,
  gn as V,
  Ee as W,
  rn as X,
  sn as Y,
  Ye as Z,
  br as _,
  xr as a,
  Pn as b,
  Tr as c,
  Nn as d,
  W as et,
  Rr as f,
  Ir as g,
  Or as h,
  Nr as i,
  bn as j,
  dr as k,
  wn as l,
  Cr as m,
  ye as n,
  Pr as o,
  vr as p,
  Le as q,
  wr as r,
  Er as s,
  Pe as t,
  Xt as tt,
  Sr as u,
  yr as v,
  hr as w,
  In as x,
  xn as y,
  dn as z
};

//# sourceMappingURL=popupStateMapping.js.map