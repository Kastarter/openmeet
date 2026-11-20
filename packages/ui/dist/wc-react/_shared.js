/* Modified by OpenMeet contributors, 2026: rebrand. See packages/ui/NOTICE. */
import { Dt as Ve } from "./vendor/recharts.js";
import We, { isValidElement as Fe } from "react";
import { createRoot as Be } from "react-dom/client";
var De = (e, r) => {
  const o = new Array(e.length + r.length);
  for (let t = 0; t < e.length; t++) o[t] = e[t];
  for (let t = 0; t < r.length; t++) o[e.length + t] = r[t];
  return o;
}, $e = (e, r) => ({
  classGroupId: e,
  validator: r
}), Ae = (e = /* @__PURE__ */ new Map(), r = null, o) => ({
  nextPart: e,
  validators: r,
  classGroupId: o
}), Q = "-", ge = [], Ue = "arbitrary..", Ye = (e) => {
  const r = qe(e), { conflictingClassGroups: o, conflictingClassGroupModifiers: t } = e;
  return {
    getClassGroupId: (c) => {
      if (c.startsWith("[") && c.endsWith("]")) return Je(c);
      const u = c.split(Q);
      return _e(u, u[0] === "" && u.length > 1 ? 1 : 0, r);
    },
    getConflictingClassGroupIds: (c, u) => {
      if (u) {
        const b = t[c], p = o[c];
        return b ? p ? De(p, b) : b : p || ge;
      }
      return o[c] || ge;
    }
  };
}, _e = (e, r, o) => {
  if (e.length - r === 0) return o.classGroupId;
  const t = e[r], a = o.nextPart.get(t);
  if (a) {
    const b = _e(e, r + 1, a);
    if (b) return b;
  }
  const d = o.validators;
  if (d === null) return;
  const c = r === 0 ? e.join(Q) : e.slice(r).join(Q), u = d.length;
  for (let b = 0; b < u; b++) {
    const p = d[b];
    if (p.validator(c)) return p.classGroupId;
  }
}, Je = (e) => e.slice(1, -1).indexOf(":") === -1 ? void 0 : (() => {
  const r = e.slice(1, -1), o = r.indexOf(":"), t = r.slice(0, o);
  return t ? Ue + t : void 0;
})(), qe = (e) => {
  const { theme: r, classGroups: o } = e;
  return Xe(o, r);
}, Xe = (e, r) => {
  const o = Ae();
  for (const t in e) {
    const a = e[t];
    ae(a, o, t, r);
  }
  return o;
}, ae = (e, r, o, t) => {
  const a = e.length;
  for (let d = 0; d < a; d++) {
    const c = e[d];
    He(c, r, o, t);
  }
}, He = (e, r, o, t) => {
  if (typeof e == "string") {
    Ke(e, r, o);
    return;
  }
  if (typeof e == "function") {
    Qe(e, r, o, t);
    return;
  }
  Ze(e, r, o, t);
}, Ke = (e, r, o) => {
  const t = e === "" ? r : Se(r, e);
  t.classGroupId = o;
}, Qe = (e, r, o, t) => {
  if (er(e)) {
    ae(e(t), r, o, t);
    return;
  }
  r.validators === null && (r.validators = []), r.validators.push($e(o, e));
}, Ze = (e, r, o, t) => {
  const a = Object.entries(e), d = a.length;
  for (let c = 0; c < d; c++) {
    const [u, b] = a[c];
    ae(b, Se(r, u), o, t);
  }
}, Se = (e, r) => {
  let o = e;
  const t = r.split(Q), a = t.length;
  for (let d = 0; d < a; d++) {
    const c = t[d];
    let u = o.nextPart.get(c);
    u || (u = Ae(), o.nextPart.set(c, u)), o = u;
  }
  return o;
}, er = (e) => "isThemeGetter" in e && e.isThemeGetter === !0, rr = (e) => {
  if (e < 1) return {
    get: () => {
    },
    set: () => {
    }
  };
  let r = 0, o = /* @__PURE__ */ Object.create(null), t = /* @__PURE__ */ Object.create(null);
  const a = (d, c) => {
    o[d] = c, r++, r > e && (r = 0, t = o, o = /* @__PURE__ */ Object.create(null));
  };
  return {
    get(d) {
      let c = o[d];
      if (c !== void 0) return c;
      if ((c = t[d]) !== void 0)
        return a(d, c), c;
    },
    set(d, c) {
      d in o ? o[d] = c : a(d, c);
    }
  };
}, ne = "!", he = ":", or = [], ve = (e, r, o, t, a) => ({
  modifiers: e,
  hasImportantModifier: r,
  baseClassName: o,
  maybePostfixModifierPosition: t,
  isExternal: a
}), tr = (e) => {
  const { prefix: r, experimentalParseClassName: o } = e;
  let t = (a) => {
    const d = [];
    let c = 0, u = 0, b = 0, p;
    const C = a.length;
    for (let k = 0; k < C; k++) {
      const z = a[k];
      if (c === 0 && u === 0) {
        if (z === he) {
          d.push(a.slice(b, k)), b = k + 1;
          continue;
        }
        if (z === "/") {
          p = k;
          continue;
        }
      }
      z === "[" ? c++ : z === "]" ? c-- : z === "(" ? u++ : z === ")" && u--;
    }
    const w = d.length === 0 ? a : a.slice(b);
    let G = w, S = !1;
    w.endsWith(ne) ? (G = w.slice(0, -1), S = !0) : w.startsWith(ne) && (G = w.slice(1), S = !0);
    const B = p && p > b ? p - b : void 0;
    return ve(d, S, G, B);
  };
  if (r) {
    const a = r + he, d = t;
    t = (c) => c.startsWith(a) ? d(c.slice(a.length)) : ve(or, !1, c, void 0, !0);
  }
  if (o) {
    const a = t;
    t = (d) => o({
      className: d,
      parseClassName: a
    });
  }
  return t;
}, sr = (e) => {
  const r = /* @__PURE__ */ new Map();
  return e.orderSensitiveModifiers.forEach((o, t) => {
    r.set(o, 1e6 + t);
  }), (o) => {
    const t = [];
    let a = [];
    for (let d = 0; d < o.length; d++) {
      const c = o[d], u = c[0] === "[", b = r.has(c);
      u || b ? (a.length > 0 && (a.sort(), t.push(...a), a = []), t.push(c)) : a.push(c);
    }
    return a.length > 0 && (a.sort(), t.push(...a)), t;
  };
}, nr = (e) => ({
  cache: rr(e.cacheSize),
  parseClassName: tr(e),
  sortModifiers: sr(e),
  postfixLookupClassGroupIds: ar(e),
  ...Ye(e)
}), ar = (e) => {
  const r = /* @__PURE__ */ Object.create(null), o = e.postfixLookupClassGroups;
  if (o) for (let t = 0; t < o.length; t++) r[o[t]] = !0;
  return r;
}, ir = /\s+/, lr = (e, r) => {
  const { parseClassName: o, getClassGroupId: t, getConflictingClassGroupIds: a, sortModifiers: d, postfixLookupClassGroupIds: c } = r, u = [], b = e.trim().split(ir);
  let p = "";
  for (let C = b.length - 1; C >= 0; C -= 1) {
    const w = b[C], { isExternal: G, modifiers: S, hasImportantModifier: B, baseClassName: k, maybePostfixModifierPosition: z } = o(w);
    if (G) {
      p = w + (p.length > 0 ? " " + p : p);
      continue;
    }
    let N = !!z, x;
    if (N) {
      x = t(k.substring(0, z));
      const A = x && c[x] ? t(k) : void 0;
      A && A !== x && (x = A, N = !1);
    } else x = t(k);
    if (!x) {
      if (!N) {
        p = w + (p.length > 0 ? " " + p : p);
        continue;
      }
      if (x = t(k), !x) {
        p = w + (p.length > 0 ? " " + p : p);
        continue;
      }
      N = !1;
    }
    const D = S.length === 0 ? "" : S.length === 1 ? S[0] : d(S).join(":"), O = B ? D + ne : D, L = O + x;
    if (u.indexOf(L) > -1) continue;
    u.push(L);
    const V = a(x, N);
    for (let A = 0; A < V.length; ++A) {
      const i = V[A];
      u.push(O + i);
    }
    p = w + (p.length > 0 ? " " + p : p);
  }
  return p;
}, cr = (...e) => {
  let r = 0, o, t, a = "";
  for (; r < e.length; ) (o = e[r++]) && (t = Ie(o)) && (a && (a += " "), a += t);
  return a;
}, Ie = (e) => {
  if (typeof e == "string") return e;
  let r, o = "";
  for (let t = 0; t < e.length; t++) e[t] && (r = Ie(e[t])) && (o && (o += " "), o += r);
  return o;
}, dr = (e, ...r) => {
  let o, t, a, d;
  const c = (b) => (o = nr(r.reduce((p, C) => C(p), e())), t = o.cache.get, a = o.cache.set, d = u, u(b)), u = (b) => {
    const p = t(b);
    if (p) return p;
    const C = lr(b, o);
    return a(b, C), C;
  };
  return d = c, (...b) => d(cr(...b));
}, mr = [], f = (e) => {
  const r = (o) => o[e] || mr;
  return r.isThemeGetter = !0, r;
}, Re = /^\[(?:(\w[\w-]*):)?(.+)\]$/i, Pe = /^\((?:(\w[\w-]*):)?(.+)\)$/i, pr = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, ur = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, br = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^0$/, fr = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix)\(.+\)$/, gr = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, hr = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/, P = (e) => pr.test(e), m = (e) => !!e && !Number.isNaN(Number(e)), I = (e) => !!e && Number.isInteger(Number(e)), se = (e) => e.endsWith("%") && m(e.slice(0, -1)), R = (e) => ur.test(e), Me = () => !0, vr = (e) => br.test(e) && !fr.test(e), ie = () => !1, wr = (e) => gr.test(e), kr = (e) => hr.test(e), xr = (e) => !s(e) && !n(e), yr = (e) => e.startsWith("@container") && (e[10] === "/" && e[11] !== void 0 || e[11] === "s" && e[16] !== void 0 && e.startsWith("-size/", 10) || e[11] === "n" && e[18] !== void 0 && e.startsWith("-normal/", 10)), Cr = (e) => M(e, Te, ie), s = (e) => Re.test(e), E = (e) => M(e, Ee, vr), we = (e) => M(e, Mr, m), zr = (e) => M(e, Oe, Me), Ar = (e) => M(e, je, ie), ke = (e) => M(e, Ge, ie), _r = (e) => M(e, Ne, kr), H = (e) => M(e, Le, wr), n = (e) => Pe.test(e), $ = (e) => j(e, Ee), Sr = (e) => j(e, je), xe = (e) => j(e, Ge), Ir = (e) => j(e, Te), Rr = (e) => j(e, Ne), K = (e) => j(e, Le, !0), Pr = (e) => j(e, Oe, !0), M = (e, r, o) => {
  const t = Re.exec(e);
  return t ? t[1] ? r(t[1]) : o(t[2]) : !1;
}, j = (e, r, o = !1) => {
  const t = Pe.exec(e);
  return t ? t[1] ? r(t[1]) : o : !1;
}, Ge = (e) => e === "position" || e === "percentage", Ne = (e) => e === "image" || e === "url", Te = (e) => e === "length" || e === "size" || e === "bg-size", Ee = (e) => e === "length", Mr = (e) => e === "number", je = (e) => e === "family-name", Oe = (e) => e === "number" || e === "weight", Le = (e) => e === "shadow", Gr = () => {
  const e = f("color"), r = f("font"), o = f("text"), t = f("font-weight"), a = f("tracking"), d = f("leading"), c = f("breakpoint"), u = f("container"), b = f("spacing"), p = f("radius"), C = f("shadow"), w = f("inset-shadow"), G = f("text-shadow"), S = f("drop-shadow"), B = f("blur"), k = f("perspective"), z = f("aspect"), N = f("ease"), x = f("animate"), D = () => [
    "auto",
    "avoid",
    "all",
    "avoid-page",
    "page",
    "left",
    "right",
    "column"
  ], O = () => [
    "center",
    "top",
    "bottom",
    "left",
    "right",
    "top-left",
    "left-top",
    "top-right",
    "right-top",
    "bottom-right",
    "right-bottom",
    "bottom-left",
    "left-bottom"
  ], L = () => [
    ...O(),
    n,
    s
  ], V = () => [
    "auto",
    "hidden",
    "clip",
    "visible",
    "scroll"
  ], A = () => [
    "auto",
    "contain",
    "none"
  ], i = () => [
    n,
    s,
    b
  ], y = () => [
    P,
    "full",
    "auto",
    ...i()
  ], le = () => [
    I,
    "none",
    "subgrid",
    n,
    s
  ], ce = () => [
    "auto",
    { span: [
      "full",
      I,
      n,
      s
    ] },
    I,
    n,
    s
  ], U = () => [
    I,
    "auto",
    n,
    s
  ], de = () => [
    "auto",
    "min",
    "max",
    "fr",
    n,
    s
  ], Z = () => [
    "start",
    "end",
    "center",
    "between",
    "around",
    "evenly",
    "stretch",
    "baseline",
    "center-safe",
    "end-safe"
  ], W = () => [
    "start",
    "end",
    "center",
    "stretch",
    "center-safe",
    "end-safe"
  ], _ = () => ["auto", ...i()], T = () => [
    P,
    "auto",
    "full",
    "dvw",
    "dvh",
    "lvw",
    "lvh",
    "svw",
    "svh",
    "min",
    "max",
    "fit",
    ...i()
  ], ee = () => [
    P,
    "screen",
    "full",
    "dvw",
    "lvw",
    "svw",
    "min",
    "max",
    "fit",
    ...i()
  ], re = () => [
    P,
    "screen",
    "full",
    "lh",
    "dvh",
    "lvh",
    "svh",
    "min",
    "max",
    "fit",
    ...i()
  ], l = () => [
    e,
    n,
    s
  ], me = () => [
    ...O(),
    xe,
    ke,
    { position: [n, s] }
  ], pe = () => ["no-repeat", { repeat: [
    "",
    "x",
    "y",
    "space",
    "round"
  ] }], ue = () => [
    "auto",
    "cover",
    "contain",
    Ir,
    Cr,
    { size: [n, s] }
  ], oe = () => [
    se,
    $,
    E
  ], h = () => [
    "",
    "none",
    "full",
    p,
    n,
    s
  ], v = () => [
    "",
    m,
    $,
    E
  ], Y = () => [
    "solid",
    "dashed",
    "dotted",
    "double"
  ], be = () => [
    "normal",
    "multiply",
    "screen",
    "overlay",
    "darken",
    "lighten",
    "color-dodge",
    "color-burn",
    "hard-light",
    "soft-light",
    "difference",
    "exclusion",
    "hue",
    "saturation",
    "color",
    "luminosity"
  ], g = () => [
    m,
    se,
    xe,
    ke
  ], fe = () => [
    "",
    "none",
    B,
    n,
    s
  ], J = () => [
    "none",
    m,
    n,
    s
  ], q = () => [
    "none",
    m,
    n,
    s
  ], te = () => [
    m,
    n,
    s
  ], X = () => [
    P,
    "full",
    ...i()
  ];
  return {
    cacheSize: 500,
    theme: {
      animate: [
        "spin",
        "ping",
        "pulse",
        "bounce"
      ],
      aspect: ["video"],
      blur: [R],
      breakpoint: [R],
      color: [Me],
      container: [R],
      "drop-shadow": [R],
      ease: [
        "in",
        "out",
        "in-out"
      ],
      font: [xr],
      "font-weight": [
        "thin",
        "extralight",
        "light",
        "normal",
        "medium",
        "semibold",
        "bold",
        "extrabold",
        "black"
      ],
      "inset-shadow": [R],
      leading: [
        "none",
        "tight",
        "snug",
        "normal",
        "relaxed",
        "loose"
      ],
      perspective: [
        "dramatic",
        "near",
        "normal",
        "midrange",
        "distant",
        "none"
      ],
      radius: [R],
      shadow: [R],
      spacing: ["px", m],
      text: [R],
      "text-shadow": [R],
      tracking: [
        "tighter",
        "tight",
        "normal",
        "wide",
        "wider",
        "widest"
      ]
    },
    classGroups: {
      aspect: [{ aspect: [
        "auto",
        "square",
        P,
        s,
        n,
        z
      ] }],
      container: ["container"],
      "container-type": [{ "@container": [
        "",
        "normal",
        "size",
        n,
        s
      ] }],
      "container-named": [yr],
      columns: [{ columns: [
        m,
        s,
        n,
        u
      ] }],
      "break-after": [{ "break-after": D() }],
      "break-before": [{ "break-before": D() }],
      "break-inside": [{ "break-inside": [
        "auto",
        "avoid",
        "avoid-page",
        "avoid-column"
      ] }],
      "box-decoration": [{ "box-decoration": ["slice", "clone"] }],
      box: [{ box: ["border", "content"] }],
      display: [
        "block",
        "inline-block",
        "inline",
        "flex",
        "inline-flex",
        "table",
        "inline-table",
        "table-caption",
        "table-cell",
        "table-column",
        "table-column-group",
        "table-footer-group",
        "table-header-group",
        "table-row-group",
        "table-row",
        "flow-root",
        "grid",
        "inline-grid",
        "contents",
        "list-item",
        "hidden"
      ],
      sr: ["sr-only", "not-sr-only"],
      float: [{ float: [
        "right",
        "left",
        "none",
        "start",
        "end"
      ] }],
      clear: [{ clear: [
        "left",
        "right",
        "both",
        "none",
        "start",
        "end"
      ] }],
      isolation: ["isolate", "isolation-auto"],
      "object-fit": [{ object: [
        "contain",
        "cover",
        "fill",
        "none",
        "scale-down"
      ] }],
      "object-position": [{ object: L() }],
      overflow: [{ overflow: V() }],
      "overflow-x": [{ "overflow-x": V() }],
      "overflow-y": [{ "overflow-y": V() }],
      overscroll: [{ overscroll: A() }],
      "overscroll-x": [{ "overscroll-x": A() }],
      "overscroll-y": [{ "overscroll-y": A() }],
      position: [
        "static",
        "fixed",
        "absolute",
        "relative",
        "sticky"
      ],
      inset: [{ inset: y() }],
      "inset-x": [{ "inset-x": y() }],
      "inset-y": [{ "inset-y": y() }],
      start: [{
        "inset-s": y(),
        start: y()
      }],
      end: [{
        "inset-e": y(),
        end: y()
      }],
      "inset-bs": [{ "inset-bs": y() }],
      "inset-be": [{ "inset-be": y() }],
      top: [{ top: y() }],
      right: [{ right: y() }],
      bottom: [{ bottom: y() }],
      left: [{ left: y() }],
      visibility: [
        "visible",
        "invisible",
        "collapse"
      ],
      z: [{ z: [
        I,
        "auto",
        n,
        s
      ] }],
      basis: [{ basis: [
        P,
        "full",
        "auto",
        u,
        ...i()
      ] }],
      "flex-direction": [{ flex: [
        "row",
        "row-reverse",
        "col",
        "col-reverse"
      ] }],
      "flex-wrap": [{ flex: [
        "nowrap",
        "wrap",
        "wrap-reverse"
      ] }],
      flex: [{ flex: [
        m,
        P,
        "auto",
        "initial",
        "none",
        s
      ] }],
      grow: [{ grow: [
        "",
        m,
        n,
        s
      ] }],
      shrink: [{ shrink: [
        "",
        m,
        n,
        s
      ] }],
      order: [{ order: [
        I,
        "first",
        "last",
        "none",
        n,
        s
      ] }],
      "grid-cols": [{ "grid-cols": le() }],
      "col-start-end": [{ col: ce() }],
      "col-start": [{ "col-start": U() }],
      "col-end": [{ "col-end": U() }],
      "grid-rows": [{ "grid-rows": le() }],
      "row-start-end": [{ row: ce() }],
      "row-start": [{ "row-start": U() }],
      "row-end": [{ "row-end": U() }],
      "grid-flow": [{ "grid-flow": [
        "row",
        "col",
        "dense",
        "row-dense",
        "col-dense"
      ] }],
      "auto-cols": [{ "auto-cols": de() }],
      "auto-rows": [{ "auto-rows": de() }],
      gap: [{ gap: i() }],
      "gap-x": [{ "gap-x": i() }],
      "gap-y": [{ "gap-y": i() }],
      "justify-content": [{ justify: [...Z(), "normal"] }],
      "justify-items": [{ "justify-items": [...W(), "normal"] }],
      "justify-self": [{ "justify-self": ["auto", ...W()] }],
      "align-content": [{ content: ["normal", ...Z()] }],
      "align-items": [{ items: [...W(), { baseline: ["", "last"] }] }],
      "align-self": [{ self: [
        "auto",
        ...W(),
        { baseline: ["", "last"] }
      ] }],
      "place-content": [{ "place-content": Z() }],
      "place-items": [{ "place-items": [...W(), "baseline"] }],
      "place-self": [{ "place-self": ["auto", ...W()] }],
      p: [{ p: i() }],
      px: [{ px: i() }],
      py: [{ py: i() }],
      ps: [{ ps: i() }],
      pe: [{ pe: i() }],
      pbs: [{ pbs: i() }],
      pbe: [{ pbe: i() }],
      pt: [{ pt: i() }],
      pr: [{ pr: i() }],
      pb: [{ pb: i() }],
      pl: [{ pl: i() }],
      m: [{ m: _() }],
      mx: [{ mx: _() }],
      my: [{ my: _() }],
      ms: [{ ms: _() }],
      me: [{ me: _() }],
      mbs: [{ mbs: _() }],
      mbe: [{ mbe: _() }],
      mt: [{ mt: _() }],
      mr: [{ mr: _() }],
      mb: [{ mb: _() }],
      ml: [{ ml: _() }],
      "space-x": [{ "space-x": i() }],
      "space-x-reverse": ["space-x-reverse"],
      "space-y": [{ "space-y": i() }],
      "space-y-reverse": ["space-y-reverse"],
      size: [{ size: T() }],
      "inline-size": [{ inline: ["auto", ...ee()] }],
      "min-inline-size": [{ "min-inline": ["auto", ...ee()] }],
      "max-inline-size": [{ "max-inline": ["none", ...ee()] }],
      "block-size": [{ block: ["auto", ...re()] }],
      "min-block-size": [{ "min-block": ["auto", ...re()] }],
      "max-block-size": [{ "max-block": ["none", ...re()] }],
      w: [{ w: [
        u,
        "screen",
        ...T()
      ] }],
      "min-w": [{ "min-w": [
        u,
        "screen",
        "none",
        ...T()
      ] }],
      "max-w": [{ "max-w": [
        u,
        "screen",
        "none",
        "prose",
        { screen: [c] },
        ...T()
      ] }],
      h: [{ h: [
        "screen",
        "lh",
        ...T()
      ] }],
      "min-h": [{ "min-h": [
        "screen",
        "lh",
        "none",
        ...T()
      ] }],
      "max-h": [{ "max-h": [
        "screen",
        "lh",
        ...T()
      ] }],
      "font-size": [{ text: [
        "base",
        o,
        $,
        E
      ] }],
      "font-smoothing": ["antialiased", "subpixel-antialiased"],
      "font-style": ["italic", "not-italic"],
      "font-weight": [{ font: [
        t,
        Pr,
        zr
      ] }],
      "font-stretch": [{ "font-stretch": [
        "ultra-condensed",
        "extra-condensed",
        "condensed",
        "semi-condensed",
        "normal",
        "semi-expanded",
        "expanded",
        "extra-expanded",
        "ultra-expanded",
        se,
        s
      ] }],
      "font-family": [{ font: [
        Sr,
        Ar,
        r
      ] }],
      "font-features": [{ "font-features": [s] }],
      "fvn-normal": ["normal-nums"],
      "fvn-ordinal": ["ordinal"],
      "fvn-slashed-zero": ["slashed-zero"],
      "fvn-figure": ["lining-nums", "oldstyle-nums"],
      "fvn-spacing": ["proportional-nums", "tabular-nums"],
      "fvn-fraction": ["diagonal-fractions", "stacked-fractions"],
      tracking: [{ tracking: [
        a,
        n,
        s
      ] }],
      "line-clamp": [{ "line-clamp": [
        m,
        "none",
        n,
        we
      ] }],
      leading: [{ leading: [d, ...i()] }],
      "list-image": [{ "list-image": [
        "none",
        n,
        s
      ] }],
      "list-style-position": [{ list: ["inside", "outside"] }],
      "list-style-type": [{ list: [
        "disc",
        "decimal",
        "none",
        n,
        s
      ] }],
      "text-alignment": [{ text: [
        "left",
        "center",
        "right",
        "justify",
        "start",
        "end"
      ] }],
      "placeholder-color": [{ placeholder: l() }],
      "text-color": [{ text: l() }],
      "text-decoration": [
        "underline",
        "overline",
        "line-through",
        "no-underline"
      ],
      "text-decoration-style": [{ decoration: [...Y(), "wavy"] }],
      "text-decoration-thickness": [{ decoration: [
        m,
        "from-font",
        "auto",
        n,
        E
      ] }],
      "text-decoration-color": [{ decoration: l() }],
      "underline-offset": [{ "underline-offset": [
        m,
        "auto",
        n,
        s
      ] }],
      "text-transform": [
        "uppercase",
        "lowercase",
        "capitalize",
        "normal-case"
      ],
      "text-overflow": [
        "truncate",
        "text-ellipsis",
        "text-clip"
      ],
      "text-wrap": [{ text: [
        "wrap",
        "nowrap",
        "balance",
        "pretty"
      ] }],
      indent: [{ indent: i() }],
      "tab-size": [{ tab: [
        I,
        n,
        s
      ] }],
      "vertical-align": [{ align: [
        "baseline",
        "top",
        "middle",
        "bottom",
        "text-top",
        "text-bottom",
        "sub",
        "super",
        n,
        s
      ] }],
      whitespace: [{ whitespace: [
        "normal",
        "nowrap",
        "pre",
        "pre-line",
        "pre-wrap",
        "break-spaces"
      ] }],
      break: [{ break: [
        "normal",
        "words",
        "all",
        "keep"
      ] }],
      wrap: [{ wrap: [
        "break-word",
        "anywhere",
        "normal"
      ] }],
      hyphens: [{ hyphens: [
        "none",
        "manual",
        "auto"
      ] }],
      content: [{ content: [
        "none",
        n,
        s
      ] }],
      "bg-attachment": [{ bg: [
        "fixed",
        "local",
        "scroll"
      ] }],
      "bg-clip": [{ "bg-clip": [
        "border",
        "padding",
        "content",
        "text"
      ] }],
      "bg-origin": [{ "bg-origin": [
        "border",
        "padding",
        "content"
      ] }],
      "bg-position": [{ bg: me() }],
      "bg-repeat": [{ bg: pe() }],
      "bg-size": [{ bg: ue() }],
      "bg-image": [{ bg: [
        "none",
        {
          linear: [
            { to: [
              "t",
              "tr",
              "r",
              "br",
              "b",
              "bl",
              "l",
              "tl"
            ] },
            I,
            n,
            s
          ],
          radial: [
            "",
            n,
            s
          ],
          conic: [
            I,
            n,
            s
          ]
        },
        Rr,
        _r
      ] }],
      "bg-color": [{ bg: l() }],
      "gradient-from-pos": [{ from: oe() }],
      "gradient-via-pos": [{ via: oe() }],
      "gradient-to-pos": [{ to: oe() }],
      "gradient-from": [{ from: l() }],
      "gradient-via": [{ via: l() }],
      "gradient-to": [{ to: l() }],
      rounded: [{ rounded: h() }],
      "rounded-s": [{ "rounded-s": h() }],
      "rounded-e": [{ "rounded-e": h() }],
      "rounded-t": [{ "rounded-t": h() }],
      "rounded-r": [{ "rounded-r": h() }],
      "rounded-b": [{ "rounded-b": h() }],
      "rounded-l": [{ "rounded-l": h() }],
      "rounded-ss": [{ "rounded-ss": h() }],
      "rounded-se": [{ "rounded-se": h() }],
      "rounded-ee": [{ "rounded-ee": h() }],
      "rounded-es": [{ "rounded-es": h() }],
      "rounded-tl": [{ "rounded-tl": h() }],
      "rounded-tr": [{ "rounded-tr": h() }],
      "rounded-br": [{ "rounded-br": h() }],
      "rounded-bl": [{ "rounded-bl": h() }],
      "border-w": [{ border: v() }],
      "border-w-x": [{ "border-x": v() }],
      "border-w-y": [{ "border-y": v() }],
      "border-w-s": [{ "border-s": v() }],
      "border-w-e": [{ "border-e": v() }],
      "border-w-bs": [{ "border-bs": v() }],
      "border-w-be": [{ "border-be": v() }],
      "border-w-t": [{ "border-t": v() }],
      "border-w-r": [{ "border-r": v() }],
      "border-w-b": [{ "border-b": v() }],
      "border-w-l": [{ "border-l": v() }],
      "divide-x": [{ "divide-x": v() }],
      "divide-x-reverse": ["divide-x-reverse"],
      "divide-y": [{ "divide-y": v() }],
      "divide-y-reverse": ["divide-y-reverse"],
      "border-style": [{ border: [
        ...Y(),
        "hidden",
        "none"
      ] }],
      "divide-style": [{ divide: [
        ...Y(),
        "hidden",
        "none"
      ] }],
      "border-color": [{ border: l() }],
      "border-color-x": [{ "border-x": l() }],
      "border-color-y": [{ "border-y": l() }],
      "border-color-s": [{ "border-s": l() }],
      "border-color-e": [{ "border-e": l() }],
      "border-color-bs": [{ "border-bs": l() }],
      "border-color-be": [{ "border-be": l() }],
      "border-color-t": [{ "border-t": l() }],
      "border-color-r": [{ "border-r": l() }],
      "border-color-b": [{ "border-b": l() }],
      "border-color-l": [{ "border-l": l() }],
      "divide-color": [{ divide: l() }],
      "outline-style": [{ outline: [
        ...Y(),
        "none",
        "hidden"
      ] }],
      "outline-offset": [{ "outline-offset": [
        m,
        n,
        s
      ] }],
      "outline-w": [{ outline: [
        "",
        m,
        $,
        E
      ] }],
      "outline-color": [{ outline: l() }],
      shadow: [{ shadow: [
        "",
        "none",
        C,
        K,
        H
      ] }],
      "shadow-color": [{ shadow: l() }],
      "inset-shadow": [{ "inset-shadow": [
        "none",
        w,
        K,
        H
      ] }],
      "inset-shadow-color": [{ "inset-shadow": l() }],
      "ring-w": [{ ring: v() }],
      "ring-w-inset": ["ring-inset"],
      "ring-color": [{ ring: l() }],
      "ring-offset-w": [{ "ring-offset": [m, E] }],
      "ring-offset-color": [{ "ring-offset": l() }],
      "inset-ring-w": [{ "inset-ring": v() }],
      "inset-ring-color": [{ "inset-ring": l() }],
      "text-shadow": [{ "text-shadow": [
        "none",
        G,
        K,
        H
      ] }],
      "text-shadow-color": [{ "text-shadow": l() }],
      opacity: [{ opacity: [
        m,
        n,
        s
      ] }],
      "mix-blend": [{ "mix-blend": [
        ...be(),
        "plus-darker",
        "plus-lighter"
      ] }],
      "bg-blend": [{ "bg-blend": be() }],
      "mask-clip": [{ "mask-clip": [
        "border",
        "padding",
        "content",
        "fill",
        "stroke",
        "view"
      ] }, "mask-no-clip"],
      "mask-composite": [{ mask: [
        "add",
        "subtract",
        "intersect",
        "exclude"
      ] }],
      "mask-image-linear-pos": [{ "mask-linear": [m] }],
      "mask-image-linear-from-pos": [{ "mask-linear-from": g() }],
      "mask-image-linear-to-pos": [{ "mask-linear-to": g() }],
      "mask-image-linear-from-color": [{ "mask-linear-from": l() }],
      "mask-image-linear-to-color": [{ "mask-linear-to": l() }],
      "mask-image-t-from-pos": [{ "mask-t-from": g() }],
      "mask-image-t-to-pos": [{ "mask-t-to": g() }],
      "mask-image-t-from-color": [{ "mask-t-from": l() }],
      "mask-image-t-to-color": [{ "mask-t-to": l() }],
      "mask-image-r-from-pos": [{ "mask-r-from": g() }],
      "mask-image-r-to-pos": [{ "mask-r-to": g() }],
      "mask-image-r-from-color": [{ "mask-r-from": l() }],
      "mask-image-r-to-color": [{ "mask-r-to": l() }],
      "mask-image-b-from-pos": [{ "mask-b-from": g() }],
      "mask-image-b-to-pos": [{ "mask-b-to": g() }],
      "mask-image-b-from-color": [{ "mask-b-from": l() }],
      "mask-image-b-to-color": [{ "mask-b-to": l() }],
      "mask-image-l-from-pos": [{ "mask-l-from": g() }],
      "mask-image-l-to-pos": [{ "mask-l-to": g() }],
      "mask-image-l-from-color": [{ "mask-l-from": l() }],
      "mask-image-l-to-color": [{ "mask-l-to": l() }],
      "mask-image-x-from-pos": [{ "mask-x-from": g() }],
      "mask-image-x-to-pos": [{ "mask-x-to": g() }],
      "mask-image-x-from-color": [{ "mask-x-from": l() }],
      "mask-image-x-to-color": [{ "mask-x-to": l() }],
      "mask-image-y-from-pos": [{ "mask-y-from": g() }],
      "mask-image-y-to-pos": [{ "mask-y-to": g() }],
      "mask-image-y-from-color": [{ "mask-y-from": l() }],
      "mask-image-y-to-color": [{ "mask-y-to": l() }],
      "mask-image-radial": [{ "mask-radial": [n, s] }],
      "mask-image-radial-from-pos": [{ "mask-radial-from": g() }],
      "mask-image-radial-to-pos": [{ "mask-radial-to": g() }],
      "mask-image-radial-from-color": [{ "mask-radial-from": l() }],
      "mask-image-radial-to-color": [{ "mask-radial-to": l() }],
      "mask-image-radial-shape": [{ "mask-radial": ["circle", "ellipse"] }],
      "mask-image-radial-size": [{ "mask-radial": [{
        closest: ["side", "corner"],
        farthest: ["side", "corner"]
      }] }],
      "mask-image-radial-pos": [{ "mask-radial-at": O() }],
      "mask-image-conic-pos": [{ "mask-conic": [m] }],
      "mask-image-conic-from-pos": [{ "mask-conic-from": g() }],
      "mask-image-conic-to-pos": [{ "mask-conic-to": g() }],
      "mask-image-conic-from-color": [{ "mask-conic-from": l() }],
      "mask-image-conic-to-color": [{ "mask-conic-to": l() }],
      "mask-mode": [{ mask: [
        "alpha",
        "luminance",
        "match"
      ] }],
      "mask-origin": [{ "mask-origin": [
        "border",
        "padding",
        "content",
        "fill",
        "stroke",
        "view"
      ] }],
      "mask-position": [{ mask: me() }],
      "mask-repeat": [{ mask: pe() }],
      "mask-size": [{ mask: ue() }],
      "mask-type": [{ "mask-type": ["alpha", "luminance"] }],
      "mask-image": [{ mask: [
        "none",
        n,
        s
      ] }],
      filter: [{ filter: [
        "",
        "none",
        n,
        s
      ] }],
      blur: [{ blur: fe() }],
      brightness: [{ brightness: [
        m,
        n,
        s
      ] }],
      contrast: [{ contrast: [
        m,
        n,
        s
      ] }],
      "drop-shadow": [{ "drop-shadow": [
        "",
        "none",
        S,
        K,
        H
      ] }],
      "drop-shadow-color": [{ "drop-shadow": l() }],
      grayscale: [{ grayscale: [
        "",
        m,
        n,
        s
      ] }],
      "hue-rotate": [{ "hue-rotate": [
        m,
        n,
        s
      ] }],
      invert: [{ invert: [
        "",
        m,
        n,
        s
      ] }],
      saturate: [{ saturate: [
        m,
        n,
        s
      ] }],
      sepia: [{ sepia: [
        "",
        m,
        n,
        s
      ] }],
      "backdrop-filter": [{ "backdrop-filter": [
        "",
        "none",
        n,
        s
      ] }],
      "backdrop-blur": [{ "backdrop-blur": fe() }],
      "backdrop-brightness": [{ "backdrop-brightness": [
        m,
        n,
        s
      ] }],
      "backdrop-contrast": [{ "backdrop-contrast": [
        m,
        n,
        s
      ] }],
      "backdrop-grayscale": [{ "backdrop-grayscale": [
        "",
        m,
        n,
        s
      ] }],
      "backdrop-hue-rotate": [{ "backdrop-hue-rotate": [
        m,
        n,
        s
      ] }],
      "backdrop-invert": [{ "backdrop-invert": [
        "",
        m,
        n,
        s
      ] }],
      "backdrop-opacity": [{ "backdrop-opacity": [
        m,
        n,
        s
      ] }],
      "backdrop-saturate": [{ "backdrop-saturate": [
        m,
        n,
        s
      ] }],
      "backdrop-sepia": [{ "backdrop-sepia": [
        "",
        m,
        n,
        s
      ] }],
      "border-collapse": [{ border: ["collapse", "separate"] }],
      "border-spacing": [{ "border-spacing": i() }],
      "border-spacing-x": [{ "border-spacing-x": i() }],
      "border-spacing-y": [{ "border-spacing-y": i() }],
      "table-layout": [{ table: ["auto", "fixed"] }],
      caption: [{ caption: ["top", "bottom"] }],
      transition: [{ transition: [
        "",
        "all",
        "colors",
        "opacity",
        "shadow",
        "transform",
        "none",
        n,
        s
      ] }],
      "transition-behavior": [{ transition: ["normal", "discrete"] }],
      duration: [{ duration: [
        m,
        "initial",
        n,
        s
      ] }],
      ease: [{ ease: [
        "linear",
        "initial",
        N,
        n,
        s
      ] }],
      delay: [{ delay: [
        m,
        n,
        s
      ] }],
      animate: [{ animate: [
        "none",
        x,
        n,
        s
      ] }],
      backface: [{ backface: ["hidden", "visible"] }],
      perspective: [{ perspective: [
        k,
        n,
        s
      ] }],
      "perspective-origin": [{ "perspective-origin": L() }],
      rotate: [{ rotate: J() }],
      "rotate-x": [{ "rotate-x": J() }],
      "rotate-y": [{ "rotate-y": J() }],
      "rotate-z": [{ "rotate-z": J() }],
      scale: [{ scale: q() }],
      "scale-x": [{ "scale-x": q() }],
      "scale-y": [{ "scale-y": q() }],
      "scale-z": [{ "scale-z": q() }],
      "scale-3d": ["scale-3d"],
      skew: [{ skew: te() }],
      "skew-x": [{ "skew-x": te() }],
      "skew-y": [{ "skew-y": te() }],
      transform: [{ transform: [
        n,
        s,
        "",
        "none",
        "gpu",
        "cpu"
      ] }],
      "transform-origin": [{ origin: L() }],
      "transform-style": [{ transform: ["3d", "flat"] }],
      translate: [{ translate: X() }],
      "translate-x": [{ "translate-x": X() }],
      "translate-y": [{ "translate-y": X() }],
      "translate-z": [{ "translate-z": X() }],
      "translate-none": ["translate-none"],
      zoom: [{ zoom: [
        I,
        n,
        s
      ] }],
      accent: [{ accent: l() }],
      appearance: [{ appearance: ["none", "auto"] }],
      "caret-color": [{ caret: l() }],
      "color-scheme": [{ scheme: [
        "normal",
        "dark",
        "light",
        "light-dark",
        "only-dark",
        "only-light"
      ] }],
      cursor: [{ cursor: [
        "auto",
        "default",
        "pointer",
        "wait",
        "text",
        "move",
        "help",
        "not-allowed",
        "none",
        "context-menu",
        "progress",
        "cell",
        "crosshair",
        "vertical-text",
        "alias",
        "copy",
        "no-drop",
        "grab",
        "grabbing",
        "all-scroll",
        "col-resize",
        "row-resize",
        "n-resize",
        "e-resize",
        "s-resize",
        "w-resize",
        "ne-resize",
        "nw-resize",
        "se-resize",
        "sw-resize",
        "ew-resize",
        "ns-resize",
        "nesw-resize",
        "nwse-resize",
        "zoom-in",
        "zoom-out",
        n,
        s
      ] }],
      "field-sizing": [{ "field-sizing": ["fixed", "content"] }],
      "pointer-events": [{ "pointer-events": ["auto", "none"] }],
      resize: [{ resize: [
        "none",
        "",
        "y",
        "x"
      ] }],
      "scroll-behavior": [{ scroll: ["auto", "smooth"] }],
      "scrollbar-thumb-color": [{ "scrollbar-thumb": l() }],
      "scrollbar-track-color": [{ "scrollbar-track": l() }],
      "scrollbar-gutter": [{ "scrollbar-gutter": [
        "auto",
        "stable",
        "both"
      ] }],
      "scrollbar-w": [{ scrollbar: [
        "auto",
        "thin",
        "none"
      ] }],
      "scroll-m": [{ "scroll-m": i() }],
      "scroll-mx": [{ "scroll-mx": i() }],
      "scroll-my": [{ "scroll-my": i() }],
      "scroll-ms": [{ "scroll-ms": i() }],
      "scroll-me": [{ "scroll-me": i() }],
      "scroll-mbs": [{ "scroll-mbs": i() }],
      "scroll-mbe": [{ "scroll-mbe": i() }],
      "scroll-mt": [{ "scroll-mt": i() }],
      "scroll-mr": [{ "scroll-mr": i() }],
      "scroll-mb": [{ "scroll-mb": i() }],
      "scroll-ml": [{ "scroll-ml": i() }],
      "scroll-p": [{ "scroll-p": i() }],
      "scroll-px": [{ "scroll-px": i() }],
      "scroll-py": [{ "scroll-py": i() }],
      "scroll-ps": [{ "scroll-ps": i() }],
      "scroll-pe": [{ "scroll-pe": i() }],
      "scroll-pbs": [{ "scroll-pbs": i() }],
      "scroll-pbe": [{ "scroll-pbe": i() }],
      "scroll-pt": [{ "scroll-pt": i() }],
      "scroll-pr": [{ "scroll-pr": i() }],
      "scroll-pb": [{ "scroll-pb": i() }],
      "scroll-pl": [{ "scroll-pl": i() }],
      "snap-align": [{ snap: [
        "start",
        "end",
        "center",
        "align-none"
      ] }],
      "snap-stop": [{ snap: ["normal", "always"] }],
      "snap-type": [{ snap: [
        "none",
        "x",
        "y",
        "both"
      ] }],
      "snap-strictness": [{ snap: ["mandatory", "proximity"] }],
      touch: [{ touch: [
        "auto",
        "none",
        "manipulation"
      ] }],
      "touch-x": [{ "touch-pan": [
        "x",
        "left",
        "right"
      ] }],
      "touch-y": [{ "touch-pan": [
        "y",
        "up",
        "down"
      ] }],
      "touch-pz": ["touch-pinch-zoom"],
      select: [{ select: [
        "none",
        "text",
        "all",
        "auto"
      ] }],
      "will-change": [{ "will-change": [
        "auto",
        "scroll",
        "contents",
        "transform",
        n,
        s
      ] }],
      fill: [{ fill: ["none", ...l()] }],
      "stroke-w": [{ stroke: [
        m,
        $,
        E,
        we
      ] }],
      stroke: [{ stroke: ["none", ...l()] }],
      "forced-color-adjust": [{ "forced-color-adjust": ["auto", "none"] }]
    },
    conflictingClassGroups: {
      "container-named": ["container-type"],
      overflow: ["overflow-x", "overflow-y"],
      overscroll: ["overscroll-x", "overscroll-y"],
      inset: [
        "inset-x",
        "inset-y",
        "inset-bs",
        "inset-be",
        "start",
        "end",
        "top",
        "right",
        "bottom",
        "left"
      ],
      "inset-x": ["right", "left"],
      "inset-y": ["top", "bottom"],
      flex: [
        "basis",
        "grow",
        "shrink"
      ],
      gap: ["gap-x", "gap-y"],
      p: [
        "px",
        "py",
        "ps",
        "pe",
        "pbs",
        "pbe",
        "pt",
        "pr",
        "pb",
        "pl"
      ],
      px: ["pr", "pl"],
      py: ["pt", "pb"],
      m: [
        "mx",
        "my",
        "ms",
        "me",
        "mbs",
        "mbe",
        "mt",
        "mr",
        "mb",
        "ml"
      ],
      mx: ["mr", "ml"],
      my: ["mt", "mb"],
      size: ["w", "h"],
      "font-size": ["leading"],
      "fvn-normal": [
        "fvn-ordinal",
        "fvn-slashed-zero",
        "fvn-figure",
        "fvn-spacing",
        "fvn-fraction"
      ],
      "fvn-ordinal": ["fvn-normal"],
      "fvn-slashed-zero": ["fvn-normal"],
      "fvn-figure": ["fvn-normal"],
      "fvn-spacing": ["fvn-normal"],
      "fvn-fraction": ["fvn-normal"],
      "line-clamp": ["display", "overflow"],
      rounded: [
        "rounded-s",
        "rounded-e",
        "rounded-t",
        "rounded-r",
        "rounded-b",
        "rounded-l",
        "rounded-ss",
        "rounded-se",
        "rounded-ee",
        "rounded-es",
        "rounded-tl",
        "rounded-tr",
        "rounded-br",
        "rounded-bl"
      ],
      "rounded-s": ["rounded-ss", "rounded-es"],
      "rounded-e": ["rounded-se", "rounded-ee"],
      "rounded-t": ["rounded-tl", "rounded-tr"],
      "rounded-r": ["rounded-tr", "rounded-br"],
      "rounded-b": ["rounded-br", "rounded-bl"],
      "rounded-l": ["rounded-tl", "rounded-bl"],
      "border-spacing": ["border-spacing-x", "border-spacing-y"],
      "border-w": [
        "border-w-x",
        "border-w-y",
        "border-w-s",
        "border-w-e",
        "border-w-bs",
        "border-w-be",
        "border-w-t",
        "border-w-r",
        "border-w-b",
        "border-w-l"
      ],
      "border-w-x": ["border-w-r", "border-w-l"],
      "border-w-y": ["border-w-t", "border-w-b"],
      "border-color": [
        "border-color-x",
        "border-color-y",
        "border-color-s",
        "border-color-e",
        "border-color-bs",
        "border-color-be",
        "border-color-t",
        "border-color-r",
        "border-color-b",
        "border-color-l"
      ],
      "border-color-x": ["border-color-r", "border-color-l"],
      "border-color-y": ["border-color-t", "border-color-b"],
      translate: [
        "translate-x",
        "translate-y",
        "translate-none"
      ],
      "translate-none": [
        "translate",
        "translate-x",
        "translate-y",
        "translate-z"
      ],
      "scroll-m": [
        "scroll-mx",
        "scroll-my",
        "scroll-ms",
        "scroll-me",
        "scroll-mbs",
        "scroll-mbe",
        "scroll-mt",
        "scroll-mr",
        "scroll-mb",
        "scroll-ml"
      ],
      "scroll-mx": ["scroll-mr", "scroll-ml"],
      "scroll-my": ["scroll-mt", "scroll-mb"],
      "scroll-p": [
        "scroll-px",
        "scroll-py",
        "scroll-ps",
        "scroll-pe",
        "scroll-pbs",
        "scroll-pbe",
        "scroll-pt",
        "scroll-pr",
        "scroll-pb",
        "scroll-pl"
      ],
      "scroll-px": ["scroll-pr", "scroll-pl"],
      "scroll-py": ["scroll-pt", "scroll-pb"],
      touch: [
        "touch-x",
        "touch-y",
        "touch-pz"
      ],
      "touch-x": ["touch"],
      "touch-y": ["touch"],
      "touch-pz": ["touch"]
    },
    conflictingClassGroupModifiers: { "font-size": ["leading"] },
    postfixLookupClassGroups: ["container-type"],
    orderSensitiveModifiers: [
      "*",
      "**",
      "after",
      "backdrop",
      "before",
      "details-content",
      "file",
      "first-letter",
      "first-line",
      "marker",
      "placeholder",
      "selection"
    ]
  };
}, Nr = /* @__PURE__ */ dr(Gr);
function Fr(...e) {
  return Nr(Ve(e));
}
function Br(e, r = "Unexpected value") {
  throw new Error(`${r}: ${String(e)}`);
}
function Dr(e) {
  return e ? e.map((r) => typeof r == "string" ? {
    value: r,
    label: r
  } : r) : [];
}
function ye(e) {
  if (e == null || typeof e == "boolean") return "";
  if (typeof e == "string" || typeof e == "number") return String(e);
  if (Array.isArray(e)) return e.map(ye).join(" ");
  if (Fe(e)) {
    const r = e.props;
    return ye(r.children);
  }
  return "";
}
function F(e, r) {
  typeof console < "u" && typeof console.warn == "function" && console.warn("[openmeet-ui wc] Ignoring invalid " + e + " value:", r);
}
function Ce(e, r) {
  if (e !== null)
    switch (r) {
      case "number": {
        const o = Number(e);
        if (!Number.isFinite(o)) {
          F(r, e);
          return;
        }
        return o;
      }
      case "boolean":
        return e !== "false" && e !== "0";
      case "json":
        try {
          return JSON.parse(e);
        } catch {
          F(r, e);
          return;
        }
      default:
        return e;
    }
}
function Tr(e, r) {
  if (r === "boolean" && typeof e == "boolean") return e;
  if (r === "number" && typeof e == "number") {
    if (!Number.isFinite(e)) {
      F(r, e);
      return;
    }
    return e;
  }
  if (r === "string" && typeof e == "string" || r === "json" && typeof e == "object" && e !== null) return e;
  if (typeof e == "string") switch (r) {
    case "boolean":
      return e !== "false" && e !== "0" && e !== "";
    case "number": {
      const o = Number(e);
      if (!Number.isFinite(o)) {
        F(r, e);
        return;
      }
      return o;
    }
    case "json":
      try {
        return JSON.parse(e);
      } catch {
        F(r, e);
        return;
      }
    default:
      return e;
  }
  if (r === "number" || r === "json") {
    F(r, e);
    return;
  }
  return e;
}
function Er(e) {
  return Array.isArray(e) ? e : [];
}
function $r(e) {
  if (e !== void 0)
    return Er(e);
}
function ze(e) {
  return e.replace(/([A-Z])/g, "-$1").toLowerCase();
}
function jr(e) {
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.from(e.children)) {
    const t = o.getAttribute("slot") ?? "", a = r.get(t) ?? [];
    a.push(o), r.set(t, a);
  }
  return r;
}
function Ur(e) {
  return e ? We.createElement("span", {
    ref: (r) => {
      r && e && r.replaceWith(e);
    },
    style: { display: "contents" }
  }) : null;
}
function Or(e) {
  const r = document.createElement("div");
  r.style.display = "contents";
  for (const o of e) r.appendChild(o);
  return r;
}
function Yr(e, r, o) {
  e.dispatchEvent(new CustomEvent(r, {
    detail: o,
    bubbles: !0,
    composed: !0
  }));
}
var Jr = class extends HTMLElement {
  _root = null;
  _reactContainer = null;
  _props = {};
  _slotContainers = /* @__PURE__ */ new Map();
  _defaultSlotContainer = null;
  _initialized = !1;
  connectedCallback() {
    setTimeout(() => this._initialize(), 0);
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null, this._reactContainer = null;
  }
  _initialize() {
    if (this._initialized) return;
    this._initialized = !0;
    const e = jr(this);
    for (const [r, o] of e) {
      const t = Or(o);
      r === "" ? this._defaultSlotContainer = t : this._slotContainers.set(r, t);
    }
    for (; this.firstChild; ) this.removeChild(this.firstChild);
    this._reactContainer = document.createElement("div"), this._reactContainer.style.display = "contents", this.appendChild(this._reactContainer), this._root = Be(this._reactContainer), this._render();
  }
  attributeChangedCallback(e, r, o) {
    this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = ze(e), o = this.propDefs[e] ?? "string";
    return Ce(this.getAttribute(r), o);
  }
  _setProp(e, r) {
    const o = this.propDefs[e] ?? "string";
    this._props[e] = Tr(r, o), this._render();
  }
  _readAllProps() {
    const e = {};
    for (const [r, o] of Object.entries(this.propDefs)) if (r in this._props) e[r] = this._props[r];
    else {
      const t = ze(r);
      e[r] = Ce(this.getAttribute(t), o);
    }
    return e;
  }
  _getSlot(e) {
    return this._slotContainers.get(e) ?? null;
  }
  _getDefaultSlot() {
    return this._defaultSlotContainer;
  }
  _render() {
    !this._root || !this._initialized || this._root.render(this._renderReact());
  }
};
function qr(e, r) {
  for (const o of Object.keys(r)) Object.defineProperty(e.prototype, o, {
    get() {
      return this._getProp(o);
    },
    set(t) {
      this._setProp(o, t);
    },
    enumerable: !0,
    configurable: !0
  });
}
function Xr(e, r) {
  typeof customElements < "u" && !customElements.get(e) && customElements.define(e, r);
}
export {
  Yr as a,
  Tr as c,
  Br as d,
  Fr as f,
  ze as i,
  Ur as l,
  Dr as m,
  Er as n,
  qr as o,
  ye as p,
  $r as r,
  Ce as s,
  Jr as t,
  Xr as u
};

//# sourceMappingURL=_shared.js.map