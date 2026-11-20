import { r as z } from "./rolldown-runtime.js";
import { t as H } from "./dist.js";
import { f as O } from "./_shared.js";
import * as C from "react";
import { jsx as b, jsxs as F } from "react/jsx-runtime";
var w = {
  cellWidth: 10,
  cellHeight: 20,
  strokeColor: "currentColor",
  textColor: "currentColor",
  backgroundColor: "transparent",
  borderRadius: 2,
  fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, monospace',
  fontSize: 14
};
function A(t, n) {
  return typeof t == "number" && Number.isFinite(t) && t > 0 ? t : n;
}
function B(t, n) {
  return typeof t == "number" && Number.isFinite(t) && t >= 0 ? t : n;
}
function P(t) {
  return {
    ...w,
    ...t,
    cellWidth: A(t.cellWidth, w.cellWidth),
    cellHeight: A(t.cellHeight, w.cellHeight),
    borderRadius: B(t.borderRadius, w.borderRadius),
    fontSize: A(t.fontSize, w.fontSize)
  };
}
var g = {
  horizontal: [
    "─",
    "━",
    "═",
    "-"
  ],
  vertical: [
    "│",
    "┃",
    "║",
    "|"
  ],
  corners: {
    topLeft: [
      "┌",
      "┏",
      "╔",
      "+"
    ],
    topRight: [
      "┐",
      "┓",
      "╗",
      "+"
    ],
    bottomLeft: [
      "└",
      "┗",
      "╚",
      "+"
    ],
    bottomRight: [
      "┘",
      "┛",
      "╝",
      "+"
    ]
  },
  tees: {
    left: [
      "├",
      "┣",
      "╠"
    ],
    right: [
      "┤",
      "┫",
      "╣"
    ],
    top: [
      "┬",
      "┳",
      "╦"
    ],
    bottom: [
      "┴",
      "┻",
      "╩"
    ]
  },
  cross: [
    "┼",
    "╋",
    "╬",
    "+"
  ],
  arrows: {
    up: [
      "▲",
      "△",
      "^"
    ],
    down: [
      "▼",
      "▽",
      "v",
      "V"
    ],
    left: [
      "◀",
      "◁",
      "<"
    ],
    right: [
      "▶",
      "▷",
      ">"
    ]
  }
};
function V(t) {
  const n = /* @__PURE__ */ new Set();
  for (const e of t) {
    if (Array.isArray(e)) {
      for (const h of e) n.add(h);
      continue;
    }
    for (const h of Object.values(e)) for (const f of h) n.add(f);
  }
  return n;
}
function _(t) {
  const n = /* @__PURE__ */ new Map();
  for (const [e, h] of Object.entries(t)) for (const f of h) n.has(f) || n.set(f, e);
  return n;
}
var j = V([
  g.horizontal,
  g.vertical,
  g.corners,
  g.tees,
  g.cross,
  g.arrows
]), Y = new Set(g.horizontal), Q = new Set(g.vertical), U = new Set(g.cross), T = _(g.corners), L = _(g.tees), W = _(g.arrows);
function X(t) {
  return j.has(t);
}
function G(t) {
  return Y.has(t) ? "horizontal" : Q.has(t) ? "vertical" : T.has(t) ? "corner" : L.has(t) ? "tee" : U.has(t) ? "cross" : W.has(t) ? "arrow" : "text";
}
function q(t) {
  return T.get(t) ?? null;
}
function Z(t) {
  return L.get(t) ?? null;
}
function J(t) {
  return W.get(t) ?? null;
}
function N(t, n = {}) {
  const e = P(n), h = t.split(`
`), f = Math.max(...h.map((a) => a.length)), k = h.length, p = f * e.cellWidth, x = k * e.cellHeight, i = [], v = [], m = /* @__PURE__ */ new Set(), y = [];
  for (let a = 0; a < h.length; a++) {
    const d = h[a] || "";
    let $ = "", u = -1;
    for (let c = 0; c <= d.length; c++) {
      const l = d[c] || "";
      if (l && !X(l) && l !== " " && l !== "")
        u === -1 && (u = c), $ += l;
      else {
        if ($.length > 0) {
          y.push({
            row: a,
            col: u,
            text: $
          });
          for (let r = u; r < u + $.length; r++) m.add(`${a},${r}`);
        }
        $ = "", u = -1;
      }
    }
  }
  for (let a = 0; a < h.length; a++) {
    const d = h[a] || "";
    for (let $ = 0; $ < d.length; $++) {
      const u = d[$];
      if (!u || m.has(`${a},${$}`)) continue;
      const c = $ * e.cellWidth, l = a * e.cellHeight, r = c + e.cellWidth / 2, o = l + e.cellHeight / 2;
      switch (G(u)) {
        case "horizontal":
          i.push(`<line x1="${c}" y1="${o}" x2="${c + e.cellWidth}" y2="${o}" stroke="${e.strokeColor}" stroke-width="1.5" stroke-linecap="round"/>`);
          break;
        case "vertical":
          i.push(`<line x1="${r}" y1="${l}" x2="${r}" y2="${l + e.cellHeight}" stroke="${e.strokeColor}" stroke-width="1.5" stroke-linecap="round"/>`);
          break;
        case "corner": {
          const S = q(u), s = e.borderRadius;
          switch (S) {
            case "topLeft":
              i.push(`<path d="M ${r} ${l + e.cellHeight} L ${r} ${o + s} Q ${r} ${o} ${r + s} ${o} L ${c + e.cellWidth} ${o}" fill="none" stroke="${e.strokeColor}" stroke-width="1.5" stroke-linecap="round"/>`);
              break;
            case "topRight":
              i.push(`<path d="M ${c} ${o} L ${r - s} ${o} Q ${r} ${o} ${r} ${o + s} L ${r} ${l + e.cellHeight}" fill="none" stroke="${e.strokeColor}" stroke-width="1.5" stroke-linecap="round"/>`);
              break;
            case "bottomLeft":
              i.push(`<path d="M ${r} ${l} L ${r} ${o - s} Q ${r} ${o} ${r + s} ${o} L ${c + e.cellWidth} ${o}" fill="none" stroke="${e.strokeColor}" stroke-width="1.5" stroke-linecap="round"/>`);
              break;
            case "bottomRight":
              i.push(`<path d="M ${c} ${o} L ${r - s} ${o} Q ${r} ${o} ${r} ${o - s} L ${r} ${l}" fill="none" stroke="${e.strokeColor}" stroke-width="1.5" stroke-linecap="round"/>`);
              break;
          }
          break;
        }
        case "tee":
          switch (Z(u)) {
            case "left":
              i.push(`<line x1="${r}" y1="${l}" x2="${r}" y2="${l + e.cellHeight}" stroke="${e.strokeColor}" stroke-width="1.5"/>`), i.push(`<line x1="${r}" y1="${o}" x2="${c + e.cellWidth}" y2="${o}" stroke="${e.strokeColor}" stroke-width="1.5"/>`);
              break;
            case "right":
              i.push(`<line x1="${r}" y1="${l}" x2="${r}" y2="${l + e.cellHeight}" stroke="${e.strokeColor}" stroke-width="1.5"/>`), i.push(`<line x1="${c}" y1="${o}" x2="${r}" y2="${o}" stroke="${e.strokeColor}" stroke-width="1.5"/>`);
              break;
            case "top":
              i.push(`<line x1="${c}" y1="${o}" x2="${c + e.cellWidth}" y2="${o}" stroke="${e.strokeColor}" stroke-width="1.5"/>`), i.push(`<line x1="${r}" y1="${o}" x2="${r}" y2="${l + e.cellHeight}" stroke="${e.strokeColor}" stroke-width="1.5"/>`);
              break;
            case "bottom":
              i.push(`<line x1="${c}" y1="${o}" x2="${c + e.cellWidth}" y2="${o}" stroke="${e.strokeColor}" stroke-width="1.5"/>`), i.push(`<line x1="${r}" y1="${l}" x2="${r}" y2="${o}" stroke="${e.strokeColor}" stroke-width="1.5"/>`);
              break;
          }
          break;
        case "cross":
          i.push(`<line x1="${c}" y1="${o}" x2="${c + e.cellWidth}" y2="${o}" stroke="${e.strokeColor}" stroke-width="1.5"/>`), i.push(`<line x1="${r}" y1="${l}" x2="${r}" y2="${l + e.cellHeight}" stroke="${e.strokeColor}" stroke-width="1.5"/>`);
          break;
        case "arrow": {
          const S = J(u), s = Math.min(e.cellWidth, e.cellHeight) * 0.4;
          switch (S) {
            case "up":
              i.push(`<polygon points="${r},${o - s} ${r - s},${o + s / 2} ${r + s},${o + s / 2}" fill="${e.strokeColor}"/>`);
              break;
            case "down":
              i.push(`<polygon points="${r},${o + s} ${r - s},${o - s / 2} ${r + s},${o - s / 2}" fill="${e.strokeColor}"/>`);
              break;
            case "left":
              i.push(`<polygon points="${r - s},${o} ${r + s / 2},${o - s} ${r + s / 2},${o + s}" fill="${e.strokeColor}"/>`);
              break;
            case "right":
              i.push(`<polygon points="${r + s},${o} ${r - s / 2},${o - s} ${r - s / 2},${o + s}" fill="${e.strokeColor}"/>`);
              break;
          }
          break;
        }
      }
    }
  }
  for (const a of y) {
    const d = a.col * e.cellWidth, $ = a.row * e.cellHeight + e.cellHeight * 0.7;
    v.push(`<text x="${d}" y="${$}" font-family="${e.fontFamily}" font-size="${e.fontSize}" fill="${e.textColor}">${K(a.text)}</text>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p} ${x}" width="${p}" height="${x}" style="max-width: 100%; height: auto;">
  ${e.backgroundColor !== "transparent" ? `<rect width="100%" height="100%" fill="${e.backgroundColor}"/>` : ""}
  <g class="ascii-lines">
    ${i.join(`
    `)}
  </g>
  <g class="ascii-text">
    ${v.join(`
    `)}
  </g>
</svg>`;
}
function K(t) {
  return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function I(t, n) {
  try {
    return N(t, n);
  } catch (e) {
    return console.warn("ASCII to SVG conversion failed:", e), null;
  }
}
var M = H("relative overflow-hidden rounded-xl border border-border bg-muted", {
  variants: { scaleMode: {
    fit: "w-full [&_svg]:w-full [&_svg]:h-auto",
    scroll: "overflow-x-auto",
    responsive: "w-full [&_svg]:w-full [&_svg]:h-auto [&_svg]:max-h-[500px]"
  } },
  defaultVariants: { scaleMode: "responsive" }
}), ee = H("text-xs text-muted-foreground text-center py-2 border-t border-border");
function te(t) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(t)}`;
}
var R = C.forwardRef(({ content: t, mode: n = "svg", scaleMode: e, caption: h, className: f, ariaLabel: k }, p) => {
  const [x, i] = C.useState(null), [v, m] = C.useState(n);
  C.useEffect(() => {
    if (n === "monospace") {
      m("monospace");
      return;
    }
    const d = I(t, {
      strokeColor: "var(--border)",
      textColor: "var(--foreground)",
      backgroundColor: "transparent"
    });
    d ? (i(d), m("svg")) : m("monospace");
  }, [t, n]);
  const y = k || `ASCII diagram with ${t.split(`
`).length} lines`, a = x ? te(x) : null;
  return /* @__PURE__ */ F("div", {
    ref: p,
    "data-slot": "ai-ascii-diagram",
    className: O(M({ scaleMode: e }), f),
    role: "img",
    "aria-label": y,
    children: [v === "svg" && a ? /* @__PURE__ */ b("div", {
      className: "p-4 text-foreground",
      children: /* @__PURE__ */ b("img", {
        src: a,
        alt: "",
        className: "block max-w-full h-auto",
        draggable: !1,
        "aria-hidden": "true"
      })
    }) : /* @__PURE__ */ b("section", {
      className: "overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      "aria-label": "ASCII diagram content",
      tabIndex: 0,
      children: /* @__PURE__ */ b("pre", {
        className: "p-4 font-mono text-sm text-foreground whitespace-pre leading-relaxed m-0",
        children: t
      })
    }), h && /* @__PURE__ */ b("div", {
      className: ee(),
      children: h
    })]
  });
});
R.displayName = "AIAsciiDiagram";
function D(t) {
  return (t.match(/[┌┐└┘├┤┬┴┼─│═║╔╗╚╝╠╣╦╩╬]/g) || []).length < 5 ? !1 : /[┌╔].*[┐╗]/s.test(t) || /[└╚].*[┘╝]/s.test(t);
}
function E(t) {
  const n = t.split(`
`);
  if (n.length < 3) return !1;
  const e = /\+[-=]+\+/, h = /\|.*\|/;
  let f = 0, k = 0;
  for (const p of n)
    e.test(p) && f++, h.test(p) && k++;
  return f >= 2 && k >= 1;
}
function re(t) {
  return D(t) || E(t);
}
var le = /* @__PURE__ */ z({
  AIAsciiDiagram: () => R,
  asciiDiagramVariants: () => M,
  asciiToSvg: () => N,
  default: () => R,
  isAsciiDiagram: () => re,
  looksLikeAsciiDiagram: () => D,
  looksLikeSimpleAscii: () => E,
  tryAsciiToSvg: () => I
});
export {
  R as n,
  le as t
};

//# sourceMappingURL=AIAsciiDiagram.js.map