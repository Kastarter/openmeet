import { t as j } from "./chevron-down.js";
import { t as O } from "./pencil.js";
import { c as P, f as c, s as v } from "./_shared.js";
import { t as I } from "./create-safe-context.js";
import { n as $, r as H, t as L } from "./CollapsiblePanel.js";
import * as a from "react";
import _ from "react";
import { createRoot as V } from "react-dom/client";
import { jsx as n } from "react/jsx-runtime";
var [Z, u] = I("AccordionCard"), D = a.forwardRef(({ open: e, defaultOpen: t = !1, onOpenChange: r, disabled: o = !1, size: i = "default", className: s, children: d, ...f }, m) => {
  const [z, k] = a.useState(t), h = e !== void 0, p = h ? e : z, C = `${a.useId()}-accordion-card-content`, g = a.useCallback((b) => {
    o || (h || k(b), r?.(b));
  }, [
    o,
    h,
    r
  ]), R = a.useMemo(() => ({
    open: p,
    setOpen: g,
    disabled: o,
    contentId: C
  }), [
    p,
    g,
    o,
    C
  ]);
  return /* @__PURE__ */ n(Z.Provider, {
    value: R,
    children: /* @__PURE__ */ n(H, {
      open: p,
      onOpenChange: g,
      disabled: o,
      children: /* @__PURE__ */ n("div", {
        ref: m,
        "data-slot": "accordion-card",
        "data-size": i,
        "data-state": p ? "open" : "closed",
        className: c("bg-card text-card-foreground rounded-xl border border-transparent shadow-xs overflow-hidden transition-[shadow,border-color] duration-200 hover:shadow-sm data-[state=open]:border-border", "data-[size=sm]:text-sm", s),
        ...f,
        children: d
      })
    })
  });
}), y = a.forwardRef(({ showDivider: e = !0, className: t, children: r, ...o }, i) => {
  const { open: s } = u();
  return /* @__PURE__ */ n("div", {
    ref: i,
    "data-slot": "accordion-card-header",
    className: c("flex items-center gap-2 py-5 px-6 border-b transition-colors duration-300", e && s ? "border-border" : "border-transparent", t),
    ...o,
    children: r
  });
}), A = a.forwardRef(({ className: e, ...t }, r) => /* @__PURE__ */ n("h3", {
  ref: r,
  "data-slot": "accordion-card-title",
  className: c("text-lg font-semibold text-foreground", e),
  ...t
})), N = a.forwardRef(({ onClick: e, icon: t, className: r, ...o }, i) => {
  const { setOpen: s, disabled: d } = u();
  function f(m) {
    d || e?.(m) !== !1 && s(!0);
  }
  return /* @__PURE__ */ n("button", {
    ref: i,
    type: "button",
    "aria-label": o["aria-label"] ?? "Edit",
    "data-slot": "accordion-card-edit",
    onClick: f,
    disabled: d,
    className: c("group inline-flex items-center justify-center shrink-0 size-11 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-200 motion-reduce:transition-none", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", "disabled:pointer-events-none disabled:opacity-50", r),
    ...o,
    children: t ?? /* @__PURE__ */ n(O, { className: "size-5 transition-transform duration-200 group-hover:-rotate-12 motion-reduce:transition-none" })
  });
}), w = a.forwardRef(({ className: e, children: t, "aria-controls": r, ...o }, i) => {
  const { contentId: s } = u();
  return /* @__PURE__ */ n($, {
    ref: i,
    "aria-label": "Toggle section",
    "aria-controls": r ?? s,
    "data-slot": "accordion-card-trigger",
    className: c("group/accordion-card-trigger ml-auto inline-flex items-center justify-center shrink-0 size-11 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-200 motion-reduce:transition-none", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", "disabled:pointer-events-none disabled:opacity-50", e),
    ...o,
    children: t ?? /* @__PURE__ */ n(j, { className: "size-5 transition-transform duration-300 ease-decelerate motion-reduce:transition-none group-data-[panel-open]/accordion-card-trigger:rotate-180" })
  });
}), x = a.forwardRef(({ className: e, children: t, id: r, keepMounted: o = !0, ...i }, s) => {
  const { contentId: d } = u();
  return /* @__PURE__ */ n(L, {
    ref: s,
    id: r ?? d,
    "data-slot": "accordion-card-content",
    keepMounted: o,
    className: "grid overflow-hidden transition-[grid-template-rows] duration-300 ease-decelerate motion-reduce:transition-none data-closed:grid-rows-[0fr] data-open:grid-rows-[1fr] data-starting-style:grid-rows-[0fr] data-ending-style:grid-rows-[0fr]",
    ...i,
    children: /* @__PURE__ */ n("div", {
      className: "min-h-0",
      children: /* @__PURE__ */ n("div", {
        className: c("p-6", e),
        children: t
      })
    })
  });
});
y.displayName = "AccordionCard.Header";
A.displayName = "AccordionCard.Title";
N.displayName = "AccordionCard.Edit";
w.displayName = "AccordionCard.Trigger";
x.displayName = "AccordionCard.Content";
var T = Object.assign(D, {
  Header: y,
  Title: A,
  Edit: N,
  Trigger: w,
  Content: x
});
T.displayName = "AccordionCard";
var l = {}, E = class extends HTMLElement {
  _root = null;
  _childrenContainer = null;
  _props = {};
  _initialized = !1;
  connectedCallback() {
    setTimeout(() => this._initialize(), 0);
  }
  _initialize() {
    if (this._initialized) return;
    this._initialized = !0;
    const e = [];
    for (const r of Array.from(this.childNodes))
      r.nodeType === Node.TEXT_NODE && !r.textContent?.trim() || e.push(r);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((r) => this._childrenContainer.appendChild(r)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = V(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(l).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = l[e] || "string";
    this._props[e] = P(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = l[e] || "string";
    return v(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [r, o] of Object.entries(l)) if (r in this._props) e[r] = this._props[r];
    else {
      const i = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = v(this.getAttribute(i), o);
    }
    const t = _.createElement(T, {
      ...e,
      _hostElement: this
    }, _.createElement("span", {
      ref: (r) => {
        r && this._childrenContainer && r.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(t);
  }
};
for (const e of Object.keys(l)) Object.defineProperty(E.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-accordion-card") && customElements.define("hf-accordion-card", E);
export {
  E as AccordionCardWC,
  E as default
};

//# sourceMappingURL=hf-accordion-card.js.map