import { a as o, i as n, o as m, t as c, u as i } from "./_shared.js";
import { n as p } from "./interaction-context.js";
import { t as f } from "./AIForm.js";
import t from "react";
var r = { schema: "json" }, a = class extends c {
  get propDefs() {
    return r;
  }
  static get observedAttributes() {
    return Object.keys(r).map(n);
  }
  _renderReact() {
    const e = this._readAllProps().schema;
    return !e || typeof e != "object" || !e.id ? t.createElement(t.Fragment) : t.createElement(p, { onInteraction: (s) => o(this, "interaction", s) }, t.createElement(f, { schema: e }));
  }
};
m(a, r);
i("hf-ai-form", a);
export {
  a as AIFormWC,
  a as default
};

//# sourceMappingURL=hf-ai-form.js.map