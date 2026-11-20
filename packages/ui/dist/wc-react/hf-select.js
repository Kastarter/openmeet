import { a as u, i as b, n as p, o as m, t as v, u as g } from "./_shared.js";
import { a as f, n as h, o as y, r as E, t as S } from "./Select.js";
import r from "react";
var t = {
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
}, s = class extends v {
  get propDefs() {
    return t;
  }
  static get observedAttributes() {
    return Object.keys(t).map(b);
  }
  _renderReact() {
    const e = this._readAllProps(), i = p(e.options), n = e.placeholder, o = e.variant || "default", d = e.size || "default", c = e.disabled, l = [];
    for (const a of i) l.push(r.createElement(h, {
      key: a.value,
      value: a.value,
      disabled: a.disabled
    }, a.label));
    return r.createElement(S, {
      value: e.value,
      defaultValue: e.defaultValue,
      onValueChange: (a) => u(this, "value-change", a),
      disabled: c
    }, r.createElement(f, {
      variant: o,
      size: d,
      "aria-label": e["aria-label"],
      "aria-labelledby": e["aria-labelledby"],
      "aria-describedby": e["aria-describedby"],
      "aria-invalid": e["aria-invalid"],
      "aria-required": e["aria-required"]
    }, r.createElement(y, { placeholder: n })), r.createElement(E, null, ...l));
  }
};
m(s, t);
g("hf-select", s);
export {
  s as SelectWC,
  s as default
};

//# sourceMappingURL=hf-select.js.map