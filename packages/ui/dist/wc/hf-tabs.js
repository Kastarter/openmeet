import { a as m } from "./rolldown-runtime.js";
import { i as p } from "./vendor/react.js";
import { a as d, i as v, l as f, n as h, o as E, t as T, u as _ } from "./_shared.js";
import { a as C, i as y, n as k, r as A, t as P } from "./Tabs.js";
var a = /* @__PURE__ */ m(p(), 1), r = {
  tabs: "json",
  value: "string",
  defaultValue: "string",
  variant: "string",
  align: "string",
  orientation: "string"
}, u = class extends T {
  get propDefs() {
    return r;
  }
  static get observedAttributes() {
    return Object.keys(r).map(v);
  }
  _renderReact() {
    const e = this._readAllProps(), n = h(e.tabs), o = e.variant || "default", c = e.align || "start", b = e.orientation || "horizontal", s = [];
    for (const t of n) s.push(a.createElement(C, {
      key: "trigger-" + t.value,
      value: t.value,
      disabled: t.disabled
    }, t.label));
    o === "underline" && s.push(a.createElement(A, { key: "indicator" }));
    const l = [];
    for (const t of n) {
      const g = "panel-" + t.value, i = this._getSlot(g);
      l.push(a.createElement(k, {
        key: "content-" + t.value,
        value: t.value
      }, i ? f(i) : null));
    }
    return a.createElement(P, {
      value: e.value,
      defaultValue: e.defaultValue,
      onValueChange: (t) => d(this, "value-change", t),
      orientation: b
    }, a.createElement(y, {
      variant: o,
      align: c
    }, ...s), ...l);
  }
};
E(u, r);
_("hf-tabs", u);
export {
  u as TabsWC,
  u as default
};

//# sourceMappingURL=hf-tabs.js.map