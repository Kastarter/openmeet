import { a as H } from "./rolldown-runtime.js";
import { i as q, t as A } from "./vendor/react.js";
import { a as D, i as K, n as U, o as W, r as S } from "./proxy.js";
import { kt as I, t as B } from "./MotionConfigContext.js";
var $ = A(), r = /* @__PURE__ */ H(q(), 1);
function L(e, n) {
  if (typeof e == "function") return e(n);
  e != null && (e.current = n);
}
function G(...e) {
  return (n) => {
    let t = !1;
    const u = e.map((c) => {
      const s = L(c, n);
      return !t && typeof s == "function" && (t = !0), s;
    });
    if (t) return () => {
      for (let c = 0; c < u.length; c++) {
        const s = u[c];
        typeof s == "function" ? s() : L(e[c], null);
      }
    };
  };
}
function V(...e) {
  return r.useCallback(G(...e), e);
}
var J = class extends r.Component {
  getSnapshotBeforeUpdate(e) {
    const n = this.props.childRef.current;
    if (S(n) && e.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const t = n.offsetParent, u = S(t) && t.offsetWidth || 0, c = S(t) && t.offsetHeight || 0, s = getComputedStyle(n), o = this.props.sizeRef.current;
      o.height = parseFloat(s.height), o.width = parseFloat(s.width), o.top = n.offsetTop, o.left = n.offsetLeft, o.right = u - o.width - o.left, o.bottom = c - o.height - o.top, o.direction = s.direction;
    }
    return null;
  }
  componentDidUpdate() {
  }
  render() {
    return this.props.children;
  }
};
function N({ children: e, isPresent: n, anchorX: t, anchorY: u, root: c, pop: s }) {
  const o = (0, r.useId)(), h = (0, r.useRef)(null), R = (0, r.useRef)({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: v } = (0, r.useContext)(B), l = V(h, e.props?.ref ?? e?.ref);
  return (0, r.useInsertionEffect)(() => {
    const { width: E, height: f, top: a, left: p, right: m, bottom: x, direction: M } = R.current;
    if (n || s === !1 || !h.current || !E || !f) return;
    const _ = M === "rtl", j = t === "left" ? _ ? `right: ${m}` : `left: ${p}` : _ ? `left: ${p}` : `right: ${m}`, C = u === "bottom" ? `bottom: ${x}` : `top: ${a}`;
    h.current.dataset.motionPopId = o;
    const g = document.createElement("style");
    v && (g.nonce = v);
    const y = c ?? document.head;
    return y.appendChild(g), g.sheet && g.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${E}px !important;
            height: ${f}px !important;
            ${j}px !important;
            ${C}px !important;
          }
        `), () => {
      h.current?.removeAttribute("data-motion-pop-id"), y.contains(g) && y.removeChild(g);
    };
  }, [n]), (0, $.jsx)(J, {
    isPresent: n,
    childRef: h,
    sizeRef: R,
    pop: s,
    children: s === !1 ? e : r.cloneElement(e, { ref: l })
  });
}
var O = ({ children: e, initial: n, isPresent: t, onExitComplete: u, custom: c, presenceAffectsLayout: s, mode: o, anchorX: h, anchorY: R, root: v }) => {
  const l = I(Q), E = (0, r.useId)();
  let f = !0, a = (0, r.useMemo)(() => (f = !1, {
    id: E,
    initial: n,
    isPresent: t,
    custom: c,
    onExitComplete: (p) => {
      l.set(p, !0);
      for (const m of l.values()) if (!m) return;
      u && u();
    },
    register: (p) => (l.set(p, !1), () => l.delete(p))
  }), [
    t,
    l,
    u
  ]);
  return s && f && (a = { ...a }), (0, r.useMemo)(() => {
    l.forEach((p, m) => l.set(m, !1));
  }, [t]), r.useEffect(() => {
    !t && !l.size && u && u();
  }, [t]), e = (0, $.jsx)(N, {
    pop: o === "popLayout",
    isPresent: t,
    anchorX: h,
    anchorY: R,
    root: v,
    children: e
  }), (0, $.jsx)(K.Provider, {
    value: a,
    children: e
  });
};
function Q() {
  return /* @__PURE__ */ new Map();
}
var b = (e) => e.key || "";
function z(e) {
  const n = [];
  return r.Children.forEach(e, (t) => {
    (0, r.isValidElement)(t) && n.push(t);
  }), n;
}
var te = ({ children: e, custom: n, initial: t = !0, onExitComplete: u, presenceAffectsLayout: c = !0, mode: s = "sync", propagate: o = !1, anchorX: h = "left", anchorY: R = "top", root: v }) => {
  const [l, E] = U(o), f = (0, r.useMemo)(() => z(e), [e]), a = o && !l ? [] : f.map(b), p = (0, r.useRef)(!0), m = (0, r.useRef)(f), x = I(() => /* @__PURE__ */ new Map()), M = (0, r.useRef)(/* @__PURE__ */ new Set()), [_, j] = (0, r.useState)(f), [C, g] = (0, r.useState)(f);
  D(() => {
    p.current = !1, m.current = f;
    for (let d = 0; d < C.length; d++) {
      const i = b(C[d]);
      a.includes(i) ? (x.delete(i), M.current.delete(i)) : x.get(i) !== !0 && x.set(i, !1);
    }
  }, [
    C,
    a.length,
    a.join("-")
  ]);
  const y = [];
  if (f !== _) {
    let d = [...f];
    for (let i = 0; i < C.length; i++) {
      const w = C[i], P = b(w);
      a.includes(P) || (d.splice(i, 0, w), y.push(w));
    }
    return s === "wait" && y.length && (d = y), g(z(d)), j(f), null;
  }
  const { forceRender: T } = (0, r.useContext)(W);
  return (0, $.jsx)($.Fragment, { children: C.map((d) => {
    const i = b(d), w = o && !l ? !1 : f === C || a.includes(i), P = () => {
      if (M.current.has(i)) return;
      if (x.has(i))
        M.current.add(i), x.set(i, !0);
      else return;
      let k = !0;
      x.forEach((F) => {
        F || (k = !1);
      }), k && (T?.(), g(m.current), o && E?.(), u && u());
    };
    return (0, $.jsx)(O, {
      isPresent: w,
      initial: !p.current || t ? void 0 : !1,
      custom: n,
      presenceAffectsLayout: c,
      mode: s,
      root: v,
      onExitComplete: w ? void 0 : P,
      anchorX: h,
      anchorY: R,
      children: d
    }, i);
  }) });
};
export {
  te as t
};

//# sourceMappingURL=AnimatePresence.js.map