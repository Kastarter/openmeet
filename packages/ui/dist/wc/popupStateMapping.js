import { a as Ue } from "./rolldown-runtime.js";
import { i as Rt, r as Ot, t as It } from "./vendor/react.js";
import { Et as Pt, Tt as xt } from "./vendor/recharts.js";
import { a as B, c as _t, d as J, f as Z, g as Ve, m as Nt, p as pe, t as je } from "./floating-ui.utils.dom.js";
import { n as y, t as C } from "./useIsoLayoutEffect.js";
import { a as wt, c as Mt, d as Ke, i as re, o as Ft, t as kt } from "./useRenderElement.js";
import { t as At } from "./visuallyHidden.js";
import { t as Y } from "./owner.js";
import { t as b } from "./addEventListener.js";
import { n as Ae, t as He } from "./useTimeout.js";
import { A as Ht, F as Dt, O as Bt, a as Lt } from "./composite.js";
import { n as We } from "./engine.js";
import { a as Ut } from "./constants.js";
import { n as G, r as ge, t as Vt } from "./shadowDom.js";
import { i as jt, n as he } from "./element.js";
import { T as Kt, s as Wt, t as Q, v as Gt, w as Yt, y as Xt } from "./createBaseUIEventDetails.js";
import { n as Ce } from "./useBaseUiId.js";
import { a as qt, r as De, t as $t } from "./useOpenChangeComplete.js";
var Re = /* @__PURE__ */ Ue(Ot(), 1), D = It(), d = /* @__PURE__ */ Ue(Rt(), 1);
function zt(e) {
  const t = d.useRef(!0);
  t.current && (t.current = !1, e());
}
var W = (e, t, n, r, s, o, ...p) => {
  if (p.length > 0) throw new Error(Mt(1));
  let c;
  if (e && t && n && r && s && o) c = (a, u, i, g) => o(e(a, u, i, g), t(a, u, i, g), n(a, u, i, g), r(a, u, i, g), s(a, u, i, g), u, i, g);
  else if (e && t && n && r && s) c = (a, u, i, g) => s(e(a, u, i, g), t(a, u, i, g), n(a, u, i, g), r(a, u, i, g), u, i, g);
  else if (e && t && n && r) c = (a, u, i, g) => r(e(a, u, i, g), t(a, u, i, g), n(a, u, i, g), u, i, g);
  else if (e && t && n) c = (a, u, i, g) => n(e(a, u, i, g), t(a, u, i, g), u, i, g);
  else if (e && t) c = (a, u, i, g) => t(e(a, u, i, g), u, i, g);
  else if (e) c = e;
  else throw new Error("Missing arguments");
  return c;
}, Ge = Pt(), Jt = xt(), Se = [], be = void 0;
function Qt() {
  return be;
}
function Zt(e) {
  Se.push(e);
}
function en(e) {
  const t = (n, r) => {
    const s = Ke(tn).current;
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
function or(e) {
  return /* @__PURE__ */ d.forwardRef(en(e));
}
function tn() {
  return { didInitialize: !1 };
}
var nn = Ft(19) ? sn : on;
function Ye(e, t, n, r, s) {
  return nn(e, t, n, r, s);
}
function rn(e, t, n, r, s) {
  const o = d.useCallback(() => t(e.getSnapshot(), n, r, s), [
    e,
    t,
    n,
    r,
    s
  ]);
  return (0, Ge.useSyncExternalStore)(e.subscribe, o, o);
}
Zt({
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
    }), (0, Ge.useSyncExternalStore)(e.subscribe, e.getSnapshot, e.getSnapshot));
  }
});
function sn(e, t, n, r, s) {
  const o = Qt();
  if (!o) return rn(e, t, n, r, s);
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
function on(e, t, n, r, s) {
  return (0, Jt.useSyncExternalStoreWithSelector)(e.subscribe, e.getSnapshot, e.getSnapshot, (o) => t(o, n, r, s));
}
var un = class {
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
}, an = class extends un {
  constructor(e, t = {}, n) {
    super(e), this.context = t, this.selectors = n;
  }
  useSyncedValue(e, t) {
    d.useDebugValue(e);
    const n = this;
    C(() => {
      n.state[e] !== t && n.set(e, t);
    }, [
      n,
      e,
      t
    ]);
  }
  useSyncedValueWithCleanup(e, t) {
    const n = this;
    C(() => (n.state[e] !== t && n.set(e, t), () => {
      n.set(e, void 0);
    }), [
      n,
      e,
      t
    ]);
  }
  useSyncedValues(e) {
    const t = this;
    C(() => {
      t.update(e);
    }, [t, ...Object.values(e)]);
  }
  useControlledProp(e, t) {
    d.useDebugValue(e);
    const n = this, r = t !== void 0;
    C(() => {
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
    const n = y(t ?? wt);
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
var cn = Dt, Be = /* @__PURE__ */ d.forwardRef(function(t, n) {
  const [r, s] = d.useState();
  C(() => {
    cn && We && s("button");
  }, []);
  const o = {
    tabIndex: 0,
    role: r
  };
  return /* @__PURE__ */ (0, D.jsx)("span", {
    ...t,
    ref: n,
    style: At,
    "aria-hidden": r ? void 0 : !0,
    ...o,
    "data-base-ui-focus-guard": ""
  });
}), ln = 'a[href],button,input,select,textarea,summary,details,iframe,object,embed,[tabindex],[contenteditable]:not([contenteditable="false"]),audio[controls],video[controls]';
function fn(e) {
  const t = e.assignedSlot;
  if (t) return t;
  if (e.parentElement) return e.parentElement;
  const n = e.getRootNode();
  return Ve(n) ? n.host : null;
}
function ve(e) {
  for (const t of Array.from(e.children)) if (B(t) === "summary") return t;
  return null;
}
function dn(e, t) {
  const n = ve(t);
  return !!n && (e === n || G(n, e));
}
function Xe(e) {
  const t = e ? B(e) : "";
  return e != null && e.matches(ln) && (t !== "summary" || e.parentElement != null && B(e.parentElement) === "details" && ve(e.parentElement) === e) && (t !== "details" || ve(e) == null) && (t !== "input" || e.type !== "hidden");
}
function qe(e) {
  if (!Xe(e) || !e.isConnected || e.matches(":disabled")) return !1;
  for (let t = e; t; t = fn(t)) {
    const n = t !== e, r = B(t) === "slot";
    if (t.hasAttribute("inert") || n && B(t) === "details" && !t.open && !dn(e, t) || t.hasAttribute("hidden") || !r && !pn(t, n)) return !1;
  }
  return !0;
}
function pn(e, t) {
  const n = je(e);
  return t ? n.display !== "none" : Lt(e, n);
}
function $e(e) {
  const t = e.tabIndex;
  if (t < 0) {
    const n = B(e);
    if (n === "details" || n === "audio" || n === "video" || Z(e) && e.isContentEditable) return 0;
  }
  return t;
}
function me(e) {
  if (B(e) !== "input") return null;
  const t = e;
  return t.type === "radio" && t.name !== "" ? t : null;
}
function gn(e, t) {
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
  if (Z(e) && B(e) === "slot") {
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
function ir(e) {
  return qe(e) && $e(e) >= 0;
}
function hn(e) {
  const t = [];
  return Je(e, t), t.filter(qe);
}
function Oe(e) {
  const t = hn(e);
  return t.filter((n) => $e(n) >= 0 && gn(n, t));
}
function Ze(e, t) {
  const n = Oe(e), r = n.length;
  if (r === 0) return;
  const s = Vt(Y(e)), o = n.indexOf(s);
  return n[o === -1 ? t === 1 ? 0 : r - 1 : o + t];
}
function mn(e) {
  return Ze(Y(e).body, 1) || e;
}
function En(e) {
  return Ze(Y(e).body, -1) || e;
}
function et(e, t) {
  if (!e) return null;
  const n = Oe(Y(e).body), r = n.length;
  if (r === 0) return null;
  const s = n.indexOf(e);
  return s === -1 ? null : n[(s + t + r) % r];
}
function ur(e) {
  return et(e, 1);
}
function ar(e) {
  return et(e, -1);
}
function Ee(e, t) {
  const n = t || e.currentTarget, r = e.relatedTarget;
  return !r || !G(n, r);
}
function Sn(e) {
  Oe(e).forEach((t) => {
    t.dataset.tabindex = t.getAttribute("tabindex") || "", t.setAttribute("tabindex", "-1");
  });
}
function Le(e) {
  const t = [];
  Qe(e, "[data-tabindex]", t), t.forEach((n) => {
    const r = n.dataset.tabindex;
    delete n.dataset.tabindex, r ? n.setAttribute("tabindex", r) : n.removeAttribute("tabindex");
  });
}
function Te(e, t, n = !0) {
  return e.filter((r) => r.parentId === t).flatMap((r) => [...!n || r.context?.open ? [r] : [], ...Te(e, r.id, n)]);
}
function cr(e, t) {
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
var lr = { style: { transition: "none" } }, fr = "data-base-ui-click-trigger", bn = "data-base-ui-swipe-ignore", vn = "data-swipe-ignore", dr = `[${bn}]`, pr = `[${vn}]`, gr = { fallbackAxisSide: "none" }, hr = { fallbackAxisSide: "end" }, Tn = {
  clipPath: "inset(50%)",
  position: "fixed",
  top: 0,
  left: 0
}, nt = /* @__PURE__ */ d.createContext(null), yn = () => d.useContext(nt), Cn = tt("portal");
function Rn(e = {}) {
  const { ref: t, container: n, componentProps: r = re, elementProps: s } = e, o = Ce(), p = yn()?.portalNode, [c, a] = d.useState(null), [u, i] = d.useState(null), g = y((S) => {
    S !== null && i(S);
  }), m = d.useRef(null);
  C(() => {
    if (n === null) {
      m.current && (m.current = null, i(null), a(null));
      return;
    }
    if (o == null) return;
    const S = (n && (Nt(n) ? n : n.current)) ?? p ?? document.body;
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
  const E = kt("div", r, {
    ref: [t, g],
    props: [{
      id: o,
      [Cn]: ""
    }, s]
  });
  return {
    portalNode: u,
    portalSubtree: c && E ? /* @__PURE__ */ Re.createPortal(E, c) : null
  };
}
var mr = /* @__PURE__ */ d.forwardRef(function(t, n) {
  const { render: r, className: s, style: o, children: p, container: c, renderGuards: a, ...u } = t, { portalNode: i, portalSubtree: g } = Rn({
    container: c,
    ref: n,
    componentProps: t,
    elementProps: u
  }), m = d.useRef(null), E = d.useRef(null), S = d.useRef(null), _ = d.useRef(null), [v, ee] = d.useState(null), N = d.useRef(!1), X = v?.modal, F = v?.open, k = typeof a == "boolean" ? a : !!v && !v.modal && v.open && !!i;
  d.useEffect(() => {
    if (!i || X) return;
    function P(L) {
      i && L.relatedTarget && Ee(L) && (L.type === "focusin" ? N.current && (Le(i), N.current = !1) : (Sn(i), N.current = !0));
    }
    return se(b(i, "focusin", P, !0), b(i, "focusout", P, !0));
  }, [i, X]), C(() => {
    !i || F !== !0 || !N.current || (Le(i), N.current = !1);
  }, [F, i]);
  const M = d.useMemo(() => ({
    beforeOutsideRef: m,
    afterOutsideRef: E,
    beforeInsideRef: S,
    afterInsideRef: _,
    portalNode: i,
    setFocusManagerState: ee
  }), [i]);
  return /* @__PURE__ */ (0, D.jsxs)(d.Fragment, { children: [g, /* @__PURE__ */ (0, D.jsxs)(nt.Provider, {
    value: M,
    children: [
      k && i && /* @__PURE__ */ (0, D.jsx)(Be, {
        "data-type": "outside",
        ref: m,
        onFocus: (P) => {
          Ee(P, i) ? S.current?.focus() : En(v ? v.domReference : null)?.focus();
        }
      }),
      k && i && /* @__PURE__ */ (0, D.jsx)("span", {
        "aria-owns": i.id,
        style: Tn
      }),
      i && /* @__PURE__ */ Re.createPortal(p, i),
      k && i && /* @__PURE__ */ (0, D.jsx)(Be, {
        "data-type": "outside",
        ref: E,
        onFocus: (P) => {
          Ee(P, i) ? _.current?.focus() : (mn(v ? v.domReference : null)?.focus(), v?.closeOnFocusOut && v?.onOpenChange(!1, Q("focus-out", P.nativeEvent)));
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
var On = class {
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
function Er(e) {
  const t = Ce(), n = it(e), r = Ie();
  return C(() => {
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
function Sr(e) {
  const { children: t, id: n } = e, r = Ie();
  return /* @__PURE__ */ (0, D.jsx)(st.Provider, {
    value: d.useMemo(() => ({
      id: n,
      parentId: r
    }), [n, r]),
    children: t
  });
}
function br(e) {
  const { children: t, externalTree: n } = e, r = Ke(() => n ?? new On()).current;
  return /* @__PURE__ */ (0, D.jsx)(ot.Provider, {
    value: r,
    children: t
  });
}
function In() {
  return !1;
}
function Pn(e) {
  return {
    escapeKey: typeof e == "boolean" ? e : e?.escapeKey ?? !1,
    outsidePress: typeof e == "boolean" ? e : e?.outsidePress ?? !0
  };
}
function vr(e, t = {}) {
  const { enabled: n = !0, escapeKey: r = !0, outsidePress: s = !0, outsidePressEvent: o = "sloppy", referencePress: p = In, bubbles: c, externalTree: a } = t, u = "rootStore" in e ? e.rootStore : e, i = u.useState("open"), g = u.useState("floatingElement"), { dataRef: m } = u.context, E = it(a), S = y(typeof s == "function" ? s : () => !1), _ = typeof s == "function" ? S : s, v = _ !== !1, ee = y(() => o), { escapeKey: N, outsidePress: X } = Pn(c), F = d.useRef(!1), k = d.useRef(!1), M = d.useRef(!1), P = d.useRef(!1), L = d.useRef(""), T = d.useRef(null), q = Ae(), xe = Ae(), A = y(() => {
    xe.clear(), m.current.insideReactTree = !1;
  }), oe = y((h) => {
    const x = m.current.floatingContext?.nodeId;
    return (E ? Te(E.nodesRef.current, x) : []).some((H) => H.context?.open && !H.context.dataRef.current[h]);
  }), U = y((h) => he(h, u.select("floatingElement")) || he(h, u.select("domReferenceElement"))), ie = y((h) => {
    p() && u.setOpen(!1, Q(Kt, h.nativeEvent));
  }), K = y((h) => {
    if (!i || !n || !r || h.key !== "Escape" || P.current || !N && oe("__escapeKeyBubbles")) return;
    const x = Ht(h) ? h.nativeEvent : h, H = Q(Wt, x);
    u.setOpen(!1, H), H.isCanceled || h.preventDefault(), !N && !H.isPropagationAllowed && h.stopPropagation();
  }), V = y(() => {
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
    m.current.__escapeKeyBubbles = N, m.current.__outsidePressBubbles = X;
    const h = new He(), x = new He();
    function H() {
      h.clear(), P.current = !0;
    }
    function ut() {
      h.start(We ? 5 : 0, () => {
        P.current = !1;
      });
    }
    function Ne() {
      M.current = !0, x.start(0, () => {
        M.current = !1;
      });
    }
    function we() {
      F.current = !1, k.current = !1;
    }
    function j() {
      const l = L.current, f = l === "pen" || !l ? "mouse" : l, R = ee(), O = typeof R == "function" ? R() : R;
      return typeof O == "string" ? O : O[f];
    }
    function at(l) {
      const f = j();
      return f === "intentional" && l.type !== "click" || f === "sloppy" && l.type === "click";
    }
    function Me(l) {
      const f = m.current.floatingContext?.nodeId, R = E && Te(E.nodesRef.current, f).some((O) => he(l, O.context?.elements.floating));
      return U(l) || R;
    }
    function te(l) {
      if (at(l)) {
        l.type !== "click" && !U(l) && (x.clear(), M.current = !1), A();
        return;
      }
      if (m.current.insideReactTree) {
        A();
        return;
      }
      const f = ge(l), R = `[${tt("inert")}]`, O = J(f) ? f.getRootNode() : null, $ = Array.from((Ve(O) ? O : Y(u.select("floatingElement"))).querySelectorAll(R)), Fe = u.context.triggerElements;
      if (f && (Fe.hasElement(f) || Fe.hasMatchingElement((w) => G(w, f)))) return;
      let z = J(f) ? f : null;
      for (; z && !pe(z); ) {
        const w = _t(z);
        if (pe(w) || !J(w)) break;
        z = w;
      }
      if (!($.length && J(f) && !jt(f) && !G(f, u.select("floatingElement")) && $.every((w) => !G(z, w)))) {
        if (Z(f) && !("touches" in l)) {
          const w = pe(f), de = je(f), ke = /auto|scroll/, Et = w || ke.test(de.overflowX), St = w || ke.test(de.overflowY), bt = Et && f.clientWidth > 0 && f.scrollWidth > f.clientWidth, vt = St && f.clientHeight > 0 && f.scrollHeight > f.clientHeight, Tt = de.direction === "rtl", yt = vt && (Tt ? l.offsetX <= f.offsetWidth - f.clientWidth : l.offsetX > f.clientWidth), Ct = bt && l.offsetY > f.clientHeight;
          if (yt || Ct) return;
        }
        if (!Me(l)) {
          if (j() === "intentional" && M.current) {
            x.clear(), M.current = !1;
            return;
          }
          typeof _ == "function" && !_(l) || oe("__outsidePressBubbles") || (u.setOpen(!1, Q(Xt, l)), A());
        }
      }
    }
    function ct(l) {
      j() !== "sloppy" || l.pointerType === "touch" || !u.select("open") || !n || U(l) || te(l);
    }
    function lt(l) {
      if (j() !== "sloppy" || !u.select("open") || !n || U(l)) return;
      const f = l.touches[0];
      f && (T.current = {
        startTime: Date.now(),
        startX: f.clientX,
        startY: f.clientY,
        dismissOnTouchEnd: !1,
        dismissOnMouseDown: !0
      }, q.start(1e3, () => {
        T.current && (T.current.dismissOnTouchEnd = !1, T.current.dismissOnMouseDown = !1);
      }));
    }
    function ne(l, f) {
      const R = ge(l);
      if (!R) return;
      const O = b(R, l.type, () => {
        f(l), O();
      });
    }
    function ft(l) {
      L.current = "touch", ne(l, lt);
    }
    function le(l) {
      q.clear(), l.type === "pointerdown" && (L.current = l.pointerType), !(l.type === "mousedown" && T.current && !T.current.dismissOnMouseDown) && ne(l, (f) => {
        f.type === "pointerdown" ? ct(f) : te(f);
      });
    }
    function fe(l) {
      if (!F.current) return;
      const f = k.current;
      if (we(), j() === "intentional") {
        if (l.type === "pointercancel") {
          f && Ne();
          return;
        }
        if (!Me(l)) {
          if (f) {
            Ne();
            return;
          }
          typeof _ == "function" && !_(l) || (x.clear(), M.current = !0, A());
        }
      }
    }
    function dt(l) {
      if (j() !== "sloppy" || !T.current || U(l)) return;
      const f = l.touches[0];
      if (!f) return;
      const R = Math.abs(f.clientX - T.current.startX), O = Math.abs(f.clientY - T.current.startY), $ = Math.sqrt(R * R + O * O);
      $ > 5 && (T.current.dismissOnTouchEnd = !0), $ > 10 && (te(l), q.clear(), T.current = null);
    }
    function pt(l) {
      ne(l, dt);
    }
    function gt(l) {
      j() !== "sloppy" || !T.current || U(l) || (T.current.dismissOnTouchEnd && te(l), q.clear(), T.current = null);
    }
    function ht(l) {
      ne(l, gt);
    }
    const I = Y(g), mt = se(r && se(b(I, "keydown", K), b(I, "compositionstart", H), b(I, "compositionend", ut)), v && se(b(I, "click", le, !0), b(I, "pointerdown", le, !0), b(I, "pointerup", fe, !0), b(I, "pointercancel", fe, !0), b(I, "mousedown", le, !0), b(I, "mouseup", fe, !0), b(I, "touchstart", ft, !0), b(I, "touchmove", pt, !0), b(I, "touchend", ht, !0)));
    return () => {
      mt(), h.clear(), x.clear(), we(), M.current = !1;
    };
  }, [
    m,
    g,
    r,
    v,
    _,
    i,
    n,
    N,
    X,
    K,
    A,
    ee,
    oe,
    U,
    E,
    u,
    q
  ]), d.useEffect(A, [_, A]);
  const ce = d.useMemo(() => ({
    onKeyDown: K,
    onPointerDown: ie,
    onClick: ie
  }), [K, ie]), _e = d.useMemo(() => ({
    onKeyDown: K,
    onPointerDown: ae,
    onMouseDown: ae,
    onClickCapture: V,
    onMouseDownCapture(h) {
      V(), ue(h);
    },
    onPointerDownCapture(h) {
      V(), ue(h);
    },
    onMouseUpCapture: V,
    onTouchEndCapture: V,
    onTouchMoveCapture: V
  }), [
    K,
    V,
    ue,
    ae
  ]);
  return d.useMemo(() => n ? {
    reference: ce,
    floating: _e,
    trigger: ce
  } : {}, [
    n,
    ce,
    _e
  ]);
}
var xn = {
  open: W((e) => e.open),
  transitionStatus: W((e) => e.transitionStatus),
  domReferenceElement: W((e) => e.domReferenceElement),
  referenceElement: W((e) => e.positionReference ?? e.referenceElement),
  floatingElement: W((e) => e.floatingElement),
  floatingId: W((e) => e.floatingId)
}, _n = class extends an {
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
    }, xn), this.syncOnly = t;
  }
  syncOpenEvent = (e, t) => {
    (!e || !this.state.open || t != null && Bt(t)) && (this.context.dataRef.current.openEvent = e ? t : void 0);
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
function Nn(e) {
  const { popupStore: t, treatPopupAsFloatingElement: n = !1, floatingRootContext: r, floatingId: s, nested: o, onOpenChange: p } = e, c = t.useState("open"), a = t.useState("activeTriggerElement"), u = t.useState(n ? "popupElement" : "positionerElement"), i = t.context.triggerElements, g = p, m = d.useRef(null);
  r === void 0 && m.current === null && (m.current = new _n({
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
  return t.useSyncedValue("floatingId", s), C(() => {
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
var Tr = {
  tabIndex: -1,
  [Ut]: ""
};
function yr(e) {
  return (t) => t === "touch" ? e.current : !0;
}
function Cr(e, t, n = !1) {
  const r = Ce(), s = Ie() != null, o = d.useRef(null);
  e === void 0 && o.current === null && (o.current = t(r, s));
  const p = e ?? o.current;
  return Nn({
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
function wn(e, t) {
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
function Mn(e, t, n, r = !1) {
  t ? e.preventUnmountingOnClose = !1 : r && (e.preventUnmountingOnClose = !0);
  const s = n?.id ?? null;
  (s || t) && (e.activeTriggerId = s, e.activeTriggerElement = n ?? null);
}
function Fn(e) {
  let t = !1;
  return e.preventUnmountOnClose = () => {
    t = !0;
  }, () => t;
}
function Rr(e, t, n, r = {}) {
  const s = n.reason, o = s === Yt, p = t && s === "trigger-focus", c = !t && (s === "trigger-press" || s === "escape-key"), a = Fn(n);
  if (e.context.onOpenChange?.(t, n), n.isCanceled) return;
  r.onBeforeDispatch?.(), e.state.floatingRootContext.dispatchOpenChange(t, n);
  const u = () => {
    const i = {
      ...r.extraState,
      open: t
    };
    p ? i.instantType = "focus" : c ? i.instantType = "dismiss" : o && (i.instantType = void 0), Mn(i, t, n.trigger, a()), e.update(i);
  };
  o ? Re.flushSync(u) : u();
}
function Or(e, t, n, r) {
  zt(() => {
    t === void 0 && e.state.open === !1 && n && (e.state = {
      ...e.state,
      open: !0,
      activeTriggerId: r,
      preventUnmountingOnClose: !1
    });
  });
}
function Ir(e, t, n, r) {
  const s = n.useState("isMountedByTrigger", e), o = wn(e, n), p = y((c) => {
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
  return C(() => {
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
function Pr(e, t = {}) {
  const { closeOnActiveTriggerUnmount: n = !1 } = t, r = e.useState("open");
  C(() => {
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
        const a = Q(Gt);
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
function xr(e, t, n) {
  const { mounted: r, setMounted: s, transitionStatus: o } = qt(e), p = t.useState("preventUnmountingOnClose"), c = e ? !1 : p;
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
  return $t({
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
function _r(e, t) {
  e.useSyncedValues(t), C(() => () => {
    e.update({
      activeTriggerProps: re,
      inactiveTriggerProps: re,
      popupProps: re
    });
  }, [e]);
}
function Nr(e, t) {
  C(() => {
    !t && e.state.openMethod !== null && e.set("openMethod", null);
  }, [t, e]), C(() => () => {
    e.state.openMethod !== null && e.set("openMethod", null);
  }, [e]);
}
var wr = class {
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
  return e.open = "data-open", e.closed = "data-closed", e[e.startingStyle = De.startingStyle] = "startingStyle", e[e.endingStyle = De.endingStyle] = "endingStyle", e.anchorHidden = "data-anchor-hidden", e.side = "data-side", e.align = "data-align", e;
})({}), ye = /* @__PURE__ */ (function(e) {
  return e.popupOpen = "data-popup-open", e.pressed = "data-pressed", e;
})({}), kn = { [ye.popupOpen]: "" }, An = {
  [ye.popupOpen]: "",
  [ye.pressed]: ""
}, Hn = { [Pe.open]: "" }, Dn = { [Pe.closed]: "" }, Bn = { [Pe.anchorHidden]: "" }, Mr = { open(e) {
  return e ? kn : null;
} }, Fr = { open(e) {
  return e ? An : null;
} }, kr = {
  open(e) {
    return e ? Hn : Dn;
  },
  anchorHidden(e) {
    return e ? Bn : null;
  }
};
export {
  or as $,
  Rn as A,
  mn as B,
  Sr as C,
  it as D,
  Ie as E,
  hr as F,
  ir as G,
  ur as H,
  tt as I,
  se as J,
  Oe as K,
  cr as L,
  fr as M,
  lr as N,
  On as O,
  gr as P,
  en as Q,
  Te as R,
  vr as S,
  Er as T,
  ar as U,
  En as V,
  Ee as W,
  un as X,
  an as Y,
  Ye as Z,
  Cr as _,
  Mr as a,
  Nn as b,
  Rr as c,
  Mn as d,
  W as et,
  Pr as f,
  Nr as g,
  _r as h,
  Fr as i,
  yn as j,
  mr as k,
  Fn as l,
  xr as m,
  ye as n,
  wr as o,
  Or as p,
  Be as q,
  kr as r,
  Tr as s,
  Pe as t,
  zt as tt,
  yr as u,
  Ir as v,
  br as w,
  _n as x,
  wn as y,
  hn as z
};

//# sourceMappingURL=popupStateMapping.js.map