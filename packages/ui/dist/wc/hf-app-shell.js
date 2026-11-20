import { a as bn } from "./rolldown-runtime.js";
import { i as gn, t as mn } from "./vendor/react.js";
import { t as Dt } from "./createLucideIcon.js";
import { _ as yn, i as xn, v as Sn, y as zn } from "./sidebar.js";
import { n as Y } from "./utils.js";
import { i as wn, l as lt, o as Cn, t as Pn, u as Rn } from "./_shared.js";
import { a as Nt, i as Ln, n as ut, r as En, t as kn } from "./AppShellContent.js";
var Mn = [["path", {
  d: "m9 7-5 5 5 5",
  key: "j5w590"
}], ["path", {
  d: "m15 7 5 5-5 5",
  key: "1bl6da"
}]], Dn = Dt("chevrons-left-right", Mn), Nn = [
  ["path", {
    d: "M4 5h16",
    key: "1tepv9"
  }],
  ["path", {
    d: "M4 12h16",
    key: "1lakjw"
  }],
  ["path", {
    d: "M4 19h16",
    key: "1djgab"
  }]
], jn = Dt("menu", Nn), C = mn(), v = /* @__PURE__ */ bn(gn(), 1);
function An(e, t) {
  const n = getComputedStyle(e);
  return t * parseFloat(n.fontSize);
}
function In(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement);
  return t * parseFloat(n.fontSize);
}
function Tn(e) {
  return e / 100 * window.innerHeight;
}
function On(e) {
  return e / 100 * window.innerWidth;
}
function Fn(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function xe({ groupSize: e, panelElement: t, styleProp: n }) {
  let a;
  const [r, o] = Fn(n);
  switch (o) {
    case "%":
      a = r / 100 * e;
      break;
    case "px":
      a = r;
      break;
    case "rem":
      a = In(t, r);
      break;
    case "em":
      a = An(t, r);
      break;
    case "vh":
      a = Tn(r);
      break;
    case "vw":
      a = On(r);
      break;
  }
  return a;
}
function G(e) {
  return parseFloat(e.toFixed(3));
}
function ve({ group: e }) {
  const { orientation: t, panels: n } = e;
  return n.reduce((a, r) => (a += t === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, a), 0);
}
function Ie(e) {
  const { panels: t } = e, n = ve({ group: e });
  return n === 0 ? t.map((a) => ({
    groupResizeBehavior: a.panelConstraints.groupResizeBehavior,
    collapsedSize: 0,
    collapsible: a.panelConstraints.collapsible === !0,
    defaultSize: void 0,
    disabled: a.panelConstraints.disabled,
    minSize: 0,
    maxSize: 100,
    panelId: a.id
  })) : t.map((a) => {
    const { element: r, panelConstraints: o } = a;
    let c = 0;
    o.collapsedSize !== void 0 && (c = G(xe({
      groupSize: n,
      panelElement: r,
      styleProp: o.collapsedSize
    }) / n * 100));
    let s;
    o.defaultSize !== void 0 && (s = G(xe({
      groupSize: n,
      panelElement: r,
      styleProp: o.defaultSize
    }) / n * 100));
    let l = 0;
    o.minSize !== void 0 && (l = G(xe({
      groupSize: n,
      panelElement: r,
      styleProp: o.minSize
    }) / n * 100));
    let d = 100;
    return o.maxSize !== void 0 && (d = G(xe({
      groupSize: n,
      panelElement: r,
      styleProp: o.maxSize
    }) / n * 100)), {
      groupResizeBehavior: o.groupResizeBehavior,
      collapsedSize: c,
      collapsible: o.collapsible === !0,
      defaultSize: s,
      disabled: o.disabled,
      minSize: l,
      maxSize: d,
      panelId: a.id
    };
  });
}
function M(e, t = "Assertion error") {
  if (!e) throw Error(t);
}
function Te(e, t) {
  return Array.from(t).sort(e === "horizontal" ? $n : Bn);
}
function $n(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function Bn(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function jt(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function At(e, t) {
  return {
    x: e.x >= t.left && e.x <= t.right ? 0 : Math.min(Math.abs(e.x - t.left), Math.abs(e.x - t.right)),
    y: e.y >= t.top && e.y <= t.bottom ? 0 : Math.min(Math.abs(e.y - t.top), Math.abs(e.y - t.bottom))
  };
}
function _n({ orientation: e, rects: t, targetRect: n }) {
  const a = {
    x: n.x + n.width / 2,
    y: n.y + n.height / 2
  };
  let r, o = Number.MAX_VALUE;
  for (const c of t) {
    const { x: s, y: l } = At(a, c), d = e === "horizontal" ? s : l;
    d < o && (o = d, r = c);
  }
  return M(r, "No rect found"), r;
}
var Ee;
function Gn() {
  return Ee === void 0 && (typeof matchMedia == "function" ? Ee = !!matchMedia("(pointer:coarse)").matches : Ee = !1), Ee;
}
function It(e) {
  const { element: t, orientation: n, panels: a, separators: r } = e, o = Te(n, Array.from(t.children).filter(jt).map((h) => ({ element: h }))).map(({ element: h }) => h), c = [];
  let s = !1, l = !1, d = -1, i = -1, u = 0, y, f = [];
  {
    let h = -1;
    for (const p of o) p.hasAttribute("data-panel") && (h++, p.hasAttribute("data-disabled") || (u++, d === -1 && (d = h), i = h));
  }
  if (u > 1) {
    let h = -1;
    for (const p of o) if (p.hasAttribute("data-panel")) {
      h++;
      const b = a.find((g) => g.element === p);
      if (b) {
        if (y) {
          const g = y.element.getBoundingClientRect(), m = p.getBoundingClientRect();
          let S;
          if (l) {
            const z = n === "horizontal" ? new DOMRect(g.right, g.top, 0, g.height) : new DOMRect(g.left, g.bottom, g.width, 0), x = n === "horizontal" ? new DOMRect(m.left, m.top, 0, m.height) : new DOMRect(m.left, m.top, m.width, 0);
            switch (f.length) {
              case 0:
                S = [z, x];
                break;
              case 1: {
                const E = f[0];
                S = [E, _n({
                  orientation: n,
                  rects: [g, m],
                  targetRect: E.element.getBoundingClientRect()
                }) === g ? x : z];
                break;
              }
              default:
                S = f;
                break;
            }
          } else f.length ? S = f : S = [n === "horizontal" ? new DOMRect(g.right, m.top, m.left - g.right, m.height) : new DOMRect(m.left, g.bottom, m.width, m.top - g.bottom)];
          for (const z of S) {
            let x = "width" in z ? z : z.element.getBoundingClientRect();
            const E = Gn() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
            if (x.width < E) {
              const A = E - x.width;
              x = new DOMRect(x.x - A / 2, x.y, x.width + A, x.height);
            }
            if (x.height < E) {
              const A = E - x.height;
              x = new DOMRect(x.x, x.y - A / 2, x.width, x.height + A);
            }
            !s && !(h <= d || h > i) && c.push({
              group: e,
              groupSize: ve({ group: e }),
              panels: [y, b],
              separator: "width" in z ? void 0 : z,
              rect: x
            }), s = !1;
          }
        }
        l = !1, y = b, f = [];
      }
    } else if (p.hasAttribute("data-separator")) {
      p.ariaDisabled !== null && (s = !0);
      const b = r.find((g) => g.element === p);
      b ? f.push(b) : (y = void 0, f = []);
    } else l = !0;
  }
  return c;
}
var Tt = class {
  #e = {};
  addListener(e, t) {
    const n = this.#e[e];
    return n === void 0 ? this.#e[e] = [t] : n.includes(t) || n.push(t), () => {
      this.removeListener(e, t);
    };
  }
  emit(e, t) {
    const n = this.#e[e];
    if (n !== void 0) if (n.length === 1) n[0].call(null, t);
    else {
      let a = !1, r = null;
      const o = Array.from(n);
      for (let c = 0; c < o.length; c++) {
        const s = o[c];
        try {
          s.call(null, t);
        } catch (l) {
          r === null && (a = !0, r = l);
        }
      }
      if (a) throw r;
    }
  }
  removeAllListeners() {
    this.#e = {};
  }
  removeListener(e, t) {
    const n = this.#e[e];
    if (n !== void 0) {
      const a = n.indexOf(t);
      a >= 0 && n.splice(a, 1);
    }
  }
}, Z = /* @__PURE__ */ new Map(), Ot = new Tt();
function Hn(e) {
  Z = new Map(Z), Z.delete(e);
}
function dt(e, t) {
  for (const [n] of Z) if (n.id === e) return n;
}
function te(e, t) {
  for (const [n, a] of Z) if (n.id === e) return a;
  if (t) throw Error(`Could not find data for Group with id ${e}`);
}
function le() {
  return Z;
}
function Ge(e, t) {
  return Ot.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function ee(e, t) {
  const n = Z.get(e);
  Z = new Map(Z), Z.set(e, t), Ot.emit("groupChange", {
    group: e,
    prev: n,
    next: t
  });
}
function Wn(e, t, n) {
  let a, r = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const o of t) {
    const c = At(n, o.rect);
    switch (e) {
      case "horizontal":
        c.x <= r.x && (a = o, r = c);
        break;
      case "vertical":
        c.y <= r.y && (a = o, r = c);
        break;
    }
  }
  return a ? {
    distance: r,
    hitRegion: a
  } : void 0;
}
function Vn(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function qn(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: ft(e),
    b: ft(t)
  };
  let a;
  for (; n.a.at(-1) === n.b.at(-1); ) a = n.a.pop(), n.b.pop();
  M(a, "Stacking order can only be calculated for elements with a common ancestor");
  const r = {
    a: pt(ct(n.a)),
    b: pt(ct(n.b))
  };
  if (r.a === r.b) {
    const o = a.childNodes, c = {
      a: n.a.at(-1),
      b: n.b.at(-1)
    };
    let s = o.length;
    for (; s--; ) {
      const l = o[s];
      if (l === c.a) return 1;
      if (l === c.b) return -1;
    }
  }
  return Math.sign(r.a - r.b);
}
var Un = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function Yn(e) {
  const t = getComputedStyle(Ft(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function Xn(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || Yn(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || Un.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function ct(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (M(n, "Missing node"), Xn(n)) return n;
  }
  return null;
}
function pt(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function ft(e) {
  const t = [];
  for (; e; ) t.push(e), e = Ft(e);
  return t;
}
function Ft(e) {
  const { parentNode: t } = e;
  return Vn(t) ? t.host : t;
}
function Kn(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function Jn({ groupElement: e, hitRegion: t, pointerEventTarget: n }) {
  if (!jt(n) || n.contains(e) || e.contains(n)) return !0;
  if (qn(n, e) > 0) {
    let a = n;
    for (; a; ) {
      if (a.contains(e)) return !0;
      if (Kn(a.getBoundingClientRect(), t)) return !1;
      a = a.parentElement;
    }
  }
  return !0;
}
function He(e, t) {
  const n = [];
  return t.forEach((a, r) => {
    if (r.disabled) return;
    const o = It(r), c = Wn(r.orientation, o, {
      x: e.clientX,
      y: e.clientY
    });
    c && c.distance.x <= 0 && c.distance.y <= 0 && Jn({
      groupElement: r.element,
      hitRegion: c.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(c.hitRegion);
  }), n;
}
function Zn(e, t) {
  if (e.length !== t.length) return !1;
  for (let n = 0; n < e.length; n++) if (e[n] != t[n]) return !1;
  return !0;
}
function O(e, t, n = 0) {
  return Math.abs(G(e) - G(t)) <= n;
}
function J(e, t) {
  return O(e, t) ? 0 : e > t ? 1 : -1;
}
function pe({ overrideDisabledPanels: e, panelConstraints: t, prevSize: n, size: a }) {
  const { collapsedSize: r = 0, collapsible: o, disabled: c, maxSize: s = 100, minSize: l = 0 } = t;
  if (c && !e) return n;
  if (J(a, l) < 0) if (o) {
    const d = (r + l) / 2;
    J(a, d) < 0 ? a = r : a = l;
  } else a = l;
  return a = Math.min(s, a), a = G(a), a;
}
function ze({ delta: e, initialLayout: t, panelConstraints: n, pivotIndices: a, prevLayout: r, trigger: o }) {
  if (O(e, 0)) return t;
  const c = o === "imperative-api", s = Object.values(t), l = Object.values(r), d = [...s], [i, u] = a;
  M(i != null, "Invalid first pivot index"), M(u != null, "Invalid second pivot index");
  let y = 0;
  switch (o) {
    case "keyboard":
      {
        const h = e < 0 ? u : i, p = n[h];
        M(p, `Panel constraints not found for index ${h}`);
        const { collapsedSize: b = 0, collapsible: g, minSize: m = 0 } = p;
        if (g) {
          const S = s[h];
          if (M(S != null, `Previous layout not found for panel index ${h}`), O(S, b)) {
            const z = m - S;
            J(z, Math.abs(e)) > 0 && (e = e < 0 ? 0 - z : z);
          }
        }
      }
      {
        const h = e < 0 ? i : u, p = n[h];
        M(p, `No panel constraints found for index ${h}`);
        const { collapsedSize: b = 0, collapsible: g, minSize: m = 0 } = p;
        if (g) {
          const S = s[h];
          if (M(S != null, `Previous layout not found for panel index ${h}`), O(S, m)) {
            const z = S - b;
            J(z, Math.abs(e)) > 0 && (e = e < 0 ? 0 - z : z);
          }
        }
      }
      break;
    default: {
      const h = e < 0 ? u : i, p = n[h];
      M(p, `Panel constraints not found for index ${h}`);
      const b = s[h], { collapsible: g, collapsedSize: m, minSize: S } = p;
      if (g && J(b, S) < 0) if (e > 0) {
        const z = S - m, x = z / 2;
        J(b + e, S) < 0 && (e = J(e, x) <= 0 ? 0 : z);
      } else {
        const z = S - m, x = 100 - z / 2;
        J(b - e, S) < 0 && (e = J(100 + e, x) > 0 ? 0 : -z);
      }
      break;
    }
  }
  {
    const h = e < 0 ? 1 : -1;
    let p = e < 0 ? u : i, b = 0;
    for (; ; ) {
      const m = s[p];
      M(m != null, `Previous layout not found for panel index ${p}`);
      const S = pe({
        overrideDisabledPanels: c,
        panelConstraints: n[p],
        prevSize: m,
        size: 100
      }) - m;
      if (b += S, p += h, p < 0 || p >= n.length) break;
    }
    const g = Math.min(Math.abs(e), Math.abs(b));
    e = e < 0 ? 0 - g : g;
  }
  {
    let h = e < 0 ? i : u;
    for (; h >= 0 && h < n.length; ) {
      const p = Math.abs(e) - Math.abs(y), b = s[h];
      M(b != null, `Previous layout not found for panel index ${h}`);
      const g = b - p, m = pe({
        overrideDisabledPanels: c,
        panelConstraints: n[h],
        prevSize: b,
        size: g
      });
      if (!O(b, m) && (y += b - m, d[h] = m, y.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, { numeric: !0 }) >= 0)) break;
      e < 0 ? h-- : h++;
    }
  }
  if (Zn(l, d)) return r;
  {
    const h = e < 0 ? u : i, p = s[h];
    M(p != null, `Previous layout not found for panel index ${h}`);
    const b = p + y, g = pe({
      overrideDisabledPanels: c,
      panelConstraints: n[h],
      prevSize: p,
      size: b
    });
    if (d[h] = g, !O(g, b)) {
      let m = b - g, S = e < 0 ? u : i;
      for (; S >= 0 && S < n.length; ) {
        const z = d[S];
        M(z != null, `Previous layout not found for panel index ${S}`);
        const x = z + m, E = pe({
          overrideDisabledPanels: c,
          panelConstraints: n[S],
          prevSize: z,
          size: x
        });
        if (O(z, E) || (m -= E - z, d[S] = E), O(m, 0)) break;
        e > 0 ? S-- : S++;
      }
    }
  }
  if (!O(Object.values(d).reduce((h, p) => p + h, 0), 100, 0.1)) return r;
  const f = Object.keys(r);
  return d.reduce((h, p, b) => (h[f[b]] = p, h), {});
}
function oe(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length) return !1;
  for (const n in e) if (t[n] === void 0 || J(e[n], t[n]) !== 0) return !1;
  return !0;
}
function ie({ layout: e, panelConstraints: t }) {
  const n = Object.values(e), a = [...n], r = a.reduce((s, l) => s + l, 0);
  if (a.length !== t.length) throw Error(`Invalid ${t.length} panel layout: ${a.map((s) => `${s}%`).join(", ")}`);
  if (!O(r, 100) && a.length > 0) for (let s = 0; s < t.length; s++) {
    const l = a[s];
    M(l != null, `No layout data found for index ${s}`), a[s] = 100 / r * l;
  }
  let o = 0;
  for (let s = 0; s < t.length; s++) {
    const l = n[s];
    M(l != null, `No layout data found for index ${s}`);
    const d = a[s];
    M(d != null, `No layout data found for index ${s}`);
    const i = pe({
      overrideDisabledPanels: !0,
      panelConstraints: t[s],
      prevSize: l,
      size: d
    });
    d != i && (o += d - i, a[s] = i);
  }
  if (!O(o, 0)) for (let s = 0; s < t.length; s++) {
    const l = a[s];
    M(l != null, `No layout data found for index ${s}`);
    const d = l + o, i = pe({
      overrideDisabledPanels: !0,
      panelConstraints: t[s],
      prevSize: l,
      size: d
    });
    if (l !== i && (o -= i - l, a[s] = i, O(o, 0))) break;
  }
  const c = Object.keys(e);
  return a.reduce((s, l, d) => (s[c[d]] = l, s), {});
}
function $t({ groupId: e, panelId: t }) {
  const n = () => {
    const l = le();
    for (const [d, { defaultLayoutDeferred: i, derivedPanelConstraints: u, layout: y, groupSize: f, separatorToPanels: h }] of l) if (d.id === e) return {
      defaultLayoutDeferred: i,
      derivedPanelConstraints: u,
      group: d,
      groupSize: f,
      layout: y,
      separatorToPanels: h
    };
    throw Error(`Group ${e} not found`);
  }, a = () => {
    const l = n().derivedPanelConstraints.find((d) => d.panelId === t);
    if (l !== void 0) return l;
    throw Error(`Panel constraints not found for Panel ${t}`);
  }, r = () => {
    const l = n().group.panels.find((d) => d.id === t);
    if (l !== void 0) return l;
    throw Error(`Layout not found for Panel ${t}`);
  }, o = () => {
    const l = n().layout[t];
    if (l !== void 0) return l;
    throw Error(`Layout not found for Panel ${t}`);
  }, c = ({ nextSize: l, panels: d, prevLayout: i, derivedPanelConstraints: u }) => {
    const y = o(), f = d.findIndex((b) => b.id === t), h = f === 0, p = f === d.length - 1;
    if (p && l < y && (h || d.slice(0, f).every((b, g) => {
      const m = u[g];
      return m?.collapsible && O(m.collapsedSize, i[m.panelId]);
    }))) {
      const b = d.slice(0, f).reduce((g, m) => g + i[m.id], 0);
      return {
        ...i,
        [t]: G(100 - b)
      };
    }
    return ze({
      delta: p ? y - l : l - y,
      initialLayout: i,
      panelConstraints: u,
      pivotIndices: p ? [f - 1, f] : [f, f + 1],
      prevLayout: i,
      trigger: "imperative-api"
    });
  }, s = (l) => {
    if (l === o()) return;
    const { defaultLayoutDeferred: d, derivedPanelConstraints: i, group: u, groupSize: y, layout: f, separatorToPanels: h } = n(), p = ie({
      layout: c({
        nextSize: l,
        panels: u.panels,
        prevLayout: f,
        derivedPanelConstraints: i
      }),
      panelConstraints: i
    });
    oe(f, p) || ee(u, {
      defaultLayoutDeferred: d,
      derivedPanelConstraints: i,
      groupSize: y,
      layout: p,
      separatorToPanels: h
    });
  };
  return {
    collapse: () => {
      const { collapsible: l, collapsedSize: d } = a(), { mutableValues: i } = r(), u = o();
      l && u !== d && (i.expandToSize = u, s(d));
    },
    expand: () => {
      const { collapsible: l, collapsedSize: d, minSize: i } = a(), { mutableValues: u } = r(), y = o();
      if (l && y === d) {
        let f = u.expandToSize ?? i;
        f === 0 && (f = 1), s(f);
      }
    },
    getSize: () => {
      const { group: l } = n(), d = o(), { element: i } = r();
      return {
        asPercentage: d,
        inPixels: l.orientation === "horizontal" ? i.offsetWidth : i.offsetHeight
      };
    },
    isCollapsed: () => {
      const { collapsible: l, collapsedSize: d } = a(), i = o();
      return l && O(d, i);
    },
    resize: (l) => {
      const { group: d } = n(), { element: i } = r(), u = ve({ group: d });
      s(G(xe({
        groupSize: u,
        panelElement: i,
        styleProp: l
      }) / u * 100));
    }
  };
}
function ht(e) {
  e.defaultPrevented || He(e, le()).forEach((t) => {
    if (t.separator && !t.separator.disableDoubleClick) {
      const n = t.panels.find((a) => a.panelConstraints.defaultSize !== void 0);
      if (n) {
        const a = n.panelConstraints.defaultSize, r = $t({
          groupId: t.group.id,
          panelId: n.id
        });
        r && a !== void 0 && (r.resize(a), e.preventDefault());
      }
    }
  });
}
function Me(e) {
  const t = le();
  for (const [n] of t) if (n.separators.some((a) => a.element === e)) return n;
  throw Error("Could not find parent Group for separator element");
}
function Bt({ groupId: e }) {
  const t = () => {
    const n = le();
    for (const [a, r] of n) if (a.id === e) return {
      group: a,
      ...r
    };
    throw Error(`Could not find Group with id "${e}"`);
  };
  return {
    getLayout() {
      const { defaultLayoutDeferred: n, layout: a } = t();
      return n ? {} : a;
    },
    setLayout(n) {
      const { defaultLayoutDeferred: a, derivedPanelConstraints: r, group: o, groupSize: c, layout: s, separatorToPanels: l } = t(), d = ie({
        layout: n,
        panelConstraints: r
      });
      return a ? s : (oe(s, d) || ee(o, {
        defaultLayoutDeferred: a,
        derivedPanelConstraints: r,
        groupSize: c,
        layout: d,
        separatorToPanels: l
      }), d);
    }
  };
}
function re(e, t) {
  const n = Me(e), a = te(n.id, !0), r = n.separators.find((d) => d.element === e);
  M(r, "Matching separator not found");
  const o = a.separatorToPanels.get(r);
  M(o, "Matching panels not found");
  const c = o.map((d) => n.panels.indexOf(d)), s = Bt({ groupId: n.id }).getLayout(), l = ie({
    layout: ze({
      delta: t,
      initialLayout: s,
      panelConstraints: a.derivedPanelConstraints,
      pivotIndices: c,
      prevLayout: s,
      trigger: "keyboard"
    }),
    panelConstraints: a.derivedPanelConstraints
  });
  oe(s, l) || ee(n, {
    defaultLayoutDeferred: a.defaultLayoutDeferred,
    derivedPanelConstraints: a.derivedPanelConstraints,
    groupSize: a.groupSize,
    layout: l,
    separatorToPanels: a.separatorToPanels
  });
}
function vt(e) {
  if (e.defaultPrevented) return;
  const t = e.currentTarget, n = Me(t);
  if (!n.disabled) switch (e.key) {
    case "ArrowDown":
      e.preventDefault(), n.orientation === "vertical" && re(t, 5);
      break;
    case "ArrowLeft":
      e.preventDefault(), n.orientation === "horizontal" && re(t, -5);
      break;
    case "ArrowRight":
      e.preventDefault(), n.orientation === "horizontal" && re(t, 5);
      break;
    case "ArrowUp":
      e.preventDefault(), n.orientation === "vertical" && re(t, -5);
      break;
    case "End":
      e.preventDefault(), re(t, 100);
      break;
    case "Enter": {
      e.preventDefault();
      const a = Me(t), { derivedPanelConstraints: r, layout: o, separatorToPanels: c } = te(a.id, !0), s = a.separators.find((u) => u.element === t);
      M(s, "Matching separator not found");
      const l = c.get(s);
      M(l, "Matching panels not found");
      const d = l[0], i = r.find((u) => u.panelId === d.id);
      if (M(i, "Panel metadata not found"), i.collapsible) {
        const u = o[d.id];
        re(t, (i.collapsedSize === u ? a.mutableState.expandedPanelSizes[d.id] ?? i.minSize : i.collapsedSize) - u);
      }
      break;
    }
    case "F6": {
      e.preventDefault();
      const a = Me(t).separators.map((o) => o.element), r = Array.from(a).findIndex((o) => o === e.currentTarget);
      M(r !== null, "Index not found"), a[e.shiftKey ? r > 0 ? r - 1 : a.length - 1 : r + 1 < a.length ? r + 1 : 0].focus({ preventScroll: !0 });
      break;
    }
    case "Home":
      e.preventDefault(), re(t, -100);
      break;
  }
}
var fe = {
  cursorFlags: 0,
  state: "inactive"
}, We = new Tt();
function se() {
  return fe;
}
function Qn(e) {
  return We.addListener("change", e);
}
function ea(e) {
  const t = fe, n = { ...fe };
  n.cursorFlags = e, fe = n, We.emit("change", {
    prev: t,
    next: n
  });
}
function he(e) {
  const t = fe;
  fe = e, We.emit("change", {
    prev: t,
    next: e
  });
}
function bt(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0) return;
  const t = le(), n = He(e, t), a = /* @__PURE__ */ new Map();
  let r = !1;
  n.forEach((o) => {
    o.separator && (r || (r = !0, o.separator.element.focus({
      focusVisible: !1,
      preventScroll: !0
    })));
    const c = t.get(o.group);
    c && a.set(o.group, c.layout);
  }), he({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: a,
    pointerDownAtPoint: {
      x: e.clientX,
      y: e.clientY
    },
    state: "active"
  }), n.length && e.preventDefault();
}
var ta = (e) => e, je = () => {
}, _t = 1, Gt = 2, Ht = 4, Wt = 8, gt = 3, mt = 12, ke;
function yt() {
  return ke === void 0 && (ke = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (ke = !0)), ke;
}
function na({ cursorFlags: e, groups: t, state: n }) {
  let a = 0, r = 0;
  switch (n) {
    case "active":
    case "hover":
      t.forEach((o) => {
        if (!o.mutableState.disableCursor) switch (o.orientation) {
          case "horizontal":
            a++;
            break;
          case "vertical":
            r++;
            break;
        }
      });
  }
  if (!(a === 0 && r === 0)) {
    switch (n) {
      case "active":
        if (e && yt()) {
          const o = (e & _t) !== 0, c = (e & Gt) !== 0, s = (e & Ht) !== 0, l = (e & Wt) !== 0;
          if (o) return s ? "se-resize" : l ? "ne-resize" : "e-resize";
          if (c) return s ? "sw-resize" : l ? "nw-resize" : "w-resize";
          if (s) return "s-resize";
          if (l) return "n-resize";
        }
        break;
    }
    return yt() ? a > 0 && r > 0 ? "move" : a > 0 ? "ew-resize" : "ns-resize" : a > 0 && r > 0 ? "grab" : a > 0 ? "col-resize" : "row-resize";
  }
}
var xt = /* @__PURE__ */ new WeakMap();
function Ve(e) {
  if (e.defaultView === null || e.defaultView === void 0) return;
  let { prevStyle: t, styleSheet: n } = xt.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [...e.adoptedStyleSheets, n]));
  const a = se();
  switch (a.state) {
    case "active":
    case "hover": {
      const r = na({
        cursorFlags: a.cursorFlags,
        groups: a.hitRegions.map((c) => c.group),
        state: a.state
      }), o = `*, *:hover {cursor: ${r} !important; }`;
      if (t === o) return;
      t = o, r ? n.cssRules.length === 0 ? n.insertRule(o) : n.replaceSync(o) : n.cssRules.length === 1 && n.deleteRule(0);
      break;
    }
    case "inactive":
      t = void 0, n.cssRules.length === 1 && n.deleteRule(0);
      break;
  }
  xt.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
function Vt({ document: e, event: t, hitRegions: n, initialLayoutMap: a, mountedGroups: r, pointerDownAtPoint: o, prevCursorFlags: c }) {
  let s = 0;
  n.forEach((d) => {
    const { group: i, groupSize: u } = d, { orientation: y, panels: f } = i, { disableCursor: h } = i.mutableState;
    let p = 0;
    o ? y === "horizontal" ? p = (t.clientX - o.x) / u * 100 : p = (t.clientY - o.y) / u * 100 : y === "horizontal" ? p = t.clientX < 0 ? -100 : 100 : p = t.clientY < 0 ? -100 : 100;
    const b = a.get(i), g = r.get(i);
    if (!b || !g) return;
    const { defaultLayoutDeferred: m, derivedPanelConstraints: S, groupSize: z, layout: x, separatorToPanels: E } = g;
    if (S && x && E) {
      const A = ze({
        delta: p,
        initialLayout: b,
        panelConstraints: S,
        pivotIndices: d.panels.map((I) => f.indexOf(I)),
        prevLayout: x,
        trigger: "mouse-or-touch"
      });
      if (oe(A, x)) {
        if (p !== 0 && !h) switch (y) {
          case "horizontal":
            s |= p < 0 ? _t : Gt;
            break;
          case "vertical":
            s |= p < 0 ? Ht : Wt;
            break;
        }
      } else ee(d.group, {
        defaultLayoutDeferred: m,
        derivedPanelConstraints: S,
        groupSize: z,
        layout: A,
        separatorToPanels: E
      });
    }
  });
  let l = 0;
  t.movementX === 0 ? l |= c & gt : l |= s & gt, t.movementY === 0 ? l |= c & mt : l |= s & mt, ea(l), Ve(e);
}
function St(e) {
  const t = le(), n = se();
  n.state === "active" && Vt({
    document: e.currentTarget,
    event: e,
    hitRegions: n.hitRegions,
    initialLayoutMap: n.initialLayoutMap,
    mountedGroups: t,
    prevCursorFlags: n.cursorFlags
  });
}
function zt(e) {
  if (e.defaultPrevented) return;
  const t = se(), n = le();
  switch (t.state) {
    case "active":
      if (e.buttons === 0) {
        he({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((a) => {
          const r = te(a.group.id, !0);
          ee(a.group, r);
        });
        return;
      }
      for (const a of t.hitRegions) if (a.separator) {
        const { element: r } = a.separator;
        r.hasPointerCapture?.(e.pointerId) || r.setPointerCapture?.(e.pointerId);
      }
      Vt({
        document: e.currentTarget,
        event: e,
        hitRegions: t.hitRegions,
        initialLayoutMap: t.initialLayoutMap,
        mountedGroups: n,
        pointerDownAtPoint: t.pointerDownAtPoint,
        prevCursorFlags: t.cursorFlags
      });
      break;
    default: {
      const a = He(e, n);
      a.length === 0 ? t.state !== "inactive" && he({
        cursorFlags: 0,
        state: "inactive"
      }) : he({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), Ve(e.currentTarget);
      break;
    }
  }
}
function wt(e) {
  e.relatedTarget instanceof HTMLIFrameElement && se().state === "hover" && he({
    cursorFlags: 0,
    state: "inactive"
  });
}
function Ct(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0) return;
  const t = se();
  t.state === "active" && (he({
    cursorFlags: 0,
    state: "inactive"
  }), t.hitRegions.length > 0 && (Ve(e.currentTarget), t.hitRegions.forEach((n) => {
    const a = te(n.group.id, !0);
    ee(n.group, a);
  }), e.preventDefault()));
}
function Pt(e) {
  let t = 0, n = 0;
  const a = {};
  for (const o of e) if (o.defaultSize !== void 0) {
    t++;
    const c = G(o.defaultSize);
    n += c, a[o.panelId] = c;
  } else a[o.panelId] = void 0;
  const r = e.length - t;
  if (r !== 0) {
    const o = G((100 - n) / r);
    for (const c of e) c.defaultSize === void 0 && (a[c.panelId] = o);
  }
  return a;
}
function aa(e, t, n) {
  if (!n[0]) return;
  const a = e.panels.find((l) => l.element === t);
  if (!a || !a.onResize) return;
  const r = ve({ group: e }), o = e.orientation === "horizontal" ? a.element.offsetWidth : a.element.offsetHeight, c = a.mutableValues.prevSize, s = {
    asPercentage: G(o / r * 100),
    inPixels: o
  };
  a.mutableValues.prevSize = s, a.onResize(s, a.id, c);
}
function ra(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length) return !1;
  for (const n in e) if (e[n] !== t[n]) return !1;
  return !0;
}
function oa({ group: e, nextGroupSize: t, prevGroupSize: n, prevLayout: a }) {
  if (n <= 0 || t <= 0 || n === t) return a;
  let r = 0, o = 0, c = !1;
  const s = /* @__PURE__ */ new Map(), l = [];
  for (const u of e.panels) {
    const y = a[u.id] ?? 0;
    if (u.panelConstraints.groupResizeBehavior === "preserve-pixel-size") {
      c = !0;
      const f = G(y / 100 * n / t * 100);
      s.set(u.id, f), r += f;
    } else
      l.push(u.id), o += y;
  }
  if (!c || l.length === 0) return a;
  const d = 100 - r, i = { ...a };
  if (s.forEach((u, y) => {
    i[y] = u;
  }), o > 0) for (const u of l) i[u] = G((a[u] ?? 0) / o * d);
  else {
    const u = G(d / l.length);
    for (const y of l) i[y] = u;
  }
  return i;
}
function ia(e, t) {
  const n = e.map((r) => r.id), a = Object.keys(t);
  if (n.length !== a.length) return !1;
  for (const r of n) if (!a.includes(r)) return !1;
  return !0;
}
var ce = /* @__PURE__ */ new Map();
function sa(e) {
  let t = !0;
  M(e.element.ownerDocument.defaultView, "Cannot register an unmounted Group");
  const n = e.element.ownerDocument.defaultView.ResizeObserver, a = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), o = new n((f) => {
    for (const h of f) {
      const { borderBoxSize: p, target: b } = h;
      if (b === e.element) {
        if (t) {
          const g = ve({ group: e });
          if (g === 0) return;
          const m = te(e.id);
          if (!m) return;
          const S = Ie(e), z = m.defaultLayoutDeferred ? Pt(S) : m.layout, x = ie({
            layout: oa({
              group: e,
              nextGroupSize: g,
              prevGroupSize: m.groupSize,
              prevLayout: z
            }),
            panelConstraints: S
          });
          if (!m.defaultLayoutDeferred && oe(m.layout, x) && ra(m.derivedPanelConstraints, S) && m.groupSize === g) return;
          ee(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: S,
            groupSize: g,
            layout: x,
            separatorToPanels: m.separatorToPanels
          });
        }
      } else aa(e, b, p);
    }
  });
  o.observe(e.element), e.panels.forEach((f) => {
    M(!a.has(f.id), `Panel ids must be unique; id "${f.id}" was used more than once`), a.add(f.id), f.onResize && o.observe(f.element);
  });
  const c = ve({ group: e }), s = Ie(e), l = e.panels.map(({ id: f }) => f).join(",");
  let d = e.mutableState.defaultLayout;
  d && (ia(e.panels, d) || (d = void 0));
  const i = ie({
    layout: e.mutableState.layouts[l] ?? d ?? Pt(s),
    panelConstraints: s
  }), u = e.element.ownerDocument;
  ce.set(u, (ce.get(u) ?? 0) + 1);
  const y = /* @__PURE__ */ new Map();
  return It(e).forEach((f) => {
    f.separator && y.set(f.separator, f.panels);
  }), ee(e, {
    defaultLayoutDeferred: c === 0,
    derivedPanelConstraints: s,
    groupSize: c,
    layout: i,
    separatorToPanels: y
  }), e.separators.forEach((f) => {
    M(!r.has(f.id), `Separator ids must be unique; id "${f.id}" was used more than once`), r.add(f.id), f.element.addEventListener("keydown", vt);
  }), ce.get(u) === 1 && (u.addEventListener("dblclick", ht, !0), u.addEventListener("pointerdown", bt, !0), u.addEventListener("pointerleave", St), u.addEventListener("pointermove", zt), u.addEventListener("pointerout", wt), u.addEventListener("pointerup", Ct, !0)), function() {
    t = !1, ce.set(u, Math.max(0, (ce.get(u) ?? 0) - 1)), Hn(e), e.separators.forEach((f) => {
      f.element.removeEventListener("keydown", vt);
    }), ce.get(u) || (u.removeEventListener("dblclick", ht, !0), u.removeEventListener("pointerdown", bt, !0), u.removeEventListener("pointerleave", St), u.removeEventListener("pointermove", zt), u.removeEventListener("pointerout", wt), u.removeEventListener("pointerup", Ct, !0)), o.disconnect();
  };
}
function la() {
  const [e, t] = (0, v.useState)({});
  return [e, (0, v.useCallback)(() => t({}), [])];
}
function qe(e) {
  const t = (0, v.useId)();
  return `${e ?? t}`;
}
var ue = typeof window < "u" ? v.useLayoutEffect : v.useEffect;
function Se(e) {
  const t = (0, v.useRef)(e);
  return ue(() => {
    t.current = e;
  }, [e]), (0, v.useCallback)((...n) => t.current?.(...n), [t]);
}
function Ue(...e) {
  return Se((t) => {
    e.forEach((n) => {
      if (n) switch (typeof n) {
        case "function":
          n(t);
          break;
        case "object":
          n.current = t;
          break;
      }
    });
  });
}
function Ye(e) {
  const t = (0, v.useRef)({ ...e });
  return ue(() => {
    for (const n in e) t.current[n] = e[n];
  }, [e]), t.current;
}
var qt = (0, v.createContext)(null);
function ua(e, t) {
  const n = (0, v.useRef)({
    getLayout: () => ({}),
    setLayout: ta
  });
  (0, v.useImperativeHandle)(t, () => n.current, []), ue(() => {
    Object.assign(n.current, Bt({ groupId: e }));
  });
}
function Ut({ children: e, className: t, defaultLayout: n, disableCursor: a, disabled: r, elementRef: o, groupRef: c, id: s, onLayoutChange: l, onLayoutChanged: d, orientation: i = "horizontal", resizeTargetMinimumSize: u = {
  coarse: 20,
  fine: 10
}, style: y, ...f }) {
  const h = (0, v.useRef)({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), p = Se((P) => {
    oe(h.current.onLayoutChange, P) || (h.current.onLayoutChange = P, l?.(P));
  }), b = Se((P) => {
    oe(h.current.onLayoutChanged, P) || (h.current.onLayoutChanged = P, d?.(P));
  }), g = qe(s), m = (0, v.useRef)(null), [S, z] = la(), x = (0, v.useRef)({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: u,
    separators: []
  }), E = Ue(m, o);
  ua(g, c);
  const A = Se((P, R) => {
    const D = se(), L = dt(P), j = te(P);
    if (j) {
      let F = !1;
      return D.state === "active" && (F = D.hitRegions.some((ne) => ne.group === L)), {
        flexGrow: j.layout[R] ?? 1,
        pointerEvents: F ? "none" : void 0
      };
    }
    if (n?.[R]) return { flexGrow: n?.[R] };
  }), I = Ye({
    defaultLayout: n,
    disableCursor: a
  }), V = (0, v.useMemo)(() => ({
    get disableCursor() {
      return !!I.disableCursor;
    },
    getPanelStyles: A,
    id: g,
    orientation: i,
    registerPanel: (P) => {
      const R = x.current;
      return R.panels = Te(i, [...R.panels, P]), z(), () => {
        R.panels = R.panels.filter((D) => D !== P), z();
      };
    },
    registerSeparator: (P) => {
      const R = x.current;
      return R.separators = Te(i, [...R.separators, P]), z(), () => {
        R.separators = R.separators.filter((D) => D !== P), z();
      };
    },
    updatePanelProps: (P, { disabled: R }) => {
      const D = x.current.panels.find((F) => F.id === P);
      D && (D.panelConstraints.disabled = R);
      const L = dt(g), j = te(g);
      L && j && ee(L, {
        ...j,
        derivedPanelConstraints: Ie(L)
      });
    },
    updateSeparatorProps: (P, { disabled: R, disableDoubleClick: D }) => {
      const L = x.current.separators.find((j) => j.id === P);
      L && (L.disabled = R, L.disableDoubleClick = D);
    }
  }), [
    A,
    g,
    z,
    i,
    I
  ]), U = (0, v.useRef)(null);
  return ue(() => {
    const P = m.current;
    if (P === null) return;
    const R = x.current;
    let D;
    if (I.defaultLayout !== void 0 && Object.keys(I.defaultLayout).length === R.panels.length) {
      D = {};
      for (const H of R.panels) {
        const $ = I.defaultLayout[H.id];
        $ !== void 0 && (D[H.id] = $);
      }
    }
    const L = {
      disabled: !!r,
      element: P,
      id: g,
      mutableState: {
        defaultLayout: D,
        disableCursor: !!I.disableCursor,
        expandedPanelSizes: x.current.lastExpandedPanelSizes,
        layouts: x.current.layouts
      },
      orientation: i,
      panels: R.panels,
      resizeTargetMinimumSize: R.resizeTargetMinimumSize,
      separators: R.separators
    };
    U.current = L;
    const j = sa(L), { defaultLayoutDeferred: F, derivedPanelConstraints: ne, layout: de } = te(L.id, !0);
    !F && ne.length > 0 && (p(de), b(de));
    const Q = Ge(g, (H) => {
      const { defaultLayoutDeferred: $, derivedPanelConstraints: ae, layout: W } = H.next;
      if ($ || ae.length === 0) return;
      const De = L.panels.map(({ id: B }) => B).join(",");
      L.mutableState.layouts[De] = W, ae.forEach((B) => {
        if (B.collapsible) {
          const { layout: X } = H.prev ?? {};
          if (X) {
            const _ = O(B.collapsedSize, W[B.panelId]), be = O(B.collapsedSize, X[B.panelId]);
            _ && !be && (L.mutableState.expandedPanelSizes[B.panelId] = X[B.panelId]);
          }
        }
      });
      const Ne = se().state !== "active";
      p(W), Ne && b(W);
    });
    return () => {
      U.current = null, j(), Q();
    };
  }, [
    r,
    g,
    b,
    p,
    i,
    S,
    I
  ]), (0, v.useEffect)(() => {
    const P = U.current;
    P && (P.mutableState.defaultLayout = n, P.mutableState.disableCursor = !!a);
  }), /* @__PURE__ */ (0, C.jsx)(qt.Provider, {
    value: V,
    children: /* @__PURE__ */ (0, C.jsx)("div", {
      ...f,
      className: t,
      "data-group": !0,
      "data-testid": g,
      id: g,
      ref: E,
      style: {
        height: "100%",
        width: "100%",
        overflow: "hidden",
        ...y,
        display: "flex",
        flexDirection: i === "horizontal" ? "row" : "column",
        flexWrap: "nowrap",
        touchAction: i === "horizontal" ? "pan-y" : "pan-x"
      },
      children: e
    })
  });
}
Ut.displayName = "Group";
function Xe() {
  const e = (0, v.useContext)(qt);
  return M(e, "Group Context not found; did you render a Panel or Separator outside of a Group?"), e;
}
function da(e, t) {
  const { id: n } = Xe(), a = (0, v.useRef)({
    collapse: je,
    expand: je,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: je
  });
  (0, v.useImperativeHandle)(t, () => a.current, []), ue(() => {
    Object.assign(a.current, $t({
      groupId: n,
      panelId: e
    }));
  });
}
function Yt({ children: e, className: t, collapsedSize: n = "0%", collapsible: a = !1, defaultSize: r, disabled: o, elementRef: c, groupResizeBehavior: s = "preserve-relative-size", id: l, maxSize: d = "100%", minSize: i = "0%", onResize: u, panelRef: y, style: f, ...h }) {
  const p = !!l, b = qe(l), g = Ye({ disabled: o }), m = (0, v.useRef)(null), S = Ue(m, c), { getPanelStyles: z, id: x, orientation: E, registerPanel: A, updatePanelProps: I } = Xe(), V = u !== null, U = Se((L, j, F) => {
    u?.(L, l, F);
  });
  ue(() => {
    const L = m.current;
    if (L !== null) return A({
      element: L,
      id: b,
      idIsStable: p,
      mutableValues: {
        expandToSize: void 0,
        prevSize: void 0
      },
      onResize: V ? U : void 0,
      panelConstraints: {
        groupResizeBehavior: s,
        collapsedSize: n,
        collapsible: a,
        defaultSize: r,
        disabled: g.disabled,
        maxSize: d,
        minSize: i
      }
    });
  }, [
    s,
    n,
    a,
    r,
    V,
    b,
    p,
    d,
    i,
    U,
    A,
    g
  ]), (0, v.useEffect)(() => {
    I(b, { disabled: o });
  }, [
    o,
    b,
    I
  ]), da(b, y);
  const P = () => {
    const L = z(x, b);
    if (L) return JSON.stringify(L);
  }, R = (0, v.useSyncExternalStore)((L) => Ge(x, L), P, P);
  let D;
  return R ? D = JSON.parse(R) : r !== void 0 ? D = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: r
  } : D = { flexGrow: 1 }, /* @__PURE__ */ (0, C.jsx)("div", {
    ...h,
    "data-disabled": o || void 0,
    "data-panel": !0,
    "data-testid": b,
    id: b,
    ref: S,
    style: {
      ...ca,
      display: "flex",
      flexBasis: 0,
      flexShrink: 1,
      overflow: "visible",
      ...D
    },
    children: /* @__PURE__ */ (0, C.jsx)("div", {
      className: t,
      style: {
        maxHeight: "100%",
        maxWidth: "100%",
        flexGrow: 1,
        overflow: "auto",
        ...f,
        touchAction: E === "horizontal" ? "pan-y" : "pan-x"
      },
      children: e
    })
  });
}
Yt.displayName = "Panel";
var ca = {
  minHeight: 0,
  maxHeight: "100%",
  height: "auto",
  minWidth: 0,
  maxWidth: "100%",
  width: "auto",
  border: "none",
  borderWidth: 0,
  padding: 0,
  margin: 0
};
function pa({ layout: e, panelConstraints: t, panelId: n, panelIndex: a }) {
  let r, o;
  const c = e[n], s = t.find((l) => l.panelId === n);
  if (s) {
    const l = s.maxSize, d = s.collapsible ? s.collapsedSize : s.minSize, i = [a, a + 1];
    o = ie({
      layout: ze({
        delta: d - c,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: i,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], r = ie({
      layout: ze({
        delta: l - c,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: i,
        prevLayout: e
      }),
      panelConstraints: t
    })[n];
  }
  return {
    valueControls: n,
    valueMax: r,
    valueMin: o,
    valueNow: c
  };
}
function Xt({ children: e, className: t, disabled: n, disableDoubleClick: a, elementRef: r, id: o, style: c, ...s }) {
  const l = qe(o), d = Ye({
    disabled: n,
    disableDoubleClick: a
  }), [i, u] = (0, v.useState)({}), [y, f] = (0, v.useState)("inactive"), [h, p] = (0, v.useState)(!1), b = (0, v.useRef)(null), g = Ue(b, r), { disableCursor: m, id: S, orientation: z, registerSeparator: x, updateSeparatorProps: E } = Xe(), A = z === "horizontal" ? "vertical" : "horizontal";
  ue(() => {
    const U = b.current;
    if (U !== null) {
      const P = {
        disabled: d.disabled,
        disableDoubleClick: d.disableDoubleClick,
        element: U,
        id: l
      }, R = x(P), D = Qn((j) => {
        f(j.next.state !== "inactive" && j.next.hitRegions.some((F) => F.separator === P) ? j.next.state : "inactive");
      }), L = Ge(S, (j) => {
        const { derivedPanelConstraints: F, layout: ne, separatorToPanels: de } = j.next, Q = de.get(P);
        if (Q) {
          const H = Q[0], $ = Q.indexOf(H);
          u(pa({
            layout: ne,
            panelConstraints: F,
            panelId: H.id,
            panelIndex: $
          }));
        }
      });
      return () => {
        D(), L(), R();
      };
    }
  }, [
    S,
    l,
    x,
    d
  ]), (0, v.useEffect)(() => {
    E(l, {
      disabled: n,
      disableDoubleClick: a
    });
  }, [
    n,
    a,
    l,
    E
  ]);
  let I;
  n && !m && (I = "not-allowed");
  let V;
  return n ? V = "disabled" : y === "active" ? V = "active" : h ? V = "focus" : V = y, /* @__PURE__ */ (0, C.jsx)("div", {
    ...s,
    "aria-controls": i.valueControls,
    "aria-disabled": n || void 0,
    "aria-orientation": A,
    "aria-valuemax": i.valueMax,
    "aria-valuemin": i.valueMin,
    "aria-valuenow": i.valueNow,
    children: e,
    className: t,
    "data-separator": V,
    "data-testid": l,
    id: l,
    onBlur: () => p(!1),
    onFocus: () => p(!0),
    ref: g,
    role: "separator",
    style: {
      flexBasis: "auto",
      cursor: I,
      ...c,
      flexGrow: 0,
      flexShrink: 0,
      touchAction: "none"
    },
    tabIndex: n ? void 0 : 0
  });
}
Xt.displayName = "Separator";
function Kt({ className: e, ...t }) {
  return /* @__PURE__ */ (0, C.jsx)(Ut, {
    "data-slot": "resizable-panel-group",
    className: Y("flex h-full w-full data-[panel-group-direction=vertical]:flex-col", e),
    ...t
  });
}
function Oe({ ...e }) {
  return /* @__PURE__ */ (0, C.jsx)(Yt, {
    "data-slot": "resizable-panel",
    ...e
  });
}
function Jt({ withHandle: e, className: t, ...n }) {
  return /* @__PURE__ */ (0, C.jsx)(Xt, {
    "data-slot": "resizable-handle",
    "aria-label": "Resize panels",
    className: Y("bg-border focus-visible:ring-ring relative flex w-px items-center justify-center after:absolute after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2 focus-visible:ring-1 focus-visible:ring-offset-1 focus-visible:outline-hidden motion-reduce:after:transition-none data-[panel-group-direction=vertical]:h-px data-[panel-group-direction=vertical]:w-full data-[panel-group-direction=vertical]:after:left-0 data-[panel-group-direction=vertical]:after:h-1 data-[panel-group-direction=vertical]:after:w-full data-[panel-group-direction=vertical]:after:translate-x-0 data-[panel-group-direction=vertical]:after:-translate-y-1/2 [&[data-panel-group-direction=vertical]>div]:rotate-90 hover:bg-border/80 transition-colors motion-reduce:transition-none", t),
    ...n,
    children: e && /* @__PURE__ */ (0, C.jsx)("div", {
      className: "z-10 flex shrink-0 items-center justify-center rounded-3xl border border-border bg-muted px-0.5 py-5 transition-all motion-reduce:transition-none hover:bg-accent hover:border-accent-foreground/20",
      children: /* @__PURE__ */ (0, C.jsx)(Dn, {
        size: 20,
        className: "text-secondary-foreground transition-colors motion-reduce:transition-none hover:text-accent-foreground"
      })
    })
  });
}
Kt.displayName = "ResizablePanelGroup";
Oe.displayName = "ResizablePanel";
Jt.displayName = "ResizableHandle";
function Fe({ background: e, height: t, padding: n, mobilePadding: a, gap: r, connected: o, className: c, style: s, children: l, ...d }) {
  const i = {};
  return e !== void 0 && (i["--app-shell-background"] = e), t !== void 0 && (i["--app-shell-height"] = t), n !== void 0 && (i["--app-shell-padding"] = typeof n == "number" ? `${n}px` : n), a !== void 0 && (i["--app-shell-mobile-padding"] = typeof a == "number" ? `${a}px` : a), r !== void 0 && (i["--app-shell-gap"] = typeof r == "number" ? `${r}px` : r), /* @__PURE__ */ (0, C.jsx)("div", {
    "data-slot": "app-shell",
    "data-connected": o ? "true" : void 0,
    style: {
      ...i,
      ...s
    },
    className: Y("flex h-[var(--app-shell-height,100dvh)] w-full", "gap-[var(--app-shell-gap,0px)]", "p-[var(--app-shell-mobile-padding,0.5rem)] md:p-[var(--app-shell-padding,1rem)]", "bg-app-shell", "transition-[gap] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", c),
    ...d,
    children: l
  });
}
Fe.displayName = "AppShell";
function fa(e, t) {
  return e.key ?? e.label ?? t;
}
function Zt({ panels: e, activeIndex: t, onActiveChange: n, onSidebarOpen: a, baseId: r }) {
  const o = v.useRef(null), c = v.useCallback((i) => {
    let u = null;
    switch (i.key) {
      case "ArrowRight":
        u = (t + 1) % e.length;
        break;
      case "ArrowLeft":
        u = (t - 1 + e.length) % e.length;
        break;
      case "Home":
        u = 0;
        break;
      case "End":
        u = e.length - 1;
        break;
      default:
        return;
    }
    i.preventDefault(), n(u);
    const y = o.current;
    y && y.querySelectorAll('[role="tab"]')[u]?.focus();
  }, [
    t,
    e.length,
    n
  ]), [s, l] = v.useState(null);
  v.useEffect(() => {
    const i = o.current;
    if (!i || e.length <= 1) return;
    const u = i.querySelectorAll('[role="tab"]')[t];
    if (!u) return;
    const y = u.offsetLeft, f = u.offsetWidth;
    l((h) => h && h.left === y && h.width === f ? h : {
      left: y,
      width: f
    });
  }, [t, e.length]);
  const d = a ? /* @__PURE__ */ (0, C.jsx)("button", {
    type: "button",
    onClick: a,
    className: Y("flex min-h-11 min-w-11 items-center justify-center rounded-lg", "text-secondary-foreground hover:bg-accent", "active:scale-[0.95]", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", "transition-colors motion-reduce:transition-none"),
    "aria-label": "Open sidebar",
    children: /* @__PURE__ */ (0, C.jsx)(jn, { className: "size-5" })
  }) : null;
  return e.length <= 1 ? d ? /* @__PURE__ */ (0, C.jsx)("div", {
    "data-slot": "app-shell-mobile-tab-bar",
    className: "flex h-12 shrink-0 items-center px-3",
    children: d
  }) : null : /* @__PURE__ */ (0, C.jsxs)("div", {
    "data-slot": "app-shell-mobile-tab-bar",
    className: "flex h-12 shrink-0 items-center gap-1 px-3",
    children: [d, /* @__PURE__ */ (0, C.jsxs)("div", {
      ref: o,
      role: "tablist",
      className: "relative flex gap-1",
      onKeyDown: c,
      children: [s && /* @__PURE__ */ (0, C.jsx)("div", {
        className: Y("absolute top-1/2 -translate-y-1/2 h-9 rounded-lg bg-accent", "transition-[left,width] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]", "motion-reduce:transition-none"),
        style: {
          left: s.left,
          width: s.width
        },
        "aria-hidden": "true"
      }), e.map((i, u) => {
        const y = i.label || `Panel ${u + 1}`, f = u === t;
        return /* @__PURE__ */ (0, C.jsx)("button", {
          id: r ? `${r}-tab-${u}` : void 0,
          type: "button",
          role: "tab",
          "aria-selected": f,
          "aria-controls": r ? `${r}-tabpanel-${u}` : void 0,
          tabIndex: f ? 0 : -1,
          onClick: () => n(u),
          className: Y("relative z-10 rounded-lg px-3 min-h-9 text-sm font-medium", "transition-colors duration-150 motion-reduce:transition-none", "active:scale-[0.97]", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", f ? "text-foreground" : "text-secondary-foreground hover:text-foreground"),
          children: y
        }, fa(i, y));
      })]
    })]
  });
}
Zt.displayName = "AppShellMobileTabBar";
var ha = "AppShell.Panel";
function va({ width: e, flex: t, minWidth: n, expanded: a = !1, onExpandedChange: r, label: o, className: c, style: s, children: l, ...d }) {
  const i = v.useContext(Nt), u = i.expanded ?? a, y = i.onExpandedChange ?? r, f = v.useMemo(() => ({
    expanded: u,
    onExpandedChange: y
  }), [u, y]), h = v.useMemo(() => {
    if (!i.visible && !i.isMobile)
      return i.collapseMode === "animated" ? {
        ...s,
        opacity: 0,
        width: "0px",
        maxWidth: "0px",
        minWidth: "0px",
        flex: "0 1 0px",
        overflow: "hidden",
        pointerEvents: "none"
      } : {
        ...s,
        display: "none",
        opacity: 0,
        width: "0px",
        flex: "0",
        overflow: "hidden",
        pointerEvents: "none"
      };
    if (i.isMobile) return {
      ...s,
      flex: "1"
    };
    if (i.sizeManagedByRoot) return { ...s };
    const b = {};
    return u ? b.flex = "1" : e !== void 0 ? (b.width = typeof e == "number" ? `${e}px` : e, b.maxWidth = "100%") : t !== void 0 ? b.flex = String(t) : b.flex = "1", n !== void 0 && (b.minWidth = typeof n == "number" ? `${n}px` : n), {
      ...b,
      ...s
    };
  }, [
    i.visible,
    i.isMobile,
    i.collapseMode,
    i.sizeManagedByRoot,
    u,
    e,
    t,
    n,
    s
  ]), p = !i.visible && !i.isMobile;
  return /* @__PURE__ */ (0, C.jsx)(En.Provider, {
    value: f,
    children: /* @__PURE__ */ (0, C.jsx)("div", {
      "data-slot": "app-shell-panel",
      "data-expanded": u || void 0,
      "aria-hidden": p || void 0,
      inert: p || void 0,
      ...i.panelId ? {
        role: "tabpanel",
        id: i.panelId,
        "aria-labelledby": i.tabId
      } : {},
      className: Y("flex h-full min-w-0 flex-col", p && "overflow-clip", e !== void 0 && !u && !p && !i.isMobile && !i.sizeManagedByRoot && "shrink-0", i.isMobile && "animate-[delight-fade-in_150ms_ease-out_both]", i.isMobile && "motion-reduce:animate-none", "transition-[flex,width,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]", "motion-reduce:transition-none", c),
      style: h,
      ...d,
      children: l
    })
  });
}
var ba = Object.assign(va, {
  displayName: "AppShell.Panel",
  __appShellType: ha
}), Rt = [35, 65];
function Lt(e) {
  return Number.isFinite(e) && e > 0;
}
function $e(e) {
  if (!e) return Rt;
  const [t, n] = e;
  if (!Lt(t) || !Lt(n)) return Rt;
  const a = t + n;
  return [Number((t / a * 100).toFixed(4)), Number((n / a * 100).toFixed(4))];
}
function Et(e) {
  return String(e);
}
function kt(e) {
  if (e !== void 0)
    return typeof e == "number" ? `${e}px` : e;
}
function Mt(e) {
  return $e([e.panel0, e.panel1]);
}
function ga(e, t = 85) {
  const n = e.panel0, a = e.panel1;
  return n >= t ? 0 : a >= t ? 1 : null;
}
var Qt = "var(--app-background)";
function ma(e) {
  return typeof e == "function" && e.__appShellType === "AppShell.Panel";
}
function ya(e) {
  return v.isValidElement(e) && ma(e.type);
}
function xa(e, t, n) {
  return e.key ?? e.props.label ?? `${t}-panel-${n}`;
}
function Ae({ panel: e, visible: t, index: n, overrides: a = {}, isMobile: r, activePanel: o, hasExpanded: c, hasTabBar: s, ariaBaseId: l, rootExpansionActive: d, firstExpandedIndex: i, onExpandedPanelChange: u }) {
  if (r && n !== o) return null;
  const y = {
    visible: r ? !0 : t,
    collapseMode: c ? "animated" : "removed",
    isMobile: r,
    tabId: s ? `${l}-tab-${n}` : void 0,
    panelId: s ? `${l}-tabpanel-${n}` : void 0,
    expanded: d ? c && n === i : void 0,
    onExpandedChange: d ? (f) => u(f ? n : null) : void 0,
    ...a
  };
  return /* @__PURE__ */ (0, C.jsx)(Ln.Provider, {
    value: n,
    children: /* @__PURE__ */ (0, C.jsx)(Nt.Provider, {
      value: y,
      children: e
    })
  });
}
function Be({ background: e = Qt, height: t = "100dvh", padding: n = 16, mobilePadding: a, gap: r = 12, connected: o = !1, skipToId: c, activePanel: s, onActivePanelChange: l, defaultActivePanel: d = 0, expandedPanel: i, defaultExpandedPanel: u, onExpandedPanelChange: y, resizablePanels: f, defaultPanelSizes: h, panelSizes: p, onPanelSizesChange: b, expandThreshold: g = 85, className: m, children: S, ...z }) {
  const x = yn(), E = v.useId(), [A, I] = v.useState(d), [V, U] = v.useState(u ?? null), [P, R] = v.useState(() => $e(h)), [D, L] = v.useState(!1), [j, F] = v.useState(!1), [ne, de] = v.useState(!1), Q = v.useRef(null), H = v.useRef(!1), $ = v.useRef(!1), ae = v.useRef(!1), W = s ?? A, De = v.useCallback((w) => {
    s === void 0 && I((N) => N === w ? N : w), l?.(w);
  }, [s, l]), Ne = i !== void 0 || u !== void 0 || y !== void 0, B = i !== void 0 ? i : V, X = v.useCallback((w) => {
    i === void 0 && U(w), y?.(w);
  }, [i, y]), { panels: _, panelInfos: be, sidebarChild: we, otherChildren: Je } = v.useMemo(() => {
    const w = [], N = [];
    let K = null;
    const Le = [];
    return v.Children.forEach(S, (q) => {
      if (ya(q)) {
        N.push({
          key: q.key ?? q.props.label,
          label: q.props.label
        }), w.push(q);
        return;
      }
      v.isValidElement(q) && (q.type === Ke ? K = q : Le.push(q));
    }), {
      panels: w,
      panelInfos: N,
      sidebarChild: K,
      otherChildren: Le
    };
  }, [S]), nn = f ?? !0, an = _.findIndex((w) => w.props.expanded), rn = _.some((w) => w.props.expanded !== void 0 || w.props.onExpandedChange !== void 0), Ze = nn && !o && !x && _.length === 2 && (f !== void 0 || !rn), ge = Ne || Ze, on = typeof B == "number" && Number.isInteger(B) && B >= 0 && B < _.length ? B : null;
  let T = an;
  ge && (T = on);
  const k = T !== -1 && T !== null, Ce = k ? 1 : Math.min(_.length, 2), me = Ze, Qe = v.useMemo(() => $e(p ?? P), [p, P]), Pe = v.useMemo(() => k && T === 0 ? [100, 0] : k && T === 1 ? [0, 100] : Qe, [
    T,
    k,
    Qe
  ]), et = k || j || !k && ae.current, sn = v.useCallback((w) => {
    k || $.current || p === void 0 && R(Mt(w));
  }, [k, p]), ln = v.useCallback((w) => {
    if (k || !H.current || $.current) return;
    const N = Mt(w);
    p === void 0 && R(N), b?.(N);
    const K = ga(w, g);
    K !== null && X(K);
  }, [
    g,
    X,
    k,
    b,
    p
  ]);
  v.useEffect(() => {
    if (!me) {
      $.current = !1, ae.current = !1;
      return;
    }
    const w = ae.current;
    if (ae.current = k, !(k || w || p !== void 0)) {
      $.current = !1;
      return;
    }
    let N;
    const [K, Le] = Pe;
    w && !k && (N = window.requestAnimationFrame(() => {
      F(!0);
    })), $.current = !0;
    const q = {
      panel0: K,
      panel1: Le
    };
    Q.current?.setLayout(q);
    const hn = window.requestAnimationFrame(() => {
      Q.current?.setLayout(q);
    }), vn = window.setTimeout(() => {
      $.current = !1;
    }, 350);
    return () => {
      N !== void 0 && window.cancelAnimationFrame(N), window.cancelAnimationFrame(hn), window.clearTimeout(vn), $.current = !1;
    };
  }, [
    me,
    k,
    p,
    Pe
  ]), v.useEffect(() => {
    if (!j) return;
    const w = window.setTimeout(() => {
      F(!1);
    }, 350);
    return () => window.clearTimeout(w);
  }, [j]), v.useEffect(() => {
    if (!me) {
      H.current = !1, $.current = !1;
      return;
    }
    const w = window.requestAnimationFrame(() => {
      H.current = !0;
    });
    return () => {
      window.cancelAnimationFrame(w), H.current = !1;
    };
  }, [me]), v.useEffect(() => {
    if (!D) return;
    const w = () => L(!1);
    return window.addEventListener("pointerup", w), window.addEventListener("pointercancel", w), () => {
      window.removeEventListener("pointerup", w), window.removeEventListener("pointercancel", w);
    };
  }, [D]);
  const un = v.useCallback((w) => {
    const N = w.target;
    N instanceof Element && N.closest('[data-slot="resizable-handle"]') && L(!0);
  }, []), tt = v.useMemo(() => k ? _.map((w, N) => ({
    panel: w,
    visible: N === T,
    index: N
  })) : _.map((w, N) => ({
    panel: w,
    visible: N < 2,
    index: N
  })), [
    _,
    k,
    T
  ]), ye = x && _.length > 1, nt = v.useCallback((w) => Ce === 1 ? "only" : k ? w === T ? "only" : "last" : w === 0 ? "first" : "last", [
    Ce,
    k,
    T
  ]), at = v.useMemo(() => ({
    connected: o,
    panelCount: Ce,
    getPanelPosition: nt
  }), [
    o,
    Ce,
    nt
  ]), rt = v.useContext(xn), dn = rt?.openMobile ?? ne, Re = rt?.setOpenMobile ?? de, cn = v.useCallback(() => {
    Re(!0);
  }, [Re]), pn = v.useCallback((w) => {
    Re(w);
  }, [Re]), ot = c ? /* @__PURE__ */ (0, C.jsx)("a", {
    href: `#${c}`,
    className: "sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-sm focus:ring-2 focus:ring-ring",
    children: "Skip to content"
  }) : null, it = v.useMemo(() => tt.map(({ panel: w, visible: N, index: K }) => /* @__PURE__ */ (0, C.jsx)(Ae, {
    panel: w,
    visible: N,
    index: K,
    isMobile: x,
    activePanel: W,
    hasExpanded: k,
    hasTabBar: ye,
    ariaBaseId: E,
    rootExpansionActive: ge,
    firstExpandedIndex: T,
    onExpandedPanelChange: X
  }, xa(w, E, K))), [
    tt,
    E,
    x,
    W,
    k,
    ye,
    ge,
    T,
    X
  ]), fn = me ? /* @__PURE__ */ (0, C.jsxs)(Kt, {
    orientation: "horizontal",
    disabled: k,
    groupRef: Q,
    onLayoutChange: sn,
    onLayoutChanged: ln,
    onPointerDownCapture: un,
    className: Y("min-h-0 min-w-0 flex-1", !D && "[&>[data-slot=resizable-panel]]:transition-[flex-grow] [&>[data-slot=resizable-panel]]:duration-300 [&>[data-slot=resizable-panel]]:ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:[&>[data-slot=resizable-panel]]:transition-none"),
    children: [
      /* @__PURE__ */ (0, C.jsx)(Oe, {
        id: "panel0",
        defaultSize: Et(Pe[0]),
        minSize: et ? 0 : kt(_[0].props.minWidth),
        children: /* @__PURE__ */ (0, C.jsx)(Ae, {
          panel: _[0],
          visible: !k || T === 0,
          index: 0,
          overrides: { sizeManagedByRoot: !0 },
          isMobile: x,
          activePanel: W,
          hasExpanded: k,
          hasTabBar: ye,
          ariaBaseId: E,
          rootExpansionActive: ge,
          firstExpandedIndex: T,
          onExpandedPanelChange: X
        })
      }),
      /* @__PURE__ */ (0, C.jsx)(Jt, {
        disabled: k,
        className: Y("z-10 min-w-2 shrink-0 cursor-col-resize w-[var(--app-shell-gap,0px)] bg-transparent after:w-2 hover:bg-transparent", "transition-[width,min-width,opacity,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", k && "min-w-0 w-0 opacity-0 after:w-0 pointer-events-none")
      }),
      /* @__PURE__ */ (0, C.jsx)(Oe, {
        id: "panel1",
        defaultSize: Et(Pe[1]),
        minSize: et ? 0 : kt(_[1].props.minWidth),
        children: /* @__PURE__ */ (0, C.jsx)(Ae, {
          panel: _[1],
          visible: !k || T === 1,
          index: 1,
          overrides: { sizeManagedByRoot: !0 },
          isMobile: x,
          activePanel: W,
          hasExpanded: k,
          hasTabBar: ye,
          ariaBaseId: E,
          rootExpansionActive: ge,
          firstExpandedIndex: T,
          onExpandedPanelChange: X
        })
      })
    ]
  }) : null, st = ye && be[W] ? be[W].label || `Panel ${W + 1}` : null;
  return x ? /* @__PURE__ */ (0, C.jsx)(ut, {
    value: at,
    children: /* @__PURE__ */ (0, C.jsxs)(Fe, {
      background: e,
      height: t,
      padding: n,
      mobilePadding: a,
      gap: 0,
      connected: o,
      className: m,
      ...z,
      children: [
        ot,
        we && /* @__PURE__ */ (0, C.jsx)(zn, {
          open: dn,
          onOpenChange: pn,
          children: /* @__PURE__ */ (0, C.jsx)(Sn, {
            side: "left",
            showCloseButton: !1,
            className: "w-[280px] p-0",
            "aria-label": "Sidebar navigation",
            children: we
          })
        }),
        /* @__PURE__ */ (0, C.jsxs)("div", {
          className: "flex h-full min-w-0 flex-1 flex-col overflow-clip",
          children: [/* @__PURE__ */ (0, C.jsx)(Zt, {
            panels: be,
            activeIndex: W,
            onActiveChange: De,
            onSidebarOpen: we ? cn : void 0,
            baseId: E
          }), /* @__PURE__ */ (0, C.jsx)("div", {
            className: "flex min-h-0 flex-1",
            children: it
          })]
        }),
        st && /* @__PURE__ */ (0, C.jsxs)("div", {
          className: "sr-only",
          role: "status",
          "aria-live": "polite",
          children: [st, " panel active"]
        }),
        Je
      ]
    })
  }) : /* @__PURE__ */ (0, C.jsx)(ut, {
    value: at,
    children: /* @__PURE__ */ (0, C.jsxs)(Fe, {
      background: e,
      height: t,
      padding: n,
      mobilePadding: a,
      gap: o || k ? 0 : r,
      connected: o,
      className: m,
      ...z,
      children: [
        ot,
        we,
        fn ?? it,
        Je
      ]
    })
  });
}
Be.displayName = "AppShell";
function Ke({ width: e, expandedWidth: t = "280px", collapsedWidth: n = "64px", className: a, style: r, children: o, ...c }) {
  const s = !e;
  return /* @__PURE__ */ (0, C.jsx)("div", {
    "data-slot": "app-shell-sidebar",
    style: {
      ...s ? {
        "--app-shell-sidebar-collapsed": n,
        "--app-shell-sidebar-expanded": t
      } : { "--app-shell-sidebar-width": e },
      ...r
    },
    className: Y("flex h-full shrink-0 flex-col overflow-clip", "transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]", "motion-reduce:transition-none", s ? ["w-[var(--app-shell-sidebar-collapsed,64px)]", "[&:has([data-state=expanded])]:w-[var(--app-shell-sidebar-expanded,280px)]"] : "w-[var(--app-shell-sidebar-width,64px)]", a),
    ...c,
    children: o
  });
}
Ke.displayName = "AppShell.Sidebar";
function en({ className: e, children: t, ...n }) {
  return /* @__PURE__ */ (0, C.jsx)("div", {
    "data-slot": "app-shell-header",
    className: Y("shrink-0", e),
    ...n,
    children: t
  });
}
en.displayName = "AppShell.Header";
var Sa = {
  transparent: "transparent",
  appBg: Qt,
  neutral: "var(--muted)",
  brandSubtle: "linear-gradient(135deg, var(--air-50) 0%, var(--air-100) 100%)",
  brand: "linear-gradient(135deg, var(--air-400) 0%, var(--primary) 100%)",
  brandDeep: "linear-gradient(135deg, var(--primary) 0%, var(--air-900) 100%)",
  desertMidnight: "linear-gradient(135deg, var(--slate-500) 0%, var(--slate-700) 100%)",
  aqua: "linear-gradient(135deg, var(--air-400) 0%, var(--air-600) 100%)"
}, za = Object.assign(Be, {
  Root: Be,
  Sidebar: Ke,
  Header: en,
  Panel: ba,
  Content: kn
}), _e = {
  background: "string",
  height: "string",
  padding: "string",
  mobilePadding: "string",
  gap: "string",
  connected: "boolean"
}, tn = class extends Pn {
  get propDefs() {
    return _e;
  }
  static get observedAttributes() {
    return Object.keys(_e).map(wn);
  }
  _renderReact() {
    const e = this._readAllProps(), t = this._getSlot("sidebar"), n = this._getSlot("content") || this._getDefaultSlot(), a = [];
    t && a.push(lt(t)), n && a.push(lt(n));
    const r = (o) => {
      if (o != null) {
        if (typeof o == "number") return o;
        if (typeof o == "string") {
          const c = Number(o);
          return Number.isNaN(c) ? o : c;
        }
      }
    };
    return v.createElement(za, {
      background: e.background || Sa.appBg,
      height: e.height || "100vh",
      padding: r(e.padding) ?? 16,
      mobilePadding: r(e.mobilePadding),
      gap: r(e.gap) ?? 12,
      connected: e.connected === !0 || e.connected === "true"
    }, ...a);
  }
};
Cn(tn, _e);
Rn("hf-app-shell", tn);
export {
  tn as AppShellWC,
  tn as default
};

//# sourceMappingURL=hf-app-shell.js.map