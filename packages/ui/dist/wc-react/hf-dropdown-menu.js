import { a as p, i as d, l as a, o as g, t as c, u as f } from "./_shared.js";
import { t as s } from "./DropdownMenu.js";
import t from "react";
var n = {
  open: "boolean",
  width: "string",
  side: "string",
  align: "string",
  sideOffset: "number",
  alignOffset: "number"
}, i = class extends c {
  get propDefs() {
    return n;
  }
  static get observedAttributes() {
    return Object.keys(n).map(d);
  }
  _renderReact() {
    const e = this._readAllProps(), r = this._getSlot("trigger"), o = this._getDefaultSlot();
    return t.createElement(s.Simple, {
      open: e.open,
      onOpenChange: (l) => p(this, "open-change", l),
      trigger: r ? t.createElement("span", { style: { display: "contents" } }, a(r)) : null
    }, o ? t.createElement(s.Popup, {
      width: e.width || "auto",
      side: e.side || "bottom",
      align: e.align || "start",
      sideOffset: e.sideOffset || 4,
      alignOffset: e.alignOffset || 0
    }, t.createElement(s.Items, null, a(o))) : null);
  }
};
g(i, n);
f("hf-dropdown-menu", i);
export {
  i as DropdownMenuWC,
  i as default
};

//# sourceMappingURL=hf-dropdown-menu.js.map