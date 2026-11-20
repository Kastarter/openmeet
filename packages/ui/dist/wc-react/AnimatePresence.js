import { a as B, i as G, n as V, o as _, r as S } from "./proxy.js";
import { kt as A, t as q } from "./MotionConfigContext.js";
import * as k from "react";
import { Children as J, isValidElement as N, useContext as D, useId as K, useInsertionEffect as O, useMemo as F, useRef as E, useState as T } from "react";
import { Fragment as Q, jsx as b } from "react/jsx-runtime";
function H(e, n) {
  if (typeof e == "function") return e(n);
  e != null && (e.current = n);
}
function X(...e) {
  return (n) => {
    let t = !1;
    const i = e.map((f) => {
      const r = H(f, n);
      return !t && typeof r == "function" && (t = !0), r;
    });
    if (t) return () => {
      for (let f = 0; f < i.length; f++) {
        const r = i[f];
        typeof r == "function" ? r() : H(e[f], null);
      }
    };
  };
}
function Y(...e) {
  return k.useCallback(X(...e), e);
}
var Z = class extends k.Component {
  getSnapshotBeforeUpdate(e) {
    const n = this.props.childRef.current;
    if (S(n) && e.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const t = n.offsetParent, i = S(t) && t.offsetWidth || 0, f = S(t) && t.offsetHeight || 0, r = getComputedStyle(n), o = this.props.sizeRef.current;
      o.height = parseFloat(r.height), o.width = parseFloat(r.width), o.top = n.offsetTop, o.left = n.offsetLeft, o.right = i - o.width - o.left, o.bottom = f - o.height - o.top, o.direction = r.direction;
    }
    return null;
  }
  componentDidUpdate() {
  }
  render() {
    return this.props.children;
  }
};
function ee({ children: e, isPresent: n, anchorX: t, anchorY: i, root: f, pop: r }) {
  const o = K(), d = E(null), x = E({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: R } = D(q), l = Y(d, e.props?.ref ?? e?.ref);
  return O(() => {
    const { width: v, height: c, top: u, left: a, right: h, bottom: g, direction: w } = x.current;
    if (n || r === !1 || !d.current || !v || !c) return;
    const P = w === "rtl", L = t === "left" ? P ? `right: ${h}` : `left: ${a}` : P ? `left: ${a}` : `right: ${h}`, m = i === "bottom" ? `bottom: ${g}` : `top: ${u}`;
    d.current.dataset.motionPopId = o;
    const C = document.createElement("style");
    R && (C.nonce = R);
    const y = f ?? document.head;
    return y.appendChild(C), C.sheet && C.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${v}px !important;
            height: ${c}px !important;
            ${L}px !important;
            ${m}px !important;
          }
        `), () => {
      d.current?.removeAttribute("data-motion-pop-id"), y.contains(C) && y.removeChild(C);
    };
  }, [n]), b(Z, {
    isPresent: n,
    childRef: d,
    sizeRef: x,
    pop: r,
    children: r === !1 ? e : k.cloneElement(e, { ref: l })
  });
}
var te = ({ children: e, initial: n, isPresent: t, onExitComplete: i, custom: f, presenceAffectsLayout: r, mode: o, anchorX: d, anchorY: x, root: R }) => {
  const l = A(ne), v = K();
  let c = !0, u = F(() => (c = !1, {
    id: v,
    initial: n,
    isPresent: t,
    custom: f,
    onExitComplete: (a) => {
      l.set(a, !0);
      for (const h of l.values()) if (!h) return;
      i && i();
    },
    register: (a) => (l.set(a, !1), () => l.delete(a))
  }), [
    t,
    l,
    i
  ]);
  return r && c && (u = { ...u }), F(() => {
    l.forEach((a, h) => l.set(h, !1));
  }, [t]), k.useEffect(() => {
    !t && !l.size && i && i();
  }, [t]), e = b(ee, {
    pop: o === "popLayout",
    isPresent: t,
    anchorX: d,
    anchorY: x,
    root: R,
    children: e
  }), b(G.Provider, {
    value: u,
    children: e
  });
};
function ne() {
  return /* @__PURE__ */ new Map();
}
var M = (e) => e.key || "";
function j(e) {
  const n = [];
  return J.forEach(e, (t) => {
    N(t) && n.push(t);
  }), n;
}
var ce = ({ children: e, custom: n, initial: t = !0, onExitComplete: i, presenceAffectsLayout: f = !0, mode: r = "sync", propagate: o = !1, anchorX: d = "left", anchorY: x = "top", root: R }) => {
  const [l, v] = V(o), c = F(() => j(e), [e]), u = o && !l ? [] : c.map(M), a = E(!0), h = E(c), g = A(() => /* @__PURE__ */ new Map()), w = E(/* @__PURE__ */ new Set()), [P, L] = T(c), [m, C] = T(c);
  B(() => {
    a.current = !1, h.current = c;
    for (let p = 0; p < m.length; p++) {
      const s = M(m[p]);
      u.includes(s) ? (g.delete(s), w.current.delete(s)) : g.get(s) !== !0 && g.set(s, !1);
    }
  }, [
    m,
    u.length,
    u.join("-")
  ]);
  const y = [];
  if (c !== P) {
    let p = [...c];
    for (let s = 0; s < m.length; s++) {
      const $ = m[s], z = M($);
      u.includes(z) || (p.splice(s, 0, $), y.push($));
    }
    return r === "wait" && y.length && (p = y), C(j(p)), L(c), null;
  }
  const { forceRender: U } = D(_);
  return b(Q, { children: m.map((p) => {
    const s = M(p), $ = o && !l ? !1 : c === m || u.includes(s), z = () => {
      if (w.current.has(s)) return;
      if (g.has(s))
        w.current.add(s), g.set(s, !0);
      else return;
      let I = !0;
      g.forEach((W) => {
        W || (I = !1);
      }), I && (U?.(), C(h.current), o && v?.(), i && i());
    };
    return b(te, {
      isPresent: $,
      initial: !a.current || t ? void 0 : !1,
      custom: n,
      presenceAffectsLayout: f,
      mode: r,
      root: R,
      onExitComplete: $ ? void 0 : z,
      anchorX: d,
      anchorY: x,
      children: p
    }, s);
  }) });
};
export {
  ce as t
};

//# sourceMappingURL=AnimatePresence.js.map