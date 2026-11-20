import { t as d } from "./createLucideIcon.js";
import { a as f, c as i, i as o, l as r, s as k } from "./format.js";
var h = [
  ["path", {
    d: "M8 2v4",
    key: "1cmpym"
  }],
  ["path", {
    d: "M16 2v4",
    key: "4m81vk"
  }],
  ["path", {
    d: "M21 14V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8",
    key: "bce9hv"
  }],
  ["path", {
    d: "M3 10h18",
    key: "8toen8"
  }],
  ["path", {
    d: "m16 20 2 2 4-4",
    key: "13tcca"
  }]
], w = d("calendar-check-2", h);
function y(e, t, a) {
  const n = i(e, a?.in);
  return isNaN(t) ? r(a?.in || e, NaN) : (t && n.setDate(n.getDate() + t), n);
}
function D(e, t, a) {
  return y(e, t * 7, a);
}
function p(e) {
  return r(e, Date.now());
}
function l(e, t, a) {
  const [n, s] = f(a?.in, e, t);
  return +o(n) == +o(s);
}
function v(e, t) {
  const a = k(), n = t?.weekStartsOn ?? t?.locale?.options?.weekStartsOn ?? a.weekStartsOn ?? a.locale?.options?.weekStartsOn ?? 0, s = i(e, t?.in), c = s.getDay(), u = (c < n ? -7 : 0) + 6 - (c - n);
  return s.setDate(s.getDate() + u), s.setHours(23, 59, 59, 999), s;
}
function M(e, t) {
  return l(r(t?.in || e, e), p(t?.in || e));
}
function N(e, t, a) {
  return D(e, -t, a);
}
function S(e, t) {
  return Math.round(e / t) * t;
}
export {
  l as a,
  w as c,
  v as i,
  N as n,
  D as o,
  M as r,
  y as s,
  S as t
};

//# sourceMappingURL=date-helpers.js.map