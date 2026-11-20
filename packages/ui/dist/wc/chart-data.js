var d = 48, g = 112, F = 8, p = 12, _ = 7;
function V(t) {
  return t ? t.replace(/\s+/g, "_") : "";
}
function x(t, e = 0) {
  return typeof t == "number" && Number.isFinite(t) ? t : e;
}
function m(t, e = 0) {
  return Math.max(0, x(t, e));
}
function h(t, e) {
  return typeof t == "number" && Number.isFinite(t) && t > 0 ? t : e;
}
function U(t) {
  return Math.min(100, m(t));
}
function y(t) {
  const e = t.filter(Number.isFinite);
  return e.length === 0 ? [0, 0] : [0, Math.max(0, ...e)];
}
function H(t) {
  if (!t) return;
  const [e, n] = t;
  return Number.isFinite(e) && Number.isFinite(n) ? [e, n] : void 0;
}
function P(t, e) {
  return t.map((n) => {
    const i = { label: n.label };
    for (const r of e) i[V(r.id)] = x(n.values[r.id]);
    return i;
  });
}
function b(t) {
  return t ? t.filter((e) => typeof e == "number" && Number.isFinite(e)) : [];
}
function W({ data: t, series: e, includeSeriesTotals: n }) {
  if (!t || !e) return [];
  const i = [];
  for (const r of t) {
    let o = 0, s = 0, u = !1;
    for (const c of e) {
      const a = r.values[c.id];
      Number.isFinite(a) && (i.push(a), u = !0, a >= 0 ? o += a : s += a);
    }
    n && u && (i.push(o), s !== 0 && i.push(s));
  }
  return i;
}
function E(t, e) {
  return e ? e(t) : t.toLocaleString();
}
function X(t) {
  return t ? t.filter((e) => e != null).map((e) => String(e)).filter(Boolean) : [];
}
function R({ data: t, series: e, values: n, labels: i, ticks: r, formatter: o, includeSeriesTotals: s = !1, minWidth: u = d, maxWidth: c = g, tickMargin: a = F, padding: C = p, characterWidth: D = _ }) {
  const l = h(u, d), M = Math.max(l, h(c, g)), T = m(a, F), v = m(C, p), S = h(D, _), I = r && r.length > 0 ? b(r) : [...W({
    data: t,
    series: e,
    includeSeriesTotals: s
  }), ...b(n)], A = [...X(i), ...I.map((f) => E(f, o))];
  if (A.length === 0) return l;
  const N = Math.max(...A.map((f) => f.length)), L = Math.ceil(N * S + T + v);
  return Math.min(M, Math.max(l, L));
}
export {
  h as a,
  V as c,
  x as i,
  P as l,
  R as n,
  m as o,
  H as r,
  y as s,
  U as t
};

//# sourceMappingURL=chart-data.js.map