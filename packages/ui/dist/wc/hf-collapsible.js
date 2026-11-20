import { a as x } from "./rolldown-runtime.js";
import { i as h, t as C } from "./vendor/react.js";
import { t as v } from "./chevron-down.js";
import { n as l } from "./utils.js";
import { a as j, i as _, l as u, o as N, t as w, u as y } from "./_shared.js";
import { n as E, r as O, t as S } from "./CollapsiblePanel.js";
var a = C();
function n({ className: e, ...t }) {
  return /* @__PURE__ */ (0, a.jsx)(O, {
    "data-slot": "collapsible",
    className: l("w-full rounded bg-background p-2.5", e),
    ...t
  });
}
function c({ className: e, children: t, hideIcon: o = !1, icon: s, iconContainerClassName: b, iconPosition: p = "end", ...f }) {
  const g = o ? null : /* @__PURE__ */ (0, a.jsx)("span", {
    "data-slot": "collapsible-trigger-icon-wrap",
    className: l("flex size-7 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-[background-color,transform] duration-200 ease-smooth group-hover/collapsible-trigger:bg-accent/80 group-active/collapsible-trigger:scale-95 group-aria-expanded/collapsible-trigger:bg-accent motion-reduce:transition-none motion-reduce:group-active/collapsible-trigger:scale-100", b),
    children: s ?? /* @__PURE__ */ (0, a.jsx)(v, {
      "aria-hidden": "true",
      "data-slot": "collapsible-trigger-icon",
      className: "size-4 transition-transform duration-200 ease-smooth group-aria-expanded/collapsible-trigger:rotate-180 motion-reduce:transition-none"
    })
  });
  return /* @__PURE__ */ (0, a.jsxs)(E, {
    "data-slot": "collapsible-trigger",
    className: l("group/collapsible-trigger flex min-h-7 w-full items-center gap-2 rounded-[10px] text-left text-base font-medium leading-6 text-foreground outline-none transition-[color,box-shadow,transform] duration-200 ease-smooth active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100", e),
    ...f,
    children: [
      p === "start" && g,
      /* @__PURE__ */ (0, a.jsx)("span", {
        "data-slot": "collapsible-trigger-label",
        className: "min-w-0 flex-1",
        children: t
      }),
      p === "end" && g
    ]
  });
}
function d({ className: e, children: t, ...o }) {
  return /* @__PURE__ */ (0, a.jsx)(S, {
    "data-slot": "collapsible-content",
    className: "grid overflow-hidden text-base leading-6 text-foreground transition-[grid-template-rows] duration-300 ease-decelerate motion-reduce:transition-none data-closed:grid-rows-[0fr] data-open:grid-rows-[1fr]",
    ...o,
    children: /* @__PURE__ */ (0, a.jsx)("div", {
      className: "min-h-0",
      children: /* @__PURE__ */ (0, a.jsx)("div", {
        className: l("pt-3", e),
        children: t
      })
    })
  });
}
n.displayName = "Collapsible";
c.displayName = "CollapsibleTrigger";
d.displayName = "CollapsibleContent";
var T = Object.assign(n, {
  Root: n,
  Trigger: c,
  Content: d
}), r = /* @__PURE__ */ x(h(), 1), i = {
  open: "boolean",
  defaultOpen: "boolean",
  disabled: "boolean"
}, m = class extends w {
  get propDefs() {
    return i;
  }
  static get observedAttributes() {
    return Object.keys(i).map(_);
  }
  _renderReact() {
    const e = this._readAllProps(), t = this._getSlot("trigger"), o = this._getSlot("content");
    return r.createElement(T, {
      open: e.open,
      defaultOpen: e.defaultOpen || !1,
      disabled: e.disabled || !1,
      onOpenChange: (s) => j(this, "open-change", s)
    }, t ? r.createElement(c, { render: r.createElement("span", { style: { display: "contents" } }, u(t)) }) : null, o ? r.createElement(d, null, u(o)) : null);
  }
};
N(m, i);
y("hf-collapsible", m);
export {
  m as CollapsibleWC,
  m as default
};

//# sourceMappingURL=hf-collapsible.js.map