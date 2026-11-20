import { a as Et } from "./rolldown-runtime.js";
import { i as Kt, r as Gt } from "./vendor/react.js";
import { _ as Qt, a as Ne, c as ge, d as _, f as ne, h as Ye, i as ht, l as U, n as Zt, o as Pe, p as Se, r as G, s as Ve, t as J, u as Ct, v as Xe, y as Pt } from "./floating-ui.utils.dom.js";
import { n as en, t as le } from "./useIsoLayoutEffect.js";
import { d as tn, i as nn, t as on } from "./useRenderElement.js";
import { D as sn, E as rn, N as cn, o as ln, r as an, x as fn } from "./popupStateMapping.js";
import { t as ve } from "./useValueAsRef.js";
import { t as Ie } from "./owner.js";
import { C as z, D as un, E as Oe, S as X, T as Ee, _ as Mt, b as Dt, c as ze, d as Re, f as fe, g as dn, h as Tt, l as j, m as mn, p as Lt, u as K, v as gn, w as he, x as N, y as hn } from "./composite.js";
import { n as pn } from "./useBaseUiId.js";
import { n as xn } from "./DirectionContext.js";
var R = /* @__PURE__ */ Et(Kt(), 1);
function pt(e, t, i) {
  let { reference: n, floating: o } = e;
  const s = X(t), r = Lt(t), c = Tt(r), a = N(t), u = s === "y", l = n.x + n.width / 2 - o.width / 2, f = n.y + n.height / 2 - o.height / 2, d = n[c] / 2 - o[c] / 2;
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
async function wn(e, t) {
  var i;
  t === void 0 && (t = {});
  const { x: n, y: o, platform: s, rects: r, elements: c, strategy: a } = e, { boundary: u = "clippingAncestors", rootBoundary: l = "viewport", elementContext: f = "floating", altBoundary: d = !1, padding: g = 0 } = K(t, e), h = Dt(g), m = c[d ? f === "floating" ? "reference" : "floating" : f], w = Ee(await s.getClippingRect({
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
var yn = 50, vn = async (e, t, i) => {
  const { placement: n = "bottom", strategy: o = "absolute", middleware: s = [], platform: r } = i, c = r.detectOverflow ? r : {
    ...r,
    detectOverflow: wn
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
    }, A && g < yn && (g++, typeof A == "object" && (A.placement && (d = A.placement), A.rects && (u = A.rects === !0 ? await r.getElementRects({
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
}, Rn = function(e) {
  return e === void 0 && (e = {}), {
    name: "flip",
    options: e,
    async fn(t) {
      var i, n;
      const { placement: o, middlewareData: s, rects: r, initialPlacement: c, platform: a, elements: u } = t, { mainAxis: l = !0, crossAxis: f = !0, fallbackPlacements: d, fallbackStrategy: g = "bestFit", fallbackAxisSideDirection: h = "none", flipAlignment: m = !0, ...w } = K(e, t);
      if ((i = s.arrow) != null && i.alignmentOffset) return {};
      const x = N(o), v = X(c), p = N(c) === c, y = await (a.isRTL == null ? void 0 : a.isRTL(u.floating)), E = d || (p || !m ? [hn(c)] : dn(c)), A = h !== "none";
      !d && A && E.push(...gn(c, m, h, y));
      const F = [c, ...E], C = await a.detectOverflow(t, w), L = [];
      let T = ((n = s.flip) == null ? void 0 : n.overflows) || [];
      if (l && L.push(C[x]), f) {
        const $ = mn(o, r, y);
        L.push(C[$[0]], C[$[1]]);
      }
      if (T = [...T, {
        placement: o,
        overflows: L
      }], !L.every(($) => $ <= 0)) {
        var k, S;
        const $ = (((k = s.flip) == null ? void 0 : k.index) || 0) + 1, B = F[$];
        if (B && (!(f === "alignment" && v !== X(B)) || T.every((W) => X(W.placement) === v ? W.overflows[0] > 0 : !0)))
          return {
            data: {
              index: $,
              overflows: T
            },
            reset: { placement: B }
          };
        let D = (S = T.filter((W) => W.overflows[0] <= 0).sort((W, O) => W.overflows[1] - O.overflows[1])[0]) == null ? void 0 : S.placement;
        if (!D) switch (g) {
          case "bestFit": {
            var M;
            const W = (M = T.filter((O) => {
              if (A) {
                const b = X(O.placement);
                return b === v || b === "y";
              }
              return !0;
            }).map((O) => [O.placement, O.overflows.filter((b) => b > 0).reduce((b, H) => b + H, 0)]).sort((O, b) => O[1] - b[1])[0]) == null ? void 0 : M[0];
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
  return un.some((t) => e[t] >= 0);
}
var bn = function(e) {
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
}, Ft = /* @__PURE__ */ new Set(["left", "top"]);
async function An(e, t) {
  const { placement: i, platform: n, elements: o } = e, s = await (n.isRTL == null ? void 0 : n.isRTL(o.floating)), r = N(i), c = fe(i), a = X(i) === "y", u = Ft.has(r) ? -1 : 1, l = s && a ? -1 : 1, f = K(t, e);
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
var Sn = function(e) {
  return e === void 0 && (e = 0), {
    name: "offset",
    options: e,
    async fn(t) {
      var i, n;
      const { x: o, y: s, placement: r, middlewareData: c } = t, a = await An(t, e);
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
      }, f = await s.detectOverflow(t, u), d = X(N(o)), g = Mt(d);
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
}, En = function(e) {
  return e === void 0 && (e = {}), {
    options: e,
    fn(t) {
      const { x: i, y: n, placement: o, rects: s, middlewareData: r } = t, { offset: c = 0, mainAxis: a = !0, crossAxis: u = !0 } = K(e, t), l = {
        x: i,
        y: n
      }, f = X(o), d = Mt(f);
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
        const p = d === "y" ? "width" : "height", y = Ft.has(N(o)), E = s.reference[f] - s.floating[p] + (y && ((x = r.offset) == null ? void 0 : x[f]) || 0) + (y ? 0 : w.crossAxis), A = s.reference[f] + s.reference[p] + (y ? 0 : ((v = r.offset) == null ? void 0 : v[f]) || 0) - (y ? w.crossAxis : 0);
        h < E ? h = E : h > A && (h = A);
      }
      return {
        [d]: g,
        [f]: h
      };
    }
  };
}, Cn = function(e) {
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
        const T = z(l.left, 0), k = z(l.right, 0), S = z(l.top, 0), M = z(l.bottom, 0);
        g ? C = h - 2 * (T !== 0 || k !== 0 ? T + k : z(l.left, l.right)) : F = m - 2 * (S !== 0 || M !== 0 ? S + M : z(l.top, l.bottom));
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
function kt(e) {
  const t = J(e);
  let i = parseFloat(t.width) || 0, n = parseFloat(t.height) || 0;
  const o = ne(e), s = o ? e.offsetWidth : i, r = o ? e.offsetHeight : n, c = Oe(i) !== s || Oe(n) !== r;
  return c && (i = s, n = r), {
    width: i,
    height: n,
    $: c
  };
}
function je(e) {
  return _(e) ? e : e.contextElement;
}
function ae(e) {
  const t = je(e);
  if (!ne(t)) return j(1);
  const i = t.getBoundingClientRect(), { width: n, height: o, $: s } = kt(t);
  let r = (s ? Oe(i.width) : i.width) / n, c = (s ? Oe(i.height) : i.height) / o;
  return (!r || !Number.isFinite(r)) && (r = 1), (!c || !Number.isFinite(c)) && (c = 1), {
    x: r,
    y: c
  };
}
var Pn = /* @__PURE__ */ j(0);
function $t(e) {
  const t = U(e);
  return !Pt() || !t.visualViewport ? Pn : {
    x: t.visualViewport.offsetLeft,
    y: t.visualViewport.offsetTop
  };
}
function Mn(e, t, i) {
  return t === void 0 && (t = !1), !i || t && i !== U(e) ? !1 : t;
}
function te(e, t, i, n) {
  t === void 0 && (t = !1), i === void 0 && (i = !1);
  const o = e.getBoundingClientRect(), s = je(e);
  let r = j(1);
  t && (n ? _(n) && (r = ae(n)) : r = ae(e));
  const c = Mn(s, i, n) ? $t(s) : j(0);
  let a = (o.left + c.x) / r.x, u = (o.top + c.y) / r.y, l = o.width / r.x, f = o.height / r.y;
  if (s) {
    const d = U(s), g = n && _(n) ? U(n) : n;
    let h = d, m = ht(h);
    for (; m && n && g !== h; ) {
      const w = ae(m), x = m.getBoundingClientRect(), v = J(m), p = x.left + (m.clientLeft + parseFloat(v.paddingLeft)) * w.x, y = x.top + (m.clientTop + parseFloat(v.paddingTop)) * w.y;
      a *= w.x, u *= w.y, l *= w.x, f *= w.y, a += p, u += y, h = U(m), m = ht(h);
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
function Wt(e, t) {
  const i = e.getBoundingClientRect();
  return {
    x: i.left + t.scrollLeft - Me(e, i),
    y: i.top + t.scrollTop
  };
}
function Dn(e) {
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
  const d = r && !f && !s ? Wt(r, a) : j(0);
  return {
    width: i.width * u.x,
    height: i.height * u.y,
    x: i.x * u.x - a.scrollLeft * u.x + l.x + d.x,
    y: i.y * u.y - a.scrollTop * u.y + l.y + d.y
  };
}
function Tn(e) {
  return Array.from(e.getClientRects());
}
function Ln(e) {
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
function Fn(e, t) {
  const i = U(e), n = G(e), o = i.visualViewport;
  let s = n.clientWidth, r = n.clientHeight, c = 0, a = 0;
  if (o) {
    s = o.width, r = o.height;
    const l = Pt();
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
function kn(e, t) {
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
  if (t === "viewport") n = Fn(e, i);
  else if (t === "document") n = Ln(G(e));
  else if (_(t)) n = kn(t, i);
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
function Ht(e, t) {
  const i = ge(e);
  return i === t || !_(i) || Se(i) ? !1 : J(i).position === "fixed" || Ht(i, t);
}
function $n(e, t) {
  const i = t.get(e);
  if (i) return i;
  let n = Ve(e, [], !1).filter((c) => _(c) && Ne(c) !== "body"), o = null;
  const s = J(e).position === "fixed";
  let r = s ? ge(e) : e;
  for (; _(r) && !Se(r); ) {
    const c = J(r), a = Ct(r);
    !a && c.position === "fixed" && (o = null), (s ? !a && !o : !a && c.position === "static" && o && (o.position === "absolute" || o.position === "fixed") || Ye(r) && !a && Ht(e, r)) ? n = n.filter((u) => u !== r) : o = c, r = ge(r);
  }
  return t.set(e, n), n;
}
function Wn(e) {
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
function Hn(e) {
  const { width: t, height: i } = kt(e);
  return {
    width: t,
    height: i
  };
}
function Bn(e, t, i) {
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
  const l = o && !n && !s ? Wt(o, c) : j(0);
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
function Bt(e, t) {
  const i = U(e);
  if (Xe(e)) return i;
  if (!ne(e)) {
    let o = ge(e);
    for (; o && !Se(o); ) {
      if (_(o) && !Be(o)) return o;
      o = ge(o);
    }
    return i;
  }
  let n = Rt(e, t);
  for (; n && Qt(n) && Be(n); ) n = Rt(n, t);
  return n && Se(n) && Be(n) && !Ct(n) ? i : n || Zt(e) || i;
}
var _n = async function(e) {
  const t = this.getOffsetParent || Bt, i = this.getDimensions, n = await i(e.floating);
  return {
    reference: Bn(e.reference, await t(e.floating), e.strategy),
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
  convertOffsetParentRelativeRectToViewportRelativeRect: Dn,
  getDocumentElement: G,
  getClippingRect: Wn,
  getOffsetParent: Bt,
  getElementRects: _n,
  getClientRects: Tn,
  getDimensions: Hn,
  getScale: ae,
  isElement: _,
  isRTL: Vn
};
function _t(e, t) {
  return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function zn(e, t) {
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
      A === 1 && !_t(u, e.getBoundingClientRect()) && r(), p = !1;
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
  const { ancestorScroll: o = !0, ancestorResize: s = !0, elementResize: r = typeof ResizeObserver == "function", layoutShift: c = typeof IntersectionObserver == "function", animationFrame: a = !1 } = n, u = je(e), l = o || s ? [...u ? Ve(u) : [], ...t ? Ve(t) : []] : [];
  l.forEach((x) => {
    o && x.addEventListener("scroll", i, { passive: !0 }), s && x.addEventListener("resize", i);
  });
  const f = u && c ? zn(u, i) : null;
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
    m && !_t(m, x) && i(), m = x, h = requestAnimationFrame(w);
  }
  return i(), () => {
    var x;
    l.forEach((v) => {
      o && v.removeEventListener("scroll", i), s && v.removeEventListener("resize", i);
    }), f?.(), (x = g) == null || x.disconnect(), g = null, a && cancelAnimationFrame(h);
  };
}
var Nn = Sn, Yn = On, Xn = Rn, jn = Cn, qn = bn, Un = En, Jn = (e, t, i) => {
  const n = /* @__PURE__ */ new Map(), o = {
    platform: In,
    ...i
  }, s = {
    ...o.platform,
    _c: n
  };
  return vn(e, t, {
    ...o,
    platform: s
  });
}, Kn = /* @__PURE__ */ Et(Gt(), 1), be = typeof document < "u" ? R.useLayoutEffect : function() {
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
function _e(e) {
  const t = R.useRef(e);
  return be(() => {
    t.current = e;
  }), t;
}
function Gn(e) {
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
  const [h, m] = R.useState(null), [w, x] = R.useState(null), v = R.useCallback((O) => {
    O !== A.current && (A.current = O, m(O));
  }, []), p = R.useCallback((O) => {
    O !== F.current && (F.current = O, x(O));
  }, []), y = s || h, E = r || w, A = R.useRef(null), F = R.useRef(null), C = R.useRef(l), L = a != null, T = _e(a), k = _e(o), S = _e(u), M = R.useCallback(() => {
    if (!A.current || !F.current) return;
    const O = {
      placement: t,
      strategy: i,
      middleware: d
    };
    k.current && (O.platform = k.current), Jn(A.current, F.current, O).then((b) => {
      const H = {
        ...b,
        isPositioned: S.current !== !1
      };
      $.current && !Ce(C.current, H) && (C.current = H, Kn.flushSync(() => {
        f(H);
      }));
    });
  }, [
    d,
    t,
    i,
    k,
    S
  ]);
  be(() => {
    u === !1 && C.current.isPositioned && (C.current.isPositioned = !1, f((O) => ({
      ...O,
      isPositioned: !1
    })));
  }, [u]);
  const $ = R.useRef(!1);
  be(() => ($.current = !0, () => {
    $.current = !1;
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
    const O = {
      position: i,
      left: 0,
      top: 0
    };
    if (!D.floating) return O;
    const b = At(D.floating, l.x), H = At(D.floating, l.y);
    return c ? {
      ...O,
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
var Qn = (e, t) => {
  const i = Nn(e);
  return {
    name: i.name,
    fn: i.fn,
    options: [e, t]
  };
}, Zn = (e, t) => {
  const i = Yn(e);
  return {
    name: i.name,
    fn: i.fn,
    options: [e, t]
  };
}, ei = (e, t) => ({
  fn: Un(e).fn,
  options: [e, t]
}), ti = (e, t) => {
  const i = Xn(e);
  return {
    name: i.name,
    fn: i.fn,
    options: [e, t]
  };
}, ni = (e, t) => {
  const i = jn(e);
  return {
    name: i.name,
    fn: i.fn,
    options: [e, t]
  };
}, ii = (e, t) => {
  const i = qn(e);
  return {
    name: i.name,
    fn: i.fn,
    options: [e, t]
  };
};
function oi(e) {
  const { open: t = !1, onOpenChange: i, elements: n = {} } = e, o = pn(), s = rn() != null, r = tn(() => new fn({
    open: t,
    transitionStatus: void 0,
    onOpenChange: i,
    referenceElement: n.reference ?? null,
    floatingElement: n.floating ?? null,
    triggerElements: new ln(),
    floatingId: o,
    syncOnly: !1,
    nested: s
  })).current;
  return le(() => {
    const c = {
      open: t,
      floatingId: o
    };
    n.reference !== void 0 && (c.referenceElement = n.reference, c.domReferenceElement = _(n.reference) ? n.reference : null), n.floating !== void 0 && (c.floatingElement = n.floating), r.update(c);
  }, [
    t,
    o,
    n.reference,
    n.floating,
    r
  ]), r.context.onOpenChange = i, r.context.nested = s, r;
}
function si(e = {}) {
  const { nodeId: t, externalTree: i } = e, n = oi(e), o = e.rootContext || n, s = o.useState("referenceElement"), r = o.useState("floatingElement"), c = o.useState("domReferenceElement"), a = o.useState("open"), u = o.useState("floatingId"), [l, f] = R.useState(null), [d, g] = R.useState(void 0), [h, m] = R.useState(void 0), w = R.useRef(null), x = sn(i), v = R.useMemo(() => ({
    reference: s,
    floating: r,
    domReference: c
  }), [
    s,
    r,
    c
  ]), p = Gn({
    ...e,
    elements: {
      ...v,
      ...l && { reference: l }
    }
  }), y = _(d) ? d : null, E = h === void 0 ? o.state.floatingElement : h;
  o.useSyncedValue("referenceElement", d ?? null), o.useSyncedValue("domReferenceElement", d === void 0 ? c : y), o.useSyncedValue("floatingElement", E);
  const A = R.useCallback((S) => {
    const M = _(S) ? {
      getBoundingClientRect: () => S.getBoundingClientRect(),
      getClientRects: () => S.getClientRects(),
      contextElement: S
    } : S;
    f(M), p.refs.setReference(M);
  }, [p.refs]), F = R.useCallback((S) => {
    (_(S) || S === null) && (w.current = S, g(S)), (_(p.refs.reference.current) || p.refs.reference.current === null || S !== null && !_(S)) && p.refs.setReference(S);
  }, [p.refs, g]), C = R.useCallback((S) => {
    m(S), p.refs.setFloating(S);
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
  }), [p.elements, c]), k = R.useMemo(() => ({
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
    o.context.dataRef.current.floatingContext = k;
    const S = x?.nodesRef.current.find((M) => M.id === t);
    S && (S.context = k);
  }), R.useMemo(() => ({
    ...p,
    context: k,
    refs: L,
    elements: T,
    rootStore: o
  }), [
    p,
    L,
    T,
    k,
    o
  ]);
}
var ri = (e) => ({
  name: "arrow",
  options: e,
  async fn(t) {
    const { x: i, y: n, placement: o, rects: s, platform: r, elements: c, middlewareData: a } = t, { element: u, padding: l = 0, offsetParent: f = "real" } = K(e, t) || {};
    if (u == null) return {};
    const d = Dt(l), g = {
      x: i,
      y: n
    }, h = Lt(o), m = Tt(h), w = await r.getDimensions(u), x = h === "y", v = x ? "top" : "left", p = x ? "bottom" : "right", y = x ? "clientHeight" : "clientWidth", E = s.reference[m] + s.reference[h] - g[h] - s.floating[m], A = g[h] - s.reference[h], F = f === "real" ? await r.getOffsetParent?.(u) : c.floating;
    let C = c.floating[y] || s.floating[m];
    (!C || !await r.isElement?.(F)) && (C = c.floating[y] || s.floating[m]);
    const L = E / 2 - A / 2, T = C / 2 - w[m] / 2 - 1, k = Math.min(d[v], T), S = Math.min(d[p], T), M = k, $ = C - w[m] - S, B = C / 2 - w[m] / 2 + L, D = ze(M, B, $), W = !a.arrow && fe(o) != null && B !== D && s.reference[m] / 2 - (B < M ? k : S) - w[m] / 2 < 0, O = W ? B < M ? B - M : B - $ : 0;
    return {
      [h]: g[h] + O,
      data: {
        [h]: D,
        centerOffset: B - D - O,
        ...W && { alignmentOffset: O }
      },
      reset: W
    };
  }
}), ci = (e, t) => ({
  ...ri(e),
  options: [e, t]
}), li = ii().fn, ai = {
  name: "hide",
  async fn(e) {
    const { width: t, height: i, x: n, y: o } = e.rects.reference, s = t === 0 && i === 0 && n === 0 && o === 0;
    return { data: { referenceHidden: (await li(e)).data?.referenceHidden || s } };
  }
}, Ae = {
  sideX: "left",
  sideY: "top"
}, bi = {
  name: "adaptiveOrigin",
  async fn(e) {
    const { x: t, y: i, rects: { floating: n }, elements: { floating: o }, platform: s, strategy: r, placement: c } = e, a = U(o), u = a.getComputedStyle(o);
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
      const x = Ie(o);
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
function St(e, t, i) {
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
function Ai(e) {
  const { anchor: t, positionMethod: i = "absolute", side: n = "bottom", sideOffset: o = 0, align: s = "center", alignOffset: r = 0, collisionBoundary: c, collisionPadding: a = 5, sticky: u = !1, arrowPadding: l = 5, disableAnchorTracking: f = !1, inline: d, keepMounted: g = !1, floatingRootContext: h, mounted: m, collisionAvoidance: w, shiftCrossAxis: x = !1, nodeId: v, adaptiveOrigin: p, lazyFlip: y = !1, externalTree: E } = e, [A, F] = R.useState(null);
  !m && A !== null && F(null);
  const C = w.side || "flip", L = w.align || "flip", T = w.fallbackAxisSide || "end", k = typeof t == "function" ? t : void 0, S = en(k), M = k ? S : t, $ = ve(t), B = ve(m), D = xn() === "rtl", W = A || {
    top: "top",
    right: "right",
    bottom: "bottom",
    left: "left",
    "inline-end": D ? "left" : "right",
    "inline-start": D ? "right" : "left"
  }[n], O = s === "center" ? W : `${W}-${s}`;
  let b = a;
  const H = 1, qe = n === "bottom" ? H : 0, Ue = n === "top" ? H : 0, Je = n === "right" ? H : 0, Ke = n === "left" ? H : 0;
  typeof b == "number" ? b = {
    top: b + qe,
    right: b + Ke,
    bottom: b + Ue,
    left: b + Je
  } : b && (b = {
    top: (b.top || 0) + qe,
    right: (b.right || 0) + Ke,
    bottom: (b.bottom || 0) + Ue,
    left: (b.left || 0) + Je
  });
  const pe = {
    boundary: c === "clipping-ancestors" ? "clippingAncestors" : c,
    padding: b
  }, ie = R.useRef(null), De = ve(o), Te = ve(r), zt = typeof o != "function" ? o : 0, Nt = typeof r != "function" ? r : 0, oe = [];
  d && oe.push(d), oe.push(Qn((P) => {
    const V = St(P, n, D), I = typeof De.current == "function" ? De.current(V) : De.current, Q = typeof Te.current == "function" ? Te.current(V) : Te.current;
    return {
      mainAxis: I,
      crossAxis: Q,
      alignmentAxis: Q
    };
  }, [
    zt,
    Nt,
    D,
    n
  ]));
  const Ge = L === "none" && C !== "shift", Qe = !Ge && (u || x || C === "shift"), Ze = C === "none" ? null : ti({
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
  }), et = Ge ? null : Zn((P) => {
    const V = Ie(P.elements.floating).documentElement;
    return {
      ...pe,
      rootBoundary: x ? {
        x: 0,
        y: 0,
        width: V.clientWidth,
        height: V.clientHeight
      } : void 0,
      mainAxis: L !== "none",
      crossAxis: Qe,
      limiter: u || x ? void 0 : ei((I) => {
        if (!ie.current) return {};
        const { width: Q, height: q } = ie.current.getBoundingClientRect(), Y = X(N(I.placement)), ee = Y === "y" ? Q : q, ce = Y === "y" ? b.left + b.right : b.top + b.bottom;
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
  C === "shift" || L === "shift" || s === "center" ? oe.push(et, Ze) : oe.push(Ze, et), oe.push(ni({
    ...pe,
    apply({ elements: { floating: P }, availableWidth: V, availableHeight: I, rects: Q }) {
      if (!B.current) return;
      const q = P.style;
      q.setProperty("--available-width", `${V}px`), q.setProperty("--available-height", `${I}px`);
      const Y = U(P).devicePixelRatio || 1, { x: ee, y: ce, width: ye, height: ke } = Q.reference, $e = (Math.round((ee + ye) * Y) - Math.round(ee * Y)) / Y, We = (Math.round((ce + ke) * Y) - Math.round(ce * Y)) / Y;
      q.setProperty("--anchor-width", `${$e}px`), q.setProperty("--anchor-height", `${We}px`);
    }
  }), ci((P) => ({
    element: ie.current || Ie(P.elements.floating).createElement("div"),
    padding: l,
    offsetParent: "floating"
  }), [l]), {
    name: "transformOrigin",
    fn(P) {
      const { elements: V, middlewareData: I, placement: Q, rects: q, y: Y } = P, ee = N(Q), ce = X(ee), ye = ie.current, ke = I.arrow?.x || 0, $e = I.arrow?.y || 0, We = ye?.clientWidth || 0, Yt = ye?.clientHeight || 0, He = ke + We / 2, gt = $e + Yt / 2, Xt = Math.abs(I.shift?.y || 0), jt = q.reference.height / 2, me = typeof o == "function" ? o(St(P, n, D)) : o, qt = Xt > me, Ut = {
        top: `${He}px calc(100% + ${me}px)`,
        bottom: `${He}px ${-me}px`,
        left: `calc(100% + ${me}px) ${gt}px`,
        right: `${-me}px ${gt}px`
      }[ee], Jt = `${He}px ${q.reference.y + jt - Y}px`;
      return V.floating.style.setProperty("--transform-origin", Qe && ce === "y" && qt ? Jt : Ut), {};
    }
  }, ai, p), le(() => {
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
  }), [f]), { refs: se, elements: ue, x: tt, y: nt, middlewareData: re, update: xe, placement: it, context: ot, isPositioned: Z, floatingStyles: st } = si({
    rootContext: h,
    open: g ? m : void 0,
    placement: O,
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
    const P = $.current, V = typeof P == "function" ? P() : P, I = (Ot(V) ? V.current : V) || null;
    I !== we.current && (se.setPositionReference(I), we.current = I);
  }, [
    m,
    se,
    M,
    $
  ]), R.useEffect(() => {
    if (!m) return;
    const P = $.current;
    typeof P != "function" && Ot(P) && P.current !== we.current && (se.setPositionReference(P.current), we.current = P.current);
  }, [
    m,
    se,
    M,
    $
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
function Ot(e) {
  return e != null && "current" in e;
}
function fi(e) {
  return e === "starting" ? cn : nn;
}
function Si(e, t, { styles: i, transitionStatus: n, props: o, refs: s, hidden: r, inert: c = !1 }) {
  const a = { ...i };
  return c && (a.pointerEvents = "none"), on("div", e, {
    state: t,
    ref: s,
    props: [
      {
        role: "presentation",
        hidden: r,
        style: a
      },
      fi(n),
      o
    ],
    stateAttributesMapping: an
  });
}
export {
  oi as a,
  bi as i,
  fi as n,
  In as o,
  Ai as r,
  Si as t
};

//# sourceMappingURL=usePositioner.js.map