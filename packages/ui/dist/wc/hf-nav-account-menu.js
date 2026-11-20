import { a as C } from "./rolldown-runtime.js";
import { i as A, n as w, t as M } from "./vendor/react.js";
import { t as k } from "./dist.js";
import { t as E } from "./createLucideIcon.js";
import { t as T } from "./chevron-right.js";
import { t as z } from "./Switch.js";
import { n as i } from "./utils.js";
import { c as O, s as v } from "./_shared.js";
import { t as P } from "./use-controllable-state.js";
import { t as S } from "./create-safe-context.js";
import { t as V } from "./Kbd.js";
import { a as L, i as $, s as g } from "./Popover2.js";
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
], I = E("log-out", H), u = /* @__PURE__ */ C(A(), 1), t = M(), [q, N] = S("NavAccountMenu");
function _({ type: e = "card", open: n, defaultOpen: o = !1, onOpenChange: r, children: s }) {
  const [c, a] = P({
    value: n,
    defaultValue: o,
    onChange: r
  }), l = u.useMemo(() => ({
    type: e,
    open: c,
    onOpenChange: a
  }), [
    e,
    c,
    a
  ]);
  return /* @__PURE__ */ (0, t.jsx)(q.Provider, {
    value: l,
    children: /* @__PURE__ */ (0, t.jsx)(L, {
      open: c,
      onOpenChange: a,
      children: /* @__PURE__ */ (0, t.jsx)("div", {
        "data-slot": "nav-account-menu",
        children: s
      })
    })
  });
}
var b = k("flex items-center gap-4 w-full text-left cursor-pointer transition-colors duration-200 ease-smooth outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none", {
  variants: { type: {
    card: "bg-surface-1 border border-border rounded-xl shadow-xs p-3 hover:bg-surface-2",
    simple: "border border-border px-2 py-3 hover:bg-surface-2 rounded-lg"
  } },
  defaultVariants: { type: "card" }
});
function F({ avatar: e, name: n, email: o, badge: r, showLogoutButton: s, onLogout: c, compact: a = !1, className: l }) {
  const { type: d, open: f } = N(), h = (j) => {
    j.stopPropagation(), c?.();
  }, m = e ? /* @__PURE__ */ (0, t.jsx)("div", {
    className: "shrink-0",
    children: e
  }) : null, x = a ? null : /* @__PURE__ */ (0, t.jsxs)("div", {
    className: "flex min-w-0 flex-1 flex-col",
    children: [/* @__PURE__ */ (0, t.jsxs)("div", {
      className: "flex min-w-0 items-center gap-2",
      children: [/* @__PURE__ */ (0, t.jsx)("span", {
        className: "min-w-0 truncate text-sm font-semibold text-foreground",
        children: n
      }), r && /* @__PURE__ */ (0, t.jsx)("span", {
        className: "shrink-0",
        children: r
      })]
    }), o && /* @__PURE__ */ (0, t.jsx)("span", {
      className: "truncate text-sm text-muted-foreground",
      children: o
    })]
  });
  return d === "simple" && s && !a ? /* @__PURE__ */ (0, t.jsxs)("div", {
    "data-slot": "nav-account-menu-trigger",
    className: i(b({ type: d }), "group/trigger", l),
    children: [/* @__PURE__ */ (0, t.jsxs)(g, {
      render: /* @__PURE__ */ (0, t.jsx)("button", {
        type: "button",
        "aria-haspopup": "true",
        className: "flex min-w-0 flex-1 items-center gap-4 text-left outline-none"
      }),
      children: [m, x]
    }), /* @__PURE__ */ (0, t.jsx)("button", {
      type: "button",
      onClick: h,
      className: "shrink-0 rounded-md p-1.5 text-text-quaternary transition-colors duration-200 ease-smooth hover:bg-muted hover:text-secondary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
      "aria-label": "Sign out",
      children: /* @__PURE__ */ (0, t.jsx)(I, { className: "size-5" })
    })]
  }) : /* @__PURE__ */ (0, t.jsxs)(g, {
    render: /* @__PURE__ */ (0, t.jsx)("button", {
      type: "button",
      "data-slot": "nav-account-menu-trigger",
      "aria-haspopup": "true",
      "aria-label": a ? `${n} account menu` : void 0,
      className: i(b({ type: d }), "group/trigger", a ? "w-auto justify-center" : "max-w-[280px]", l)
    }),
    children: [m, !a && /* @__PURE__ */ (0, t.jsxs)(t.Fragment, { children: [x, /* @__PURE__ */ (0, t.jsx)(T, { className: i("size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-smooth motion-reduce:transition-none", f ? "rotate-180" : "rtl:rotate-180") })] })]
  });
}
function D({ side: e = "right", align: n = "end", sideOffset: o = 8, children: r, className: s }) {
  return /* @__PURE__ */ (0, t.jsx)($, {
    side: e,
    align: n,
    sideOffset: o,
    "aria-label": "Account menu",
    "data-slot": "nav-account-menu-content",
    className: i("w-[300px] max-w-[calc(100vw-2rem)] p-0 gap-0 bg-popover border border-border rounded-[14px] overflow-hidden", "shadow-[0px_12px_16px_-4px_color-mix(in_srgb,var(--foreground)_8%,transparent),0px_4px_6px_-2px_color-mix(in_srgb,var(--foreground)_3%,transparent),0px_2px_2px_-1px_color-mix(in_srgb,var(--foreground)_4%,transparent)]", "data-open:animate-in data-closed:animate-out", "data-closed:fade-out-0 data-open:fade-in-0", "data-closed:zoom-out-95 data-open:zoom-in-95", "data-[side=bottom]:slide-in-from-top-2", "data-[side=left]:slide-in-from-right-2", "data-[side=right]:slide-in-from-left-2", "data-[side=top]:slide-in-from-bottom-2", "duration-200 motion-reduce:animate-none", s),
    children: /* @__PURE__ */ (0, t.jsx)("div", {
      className: "flex flex-col py-2",
      role: "menu",
      "aria-label": "Account menu",
      children: r
    })
  });
}
function R({ title: e, subtitle: n, className: o }) {
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    "data-slot": "nav-account-menu-header",
    className: i("px-6 pb-3 delight-fade-in", o),
    children: [/* @__PURE__ */ (0, t.jsx)("p", {
      className: "text-base font-semibold text-foreground",
      children: e
    }), n && (typeof n == "string" ? /* @__PURE__ */ (0, t.jsx)("p", {
      className: "mt-2 text-sm text-muted-foreground",
      children: n
    }) : /* @__PURE__ */ (0, t.jsx)("div", {
      className: "mt-2",
      children: n
    }))]
  });
}
function W({ label: e, bordered: n = !1, children: o, className: r }) {
  return /* @__PURE__ */ (0, t.jsxs)("section", {
    "data-slot": "nav-account-menu-section",
    "aria-label": e,
    className: i("flex flex-col gap-1 py-1.5", n && "border-t border-border", r),
    children: [e && /* @__PURE__ */ (0, t.jsx)("div", {
      className: "px-3 pt-1.5 pb-1",
      children: /* @__PURE__ */ (0, t.jsx)("span", {
        className: "text-xs font-semibold text-muted-foreground",
        children: e
      })
    }), o]
  });
}
function Z({ icon: e, shortcut: n, destructive: o = !1, disabled: r = !1, onSelect: s, render: c, children: a, className: l }) {
  const { onOpenChange: d } = N(), f = () => {
    r || (s?.(), d(!1));
  }, h = /* @__PURE__ */ (0, t.jsxs)("div", {
    className: "flex flex-1 gap-2 items-center overflow-hidden p-2 rounded-md transition-[background-color] duration-200 ease-smooth delight-selection-press motion-reduce:transition-none",
    children: [/* @__PURE__ */ (0, t.jsxs)("div", {
      className: "flex flex-1 gap-2 items-center min-w-0",
      children: [e && /* @__PURE__ */ (0, t.jsx)("span", {
        className: i("shrink-0 [&>svg]:size-4 transition-transform duration-200 ease-smooth group-hover/menuitem:translate-x-0.5 motion-reduce:transition-none", o ? "text-destructive" : "text-foreground"),
        children: e
      }), /* @__PURE__ */ (0, t.jsx)("span", {
        className: i("flex-1 text-sm truncate", o ? "text-destructive" : "text-secondary-foreground"),
        children: a
      })]
    }), n && /* @__PURE__ */ (0, t.jsx)(V, {
      variant: "outline",
      size: "xs",
      className: "shrink-0",
      children: n
    })]
  }), m = i("group/menuitem flex items-center px-1.5 py-0 w-full text-left cursor-pointer outline-none", "hover:[&>div]:bg-muted focus-visible:[&>div]:bg-muted", "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring", r && "pointer-events-none opacity-50", l);
  return c ? c({
    className: m,
    onClick: f,
    children: h
  }) : /* @__PURE__ */ (0, t.jsx)("button", {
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
function K({ avatar: e, name: n, email: o, selected: r = !1, onSelect: s, className: c }) {
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "nav-account-menu-account",
    className: i("flex items-center px-1.5 py-0 w-full", c),
    children: /* @__PURE__ */ (0, t.jsxs)("button", {
      type: "button",
      role: "menuitemradio",
      "aria-checked": r,
      "aria-label": `Switch to ${n} (${o})`,
      className: i("relative flex flex-1 gap-2 items-center overflow-hidden px-2 py-1.5 rounded-md cursor-pointer outline-none", "hover:bg-muted focus-visible:bg-muted", "transition-colors duration-200 ease-smooth motion-reduce:transition-none", "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring", "text-left", r && "bg-surface-2"),
      onClick: s,
      children: [
        e && /* @__PURE__ */ (0, t.jsx)("div", {
          className: "shrink-0",
          children: e
        }),
        /* @__PURE__ */ (0, t.jsxs)("div", {
          className: "flex flex-col min-w-0 flex-1",
          children: [/* @__PURE__ */ (0, t.jsx)("span", {
            className: "text-sm font-semibold text-foreground truncate",
            children: n
          }), /* @__PURE__ */ (0, t.jsx)("span", {
            className: "text-sm text-muted-foreground truncate",
            children: o
          })]
        }),
        /* @__PURE__ */ (0, t.jsx)("div", {
          "aria-hidden": "true",
          className: i("size-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors duration-200 ease-smooth motion-reduce:transition-none", r ? "bg-primary border-primary" : "border-border bg-transparent"),
          children: r && /* @__PURE__ */ (0, t.jsx)("div", { className: "size-1.5 rounded-full bg-primary-foreground delight-check-bounce" })
        })
      ]
    })
  });
}
function X({ className: e }) {
  return /* @__PURE__ */ (0, t.jsx)("hr", {
    "data-slot": "nav-account-menu-separator",
    className: i("h-px border-0 bg-border mx-5", e)
  });
}
function B({ children: e, className: n }) {
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "nav-account-menu-footer",
    className: i("flex items-center justify-center px-5 pt-4", n),
    children: e
  });
}
function G({ variant: e = "theme-gradient", size: n = "sm", checked: o, onCheckedChange: r, label: s, className: c }) {
  const a = u.useId(), l = s ? `${a}-label` : void 0;
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "nav-account-menu-theme-switch",
    className: i("flex items-center px-1.5 py-0", c),
    children: /* @__PURE__ */ (0, t.jsxs)("div", {
      className: "flex items-center gap-2.5 p-2",
      children: [/* @__PURE__ */ (0, t.jsx)(z, {
        id: a,
        variant: e,
        size: n,
        checked: o,
        onCheckedChange: r,
        "aria-labelledby": l,
        "aria-label": s ? void 0 : "Theme selector"
      }), s && /* @__PURE__ */ (0, t.jsx)("label", {
        htmlFor: a,
        id: l,
        className: "cursor-pointer text-sm text-secondary-foreground",
        children: s
      })]
    })
  });
}
_.displayName = "NavAccountMenu";
F.displayName = "NavAccountMenuTrigger";
D.displayName = "NavAccountMenuContent";
R.displayName = "NavAccountMenuHeader";
W.displayName = "NavAccountMenuSection";
Z.displayName = "NavAccountMenuItem";
K.displayName = "NavAccountMenuAccount";
X.displayName = "NavAccountMenuSeparator";
B.displayName = "NavAccountMenuFooter";
G.displayName = "NavAccountMenuThemeSwitch";
var J = w();
function Q(e) {
  return { onOpenChange: (n) => {
    e.dispatchEvent(new CustomEvent("open-change", {
      detail: n,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function U(e) {
  const { _hostElement: n, ...o } = e, r = u.useMemo(() => n ? Q(n) : {}, [n]);
  return u.createElement(_, {
    ...o,
    ...r
  });
}
var p = {
  type: "string",
  open: "boolean",
  defaultOpen: "boolean"
}, y = class extends HTMLElement {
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
    const n = document.createElement("div");
    for (n.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((o) => this._childrenContainer.appendChild(o)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(n), this._root = (0, J.createRoot)(n), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, n, o) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(p).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, n) {
    const o = p[e] || "string";
    this._props[e] = O(n, o), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const n = e.replace(/([A-Z])/g, "-$1").toLowerCase(), o = p[e] || "string";
    return v(this.getAttribute(n), o);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [o, r] of Object.entries(p)) if (o in this._props) e[o] = this._props[o];
    else {
      const s = o.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[o] = v(this.getAttribute(s), r);
    }
    const n = u.createElement(U, {
      ...e,
      _hostElement: this
    }, u.createElement("span", {
      ref: (o) => {
        o && this._childrenContainer && o.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(n);
  }
};
for (const e of Object.keys(p)) Object.defineProperty(y.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(n) {
    this._setProp(e, n);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-nav-account-menu") && customElements.define("hf-nav-account-menu", y);
export {
  y as NavAccountMenuWC,
  y as default
};

//# sourceMappingURL=hf-nav-account-menu.js.map