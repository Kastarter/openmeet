import { _ as Jt, a as Ne, c as ge, d as V, f as ne, h as Ye, i as ht, l as q, n as Kt, o as Pe, p as Oe, r as G, s as Ie, t as J, u as Et, v as Xe, y as Ct } from "./floating-ui.utils.dom.js";
import { n as Gt, t as le } from "./useIsoLayoutEffect.js";
import { d as Qt, i as Zt, t as en } from "./useRenderElement.js";
import { D as tn, E as nn, N as on, o as sn, r as rn, x as cn } from "./popupStateMapping.js";
import { t as ve } from "./useValueAsRef.js";
import { t as _e } from "./owner.js";
import { C as z, D as ln, E as Se, S as X, T as Ee, _ as Pt, b as Mt, c as ze, d as Re, f as fe, g as an, h as Dt, l as j, m as fn, p as Tt, u as K, v as un, w as he, x as N, y as dn } from "./composite.js";
import { n as mn } from "./useBaseUiId.js";
import { n as gn } from "./DirectionContext.js";
import * as R from "react";
import { useLayoutEffect as hn } from "react";
import * as pn from "react-dom";
function pt(e, t, i) {
  let { reference: n, floating: o } = e;
  const s = X(t), r = Tt(t), c = Dt(r), a = N(t), u = s === "y", l = n.x + n.width / 2 - o.width / 2, f = n.y + n.height / 2 - o.height / 2, d = n[c] / 2 - o[c] / 2;
  let g;
  switch (a) {
    case "top":
      g = {
        x: l,
        y: n.y - o.height
      };
      break;
    case "bottom":
      g = {
        x: l,
        y: n.y + n.height
      };
      break;
    case "right":
      g = {
        x: n.x + n.width,
        y: f
      };
      break;
    case "left":
      g = {
        x: n.x - o.width,
        y: f
      };
      break;
    default:
      g = {
        x: n.x,
        y: n.y
      };
  }
  switch (fe(t)) {
    case "start":
      g[r] -= d * (i && u ? -1 : 1);
      break;
    case "end":
      g[r] += d * (i && u ? -1 : 1);
      break;
  }
  return g;
}
async function xn(e, t) {
  var i;
  t === void 0 && (t = {});
  const { x: n, y: o, platform: s, rects: r, elements: c, strategy: a } = e, { boundary: u = "clippingAncestors", rootBoundary: l = "viewport", elementContext: f = "floating", altBoundary: d = !1, padding: g = 0 } = K(t, e), h = Mt(g), m = c[d ? f === "floating" ? "reference" : "floating" : f], w = Ee(await s.getClippingRect({
    element: (i = await (s.isElement == null ? void 0 : s.isElement(m))) == null || i ? m : m.contextElement || await (s.getDocumentElement == null ? void 0 : s.getDocumentElement(c.floating)),
    boundary: u,
    rootBoundary: l,
    strategy: a
  })), x = f === "floating" ? {
    x: n,
    y: o,
    width: r.floating.width,
    height: r.floating.height
  } : r.reference, v = await (s.getOffsetParent == null ? void 0 : s.getOffsetParent(c.floating)), p = await (s.isElement == null ? void 0 : s.isElement(v)) ? await (s.getScale == null ? void 0 : s.getScale(v)) || {
    x: 1,
    y: 1
  } : {
    x: 1,
    y: 1
  }, y = Ee(s.convertOffsetParentRelativeRectToViewportRelativeRect ? await s.convertOffsetParentRelativeRectToViewportRelativeRect({
    elements: c,
    rect: x,
    offsetParent: v,
    strategy: a
  }) : x);
  return {
    top: (w.top - y.top + h.top) / p.y,
    bottom: (y.bottom - w.bottom + h.bottom) / p.y,
    left: (w.left - y.left + h.left) / p.x,
    right: (y.right - w.right + h.right) / p.x
  };
}
var wn = 50, yn = async (e, t, i) => {
  const { placement: n = "bottom", strategy: o = "absolute", middleware: s = [], platform: r } = i, c = r.detectOverflow ? r : {
    ...r,
    detectOverflow: xn
  }, a = await (r.isRTL == null ? void 0 : r.isRTL(t));
  let u = await r.getElementRects({
    reference: e,
    floating: t,
    strategy: o
  }), { x: l, y: f } = pt(u, n, a), d = n, g = 0;
  const h = {};
  for (let m = 0; m < s.length; m++) {
    const w = s[m];
    if (!w) continue;
    const { name: x, fn: v } = w, { x: p, y, data: E, reset: A } = await v({
      x: l,
      y: f,
      initialPlacement: n,
      placement: d,
      strategy: o,
      middlewareData: h,
      rects: u,
      platform: c,
      elements: {
        reference: e,
        floating: t
      }
    });
    l = p ?? l, f = y ?? f, h[x] = {
      ...h[x],
      ...E
    }, A && g < wn && (g++, typeof A == "object" && (A.placement && (d = A.placement), A.rects && (u = A.rects === !0 ? await r.getElementRects({
      reference: e,
      floating: t,
      strategy: o
    }) : A.rects), { x: l, y: f } = pt(u, d, a)), m = -1);
  }
  return {
    x: l,
    y: f,
    placement: d,
    strategy: o,
    middlewareData: h
  };
}, vn = function(e) {
  return e === void 0 && (e = {}), {
    name: "flip",
    options: e,
    async fn(t) {
      var i, n;
      const { placement: o, middlewareData: s, rects: r, initialPlacement: c, platform: a, elements: u } = t, { mainAxis: l = !0, crossAxis: f = !0, fallbackPlacements: d, fallbackStrategy: g = "bestFit", fallbackAxisSideDirection: h = "none", flipAlignment: m = !0, ...w } = K(e, t);
      if ((i = s.arrow) != null && i.alignmentOffset) return {};
      const x = N(o), v = X(c), p = N(c) === c, y = await (a.isRTL == null ? void 0 : a.isRTL(u.floating)), E = d || (p || !m ? [dn(c)] : an(c)), A = h !== "none";
      !d && A && E.push(...un(c, m, h, y));
      const F = [c, ...E], C = await a.detectOverflow(t, w), L = [];
      let T = ((n = s.flip) == null ? void 0 : n.overflows) || [];
      if (l && L.push(C[x]), f) {
        const k = fn(o, r, y);
        L.push(C[k[0]], C[k[1]]);
      }
      if (T = [...T, {
        placement: o,
        overflows: L
      }], !L.every((k) => k <= 0)) {
        var $, O;
        const k = ((($ = s.flip) == null ? void 0 : $.index) || 0) + 1, B = F[k];
        if (B && (!(f === "alignment" && v !== X(B)) || T.every((W) => X(W.placement) === v ? W.overflows[0] > 0 : !0)))
          return {
            data: {
              index: k,
              overflows: T
            },
            reset: { placement: B }
          };
        let D = (O = T.filter((W) => W.overflows[0] <= 0).sort((W, S) => W.overflows[1] - S.overflows[1])[0]) == null ? void 0 : O.placement;
        if (!D) switch (g) {
          case "bestFit": {
            var M;
            const W = (M = T.filter((S) => {
              if (A) {
                const b = X(S.placement);
                return b === v || b === "y";
              }
              return !0;
            }).map((S) => [S.placement, S.overflows.filter((b) => b > 0).reduce((b, H) => b + H, 0)]).sort((S, b) => S[1] - b[1])[0]) == null ? void 0 : M[0];
            W && (D = W);
            break;
          }
          case "initialPlacement":
            D = c;
            break;
        }
        if (o !== D) return { reset: { placement: D } };
      }
      return {};
    }
  };
};
function xt(e, t) {
  return {
    top: e.top - t.height,
    right: e.right - t.width,
    bottom: e.bottom - t.height,
    left: e.left - t.width
  };
}
function wt(e) {
  return ln.some((t) => e[t] >= 0);
}
var Rn = function(e) {
  return e === void 0 && (e = {}), {
    name: "hide",
    options: e,
    async fn(t) {
      const { rects: i, platform: n } = t, { strategy: o = "referenceHidden", ...s } = K(e, t);
      switch (o) {
        case "referenceHidden": {
          const r = xt(await n.detectOverflow(t, {
            ...s,
            elementContext: "reference"
          }), i.reference);
          return { data: {
            referenceHiddenOffsets: r,
            referenceHidden: wt(r)
          } };
        }
        case "escaped": {
          const r = xt(await n.detectOverflow(t, {
            ...s,
            altBoundary: !0
          }), i.floating);
          return { data: {
            escapedOffsets: r,
            escaped: wt(r)
          } };
        }
        default:
          return {};
      }
    }
  };
}, Lt = /* @__PURE__ */ new Set(["left", "top"]);
async function bn(e, t) {
  const { placement: i, platform: n, elements: o } = e, s = await (n.isRTL == null ? void 0 : n.isRTL(o.floating)), r = N(i), c = fe(i), a = X(i) === "y", u = Lt.has(r) ? -1 : 1, l = s && a ? -1 : 1, f = K(t, e);
  let { mainAxis: d, crossAxis: g, alignmentAxis: h } = typeof f == "number" ? {
    mainAxis: f,
    crossAxis: 0,
    alignmentAxis: null
  } : {
    mainAxis: f.mainAxis || 0,
    crossAxis: f.crossAxis || 0,
    alignmentAxis: f.alignmentAxis
  };
  return c && typeof h == "number" && (g = c === "end" ? h * -1 : h), a ? {
    x: g * l,
    y: d * u
  } : {
    x: d * u,
    y: g * l
  };
}
var An = function(e) {
  return e === void 0 && (e = 0), {
    name: "offset",
    options: e,
    async fn(t) {
      var i, n;
      const { x: o, y: s, placement: r, middlewareData: c } = t, a = await bn(t, e);
      return r === ((i = c.offset) == null ? void 0 : i.placement) && (n = c.arrow) != null && n.alignmentOffset ? {} : {
        x: o + a.x,
        y: s + a.y,
        data: {
          ...a,
          placement: r
        }
      };
    }
  };
}, On = function(e) {
  return e === void 0 && (e = {}), {
    name: "shift",
    options: e,
    async fn(t) {
      const { x: i, y: n, placement: o, platform: s } = t, { mainAxis: r = !0, crossAxis: c = !1, limiter: a = { fn: (x) => {
        let { x: v, y: p } = x;
        return {
          x: v,
          y: p
        };
      } }, ...u } = K(e, t), l = {
        x: i,
        y: n
      }, f = await s.detectOverflow(t, u), d = X(N(o)), g = Pt(d);
      let h = l[g], m = l[d];
      if (r) {
        const x = g === "y" ? "top" : "left", v = g === "y" ? "bottom" : "right", p = h + f[x], y = h - f[v];
        h = ze(p, h, y);
      }
      if (c) {
        const x = d === "y" ? "top" : "left", v = d === "y" ? "bottom" : "right", p = m + f[x], y = m - f[v];
        m = ze(p, m, y);
      }
      const w = a.fn({
        ...t,
        [g]: h,
        [d]: m
      });
      return {
        ...w,
        data: {
          x: w.x - i,
          y: w.y - n,
          enabled: {
            [g]: r,
            [d]: c
          }
        }
      };
    }
  };
}, Sn = function(e) {
  return e === void 0 && (e = {}), {
    options: e,
    fn(t) {
      const { x: i, y: n, placement: o, rects: s, middlewareData: r } = t, { offset: c = 0, mainAxis: a = !0, crossAxis: u = !0 } = K(e, t), l = {
        x: i,
        y: n
      }, f = X(o), d = Pt(f);
      let g = l[d], h = l[f];
      const m = K(c, t), w = typeof m == "number" ? {
        mainAxis: m,
        crossAxis: 0
      } : {
        mainAxis: 0,
        crossAxis: 0,
        ...m
      };
      if (a) {
        const p = d === "y" ? "height" : "width", y = s.reference[d] - s.floating[p] + w.mainAxis, E = s.reference[d] + s.reference[p] - w.mainAxis;
        g < y ? g = y : g > E && (g = E);
      }
      if (u) {
        var x, v;
        const p = d === "y" ? "width" : "height", y = Lt.has(N(o)), E = s.reference[f] - s.floating[p] + (y && ((x = r.offset) == null ? void 0 : x[f]) || 0) + (y ? 0 : w.crossAxis), A = s.reference[f] + s.reference[p] + (y ? 0 : ((v = r.offset) == null ? void 0 : v[f]) || 0) - (y ? w.crossAxis : 0);
        h < E ? h = E : h > A && (h = A);
      }
      return {
        [d]: g,
        [f]: h
      };
    }
  };
}, En = function(e) {
  return e === void 0 && (e = {}), {
    name: "size",
    options: e,
    async fn(t) {
      var i, n;
      const { placement: o, rects: s, platform: r, elements: c } = t, { apply: a = () => {
      }, ...u } = K(e, t), l = await r.detectOverflow(t, u), f = N(o), d = fe(o), g = X(o) === "y", { width: h, height: m } = s.floating;
      let w, x;
      f === "top" || f === "bottom" ? (w = f, x = d === (await (r.isRTL == null ? void 0 : r.isRTL(c.floating)) ? "start" : "end") ? "left" : "right") : (x = f, w = d === "end" ? "top" : "bottom");
      const v = m - l.top - l.bottom, p = h - l.left - l.right, y = he(m - l[w], v), E = he(h - l[x], p), A = !t.middlewareData.shift;
      let F = y, C = E;
      if ((i = t.middlewareData.shift) != null && i.enabled.x && (C = p), (n = t.middlewareData.shift) != null && n.enabled.y && (F = v), A && !d) {
        const T = z(l.left, 0), $ = z(l.right, 0), O = z(l.top, 0), M = z(l.bottom, 0);
        g ? C = h - 2 * (T !== 0 || $ !== 0 ? T + $ : z(l.left, l.right)) : F = m - 2 * (O !== 0 || M !== 0 ? O + M : z(l.top, l.bottom));
      }
      await a({
        ...t,
        availableWidth: C,
        availableHeight: F
      });
      const L = await r.getDimensions(c.floating);
      return h !== L.width || m !== L.height ? { reset: { rects: !0 } } : {};
    }
  };
};
function Ft(e) {
  const t = J(e);
  let i = parseFloat(t.width) || 0, n = parseFloat(t.height) || 0;
  const o = ne(e), s = o ? e.offsetWidth : i, r = o ? e.offsetHeight : n, c = Se(i) !== s || Se(n) !== r;
  return c && (i = s, n = r), {
    width: i,
    height: n,
    $: c
  };
}
function je(e) {
  return V(e) ? e : e.contextElement;
}
function ae(e) {
  const t = je(e);
  if (!ne(t)) return j(1);
  const i = t.getBoundingClientRect(), { width: n, height: o, $: s } = Ft(t);
  let r = (s ? Se(i.width) : i.width) / n, c = (s ? Se(i.height) : i.height) / o;
  return (!r || !Number.isFinite(r)) && (r = 1), (!c || !Number.isFinite(c)) && (c = 1), {
    x: r,
    y: c
  };
}
var Cn = /* @__PURE__ */ j(0);
function $t(e) {
  const t = q(e);
  return !Ct() || !t.visualViewport ? Cn : {
    x: t.visualViewport.offsetLeft,
    y: t.visualViewport.offsetTop
  };
}
function Pn(e, t, i) {
  return t === void 0 && (t = !1), !i || t && i !== q(e) ? !1 : t;
}
function te(e, t, i, n) {
  t === void 0 && (t = !1), i === void 0 && (i = !1);
  const o = e.getBoundingClientRect(), s = je(e);
  let r = j(1);
  t && (n ? V(n) && (r = ae(n)) : r = ae(e));
  const c = Pn(s, i, n) ? $t(s) : j(0);
  let a = (o.left + c.x) / r.x, u = (o.top + c.y) / r.y, l = o.width / r.x, f = o.height / r.y;
  if (s) {
    const d = q(s), g = n && V(n) ? q(n) : n;
    let h = d, m = ht(h);
    for (; m && n && g !== h; ) {
      const w = ae(m), x = m.getBoundingClientRect(), v = J(m), p = x.left + (m.clientLeft + parseFloat(v.paddingLeft)) * w.x, y = x.top + (m.clientTop + parseFloat(v.paddingTop)) * w.y;
      a *= w.x, u *= w.y, l *= w.x, f *= w.y, a += p, u += y, h = q(m), m = ht(h);
    }
  }
  return Ee({
    width: l,
    height: f,
    x: a,
    y: u
  });
}
function Me(e, t) {
  const i = Pe(e).scrollLeft;
  return t ? t.left + i : te(G(e)).left + i;
}
function kt(e, t) {
  const i = e.getBoundingClientRect();
  return {
    x: i.left + t.scrollLeft - Me(e, i),
    y: i.top + t.scrollTop
  };
}
function Mn(e) {
  let { elements: t, rect: i, offsetParent: n, strategy: o } = e;
  const s = o === "fixed", r = G(n), c = t ? Xe(t.floating) : !1;
  if (n === r || c && s) return i;
  let a = {
    scrollLeft: 0,
    scrollTop: 0
  }, u = j(1);
  const l = j(0), f = ne(n);
  if ((f || !f && !s) && ((Ne(n) !== "body" || Ye(r)) && (a = Pe(n)), f)) {
    const g = te(n);
    u = ae(n), l.x = g.x + n.clientLeft, l.y = g.y + n.clientTop;
  }
  const d = r && !f && !s ? kt(r, a) : j(0);
  return {
    width: i.width * u.x,
    height: i.height * u.y,
    x: i.x * u.x - a.scrollLeft * u.x + l.x + d.x,
    y: i.y * u.y - a.scrollTop * u.y + l.y + d.y
  };
}
function Dn(e) {
  return Array.from(e.getClientRects());
}
function Tn(e) {
  const t = G(e), i = Pe(e), n = e.ownerDocument.body, o = z(t.scrollWidth, t.clientWidth, n.scrollWidth, n.clientWidth), s = z(t.scrollHeight, t.clientHeight, n.scrollHeight, n.clientHeight);
  let r = -i.scrollLeft + Me(e);
  const c = -i.scrollTop;
  return J(n).direction === "rtl" && (r += z(t.clientWidth, n.clientWidth) - o), {
    width: o,
    height: s,
    x: r,
    y: c
  };
}
var yt = 25;
function Ln(e, t) {
  const i = q(e), n = G(e), o = i.visualViewport;
  let s = n.clientWidth, r = n.clientHeight, c = 0, a = 0;
  if (o) {
    s = o.width, r = o.height;
    const l = Ct();
    (!l || l && t === "fixed") && (c = o.offsetLeft, a = o.offsetTop);
  }
  const u = Me(n);
  if (u <= 0) {
    const l = n.ownerDocument, f = l.body, d = getComputedStyle(f), g = l.compatMode === "CSS1Compat" && parseFloat(d.marginLeft) + parseFloat(d.marginRight) || 0, h = Math.abs(n.clientWidth - f.clientWidth - g);
    h <= yt && (s -= h);
  } else u <= yt && (s += u);
  return {
    width: s,
    height: r,
    x: c,
    y: a
  };
}
function Fn(e, t) {
  const i = te(e, !0, t === "fixed"), n = i.top + e.clientTop, o = i.left + e.clientLeft, s = ne(e) ? ae(e) : j(1);
  return {
    width: e.clientWidth * s.x,
    height: e.clientHeight * s.y,
    x: o * s.x,
    y: n * s.y
  };
}
function vt(e, t, i) {
  let n;
  if (t === "viewport") n = Ln(e, i);
  else if (t === "document") n = Tn(G(e));
  else if (V(t)) n = Fn(t, i);
  else {
    const o = $t(e);
    n = {
      x: t.x - o.x,
      y: t.y - o.y,
      width: t.width,
      height: t.height
    };
  }
  return Ee(n);
}
function Wt(e, t) {
  const i = ge(e);
  return i === t || !V(i) || Oe(i) ? !1 : J(i).position === "fixed" || Wt(i, t);
}
function $n(e, t) {
  const i = t.get(e);
  if (i) return i;
  let n = Ie(e, [], !1).filter((c) => V(c) && Ne(c) !== "body"), o = null;
  const s = J(e).position === "fixed";
  let r = s ? ge(e) : e;
  for (; V(r) && !Oe(r); ) {
    const c = J(r), a = Et(r);
    !a && c.position === "fixed" && (o = null), (s ? !a && !o : !a && c.position === "static" && o && (o.position === "absolute" || o.position === "fixed") || Ye(r) && !a && Wt(e, r)) ? n = n.filter((u) => u !== r) : o = c, r = ge(r);
  }
  return t.set(e, n), n;
}
function kn(e) {
  let { element: t, boundary: i, rootBoundary: n, strategy: o } = e;
  const s = [...i === "clippingAncestors" ? Xe(t) ? [] : $n(t, this._c) : [].concat(i), n], r = vt(t, s[0], o);
  let c = r.top, a = r.right, u = r.bottom, l = r.left;
  for (let f = 1; f < s.length; f++) {
    const d = vt(t, s[f], o);
    c = z(d.top, c), a = he(d.right, a), u = he(d.bottom, u), l = z(d.left, l);
  }
  return {
    width: a - l,
    height: u - c,
    x: l,
    y: c
  };
}
function Wn(e) {
  const { width: t, height: i } = Ft(e);
  return {
    width: t,
    height: i
  };
}
function Hn(e, t, i) {
  const n = ne(t), o = G(t), s = i === "fixed", r = te(e, !0, s, t);
  let c = {
    scrollLeft: 0,
    scrollTop: 0
  };
  const a = j(0);
  function u() {
    a.x = Me(o);
  }
  if (n || !n && !s)
    if ((Ne(t) !== "body" || Ye(o)) && (c = Pe(t)), n) {
      const f = te(t, !0, s, t);
      a.x = f.x + t.clientLeft, a.y = f.y + t.clientTop;
    } else o && u();
  s && !n && o && u();
  const l = o && !n && !s ? kt(o, c) : j(0);
  return {
    x: r.left + c.scrollLeft - a.x - l.x,
    y: r.top + c.scrollTop - a.y - l.y,
    width: r.width,
    height: r.height
  };
}
function Be(e) {
  return J(e).position === "static";
}
function Rt(e, t) {
  if (!ne(e) || J(e).position === "fixed") return null;
  if (t) return t(e);
  let i = e.offsetParent;
  return G(e) === i && (i = i.ownerDocument.body), i;
}
function Ht(e, t) {
  const i = q(e);
  if (Xe(e)) return i;
  if (!ne(e)) {
    let o = ge(e);
    for (; o && !Oe(o); ) {
      if (V(o) && !Be(o)) return o;
      o = ge(o);
    }
    return i;
  }
  let n = Rt(e, t);
  for (; n && Jt(n) && Be(n); ) n = Rt(n, t);
  return n && Oe(n) && Be(n) && !Et(n) ? i : n || Kt(e) || i;
}
var Bn = async function(e) {
  const t = this.getOffsetParent || Ht, i = this.getDimensions, n = await i(e.floating);
  return {
    reference: Hn(e.reference, await t(e.floating), e.strategy),
    floating: {
      x: 0,
      y: 0,
      width: n.width,
      height: n.height
    }
  };
};
function Vn(e) {
  return J(e).direction === "rtl";
}
var In = {
  convertOffsetParentRelativeRectToViewportRelativeRect: Mn,
  getDocumentElement: G,
  getClippingRect: kn,
  getOffsetParent: Ht,
  getElementRects: Bn,
  getClientRects: Dn,
  getDimensions: Wn,
  getScale: ae,
  isElement: V,
  isRTL: Vn
};
function Bt(e, t) {
  return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function _n(e, t) {
  let i = null, n;
  const o = G(e);
  function s() {
    var c;
    clearTimeout(n), (c = i) == null || c.disconnect(), i = null;
  }
  function r(c, a) {
    c === void 0 && (c = !1), a === void 0 && (a = 1), s();
    const u = e.getBoundingClientRect(), { left: l, top: f, width: d, height: g } = u;
    if (c || t(), !d || !g) return;
    const h = Re(f), m = Re(o.clientWidth - (l + d)), w = Re(o.clientHeight - (f + g)), x = Re(l), v = {
      rootMargin: -h + "px " + -m + "px " + -w + "px " + -x + "px",
      threshold: z(0, he(1, a)) || 1
    };
    let p = !0;
    function y(E) {
      const A = E[0].intersectionRatio;
      if (A !== a) {
        if (!p) return r();
        A ? r(!1, A) : n = setTimeout(() => {
          r(!1, 1e-7);
        }, 1e3);
      }
      A === 1 && !Bt(u, e.getBoundingClientRect()) && r(), p = !1;
    }
    try {
      i = new IntersectionObserver(y, {
        ...v,
        root: o.ownerDocument
      });
    } catch {
      i = new IntersectionObserver(y, v);
    }
    i.observe(e);
  }
  return r(!0), s;
}
function bt(e, t, i, n) {
  n === void 0 && (n = {});
  const { ancestorScroll: o = !0, ancestorResize: s = !0, elementResize: r = typeof ResizeObserver == "function", layoutShift: c = typeof IntersectionObserver == "function", animationFrame: a = !1 } = n, u = je(e), l = o || s ? [...u ? Ie(u) : [], ...t ? Ie(t) : []] : [];
  l.forEach((x) => {
    o && x.addEventListener("scroll", i, { passive: !0 }), s && x.addEventListener("resize", i);
  });
  const f = u && c ? _n(u, i) : null;
  let d = -1, g = null;
  r && (g = new ResizeObserver((x) => {
    let [v] = x;
    v && v.target === u && g && t && (g.unobserve(t), cancelAnimationFrame(d), d = requestAnimationFrame(() => {
      var p;
      (p = g) == null || p.observe(t);
    })), i();
  }), u && !a && g.observe(u), t && g.observe(t));
  let h, m = a ? te(e) : null;
  a && w();
  function w() {
    const x = te(e);
    m && !Bt(m, x) && i(), m = x, h = requestAnimationFrame(w);
  }
  return i(), () => {
    var x;
    l.forEach((v) => {
      o && v.removeEventListener("scroll", i), s && v.removeEventListener("resize", i);
    }), f?.(), (x = g) == null || x.disconnect(), g = null, a && cancelAnimationFrame(h);
  };
}
var zn = An, Nn = On, Yn = vn, Xn = En, jn = Rn, Un = Sn, qn = (e, t, i) => {
  const n = /* @__PURE__ */ new Map(), o = {
    platform: In,
    ...i
  }, s = {
    ...o.platform,
    _c: n
  };
  return yn(e, t, {
    ...o,
    platform: s
  });
}, be = typeof document < "u" ? hn : function() {
};
function Ce(e, t) {
  if (e === t) return !0;
  if (typeof e != typeof t) return !1;
  if (typeof e == "function" && e.toString() === t.toString()) return !0;
  let i, n, o;
  if (e && t && typeof e == "object") {
    if (Array.isArray(e)) {
      if (i = e.length, i !== t.length) return !1;
      for (n = i; n-- !== 0; ) if (!Ce(e[n], t[n])) return !1;
      return !0;
    }
    if (o = Object.keys(e), i = o.length, i !== Object.keys(t).length) return !1;
    for (n = i; n-- !== 0; ) if (!{}.hasOwnProperty.call(t, o[n])) return !1;
    for (n = i; n-- !== 0; ) {
      const s = o[n];
      if (!(s === "_owner" && e.$$typeof) && !Ce(e[s], t[s]))
        return !1;
    }
    return !0;
  }
  return e !== e && t !== t;
}
function Vt(e) {
  return typeof window > "u" ? 1 : (e.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function At(e, t) {
  const i = Vt(e);
  return Math.round(t * i) / i;
}
function Ve(e) {
  const t = R.useRef(e);
  return be(() => {
    t.current = e;
  }), t;
}
function Jn(e) {
  e === void 0 && (e = {});
  const { placement: t = "bottom", strategy: i = "absolute", middleware: n = [], platform: o, elements: { reference: s, floating: r } = {}, transform: c = !0, whileElementsMounted: a, open: u } = e, [l, f] = R.useState({
    x: 0,
    y: 0,
    strategy: i,
    placement: t,
    middlewareData: {},
    isPositioned: !1
  }), [d, g] = R.useState(n);
  Ce(d, n) || g(n);
  const [h, m] = R.useState(null), [w, x] = R.useState(null), v = R.useCallback((S) => {
    S !== A.current && (A.current = S, m(S));
  }, []), p = R.useCallback((S) => {
    S !== F.current && (F.current = S, x(S));
  }, []), y = s || h, E = r || w, A = R.useRef(null), F = R.useRef(null), C = R.useRef(l), L = a != null, T = Ve(a), $ = Ve(o), O = Ve(u), M = R.useCallback(() => {
    if (!A.current || !F.current) return;
    const S = {
      placement: t,
      strategy: i,
      middleware: d
    };
    $.current && (S.platform = $.current), qn(A.current, F.current, S).then((b) => {
      const H = {
        ...b,
        isPositioned: O.current !== !1
      };
      k.current && !Ce(C.current, H) && (C.current = H, pn.flushSync(() => {
        f(H);
      }));
    });
  }, [
    d,
    t,
    i,
    $,
    O
  ]);
  be(() => {
    u === !1 && C.current.isPositioned && (C.current.isPositioned = !1, f((S) => ({
      ...S,
      isPositioned: !1
    })));
  }, [u]);
  const k = R.useRef(!1);
  be(() => (k.current = !0, () => {
    k.current = !1;
  }), []), be(() => {
    if (y && (A.current = y), E && (F.current = E), y && E) {
      if (T.current) return T.current(y, E, M);
      M();
    }
  }, [
    y,
    E,
    M,
    T,
    L
  ]);
  const B = R.useMemo(() => ({
    reference: A,
    floating: F,
    setReference: v,
    setFloating: p
  }), [v, p]), D = R.useMemo(() => ({
    reference: y,
    floating: E
  }), [y, E]), W = R.useMemo(() => {
    const S = {
      position: i,
      left: 0,
      top: 0
    };
    if (!D.floating) return S;
    const b = At(D.floating, l.x), H = At(D.floating, l.y);
    return c ? {
      ...S,
      transform: "translate(" + b + "px, " + H + "px)",
      ...Vt(D.floating) >= 1.5 && { willChange: "transform" }
    } : {
      position: i,
      left: b,
      top: H
    };
  }, [
    i,
    c,
    D.floating,
    l.x,
    l.y
  ]);
  return R.useMemo(() => ({
    ...l,
    update: M,
    refs: B,
    elements: D,
    floatingStyles: W
  }), [
    l,
    M,
    B,
    D,
    W
  ]);
}
var Kn = (e, t) => {
  const i = zn(e);
  return {
    name: i.name,
    fn: i.fn,
    options: [e, t]
  };
}, Gn = (e, t) => {
  const i = Nn(e);
  return {
    name: i.name,
    fn: i.fn,
    options: [e, t]
  };
}, Qn = (e, t) => ({
  fn: Un(e).fn,
  options: [e, t]
}), Zn = (e, t) => {
  const i = Yn(e);
  return {
    name: i.name,
    fn: i.fn,
    options: [e, t]
  };
}, ei = (e, t) => {
  const i = Xn(e);
  return {
    name: i.name,
    fn: i.fn,
    options: [e, t]
  };
}, ti = (e, t) => {
  const i = jn(e);
  return {
    name: i.name,
    fn: i.fn,
    options: [e, t]
  };
};
function ni(e) {
  const { open: t = !1, onOpenChange: i, elements: n = {} } = e, o = mn(), s = nn() != null, r = Qt(() => new cn({
    open: t,
    transitionStatus: void 0,
    onOpenChange: i,
    referenceElement: n.reference ?? null,
    floatingElement: n.floating ?? null,
    triggerElements: new sn(),
    floatingId: o,
    syncOnly: !1,
    nested: s
  })).current;
  return le(() => {
    const c = {
      open: t,
      floatingId: o
    };
    n.reference !== void 0 && (c.referenceElement = n.reference, c.domReferenceElement = V(n.reference) ? n.reference : null), n.floating !== void 0 && (c.floatingElement = n.floating), r.update(c);
  }, [
    t,
    o,
    n.reference,
    n.floating,
    r
  ]), r.context.onOpenChange = i, r.context.nested = s, r;
}
function ii(e = {}) {
  const { nodeId: t, externalTree: i } = e, n = ni(e), o = e.rootContext || n, s = o.useState("referenceElement"), r = o.useState("floatingElement"), c = o.useState("domReferenceElement"), a = o.useState("open"), u = o.useState("floatingId"), [l, f] = R.useState(null), [d, g] = R.useState(void 0), [h, m] = R.useState(void 0), w = R.useRef(null), x = tn(i), v = R.useMemo(() => ({
    reference: s,
    floating: r,
    domReference: c
  }), [
    s,
    r,
    c
  ]), p = Jn({
    ...e,
    elements: {
      ...v,
      ...l && { reference: l }
    }
  }), y = V(d) ? d : null, E = h === void 0 ? o.state.floatingElement : h;
  o.useSyncedValue("referenceElement", d ?? null), o.useSyncedValue("domReferenceElement", d === void 0 ? c : y), o.useSyncedValue("floatingElement", E);
  const A = R.useCallback((O) => {
    const M = V(O) ? {
      getBoundingClientRect: () => O.getBoundingClientRect(),
      getClientRects: () => O.getClientRects(),
      contextElement: O
    } : O;
    f(M), p.refs.setReference(M);
  }, [p.refs]), F = R.useCallback((O) => {
    (V(O) || O === null) && (w.current = O, g(O)), (V(p.refs.reference.current) || p.refs.reference.current === null || O !== null && !V(O)) && p.refs.setReference(O);
  }, [p.refs, g]), C = R.useCallback((O) => {
    m(O), p.refs.setFloating(O);
  }, [p.refs]), L = R.useMemo(() => ({
    ...p.refs,
    setReference: F,
    setFloating: C,
    setPositionReference: A,
    domReference: w
  }), [
    p.refs,
    F,
    C,
    A
  ]), T = R.useMemo(() => ({
    ...p.elements,
    domReference: c
  }), [p.elements, c]), $ = R.useMemo(() => ({
    ...p,
    dataRef: o.context.dataRef,
    open: a,
    onOpenChange: o.setOpen,
    events: o.context.events,
    floatingId: u,
    refs: L,
    elements: T,
    nodeId: t,
    rootStore: o
  }), [
    p,
    L,
    T,
    t,
    o,
    a,
    u
  ]);
  return le(() => {
    c && (w.current = c);
  }, [c]), le(() => {
    o.context.dataRef.current.floatingContext = $;
    const O = x?.nodesRef.current.find((M) => M.id === t);
    O && (O.context = $);
  }), R.useMemo(() => ({
    ...p,
    context: $,
    refs: L,
    elements: T,
    rootStore: o
  }), [
    p,
    L,
    T,
    $,
    o
  ]);
}
var oi = (e) => ({
  name: "arrow",
  options: e,
  async fn(t) {
    const { x: i, y: n, placement: o, rects: s, platform: r, elements: c, middlewareData: a } = t, { element: u, padding: l = 0, offsetParent: f = "real" } = K(e, t) || {};
    if (u == null) return {};
    const d = Mt(l), g = {
      x: i,
      y: n
    }, h = Tt(o), m = Dt(h), w = await r.getDimensions(u), x = h === "y", v = x ? "top" : "left", p = x ? "bottom" : "right", y = x ? "clientHeight" : "clientWidth", E = s.reference[m] + s.reference[h] - g[h] - s.floating[m], A = g[h] - s.reference[h], F = f === "real" ? await r.getOffsetParent?.(u) : c.floating;
    let C = c.floating[y] || s.floating[m];
    (!C || !await r.isElement?.(F)) && (C = c.floating[y] || s.floating[m]);
    const L = E / 2 - A / 2, T = C / 2 - w[m] / 2 - 1, $ = Math.min(d[v], T), O = Math.min(d[p], T), M = $, k = C - w[m] - O, B = C / 2 - w[m] / 2 + L, D = ze(M, B, k), W = !a.arrow && fe(o) != null && B !== D && s.reference[m] / 2 - (B < M ? $ : O) - w[m] / 2 < 0, S = W ? B < M ? B - M : B - k : 0;
    return {
      [h]: g[h] + S,
      data: {
        [h]: D,
        centerOffset: B - D - S,
        ...W && { alignmentOffset: S }
      },
      reset: W
    };
  }
}), si = (e, t) => ({
  ...oi(e),
  options: [e, t]
}), ri = ti().fn, ci = {
  name: "hide",
  async fn(e) {
    const { width: t, height: i, x: n, y: o } = e.rects.reference, s = t === 0 && i === 0 && n === 0 && o === 0;
    return { data: { referenceHidden: (await ri(e)).data?.referenceHidden || s } };
  }
}, Ae = {
  sideX: "left",
  sideY: "top"
}, yi = {
  name: "adaptiveOrigin",
  async fn(e) {
    const { x: t, y: i, rects: { floating: n }, elements: { floating: o }, platform: s, strategy: r, placement: c } = e, a = q(o), u = a.getComputedStyle(o);
    if (!(u.transitionDuration !== "0s" && u.transitionDuration !== "")) return {
      x: t,
      y: i,
      data: Ae
    };
    const l = await s.getOffsetParent?.(o);
    let f = {
      width: 0,
      height: 0
    };
    if (r === "fixed" && a?.visualViewport) f = {
      width: a.visualViewport.width,
      height: a.visualViewport.height
    };
    else if (l === a) {
      const x = _e(o);
      f = {
        width: x.documentElement.clientWidth,
        height: x.documentElement.clientHeight
      };
    } else await s.isElement?.(l) && (f = await s.getDimensions(l));
    const d = N(c);
    let g = t, h = i;
    d === "left" && (g = f.width - (t + n.width)), d === "top" && (h = f.height - (i + n.height));
    const m = d === "left" ? "right" : Ae.sideX, w = d === "top" ? "bottom" : Ae.sideY;
    return {
      x: g,
      y: h,
      data: {
        sideX: m,
        sideY: w
      }
    };
  }
};
function It(e, t, i) {
  const n = e === "inline-start" || e === "inline-end";
  return {
    top: "top",
    right: n ? i ? "inline-start" : "inline-end" : "right",
    bottom: "bottom",
    left: n ? i ? "inline-end" : "inline-start" : "left"
  }[t];
}
function Ot(e, t, i) {
  const { rects: n, placement: o } = e;
  return {
    side: It(t, N(o), i),
    align: fe(o) || "center",
    anchor: {
      width: n.reference.width,
      height: n.reference.height
    },
    positioner: {
      width: n.floating.width,
      height: n.floating.height
    }
  };
}
function vi(e) {
  const { anchor: t, positionMethod: i = "absolute", side: n = "bottom", sideOffset: o = 0, align: s = "center", alignOffset: r = 0, collisionBoundary: c, collisionPadding: a = 5, sticky: u = !1, arrowPadding: l = 5, disableAnchorTracking: f = !1, inline: d, keepMounted: g = !1, floatingRootContext: h, mounted: m, collisionAvoidance: w, shiftCrossAxis: x = !1, nodeId: v, adaptiveOrigin: p, lazyFlip: y = !1, externalTree: E } = e, [A, F] = R.useState(null);
  !m && A !== null && F(null);
  const C = w.side || "flip", L = w.align || "flip", T = w.fallbackAxisSide || "end", $ = typeof t == "function" ? t : void 0, O = Gt($), M = $ ? O : t, k = ve(t), B = ve(m), D = gn() === "rtl", W = A || {
    top: "top",
    right: "right",
    bottom: "bottom",
    left: "left",
    "inline-end": D ? "left" : "right",
    "inline-start": D ? "right" : "left"
  }[n], S = s === "center" ? W : `${W}-${s}`;
  let b = a;
  const H = 1, Ue = n === "bottom" ? H : 0, qe = n === "top" ? H : 0, Je = n === "right" ? H : 0, Ke = n === "left" ? H : 0;
  typeof b == "number" ? b = {
    top: b + Ue,
    right: b + Ke,
    bottom: b + qe,
    left: b + Je
  } : b && (b = {
    top: (b.top || 0) + Ue,
    right: (b.right || 0) + Ke,
    bottom: (b.bottom || 0) + qe,
    left: (b.left || 0) + Je
  });
  const pe = {
    boundary: c === "clipping-ancestors" ? "clippingAncestors" : c,
    padding: b
  }, ie = R.useRef(null), De = ve(o), Te = ve(r), _t = typeof o != "function" ? o : 0, zt = typeof r != "function" ? r : 0, oe = [];
  d && oe.push(d), oe.push(Kn((P) => {
    const I = Ot(P, n, D), _ = typeof De.current == "function" ? De.current(I) : De.current, Q = typeof Te.current == "function" ? Te.current(I) : Te.current;
    return {
      mainAxis: _,
      crossAxis: Q,
      alignmentAxis: Q
    };
  }, [
    _t,
    zt,
    D,
    n
  ]));
  const Ge = L === "none" && C !== "shift", Qe = !Ge && (u || x || C === "shift"), Ze = C === "none" ? null : Zn({
    ...pe,
    padding: {
      top: b.top + H,
      right: b.right + H,
      bottom: b.bottom + H,
      left: b.left + H
    },
    mainAxis: !x && C === "flip",
    crossAxis: L === "flip" ? "alignment" : !1,
    fallbackAxisSideDirection: T
  }), et = Ge ? null : Gn((P) => {
    const I = _e(P.elements.floating).documentElement;
    return {
      ...pe,
      rootBoundary: x ? {
        x: 0,
        y: 0,
        width: I.clientWidth,
        height: I.clientHeight
      } : void 0,
      mainAxis: L !== "none",
      crossAxis: Qe,
      limiter: u || x ? void 0 : Qn((_) => {
        if (!ie.current) return {};
        const { width: Q, height: U } = ie.current.getBoundingClientRect(), Y = X(N(_.placement)), ee = Y === "y" ? Q : U, ce = Y === "y" ? b.left + b.right : b.top + b.bottom;
        return { offset: ee / 2 + ce / 2 };
      })
    };
  }, [
    pe,
    u,
    x,
    b,
    L
  ]);
  C === "shift" || L === "shift" || s === "center" ? oe.push(et, Ze) : oe.push(Ze, et), oe.push(ei({
    ...pe,
    apply({ elements: { floating: P }, availableWidth: I, availableHeight: _, rects: Q }) {
      if (!B.current) return;
      const U = P.style;
      U.setProperty("--available-width", `${I}px`), U.setProperty("--available-height", `${_}px`);
      const Y = q(P).devicePixelRatio || 1, { x: ee, y: ce, width: ye, height: $e } = Q.reference, ke = (Math.round((ee + ye) * Y) - Math.round(ee * Y)) / Y, We = (Math.round((ce + $e) * Y) - Math.round(ce * Y)) / Y;
      U.setProperty("--anchor-width", `${ke}px`), U.setProperty("--anchor-height", `${We}px`);
    }
  }), si((P) => ({
    element: ie.current || _e(P.elements.floating).createElement("div"),
    padding: l,
    offsetParent: "floating"
  }), [l]), {
    name: "transformOrigin",
    fn(P) {
      const { elements: I, middlewareData: _, placement: Q, rects: U, y: Y } = P, ee = N(Q), ce = X(ee), ye = ie.current, $e = _.arrow?.x || 0, ke = _.arrow?.y || 0, We = ye?.clientWidth || 0, Nt = ye?.clientHeight || 0, He = $e + We / 2, gt = ke + Nt / 2, Yt = Math.abs(_.shift?.y || 0), Xt = U.reference.height / 2, me = typeof o == "function" ? o(Ot(P, n, D)) : o, jt = Yt > me, Ut = {
        top: `${He}px calc(100% + ${me}px)`,
        bottom: `${He}px ${-me}px`,
        left: `calc(100% + ${me}px) ${gt}px`,
        right: `${-me}px ${gt}px`
      }[ee], qt = `${He}px ${U.reference.y + Xt - Y}px`;
      return I.floating.style.setProperty("--transform-origin", Qe && ce === "y" && jt ? qt : Ut), {};
    }
  }, ci, p), le(() => {
    !m && h && h.update({
      referenceElement: null,
      floatingElement: null,
      domReferenceElement: null,
      positionReference: null
    });
  }, [m, h]);
  const Le = R.useMemo(() => ({
    elementResize: !f && typeof ResizeObserver < "u",
    layoutShift: !f && typeof IntersectionObserver < "u"
  }), [f]), { refs: se, elements: ue, x: tt, y: nt, middlewareData: re, update: xe, placement: it, context: ot, isPositioned: Z, floatingStyles: st } = ii({
    rootContext: h,
    open: g ? m : void 0,
    placement: S,
    middleware: oe,
    strategy: i,
    whileElementsMounted: g ? void 0 : (...P) => bt(...P, Le),
    nodeId: v,
    externalTree: E
  }), { sideX: rt, sideY: ct } = re.adaptiveOrigin || Ae, Fe = Z ? i : "fixed", lt = R.useMemo(() => {
    const P = p ? {
      position: Fe,
      [rt]: tt,
      [ct]: nt
    } : {
      position: Fe,
      ...st
    };
    return Z || (P.opacity = 0), P;
  }, [
    p,
    Fe,
    rt,
    tt,
    ct,
    nt,
    st,
    Z
  ]), we = R.useRef(null);
  le(() => {
    if (!m) return;
    const P = k.current, I = typeof P == "function" ? P() : P, _ = (St(I) ? I.current : I) || null;
    _ !== we.current && (se.setPositionReference(_), we.current = _);
  }, [
    m,
    se,
    M,
    k
  ]), R.useEffect(() => {
    if (!m) return;
    const P = k.current;
    typeof P != "function" && St(P) && P.current !== we.current && (se.setPositionReference(P.current), we.current = P.current);
  }, [
    m,
    se,
    M,
    k
  ]), R.useEffect(() => {
    if (g && m && ue.reference && ue.floating) return bt(ue.reference, ue.floating, xe, Le);
  }, [
    g,
    m,
    ue,
    xe,
    Le
  ]);
  const de = N(it), at = It(n, de, D), ft = fe(it) || "center", ut = !!re.hide?.referenceHidden;
  le(() => {
    y && m && Z && F(de);
  }, [
    y,
    m,
    Z,
    de
  ]);
  const dt = R.useMemo(() => ({
    position: "absolute",
    top: re.arrow?.y,
    left: re.arrow?.x
  }), [re.arrow]), mt = re.arrow?.centerOffset !== 0;
  return R.useMemo(() => ({
    positionerStyles: lt,
    arrowStyles: dt,
    arrowRef: ie,
    arrowUncentered: mt,
    side: at,
    align: ft,
    physicalSide: de,
    anchorHidden: ut,
    refs: se,
    context: ot,
    isPositioned: Z,
    update: xe
  }), [
    lt,
    dt,
    ie,
    mt,
    at,
    ft,
    de,
    ut,
    se,
    ot,
    Z,
    xe
  ]);
}
function St(e) {
  return e != null && "current" in e;
}
function li(e) {
  return e === "starting" ? on : Zt;
}
function Ri(e, t, { styles: i, transitionStatus: n, props: o, refs: s, hidden: r, inert: c = !1 }) {
  const a = { ...i };
  return c && (a.pointerEvents = "none"), en("div", e, {
    state: t,
    ref: s,
    props: [
      {
        role: "presentation",
        hidden: r,
        style: a
      },
      li(n),
      o
    ],
    stateAttributesMapping: rn
  });
}
export {
  ni as a,
  yi as i,
  li as n,
  In as o,
  vi as r,
  Ri as t
};

//# sourceMappingURL=usePositioner.js.map