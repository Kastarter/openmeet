import { t as F } from "./floating-ui.utils.dom.js";
import { n as x, r as v, t as C } from "./shared.js";
import { s as I } from "./constants.js";
var L = /^i(os$|p)/.test(C) || C === "macintel" && v > 1, $ = "android", p = C === $ || x.includes($), tt = !L && C.startsWith("mac"), kt = C.startsWith("win"), Ot = !p && /^(linux|chrome os)/.test(C), Ct = tt || L;
function W(t) {
  t.preventDefault(), t.stopPropagation();
}
function Mt(t) {
  return "nativeEvent" in t;
}
function Et(t) {
  return t.pointerType === "" && t.isTrusted ? !0 : p && t.pointerType ? t.type === "click" && t.buttons === 1 : t.detail === 0 && !t.pointerType;
}
function Tt(t) {
  return I ? !1 : !p && t.width === 0 && t.height === 0 || p && t.width === 1 && t.height === 1 && t.pressure === 0 && t.detail === 0 && t.pointerType === "mouse" || t.width < 1 && t.height < 1 && t.pressure === 0 && t.detail === 0 && t.pointerType === "touch";
}
function pt(t, i) {
  const a = ["mouse", "pen"];
  return i || a.push("", void 0), a.includes(t);
}
function Dt(t) {
  const i = t.type;
  return i === "click" || i === "mousedown" || i === "keydown" || i === "keyup";
}
var St = [
  "top",
  "right",
  "bottom",
  "left"
], it = Math.min, rt = Math.max, Vt = Math.round, N = Math.floor, Wt = (t) => ({
  x: t,
  y: t
}), nt = {
  left: "right",
  right: "left",
  bottom: "top",
  top: "bottom"
};
function Nt(t, i, a) {
  return rt(t, it(i, a));
}
function _t(t, i) {
  return typeof t == "function" ? t(i) : t;
}
function Q(t) {
  return t.split("-")[0];
}
function X(t) {
  return t.split("-")[1];
}
function et(t) {
  return t === "x" ? "y" : "x";
}
function at(t) {
  return t === "y" ? "height" : "width";
}
function ot(t) {
  const i = t[0];
  return i === "t" || i === "b" ? "y" : "x";
}
function ft(t) {
  return et(ot(t));
}
function Gt(t, i, a) {
  a === void 0 && (a = !1);
  const f = X(t), e = ft(t), u = at(e);
  let o = e === "x" ? f === (a ? "end" : "start") ? "right" : "left" : f === "start" ? "bottom" : "top";
  return i.reference[u] > i.floating[u] && (o = G(o)), [o, G(o)];
}
function jt(t) {
  const i = G(t);
  return [
    _(t),
    i,
    _(i)
  ];
}
function _(t) {
  return t.includes("start") ? t.replace("start", "end") : t.replace("end", "start");
}
var q = ["left", "right"], J = ["right", "left"], st = ["top", "bottom"], ut = ["bottom", "top"];
function ct(t, i, a) {
  switch (t) {
    case "top":
    case "bottom":
      return a ? i ? J : q : i ? q : J;
    case "left":
    case "right":
      return i ? st : ut;
    default:
      return [];
  }
}
function Ut(t, i, a, f) {
  const e = X(t);
  let u = ct(Q(t), a === "start", f);
  return e && (u = u.map((o) => o + "-" + e), i && (u = u.concat(u.map(_)))), u;
}
function G(t) {
  const i = Q(t);
  return nt[i] + t.slice(i.length);
}
function lt(t) {
  return {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    ...t
  };
}
function dt(t) {
  return typeof t != "number" ? lt(t) : {
    top: t,
    right: t,
    bottom: t,
    left: t
  };
}
function Bt(t) {
  const { x: i, y: a, width: f, height: e } = t;
  return {
    width: f,
    height: e,
    top: a,
    left: i,
    right: i + f,
    bottom: a + e,
    x: i,
    y: a
  };
}
function T(t, i, a) {
  return Math.floor(t / i) !== a;
}
function K(t, i) {
  return i < 0 || i >= t.length;
}
function Ht(t, i) {
  return A(t.current, { disabledIndices: i });
}
function zt(t, i) {
  return A(t.current, {
    decrement: !0,
    startingIndex: t.current.length,
    disabledIndices: i
  });
}
function A(t, { startingIndex: i = -1, decrement: a = !1, disabledIndices: f, amount: e = 1 } = {}) {
  let u = i;
  do
    u += a ? -e : e;
  while (u >= 0 && u <= t.length - 1 && j(t, u, f));
  return u;
}
function $t(t, { event: i, orientation: a, loopFocus: f, onLoop: e, rtl: u, cols: o, disabledIndices: m, minIndex: U, maxIndex: h, prevIndex: r, stopEvent: D = !1 }) {
  let n = r, b;
  if (i.key === "ArrowUp" ? b = "up" : i.key === "ArrowDown" && (b = "down"), b) {
    const c = [], M = [];
    let d = !1, B = 0;
    {
      let w = null, s = -1;
      t.forEach((y, P) => {
        if (y == null) return;
        B += 1;
        const l = y.closest('[role="row"]');
        l && (d = !0), (l !== w || s === -1) && (w = l, s += 1, c[s] = []), c[s].push(P), M[P] = s;
      });
    }
    let S = !1, V = 0;
    if (d) for (const w of c) {
      const s = w.length;
      s > V && (V = s), s !== o && (S = !0);
    }
    const H = S && B < t.length, g = V || o, Y = (w) => {
      if (!S || r === -1) return;
      const s = M[r];
      if (s == null) return;
      const y = c[s].indexOf(r), P = w === "up" ? -1 : 1;
      for (let l = s + P, R = 0; R < c.length; R += 1, l += P) {
        if (l < 0 || l >= c.length) {
          if (!f || H) return;
          if (l = l < 0 ? c.length - 1 : 0, e) {
            const k = Math.min(y, c[l].length - 1);
            l = M[e(i, r, c[l][k] ?? c[l][0])] ?? l;
          }
        }
        const E = c[l];
        for (let k = Math.min(y, E.length - 1); k >= 0; k -= 1) {
          const O = E[k];
          if (!j(t, O, m)) return O;
        }
      }
    }, Z = (w) => {
      if (!H || r === -1) return;
      const s = r % g, y = w === "up" ? -g : g, P = h - h % g, l = N(h / g) + 1;
      for (let R = r - s + y, E = 0; E < l; E += 1, R += y) {
        if (R < 0 || R > h) {
          if (!f) return;
          R = R < 0 ? P : 0;
        }
        const k = Math.min(R + g - 1, h);
        for (let O = Math.min(R + s, k); O >= R; O -= 1) if (!j(t, O, m)) return O;
      }
    };
    D && W(i);
    const z = Y(b) ?? Z(b);
    if (z !== void 0) n = z;
    else if (r === -1) n = b === "up" ? h : U;
    else if (n = A(t, {
      startingIndex: r,
      amount: g,
      decrement: b === "up",
      disabledIndices: m
    }), f) {
      if (b === "up" && (r - g < U || n < 0)) {
        const w = r % g, s = h % g, y = h - (s - w);
        s === w ? n = h : n = s > w ? y : y - g, e && (n = e(i, r, n));
      }
      b === "down" && r + g > h && (n = A(t, {
        startingIndex: r % g - g,
        amount: g,
        disabledIndices: m
      }), e && (n = e(i, r, n)));
    }
    K(t, n) && (n = r);
  }
  if (a === "both") {
    const c = N(r / o);
    i.key === (u ? "ArrowLeft" : "ArrowRight") && (D && W(i), r % o !== o - 1 ? (n = A(t, {
      startingIndex: r,
      disabledIndices: m
    }), f && T(n, o, c) && (n = A(t, {
      startingIndex: r - r % o - 1,
      disabledIndices: m
    }), e && (n = e(i, r, n)))) : f && (n = A(t, {
      startingIndex: r - r % o - 1,
      disabledIndices: m
    }), e && (n = e(i, r, n))), T(n, o, c) && (n = r)), i.key === (u ? "ArrowRight" : "ArrowLeft") && (D && W(i), r % o !== 0 ? (n = A(t, {
      startingIndex: r,
      decrement: !0,
      disabledIndices: m
    }), f && T(n, o, c) && (n = A(t, {
      startingIndex: r + (o - r % o),
      decrement: !0,
      disabledIndices: m
    }), e && (n = e(i, r, n)))) : f && (n = A(t, {
      startingIndex: r + (o - r % o),
      decrement: !0,
      disabledIndices: m
    }), e && (n = e(i, r, n))), T(n, o, c) && (n = r));
    const M = N(h / o) === c;
    K(t, n) && (f && M ? (n = i.key === (u ? "ArrowRight" : "ArrowLeft") ? h : A(t, {
      startingIndex: r - r % o - 1,
      disabledIndices: m
    }), e && (n = e(i, r, n))) : n = r);
  }
  return n;
}
function j(t, i, a) {
  if (typeof a == "function" ? a(i) : a?.includes(i) ?? !1) return !0;
  const f = t[i];
  return f ? ht(f) ? !a && (f.hasAttribute("disabled") || f.getAttribute("aria-disabled") === "true") : !0 : !1;
}
function gt(t) {
  return t.visibility === "hidden" || t.visibility === "collapse";
}
function ht(t, i = t ? F(t) : null) {
  return !t || !t.isConnected || !i || gt(i) ? !1 : typeof t.checkVisibility == "function" ? t.checkVisibility() : i.display !== "none" && i.display !== "contents";
}
export {
  Mt as A,
  rt as C,
  St as D,
  Vt as E,
  Ct as F,
  L as I,
  tt as L,
  Tt as M,
  W as N,
  Dt as O,
  p as P,
  ot as S,
  Bt as T,
  et as _,
  ht as a,
  dt as b,
  Nt as c,
  N as d,
  X as f,
  jt as g,
  at as h,
  Ht as i,
  Et as j,
  pt as k,
  Wt as l,
  Gt as m,
  $t as n,
  K as o,
  ft as p,
  zt as r,
  j as s,
  A as t,
  _t as u,
  Ut as v,
  it as w,
  Q as x,
  G as y
};

//# sourceMappingURL=composite.js.map