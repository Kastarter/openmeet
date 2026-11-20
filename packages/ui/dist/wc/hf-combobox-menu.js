import { a as pe } from "./rolldown-runtime.js";
import { i as xe, n as be, t as he } from "./vendor/react.js";
import { t as k } from "./dist.js";
import { t as fe } from "./chevron-down.js";
import { n } from "./utils.js";
import { c as ge, s as H } from "./_shared.js";
import { n as I, r as L, t as D } from "./popover.js";
import { t as ve } from "./Kbd.js";
import { a as F, c as G, i as R, n as q, o as B, r as X, s as Z } from "./command.js";
var l = /* @__PURE__ */ pe(xe(), 1), t = he(), $ = 256;
function Ce(e) {
  return Number.isFinite(e) && e >= 0 ? e : $;
}
var ye = k("inline-flex items-center justify-between gap-2 whitespace-nowrap", {
  variants: {
    size: {
      sm: "h-8 px-3 text-sm",
      md: "h-9 px-3.5 py-2.5 text-sm",
      lg: "h-10 px-4 text-base"
    },
    variant: {
      default: "border border-input bg-background shadow-xs hover:bg-accent hover:text-accent-foreground transition-colors duration-200 ease-smooth motion-reduce:transition-none",
      outline: "border border-input bg-transparent shadow-xs hover:bg-accent hover:text-accent-foreground transition-colors duration-200 ease-smooth motion-reduce:transition-none",
      ghost: "hover:bg-accent hover:text-accent-foreground transition-colors duration-200 ease-smooth motion-reduce:transition-none",
      primary: "bg-primary text-primary-foreground hover:bg-primary/90 border-0 transition-colors duration-200 ease-smooth motion-reduce:transition-none"
    }
  },
  defaultVariants: {
    size: "md",
    variant: "default"
  }
}), je = k("", {
  variants: { width: {
    auto: "w-auto min-w-[200px]",
    sm: "w-[200px]",
    md: "w-[248px]",
    lg: "w-[320px]",
    full: "w-[var(--transform-origin-x)]"
  } },
  defaultVariants: { width: "auto" }
}), Re = k("relative flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm outline-none select-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50", {
  variants: { variant: {
    default: "text-foreground data-[selected=true]:bg-muted data-[selected=true]:text-foreground",
    destructive: "text-destructive data-[selected=true]:bg-destructive/10 data-[selected=true]:text-destructive"
  } },
  defaultVariants: { variant: "default" }
}), W = "gap-0 overflow-hidden rounded-xl border-0 p-0 shadow-none ring-0", K = { boxShadow: "inset 0 0 0 0.5px var(--input, rgba(0, 0, 0, 0.12)), 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)" };
function U({ avatar: e, title: r, subtitle: o, children: a, className: i, ...d }) {
  return a ? /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "combobox-header",
    className: n("border-b border-border px-4 py-3", i),
    ...d,
    children: a
  }) : /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "combobox-header",
    className: n("border-b border-border px-4 py-3", i),
    ...d,
    children: /* @__PURE__ */ (0, t.jsxs)("div", {
      className: "flex items-center gap-3",
      children: [e, /* @__PURE__ */ (0, t.jsxs)("div", {
        className: "flex min-w-0 flex-col",
        children: [r && /* @__PURE__ */ (0, t.jsx)("span", {
          className: "truncate text-sm font-semibold text-foreground",
          children: r
        }), o && /* @__PURE__ */ (0, t.jsx)("span", {
          className: "truncate text-sm text-muted-foreground",
          children: o
        })]
      })]
    })
  });
}
function M({ className: e, children: r, ...o }) {
  return /* @__PURE__ */ (0, t.jsx)(ve, {
    variant: "outline",
    size: "xs",
    className: n("ms-auto", e),
    ...o,
    children: r
  });
}
function Ne({ groups: e, options: r, optionRenderer: o }) {
  return e.length > 0 ? e.map((a, i) => /* @__PURE__ */ (0, t.jsxs)(l.Fragment, { children: [
    a.label && /* @__PURE__ */ (0, t.jsx)(X, {
      heading: a.label,
      children: a.options.map(o)
    }),
    !a.label && a.options.map(o),
    i < e.length - 1 && /* @__PURE__ */ (0, t.jsx)(G, { className: "my-1" })
  ] }, a.label)) : r.map(o);
}
function J({ options: e = [], groups: r = [], value: o, defaultValue: a, onValueChange: i, placeholder: d = "Select an option...", searchPlaceholder: p = "Search...", emptyText: c = "No results found.", multiple: x = !1, disabled: N = !1, searchable: b = !0, trigger: C, header: h, dir: _ = "ltr", size: Y, variant: S, width: ee, triggerClassName: te, contentClassName: re, open: T, defaultOpen: oe = !1, onOpenChange: O, side: se = "bottom", align: y = "start", maxHeight: ae = $ }) {
  const [ne, ie] = l.useState(oe), [le, P] = l.useState(a), w = T !== void 0, j = o !== void 0, z = w ? T : ne, f = j ? o : le, de = Ce(ae), E = l.useCallback((s) => {
    w || ie(s), O?.(s);
  }, [w, O]), m = l.useMemo(() => f ? Array.isArray(f) ? f : [f] : [], [f]), A = l.useMemo(() => r.length > 0 ? r.flatMap((s) => s.options) : e, [e, r]), V = l.useMemo(() => m.map((s) => A.find((u) => u.value === s)?.label).filter(Boolean).join(", "), [m, A]), ce = l.useCallback((s) => {
    if (x) {
      const u = m.includes(s) ? m.filter((ue) => ue !== s) : [...m, s];
      j || P(u), i?.(u);
    } else
      j || P(s), i?.(s), E(!1);
  }, [
    x,
    m,
    j,
    i,
    E
  ]), g = _ === "rtl", me = (s) => {
    const u = m.includes(s.value);
    return /* @__PURE__ */ (0, t.jsxs)(F, {
      value: s.value,
      onSelect: () => ce(s.value),
      disabled: s.disabled,
      "data-checked": u,
      className: n("mx-1.5 my-px cursor-pointer", "flex items-center gap-2 overflow-hidden rounded-md px-2 py-1.5", "text-sm leading-5", "bg-card! data-selected:bg-card! hover:bg-accent!", "transition-colors duration-150 ease-smooth motion-reduce:transition-none", u && "bg-primary/10! data-selected:bg-primary/10! hover:bg-primary/20!", s.disabled && "text-muted-foreground", g && "text-right"),
      dir: _,
      children: [
        s.icon && /* @__PURE__ */ (0, t.jsx)("span", {
          className: n("size-4 shrink-0 text-muted-foreground", s.disabled && "opacity-50"),
          children: s.icon
        }),
        /* @__PURE__ */ (0, t.jsxs)("div", {
          className: "flex flex-1 items-center gap-2",
          children: [/* @__PURE__ */ (0, t.jsx)("span", {
            className: "font-medium text-foreground",
            children: s.label
          }), s.subtitle && /* @__PURE__ */ (0, t.jsx)("span", {
            className: "font-normal text-secondary-foreground",
            children: s.subtitle
          })]
        }),
        s.description && /* @__PURE__ */ (0, t.jsx)("span", {
          className: "text-xs text-muted-foreground",
          children: s.description
        }),
        s.shortcut && /* @__PURE__ */ (0, t.jsx)(M, { children: s.shortcut })
      ]
    }, s.value);
  };
  return /* @__PURE__ */ (0, t.jsxs)(D, {
    open: z,
    onOpenChange: E,
    children: [/* @__PURE__ */ (0, t.jsx)(L, {
      "data-slot": "combobox-trigger",
      disabled: N,
      className: n(!C && ye({
        size: Y,
        variant: S
      }), !C && "rounded-xl font-medium", te),
      render: C,
      children: !C && /* @__PURE__ */ (0, t.jsxs)(t.Fragment, { children: [/* @__PURE__ */ (0, t.jsx)("span", {
        className: n("truncate", !V && "text-muted-foreground"),
        children: V || d
      }), /* @__PURE__ */ (0, t.jsx)(fe, { className: n("size-5 shrink-0 transition-transform duration-200 ease-smooth motion-reduce:transition-none", S === "primary" ? "opacity-100" : "opacity-50", z && "rotate-180") })] })
    }), /* @__PURE__ */ (0, t.jsxs)(I, {
      "data-slot": "combobox-content",
      side: se,
      align: g ? y === "start" ? "end" : y === "end" ? "start" : y : y,
      className: n(W, je({ width: ee }), re),
      style: K,
      children: [h && /* @__PURE__ */ (0, t.jsx)(U, {
        avatar: h.avatar,
        title: h.title,
        subtitle: h.subtitle,
        children: h.children
      }), /* @__PURE__ */ (0, t.jsxs)(Z, {
        dir: _,
        className: n(g && "[&_[cmdk-input-wrapper]]:flex-row-reverse"),
        children: [b && /* @__PURE__ */ (0, t.jsx)(R, {
          placeholder: p,
          className: n(g && "text-right")
        }), /* @__PURE__ */ (0, t.jsxs)(B, {
          style: { maxHeight: de },
          className: "py-1",
          children: [/* @__PURE__ */ (0, t.jsx)(q, {
            className: n(g && "text-right"),
            children: c
          }), /* @__PURE__ */ (0, t.jsx)(Ne, {
            groups: r,
            options: e,
            optionRenderer: me
          })]
        })]
      })]
    })]
  });
}
function _e({ children: e, open: r, onOpenChange: o, defaultOpen: a = !1 }) {
  return /* @__PURE__ */ (0, t.jsx)(D, {
    open: r,
    onOpenChange: o,
    defaultOpen: a,
    children: e
  });
}
function we({ className: e, children: r, ...o }) {
  return /* @__PURE__ */ (0, t.jsx)(L, {
    "data-slot": "combobox-trigger",
    className: e,
    ...o,
    children: r
  });
}
function Ee({ className: e, children: r, dir: o = "ltr", searchable: a = !0, searchPlaceholder: i = "Search...", emptyText: d = "No results found.", side: p = "bottom", align: c = "start", style: x, ...N }) {
  const b = o === "rtl";
  return /* @__PURE__ */ (0, t.jsx)(I, {
    "data-slot": "combobox-content",
    side: p,
    align: b ? c === "start" ? "end" : c === "end" ? "start" : c : c,
    className: n("w-[248px]", W, e),
    style: {
      ...K,
      ...x
    },
    ...N,
    children: /* @__PURE__ */ (0, t.jsxs)(Z, {
      dir: o,
      className: n(b && "[&_[cmdk-input-wrapper]]:flex-row-reverse"),
      children: [a && /* @__PURE__ */ (0, t.jsx)(R, {
        placeholder: i,
        className: n(b && "text-right")
      }), /* @__PURE__ */ (0, t.jsxs)(B, { children: [/* @__PURE__ */ (0, t.jsx)(q, {
        className: n(b && "text-right"),
        children: d
      }), r] })]
    })
  });
}
function ke({ className: e, children: r, icon: o, subtitle: a, shortcut: i, selected: d, destructive: p = !1, dir: c = "ltr", ...x }) {
  return /* @__PURE__ */ (0, t.jsxs)(F, {
    "data-slot": "combobox-item",
    "data-checked": d,
    dir: c,
    className: n("mx-1.5 my-px cursor-pointer", "flex items-center gap-2 overflow-hidden rounded-md px-2 py-1.5", "text-sm leading-5", "bg-card! data-selected:bg-card! hover:bg-accent!", "transition-colors duration-150 ease-smooth motion-reduce:transition-none", d && "bg-primary/10! data-selected:bg-primary/10! hover:bg-primary/20!", p && "text-destructive focus:text-destructive", c === "rtl" && "text-right", e),
    ...x,
    children: [
      o && /* @__PURE__ */ (0, t.jsx)("span", {
        className: n("size-4 shrink-0", p ? "text-destructive" : "text-muted-foreground"),
        children: o
      }),
      /* @__PURE__ */ (0, t.jsx)("span", {
        className: "flex-1 font-medium text-foreground",
        children: r
      }),
      a && /* @__PURE__ */ (0, t.jsx)("span", {
        className: "font-normal text-muted-foreground",
        children: a
      }),
      i && /* @__PURE__ */ (0, t.jsx)(M, { children: i })
    ]
  });
}
var Me = ({ className: e, dir: r = "ltr", ...o }) => /* @__PURE__ */ (0, t.jsx)(X, {
  className: n(r === "rtl" && "[&_[cmdk-group-heading]]:text-right", e),
  ...o
});
function Se(e) {
  return /* @__PURE__ */ (0, t.jsx)(G, {
    className: "my-1",
    ...e
  });
}
J.displayName = "ComboboxMenu";
_e.displayName = "ComboboxRoot";
we.displayName = "ComboboxTrigger";
Ee.displayName = "ComboboxContent";
ke.displayName = "ComboboxItem";
Me.displayName = "ComboboxGroup";
Se.displayName = "ComboboxSeparator";
U.displayName = "ComboboxHeader";
M.displayName = "ComboboxShortcut";
var Te = be();
function Oe(e) {
  return {
    onValueChange: (r) => {
      e.dispatchEvent(new CustomEvent("value-change", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onOpenChange: (r) => {
      e.dispatchEvent(new CustomEvent("open-change", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function Pe(e) {
  const { _hostElement: r, ...o } = e, a = l.useMemo(() => r ? Oe(r) : {}, [r]);
  return l.createElement(J, {
    ...o,
    ...a
  });
}
var v = {
  size: "string",
  variant: "string",
  width: "string",
  options: "json",
  groups: "json",
  value: "json",
  defaultValue: "json",
  placeholder: "string",
  searchPlaceholder: "string",
  emptyText: "string",
  multiple: "boolean",
  disabled: "boolean",
  searchable: "boolean",
  trigger: "json",
  header: "json",
  dir: "string",
  triggerClassName: "string",
  contentClassName: "string",
  open: "boolean",
  defaultOpen: "boolean",
  side: "string",
  align: "string",
  maxHeight: "number"
}, Q = class extends HTMLElement {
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
    for (const o of Array.from(this.childNodes))
      o.nodeType === Node.TEXT_NODE && !o.textContent?.trim() || e.push(o);
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((o) => this._childrenContainer.appendChild(o)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = (0, Te.createRoot)(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, r, o) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(v).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, r) {
    const o = v[e] || "string";
    this._props[e] = ge(r, o), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), o = v[e] || "string";
    return H(this.getAttribute(r), o);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [o, a] of Object.entries(v)) if (o in this._props) e[o] = this._props[o];
    else {
      const i = o.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[o] = H(this.getAttribute(i), a);
    }
    const r = l.createElement(Pe, {
      ...e,
      _hostElement: this
    });
    this._root.render(r);
  }
};
for (const e of Object.keys(v)) Object.defineProperty(Q.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-combobox-menu") && customElements.define("hf-combobox-menu", Q);
export {
  Q as ComboboxMenuWC,
  Q as default
};

//# sourceMappingURL=hf-combobox-menu.js.map