import { t as o } from "./mermaid-parser.core.js";
import { n as t, r as s } from "./chunk-AGHRB4JF.js";
import { c as i } from "./chunk-CSCIHK7Q.js";
import { t as d } from "./chunk-WU5MYG2G.js";
var g = { parse: /* @__PURE__ */ t(async (r) => {
  const e = await o("info", r);
  s.debug(e);
}, "parse") }, m = { version: "11.15.0" }, l = {
  parser: g,
  db: { getVersion: /* @__PURE__ */ t(() => m.version, "getVersion") },
  renderer: { draw: /* @__PURE__ */ t((r, e, n) => {
    s.debug(`rendering info diagram
` + r);
    const a = d(e);
    i(a, 100, 400, !0), a.append("g").append("text").attr("x", 100).attr("y", 40).attr("class", "version").attr("font-size", 32).style("text-anchor", "middle").text(`v${n}`);
  }, "draw") }
};
export {
  l as diagram
};

//# sourceMappingURL=infoDiagram-5YYISTIA.js.map