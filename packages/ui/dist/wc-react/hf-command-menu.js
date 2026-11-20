import { t as R } from "./createLucideIcon.js";
import { t as $ } from "./arrow-down.js";
import { t as V } from "./arrow-up.js";
import { t as W } from "./search.js";
import { t as Z } from "./settings.js";
import { t as X } from "./Avatar.js";
import { n as K, t as J } from "./Button.js";
import { c as Q, f as l, s as T } from "./_shared.js";
import { t as L } from "./Kbd.js";
import { a as Y, c as ee, i as te, n as ae, o as re, r as ne, s as oe, t as se } from "./command.js";
import * as E from "react";
import w from "react";
import { createRoot as ie } from "react-dom/client";
import { jsx as a, jsxs as s } from "react/jsx-runtime";
var le = [["path", {
  d: "M20 4v7a4 4 0 0 1-4 4H4",
  key: "6o5b7l"
}], ["path", {
  d: "m9 10-5 5 5 5",
  key: "1kshq7"
}]], ce = R("corner-down-left", le), k = 336, H = "Type a command or search...", de = "w-full max-w-[508px] overflow-hidden rounded-xl border border-input bg-background shadow-lg";
function me(e) {
  return Number.isFinite(e) && e >= 0 ? e : k;
}
function j() {
  const [e, t] = E.useState("⌘/");
  return E.useEffect(() => {
    /Mac|iPhone|iPad/i.test(navigator.userAgent) || t("Ctrl /");
  }, []), e;
}
function S({ children: e, className: t }) {
  return /* @__PURE__ */ a(L, {
    variant: "solid",
    size: "sm",
    className: l("shadow-xs", t),
    children: e
  });
}
S.displayName = "CommandMenu.ShortcutBadge";
function v({ children: e, className: t }) {
  return /* @__PURE__ */ a(L, {
    variant: "footer",
    size: "sm",
    className: l("p-1.5", t),
    children: e
  });
}
v.displayName = "CommandMenu.FooterNavIcon";
function F({ children: e, className: t }) {
  return /* @__PURE__ */ a("span", {
    className: l("text-sm font-semibold text-text-quaternary", t),
    children: e
  });
}
F.displayName = "CommandMenu.FooterNavText";
var ue = [
  {
    keys: /* @__PURE__ */ s("div", {
      className: "flex items-center gap-1",
      children: [/* @__PURE__ */ a(v, { children: /* @__PURE__ */ a(V, { className: "size-2.5 text-text-quaternary" }) }), /* @__PURE__ */ a(v, { children: /* @__PURE__ */ a($, { className: "size-2.5 text-text-quaternary" }) })]
    }),
    label: "to navigate"
  },
  {
    keys: /* @__PURE__ */ a(v, { children: /* @__PURE__ */ a(ce, { className: "size-2.5 text-text-quaternary" }) }),
    label: "to select"
  },
  {
    keys: /* @__PURE__ */ a(v, {
      className: "px-1.5 py-1",
      children: /* @__PURE__ */ a("span", {
        className: "text-xs font-semibold text-text-quaternary",
        children: "esc"
      })
    }),
    label: "to close"
  }
];
function O({ hints: e = ue, showSettingsButton: t = !1, onSettingsClick: r, className: n }) {
  return /* @__PURE__ */ s("div", {
    "data-slot": "command-menu-footer",
    className: l("flex items-center gap-3 border-t border-border bg-card/80 py-2 pe-2 ps-[18px] supports-backdrop-filter:backdrop-blur", n),
    children: [/* @__PURE__ */ a("div", {
      className: "hidden flex-1 items-start gap-4 [@media(hover:hover)]:flex",
      children: e.map((o) => /* @__PURE__ */ s("div", {
        className: "flex items-center gap-2",
        children: [o.keys, /* @__PURE__ */ a(F, { children: o.label })]
      }, o.label))
    }), t && /* @__PURE__ */ a(J, {
      appearance: "ghost",
      variant: "secondary",
      size: "icon",
      className: "group ms-auto rounded-full bg-muted",
      onClick: r,
      "aria-label": "Settings",
      children: /* @__PURE__ */ a(Z, { className: "size-5 text-muted-foreground transition-transform duration-300 ease-out group-hover:rotate-90 motion-reduce:transition-none" })
    })]
  });
}
O.displayName = "CommandMenu.Footer";
function P({ option: e, onSelect: t, className: r, ...n }) {
  return /* @__PURE__ */ s(Y, {
    value: e.id,
    disabled: e.disabled,
    showCheckIndicator: !1,
    onSelect: () => t?.(e.id, e),
    className: l("flex cursor-pointer items-center gap-2 transition-colors duration-150 motion-reduce:transition-none", r),
    ...n,
    children: [
      e.avatar && /* @__PURE__ */ a(X, {
        src: e.avatar.src,
        fallback: e.avatar.fallback || e.label.charAt(0),
        size: "sm",
        className: "size-6 shrink-0"
      }),
      e.icon && !e.avatar && /* @__PURE__ */ a("span", {
        className: "flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4",
        children: e.icon
      }),
      /* @__PURE__ */ s("div", {
        className: "flex min-w-0 flex-1 items-center gap-2 text-sm leading-5",
        children: [/* @__PURE__ */ a("span", {
          className: "min-w-0 truncate font-normal text-foreground",
          children: e.label
        }), e.subtitle && /* @__PURE__ */ a("span", {
          className: "min-w-0 truncate font-normal text-muted-foreground",
          children: e.subtitle
        })]
      }),
      e.shortcut && /* @__PURE__ */ a(S, {
        className: "transition-colors duration-150 group-data-[selected=true]/command-item:bg-primary/10 group-data-[selected=true]/command-item:text-primary",
        children: e.shortcut
      })
    ]
  });
}
P.displayName = "CommandMenu.Item";
function D({ children: e, className: t, ...r }) {
  return /* @__PURE__ */ a("h3", {
    "data-slot": "command-menu-group-header",
    className: l("px-2 py-1.5 text-xs font-medium text-muted-foreground", t),
    ...r,
    children: e
  });
}
D.displayName = "CommandMenu.GroupHeader";
function I({ group: e, optionRenderer: t }) {
  const r = E.useId();
  return /* @__PURE__ */ s(ne, {
    "aria-labelledby": r,
    className: "px-2 py-1",
    children: [/* @__PURE__ */ a(D, {
      id: r,
      children: e.label
    }), /* @__PURE__ */ a("div", {
      className: "flex flex-col",
      children: e.options.map(t)
    })]
  });
}
I.displayName = "CommandMenu.GroupSection";
function pe({ children: e, groups: t, options: r, optionRenderer: n }) {
  return e || (t.length > 0 ? t.map((o, i) => /* @__PURE__ */ s(E.Fragment, { children: [i > 0 && /* @__PURE__ */ a(ee, { className: "mx-0" }), /* @__PURE__ */ a(I, {
    group: o,
    optionRenderer: n
  })] }, o.id)) : /* @__PURE__ */ a("div", {
    className: "flex flex-col p-2",
    children: r.map(n)
  }));
}
function A({ children: e, groups: t, options: r, onSelect: n, onClose: o, placeholder: i, emptyText: m, emptyState: u, showShortcut: p, shortcutText: h, showFooter: f, footerHints: b, showSettingsButton: C, onSettingsClick: x, maxHeight: g, filter: N }) {
  const y = me(g);
  return /* @__PURE__ */ s(oe, {
    filter: N,
    className: "rounded-none border-0 shadow-none",
    "data-slot": "command-menu",
    children: [
      /* @__PURE__ */ a("search", {
        "aria-label": "Command menu search",
        className: "block border-b border-input bg-background",
        children: /* @__PURE__ */ a(te, { render: ({ clearSearch: c, value: d, ...G }) => {
          const z = typeof o == "function", U = () => {
            if (d) {
              c();
              return;
            }
            o?.();
          };
          return /* @__PURE__ */ s("div", {
            "data-slot": "command-menu-input",
            "cmdk-input-wrapper": "",
            className: "flex h-11 items-center gap-2 px-3",
            children: [
              /* @__PURE__ */ a(W, {
                className: "size-4 shrink-0 text-muted-foreground opacity-50",
                "aria-hidden": "true"
              }),
              /* @__PURE__ */ a("input", {
                ...G,
                value: d,
                placeholder: i,
                "aria-label": i,
                className: "min-w-0 flex-1 bg-transparent text-sm leading-5 text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
              }),
              p && /* @__PURE__ */ a(S, { children: h }),
              /* @__PURE__ */ a(K, {
                size: "icon-xs",
                className: "-me-1 rounded-sm p-0 opacity-50 hover:opacity-80 focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4",
                disabled: !d && !z,
                "aria-label": d ? "Clear search" : z ? "Close command menu" : "Clear search",
                onClick: U
              })
            ]
          });
        } })
      }),
      /* @__PURE__ */ s(re, {
        style: { maxHeight: y },
        className: "overflow-y-auto p-0",
        children: [/* @__PURE__ */ a(ae, {
          className: "py-6 text-center text-sm text-muted-foreground animate-in fade-in-0 duration-200 motion-reduce:animate-none",
          children: u || m
        }), /* @__PURE__ */ a(pe, {
          groups: t,
          options: r,
          optionRenderer: (c) => /* @__PURE__ */ a(P, {
            option: c,
            onSelect: n
          }, c.id),
          children: e
        })]
      }),
      f && /* @__PURE__ */ a(O, {
        hints: b,
        showSettingsButton: C,
        onSettingsClick: x
      })
    ]
  });
}
A.displayName = "CommandMenu.Body";
function B({ open: e, onOpenChange: t, placeholder: r = H, emptyText: n = "No results found.", emptyState: o, options: i = [], groups: m = [], onSelect: u, showShortcut: p = !1, shortcutText: h, showFooter: f = !1, footerHints: b, showSettingsButton: C = !1, onSettingsClick: x, className: g, maxHeight: N = k, filter: y, children: M }) {
  const c = j(), d = h ?? c;
  return /* @__PURE__ */ a(se, {
    open: e,
    onOpenChange: t,
    className: l("max-w-[508px] sm:max-w-[508px]", g),
    children: /* @__PURE__ */ a(A, {
      placeholder: r,
      emptyText: n,
      emptyState: o,
      options: i,
      groups: m,
      onSelect: u,
      onClose: () => t?.(!1),
      showShortcut: p,
      shortcutText: d,
      showFooter: f,
      footerHints: b,
      showSettingsButton: C,
      onSettingsClick: x,
      maxHeight: N,
      filter: y,
      children: M
    })
  });
}
B.displayName = "CommandMenu";
function he({ placeholder: e = H, emptyText: t = "No results found.", emptyState: r, options: n = [], groups: o = [], onSelect: i, showShortcut: m = !1, shortcutText: u, showFooter: p = !1, footerHints: h, showSettingsButton: f = !1, onSettingsClick: b, className: C, maxHeight: x = k, filter: g, children: N }) {
  const y = j(), M = u ?? y;
  return /* @__PURE__ */ a("div", {
    "data-slot": "command-menu-panel",
    className: l(de, C),
    children: /* @__PURE__ */ a(A, {
      placeholder: e,
      emptyText: t,
      emptyState: r,
      options: n,
      groups: o,
      onSelect: i,
      showShortcut: m,
      shortcutText: M,
      showFooter: p,
      footerHints: h,
      showSettingsButton: f,
      onSettingsClick: b,
      maxHeight: x,
      filter: g,
      children: N
    })
  });
}
he.displayName = "CommandMenu.Panel";
function fe(e) {
  return {
    onOpenChange: (t) => {
      e.dispatchEvent(new CustomEvent("open-change", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onSelect: (t) => {
      e.dispatchEvent(new CustomEvent("select", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onSettingsClick: (t) => {
      e.dispatchEvent(new CustomEvent("settings-click", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function be(e) {
  const { _hostElement: t, ...r } = e, n = w.useMemo(() => t ? fe(t) : {}, [t]);
  return w.createElement(B, {
    ...r,
    ...n
  });
}
var _ = {
  open: "boolean",
  placeholder: "string",
  emptyText: "string",
  emptyState: "json",
  options: "json",
  groups: "json",
  showShortcut: "boolean",
  shortcutText: "string",
  showFooter: "boolean",
  footerHints: "json",
  showSettingsButton: "boolean",
  className: "string",
  maxHeight: "number",
  filter: "json"
}, q = class extends HTMLElement {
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
    this.appendChild(t), this._root = ie(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(_).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = _[e] || "string";
    this._props[e] = Q(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = _[e] || "string";
    return T(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [r, n] of Object.entries(_)) if (r in this._props) e[r] = this._props[r];
    else {
      const o = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = T(this.getAttribute(o), n);
    }
    const t = w.createElement(be, {
      ...e,
      _hostElement: this
    }, w.createElement("span", {
      ref: (r) => {
        r && this._childrenContainer && r.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(t);
  }
};
for (const e of Object.keys(_)) Object.defineProperty(q.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-command-menu") && customElements.define("hf-command-menu", q);
export {
  q as CommandMenuWC,
  q as default
};

//# sourceMappingURL=hf-command-menu.js.map