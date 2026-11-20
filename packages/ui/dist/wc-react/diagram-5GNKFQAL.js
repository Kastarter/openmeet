import { t as k } from "./mermaid-parser.core.js";
import { n as s, r as u } from "./chunk-AGHRB4JF.js";
import { H as x, K as C, U as B, a as T, b as y, c as V, f as N, v as S, w as D, y as _ } from "./chunk-CSCIHK7Q.js";
import { t as $ } from "./chunk-WU5MYG2G.js";
import { i as f } from "./chunk-5ZQYHXKU.js";
import { t as A } from "./chunk-4BX2VUAB.js";
import { t as H } from "./chunk-QZHKN3VN.js";
var l = new H(() => ({
  cnt: 1,
  stack: [{
    id: 0,
    level: -1,
    name: "/",
    children: []
  }]
})), X = /* @__PURE__ */ s(() => {
  l.reset(), T();
}, "clear"), z = /* @__PURE__ */ s(() => l.records.stack[0], "getRoot"), I = /* @__PURE__ */ s(() => l.records.cnt, "getCount"), L = N.treeView, v = {
  clear: X,
  addNode: /* @__PURE__ */ s((e, t) => {
    for (; e <= l.records.stack[l.records.stack.length - 1].level; ) l.records.stack.pop();
    const r = {
      id: l.records.cnt++,
      level: e,
      name: t,
      children: []
    };
    l.records.stack[l.records.stack.length - 1].children.push(r), l.records.stack.push(r);
  }, "addNode"),
  getRoot: z,
  getCount: I,
  getConfig: /* @__PURE__ */ s(() => f(L, y().treeView), "getConfig"),
  getAccTitle: _,
  getAccDescription: S,
  getDiagramTitle: D,
  setAccDescription: x,
  setAccTitle: B,
  setDiagramTitle: C
}, R = /* @__PURE__ */ s((e) => {
  A(e, v), e.nodes.map((t) => v.addNode(t.indent ? parseInt(t.indent) : 0, t.name));
}, "populate"), W = { parse: /* @__PURE__ */ s(async (e) => {
  const t = await k("treeView", e);
  u.debug(t), R(t);
}, "parse") }, E = /* @__PURE__ */ s((e, t, r, o, n) => {
  const c = o.append("text").text(r.name).attr("dominant-baseline", "middle").attr("class", "treeView-node-label"), { height: p, width: a } = c.node().getBBox(), d = p + n.paddingY * 2, i = a + n.paddingX * 2;
  c.attr("x", e + n.paddingX), c.attr("y", t + d / 2), r.BBox = {
    x: e,
    y: t,
    width: i,
    height: d
  };
}, "positionLabel"), b = /* @__PURE__ */ s((e, t, r, o, n, c) => e.append("line").attr("x1", t).attr("y1", r).attr("x2", o).attr("y2", n).attr("stroke-width", c).attr("class", "treeView-node-line"), "positionLine"), M = /* @__PURE__ */ s((e, t, r) => {
  let o = 0, n = 0;
  const c = /* @__PURE__ */ s((a, d, i, h) => {
    const m = h * (i.rowIndent + i.paddingX);
    E(m, o, d, a, i);
    const { height: g, width: w } = d.BBox;
    b(a, m - i.rowIndent, o + g / 2, m, o + g / 2, i.lineThickness), n = Math.max(n, m + w), o += g;
  }, "drawNode"), p = /* @__PURE__ */ s((a, d = 0) => {
    c(e, a, r, d), a.children.forEach((g) => {
      p(g, d + 1);
    });
    const { x: i, y: h, height: m } = a.BBox;
    if (a.children.length) {
      const { y: g, height: w } = a.children[a.children.length - 1].BBox;
      b(e, i + r.paddingX, h + m, i + r.paddingX, g + w / 2 + r.lineThickness / 2, r.lineThickness);
    }
  }, "processNode");
  return p(t), {
    totalHeight: o,
    totalWidth: n
  };
}, "drawTree"), F = { draw: /* @__PURE__ */ s((e, t, r, o) => {
  u.debug(`Rendering treeView diagram
` + e);
  const n = o.db, c = n.getRoot(), p = n.getConfig(), a = $(t), d = a.append("g");
  d.attr("class", "tree-view");
  const { totalHeight: i, totalWidth: h } = M(d, c, p);
  a.attr("viewBox", `-${p.lineThickness / 2} 0 ${h} ${i}`), V(a, i, h, p.useMaxWidth);
}, "draw") }, Y = {
  labelFontSize: "16px",
  labelColor: "black",
  lineColor: "black"
}, P = {
  db: v,
  renderer: F,
  parser: W,
  styles: /* @__PURE__ */ s(({ treeView: e }) => {
    const { labelFontSize: t, labelColor: r, lineColor: o } = f(Y, e);
    return `
    .treeView-node-label {
        font-size: ${t};
        fill: ${r};
    }
    .treeView-node-line {
        stroke: ${o};
    }
    `;
  }, "styles")
};
export {
  P as diagram
};

//# sourceMappingURL=diagram-5GNKFQAL.js.map