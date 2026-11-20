import { a as o } from "./rolldown-runtime.js";
import { i } from "./vendor/react.js";
import { a as n, i as c, o as m, t as p, u as l } from "./_shared.js";
import { n as f } from "./interaction-context.js";
import { t as b } from "./AITable.js";
var t = /* @__PURE__ */ o(i(), 1), r = { schema: "json" }, a = class extends p {
  get propDefs() {
    return r;
  }
  static get observedAttributes() {
    return Object.keys(r).map(c);
  }
  _renderReact() {
    const e = this._readAllProps().schema;
    return !e || typeof e != "object" || !e.id ? t.createElement(t.Fragment) : t.createElement(f, { onInteraction: (s) => n(this, "interaction", s) }, t.createElement(b, { schema: e }));
  }
};
m(a, r);
l("hf-ai-table", a);
export {
  a as AITableWC,
  a as default
};

//# sourceMappingURL=hf-ai-table.js.map