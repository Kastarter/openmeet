import { a as d } from "./rolldown-runtime.js";
import { i as g } from "./vendor/react.js";
import { a as m, i as u, l as r, o as h, t as v, u as O } from "./_shared.js";
import { i as S, n as _, o as P, r as b, t as E } from "./Popover2.js";
var t = /* @__PURE__ */ d(g(), 1), l = {
  open: "boolean",
  defaultOpen: "boolean",
  side: "string",
  align: "string",
  sideOffset: "number",
  alignOffset: "number"
}, f = class extends v {
  get propDefs() {
    return l;
  }
  static get observedAttributes() {
    return Object.keys(l).map(u);
  }
  _renderReact() {
    const e = this._readAllProps(), p = this._getSlot("trigger"), n = this._getSlot("content"), a = this._getSlot("title"), i = this._getSlot("description");
    let s = null;
    if (a || i) {
      const o = [];
      a && o.push(t.createElement(P, { key: "title" }, r(a))), i && o.push(t.createElement(_, { key: "description" }, r(i))), s = t.createElement(b, { key: "header" }, ...o);
    }
    n && (s = r(n));
    const c = this._getDefaultSlot();
    return c && !n && (s = r(c)), t.createElement(E, {
      open: e.open,
      defaultOpen: e.defaultOpen || !1,
      onOpenChange: (o) => m(this, "open-change", o),
      trigger: p ? t.createElement("span", { style: { display: "contents" } }, r(p)) : null
    }, t.createElement(S, {
      side: e.side || "bottom",
      align: e.align || "center",
      sideOffset: e.sideOffset ?? 4,
      alignOffset: e.alignOffset ?? 0
    }, s));
  }
};
h(f, l);
O("hf-popover", f);
export {
  f as PopoverWC,
  f as default
};

//# sourceMappingURL=hf-popover.js.map