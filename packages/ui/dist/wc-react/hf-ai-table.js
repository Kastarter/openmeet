import { a as o, i as n, o as c, t as i, u as m } from "./_shared.js";
import { n as l } from "./interaction-context.js";
import { t as p } from "./AITable.js";
import t from "react";
var r = { schema: "json" }, a = class extends i {
  get propDefs() {
    return r;
  }
  static get observedAttributes() {
    return Object.keys(r).map(n);
  }
  _renderReact() {
    const e = this._readAllProps().schema;
    return !e || typeof e != "object" || !e.id ? t.createElement(t.Fragment) : t.createElement(l, { onInteraction: (s) => o(this, "interaction", s) }, t.createElement(p, { schema: e }));
  }
};
c(a, r);
m("hf-ai-table", a);
export {
  a as AITableWC,
  a as default
};

//# sourceMappingURL=hf-ai-table.js.map