import { a as n } from "./rolldown-runtime.js";
import { i as c } from "./vendor/react.js";
import { a as i, i as m, o as p, t as l, u as d } from "./_shared.js";
import { n as f } from "./interaction-context.js";
import { t as u } from "./AISelect.js";
var t = /* @__PURE__ */ n(c(), 1), r = { schema: "json" }, a = class extends l {
  get propDefs() {
    return r;
  }
  static get observedAttributes() {
    return Object.keys(r).map(m);
  }
  _renderReact() {
    const e = this._readAllProps().schema;
    if (!e || typeof e != "object" || !e.id) return t.createElement(t.Fragment);
    const s = (o) => {
      i(this, "interaction", o);
    };
    return t.createElement(f, { onInteraction: s }, t.createElement(u, { schema: e }));
  }
};
p(a, r);
d("hf-ai-select", a);
export {
  a as AISelectWC,
  a as default
};

//# sourceMappingURL=hf-ai-select.js.map