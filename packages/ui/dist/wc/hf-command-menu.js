import { a as G } from "./rolldown-runtime.js";
import { i as U, n as V, t as W } from "./vendor/react.js";
import { t as Z } from "./createLucideIcon.js";
import { t as $ } from "./arrow-down.js";
import { t as R } from "./arrow-up.js";
import { t as X } from "./search.js";
import { t as K } from "./settings.js";
import { t as J } from "./Avatar.js";
import { n as Q, t as Y } from "./Button.js";
import { n as l } from "./utils.js";
import { c as ee, s as S } from "./_shared.js";
import { t as A } from "./Kbd.js";
import { a as te, c as se, i as re, n as ae, o as ne, r as oe, s as ie, t as le } from "./command.js";
var me = [["path", {
  d: "M20 4v7a4 4 0 0 1-4 4H4",
  key: "6o5b7l"
}], ["path", {
  d: "m9 10-5 5 5 5",
  key: "1kshq7"
}]], ce = Z("corner-down-left", me), i = /* @__PURE__ */ G(U(), 1), t = W(), M = 336, z = "Type a command or search...", de = "w-full max-w-[508px] overflow-hidden rounded-xl border border-input bg-background shadow-lg";
function ue(e) {
  return Number.isFinite(e) && e >= 0 ? e : M;
}
function T() {
  const [e, s] = i.useState("⌘/");
  return i.useEffect(() => {
    /Mac|iPhone|iPad/i.test(navigator.userAgent) || s("Ctrl /");
  }, []), e;
}
function E({ children: e, className: s }) {
  return /* @__PURE__ */ (0, t.jsx)(A, {
    variant: "solid",
    size: "sm",
    className: l("shadow-xs", s),
    children: e
  });
}
E.displayName = "CommandMenu.ShortcutBadge";
function j({ children: e, className: s }) {
  return /* @__PURE__ */ (0, t.jsx)(A, {
    variant: "footer",
    size: "sm",
    className: l("p-1.5", s),
    children: e
  });
}
j.displayName = "CommandMenu.FooterNavIcon";
function L({ children: e, className: s }) {
  return /* @__PURE__ */ (0, t.jsx)("span", {
    className: l("text-sm font-semibold text-text-quaternary", s),
    children: e
  });
}
L.displayName = "CommandMenu.FooterNavText";
var pe = [
  {
    keys: /* @__PURE__ */ (0, t.jsxs)("div", {
      className: "flex items-center gap-1",
      children: [/* @__PURE__ */ (0, t.jsx)(j, { children: /* @__PURE__ */ (0, t.jsx)(R, { className: "size-2.5 text-text-quaternary" }) }), /* @__PURE__ */ (0, t.jsx)(j, { children: /* @__PURE__ */ (0, t.jsx)($, { className: "size-2.5 text-text-quaternary" }) })]
    }),
    label: "to navigate"
  },
  {
    keys: /* @__PURE__ */ (0, t.jsx)(j, { children: /* @__PURE__ */ (0, t.jsx)(ce, { className: "size-2.5 text-text-quaternary" }) }),
    label: "to select"
  },
  {
    keys: /* @__PURE__ */ (0, t.jsx)(j, {
      className: "px-1.5 py-1",
      children: /* @__PURE__ */ (0, t.jsx)("span", {
        className: "text-xs font-semibold text-text-quaternary",
        children: "esc"
      })
    }),
    label: "to close"
  }
];
function H({ hints: e = pe, showSettingsButton: s = !1, onSettingsClick: r, className: a }) {
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    "data-slot": "command-menu-footer",
    className: l("flex items-center gap-3 border-t border-border bg-card/80 py-2 pe-2 ps-[18px] supports-backdrop-filter:backdrop-blur", a),
    children: [/* @__PURE__ */ (0, t.jsx)("div", {
      className: "hidden flex-1 items-start gap-4 [@media(hover:hover)]:flex",
      children: e.map((n) => /* @__PURE__ */ (0, t.jsxs)("div", {
        className: "flex items-center gap-2",
        children: [n.keys, /* @__PURE__ */ (0, t.jsx)(L, { children: n.label })]
      }, n.label))
    }), s && /* @__PURE__ */ (0, t.jsx)(Y, {
      appearance: "ghost",
      variant: "secondary",
      size: "icon",
      className: "group ms-auto rounded-full bg-muted",
      onClick: r,
      "aria-label": "Settings",
      children: /* @__PURE__ */ (0, t.jsx)(K, { className: "size-5 text-muted-foreground transition-transform duration-300 ease-out group-hover:rotate-90 motion-reduce:transition-none" })
    })]
  });
}
H.displayName = "CommandMenu.Footer";
function F({ option: e, onSelect: s, className: r, ...a }) {
  return /* @__PURE__ */ (0, t.jsxs)(te, {
    value: e.id,
    disabled: e.disabled,
    showCheckIndicator: !1,
    onSelect: () => s?.(e.id, e),
    className: l("flex cursor-pointer items-center gap-2 transition-colors duration-150 motion-reduce:transition-none", r),
    ...a,
    children: [
      e.avatar && /* @__PURE__ */ (0, t.jsx)(J, {
        src: e.avatar.src,
        fallback: e.avatar.fallback || e.label.charAt(0),
        size: "sm",
        className: "size-6 shrink-0"
      }),
      e.icon && !e.avatar && /* @__PURE__ */ (0, t.jsx)("span", {
        className: "flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4",
        children: e.icon
      }),
      /* @__PURE__ */ (0, t.jsxs)("div", {
        className: "flex min-w-0 flex-1 items-center gap-2 text-sm leading-5",
        children: [/* @__PURE__ */ (0, t.jsx)("span", {
          className: "min-w-0 truncate font-normal text-foreground",
          children: e.label
        }), e.subtitle && /* @__PURE__ */ (0, t.jsx)("span", {
          className: "min-w-0 truncate font-normal text-muted-foreground",
          children: e.subtitle
        })]
      }),
      e.shortcut && /* @__PURE__ */ (0, t.jsx)(E, {
        className: "transition-colors duration-150 group-data-[selected=true]/command-item:bg-primary/10 group-data-[selected=true]/command-item:text-primary",
        children: e.shortcut
      })
    ]
  });
}
F.displayName = "CommandMenu.Item";
function P({ children: e, className: s, ...r }) {
  return /* @__PURE__ */ (0, t.jsx)("h3", {
    "data-slot": "command-menu-group-header",
    className: l("px-2 py-1.5 text-xs font-medium text-muted-foreground", s),
    ...r,
    children: e
  });
}
P.displayName = "CommandMenu.GroupHeader";
function D({ group: e, optionRenderer: s }) {
  const r = i.useId();
  return /* @__PURE__ */ (0, t.jsxs)(oe, {
    "aria-labelledby": r,
    className: "px-2 py-1",
    children: [/* @__PURE__ */ (0, t.jsx)(P, {
      id: r,
      children: e.label
    }), /* @__PURE__ */ (0, t.jsx)("div", {
      className: "flex flex-col",
      children: e.options.map(s)
    })]
  });
}
D.displayName = "CommandMenu.GroupSection";
function he({ children: e, groups: s, options: r, optionRenderer: a }) {
  return e || (s.length > 0 ? s.map((n, o) => /* @__PURE__ */ (0, t.jsxs)(i.Fragment, { children: [o > 0 && /* @__PURE__ */ (0, t.jsx)(se, { className: "mx-0" }), /* @__PURE__ */ (0, t.jsx)(D, {
    group: n,
    optionRenderer: a
  })] }, n.id)) : /* @__PURE__ */ (0, t.jsx)("div", {
    className: "flex flex-col p-2",
    children: r.map(a)
  }));
}
function w({ children: e, groups: s, options: r, onSelect: a, onClose: n, placeholder: o, emptyText: d, emptyState: u, showShortcut: p, shortcutText: h, showFooter: f, footerHints: x, showSettingsButton: b, onSettingsClick: C, maxHeight: g, filter: N }) {
  const y = ue(g), _ = (m) => /* @__PURE__ */ (0, t.jsx)(F, {
    option: m,
    onSelect: a
  }, m.id);
  return /* @__PURE__ */ (0, t.jsxs)(ie, {
    filter: N,
    className: "rounded-none border-0 shadow-none",
    "data-slot": "command-menu",
    children: [
      /* @__PURE__ */ (0, t.jsx)("search", {
        "aria-label": "Command menu search",
        className: "block border-b border-input bg-background",
        children: /* @__PURE__ */ (0, t.jsx)(re, { render: ({ clearSearch: m, value: c, ...q }) => {
          const k = typeof n == "function", B = () => {
            if (c) {
              m();
              return;
            }
            n?.();
          };
          return /* @__PURE__ */ (0, t.jsxs)("div", {
            "data-slot": "command-menu-input",
            "cmdk-input-wrapper": "",
            className: "flex h-11 items-center gap-2 px-3",
            children: [
              /* @__PURE__ */ (0, t.jsx)(X, {
                className: "size-4 shrink-0 text-muted-foreground opacity-50",
                "aria-hidden": "true"
              }),
              /* @__PURE__ */ (0, t.jsx)("input", {
                ...q,
                value: c,
                placeholder: o,
                "aria-label": o,
                className: "min-w-0 flex-1 bg-transparent text-sm leading-5 text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
              }),
              p && /* @__PURE__ */ (0, t.jsx)(E, { children: h }),
              /* @__PURE__ */ (0, t.jsx)(Q, {
                size: "icon-xs",
                className: "-me-1 rounded-sm p-0 opacity-50 hover:opacity-80 focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4",
                disabled: !c && !k,
                "aria-label": c ? "Clear search" : k ? "Close command menu" : "Clear search",
                onClick: B
              })
            ]
          });
        } })
      }),
      /* @__PURE__ */ (0, t.jsxs)(ne, {
        style: { maxHeight: y },
        className: "overflow-y-auto p-0",
        children: [/* @__PURE__ */ (0, t.jsx)(ae, {
          className: "py-6 text-center text-sm text-muted-foreground animate-in fade-in-0 duration-200 motion-reduce:animate-none",
          children: u || d
        }), /* @__PURE__ */ (0, t.jsx)(he, {
          groups: s,
          options: r,
          optionRenderer: _,
          children: e
        })]
      }),
      f && /* @__PURE__ */ (0, t.jsx)(H, {
        hints: x,
        showSettingsButton: b,
        onSettingsClick: C
      })
    ]
  });
}
w.displayName = "CommandMenu.Body";
function I({ open: e, onOpenChange: s, placeholder: r = z, emptyText: a = "No results found.", emptyState: n, options: o = [], groups: d = [], onSelect: u, showShortcut: p = !1, shortcutText: h, showFooter: f = !1, footerHints: x, showSettingsButton: b = !1, onSettingsClick: C, className: g, maxHeight: N = M, filter: y, children: _ }) {
  const m = T(), c = h ?? m;
  return /* @__PURE__ */ (0, t.jsx)(le, {
    open: e,
    onOpenChange: s,
    className: l("max-w-[508px] sm:max-w-[508px]", g),
    children: /* @__PURE__ */ (0, t.jsx)(w, {
      placeholder: r,
      emptyText: a,
      emptyState: n,
      options: o,
      groups: d,
      onSelect: u,
      onClose: () => s?.(!1),
      showShortcut: p,
      shortcutText: c,
      showFooter: f,
      footerHints: x,
      showSettingsButton: b,
      onSettingsClick: C,
      maxHeight: N,
      filter: y,
      children: _
    })
  });
}
I.displayName = "CommandMenu";
function fe({ placeholder: e = z, emptyText: s = "No results found.", emptyState: r, options: a = [], groups: n = [], onSelect: o, showShortcut: d = !1, shortcutText: u, showFooter: p = !1, footerHints: h, showSettingsButton: f = !1, onSettingsClick: x, className: b, maxHeight: C = M, filter: g, children: N }) {
  const y = T(), _ = u ?? y;
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "command-menu-panel",
    className: l(de, b),
    children: /* @__PURE__ */ (0, t.jsx)(w, {
      placeholder: e,
      emptyText: s,
      emptyState: r,
      options: a,
      groups: n,
      onSelect: o,
      showShortcut: d,
      shortcutText: _,
      showFooter: p,
      footerHints: h,
      showSettingsButton: f,
      onSettingsClick: x,
      maxHeight: C,
      filter: g,
      children: N
    })
  });
}
fe.displayName = "CommandMenu.Panel";
var xe = V();
function be(e) {
  return {
    onOpenChange: (s) => {
      e.dispatchEvent(new CustomEvent("open-change", {
        detail: s,
        bubbles: !0,
        composed: !0
      }));
    },
    onSelect: (s) => {
      e.dispatchEvent(new CustomEvent("select", {
        detail: s,
        bubbles: !0,
        composed: !0
      }));
    },
    onSettingsClick: (s) => {
      e.dispatchEvent(new CustomEvent("settings-click", {
        detail: s,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function Ce(e) {
  const { _hostElement: s, ...r } = e, a = i.useMemo(() => s ? be(s) : {}, [s]);
  return i.createElement(I, {
    ...r,
    ...a
  });
}
var v = {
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
}, O = class extends HTMLElement {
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
    const s = document.createElement("div");
    for (s.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((r) => this._childrenContainer.appendChild(r)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(s), this._root = (0, xe.createRoot)(s), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, s, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(v).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, s) {
    const r = v[e] || "string";
    this._props[e] = ee(s, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const s = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = v[e] || "string";
    return S(this.getAttribute(s), r);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [r, a] of Object.entries(v)) if (r in this._props) e[r] = this._props[r];
    else {
      const n = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = S(this.getAttribute(n), a);
    }
    const s = i.createElement(Ce, {
      ...e,
      _hostElement: this
    }, i.createElement("span", {
      ref: (r) => {
        r && this._childrenContainer && r.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(s);
  }
};
for (const e of Object.keys(v)) Object.defineProperty(O.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(s) {
    this._setProp(e, s);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-command-menu") && customElements.define("hf-command-menu", O);
export {
  O as CommandMenuWC,
  O as default
};

//# sourceMappingURL=hf-command-menu.js.map