import { a as R } from "./rolldown-runtime.js";
import { i as W, n as Z, t as D } from "./vendor/react.js";
import { t as h } from "./dist.js";
import { t as K } from "./arrow-left.js";
import { t as U } from "./search.js";
import { a as G, c as z, i as p, n as S, o as X, r as J, s as Q, t as Y } from "./Breadcrumb.js";
import { t as F } from "./Avatar.js";
import { t as q } from "./Button.js";
import { n as i } from "./utils.js";
import { c as ee, s as P } from "./_shared.js";
import { t as B } from "./Separator3.js";
import { t as te } from "./Kbd.js";
var o = /* @__PURE__ */ R(W(), 1), e = D(), H = h("flex flex-col w-full", {
  variants: { variant: {
    simple: "gap-5",
    avatar: "gap-5",
    "banner-avatar": "gap-0",
    "banner-simple": "gap-0",
    "banner-avatar-centered": "gap-0",
    "banner-simple-centered": "gap-0"
  } },
  defaultVariants: { variant: "simple" }
}), k = h("flex flex-wrap items-start w-full", {
  variants: { variant: {
    simple: "gap-4",
    avatar: "gap-4 md:gap-5",
    "banner-avatar": "gap-4 md:gap-6",
    "banner-simple": "gap-4 md:gap-6",
    "banner-avatar-centered": "flex-col items-center text-center gap-4 md:gap-6",
    "banner-simple-centered": "flex-col items-center text-center gap-4 md:gap-6"
  } },
  defaultVariants: { variant: "simple" }
}), re = h("relative w-full overflow-hidden bg-gradient-to-br from-secondary to-muted", {
  variants: { variant: {
    default: "h-40 md:h-60",
    centered: "h-40 md:h-60"
  } },
  defaultVariants: { variant: "default" }
});
function A({ breadcrumbs: t }) {
  return !t || t.length === 0 ? null : /* @__PURE__ */ (0, e.jsx)(Y, {
    className: "hidden md:flex delight-fade-in motion-reduce:!animate-none",
    children: /* @__PURE__ */ (0, e.jsxs)(X, { children: [/* @__PURE__ */ (0, e.jsx)(p, { children: /* @__PURE__ */ (0, e.jsx)(J, { href: "/" }) }), t.map((r, a) => {
      const n = a === t.length - 1, s = t.length > 3;
      return s && a === 1 ? /* @__PURE__ */ (0, e.jsxs)(o.Fragment, { children: [/* @__PURE__ */ (0, e.jsx)(z, {}), /* @__PURE__ */ (0, e.jsx)(p, { children: /* @__PURE__ */ (0, e.jsx)(S, {}) })] }, `ellipsis-${a}`) : s && a > 1 && !n ? null : /* @__PURE__ */ (0, e.jsxs)(o.Fragment, { children: [/* @__PURE__ */ (0, e.jsx)(z, {}), /* @__PURE__ */ (0, e.jsx)(p, { children: n || r.isCurrent ? /* @__PURE__ */ (0, e.jsx)(Q, { children: r.label }) : /* @__PURE__ */ (0, e.jsx)(G, {
        href: r.href,
        children: r.label
      }) })] }, r.label);
    })] })
  });
}
function V({ breadcrumbs: t, onBackClick: r, backLabel: a }) {
  return !r || !t || t.length === 0 ? null : /* @__PURE__ */ (0, e.jsx)(q, {
    appearance: "link",
    variant: "primary",
    size: "sm",
    startIcon: /* @__PURE__ */ (0, e.jsx)(K, { className: "size-5" }),
    onClick: r,
    "aria-label": `Go back: ${a}`,
    className: "md:hidden text-secondary-foreground px-0 hover:no-underline",
    children: a
  });
}
function L({ actions: t }) {
  return !t || t.length === 0 ? null : /* @__PURE__ */ (0, e.jsx)("div", {
    className: "flex items-center gap-3 delight-stagger motion-reduce:!animate-none",
    style: { "--delight-delay": "120ms" },
    children: t.map((r, a) => /* @__PURE__ */ (0, e.jsx)(q, {
      variant: r.variant ?? (a === t.length - 1 ? "primary" : "secondary"),
      onClick: r.onClick,
      ...r.buttonProps,
      children: r.label
    }, `${r.label}-${a}`))
  });
}
function T({ searchId: t, searchPlaceholder: r, searchShortcut: a, onSearch: n }) {
  return r ? /* @__PURE__ */ (0, e.jsx)("search", {
    className: "relative flex-1 min-w-0 max-w-xs delight-stagger motion-reduce:!animate-none",
    style: { "--delight-delay": "180ms" },
    children: /* @__PURE__ */ (0, e.jsxs)("div", {
      className: "group/search relative",
      children: [
        /* @__PURE__ */ (0, e.jsx)(U, {
          className: "absolute start-3 top-1/2 -translate-y-1/2 size-5 text-text-quaternary pointer-events-none transition-colors duration-150 group-focus-within/search:text-primary motion-reduce:transition-none",
          "aria-hidden": "true"
        }),
        /* @__PURE__ */ (0, e.jsx)("input", {
          id: t,
          type: "text",
          placeholder: r,
          "aria-label": r,
          onChange: (s) => n?.(s.target.value),
          className: i("peer w-full rounded-lg border border-border bg-background py-2.5 pe-10 ps-10", "text-base text-foreground placeholder:text-muted-foreground", "shadow-xs transition-[border-color,box-shadow] duration-150 motion-reduce:transition-none", "focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary")
        }),
        a && /* @__PURE__ */ (0, e.jsx)(te, {
          variant: "outline",
          size: "xs",
          className: "absolute end-3 top-1/2 -translate-y-1/2 transition-opacity duration-150 peer-focus-visible:opacity-0 motion-reduce:transition-none",
          "aria-hidden": "true",
          children: a
        })
      ]
    })
  }) : null;
}
function ae(t) {
  if (!t) return "";
  const r = t.split(" ").filter(Boolean);
  return r.length >= 2 ? `${r[0][0]}${r[1][0]}`.toUpperCase() : t.slice(0, 2).toUpperCase();
}
function $({ hasAvatar: t, isBanner: r, avatarSrc: a, avatarFallback: n, avatarStatusIcon: s }) {
  return t ? r ? /* @__PURE__ */ (0, e.jsxs)("div", {
    className: i("relative shrink-0 rounded-full ring-4 ring-bg-primary shadow-lg", "size-24 md:size-40", "delight-fade-in motion-reduce:!animate-none"),
    children: [a ? /* @__PURE__ */ (0, e.jsx)("img", {
      src: a,
      alt: n || "",
      className: "size-full rounded-full object-cover"
    }) : /* @__PURE__ */ (0, e.jsx)("div", {
      className: "flex size-full items-center justify-center rounded-full bg-accent text-2xl font-semibold text-muted-foreground md:text-4xl",
      children: ae(n)
    }), s === "verified" && /* @__PURE__ */ (0, e.jsx)("div", {
      className: "absolute bottom-0 end-0 flex size-6 items-center justify-center rounded-full border-2 border-primary bg-primary/10 md:size-10",
      children: /* @__PURE__ */ (0, e.jsxs)("svg", {
        className: "size-3 text-primary md:size-5",
        fill: "currentColor",
        viewBox: "0 0 20 20",
        "aria-hidden": "true",
        children: [/* @__PURE__ */ (0, e.jsx)("title", { children: "Verified" }), /* @__PURE__ */ (0, e.jsx)("path", {
          fillRule: "evenodd",
          d: "M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z",
          clipRule: "evenodd"
        })]
      })
    })]
  }) : /* @__PURE__ */ (0, e.jsx)(F, {
    src: a,
    fallback: n,
    alt: n,
    size: "xl",
    indicator: s
  }) : null;
}
function O({ title: t, supportingText: r, isCentered: a }) {
  return /* @__PURE__ */ (0, e.jsxs)("div", {
    className: i("flex flex-col min-w-0", a ? "items-center" : "flex-1"),
    children: [/* @__PURE__ */ (0, e.jsx)("h1", {
      className: "text-xl font-semibold text-foreground leading-relaxed delight-stagger motion-reduce:!animate-none",
      style: { "--delight-delay": "0ms" },
      children: t
    }), r && /* @__PURE__ */ (0, e.jsx)("p", {
      className: "text-base text-muted-foreground leading-6 max-w-prose delight-stagger motion-reduce:!animate-none",
      style: { "--delight-delay": "60ms" },
      children: r
    })]
  });
}
var I = o.forwardRef(({ variant: t = "simple", title: r, supportingText: a, breadcrumbs: n, actions: s, searchPlaceholder: f, searchShortcut: g = "⌘K", onSearch: x, showDivider: v = !0, avatarSrc: j, avatarFallback: b, avatarStatusIcon: y = "verified", onBackClick: _, backLabel: N = "Back", className: C }, w) => {
  const E = o.useId(), l = t ?? "simple", u = l.startsWith("banner"), d = l.includes("centered"), c = l.includes("avatar");
  return u ? /* @__PURE__ */ (0, e.jsxs)("header", {
    ref: w,
    "data-slot": "page-header",
    className: i(H({ variant: l }), C),
    children: [
      /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "relative",
        children: [/* @__PURE__ */ (0, e.jsx)("div", {
          className: re({ variant: d ? "centered" : "default" }),
          "aria-hidden": "true"
        }), c && /* @__PURE__ */ (0, e.jsx)("div", {
          className: i("absolute inset-x-0 px-4 md:px-8", "-bottom-12 md:-bottom-20", d && "flex justify-center"),
          children: /* @__PURE__ */ (0, e.jsx)($, {
            hasAvatar: c,
            isBanner: u,
            avatarSrc: j,
            avatarFallback: b,
            avatarStatusIcon: y
          })
        })]
      }),
      /* @__PURE__ */ (0, e.jsxs)("div", {
        className: i("px-4 md:px-8", c ? "pt-16 md:pt-24" : "pt-6", d && "flex flex-col items-center"),
        children: [
          /* @__PURE__ */ (0, e.jsx)("div", {
            className: "md:hidden mb-4",
            children: /* @__PURE__ */ (0, e.jsx)(V, {
              breadcrumbs: n,
              onBackClick: _,
              backLabel: N
            })
          }),
          !d && /* @__PURE__ */ (0, e.jsx)("div", {
            className: "hidden md:block",
            children: /* @__PURE__ */ (0, e.jsx)(A, { breadcrumbs: n })
          }),
          /* @__PURE__ */ (0, e.jsxs)("div", {
            className: i(k({ variant: l }), "mt-4 md:mt-6"),
            children: [
              /* @__PURE__ */ (0, e.jsx)(O, {
                title: r,
                supportingText: a,
                isCentered: d
              }),
              /* @__PURE__ */ (0, e.jsx)(L, { actions: s }),
              /* @__PURE__ */ (0, e.jsx)(T, {
                searchId: E,
                searchPlaceholder: f,
                searchShortcut: g,
                onSearch: x
              })
            ]
          })
        ]
      }),
      v && /* @__PURE__ */ (0, e.jsx)(B, { className: "mt-5 delight-connector-fill motion-reduce:!animate-none" })
    ]
  }) : /* @__PURE__ */ (0, e.jsxs)("header", {
    ref: w,
    "data-slot": "page-header",
    className: i(H({ variant: l }), C),
    children: [
      n && n.length > 0 && /* @__PURE__ */ (0, e.jsxs)("div", { children: [/* @__PURE__ */ (0, e.jsx)(A, { breadcrumbs: n }), /* @__PURE__ */ (0, e.jsx)(V, {
        breadcrumbs: n,
        onBackClick: _,
        backLabel: N
      })] }),
      /* @__PURE__ */ (0, e.jsxs)("div", {
        className: i(k({ variant: l })),
        children: [
          /* @__PURE__ */ (0, e.jsxs)("div", {
            className: i("flex gap-4 items-center flex-1 min-w-0", c && "flex-row"),
            children: [/* @__PURE__ */ (0, e.jsx)($, {
              hasAvatar: c,
              isBanner: u,
              avatarSrc: j,
              avatarFallback: b,
              avatarStatusIcon: y
            }), /* @__PURE__ */ (0, e.jsx)(O, {
              title: r,
              supportingText: a,
              isCentered: d
            })]
          }),
          /* @__PURE__ */ (0, e.jsx)(L, { actions: s }),
          /* @__PURE__ */ (0, e.jsx)(T, {
            searchId: E,
            searchPlaceholder: f,
            searchShortcut: g,
            onSearch: x
          })
        ]
      }),
      v && /* @__PURE__ */ (0, e.jsx)(B, { className: "delight-connector-fill motion-reduce:!animate-none" })
    ]
  });
});
I.displayName = "PageHeader";
var ne = Z();
function se(t) {
  return {
    onSearch: (r) => {
      t.dispatchEvent(new CustomEvent("search", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onBackClick: (r) => {
      t.dispatchEvent(new CustomEvent("back-click", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function ie(t) {
  const { _hostElement: r, ...a } = t, n = o.useMemo(() => r ? se(r) : {}, [r]);
  return o.createElement(I, {
    ...a,
    ...n
  });
}
var m = {
  variant: "string",
  title: "string",
  supportingText: "string",
  breadcrumbs: "json",
  actions: "json",
  searchPlaceholder: "string",
  searchShortcut: "string",
  showDivider: "boolean",
  avatarSrc: "string",
  avatarFallback: "string",
  avatarStatusIcon: "string",
  backLabel: "string",
  className: "string"
}, M = class extends HTMLElement {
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
    const t = [];
    for (const a of Array.from(this.childNodes))
      a.nodeType === Node.TEXT_NODE && !a.textContent?.trim() || t.push(a);
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", t.forEach((a) => this._childrenContainer.appendChild(a)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = (0, ne.createRoot)(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, r, a) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(m).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, r) {
    const a = m[t] || "string";
    this._props[t] = ee(r, a), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const r = t.replace(/([A-Z])/g, "-$1").toLowerCase(), a = m[t] || "string";
    return P(this.getAttribute(r), a);
  }
  _render() {
    if (!this._root) return;
    const t = {};
    for (const [a, n] of Object.entries(m)) if (a in this._props) t[a] = this._props[a];
    else {
      const s = a.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[a] = P(this.getAttribute(s), n);
    }
    const r = o.createElement(ie, {
      ...t,
      _hostElement: this
    });
    this._root.render(r);
  }
};
for (const t of Object.keys(m)) Object.defineProperty(M.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(r) {
    this._setProp(t, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-page-header") && customElements.define("hf-page-header", M);
export {
  M as PageHeaderWC,
  M as default
};

//# sourceMappingURL=hf-page-header.js.map