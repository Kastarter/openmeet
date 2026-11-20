import { a as n, i as c, o as i, t as m, u as l } from "./_shared.js";
import { n as p } from "./interaction-context.js";
import { t as d } from "./AISelect.js";
import t from "react";
var r = { schema: "json" }, a = class extends m {
  get propDefs() {
    return r;
  }
  static get observedAttributes() {
    return Object.keys(r).map(c);
  }
  _renderReact() {
    const e = this._readAllProps().schema;
    if (!e || typeof e != "object" || !e.id) return t.createElement(t.Fragment);
    const s = (o) => {
      n(this, "interaction", o);
    };
    return t.createElement(p, { onInteraction: s }, t.createElement(d, { schema: e }));
  }
};
i(a, r);
l("hf-ai-select", a);
export {
  a as AISelectWC,
  a as default
};

//# sourceMappingURL=hf-ai-select.js.map