import { a as j, r as z } from "./rolldown-runtime.js";
import { i as O, t as F } from "./vendor/react.js";
import { t as H } from "./dist.js";
import { n as B } from "./utils.js";
var C = /* @__PURE__ */ j(O(), 1), v = {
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
function P(t, n) {
  return typeof t == "number" && Number.isFinite(t) && t >= 0 ? t : n;
}
function V(t) {
  return {
    ...v,
    ...t,
    cellWidth: A(t.cellWidth, v.cellWidth),
    cellHeight: A(t.cellHeight, v.cellHeight),
    borderRadius: P(t.borderRadius, v.borderRadius),
    fontSize: A(t.fontSize, v.fontSize)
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
function Y(t) {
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
function R(t) {
  const n = /* @__PURE__ */ new Map();
  for (const [e, h] of Object.entries(t)) for (const f of h) n.has(f) || n.set(f, e);
  return n;
}
var Q = Y([
  g.horizontal,
  g.vertical,
  g.corners,
  g.tees,
  g.cross,
  g.arrows
]), U = new Set(g.horizontal), q = new Set(g.vertical), X = new Set(g.cross), T = R(g.corners), L = R(g.tees), W = R(g.arrows);
function G(t) {
  return Q.has(t);
}
function Z(t) {
  return U.has(t) ? "horizontal" : q.has(t) ? "vertical" : T.has(t) ? "corner" : L.has(t) ? "tee" : X.has(t) ? "cross" : W.has(t) ? "arrow" : "text";
}
function J(t) {
  return T.get(t) ?? null;
}
function K(t) {
  return L.get(t) ?? null;
}
function ee(t) {
  return W.get(t) ?? null;
}
function M(t, n = {}) {
  const e = V(n), h = t.split(`
`), f = Math.max(...h.map((a) => a.length)), k = h.length, p = f * e.cellWidth, b = k * e.cellHeight, i = [], w = [], m = /* @__PURE__ */ new Set(), y = [];
  for (let a = 0; a < h.length; a++) {
    const d = h[a] || "";
    let $ = "", u = -1;
    for (let c = 0; c <= d.length; c++) {
      const l = d[c] || "";
      if (l && !G(l) && l !== " " && l !== "")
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
      switch (Z(u)) {
        case "horizontal":
          i.push(`<line x1="${c}" y1="${o}" x2="${c + e.cellWidth}" y2="${o}" stroke="${e.strokeColor}" stroke-width="1.5" stroke-linecap="round"/>`);
          break;
        case "vertical":
          i.push(`<line x1="${r}" y1="${l}" x2="${r}" y2="${l + e.cellHeight}" stroke="${e.strokeColor}" stroke-width="1.5" stroke-linecap="round"/>`);
          break;
        case "corner": {
          const S = J(u), s = e.borderRadius;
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
          switch (K(u)) {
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
          const S = ee(u), s = Math.min(e.cellWidth, e.cellHeight) * 0.4;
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
    w.push(`<text x="${d}" y="${$}" font-family="${e.fontFamily}" font-size="${e.fontSize}" fill="${e.textColor}">${te(a.text)}</text>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p} ${b}" width="${p}" height="${b}" style="max-width: 100%; height: auto;">
  ${e.backgroundColor !== "transparent" ? `<rect width="100%" height="100%" fill="${e.backgroundColor}"/>` : ""}
  <g class="ascii-lines">
    ${i.join(`
    `)}
  </g>
  <g class="ascii-text">
    ${w.join(`
    `)}
  </g>
</svg>`;
}
function te(t) {
  return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function N(t, n) {
  try {
    return M(t, n);
  } catch (e) {
    return console.warn("ASCII to SVG conversion failed:", e), null;
  }
}
var x = F(), I = H("relative overflow-hidden rounded-xl border border-border bg-muted", {
  variants: { scaleMode: {
    fit: "w-full [&_svg]:w-full [&_svg]:h-auto",
    scroll: "overflow-x-auto",
    responsive: "w-full [&_svg]:w-full [&_svg]:h-auto [&_svg]:max-h-[500px]"
  } },
  defaultVariants: { scaleMode: "responsive" }
}), re = H("text-xs text-muted-foreground text-center py-2 border-t border-border");
function oe(t) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(t)}`;
}
var _ = C.forwardRef(({ content: t, mode: n = "svg", scaleMode: e, caption: h, className: f, ariaLabel: k }, p) => {
  const [b, i] = C.useState(null), [w, m] = C.useState(n);
  C.useEffect(() => {
    if (n === "monospace") {
      m("monospace");
      return;
    }
    const d = N(t, {
      strokeColor: "var(--border)",
      textColor: "var(--foreground)",
      backgroundColor: "transparent"
    });
    d ? (i(d), m("svg")) : m("monospace");
  }, [t, n]);
  const y = k || `ASCII diagram with ${t.split(`
`).length} lines`, a = b ? oe(b) : null;
  return /* @__PURE__ */ (0, x.jsxs)("div", {
    ref: p,
    "data-slot": "ai-ascii-diagram",
    className: B(I({ scaleMode: e }), f),
    role: "img",
    "aria-label": y,
    children: [w === "svg" && a ? /* @__PURE__ */ (0, x.jsx)("div", {
      className: "p-4 text-foreground",
      children: /* @__PURE__ */ (0, x.jsx)("img", {
        src: a,
        alt: "",
        className: "block max-w-full h-auto",
        draggable: !1,
        "aria-hidden": "true"
      })
    }) : /* @__PURE__ */ (0, x.jsx)("section", {
      className: "overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      "aria-label": "ASCII diagram content",
      tabIndex: 0,
      children: /* @__PURE__ */ (0, x.jsx)("pre", {
        className: "p-4 font-mono text-sm text-foreground whitespace-pre leading-relaxed m-0",
        children: t
      })
    }), h && /* @__PURE__ */ (0, x.jsx)("div", {
      className: re(),
      children: h
    })]
  });
});
_.displayName = "AIAsciiDiagram";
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
function se(t) {
  return D(t) || E(t);
}
var ce = /* @__PURE__ */ z({
  AIAsciiDiagram: () => _,
  asciiDiagramVariants: () => I,
  asciiToSvg: () => M,
  default: () => _,
  isAsciiDiagram: () => se,
  looksLikeAsciiDiagram: () => D,
  looksLikeSimpleAscii: () => E,
  tryAsciiToSvg: () => N
});
export {
  _ as n,
  ce as t
};

//# sourceMappingURL=AIAsciiDiagram.js.map