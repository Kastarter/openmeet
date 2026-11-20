import { a as p } from "./rolldown-runtime.js";
import { i as d } from "./vendor/react.js";
import { a as g, i as m, l as a, o as c, t as f, u } from "./_shared.js";
import { t as r } from "./DropdownMenu.js";
var t = /* @__PURE__ */ p(d(), 1), s = {
  open: "boolean",
  width: "string",
  side: "string",
  align: "string",
  sideOffset: "number",
  alignOffset: "number"
}, i = class extends f {
  get propDefs() {
    return s;
  }
  static get observedAttributes() {
    return Object.keys(s).map(m);
  }
  _renderReact() {
    const e = this._readAllProps(), n = this._getSlot("trigger"), o = this._getDefaultSlot();
    return t.createElement(r.Simple, {
      open: e.open,
      onOpenChange: (l) => g(this, "open-change", l),
      trigger: n ? t.createElement("span", { style: { display: "contents" } }, a(n)) : null
    }, o ? t.createElement(r.Popup, {
      width: e.width || "auto",
      side: e.side || "bottom",
      align: e.align || "start",
      sideOffset: e.sideOffset || 4,
      alignOffset: e.alignOffset || 0
    }, t.createElement(r.Items, null, a(o))) : null);
  }
};
c(i, s);
u("hf-dropdown-menu", i);
export {
  i as DropdownMenuWC,
  i as default
};

//# sourceMappingURL=hf-dropdown-menu.js.map