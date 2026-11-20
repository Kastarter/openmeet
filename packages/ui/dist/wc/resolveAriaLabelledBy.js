function u(e, n, r = (l, t) => l === t) {
  return e.length === n.length && e.every((l, t) => r(l, n[t]));
}
function a(e) {
  return e == null ? void 0 : `${e}-label`;
}
function o(e, n) {
  return e ?? n;
}
export {
  o as n,
  u as r,
  a as t
};

//# sourceMappingURL=resolveAriaLabelledBy.js.map