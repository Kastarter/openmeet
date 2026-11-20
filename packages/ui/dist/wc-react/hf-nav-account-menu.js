import { t as M } from "./dist.js";
import { t as k } from "./createLucideIcon.js";
import { t as E } from "./chevron-right.js";
import { t as T } from "./Switch.js";
import { c as z, f as s, s as x } from "./_shared.js";
import { t as O } from "./use-controllable-state.js";
import { t as P } from "./create-safe-context.js";
import { t as S } from "./Kbd.js";
import { a as j, i as $, s as b } from "./Popover2.js";
import * as y from "react";
import v from "react";
import { createRoot as V } from "react-dom/client";
import { Fragment as L, jsx as o, jsxs as c } from "react/jsx-runtime";
var H = [
  ["path", {
    d: "m16 17 5-5-5-5",
    key: "1bji2h"
  }],
  ["path", {
    d: "M21 12H9",
    key: "dn1m92"
  }],
  ["path", {
    d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",
    key: "1uf3rs"
  }]
], I = k("log-out", H), [F, _] = P("NavAccountMenu");
function C({ type: e = "card", open: t, defaultOpen: n = !1, onOpenChange: r, children: a }) {
  const [l, i] = O({
    value: t,
    defaultValue: n,
    onChange: r
  }), u = y.useMemo(() => ({
    type: e,
    open: l,
    onOpenChange: i
  }), [
    e,
    l,
    i
  ]);
  return /* @__PURE__ */ o(F.Provider, {
    value: u,
    children: /* @__PURE__ */ o(j, {
      open: l,
      onOpenChange: i,
      children: /* @__PURE__ */ o("div", {
        "data-slot": "nav-account-menu",
        children: a
      })
    })
  });
}
var N = M("flex items-center gap-4 w-full text-left cursor-pointer transition-colors duration-200 ease-smooth outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none", {
  variants: { type: {
    card: "bg-surface-1 border border-border rounded-xl shadow-xs p-3 hover:bg-surface-2",
    simple: "border border-border px-2 py-3 hover:bg-surface-2 rounded-lg"
  } },
  defaultVariants: { type: "card" }
});
function R({ avatar: e, name: t, email: n, badge: r, showLogoutButton: a, onLogout: l, compact: i = !1, className: u }) {
  const { type: d, open: f } = _(), h = (w) => {
    w.stopPropagation(), l?.();
  }, m = e ? /* @__PURE__ */ o("div", {
    className: "shrink-0",
    children: e
  }) : null, g = i ? null : /* @__PURE__ */ c("div", {
    className: "flex min-w-0 flex-1 flex-col",
    children: [/* @__PURE__ */ c("div", {
      className: "flex min-w-0 items-center gap-2",
      children: [/* @__PURE__ */ o("span", {
        className: "min-w-0 truncate text-sm font-semibold text-foreground",
        children: t
      }), r && /* @__PURE__ */ o("span", {
        className: "shrink-0",
        children: r
      })]
    }), n && /* @__PURE__ */ o("span", {
      className: "truncate text-sm text-muted-foreground",
      children: n
    })]
  });
  return d === "simple" && a && !i ? /* @__PURE__ */ c("div", {
    "data-slot": "nav-account-menu-trigger",
    className: s(N({ type: d }), "group/trigger", u),
    children: [/* @__PURE__ */ c(b, {
      render: /* @__PURE__ */ o("button", {
        type: "button",
        "aria-haspopup": "true",
        className: "flex min-w-0 flex-1 items-center gap-4 text-left outline-none"
      }),
      children: [m, g]
    }), /* @__PURE__ */ o("button", {
      type: "button",
      onClick: h,
      className: "shrink-0 rounded-md p-1.5 text-text-quaternary transition-colors duration-200 ease-smooth hover:bg-muted hover:text-secondary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
      "aria-label": "Sign out",
      children: /* @__PURE__ */ o(I, { className: "size-5" })
    })]
  }) : /* @__PURE__ */ c(b, {
    render: /* @__PURE__ */ o("button", {
      type: "button",
      "data-slot": "nav-account-menu-trigger",
      "aria-haspopup": "true",
      "aria-label": i ? `${t} account menu` : void 0,
      className: s(N({ type: d }), "group/trigger", i ? "w-auto justify-center" : "max-w-[280px]", u)
    }),
    children: [m, !i && /* @__PURE__ */ c(L, { children: [g, /* @__PURE__ */ o(E, { className: s("size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-smooth motion-reduce:transition-none", f ? "rotate-180" : "rtl:rotate-180") })] })]
  });
}
function D({ side: e = "right", align: t = "end", sideOffset: n = 8, children: r, className: a }) {
  return /* @__PURE__ */ o($, {
    side: e,
    align: t,
    sideOffset: n,
    "aria-label": "Account menu",
    "data-slot": "nav-account-menu-content",
    className: s("w-[300px] max-w-[calc(100vw-2rem)] p-0 gap-0 bg-popover border border-border rounded-[14px] overflow-hidden", "shadow-[0px_12px_16px_-4px_color-mix(in_srgb,var(--foreground)_8%,transparent),0px_4px_6px_-2px_color-mix(in_srgb,var(--foreground)_3%,transparent),0px_2px_2px_-1px_color-mix(in_srgb,var(--foreground)_4%,transparent)]", "data-open:animate-in data-closed:animate-out", "data-closed:fade-out-0 data-open:fade-in-0", "data-closed:zoom-out-95 data-open:zoom-in-95", "data-[side=bottom]:slide-in-from-top-2", "data-[side=left]:slide-in-from-right-2", "data-[side=right]:slide-in-from-left-2", "data-[side=top]:slide-in-from-bottom-2", "duration-200 motion-reduce:animate-none", a),
    children: /* @__PURE__ */ o("div", {
      className: "flex flex-col py-2",
      role: "menu",
      "aria-label": "Account menu",
      children: r
    })
  });
}
function W({ title: e, subtitle: t, className: n }) {
  return /* @__PURE__ */ c("div", {
    "data-slot": "nav-account-menu-header",
    className: s("px-6 pb-3 delight-fade-in", n),
    children: [/* @__PURE__ */ o("p", {
      className: "text-base font-semibold text-foreground",
      children: e
    }), t && (typeof t == "string" ? /* @__PURE__ */ o("p", {
      className: "mt-2 text-sm text-muted-foreground",
      children: t
    }) : /* @__PURE__ */ o("div", {
      className: "mt-2",
      children: t
    }))]
  });
}
function Z({ label: e, bordered: t = !1, children: n, className: r }) {
  return /* @__PURE__ */ c("section", {
    "data-slot": "nav-account-menu-section",
    "aria-label": e,
    className: s("flex flex-col gap-1 py-1.5", t && "border-t border-border", r),
    children: [e && /* @__PURE__ */ o("div", {
      className: "px-3 pt-1.5 pb-1",
      children: /* @__PURE__ */ o("span", {
        className: "text-xs font-semibold text-muted-foreground",
        children: e
      })
    }), n]
  });
}
function q({ icon: e, shortcut: t, destructive: n = !1, disabled: r = !1, onSelect: a, render: l, children: i, className: u }) {
  const { onOpenChange: d } = _(), f = () => {
    r || (a?.(), d(!1));
  }, h = /* @__PURE__ */ c("div", {
    className: "flex flex-1 gap-2 items-center overflow-hidden p-2 rounded-md transition-[background-color] duration-200 ease-smooth delight-selection-press motion-reduce:transition-none",
    children: [/* @__PURE__ */ c("div", {
      className: "flex flex-1 gap-2 items-center min-w-0",
      children: [e && /* @__PURE__ */ o("span", {
        className: s("shrink-0 [&>svg]:size-4 transition-transform duration-200 ease-smooth group-hover/menuitem:translate-x-0.5 motion-reduce:transition-none", n ? "text-destructive" : "text-foreground"),
        children: e
      }), /* @__PURE__ */ o("span", {
        className: s("flex-1 text-sm truncate", n ? "text-destructive" : "text-secondary-foreground"),
        children: i
      })]
    }), t && /* @__PURE__ */ o(S, {
      variant: "outline",
      size: "xs",
      className: "shrink-0",
      children: t
    })]
  }), m = s("group/menuitem flex items-center px-1.5 py-0 w-full text-left cursor-pointer outline-none", "hover:[&>div]:bg-muted focus-visible:[&>div]:bg-muted", "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring", r && "pointer-events-none opacity-50", u);
  return l ? l({
    className: m,
    onClick: f,
    children: h
  }) : /* @__PURE__ */ o("button", {
    type: "button",
    role: "menuitem",
    "data-slot": "nav-account-menu-item",
    className: m,
    onClick: f,
    disabled: r,
    "aria-disabled": r || void 0,
    children: h
  });
}
function K({ avatar: e, name: t, email: n, selected: r = !1, onSelect: a, className: l }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "nav-account-menu-account",
    className: s("flex items-center px-1.5 py-0 w-full", l),
    children: /* @__PURE__ */ c("button", {
      type: "button",
      role: "menuitemradio",
      "aria-checked": r,
      "aria-label": `Switch to ${t} (${n})`,
      className: s("relative flex flex-1 gap-2 items-center overflow-hidden px-2 py-1.5 rounded-md cursor-pointer outline-none", "hover:bg-muted focus-visible:bg-muted", "transition-colors duration-200 ease-smooth motion-reduce:transition-none", "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring", "text-left", r && "bg-surface-2"),
      onClick: a,
      children: [
        e && /* @__PURE__ */ o("div", {
          className: "shrink-0",
          children: e
        }),
        /* @__PURE__ */ c("div", {
          className: "flex flex-col min-w-0 flex-1",
          children: [/* @__PURE__ */ o("span", {
            className: "text-sm font-semibold text-foreground truncate",
            children: t
          }), /* @__PURE__ */ o("span", {
            className: "text-sm text-muted-foreground truncate",
            children: n
          })]
        }),
        /* @__PURE__ */ o("div", {
          "aria-hidden": "true",
          className: s("size-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors duration-200 ease-smooth motion-reduce:transition-none", r ? "bg-primary border-primary" : "border-border bg-transparent"),
          children: r && /* @__PURE__ */ o("div", { className: "size-1.5 rounded-full bg-primary-foreground delight-check-bounce" })
        })
      ]
    })
  });
}
function X({ className: e }) {
  return /* @__PURE__ */ o("hr", {
    "data-slot": "nav-account-menu-separator",
    className: s("h-px border-0 bg-border mx-5", e)
  });
}
function B({ children: e, className: t }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "nav-account-menu-footer",
    className: s("flex items-center justify-center px-5 pt-4", t),
    children: e
  });
}
function G({ variant: e = "theme-gradient", size: t = "sm", checked: n, onCheckedChange: r, label: a, className: l }) {
  const i = y.useId(), u = a ? `${i}-label` : void 0;
  return /* @__PURE__ */ o("div", {
    "data-slot": "nav-account-menu-theme-switch",
    className: s("flex items-center px-1.5 py-0", l),
    children: /* @__PURE__ */ c("div", {
      className: "flex items-center gap-2.5 p-2",
      children: [/* @__PURE__ */ o(T, {
        id: i,
        variant: e,
        size: t,
        checked: n,
        onCheckedChange: r,
        "aria-labelledby": u,
        "aria-label": a ? void 0 : "Theme selector"
      }), a && /* @__PURE__ */ o("label", {
        htmlFor: i,
        id: u,
        className: "cursor-pointer text-sm text-secondary-foreground",
        children: a
      })]
    })
  });
}
C.displayName = "NavAccountMenu";
R.displayName = "NavAccountMenuTrigger";
D.displayName = "NavAccountMenuContent";
W.displayName = "NavAccountMenuHeader";
Z.displayName = "NavAccountMenuSection";
q.displayName = "NavAccountMenuItem";
K.displayName = "NavAccountMenuAccount";
X.displayName = "NavAccountMenuSeparator";
B.displayName = "NavAccountMenuFooter";
G.displayName = "NavAccountMenuThemeSwitch";
function J(e) {
  return { onOpenChange: (t) => {
    e.dispatchEvent(new CustomEvent("open-change", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function Q(e) {
  const { _hostElement: t, ...n } = e, r = v.useMemo(() => t ? J(t) : {}, [t]);
  return v.createElement(C, {
    ...n,
    ...r
  });
}
var p = {
  type: "string",
  open: "boolean",
  defaultOpen: "boolean"
}, A = class extends HTMLElement {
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
    for (const n of Array.from(this.childNodes))
      n.nodeType === Node.TEXT_NODE && !n.textContent?.trim() || e.push(n);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((n) => this._childrenContainer.appendChild(n)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = V(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, n) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(p).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const n = p[e] || "string";
    this._props[e] = z(t, n), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), n = p[e] || "string";
    return x(this.getAttribute(t), n);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [n, r] of Object.entries(p)) if (n in this._props) e[n] = this._props[n];
    else {
      const a = n.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[n] = x(this.getAttribute(a), r);
    }
    const t = v.createElement(Q, {
      ...e,
      _hostElement: this
    }, v.createElement("span", {
      ref: (n) => {
        n && this._childrenContainer && n.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(t);
  }
};
for (const e of Object.keys(p)) Object.defineProperty(A.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-nav-account-menu") && customElements.define("hf-nav-account-menu", A);
export {
  A as NavAccountMenuWC,
  A as default
};

//# sourceMappingURL=hf-nav-account-menu.js.map