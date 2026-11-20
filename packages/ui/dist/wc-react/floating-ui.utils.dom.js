function s() {
  return typeof window < "u";
}
function f(t) {
  return m(t) ? (t.nodeName || "").toLowerCase() : "#document";
}
function i(t) {
  var n;
  return (t == null || (n = t.ownerDocument) == null ? void 0 : n.defaultView) || window;
}
function E(t) {
  var n;
  return (n = (m(t) ? t.ownerDocument : t.document) || window.document) == null ? void 0 : n.documentElement;
}
function m(t) {
  return s() ? t instanceof Node || t instanceof i(t).Node : !1;
}
function h(t) {
  return s() ? t instanceof Element || t instanceof i(t).Element : !1;
}
function g(t) {
  return s() ? t instanceof HTMLElement || t instanceof i(t).HTMLElement : !1;
}
function p(t) {
  return !s() || typeof ShadowRoot > "u" ? !1 : t instanceof ShadowRoot || t instanceof i(t).ShadowRoot;
}
function y(t) {
  const { overflow: n, overflowX: r, overflowY: c, display: e } = b(t);
  return /auto|scroll|overlay|hidden|clip/.test(n + c + r) && e !== "inline" && e !== "contents";
}
function k(t) {
  return /^(table|td|th)$/.test(f(t));
}
function L(t) {
  try {
    if (t.matches(":popover-open")) return !0;
  } catch {
  }
  try {
    return t.matches(":modal");
  } catch {
    return !1;
  }
}
var T = /transform|translate|scale|rotate|perspective|filter/, C = /paint|layout|strict|content/, o = (t) => !!t && t !== "none", a;
function D(t) {
  const n = h(t) ? b(t) : t;
  return o(n.transform) || o(n.translate) || o(n.scale) || o(n.rotate) || o(n.perspective) || !R() && (o(n.backdropFilter) || o(n.filter)) || T.test(n.willChange || "") || C.test(n.contain || "");
}
function W(t) {
  let n = l(t);
  for (; g(n) && !N(n); ) {
    if (D(n)) return n;
    if (L(n)) return null;
    n = l(n);
  }
  return null;
}
function R() {
  return a == null && (a = typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none")), a;
}
function N(t) {
  return /^(html|body|#document)$/.test(f(t));
}
function b(t) {
  return i(t).getComputedStyle(t);
}
function $(t) {
  return h(t) ? {
    scrollLeft: t.scrollLeft,
    scrollTop: t.scrollTop
  } : {
    scrollLeft: t.scrollX,
    scrollTop: t.scrollY
  };
}
function l(t) {
  if (f(t) === "html") return t;
  const n = t.assignedSlot || t.parentNode || p(t) && t.host || E(t);
  return p(n) ? n.host : n;
}
function S(t) {
  const n = l(t);
  return N(n) ? t.ownerDocument ? t.ownerDocument.body : t.body : g(n) && y(n) ? n : S(n);
}
function w(t, n, r) {
  var c;
  n === void 0 && (n = []), r === void 0 && (r = !0);
  const e = S(t), v = e === ((c = t.ownerDocument) == null ? void 0 : c.body), u = i(e);
  if (v) {
    const d = _(u);
    return n.concat(u, u.visualViewport || [], y(e) ? e : [], d && r ? w(d) : []);
  } else return n.concat(e, w(e, [], r));
}
function _(t) {
  return t.parent && Object.getPrototypeOf(t.parent) ? t.frameElement : null;
}
export {
  k as _,
  f as a,
  l as c,
  h as d,
  g as f,
  p as g,
  y as h,
  _ as i,
  i as l,
  m,
  W as n,
  $ as o,
  N as p,
  E as r,
  w as s,
  b as t,
  D as u,
  L as v,
  R as y
};

//# sourceMappingURL=floating-ui.utils.dom.js.map