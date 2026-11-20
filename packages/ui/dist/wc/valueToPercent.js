import { t as a } from "./stringifyLocale.js";
var u = /* @__PURE__ */ new Map();
function c(r, t) {
  const n = JSON.stringify({
    locale: a(r),
    options: t
  }), e = u.get(n);
  if (e) return e;
  const o = new Intl.NumberFormat(r, t);
  return u.set(n, o), o;
}
function f(r, t, n) {
  return r == null ? "" : c(t, n).format(r);
}
function s(r, t, n) {
  return r == null ? "" : n ? f(r, t, n) : f(r / 100, t, { style: "percent" });
}
function m(r, t, n) {
  return (r - t) * 100 / (n - t);
}
export {
  f as n,
  s as r,
  m as t
};

//# sourceMappingURL=valueToPercent.js.map