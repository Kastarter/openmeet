import { a as d, i as p, l as v, n as m, o as f, t as h, u as E } from "./_shared.js";
import { a as T, i as C, n as y, r as k, t as A } from "./Tabs.js";
import a from "react";
var n = {
  tabs: "json",
  value: "string",
  defaultValue: "string",
  variant: "string",
  align: "string",
  orientation: "string"
}, u = class extends h {
  get propDefs() {
    return n;
  }
  static get observedAttributes() {
    return Object.keys(n).map(p);
  }
  _renderReact() {
    const e = this._readAllProps(), r = m(e.tabs), o = e.variant || "default", c = e.align || "start", b = e.orientation || "horizontal", s = [];
    for (const t of r) s.push(a.createElement(T, {
      key: "trigger-" + t.value,
      value: t.value,
      disabled: t.disabled
    }, t.label));
    o === "underline" && s.push(a.createElement(k, { key: "indicator" }));
    const l = [];
    for (const t of r) {
      const g = "panel-" + t.value, i = this._getSlot(g);
      l.push(a.createElement(y, {
        key: "content-" + t.value,
        value: t.value
      }, i ? v(i) : null));
    }
    return a.createElement(A, {
      value: e.value,
      defaultValue: e.defaultValue,
      onValueChange: (t) => d(this, "value-change", t),
      orientation: b
    }, a.createElement(C, {
      variant: o,
      align: c
    }, ...s), ...l);
  }
};
f(u, n);
E("hf-tabs", u);
export {
  u as TabsWC,
  u as default
};

//# sourceMappingURL=hf-tabs.js.map