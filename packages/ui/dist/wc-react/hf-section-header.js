import { t as k } from "./search.js";
import { t as b } from "./Button.js";
import { c as B, f as l, s as g } from "./_shared.js";
import { t as u } from "./Tabs.js";
import { t as L } from "./ButtonGroup.js";
import { t as P } from "./Input2.js";
import { t as V } from "./Separator3.js";
import * as m from "react";
import x from "react";
import { createRoot as I } from "react-dom/client";
import { jsx as n, jsxs as c } from "react/jsx-runtime";
var _ = "min-h-11 min-w-11 shrink-0";
function O(e) {
  return `h${e}`;
}
function w({ control: e }) {
  return m.isValidElement(e) ? m.cloneElement(e, { className: l(e.props.className, _) }) : /* @__PURE__ */ n("span", {
    className: l("inline-flex items-center justify-center", _),
    children: e
  });
}
function N(e, t, r = "section-header-action") {
  return typeof e.label == "string" ? `${e.label}-${t}` : `${r}-${t}`;
}
function R({ action: e, className: t }) {
  const { label: r, className: o, ...a } = e;
  return /* @__PURE__ */ n(b, {
    appearance: "solid",
    size: "default",
    shape: "rounded",
    className: l("h-10 rounded-xl px-2 text-xs font-medium", o, t),
    ...a,
    children: r
  });
}
function Z({ actions: e }) {
  return /* @__PURE__ */ n(L, {
    "aria-label": "Section header controls",
    shape: "rounded",
    className: "overflow-hidden rounded-xl",
    children: e.map((t, r) => {
      const { label: o, className: a, ...s } = t;
      return /* @__PURE__ */ n(b, {
        appearance: s.appearance ?? "soft",
        variant: s.variant ?? "primary",
        size: "md",
        shape: "rounded",
        className: l("border-transparent px-3 text-xs font-medium shadow-none", a),
        ...s,
        children: o
      }, N(t, r, "section-header-group-action"));
    })
  });
}
function D(e, t) {
  return e.value !== void 0 ? e.value : typeof e.label == "string" ? `${e.label}-${t}` : `section-header-tab-${t}`;
}
function F({ tabs: e }) {
  const t = e.map((s, i) => D(s, i)), r = JSON.stringify(t), o = e.findIndex((s) => s.active), a = o >= 0 ? t[o] : void 0;
  return /* @__PURE__ */ n(u, {
    value: a,
    defaultValue: a ?? t[0],
    className: "w-full",
    children: /* @__PURE__ */ n(u.List, {
      variant: "boxed",
      size: "sm",
      align: "stretch",
      "aria-label": "Section header tabs",
      className: "w-full overflow-x-auto overflow-y-hidden rounded-[8px] border border-border bg-card p-1 shadow-sm",
      children: e.map((s, i) => {
        const d = t[i];
        return /* @__PURE__ */ n(u.Trigger, {
          value: d,
          icon: s.leadingIcon,
          className: "min-w-max flex-1 rounded-[10px] px-3 py-1",
          onClick: s.onClick,
          children: /* @__PURE__ */ n("span", {
            className: "whitespace-nowrap",
            children: s.label
          })
        }, d);
      })
    })
  }, r);
}
function G({ actions: e, buttonGroup: t, search: r }) {
  return /* @__PURE__ */ c(m.Fragment, { children: [
    r ? /* @__PURE__ */ n(K, { search: r }) : null,
    t?.length ? /* @__PURE__ */ n(Z, { actions: t }) : null,
    e?.length ? /* @__PURE__ */ n("div", {
      className: "flex flex-wrap items-center gap-3 md:flex-nowrap",
      children: e.map((o, a) => /* @__PURE__ */ n(R, { action: o }, N(o, a)))
    }) : null
  ] });
}
function K({ search: e }) {
  const { className: t, placeholder: r, ariaLabel: o, filterButton: a, ...s } = e, i = /* @__PURE__ */ n(P, {
    size: "md",
    shape: "rounded",
    "aria-label": o ?? "Search",
    placeholder: r ?? "Search",
    startIcon: /* @__PURE__ */ n(k, { className: "size-4" }),
    className: l(a ? "min-w-0 flex-1" : "w-full max-w-[320px]", t),
    ...s
  });
  return a ? /* @__PURE__ */ c("div", {
    "data-slot": "section-header-search",
    className: "flex w-full max-w-[376px] items-center gap-2",
    children: [i, /* @__PURE__ */ n(w, { control: a })]
  }) : i;
}
var C = m.forwardRef(({ title: e, supportingText: t, size: r = "md", headingLevel: o = 2, actions: a, buttonGroup: s, search: i, tabs: d, menuButton: h = null, showDivider: y = !0, className: S, ...T }, j) => {
  const E = !!i, H = !!s?.length, $ = !!a?.length, f = E || H || $, z = f || !!h, A = O(o);
  return /* @__PURE__ */ c("header", {
    ref: j,
    "data-slot": "section-header",
    className: l("relative flex w-full flex-col gap-4", S),
    ...T,
    children: [
      /* @__PURE__ */ c("div", {
        className: "grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-3",
        children: [/* @__PURE__ */ c("div", {
          className: l("col-start-1 row-start-1 flex min-w-0 flex-col justify-center gap-0.5", h ? "pe-8 md:pe-0" : null),
          children: [/* @__PURE__ */ n(A, {
            className: l("line-clamp-2 w-full break-words font-semibold text-foreground", r === "sm" ? "text-[14px] leading-5" : "text-[18px] leading-7"),
            children: e
          }), t ? /* @__PURE__ */ n("p", {
            className: "line-clamp-2 w-full break-words text-sm leading-5 text-secondary-foreground",
            children: t
          }) : null]
        }), z ? /* @__PURE__ */ c("div", {
          className: l("col-span-2 row-start-2 flex flex-wrap items-center gap-3 md:col-span-1 md:col-start-2 md:row-start-1 md:flex-nowrap md:justify-end", !f && "contents md:flex"),
          children: [/* @__PURE__ */ n(G, {
            actions: a,
            buttonGroup: s,
            search: i
          }), h ? /* @__PURE__ */ n("div", {
            className: "absolute end-0 top-0 md:static",
            children: /* @__PURE__ */ n(w, { control: h })
          }) : null]
        }) : null]
      }),
      d?.length ? /* @__PURE__ */ n(F, { tabs: d }) : null,
      y ? /* @__PURE__ */ n(V, { "aria-hidden": "true" }) : null
    ]
  });
});
C.displayName = "SectionHeader";
var p = {
  title: "json",
  supportingText: "json",
  size: "string",
  headingLevel: "string",
  actions: "json",
  buttonGroup: "json",
  search: "json",
  tabs: "json",
  menuButton: "json",
  showDivider: "boolean"
}, v = class extends HTMLElement {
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
    this.appendChild(t), this._root = I(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(p).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = p[e] || "string";
    this._props[e] = B(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = p[e] || "string";
    return g(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [r, o] of Object.entries(p)) if (r in this._props) e[r] = this._props[r];
    else {
      const a = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = g(this.getAttribute(a), o);
    }
    const t = x.createElement(C, {
      ...e,
      _hostElement: this
    }, x.createElement("span", {
      ref: (r) => {
        r && this._childrenContainer && r.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(t);
  }
};
for (const e of Object.keys(p)) Object.defineProperty(v.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-section-header") && customElements.define("hf-section-header", v);
export {
  v as SectionHeaderWC,
  v as default
};

//# sourceMappingURL=hf-section-header.js.map