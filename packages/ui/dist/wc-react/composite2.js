import { f as n } from "./floating-ui.utils.dom.js";
var h = "ArrowUp", R = "ArrowDown", T = "ArrowLeft", p = "ArrowRight", c = "Home";
var _ = "PageUp", w = "PageDown", L = /* @__PURE__ */ new Set([T, p]), I = /* @__PURE__ */ new Set([
  T,
  p,
  c,
  "End"
]), M = /* @__PURE__ */ new Set([h, R]), H = /* @__PURE__ */ new Set([
  h,
  R,
  c,
  "End"
]), S = /* @__PURE__ */ new Set([...L, ...M]), N = /* @__PURE__ */ new Set([
  ...S,
  c,
  "End"
]), v = "Shift", A = "Control";
var O = "Meta", F = /* @__PURE__ */ new Set([
  v,
  A,
  "Alt",
  O
]);
function u(t) {
  return n(t) && t.tagName === "INPUT";
}
function Y(t) {
  return !!(u(t) && t.selectionStart != null || n(t) && t.tagName === "TEXTAREA");
}
function K(t, r, i, f) {
  if (!t || !r || !r.scrollTo) return;
  let a = t.scrollLeft, e = t.scrollTop;
  const P = t.clientWidth < t.scrollWidth, E = t.clientHeight < t.scrollHeight;
  if (P && f !== "vertical") {
    const s = d(t, r, "left"), o = g(t), l = g(r);
    i === "ltr" && (s + r.offsetWidth + l.scrollMarginRight > t.scrollLeft + t.clientWidth - o.scrollPaddingRight ? a = s + r.offsetWidth + l.scrollMarginRight - t.clientWidth + o.scrollPaddingRight : s - l.scrollMarginLeft < t.scrollLeft + o.scrollPaddingLeft && (a = s - l.scrollMarginLeft - o.scrollPaddingLeft)), i === "rtl" && (s - l.scrollMarginRight < t.scrollLeft + o.scrollPaddingLeft ? a = s - l.scrollMarginLeft - o.scrollPaddingLeft : s + r.offsetWidth + l.scrollMarginRight > t.scrollLeft + t.clientWidth - o.scrollPaddingRight && (a = s + r.offsetWidth + l.scrollMarginRight - t.clientWidth + o.scrollPaddingRight));
  }
  if (E && f !== "horizontal") {
    const s = d(t, r, "top"), o = g(t), l = g(r);
    s - l.scrollMarginTop < t.scrollTop + o.scrollPaddingTop ? e = s - l.scrollMarginTop - o.scrollPaddingTop : s + r.offsetHeight + l.scrollMarginBottom > t.scrollTop + t.clientHeight - o.scrollPaddingBottom && (e = s + r.offsetHeight + l.scrollMarginBottom - t.clientHeight + o.scrollPaddingBottom);
  }
  t.scrollTo({
    left: a,
    top: e,
    behavior: "auto"
  });
}
function d(t, r, i) {
  const f = i === "left" ? "offsetLeft" : "offsetTop";
  let a = 0;
  for (; r.offsetParent && (a += r[f], r.offsetParent !== t); )
    r = r.offsetParent;
  return a;
}
function g(t) {
  const r = getComputedStyle(t);
  return {
    scrollMarginTop: parseFloat(r.scrollMarginTop) || 0,
    scrollMarginRight: parseFloat(r.scrollMarginRight) || 0,
    scrollMarginBottom: parseFloat(r.scrollMarginBottom) || 0,
    scrollMarginLeft: parseFloat(r.scrollMarginLeft) || 0,
    scrollPaddingTop: parseFloat(r.scrollPaddingTop) || 0,
    scrollPaddingRight: parseFloat(r.scrollPaddingRight) || 0,
    scrollPaddingBottom: parseFloat(r.scrollPaddingBottom) || 0,
    scrollPaddingLeft: parseFloat(r.scrollPaddingLeft) || 0
  };
}
export {
  h as a,
  L as c,
  w as d,
  _ as f,
  K as g,
  Y as h,
  p as i,
  I as l,
  H as m,
  S as n,
  N as o,
  M as p,
  T as r,
  c as s,
  R as t,
  F as u
};

//# sourceMappingURL=composite2.js.map