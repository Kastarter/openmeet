import { t as h } from "./chevron-down.js";
import { a as C, f as r, i as x, l as u, o as v, t as N, u as w } from "./_shared.js";
import { n as y, r as O, t as E } from "./CollapsiblePanel.js";
import l from "react";
import { jsx as a, jsxs as j } from "react/jsx-runtime";
function s({ className: e, ...t }) {
  return /* @__PURE__ */ a(O, {
    "data-slot": "collapsible",
    className: r("w-full rounded bg-background p-2.5", e),
    ...t
  });
}
function c({ className: e, children: t, hideIcon: o = !1, icon: n, iconContainerClassName: m, iconPosition: p = "end", ...f }) {
  const g = o ? null : /* @__PURE__ */ a("span", {
    "data-slot": "collapsible-trigger-icon-wrap",
    className: r("flex size-7 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-[background-color,transform] duration-200 ease-smooth group-hover/collapsible-trigger:bg-accent/80 group-active/collapsible-trigger:scale-95 group-aria-expanded/collapsible-trigger:bg-accent motion-reduce:transition-none motion-reduce:group-active/collapsible-trigger:scale-100", m),
    children: n ?? /* @__PURE__ */ a(h, {
      "aria-hidden": "true",
      "data-slot": "collapsible-trigger-icon",
      className: "size-4 transition-transform duration-200 ease-smooth group-aria-expanded/collapsible-trigger:rotate-180 motion-reduce:transition-none"
    })
  });
  return /* @__PURE__ */ j(y, {
    "data-slot": "collapsible-trigger",
    className: r("group/collapsible-trigger flex min-h-7 w-full items-center gap-2 rounded-[10px] text-left text-base font-medium leading-6 text-foreground outline-none transition-[color,box-shadow,transform] duration-200 ease-smooth active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100", e),
    ...f,
    children: [
      p === "start" && g,
      /* @__PURE__ */ a("span", {
        "data-slot": "collapsible-trigger-label",
        className: "min-w-0 flex-1",
        children: t
      }),
      p === "end" && g
    ]
  });
}
function d({ className: e, children: t, ...o }) {
  return /* @__PURE__ */ a(E, {
    "data-slot": "collapsible-content",
    className: "grid overflow-hidden text-base leading-6 text-foreground transition-[grid-template-rows] duration-300 ease-decelerate motion-reduce:transition-none data-closed:grid-rows-[0fr] data-open:grid-rows-[1fr]",
    ...o,
    children: /* @__PURE__ */ a("div", {
      className: "min-h-0",
      children: /* @__PURE__ */ a("div", {
        className: r("pt-3", e),
        children: t
      })
    })
  });
}
s.displayName = "Collapsible";
c.displayName = "CollapsibleTrigger";
d.displayName = "CollapsibleContent";
var R = Object.assign(s, {
  Root: s,
  Trigger: c,
  Content: d
}), i = {
  open: "boolean",
  defaultOpen: "boolean",
  disabled: "boolean"
}, b = class extends N {
  get propDefs() {
    return i;
  }
  static get observedAttributes() {
    return Object.keys(i).map(x);
  }
  _renderReact() {
    const e = this._readAllProps(), t = this._getSlot("trigger"), o = this._getSlot("content");
    return l.createElement(R, {
      open: e.open,
      defaultOpen: e.defaultOpen || !1,
      disabled: e.disabled || !1,
      onOpenChange: (n) => C(this, "open-change", n)
    }, t ? l.createElement(c, { render: l.createElement("span", { style: { display: "contents" } }, u(t)) }) : null, o ? l.createElement(d, null, u(o)) : null);
  }
};
v(b, i);
w("hf-collapsible", b);
export {
  b as CollapsibleWC,
  b as default
};

//# sourceMappingURL=hf-collapsible.js.map