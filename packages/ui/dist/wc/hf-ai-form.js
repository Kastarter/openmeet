import { a as s } from "./rolldown-runtime.js";
import { i } from "./vendor/react.js";
import { a as m, i as n, o as c, t as p, u as f } from "./_shared.js";
import { n as l } from "./interaction-context.js";
import { t as d } from "./AIForm.js";
var r = /* @__PURE__ */ s(i(), 1), t = { schema: "json" }, a = class extends p {
  get propDefs() {
    return t;
  }
  static get observedAttributes() {
    return Object.keys(t).map(n);
  }
  _renderReact() {
    const e = this._readAllProps().schema;
    return !e || typeof e != "object" || !e.id ? r.createElement(r.Fragment) : r.createElement(l, { onInteraction: (o) => m(this, "interaction", o) }, r.createElement(d, { schema: e }));
  }
};
c(a, t);
f("hf-ai-form", a);
export {
  a as AIFormWC,
  a as default
};

//# sourceMappingURL=hf-ai-form.js.map