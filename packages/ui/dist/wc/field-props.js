var l = [
  "label",
  "required",
  "labelIcon",
  "tooltip",
  "topRight",
  "description",
  "bottomRight",
  "error",
  "fieldClassName"
], n = new Set(l);
function s(t) {
  return !!(t.label || t.error || t.description || t.topRight || t.bottomRight);
}
function a(t) {
  const o = {}, r = {};
  for (const [e, i] of Object.entries(t)) n.has(e) ? o[e] = i : r[e] = i;
  return [o, r];
}
export {
  a as n,
  s as t
};

//# sourceMappingURL=field-props.js.map