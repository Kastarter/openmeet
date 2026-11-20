import { i, l as o, o as l, t as p, u } from "./_shared.js";
import { t as c } from "./Tooltip.js";
import e from "react";
var n = {
  content: "string",
  supportingText: "string",
  side: "string",
  align: "string",
  sideOffset: "number",
  delayDuration: "number"
}, a = class extends p {
  get propDefs() {
    return n;
  }
  static get observedAttributes() {
    return Object.keys(n).map(i);
  }
  _renderReact() {
    const t = this._readAllProps(), r = this._getDefaultSlot();
    if (!t.content) return e.createElement("span", { style: { display: "contents" } }, r ? o(r) : null);
    const s = r ? e.createElement("span", { style: { display: "contents" } }, o(r)) : null;
    return s ? e.createElement(c, {
      content: t.content,
      supportingText: t.supportingText,
      side: t.side || "top",
      align: t.align || "center",
      sideOffset: t.sideOffset ?? 6,
      delayDuration: t.delayDuration,
      trigger: s
    }) : e.createElement(e.Fragment, null);
  }
};
l(a, n);
u("hf-tooltip", a);
export {
  a as TooltipWC,
  a as default
};

//# sourceMappingURL=hf-tooltip.js.map