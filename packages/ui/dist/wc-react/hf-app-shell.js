import { t as Tt } from "./createLucideIcon.js";
import { _ as xn, i as wn, v as Cn, y as Pn } from "./sidebar.js";
import { f as Y, i as Ln, l as pt, o as kn, t as Rn, u as En } from "./_shared.js";
import { a as Ot, i as Mn, n as ft, r as Dn, t as Nn } from "./AppShellContent.js";
import * as w from "react";
import An, { createContext as In, useCallback as $t, useContext as Tn, useEffect as Ie, useId as On, useImperativeHandle as Ft, useLayoutEffect as $n, useMemo as Fn, useRef as Z, useState as Ne, useSyncExternalStore as Bn } from "react";
import { jsx as P, jsxs as ie } from "react/jsx-runtime";
var jn = [["path", {
  d: "m9 7-5 5 5 5",
  key: "j5w590"
}], ["path", {
  d: "m15 7 5 5-5 5",
  key: "1bl6da"
}]], Gn = Tt("chevrons-left-right", jn), _n = [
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
], Hn = Tt("menu", _n);
function Wn(e, t) {
  const n = getComputedStyle(e);
  return t * parseFloat(n.fontSize);
}
function Vn(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement);
  return t * parseFloat(n.fontSize);
}
function qn(e) {
  return e / 100 * window.innerHeight;
}
function Un(e) {
  return e / 100 * window.innerWidth;
}
function Yn(e) {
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
  let o;
  const [a, r] = Yn(n);
  switch (r) {
    case "%":
      o = a / 100 * e;
      break;
    case "px":
      o = a;
      break;
    case "rem":
      o = Vn(t, a);
      break;
    case "em":
      o = Wn(t, a);
      break;
    case "vh":
      o = qn(a);
      break;
    case "vw":
      o = Un(a);
      break;
  }
  return o;
}
function _(e) {
  return parseFloat(e.toFixed(3));
}
function ge({ group: e }) {
  const { orientation: t, panels: n } = e;
  return n.reduce((o, a) => (o += t === "horizontal" ? a.element.offsetWidth : a.element.offsetHeight, o), 0);
}
function Be(e) {
  const { panels: t } = e, n = ge({ group: e });
  return n === 0 ? t.map((o) => ({
    groupResizeBehavior: o.panelConstraints.groupResizeBehavior,
    collapsedSize: 0,
    collapsible: o.panelConstraints.collapsible === !0,
    defaultSize: void 0,
    disabled: o.panelConstraints.disabled,
    minSize: 0,
    maxSize: 100,
    panelId: o.id
  })) : t.map((o) => {
    const { element: a, panelConstraints: r } = o;
    let c = 0;
    r.collapsedSize !== void 0 && (c = _(xe({
      groupSize: n,
      panelElement: a,
      styleProp: r.collapsedSize
    }) / n * 100));
    let s;
    r.defaultSize !== void 0 && (s = _(xe({
      groupSize: n,
      panelElement: a,
      styleProp: r.defaultSize
    }) / n * 100));
    let l = 0;
    r.minSize !== void 0 && (l = _(xe({
      groupSize: n,
      panelElement: a,
      styleProp: r.minSize
    }) / n * 100));
    let d = 100;
    return r.maxSize !== void 0 && (d = _(xe({
      groupSize: n,
      panelElement: a,
      styleProp: r.maxSize
    }) / n * 100)), {
      groupResizeBehavior: r.groupResizeBehavior,
      collapsedSize: c,
      collapsible: r.collapsible === !0,
      defaultSize: s,
      disabled: r.disabled,
      minSize: l,
      maxSize: d,
      panelId: o.id
    };
  });
}
function M(e, t = "Assertion error") {
  if (!e) throw Error(t);
}
function je(e, t) {
  return Array.from(t).sort(e === "horizontal" ? Xn : Kn);
}
function Xn(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function Kn(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Bt(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function jt(e, t) {
  return {
    x: e.x >= t.left && e.x <= t.right ? 0 : Math.min(Math.abs(e.x - t.left), Math.abs(e.x - t.right)),
    y: e.y >= t.top && e.y <= t.bottom ? 0 : Math.min(Math.abs(e.y - t.top), Math.abs(e.y - t.bottom))
  };
}
function Jn({ orientation: e, rects: t, targetRect: n }) {
  const o = {
    x: n.x + n.width / 2,
    y: n.y + n.height / 2
  };
  let a, r = Number.MAX_VALUE;
  for (const c of t) {
    const { x: s, y: l } = jt(o, c), d = e === "horizontal" ? s : l;
    d < r && (r = d, a = c);
  }
  return M(a, "No rect found"), a;
}
var Me;
function Zn() {
  return Me === void 0 && (typeof matchMedia == "function" ? Me = !!matchMedia("(pointer:coarse)").matches : Me = !1), Me;
}
function Gt(e) {
  const { element: t, orientation: n, panels: o, separators: a } = e, r = je(n, Array.from(t.children).filter(Bt).map((h) => ({ element: h }))).map(({ element: h }) => h), c = [];
  let s = !1, l = !1, d = -1, i = -1, u = 0, m, f = [];
  {
    let h = -1;
    for (const p of r) p.hasAttribute("data-panel") && (h++, p.hasAttribute("data-disabled") || (u++, d === -1 && (d = h), i = h));
  }
  if (u > 1) {
    let h = -1;
    for (const p of r) if (p.hasAttribute("data-panel")) {
      h++;
      const v = o.find((b) => b.element === p);
      if (v) {
        if (m) {
          const b = m.element.getBoundingClientRect(), g = p.getBoundingClientRect();
          let S;
          if (l) {
            const z = n === "horizontal" ? new DOMRect(b.right, b.top, 0, b.height) : new DOMRect(b.left, b.bottom, b.width, 0), y = n === "horizontal" ? new DOMRect(g.left, g.top, 0, g.height) : new DOMRect(g.left, g.top, g.width, 0);
            switch (f.length) {
              case 0:
                S = [z, y];
                break;
              case 1: {
                const R = f[0];
                S = [R, Jn({
                  orientation: n,
                  rects: [b, g],
                  targetRect: R.element.getBoundingClientRect()
                }) === b ? y : z];
                break;
              }
              default:
                S = f;
                break;
            }
          } else f.length ? S = f : S = [n === "horizontal" ? new DOMRect(b.right, g.top, g.left - b.right, g.height) : new DOMRect(g.left, b.bottom, g.width, g.top - b.bottom)];
          for (const z of S) {
            let y = "width" in z ? z : z.element.getBoundingClientRect();
            const R = Zn() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
            if (y.width < R) {
              const I = R - y.width;
              y = new DOMRect(y.x - I / 2, y.y, y.width + I, y.height);
            }
            if (y.height < R) {
              const I = R - y.height;
              y = new DOMRect(y.x, y.y - I / 2, y.width, y.height + I);
            }
            !s && !(h <= d || h > i) && c.push({
              group: e,
              groupSize: ge({ group: e }),
              panels: [m, v],
              separator: "width" in z ? void 0 : z,
              rect: y
            }), s = !1;
          }
        }
        l = !1, m = v, f = [];
      }
    } else if (p.hasAttribute("data-separator")) {
      p.ariaDisabled !== null && (s = !0);
      const v = a.find((b) => b.element === p);
      v ? f.push(v) : (m = void 0, f = []);
    } else l = !0;
  }
  return c;
}
var _t = class {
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
      let o = !1, a = null;
      const r = Array.from(n);
      for (let c = 0; c < r.length; c++) {
        const s = r[c];
        try {
          s.call(null, t);
        } catch (l) {
          a === null && (o = !0, a = l);
        }
      }
      if (o) throw a;
    }
  }
  removeAllListeners() {
    this.#e = {};
  }
  removeListener(e, t) {
    const n = this.#e[e];
    if (n !== void 0) {
      const o = n.indexOf(t);
      o >= 0 && n.splice(o, 1);
    }
  }
}, Q = /* @__PURE__ */ new Map(), Ht = new _t();
function Qn(e) {
  Q = new Map(Q), Q.delete(e);
}
function ht(e, t) {
  for (const [n] of Q) if (n.id === e) return n;
}
function ne(e, t) {
  for (const [n, o] of Q) if (n.id === e) return o;
  if (t) throw Error(`Could not find data for Group with id ${e}`);
}
function de() {
  return Q;
}
function qe(e, t) {
  return Ht.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function te(e, t) {
  const n = Q.get(e);
  Q = new Map(Q), Q.set(e, t), Ht.emit("groupChange", {
    group: e,
    prev: n,
    next: t
  });
}
function eo(e, t, n) {
  let o, a = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const r of t) {
    const c = jt(n, r.rect);
    switch (e) {
      case "horizontal":
        c.x <= a.x && (o = r, a = c);
        break;
      case "vertical":
        c.y <= a.y && (o = r, a = c);
        break;
    }
  }
  return o ? {
    distance: a,
    hitRegion: o
  } : void 0;
}
function to(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function no(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: gt(e),
    b: gt(t)
  };
  let o;
  for (; n.a.at(-1) === n.b.at(-1); ) o = n.a.pop(), n.b.pop();
  M(o, "Stacking order can only be calculated for elements with a common ancestor");
  const a = {
    a: bt(vt(n.a)),
    b: bt(vt(n.b))
  };
  if (a.a === a.b) {
    const r = o.childNodes, c = {
      a: n.a.at(-1),
      b: n.b.at(-1)
    };
    let s = r.length;
    for (; s--; ) {
      const l = r[s];
      if (l === c.a) return 1;
      if (l === c.b) return -1;
    }
  }
  return Math.sign(a.a - a.b);
}
var oo = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function ao(e) {
  const t = getComputedStyle(Wt(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function ro(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || ao(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || oo.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function vt(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (M(n, "Missing node"), ro(n)) return n;
  }
  return null;
}
function bt(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function gt(e) {
  const t = [];
  for (; e; ) t.push(e), e = Wt(e);
  return t;
}
function Wt(e) {
  const { parentNode: t } = e;
  return to(t) ? t.host : t;
}
function io(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function so({ groupElement: e, hitRegion: t, pointerEventTarget: n }) {
  if (!Bt(n) || n.contains(e) || e.contains(n)) return !0;
  if (no(n, e) > 0) {
    let o = n;
    for (; o; ) {
      if (o.contains(e)) return !0;
      if (io(o.getBoundingClientRect(), t)) return !1;
      o = o.parentElement;
    }
  }
  return !0;
}
function Ue(e, t) {
  const n = [];
  return t.forEach((o, a) => {
    if (a.disabled) return;
    const r = Gt(a), c = eo(a.orientation, r, {
      x: e.clientX,
      y: e.clientY
    });
    c && c.distance.x <= 0 && c.distance.y <= 0 && so({
      groupElement: a.element,
      hitRegion: c.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(c.hitRegion);
  }), n;
}
function lo(e, t) {
  if (e.length !== t.length) return !1;
  for (let n = 0; n < e.length; n++) if (e[n] != t[n]) return !1;
  return !0;
}
function $(e, t, n = 0) {
  return Math.abs(_(e) - _(t)) <= n;
}
function J(e, t) {
  return $(e, t) ? 0 : e > t ? 1 : -1;
}
function he({ overrideDisabledPanels: e, panelConstraints: t, prevSize: n, size: o }) {
  const { collapsedSize: a = 0, collapsible: r, disabled: c, maxSize: s = 100, minSize: l = 0 } = t;
  if (c && !e) return n;
  if (J(o, l) < 0) if (r) {
    const d = (a + l) / 2;
    J(o, d) < 0 ? o = a : o = l;
  } else o = l;
  return o = Math.min(s, o), o = _(o), o;
}
function Ce({ delta: e, initialLayout: t, panelConstraints: n, pivotIndices: o, prevLayout: a, trigger: r }) {
  if ($(e, 0)) return t;
  const c = r === "imperative-api", s = Object.values(t), l = Object.values(a), d = [...s], [i, u] = o;
  M(i != null, "Invalid first pivot index"), M(u != null, "Invalid second pivot index");
  let m = 0;
  switch (r) {
    case "keyboard":
      {
        const h = e < 0 ? u : i, p = n[h];
        M(p, `Panel constraints not found for index ${h}`);
        const { collapsedSize: v = 0, collapsible: b, minSize: g = 0 } = p;
        if (b) {
          const S = s[h];
          if (M(S != null, `Previous layout not found for panel index ${h}`), $(S, v)) {
            const z = g - S;
            J(z, Math.abs(e)) > 0 && (e = e < 0 ? 0 - z : z);
          }
        }
      }
      {
        const h = e < 0 ? i : u, p = n[h];
        M(p, `No panel constraints found for index ${h}`);
        const { collapsedSize: v = 0, collapsible: b, minSize: g = 0 } = p;
        if (b) {
          const S = s[h];
          if (M(S != null, `Previous layout not found for panel index ${h}`), $(S, g)) {
            const z = S - v;
            J(z, Math.abs(e)) > 0 && (e = e < 0 ? 0 - z : z);
          }
        }
      }
      break;
    default: {
      const h = e < 0 ? u : i, p = n[h];
      M(p, `Panel constraints not found for index ${h}`);
      const v = s[h], { collapsible: b, collapsedSize: g, minSize: S } = p;
      if (b && J(v, S) < 0) if (e > 0) {
        const z = S - g, y = z / 2;
        J(v + e, S) < 0 && (e = J(e, y) <= 0 ? 0 : z);
      } else {
        const z = S - g, y = 100 - z / 2;
        J(v - e, S) < 0 && (e = J(100 + e, y) > 0 ? 0 : -z);
      }
      break;
    }
  }
  {
    const h = e < 0 ? 1 : -1;
    let p = e < 0 ? u : i, v = 0;
    for (; ; ) {
      const g = s[p];
      M(g != null, `Previous layout not found for panel index ${p}`);
      const S = he({
        overrideDisabledPanels: c,
        panelConstraints: n[p],
        prevSize: g,
        size: 100
      }) - g;
      if (v += S, p += h, p < 0 || p >= n.length) break;
    }
    const b = Math.min(Math.abs(e), Math.abs(v));
    e = e < 0 ? 0 - b : b;
  }
  {
    let h = e < 0 ? i : u;
    for (; h >= 0 && h < n.length; ) {
      const p = Math.abs(e) - Math.abs(m), v = s[h];
      M(v != null, `Previous layout not found for panel index ${h}`);
      const b = v - p, g = he({
        overrideDisabledPanels: c,
        panelConstraints: n[h],
        prevSize: v,
        size: b
      });
      if (!$(v, g) && (m += v - g, d[h] = g, m.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, { numeric: !0 }) >= 0)) break;
      e < 0 ? h-- : h++;
    }
  }
  if (lo(l, d)) return a;
  {
    const h = e < 0 ? u : i, p = s[h];
    M(p != null, `Previous layout not found for panel index ${h}`);
    const v = p + m, b = he({
      overrideDisabledPanels: c,
      panelConstraints: n[h],
      prevSize: p,
      size: v
    });
    if (d[h] = b, !$(b, v)) {
      let g = v - b, S = e < 0 ? u : i;
      for (; S >= 0 && S < n.length; ) {
        const z = d[S];
        M(z != null, `Previous layout not found for panel index ${S}`);
        const y = z + g, R = he({
          overrideDisabledPanels: c,
          panelConstraints: n[S],
          prevSize: z,
          size: y
        });
        if ($(z, R) || (g -= R - z, d[S] = R), $(g, 0)) break;
        e > 0 ? S-- : S++;
      }
    }
  }
  if (!$(Object.values(d).reduce((h, p) => p + h, 0), 100, 0.1)) return a;
  const f = Object.keys(a);
  return d.reduce((h, p, v) => (h[f[v]] = p, h), {});
}
function se(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length) return !1;
  for (const n in e) if (t[n] === void 0 || J(e[n], t[n]) !== 0) return !1;
  return !0;
}
function le({ layout: e, panelConstraints: t }) {
  const n = Object.values(e), o = [...n], a = o.reduce((s, l) => s + l, 0);
  if (o.length !== t.length) throw Error(`Invalid ${t.length} panel layout: ${o.map((s) => `${s}%`).join(", ")}`);
  if (!$(a, 100) && o.length > 0) for (let s = 0; s < t.length; s++) {
    const l = o[s];
    M(l != null, `No layout data found for index ${s}`), o[s] = 100 / a * l;
  }
  let r = 0;
  for (let s = 0; s < t.length; s++) {
    const l = n[s];
    M(l != null, `No layout data found for index ${s}`);
    const d = o[s];
    M(d != null, `No layout data found for index ${s}`);
    const i = he({
      overrideDisabledPanels: !0,
      panelConstraints: t[s],
      prevSize: l,
      size: d
    });
    d != i && (r += d - i, o[s] = i);
  }
  if (!$(r, 0)) for (let s = 0; s < t.length; s++) {
    const l = o[s];
    M(l != null, `No layout data found for index ${s}`);
    const d = l + r, i = he({
      overrideDisabledPanels: !0,
      panelConstraints: t[s],
      prevSize: l,
      size: d
    });
    if (l !== i && (r -= i - l, o[s] = i, $(r, 0))) break;
  }
  const c = Object.keys(e);
  return o.reduce((s, l, d) => (s[c[d]] = l, s), {});
}
function Vt({ groupId: e, panelId: t }) {
  const n = () => {
    const l = de();
    for (const [d, { defaultLayoutDeferred: i, derivedPanelConstraints: u, layout: m, groupSize: f, separatorToPanels: h }] of l) if (d.id === e) return {
      defaultLayoutDeferred: i,
      derivedPanelConstraints: u,
      group: d,
      groupSize: f,
      layout: m,
      separatorToPanels: h
    };
    throw Error(`Group ${e} not found`);
  }, o = () => {
    const l = n().derivedPanelConstraints.find((d) => d.panelId === t);
    if (l !== void 0) return l;
    throw Error(`Panel constraints not found for Panel ${t}`);
  }, a = () => {
    const l = n().group.panels.find((d) => d.id === t);
    if (l !== void 0) return l;
    throw Error(`Layout not found for Panel ${t}`);
  }, r = () => {
    const l = n().layout[t];
    if (l !== void 0) return l;
    throw Error(`Layout not found for Panel ${t}`);
  }, c = ({ nextSize: l, panels: d, prevLayout: i, derivedPanelConstraints: u }) => {
    const m = r(), f = d.findIndex((v) => v.id === t), h = f === 0, p = f === d.length - 1;
    if (p && l < m && (h || d.slice(0, f).every((v, b) => {
      const g = u[b];
      return g?.collapsible && $(g.collapsedSize, i[g.panelId]);
    }))) {
      const v = d.slice(0, f).reduce((b, g) => b + i[g.id], 0);
      return {
        ...i,
        [t]: _(100 - v)
      };
    }
    return Ce({
      delta: p ? m - l : l - m,
      initialLayout: i,
      panelConstraints: u,
      pivotIndices: p ? [f - 1, f] : [f, f + 1],
      prevLayout: i,
      trigger: "imperative-api"
    });
  }, s = (l) => {
    if (l === r()) return;
    const { defaultLayoutDeferred: d, derivedPanelConstraints: i, group: u, groupSize: m, layout: f, separatorToPanels: h } = n(), p = le({
      layout: c({
        nextSize: l,
        panels: u.panels,
        prevLayout: f,
        derivedPanelConstraints: i
      }),
      panelConstraints: i
    });
    se(f, p) || te(u, {
      defaultLayoutDeferred: d,
      derivedPanelConstraints: i,
      groupSize: m,
      layout: p,
      separatorToPanels: h
    });
  };
  return {
    collapse: () => {
      const { collapsible: l, collapsedSize: d } = o(), { mutableValues: i } = a(), u = r();
      l && u !== d && (i.expandToSize = u, s(d));
    },
    expand: () => {
      const { collapsible: l, collapsedSize: d, minSize: i } = o(), { mutableValues: u } = a(), m = r();
      if (l && m === d) {
        let f = u.expandToSize ?? i;
        f === 0 && (f = 1), s(f);
      }
    },
    getSize: () => {
      const { group: l } = n(), d = r(), { element: i } = a();
      return {
        asPercentage: d,
        inPixels: l.orientation === "horizontal" ? i.offsetWidth : i.offsetHeight
      };
    },
    isCollapsed: () => {
      const { collapsible: l, collapsedSize: d } = o(), i = r();
      return l && $(d, i);
    },
    resize: (l) => {
      const { group: d } = n(), { element: i } = a(), u = ge({ group: d });
      s(_(xe({
        groupSize: u,
        panelElement: i,
        styleProp: l
      }) / u * 100));
    }
  };
}
function mt(e) {
  e.defaultPrevented || Ue(e, de()).forEach((t) => {
    if (t.separator && !t.separator.disableDoubleClick) {
      const n = t.panels.find((o) => o.panelConstraints.defaultSize !== void 0);
      if (n) {
        const o = n.panelConstraints.defaultSize, a = Vt({
          groupId: t.group.id,
          panelId: n.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function Ae(e) {
  const t = de();
  for (const [n] of t) if (n.separators.some((o) => o.element === e)) return n;
  throw Error("Could not find parent Group for separator element");
}
function qt({ groupId: e }) {
  const t = () => {
    const n = de();
    for (const [o, a] of n) if (o.id === e) return {
      group: o,
      ...a
    };
    throw Error(`Could not find Group with id "${e}"`);
  };
  return {
    getLayout() {
      const { defaultLayoutDeferred: n, layout: o } = t();
      return n ? {} : o;
    },
    setLayout(n) {
      const { defaultLayoutDeferred: o, derivedPanelConstraints: a, group: r, groupSize: c, layout: s, separatorToPanels: l } = t(), d = le({
        layout: n,
        panelConstraints: a
      });
      return o ? s : (se(s, d) || te(r, {
        defaultLayoutDeferred: o,
        derivedPanelConstraints: a,
        groupSize: c,
        layout: d,
        separatorToPanels: l
      }), d);
    }
  };
}
function re(e, t) {
  const n = Ae(e), o = ne(n.id, !0), a = n.separators.find((d) => d.element === e);
  M(a, "Matching separator not found");
  const r = o.separatorToPanels.get(a);
  M(r, "Matching panels not found");
  const c = r.map((d) => n.panels.indexOf(d)), s = qt({ groupId: n.id }).getLayout(), l = le({
    layout: Ce({
      delta: t,
      initialLayout: s,
      panelConstraints: o.derivedPanelConstraints,
      pivotIndices: c,
      prevLayout: s,
      trigger: "keyboard"
    }),
    panelConstraints: o.derivedPanelConstraints
  });
  se(s, l) || te(n, {
    defaultLayoutDeferred: o.defaultLayoutDeferred,
    derivedPanelConstraints: o.derivedPanelConstraints,
    groupSize: o.groupSize,
    layout: l,
    separatorToPanels: o.separatorToPanels
  });
}
function yt(e) {
  if (e.defaultPrevented) return;
  const t = e.currentTarget, n = Ae(t);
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
      const o = Ae(t), { derivedPanelConstraints: a, layout: r, separatorToPanels: c } = ne(o.id, !0), s = o.separators.find((u) => u.element === t);
      M(s, "Matching separator not found");
      const l = c.get(s);
      M(l, "Matching panels not found");
      const d = l[0], i = a.find((u) => u.panelId === d.id);
      if (M(i, "Panel metadata not found"), i.collapsible) {
        const u = r[d.id];
        re(t, (i.collapsedSize === u ? o.mutableState.expandedPanelSizes[d.id] ?? i.minSize : i.collapsedSize) - u);
      }
      break;
    }
    case "F6": {
      e.preventDefault();
      const o = Ae(t).separators.map((r) => r.element), a = Array.from(o).findIndex((r) => r === e.currentTarget);
      M(a !== null, "Index not found"), o[e.shiftKey ? a > 0 ? a - 1 : o.length - 1 : a + 1 < o.length ? a + 1 : 0].focus({ preventScroll: !0 });
      break;
    }
    case "Home":
      e.preventDefault(), re(t, -100);
      break;
  }
}
var ve = {
  cursorFlags: 0,
  state: "inactive"
}, Ye = new _t();
function ue() {
  return ve;
}
function uo(e) {
  return Ye.addListener("change", e);
}
function co(e) {
  const t = ve, n = { ...ve };
  n.cursorFlags = e, ve = n, Ye.emit("change", {
    prev: t,
    next: n
  });
}
function be(e) {
  const t = ve;
  ve = e, Ye.emit("change", {
    prev: t,
    next: e
  });
}
function St(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0) return;
  const t = de(), n = Ue(e, t), o = /* @__PURE__ */ new Map();
  let a = !1;
  n.forEach((r) => {
    r.separator && (a || (a = !0, r.separator.element.focus({
      focusVisible: !1,
      preventScroll: !0
    })));
    const c = t.get(r.group);
    c && o.set(r.group, c.layout);
  }), be({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: o,
    pointerDownAtPoint: {
      x: e.clientX,
      y: e.clientY
    },
    state: "active"
  }), n.length && e.preventDefault();
}
var po = (e) => e, $e = () => {
}, Ut = 1, Yt = 2, Xt = 4, Kt = 8, zt = 3, xt = 12, De;
function wt() {
  return De === void 0 && (De = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (De = !0)), De;
}
function fo({ cursorFlags: e, groups: t, state: n }) {
  let o = 0, a = 0;
  switch (n) {
    case "active":
    case "hover":
      t.forEach((r) => {
        if (!r.mutableState.disableCursor) switch (r.orientation) {
          case "horizontal":
            o++;
            break;
          case "vertical":
            a++;
            break;
        }
      });
  }
  if (!(o === 0 && a === 0)) {
    switch (n) {
      case "active":
        if (e && wt()) {
          const r = (e & Ut) !== 0, c = (e & Yt) !== 0, s = (e & Xt) !== 0, l = (e & Kt) !== 0;
          if (r) return s ? "se-resize" : l ? "ne-resize" : "e-resize";
          if (c) return s ? "sw-resize" : l ? "nw-resize" : "w-resize";
          if (s) return "s-resize";
          if (l) return "n-resize";
        }
        break;
    }
    return wt() ? o > 0 && a > 0 ? "move" : o > 0 ? "ew-resize" : "ns-resize" : o > 0 && a > 0 ? "grab" : o > 0 ? "col-resize" : "row-resize";
  }
}
var Ct = /* @__PURE__ */ new WeakMap();
function Xe(e) {
  if (e.defaultView === null || e.defaultView === void 0) return;
  let { prevStyle: t, styleSheet: n } = Ct.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [...e.adoptedStyleSheets, n]));
  const o = ue();
  switch (o.state) {
    case "active":
    case "hover": {
      const a = fo({
        cursorFlags: o.cursorFlags,
        groups: o.hitRegions.map((c) => c.group),
        state: o.state
      }), r = `*, *:hover {cursor: ${a} !important; }`;
      if (t === r) return;
      t = r, a ? n.cssRules.length === 0 ? n.insertRule(r) : n.replaceSync(r) : n.cssRules.length === 1 && n.deleteRule(0);
      break;
    }
    case "inactive":
      t = void 0, n.cssRules.length === 1 && n.deleteRule(0);
      break;
  }
  Ct.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
function Jt({ document: e, event: t, hitRegions: n, initialLayoutMap: o, mountedGroups: a, pointerDownAtPoint: r, prevCursorFlags: c }) {
  let s = 0;
  n.forEach((d) => {
    const { group: i, groupSize: u } = d, { orientation: m, panels: f } = i, { disableCursor: h } = i.mutableState;
    let p = 0;
    r ? m === "horizontal" ? p = (t.clientX - r.x) / u * 100 : p = (t.clientY - r.y) / u * 100 : m === "horizontal" ? p = t.clientX < 0 ? -100 : 100 : p = t.clientY < 0 ? -100 : 100;
    const v = o.get(i), b = a.get(i);
    if (!v || !b) return;
    const { defaultLayoutDeferred: g, derivedPanelConstraints: S, groupSize: z, layout: y, separatorToPanels: R } = b;
    if (S && y && R) {
      const I = Ce({
        delta: p,
        initialLayout: v,
        panelConstraints: S,
        pivotIndices: d.panels.map((T) => f.indexOf(T)),
        prevLayout: y,
        trigger: "mouse-or-touch"
      });
      if (se(I, y)) {
        if (p !== 0 && !h) switch (m) {
          case "horizontal":
            s |= p < 0 ? Ut : Yt;
            break;
          case "vertical":
            s |= p < 0 ? Xt : Kt;
            break;
        }
      } else te(d.group, {
        defaultLayoutDeferred: g,
        derivedPanelConstraints: S,
        groupSize: z,
        layout: I,
        separatorToPanels: R
      });
    }
  });
  let l = 0;
  t.movementX === 0 ? l |= c & zt : l |= s & zt, t.movementY === 0 ? l |= c & xt : l |= s & xt, co(l), Xe(e);
}
function Pt(e) {
  const t = de(), n = ue();
  n.state === "active" && Jt({
    document: e.currentTarget,
    event: e,
    hitRegions: n.hitRegions,
    initialLayoutMap: n.initialLayoutMap,
    mountedGroups: t,
    prevCursorFlags: n.cursorFlags
  });
}
function Lt(e) {
  if (e.defaultPrevented) return;
  const t = ue(), n = de();
  switch (t.state) {
    case "active":
      if (e.buttons === 0) {
        be({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((o) => {
          const a = ne(o.group.id, !0);
          te(o.group, a);
        });
        return;
      }
      for (const o of t.hitRegions) if (o.separator) {
        const { element: a } = o.separator;
        a.hasPointerCapture?.(e.pointerId) || a.setPointerCapture?.(e.pointerId);
      }
      Jt({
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
      const o = Ue(e, n);
      o.length === 0 ? t.state !== "inactive" && be({
        cursorFlags: 0,
        state: "inactive"
      }) : be({
        cursorFlags: 0,
        hitRegions: o,
        state: "hover"
      }), Xe(e.currentTarget);
      break;
    }
  }
}
function kt(e) {
  e.relatedTarget instanceof HTMLIFrameElement && ue().state === "hover" && be({
    cursorFlags: 0,
    state: "inactive"
  });
}
function Rt(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0) return;
  const t = ue();
  t.state === "active" && (be({
    cursorFlags: 0,
    state: "inactive"
  }), t.hitRegions.length > 0 && (Xe(e.currentTarget), t.hitRegions.forEach((n) => {
    const o = ne(n.group.id, !0);
    te(n.group, o);
  }), e.preventDefault()));
}
function Et(e) {
  let t = 0, n = 0;
  const o = {};
  for (const r of e) if (r.defaultSize !== void 0) {
    t++;
    const c = _(r.defaultSize);
    n += c, o[r.panelId] = c;
  } else o[r.panelId] = void 0;
  const a = e.length - t;
  if (a !== 0) {
    const r = _((100 - n) / a);
    for (const c of e) c.defaultSize === void 0 && (o[c.panelId] = r);
  }
  return o;
}
function ho(e, t, n) {
  if (!n[0]) return;
  const o = e.panels.find((l) => l.element === t);
  if (!o || !o.onResize) return;
  const a = ge({ group: e }), r = e.orientation === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, c = o.mutableValues.prevSize, s = {
    asPercentage: _(r / a * 100),
    inPixels: r
  };
  o.mutableValues.prevSize = s, o.onResize(s, o.id, c);
}
function vo(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length) return !1;
  for (const n in e) if (e[n] !== t[n]) return !1;
  return !0;
}
function bo({ group: e, nextGroupSize: t, prevGroupSize: n, prevLayout: o }) {
  if (n <= 0 || t <= 0 || n === t) return o;
  let a = 0, r = 0, c = !1;
  const s = /* @__PURE__ */ new Map(), l = [];
  for (const u of e.panels) {
    const m = o[u.id] ?? 0;
    if (u.panelConstraints.groupResizeBehavior === "preserve-pixel-size") {
      c = !0;
      const f = _(m / 100 * n / t * 100);
      s.set(u.id, f), a += f;
    } else
      l.push(u.id), r += m;
  }
  if (!c || l.length === 0) return o;
  const d = 100 - a, i = { ...o };
  if (s.forEach((u, m) => {
    i[m] = u;
  }), r > 0) for (const u of l) i[u] = _((o[u] ?? 0) / r * d);
  else {
    const u = _(d / l.length);
    for (const m of l) i[m] = u;
  }
  return i;
}
function go(e, t) {
  const n = e.map((a) => a.id), o = Object.keys(t);
  if (n.length !== o.length) return !1;
  for (const a of n) if (!o.includes(a)) return !1;
  return !0;
}
var fe = /* @__PURE__ */ new Map();
function mo(e) {
  let t = !0;
  M(e.element.ownerDocument.defaultView, "Cannot register an unmounted Group");
  const n = e.element.ownerDocument.defaultView.ResizeObserver, o = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), r = new n((f) => {
    for (const h of f) {
      const { borderBoxSize: p, target: v } = h;
      if (v === e.element) {
        if (t) {
          const b = ge({ group: e });
          if (b === 0) return;
          const g = ne(e.id);
          if (!g) return;
          const S = Be(e), z = g.defaultLayoutDeferred ? Et(S) : g.layout, y = le({
            layout: bo({
              group: e,
              nextGroupSize: b,
              prevGroupSize: g.groupSize,
              prevLayout: z
            }),
            panelConstraints: S
          });
          if (!g.defaultLayoutDeferred && se(g.layout, y) && vo(g.derivedPanelConstraints, S) && g.groupSize === b) return;
          te(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: S,
            groupSize: b,
            layout: y,
            separatorToPanels: g.separatorToPanels
          });
        }
      } else ho(e, v, p);
    }
  });
  r.observe(e.element), e.panels.forEach((f) => {
    M(!o.has(f.id), `Panel ids must be unique; id "${f.id}" was used more than once`), o.add(f.id), f.onResize && r.observe(f.element);
  });
  const c = ge({ group: e }), s = Be(e), l = e.panels.map(({ id: f }) => f).join(",");
  let d = e.mutableState.defaultLayout;
  d && (go(e.panels, d) || (d = void 0));
  const i = le({
    layout: e.mutableState.layouts[l] ?? d ?? Et(s),
    panelConstraints: s
  }), u = e.element.ownerDocument;
  fe.set(u, (fe.get(u) ?? 0) + 1);
  const m = /* @__PURE__ */ new Map();
  return Gt(e).forEach((f) => {
    f.separator && m.set(f.separator, f.panels);
  }), te(e, {
    defaultLayoutDeferred: c === 0,
    derivedPanelConstraints: s,
    groupSize: c,
    layout: i,
    separatorToPanels: m
  }), e.separators.forEach((f) => {
    M(!a.has(f.id), `Separator ids must be unique; id "${f.id}" was used more than once`), a.add(f.id), f.element.addEventListener("keydown", yt);
  }), fe.get(u) === 1 && (u.addEventListener("dblclick", mt, !0), u.addEventListener("pointerdown", St, !0), u.addEventListener("pointerleave", Pt), u.addEventListener("pointermove", Lt), u.addEventListener("pointerout", kt), u.addEventListener("pointerup", Rt, !0)), function() {
    t = !1, fe.set(u, Math.max(0, (fe.get(u) ?? 0) - 1)), Qn(e), e.separators.forEach((f) => {
      f.element.removeEventListener("keydown", yt);
    }), fe.get(u) || (u.removeEventListener("dblclick", mt, !0), u.removeEventListener("pointerdown", St, !0), u.removeEventListener("pointerleave", Pt), u.removeEventListener("pointermove", Lt), u.removeEventListener("pointerout", kt), u.removeEventListener("pointerup", Rt, !0)), r.disconnect();
  };
}
function yo() {
  const [e, t] = Ne({});
  return [e, $t(() => t({}), [])];
}
function Ke(e) {
  const t = On();
  return `${e ?? t}`;
}
var ce = typeof window < "u" ? $n : Ie;
function we(e) {
  const t = Z(e);
  return ce(() => {
    t.current = e;
  }, [e]), $t((...n) => t.current?.(...n), [t]);
}
function Je(...e) {
  return we((t) => {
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
function Ze(e) {
  const t = Z({ ...e });
  return ce(() => {
    for (const n in e) t.current[n] = e[n];
  }, [e]), t.current;
}
var Zt = In(null);
function So(e, t) {
  const n = Z({
    getLayout: () => ({}),
    setLayout: po
  });
  Ft(t, () => n.current, []), ce(() => {
    Object.assign(n.current, qt({ groupId: e }));
  });
}
function Qt({ children: e, className: t, defaultLayout: n, disableCursor: o, disabled: a, elementRef: r, groupRef: c, id: s, onLayoutChange: l, onLayoutChanged: d, orientation: i = "horizontal", resizeTargetMinimumSize: u = {
  coarse: 20,
  fine: 10
}, style: m, ...f }) {
  const h = Z({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), p = we((C) => {
    se(h.current.onLayoutChange, C) || (h.current.onLayoutChange = C, l?.(C));
  }), v = we((C) => {
    se(h.current.onLayoutChanged, C) || (h.current.onLayoutChanged = C, d?.(C));
  }), b = Ke(s), g = Z(null), [S, z] = yo(), y = Z({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: u,
    separators: []
  }), R = Je(g, r);
  So(b, c);
  const I = we((C, L) => {
    const D = ue(), k = ht(C), A = ne(C);
    if (A) {
      let F = !1;
      return D.state === "active" && (F = D.hitRegions.some((oe) => oe.group === k)), {
        flexGrow: A.layout[L] ?? 1,
        pointerEvents: F ? "none" : void 0
      };
    }
    if (n?.[L]) return { flexGrow: n?.[L] };
  }), T = Ze({
    defaultLayout: n,
    disableCursor: o
  }), V = Fn(() => ({
    get disableCursor() {
      return !!T.disableCursor;
    },
    getPanelStyles: I,
    id: b,
    orientation: i,
    registerPanel: (C) => {
      const L = y.current;
      return L.panels = je(i, [...L.panels, C]), z(), () => {
        L.panels = L.panels.filter((D) => D !== C), z();
      };
    },
    registerSeparator: (C) => {
      const L = y.current;
      return L.separators = je(i, [...L.separators, C]), z(), () => {
        L.separators = L.separators.filter((D) => D !== C), z();
      };
    },
    updatePanelProps: (C, { disabled: L }) => {
      const D = y.current.panels.find((F) => F.id === C);
      D && (D.panelConstraints.disabled = L);
      const k = ht(b), A = ne(b);
      k && A && te(k, {
        ...A,
        derivedPanelConstraints: Be(k)
      });
    },
    updateSeparatorProps: (C, { disabled: L, disableDoubleClick: D }) => {
      const k = y.current.separators.find((A) => A.id === C);
      k && (k.disabled = L, k.disableDoubleClick = D);
    }
  }), [
    I,
    b,
    z,
    i,
    T
  ]), U = Z(null);
  return ce(() => {
    const C = g.current;
    if (C === null) return;
    const L = y.current;
    let D;
    if (T.defaultLayout !== void 0 && Object.keys(T.defaultLayout).length === L.panels.length) {
      D = {};
      for (const H of L.panels) {
        const B = T.defaultLayout[H.id];
        B !== void 0 && (D[H.id] = B);
      }
    }
    const k = {
      disabled: !!a,
      element: C,
      id: b,
      mutableState: {
        defaultLayout: D,
        disableCursor: !!T.disableCursor,
        expandedPanelSizes: y.current.lastExpandedPanelSizes,
        layouts: y.current.layouts
      },
      orientation: i,
      panels: L.panels,
      resizeTargetMinimumSize: L.resizeTargetMinimumSize,
      separators: L.separators
    };
    U.current = k;
    const A = mo(k), { defaultLayoutDeferred: F, derivedPanelConstraints: oe, layout: pe } = ne(k.id, !0);
    !F && oe.length > 0 && (p(pe), v(pe));
    const ee = qe(b, (H) => {
      const { defaultLayoutDeferred: B, derivedPanelConstraints: ae, layout: W } = H.next;
      if (B || ae.length === 0) return;
      const Te = k.panels.map(({ id: j }) => j).join(",");
      k.mutableState.layouts[Te] = W, ae.forEach((j) => {
        if (j.collapsible) {
          const { layout: X } = H.prev ?? {};
          if (X) {
            const G = $(j.collapsedSize, W[j.panelId]), me = $(j.collapsedSize, X[j.panelId]);
            G && !me && (k.mutableState.expandedPanelSizes[j.panelId] = X[j.panelId]);
          }
        }
      });
      const Oe = ue().state !== "active";
      p(W), Oe && v(W);
    });
    return () => {
      U.current = null, A(), ee();
    };
  }, [
    a,
    b,
    v,
    p,
    i,
    S,
    T
  ]), Ie(() => {
    const C = U.current;
    C && (C.mutableState.defaultLayout = n, C.mutableState.disableCursor = !!o);
  }), /* @__PURE__ */ P(Zt.Provider, {
    value: V,
    children: /* @__PURE__ */ P("div", {
      ...f,
      className: t,
      "data-group": !0,
      "data-testid": b,
      id: b,
      ref: R,
      style: {
        height: "100%",
        width: "100%",
        overflow: "hidden",
        ...m,
        display: "flex",
        flexDirection: i === "horizontal" ? "row" : "column",
        flexWrap: "nowrap",
        touchAction: i === "horizontal" ? "pan-y" : "pan-x"
      },
      children: e
    })
  });
}
Qt.displayName = "Group";
function Qe() {
  const e = Tn(Zt);
  return M(e, "Group Context not found; did you render a Panel or Separator outside of a Group?"), e;
}
function zo(e, t) {
  const { id: n } = Qe(), o = Z({
    collapse: $e,
    expand: $e,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: $e
  });
  Ft(t, () => o.current, []), ce(() => {
    Object.assign(o.current, Vt({
      groupId: n,
      panelId: e
    }));
  });
}
function en({ children: e, className: t, collapsedSize: n = "0%", collapsible: o = !1, defaultSize: a, disabled: r, elementRef: c, groupResizeBehavior: s = "preserve-relative-size", id: l, maxSize: d = "100%", minSize: i = "0%", onResize: u, panelRef: m, style: f, ...h }) {
  const p = !!l, v = Ke(l), b = Ze({ disabled: r }), g = Z(null), S = Je(g, c), { getPanelStyles: z, id: y, orientation: R, registerPanel: I, updatePanelProps: T } = Qe(), V = u !== null, U = we((k, A, F) => {
    u?.(k, l, F);
  });
  ce(() => {
    const k = g.current;
    if (k !== null) return I({
      element: k,
      id: v,
      idIsStable: p,
      mutableValues: {
        expandToSize: void 0,
        prevSize: void 0
      },
      onResize: V ? U : void 0,
      panelConstraints: {
        groupResizeBehavior: s,
        collapsedSize: n,
        collapsible: o,
        defaultSize: a,
        disabled: b.disabled,
        maxSize: d,
        minSize: i
      }
    });
  }, [
    s,
    n,
    o,
    a,
    V,
    v,
    p,
    d,
    i,
    U,
    I,
    b
  ]), Ie(() => {
    T(v, { disabled: r });
  }, [
    r,
    v,
    T
  ]), zo(v, m);
  const C = () => {
    const k = z(y, v);
    if (k) return JSON.stringify(k);
  }, L = Bn((k) => qe(y, k), C, C);
  let D;
  return L ? D = JSON.parse(L) : a !== void 0 ? D = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: a
  } : D = { flexGrow: 1 }, /* @__PURE__ */ P("div", {
    ...h,
    "data-disabled": r || void 0,
    "data-panel": !0,
    "data-testid": v,
    id: v,
    ref: S,
    style: {
      ...xo,
      display: "flex",
      flexBasis: 0,
      flexShrink: 1,
      overflow: "visible",
      ...D
    },
    children: /* @__PURE__ */ P("div", {
      className: t,
      style: {
        maxHeight: "100%",
        maxWidth: "100%",
        flexGrow: 1,
        overflow: "auto",
        ...f,
        touchAction: R === "horizontal" ? "pan-y" : "pan-x"
      },
      children: e
    })
  });
}
en.displayName = "Panel";
var xo = {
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
function wo({ layout: e, panelConstraints: t, panelId: n, panelIndex: o }) {
  let a, r;
  const c = e[n], s = t.find((l) => l.panelId === n);
  if (s) {
    const l = s.maxSize, d = s.collapsible ? s.collapsedSize : s.minSize, i = [o, o + 1];
    r = le({
      layout: Ce({
        delta: d - c,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: i,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], a = le({
      layout: Ce({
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
    valueMax: a,
    valueMin: r,
    valueNow: c
  };
}
function tn({ children: e, className: t, disabled: n, disableDoubleClick: o, elementRef: a, id: r, style: c, ...s }) {
  const l = Ke(r), d = Ze({
    disabled: n,
    disableDoubleClick: o
  }), [i, u] = Ne({}), [m, f] = Ne("inactive"), [h, p] = Ne(!1), v = Z(null), b = Je(v, a), { disableCursor: g, id: S, orientation: z, registerSeparator: y, updateSeparatorProps: R } = Qe(), I = z === "horizontal" ? "vertical" : "horizontal";
  ce(() => {
    const U = v.current;
    if (U !== null) {
      const C = {
        disabled: d.disabled,
        disableDoubleClick: d.disableDoubleClick,
        element: U,
        id: l
      }, L = y(C), D = uo((A) => {
        f(A.next.state !== "inactive" && A.next.hitRegions.some((F) => F.separator === C) ? A.next.state : "inactive");
      }), k = qe(S, (A) => {
        const { derivedPanelConstraints: F, layout: oe, separatorToPanels: pe } = A.next, ee = pe.get(C);
        if (ee) {
          const H = ee[0], B = ee.indexOf(H);
          u(wo({
            layout: oe,
            panelConstraints: F,
            panelId: H.id,
            panelIndex: B
          }));
        }
      });
      return () => {
        D(), k(), L();
      };
    }
  }, [
    S,
    l,
    y,
    d
  ]), Ie(() => {
    R(l, {
      disabled: n,
      disableDoubleClick: o
    });
  }, [
    n,
    o,
    l,
    R
  ]);
  let T;
  n && !g && (T = "not-allowed");
  let V;
  return n ? V = "disabled" : m === "active" ? V = "active" : h ? V = "focus" : V = m, /* @__PURE__ */ P("div", {
    ...s,
    "aria-controls": i.valueControls,
    "aria-disabled": n || void 0,
    "aria-orientation": I,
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
    ref: b,
    role: "separator",
    style: {
      flexBasis: "auto",
      cursor: T,
      ...c,
      flexGrow: 0,
      flexShrink: 0,
      touchAction: "none"
    },
    tabIndex: n ? void 0 : 0
  });
}
tn.displayName = "Separator";
function nn({ className: e, ...t }) {
  return /* @__PURE__ */ P(Qt, {
    "data-slot": "resizable-panel-group",
    className: Y("flex h-full w-full data-[panel-group-direction=vertical]:flex-col", e),
    ...t
  });
}
function Ge({ ...e }) {
  return /* @__PURE__ */ P(en, {
    "data-slot": "resizable-panel",
    ...e
  });
}
function on({ withHandle: e, className: t, ...n }) {
  return /* @__PURE__ */ P(tn, {
    "data-slot": "resizable-handle",
    "aria-label": "Resize panels",
    className: Y("bg-border focus-visible:ring-ring relative flex w-px items-center justify-center after:absolute after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2 focus-visible:ring-1 focus-visible:ring-offset-1 focus-visible:outline-hidden motion-reduce:after:transition-none data-[panel-group-direction=vertical]:h-px data-[panel-group-direction=vertical]:w-full data-[panel-group-direction=vertical]:after:left-0 data-[panel-group-direction=vertical]:after:h-1 data-[panel-group-direction=vertical]:after:w-full data-[panel-group-direction=vertical]:after:translate-x-0 data-[panel-group-direction=vertical]:after:-translate-y-1/2 [&[data-panel-group-direction=vertical]>div]:rotate-90 hover:bg-border/80 transition-colors motion-reduce:transition-none", t),
    ...n,
    children: e && /* @__PURE__ */ P("div", {
      className: "z-10 flex shrink-0 items-center justify-center rounded-3xl border border-border bg-muted px-0.5 py-5 transition-all motion-reduce:transition-none hover:bg-accent hover:border-accent-foreground/20",
      children: /* @__PURE__ */ P(Gn, {
        size: 20,
        className: "text-secondary-foreground transition-colors motion-reduce:transition-none hover:text-accent-foreground"
      })
    })
  });
}
nn.displayName = "ResizablePanelGroup";
Ge.displayName = "ResizablePanel";
on.displayName = "ResizableHandle";
function _e({ background: e, height: t, padding: n, mobilePadding: o, gap: a, connected: r, className: c, style: s, children: l, ...d }) {
  const i = {};
  return e !== void 0 && (i["--app-shell-background"] = e), t !== void 0 && (i["--app-shell-height"] = t), n !== void 0 && (i["--app-shell-padding"] = typeof n == "number" ? `${n}px` : n), o !== void 0 && (i["--app-shell-mobile-padding"] = typeof o == "number" ? `${o}px` : o), a !== void 0 && (i["--app-shell-gap"] = typeof a == "number" ? `${a}px` : a), /* @__PURE__ */ P("div", {
    "data-slot": "app-shell",
    "data-connected": r ? "true" : void 0,
    style: {
      ...i,
      ...s
    },
    className: Y("flex h-[var(--app-shell-height,100dvh)] w-full", "gap-[var(--app-shell-gap,0px)]", "p-[var(--app-shell-mobile-padding,0.5rem)] md:p-[var(--app-shell-padding,1rem)]", "bg-app-shell", "transition-[gap] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", c),
    ...d,
    children: l
  });
}
_e.displayName = "AppShell";
function Co(e, t) {
  return e.key ?? e.label ?? t;
}
function an({ panels: e, activeIndex: t, onActiveChange: n, onSidebarOpen: o, baseId: a }) {
  const r = w.useRef(null), c = w.useCallback((i) => {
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
    const m = r.current;
    m && m.querySelectorAll('[role="tab"]')[u]?.focus();
  }, [
    t,
    e.length,
    n
  ]), [s, l] = w.useState(null);
  w.useEffect(() => {
    const i = r.current;
    if (!i || e.length <= 1) return;
    const u = i.querySelectorAll('[role="tab"]')[t];
    if (!u) return;
    const m = u.offsetLeft, f = u.offsetWidth;
    l((h) => h && h.left === m && h.width === f ? h : {
      left: m,
      width: f
    });
  }, [t, e.length]);
  const d = o ? /* @__PURE__ */ P("button", {
    type: "button",
    onClick: o,
    className: Y("flex min-h-11 min-w-11 items-center justify-center rounded-lg", "text-secondary-foreground hover:bg-accent", "active:scale-[0.95]", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", "transition-colors motion-reduce:transition-none"),
    "aria-label": "Open sidebar",
    children: /* @__PURE__ */ P(Hn, { className: "size-5" })
  }) : null;
  return e.length <= 1 ? d ? /* @__PURE__ */ P("div", {
    "data-slot": "app-shell-mobile-tab-bar",
    className: "flex h-12 shrink-0 items-center px-3",
    children: d
  }) : null : /* @__PURE__ */ ie("div", {
    "data-slot": "app-shell-mobile-tab-bar",
    className: "flex h-12 shrink-0 items-center gap-1 px-3",
    children: [d, /* @__PURE__ */ ie("div", {
      ref: r,
      role: "tablist",
      className: "relative flex gap-1",
      onKeyDown: c,
      children: [s && /* @__PURE__ */ P("div", {
        className: Y("absolute top-1/2 -translate-y-1/2 h-9 rounded-lg bg-accent", "transition-[left,width] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]", "motion-reduce:transition-none"),
        style: {
          left: s.left,
          width: s.width
        },
        "aria-hidden": "true"
      }), e.map((i, u) => {
        const m = i.label || `Panel ${u + 1}`, f = u === t;
        return /* @__PURE__ */ P("button", {
          id: a ? `${a}-tab-${u}` : void 0,
          type: "button",
          role: "tab",
          "aria-selected": f,
          "aria-controls": a ? `${a}-tabpanel-${u}` : void 0,
          tabIndex: f ? 0 : -1,
          onClick: () => n(u),
          className: Y("relative z-10 rounded-lg px-3 min-h-9 text-sm font-medium", "transition-colors duration-150 motion-reduce:transition-none", "active:scale-[0.97]", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", f ? "text-foreground" : "text-secondary-foreground hover:text-foreground"),
          children: m
        }, Co(i, m));
      })]
    })]
  });
}
an.displayName = "AppShellMobileTabBar";
var Po = "AppShell.Panel";
function Lo({ width: e, flex: t, minWidth: n, expanded: o = !1, onExpandedChange: a, label: r, className: c, style: s, children: l, ...d }) {
  const i = w.useContext(Ot), u = i.expanded ?? o, m = i.onExpandedChange ?? a, f = w.useMemo(() => ({
    expanded: u,
    onExpandedChange: m
  }), [u, m]), h = w.useMemo(() => {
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
    const v = {};
    return u ? v.flex = "1" : e !== void 0 ? (v.width = typeof e == "number" ? `${e}px` : e, v.maxWidth = "100%") : t !== void 0 ? v.flex = String(t) : v.flex = "1", n !== void 0 && (v.minWidth = typeof n == "number" ? `${n}px` : n), {
      ...v,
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
  return /* @__PURE__ */ P(Dn.Provider, {
    value: f,
    children: /* @__PURE__ */ P("div", {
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
var ko = Object.assign(Lo, {
  displayName: "AppShell.Panel",
  __appShellType: Po
}), Mt = [35, 65];
function Dt(e) {
  return Number.isFinite(e) && e > 0;
}
function He(e) {
  if (!e) return Mt;
  const [t, n] = e;
  if (!Dt(t) || !Dt(n)) return Mt;
  const o = t + n;
  return [Number((t / o * 100).toFixed(4)), Number((n / o * 100).toFixed(4))];
}
function Nt(e) {
  return String(e);
}
function At(e) {
  if (e !== void 0)
    return typeof e == "number" ? `${e}px` : e;
}
function It(e) {
  return He([e.panel0, e.panel1]);
}
function Ro(e, t = 85) {
  const n = e.panel0, o = e.panel1;
  return n >= t ? 0 : o >= t ? 1 : null;
}
var rn = "var(--app-background)";
function Eo(e) {
  return typeof e == "function" && e.__appShellType === "AppShell.Panel";
}
function Mo(e) {
  return w.isValidElement(e) && Eo(e.type);
}
function Do(e, t, n) {
  return e.key ?? e.props.label ?? `${t}-panel-${n}`;
}
function Fe({ panel: e, visible: t, index: n, overrides: o = {}, isMobile: a, activePanel: r, hasExpanded: c, hasTabBar: s, ariaBaseId: l, rootExpansionActive: d, firstExpandedIndex: i, onExpandedPanelChange: u }) {
  if (a && n !== r) return null;
  const m = {
    visible: a ? !0 : t,
    collapseMode: c ? "animated" : "removed",
    isMobile: a,
    tabId: s ? `${l}-tab-${n}` : void 0,
    panelId: s ? `${l}-tabpanel-${n}` : void 0,
    expanded: d ? c && n === i : void 0,
    onExpandedChange: d ? (f) => u(f ? n : null) : void 0,
    ...o
  };
  return /* @__PURE__ */ P(Mn.Provider, {
    value: n,
    children: /* @__PURE__ */ P(Ot.Provider, {
      value: m,
      children: e
    })
  });
}
function We({ background: e = rn, height: t = "100dvh", padding: n = 16, mobilePadding: o, gap: a = 12, connected: r = !1, skipToId: c, activePanel: s, onActivePanelChange: l, defaultActivePanel: d = 0, expandedPanel: i, defaultExpandedPanel: u, onExpandedPanelChange: m, resizablePanels: f, defaultPanelSizes: h, panelSizes: p, onPanelSizesChange: v, expandThreshold: b = 85, className: g, children: S, ...z }) {
  const y = xn(), R = w.useId(), [I, T] = w.useState(d), [V, U] = w.useState(u ?? null), [C, L] = w.useState(() => He(h)), [D, k] = w.useState(!1), [A, F] = w.useState(!1), [oe, pe] = w.useState(!1), ee = w.useRef(null), H = w.useRef(!1), B = w.useRef(!1), ae = w.useRef(!1), W = s ?? I, Te = w.useCallback((x) => {
    s === void 0 && T((N) => N === x ? N : x), l?.(x);
  }, [s, l]), Oe = i !== void 0 || u !== void 0 || m !== void 0, j = i !== void 0 ? i : V, X = w.useCallback((x) => {
    i === void 0 && U(x), m?.(x);
  }, [i, m]), { panels: G, panelInfos: me, sidebarChild: Pe, otherChildren: tt } = w.useMemo(() => {
    const x = [], N = [];
    let K = null;
    const Ee = [];
    return w.Children.forEach(S, (q) => {
      if (Mo(q)) {
        N.push({
          key: q.key ?? q.props.label,
          label: q.props.label
        }), x.push(q);
        return;
      }
      w.isValidElement(q) && (q.type === et ? K = q : Ee.push(q));
    }), {
      panels: x,
      panelInfos: N,
      sidebarChild: K,
      otherChildren: Ee
    };
  }, [S]), un = f ?? !0, dn = G.findIndex((x) => x.props.expanded), cn = G.some((x) => x.props.expanded !== void 0 || x.props.onExpandedChange !== void 0), nt = un && !r && !y && G.length === 2 && (f !== void 0 || !cn), ye = Oe || nt, pn = typeof j == "number" && Number.isInteger(j) && j >= 0 && j < G.length ? j : null;
  let O = dn;
  ye && (O = pn);
  const E = O !== -1 && O !== null, Le = E ? 1 : Math.min(G.length, 2), Se = nt, ot = w.useMemo(() => He(p ?? C), [p, C]), ke = w.useMemo(() => E && O === 0 ? [100, 0] : E && O === 1 ? [0, 100] : ot, [
    O,
    E,
    ot
  ]), at = E || A || !E && ae.current, fn = w.useCallback((x) => {
    E || B.current || p === void 0 && L(It(x));
  }, [E, p]), hn = w.useCallback((x) => {
    if (E || !H.current || B.current) return;
    const N = It(x);
    p === void 0 && L(N), v?.(N);
    const K = Ro(x, b);
    K !== null && X(K);
  }, [
    b,
    X,
    E,
    v,
    p
  ]);
  w.useEffect(() => {
    if (!Se) {
      B.current = !1, ae.current = !1;
      return;
    }
    const x = ae.current;
    if (ae.current = E, !(E || x || p !== void 0)) {
      B.current = !1;
      return;
    }
    let N;
    const [K, Ee] = ke;
    x && !E && (N = window.requestAnimationFrame(() => {
      F(!0);
    })), B.current = !0;
    const q = {
      panel0: K,
      panel1: Ee
    };
    ee.current?.setLayout(q);
    const Sn = window.requestAnimationFrame(() => {
      ee.current?.setLayout(q);
    }), zn = window.setTimeout(() => {
      B.current = !1;
    }, 350);
    return () => {
      N !== void 0 && window.cancelAnimationFrame(N), window.cancelAnimationFrame(Sn), window.clearTimeout(zn), B.current = !1;
    };
  }, [
    Se,
    E,
    p,
    ke
  ]), w.useEffect(() => {
    if (!A) return;
    const x = window.setTimeout(() => {
      F(!1);
    }, 350);
    return () => window.clearTimeout(x);
  }, [A]), w.useEffect(() => {
    if (!Se) {
      H.current = !1, B.current = !1;
      return;
    }
    const x = window.requestAnimationFrame(() => {
      H.current = !0;
    });
    return () => {
      window.cancelAnimationFrame(x), H.current = !1;
    };
  }, [Se]), w.useEffect(() => {
    if (!D) return;
    const x = () => k(!1);
    return window.addEventListener("pointerup", x), window.addEventListener("pointercancel", x), () => {
      window.removeEventListener("pointerup", x), window.removeEventListener("pointercancel", x);
    };
  }, [D]);
  const vn = w.useCallback((x) => {
    const N = x.target;
    N instanceof Element && N.closest('[data-slot="resizable-handle"]') && k(!0);
  }, []), rt = w.useMemo(() => E ? G.map((x, N) => ({
    panel: x,
    visible: N === O,
    index: N
  })) : G.map((x, N) => ({
    panel: x,
    visible: N < 2,
    index: N
  })), [
    G,
    E,
    O
  ]), ze = y && G.length > 1, it = w.useCallback((x) => Le === 1 ? "only" : E ? x === O ? "only" : "last" : x === 0 ? "first" : "last", [
    Le,
    E,
    O
  ]), st = w.useMemo(() => ({
    connected: r,
    panelCount: Le,
    getPanelPosition: it
  }), [
    r,
    Le,
    it
  ]), lt = w.useContext(wn), bn = lt?.openMobile ?? oe, Re = lt?.setOpenMobile ?? pe, gn = w.useCallback(() => {
    Re(!0);
  }, [Re]), mn = w.useCallback((x) => {
    Re(x);
  }, [Re]), ut = c ? /* @__PURE__ */ P("a", {
    href: `#${c}`,
    className: "sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-sm focus:ring-2 focus:ring-ring",
    children: "Skip to content"
  }) : null, dt = w.useMemo(() => rt.map(({ panel: x, visible: N, index: K }) => /* @__PURE__ */ P(Fe, {
    panel: x,
    visible: N,
    index: K,
    isMobile: y,
    activePanel: W,
    hasExpanded: E,
    hasTabBar: ze,
    ariaBaseId: R,
    rootExpansionActive: ye,
    firstExpandedIndex: O,
    onExpandedPanelChange: X
  }, Do(x, R, K))), [
    rt,
    R,
    y,
    W,
    E,
    ze,
    ye,
    O,
    X
  ]), yn = Se ? /* @__PURE__ */ ie(nn, {
    orientation: "horizontal",
    disabled: E,
    groupRef: ee,
    onLayoutChange: fn,
    onLayoutChanged: hn,
    onPointerDownCapture: vn,
    className: Y("min-h-0 min-w-0 flex-1", !D && "[&>[data-slot=resizable-panel]]:transition-[flex-grow] [&>[data-slot=resizable-panel]]:duration-300 [&>[data-slot=resizable-panel]]:ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:[&>[data-slot=resizable-panel]]:transition-none"),
    children: [
      /* @__PURE__ */ P(Ge, {
        id: "panel0",
        defaultSize: Nt(ke[0]),
        minSize: at ? 0 : At(G[0].props.minWidth),
        children: /* @__PURE__ */ P(Fe, {
          panel: G[0],
          visible: !E || O === 0,
          index: 0,
          overrides: { sizeManagedByRoot: !0 },
          isMobile: y,
          activePanel: W,
          hasExpanded: E,
          hasTabBar: ze,
          ariaBaseId: R,
          rootExpansionActive: ye,
          firstExpandedIndex: O,
          onExpandedPanelChange: X
        })
      }),
      /* @__PURE__ */ P(on, {
        disabled: E,
        className: Y("z-10 min-w-2 shrink-0 cursor-col-resize w-[var(--app-shell-gap,0px)] bg-transparent after:w-2 hover:bg-transparent", "transition-[width,min-width,opacity,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", E && "min-w-0 w-0 opacity-0 after:w-0 pointer-events-none")
      }),
      /* @__PURE__ */ P(Ge, {
        id: "panel1",
        defaultSize: Nt(ke[1]),
        minSize: at ? 0 : At(G[1].props.minWidth),
        children: /* @__PURE__ */ P(Fe, {
          panel: G[1],
          visible: !E || O === 1,
          index: 1,
          overrides: { sizeManagedByRoot: !0 },
          isMobile: y,
          activePanel: W,
          hasExpanded: E,
          hasTabBar: ze,
          ariaBaseId: R,
          rootExpansionActive: ye,
          firstExpandedIndex: O,
          onExpandedPanelChange: X
        })
      })
    ]
  }) : null, ct = ze && me[W] ? me[W].label || `Panel ${W + 1}` : null;
  return y ? /* @__PURE__ */ P(ft, {
    value: st,
    children: /* @__PURE__ */ ie(_e, {
      background: e,
      height: t,
      padding: n,
      mobilePadding: o,
      gap: 0,
      connected: r,
      className: g,
      ...z,
      children: [
        ut,
        Pe && /* @__PURE__ */ P(Pn, {
          open: bn,
          onOpenChange: mn,
          children: /* @__PURE__ */ P(Cn, {
            side: "left",
            showCloseButton: !1,
            className: "w-[280px] p-0",
            "aria-label": "Sidebar navigation",
            children: Pe
          })
        }),
        /* @__PURE__ */ ie("div", {
          className: "flex h-full min-w-0 flex-1 flex-col overflow-clip",
          children: [/* @__PURE__ */ P(an, {
            panels: me,
            activeIndex: W,
            onActiveChange: Te,
            onSidebarOpen: Pe ? gn : void 0,
            baseId: R
          }), /* @__PURE__ */ P("div", {
            className: "flex min-h-0 flex-1",
            children: dt
          })]
        }),
        ct && /* @__PURE__ */ ie("div", {
          className: "sr-only",
          role: "status",
          "aria-live": "polite",
          children: [ct, " panel active"]
        }),
        tt
      ]
    })
  }) : /* @__PURE__ */ P(ft, {
    value: st,
    children: /* @__PURE__ */ ie(_e, {
      background: e,
      height: t,
      padding: n,
      mobilePadding: o,
      gap: r || E ? 0 : a,
      connected: r,
      className: g,
      ...z,
      children: [
        ut,
        Pe,
        yn ?? dt,
        tt
      ]
    })
  });
}
We.displayName = "AppShell";
function et({ width: e, expandedWidth: t = "280px", collapsedWidth: n = "64px", className: o, style: a, children: r, ...c }) {
  const s = !e;
  return /* @__PURE__ */ P("div", {
    "data-slot": "app-shell-sidebar",
    style: {
      ...s ? {
        "--app-shell-sidebar-collapsed": n,
        "--app-shell-sidebar-expanded": t
      } : { "--app-shell-sidebar-width": e },
      ...a
    },
    className: Y("flex h-full shrink-0 flex-col overflow-clip", "transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]", "motion-reduce:transition-none", s ? ["w-[var(--app-shell-sidebar-collapsed,64px)]", "[&:has([data-state=expanded])]:w-[var(--app-shell-sidebar-expanded,280px)]"] : "w-[var(--app-shell-sidebar-width,64px)]", o),
    ...c,
    children: r
  });
}
et.displayName = "AppShell.Sidebar";
function sn({ className: e, children: t, ...n }) {
  return /* @__PURE__ */ P("div", {
    "data-slot": "app-shell-header",
    className: Y("shrink-0", e),
    ...n,
    children: t
  });
}
sn.displayName = "AppShell.Header";
var No = {
  transparent: "transparent",
  appBg: rn,
  neutral: "var(--muted)",
  brandSubtle: "linear-gradient(135deg, var(--air-50) 0%, var(--air-100) 100%)",
  brand: "linear-gradient(135deg, var(--air-400) 0%, var(--primary) 100%)",
  brandDeep: "linear-gradient(135deg, var(--primary) 0%, var(--air-900) 100%)",
  desertMidnight: "linear-gradient(135deg, var(--slate-500) 0%, var(--slate-700) 100%)",
  aqua: "linear-gradient(135deg, var(--air-400) 0%, var(--air-600) 100%)"
}, Ao = Object.assign(We, {
  Root: We,
  Sidebar: et,
  Header: sn,
  Panel: ko,
  Content: Nn
}), Ve = {
  background: "string",
  height: "string",
  padding: "string",
  mobilePadding: "string",
  gap: "string",
  connected: "boolean"
}, ln = class extends Rn {
  get propDefs() {
    return Ve;
  }
  static get observedAttributes() {
    return Object.keys(Ve).map(Ln);
  }
  _renderReact() {
    const e = this._readAllProps(), t = this._getSlot("sidebar"), n = this._getSlot("content") || this._getDefaultSlot(), o = [];
    t && o.push(pt(t)), n && o.push(pt(n));
    const a = (r) => {
      if (r != null) {
        if (typeof r == "number") return r;
        if (typeof r == "string") {
          const c = Number(r);
          return Number.isNaN(c) ? r : c;
        }
      }
    };
    return An.createElement(Ao, {
      background: e.background || No.appBg,
      height: e.height || "100vh",
      padding: a(e.padding) ?? 16,
      mobilePadding: a(e.mobilePadding),
      gap: a(e.gap) ?? 12,
      connected: e.connected === !0 || e.connected === "true"
    }, ...o);
  }
};
kn(ln, Ve);
En("hf-app-shell", ln);
export {
  ln as AppShellWC,
  ln as default
};

//# sourceMappingURL=hf-app-shell.js.map