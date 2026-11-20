import { a as d, i as g, l as s, o as u, t as m, u as h } from "./_shared.js";
import { i as O, n as v, o as P, r as S, t as b } from "./Popover2.js";
import t from "react";
var l = {
  open: "boolean",
  defaultOpen: "boolean",
  side: "string",
  align: "string",
  sideOffset: "number",
  alignOffset: "number"
}, f = class extends m {
  get propDefs() {
    return l;
  }
  static get observedAttributes() {
    return Object.keys(l).map(g);
  }
  _renderReact() {
    const e = this._readAllProps(), p = this._getSlot("trigger"), r = this._getSlot("content"), a = this._getSlot("title"), i = this._getSlot("description");
    let n = null;
    if (a || i) {
      const o = [];
      a && o.push(t.createElement(P, { key: "title" }, s(a))), i && o.push(t.createElement(v, { key: "description" }, s(i))), n = t.createElement(S, { key: "header" }, ...o);
    }
    r && (n = s(r));
    const c = this._getDefaultSlot();
    return c && !r && (n = s(c)), t.createElement(b, {
      open: e.open,
      defaultOpen: e.defaultOpen || !1,
      onOpenChange: (o) => d(this, "open-change", o),
      trigger: p ? t.createElement("span", { style: { display: "contents" } }, s(p)) : null
    }, t.createElement(O, {
      side: e.side || "bottom",
      align: e.align || "center",
      sideOffset: e.sideOffset ?? 4,
      alignOffset: e.alignOffset ?? 0
    }, n));
  }
};
u(f, l);
h("hf-popover", f);
export {
  f as PopoverWC,
  f as default
};

//# sourceMappingURL=hf-popover.js.map