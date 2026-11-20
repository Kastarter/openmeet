import { a as u } from "./rolldown-runtime.js";
import { i as b } from "./vendor/react.js";
import { a as p, i as m, n as v, o as g, t as f, u as h } from "./_shared.js";
import { a as y, n as E, o as S, r as _, t as C } from "./Select.js";
var r = /* @__PURE__ */ u(b(), 1), t = {
  options: "json",
  value: "string",
  defaultValue: "string",
  placeholder: "string",
  variant: "string",
  size: "string",
  disabled: "boolean",
  "aria-label": "string",
  "aria-labelledby": "string",
  "aria-describedby": "string",
  "aria-invalid": "boolean",
  "aria-required": "boolean"
}, s = class extends f {
  get propDefs() {
    return t;
  }
  static get observedAttributes() {
    return Object.keys(t).map(m);
  }
  _renderReact() {
    const e = this._readAllProps(), i = v(e.options), o = e.placeholder, n = e.variant || "default", d = e.size || "default", c = e.disabled, l = [];
    for (const a of i) l.push(r.createElement(E, {
      key: a.value,
      value: a.value,
      disabled: a.disabled
    }, a.label));
    return r.createElement(C, {
      value: e.value,
      defaultValue: e.defaultValue,
      onValueChange: (a) => p(this, "value-change", a),
      disabled: c
    }, r.createElement(y, {
      variant: n,
      size: d,
      "aria-label": e["aria-label"],
      "aria-labelledby": e["aria-labelledby"],
      "aria-describedby": e["aria-describedby"],
      "aria-invalid": e["aria-invalid"],
      "aria-required": e["aria-required"]
    }, r.createElement(S, { placeholder: o })), r.createElement(_, null, ...l));
  }
};
g(s, t);
h("hf-select", s);
export {
  s as SelectWC,
  s as default
};

//# sourceMappingURL=hf-select.js.map