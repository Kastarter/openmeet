import { Z as K, wt as M, xt as V } from "./vendor/recharts.js";
import { t as X } from "./mermaid-parser.core.js";
import { n as r, r as v } from "./chunk-AGHRB4JF.js";
import { H as j, K as q, U as J, a as Q, c as Y, f as tt, v as et, w as at, x as it, y as rt } from "./chunk-CSCIHK7Q.js";
import { t as st } from "./chunk-WU5MYG2G.js";
import { i as ot, p as nt } from "./chunk-5ZQYHXKU.js";
import { t as lt } from "./chunk-4BX2VUAB.js";
var R = tt.pie, D = {
  sections: /* @__PURE__ */ new Map(),
  showData: !1,
  config: R
}, p = D.sections, w = D.showData, ct = structuredClone(R), W = {
  getConfig: /* @__PURE__ */ r(() => structuredClone(ct), "getConfig"),
  clear: /* @__PURE__ */ r(() => {
    p = /* @__PURE__ */ new Map(), w = D.showData, Q();
  }, "clear"),
  setDiagramTitle: q,
  getDiagramTitle: at,
  setAccTitle: J,
  getAccTitle: rt,
  setAccDescription: j,
  getAccDescription: et,
  addSection: /* @__PURE__ */ r(({ label: t, value: a }) => {
    if (a < 0) throw new Error(`"${t}" has invalid value: ${a}. Negative values are not allowed in pie charts. All slice values must be >= 0.`);
    p.has(t) || (p.set(t, a), v.debug(`added new section: ${t}, with value: ${a}`));
  }, "addSection"),
  getSections: /* @__PURE__ */ r(() => p, "getSections"),
  setShowData: /* @__PURE__ */ r((t) => {
    w = t;
  }, "setShowData"),
  getShowData: /* @__PURE__ */ r(() => w, "getShowData")
}, dt = /* @__PURE__ */ r((t, a) => {
  lt(t, a), a.setShowData(t.showData), t.sections.map(a.addSection);
}, "populateDb"), pt = { parse: /* @__PURE__ */ r(async (t) => {
  const a = await X("pie", t);
  v.debug(a), dt(a, W);
}, "parse") }, gt = /* @__PURE__ */ r((t) => `
  .pieCircle{
    stroke: ${t.pieStrokeColor};
    stroke-width : ${t.pieStrokeWidth};
    opacity : ${t.pieOpacity};
  }
  .pieOuterCircle{
    stroke: ${t.pieOuterStrokeColor};
    stroke-width: ${t.pieOuterStrokeWidth};
    fill: none;
  }
  .pieTitleText {
    text-anchor: middle;
    font-size: ${t.pieTitleTextSize};
    fill: ${t.pieTitleTextColor};
    font-family: ${t.fontFamily};
  }
  .slice {
    font-family: ${t.fontFamily};
    fill: ${t.pieSectionTextColor};
    font-size:${t.pieSectionTextSize};
    // fill: white;
  }
  .legend text {
    fill: ${t.pieLegendTextColor};
    font-family: ${t.fontFamily};
    font-size: ${t.pieLegendTextSize};
  }
`, "getStyles"), ft = /* @__PURE__ */ r((t) => {
  const a = [...t.values()].reduce((s, o) => s + o, 0), C = [...t.entries()].map(([s, o]) => ({
    label: s,
    value: o
  })).filter((s) => s.value / a * 100 >= 1);
  return V().value((s) => s.value).sort(null)(C);
}, "createPieArcs"), Ct = {
  parser: pt,
  db: W,
  renderer: { draw: /* @__PURE__ */ r((t, a, C, s) => {
    v.debug(`rendering pie chart
` + t);
    const o = s.db, y = it(), $ = ot(o.getConfig(), y.pie), z = 40, g = 18, G = 4, l = 450, f = l, h = st(a), n = h.append("g");
    n.attr("transform", "translate(225,225)");
    const { themeVariables: i } = y;
    let [T] = nt(i.pieOuterStrokeWidth);
    T ??= 2;
    const A = $.textPosition, c = Math.min(f, l) / 2 - z, L = M().innerRadius(0).outerRadius(c), O = M().innerRadius(c * A).outerRadius(c * A);
    n.append("circle").attr("cx", 0).attr("cy", 0).attr("r", c + T / 2).attr("class", "pieOuterCircle");
    const d = o.getSections(), P = ft(d), I = [
      i.pie1,
      i.pie2,
      i.pie3,
      i.pie4,
      i.pie5,
      i.pie6,
      i.pie7,
      i.pie8,
      i.pie9,
      i.pie10,
      i.pie11,
      i.pie12
    ];
    let u = 0;
    d.forEach((e) => {
      u += e;
    });
    const _ = P.filter((e) => (e.data.value / u * 100).toFixed(0) !== "0"), m = K(I).domain([...d.keys()]);
    n.selectAll("mySlices").data(_).enter().append("path").attr("d", L).attr("fill", (e) => m(e.data.label)).attr("class", "pieCircle"), n.selectAll("mySlices").data(_).enter().append("text").text((e) => (e.data.value / u * 100).toFixed(0) + "%").attr("transform", (e) => "translate(" + O.centroid(e) + ")").style("text-anchor", "middle").attr("class", "slice");
    const N = n.append("text").text(o.getDiagramTitle()).attr("x", 0).attr("y", -400 / 2).attr("class", "pieTitleText"), b = [...d.entries()].map(([e, S]) => ({
      label: e,
      value: S
    })), x = n.selectAll(".legend").data(b).enter().append("g").attr("class", "legend").attr("transform", (e, S) => {
      const H = 22 * b.length / 2;
      return "translate(216," + (S * 22 - H) + ")";
    });
    x.append("rect").attr("width", g).attr("height", g).style("fill", (e) => m(e.label)).style("stroke", (e) => m(e.label)), x.append("text").attr("x", 22).attr("y", g - G).text((e) => o.getShowData() ? `${e.label} [${e.value}]` : e.label);
    const B = 512 + Math.max(...x.selectAll("text").nodes().map((e) => e?.getBoundingClientRect().width ?? 0)), E = N.node()?.getBoundingClientRect().width ?? 0, U = f / 2 - E / 2, Z = f / 2 + E / 2, k = Math.min(0, U), F = Math.max(B, Z) - k;
    h.attr("viewBox", `${k} 0 ${F} ${l}`), Y(h, l, F, $.useMaxWidth);
  }, "draw") },
  styles: gt
};
export {
  Ct as diagram
};

//# sourceMappingURL=pieDiagram-4H26LBE5.js.map