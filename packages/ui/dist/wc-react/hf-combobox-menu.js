import { t as S } from "./dist.js";
import { t as he } from "./chevron-down.js";
import { c as xe, f as s, s as L } from "./_shared.js";
import { n as R, r as F, t as $ } from "./popover.js";
import { t as fe } from "./Kbd.js";
import { a as D, c as G, i as B, n as X, o as Z, r as W, s as K } from "./command.js";
import * as m from "react";
import M from "react";
import { createRoot as ge } from "react-dom/client";
import { Fragment as ve, jsx as o, jsxs as l } from "react/jsx-runtime";
var U = 256;
function Ce(e) {
  return Number.isFinite(e) && e >= 0 ? e : U;
}
var ye = S("inline-flex items-center justify-between gap-2 whitespace-nowrap", {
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
}), Ne = S("", {
  variants: { width: {
    auto: "w-auto min-w-[200px]",
    sm: "w-[200px]",
    md: "w-[248px]",
    lg: "w-[320px]",
    full: "w-[var(--transform-origin-x)]"
  } },
  defaultVariants: { width: "auto" }
}), $e = S("relative flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm outline-none select-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50", {
  variants: { variant: {
    default: "text-foreground data-[selected=true]:bg-muted data-[selected=true]:text-foreground",
    destructive: "text-destructive data-[selected=true]:bg-destructive/10 data-[selected=true]:text-destructive"
  } },
  defaultVariants: { variant: "default" }
}), q = "gap-0 overflow-hidden rounded-xl border-0 p-0 shadow-none ring-0", J = { boxShadow: "inset 0 0 0 0.5px var(--input, rgba(0, 0, 0, 0.12)), 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)" };
function Q({ avatar: e, title: t, subtitle: r, children: n, className: i, ...d }) {
  return n ? /* @__PURE__ */ o("div", {
    "data-slot": "combobox-header",
    className: s("border-b border-border px-4 py-3", i),
    ...d,
    children: n
  }) : /* @__PURE__ */ o("div", {
    "data-slot": "combobox-header",
    className: s("border-b border-border px-4 py-3", i),
    ...d,
    children: /* @__PURE__ */ l("div", {
      className: "flex items-center gap-3",
      children: [e, /* @__PURE__ */ l("div", {
        className: "flex min-w-0 flex-col",
        children: [t && /* @__PURE__ */ o("span", {
          className: "truncate text-sm font-semibold text-foreground",
          children: t
        }), r && /* @__PURE__ */ o("span", {
          className: "truncate text-sm text-muted-foreground",
          children: r
        })]
      })]
    })
  });
}
function j({ className: e, children: t, ...r }) {
  return /* @__PURE__ */ o(fe, {
    variant: "outline",
    size: "xs",
    className: s("ms-auto", e),
    ...r,
    children: t
  });
}
function _e({ groups: e, options: t, optionRenderer: r }) {
  return e.length > 0 ? e.map((n, i) => /* @__PURE__ */ l(m.Fragment, { children: [
    n.label && /* @__PURE__ */ o(W, {
      heading: n.label,
      children: n.options.map(r)
    }),
    !n.label && n.options.map(r),
    i < e.length - 1 && /* @__PURE__ */ o(G, { className: "my-1" })
  ] }, n.label)) : t.map(r);
}
function Y({ options: e = [], groups: t = [], value: r, defaultValue: n, onValueChange: i, placeholder: d = "Select an option...", searchPlaceholder: b = "Search...", emptyText: c = "No results found.", multiple: h = !1, disabled: w = !1, searchable: x = !0, trigger: y, header: f, dir: E = "ltr", size: te, variant: O, width: re, triggerClassName: oe, contentClassName: ae, open: P, defaultOpen: ne = !1, onOpenChange: z, side: se = "bottom", align: N = "start", maxHeight: ie = U }) {
  const [le, de] = m.useState(ne), [ce, A] = m.useState(n), k = P !== void 0, _ = r !== void 0, V = k ? P : le, g = _ ? r : ce, me = Ce(ie), T = m.useCallback((a) => {
    k || de(a), z?.(a);
  }, [k, z]), u = m.useMemo(() => g ? Array.isArray(g) ? g : [g] : [], [g]), H = m.useMemo(() => t.length > 0 ? t.flatMap((a) => a.options) : e, [e, t]), I = m.useMemo(() => u.map((a) => H.find((p) => p.value === a)?.label).filter(Boolean).join(", "), [u, H]), ue = m.useCallback((a) => {
    if (h) {
      const p = u.includes(a) ? u.filter((be) => be !== a) : [...u, a];
      _ || A(p), i?.(p);
    } else
      _ || A(a), i?.(a), T(!1);
  }, [
    h,
    u,
    _,
    i,
    T
  ]), v = E === "rtl", pe = (a) => {
    const p = u.includes(a.value);
    return /* @__PURE__ */ l(D, {
      value: a.value,
      onSelect: () => ue(a.value),
      disabled: a.disabled,
      "data-checked": p,
      className: s("mx-1.5 my-px cursor-pointer", "flex items-center gap-2 overflow-hidden rounded-md px-2 py-1.5", "text-sm leading-5", "bg-card! data-selected:bg-card! hover:bg-accent!", "transition-colors duration-150 ease-smooth motion-reduce:transition-none", p && "bg-primary/10! data-selected:bg-primary/10! hover:bg-primary/20!", a.disabled && "text-muted-foreground", v && "text-right"),
      dir: E,
      children: [
        a.icon && /* @__PURE__ */ o("span", {
          className: s("size-4 shrink-0 text-muted-foreground", a.disabled && "opacity-50"),
          children: a.icon
        }),
        /* @__PURE__ */ l("div", {
          className: "flex flex-1 items-center gap-2",
          children: [/* @__PURE__ */ o("span", {
            className: "font-medium text-foreground",
            children: a.label
          }), a.subtitle && /* @__PURE__ */ o("span", {
            className: "font-normal text-secondary-foreground",
            children: a.subtitle
          })]
        }),
        a.description && /* @__PURE__ */ o("span", {
          className: "text-xs text-muted-foreground",
          children: a.description
        }),
        a.shortcut && /* @__PURE__ */ o(j, { children: a.shortcut })
      ]
    }, a.value);
  };
  return /* @__PURE__ */ l($, {
    open: V,
    onOpenChange: T,
    children: [/* @__PURE__ */ o(F, {
      "data-slot": "combobox-trigger",
      disabled: w,
      className: s(!y && ye({
        size: te,
        variant: O
      }), !y && "rounded-xl font-medium", oe),
      render: y,
      children: !y && /* @__PURE__ */ l(ve, { children: [/* @__PURE__ */ o("span", {
        className: s("truncate", !I && "text-muted-foreground"),
        children: I || d
      }), /* @__PURE__ */ o(he, { className: s("size-5 shrink-0 transition-transform duration-200 ease-smooth motion-reduce:transition-none", O === "primary" ? "opacity-100" : "opacity-50", V && "rotate-180") })] })
    }), /* @__PURE__ */ l(R, {
      "data-slot": "combobox-content",
      side: se,
      align: v ? N === "start" ? "end" : N === "end" ? "start" : N : N,
      className: s(q, Ne({ width: re }), ae),
      style: J,
      children: [f && /* @__PURE__ */ o(Q, {
        avatar: f.avatar,
        title: f.title,
        subtitle: f.subtitle,
        children: f.children
      }), /* @__PURE__ */ l(K, {
        dir: E,
        className: s(v && "[&_[cmdk-input-wrapper]]:flex-row-reverse"),
        children: [x && /* @__PURE__ */ o(B, {
          placeholder: b,
          className: s(v && "text-right")
        }), /* @__PURE__ */ l(Z, {
          style: { maxHeight: me },
          className: "py-1",
          children: [/* @__PURE__ */ o(X, {
            className: s(v && "text-right"),
            children: c
          }), /* @__PURE__ */ o(_e, {
            groups: t,
            options: e,
            optionRenderer: pe
          })]
        })]
      })]
    })]
  });
}
function we({ children: e, open: t, onOpenChange: r, defaultOpen: n = !1 }) {
  return /* @__PURE__ */ o($, {
    open: t,
    onOpenChange: r,
    defaultOpen: n,
    children: e
  });
}
function Ee({ className: e, children: t, ...r }) {
  return /* @__PURE__ */ o(F, {
    "data-slot": "combobox-trigger",
    className: e,
    ...r,
    children: t
  });
}
function ke({ className: e, children: t, dir: r = "ltr", searchable: n = !0, searchPlaceholder: i = "Search...", emptyText: d = "No results found.", side: b = "bottom", align: c = "start", style: h, ...w }) {
  const x = r === "rtl";
  return /* @__PURE__ */ o(R, {
    "data-slot": "combobox-content",
    side: b,
    align: x ? c === "start" ? "end" : c === "end" ? "start" : c : c,
    className: s("w-[248px]", q, e),
    style: {
      ...J,
      ...h
    },
    ...w,
    children: /* @__PURE__ */ l(K, {
      dir: r,
      className: s(x && "[&_[cmdk-input-wrapper]]:flex-row-reverse"),
      children: [n && /* @__PURE__ */ o(B, {
        placeholder: i,
        className: s(x && "text-right")
      }), /* @__PURE__ */ l(Z, { children: [/* @__PURE__ */ o(X, {
        className: s(x && "text-right"),
        children: d
      }), t] })]
    })
  });
}
function Te({ className: e, children: t, icon: r, subtitle: n, shortcut: i, selected: d, destructive: b = !1, dir: c = "ltr", ...h }) {
  return /* @__PURE__ */ l(D, {
    "data-slot": "combobox-item",
    "data-checked": d,
    dir: c,
    className: s("mx-1.5 my-px cursor-pointer", "flex items-center gap-2 overflow-hidden rounded-md px-2 py-1.5", "text-sm leading-5", "bg-card! data-selected:bg-card! hover:bg-accent!", "transition-colors duration-150 ease-smooth motion-reduce:transition-none", d && "bg-primary/10! data-selected:bg-primary/10! hover:bg-primary/20!", b && "text-destructive focus:text-destructive", c === "rtl" && "text-right", e),
    ...h,
    children: [
      r && /* @__PURE__ */ o("span", {
        className: s("size-4 shrink-0", b ? "text-destructive" : "text-muted-foreground"),
        children: r
      }),
      /* @__PURE__ */ o("span", {
        className: "flex-1 font-medium text-foreground",
        children: t
      }),
      n && /* @__PURE__ */ o("span", {
        className: "font-normal text-muted-foreground",
        children: n
      }),
      i && /* @__PURE__ */ o(j, { children: i })
    ]
  });
}
var Me = ({ className: e, dir: t = "ltr", ...r }) => /* @__PURE__ */ o(W, {
  className: s(t === "rtl" && "[&_[cmdk-group-heading]]:text-right", e),
  ...r
});
function Se(e) {
  return /* @__PURE__ */ o(G, {
    className: "my-1",
    ...e
  });
}
Y.displayName = "ComboboxMenu";
we.displayName = "ComboboxRoot";
Ee.displayName = "ComboboxTrigger";
ke.displayName = "ComboboxContent";
Te.displayName = "ComboboxItem";
Me.displayName = "ComboboxGroup";
Se.displayName = "ComboboxSeparator";
Q.displayName = "ComboboxHeader";
j.displayName = "ComboboxShortcut";
function je(e) {
  return {
    onValueChange: (t) => {
      e.dispatchEvent(new CustomEvent("value-change", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onOpenChange: (t) => {
      e.dispatchEvent(new CustomEvent("open-change", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function Oe(e) {
  const { _hostElement: t, ...r } = e, n = M.useMemo(() => t ? je(t) : {}, [t]);
  return M.createElement(Y, {
    ...r,
    ...n
  });
}
var C = {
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
}, ee = class extends HTMLElement {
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
    this.appendChild(t), this._root = ge(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(C).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = C[e] || "string";
    this._props[e] = xe(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = C[e] || "string";
    return L(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [r, n] of Object.entries(C)) if (r in this._props) e[r] = this._props[r];
    else {
      const i = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = L(this.getAttribute(i), n);
    }
    const t = M.createElement(Oe, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(C)) Object.defineProperty(ee.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-combobox-menu") && customElements.define("hf-combobox-menu", ee);
export {
  ee as ComboboxMenuWC,
  ee as default
};

//# sourceMappingURL=hf-combobox-menu.js.map