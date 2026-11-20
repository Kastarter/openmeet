import { a as A } from "./rolldown-runtime.js";
import { i as $, n as k, t as B } from "./vendor/react.js";
import { t as L } from "./search.js";
import { t as g } from "./Button.js";
import { n as l } from "./utils.js";
import { c as P, s as f } from "./_shared.js";
import { t as u } from "./Tabs.js";
import { t as V } from "./ButtonGroup.js";
import { t as I } from "./Input2.js";
import { t as O } from "./Separator3.js";
var c = /* @__PURE__ */ A($(), 1), n = B(), x = "min-h-11 min-w-11 shrink-0";
function q(e) {
  return `h${e}`;
}
function _({ control: e }) {
  return c.isValidElement(e) ? c.cloneElement(e, { className: l(e.props.className, x) }) : /* @__PURE__ */ (0, n.jsx)("span", {
    className: l("inline-flex items-center justify-center", x),
    children: e
  });
}
function j(e, t, r = "section-header-action") {
  return typeof e.label == "string" ? `${e.label}-${t}` : `${r}-${t}`;
}
function Z({ action: e, className: t }) {
  const { label: r, className: o, ...s } = e;
  return /* @__PURE__ */ (0, n.jsx)(g, {
    appearance: "solid",
    size: "default",
    shape: "rounded",
    className: l("h-10 rounded-xl px-2 text-xs font-medium", o, t),
    ...s,
    children: r
  });
}
function D({ actions: e }) {
  return /* @__PURE__ */ (0, n.jsx)(V, {
    "aria-label": "Section header controls",
    shape: "rounded",
    className: "overflow-hidden rounded-xl",
    children: e.map((t, r) => {
      const { label: o, className: s, ...a } = t;
      return /* @__PURE__ */ (0, n.jsx)(g, {
        appearance: a.appearance ?? "soft",
        variant: a.variant ?? "primary",
        size: "md",
        shape: "rounded",
        className: l("border-transparent px-3 text-xs font-medium shadow-none", s),
        ...a,
        children: o
      }, j(t, r, "section-header-group-action"));
    })
  });
}
function F(e, t) {
  return e.value !== void 0 ? e.value : typeof e.label == "string" ? `${e.label}-${t}` : `section-header-tab-${t}`;
}
function G({ tabs: e }) {
  const t = e.map((a, i) => F(a, i)), r = JSON.stringify(t), o = e.findIndex((a) => a.active), s = o >= 0 ? t[o] : void 0;
  return /* @__PURE__ */ (0, n.jsx)(u, {
    value: s,
    defaultValue: s ?? t[0],
    className: "w-full",
    children: /* @__PURE__ */ (0, n.jsx)(u.List, {
      variant: "boxed",
      size: "sm",
      align: "stretch",
      "aria-label": "Section header tabs",
      className: "w-full overflow-x-auto overflow-y-hidden rounded-[8px] border border-border bg-card p-1 shadow-sm",
      children: e.map((a, i) => {
        const d = t[i];
        return /* @__PURE__ */ (0, n.jsx)(u.Trigger, {
          value: d,
          icon: a.leadingIcon,
          className: "min-w-max flex-1 rounded-[10px] px-3 py-1",
          onClick: a.onClick,
          children: /* @__PURE__ */ (0, n.jsx)("span", {
            className: "whitespace-nowrap",
            children: a.label
          })
        }, d);
      })
    })
  }, r);
}
function K({ actions: e, buttonGroup: t, search: r }) {
  return /* @__PURE__ */ (0, n.jsxs)(c.Fragment, { children: [
    r ? /* @__PURE__ */ (0, n.jsx)(M, { search: r }) : null,
    t?.length ? /* @__PURE__ */ (0, n.jsx)(D, { actions: t }) : null,
    e?.length ? /* @__PURE__ */ (0, n.jsx)("div", {
      className: "flex flex-wrap items-center gap-3 md:flex-nowrap",
      children: e.map((o, s) => /* @__PURE__ */ (0, n.jsx)(Z, { action: o }, j(o, s)))
    }) : null
  ] });
}
function M({ search: e }) {
  const { className: t, placeholder: r, ariaLabel: o, filterButton: s, ...a } = e, i = /* @__PURE__ */ (0, n.jsx)(I, {
    size: "md",
    shape: "rounded",
    "aria-label": o ?? "Search",
    placeholder: r ?? "Search",
    startIcon: /* @__PURE__ */ (0, n.jsx)(L, { className: "size-4" }),
    className: l(s ? "min-w-0 flex-1" : "w-full max-w-[320px]", t),
    ...a
  });
  return s ? /* @__PURE__ */ (0, n.jsxs)("div", {
    "data-slot": "section-header-search",
    className: "flex w-full max-w-[376px] items-center gap-2",
    children: [i, /* @__PURE__ */ (0, n.jsx)(_, { control: s })]
  }) : i;
}
var b = c.forwardRef(({ title: e, supportingText: t, size: r = "md", headingLevel: o = 2, actions: s, buttonGroup: a, search: i, tabs: d, menuButton: h = null, showDivider: N = !0, className: v, ...C }, y) => {
  const S = !!i, T = !!a?.length, E = !!s?.length, m = S || T || E, H = m || !!h, z = q(o);
  return /* @__PURE__ */ (0, n.jsxs)("header", {
    ref: y,
    "data-slot": "section-header",
    className: l("relative flex w-full flex-col gap-4", v),
    ...C,
    children: [
      /* @__PURE__ */ (0, n.jsxs)("div", {
        className: "grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-3",
        children: [/* @__PURE__ */ (0, n.jsxs)("div", {
          className: l("col-start-1 row-start-1 flex min-w-0 flex-col justify-center gap-0.5", h ? "pe-8 md:pe-0" : null),
          children: [/* @__PURE__ */ (0, n.jsx)(z, {
            className: l("line-clamp-2 w-full break-words font-semibold text-foreground", r === "sm" ? "text-[14px] leading-5" : "text-[18px] leading-7"),
            children: e
          }), t ? /* @__PURE__ */ (0, n.jsx)("p", {
            className: "line-clamp-2 w-full break-words text-sm leading-5 text-secondary-foreground",
            children: t
          }) : null]
        }), H ? /* @__PURE__ */ (0, n.jsxs)("div", {
          className: l("col-span-2 row-start-2 flex flex-wrap items-center gap-3 md:col-span-1 md:col-start-2 md:row-start-1 md:flex-nowrap md:justify-end", !m && "contents md:flex"),
          children: [/* @__PURE__ */ (0, n.jsx)(K, {
            actions: s,
            buttonGroup: a,
            search: i
          }), h ? /* @__PURE__ */ (0, n.jsx)("div", {
            className: "absolute end-0 top-0 md:static",
            children: /* @__PURE__ */ (0, n.jsx)(_, { control: h })
          }) : null]
        }) : null]
      }),
      d?.length ? /* @__PURE__ */ (0, n.jsx)(G, { tabs: d }) : null,
      N ? /* @__PURE__ */ (0, n.jsx)(O, { "aria-hidden": "true" }) : null
    ]
  });
});
b.displayName = "SectionHeader";
var R = k(), p = {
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
}, w = class extends HTMLElement {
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
    this.appendChild(t), this._root = (0, R.createRoot)(t), this._render();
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
    this._props[e] = P(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = p[e] || "string";
    return f(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [r, o] of Object.entries(p)) if (r in this._props) e[r] = this._props[r];
    else {
      const s = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = f(this.getAttribute(s), o);
    }
    const t = c.createElement(b, {
      ...e,
      _hostElement: this
    }, c.createElement("span", {
      ref: (r) => {
        r && this._childrenContainer && r.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(t);
  }
};
for (const e of Object.keys(p)) Object.defineProperty(w.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-section-header") && customElements.define("hf-section-header", w);
export {
  w as SectionHeaderWC,
  w as default
};

//# sourceMappingURL=hf-section-header.js.map