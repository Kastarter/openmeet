import { a as k } from "./rolldown-runtime.js";
import { i as O, n as P, t as R } from "./vendor/react.js";
import { t as I } from "./chevron-down.js";
import { t as H } from "./pencil.js";
import { n as c } from "./utils.js";
import { c as L, s as b } from "./_shared.js";
import { t as V } from "./create-safe-context.js";
import { n as $, r as q, t as M } from "./CollapsiblePanel.js";
var i = /* @__PURE__ */ k(O(), 1), n = R(), [S, u] = V("AccordionCard"), Z = i.forwardRef(({ open: e, defaultOpen: t = !1, onOpenChange: r, disabled: o = !1, size: a = "default", className: s, children: d, ...m }, f) => {
  const [E, T] = i.useState(t), h = e !== void 0, p = h ? e : E, C = `${i.useId()}-accordion-card-content`, g = i.useCallback((_) => {
    o || (h || T(_), r?.(_));
  }, [
    o,
    h,
    r
  ]), z = i.useMemo(() => ({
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
  return /* @__PURE__ */ (0, n.jsx)(S.Provider, {
    value: z,
    children: /* @__PURE__ */ (0, n.jsx)(q, {
      open: p,
      onOpenChange: g,
      disabled: o,
      children: /* @__PURE__ */ (0, n.jsx)("div", {
        ref: f,
        "data-slot": "accordion-card",
        "data-size": a,
        "data-state": p ? "open" : "closed",
        className: c("bg-card text-card-foreground rounded-xl border border-transparent shadow-xs overflow-hidden transition-[shadow,border-color] duration-200 hover:shadow-sm data-[state=open]:border-border", "data-[size=sm]:text-sm", s),
        ...m,
        children: d
      })
    })
  });
}), v = i.forwardRef(({ showDivider: e = !0, className: t, children: r, ...o }, a) => {
  const { open: s } = u();
  return /* @__PURE__ */ (0, n.jsx)("div", {
    ref: a,
    "data-slot": "accordion-card-header",
    className: c("flex items-center gap-2 py-5 px-6 border-b transition-colors duration-300", e && s ? "border-border" : "border-transparent", t),
    ...o,
    children: r
  });
}), x = i.forwardRef(({ className: e, ...t }, r) => /* @__PURE__ */ (0, n.jsx)("h3", {
  ref: r,
  "data-slot": "accordion-card-title",
  className: c("text-lg font-semibold text-foreground", e),
  ...t
})), y = i.forwardRef(({ onClick: e, icon: t, className: r, ...o }, a) => {
  const { setOpen: s, disabled: d } = u();
  function m(f) {
    d || e?.(f) !== !1 && s(!0);
  }
  return /* @__PURE__ */ (0, n.jsx)("button", {
    ref: a,
    type: "button",
    "aria-label": o["aria-label"] ?? "Edit",
    "data-slot": "accordion-card-edit",
    onClick: m,
    disabled: d,
    className: c("group inline-flex items-center justify-center shrink-0 size-11 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-200 motion-reduce:transition-none", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", "disabled:pointer-events-none disabled:opacity-50", r),
    ...o,
    children: t ?? /* @__PURE__ */ (0, n.jsx)(H, { className: "size-5 transition-transform duration-200 group-hover:-rotate-12 motion-reduce:transition-none" })
  });
}), A = i.forwardRef(({ className: e, children: t, "aria-controls": r, ...o }, a) => {
  const { contentId: s } = u();
  return /* @__PURE__ */ (0, n.jsx)($, {
    ref: a,
    "aria-label": "Toggle section",
    "aria-controls": r ?? s,
    "data-slot": "accordion-card-trigger",
    className: c("group/accordion-card-trigger ml-auto inline-flex items-center justify-center shrink-0 size-11 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors duration-200 motion-reduce:transition-none", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", "disabled:pointer-events-none disabled:opacity-50", e),
    ...o,
    children: t ?? /* @__PURE__ */ (0, n.jsx)(I, { className: "size-5 transition-transform duration-300 ease-decelerate motion-reduce:transition-none group-data-[panel-open]/accordion-card-trigger:rotate-180" })
  });
}), N = i.forwardRef(({ className: e, children: t, id: r, keepMounted: o = !0, ...a }, s) => {
  const { contentId: d } = u();
  return /* @__PURE__ */ (0, n.jsx)(M, {
    ref: s,
    id: r ?? d,
    "data-slot": "accordion-card-content",
    keepMounted: o,
    className: "grid overflow-hidden transition-[grid-template-rows] duration-300 ease-decelerate motion-reduce:transition-none data-closed:grid-rows-[0fr] data-open:grid-rows-[1fr] data-starting-style:grid-rows-[0fr] data-ending-style:grid-rows-[0fr]",
    ...a,
    children: /* @__PURE__ */ (0, n.jsx)("div", {
      className: "min-h-0",
      children: /* @__PURE__ */ (0, n.jsx)("div", {
        className: c("p-6", e),
        children: t
      })
    })
  });
});
v.displayName = "AccordionCard.Header";
x.displayName = "AccordionCard.Title";
y.displayName = "AccordionCard.Edit";
A.displayName = "AccordionCard.Trigger";
N.displayName = "AccordionCard.Content";
var j = Object.assign(Z, {
  Header: v,
  Title: x,
  Edit: y,
  Trigger: A,
  Content: N
});
j.displayName = "AccordionCard";
var D = P(), l = {}, w = class extends HTMLElement {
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
    this.appendChild(t), this._root = (0, D.createRoot)(t), this._render();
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
    this._props[e] = L(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = l[e] || "string";
    return b(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [r, o] of Object.entries(l)) if (r in this._props) e[r] = this._props[r];
    else {
      const a = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = b(this.getAttribute(a), o);
    }
    const t = i.createElement(j, {
      ...e,
      _hostElement: this
    }, i.createElement("span", {
      ref: (r) => {
        r && this._childrenContainer && r.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(t);
  }
};
for (const e of Object.keys(l)) Object.defineProperty(w.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-accordion-card") && customElements.define("hf-accordion-card", w);
export {
  w as AccordionCardWC,
  w as default
};

//# sourceMappingURL=hf-accordion-card.js.map