import { a as o, i as c, o as n, t as i, u as m } from "./_shared.js";
import { n as l } from "./interaction-context.js";
import { t as p } from "./AIChart.js";
import t from "react";
var r = { schema: "json" }, a = class extends i {
  get propDefs() {
    return r;
  }
  static get observedAttributes() {
    return Object.keys(r).map(c);
  }
  connectedCallback() {
    this.style.display = "block", super.connectedCallback();
  }
  _renderReact() {
    const e = this._readAllProps().schema;
    return !e || typeof e != "object" || !e.id ? t.createElement(t.Fragment) : t.createElement(l, { onInteraction: (s) => o(this, "interaction", s) }, t.createElement(p, { schema: e }));
  }
};
n(a, r);
m("hf-ai-chart", a);
export {
  a as AIChartWC,
  a as default
};

//# sourceMappingURL=hf-ai-chart.js.map