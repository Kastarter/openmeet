import { a as i } from "./rolldown-runtime.js";
import { i as l } from "./vendor/react.js";
import { i as p, l as o, o as u, t as c, u as m } from "./_shared.js";
import { t as d } from "./Tooltip.js";
var e = /* @__PURE__ */ i(l(), 1), s = {
  content: "string",
  supportingText: "string",
  side: "string",
  align: "string",
  sideOffset: "number",
  delayDuration: "number"
}, a = class extends c {
  get propDefs() {
    return s;
  }
  static get observedAttributes() {
    return Object.keys(s).map(p);
  }
  _renderReact() {
    const t = this._readAllProps(), r = this._getDefaultSlot();
    if (!t.content) return e.createElement("span", { style: { display: "contents" } }, r ? o(r) : null);
    const n = r ? e.createElement("span", { style: { display: "contents" } }, o(r)) : null;
    return n ? e.createElement(d, {
      content: t.content,
      supportingText: t.supportingText,
      side: t.side || "top",
      align: t.align || "center",
      sideOffset: t.sideOffset ?? 6,
      delayDuration: t.delayDuration,
      trigger: n
    }) : e.createElement(e.Fragment, null);
  }
};
u(a, s);
m("hf-tooltip", a);
export {
  a as TooltipWC,
  a as default
};

//# sourceMappingURL=hf-tooltip.js.map