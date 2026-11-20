import { t as g } from "./dist.js";
import { t as D } from "./arrow-left.js";
import { t as K } from "./search.js";
import { a as U, c as H, i as h, n as q, o as G, r as X, s as J, t as Q } from "./Breadcrumb.js";
import { t as S } from "./Avatar.js";
import { t as M } from "./Button.js";
import { c as Y, f as l, s as k } from "./_shared.js";
import { t as A } from "./Separator3.js";
import { t as F } from "./Kbd.js";
import * as p from "react";
import f from "react";
import { createRoot as ee } from "react-dom/client";
import { jsx as r, jsxs as i } from "react/jsx-runtime";
var j = g("flex flex-col w-full", {
  variants: { variant: {
    simple: "gap-5",
    avatar: "gap-5",
    "banner-avatar": "gap-0",
    "banner-simple": "gap-0",
    "banner-avatar-centered": "gap-0",
    "banner-simple-centered": "gap-0"
  } },
  defaultVariants: { variant: "simple" }
}), V = g("flex flex-wrap items-start w-full", {
  variants: { variant: {
    simple: "gap-4",
    avatar: "gap-4 md:gap-5",
    "banner-avatar": "gap-4 md:gap-6",
    "banner-simple": "gap-4 md:gap-6",
    "banner-avatar-centered": "flex-col items-center text-center gap-4 md:gap-6",
    "banner-simple-centered": "flex-col items-center text-center gap-4 md:gap-6"
  } },
  defaultVariants: { variant: "simple" }
}), te = g("relative w-full overflow-hidden bg-gradient-to-br from-secondary to-muted", {
  variants: { variant: {
    default: "h-40 md:h-60",
    centered: "h-40 md:h-60"
  } },
  defaultVariants: { variant: "default" }
});
function $({ breadcrumbs: e }) {
  return !e || e.length === 0 ? null : /* @__PURE__ */ r(Q, {
    className: "hidden md:flex delight-fade-in motion-reduce:!animate-none",
    children: /* @__PURE__ */ i(G, { children: [/* @__PURE__ */ r(h, { children: /* @__PURE__ */ r(X, { href: "/" }) }), e.map((t, n) => {
      const a = n === e.length - 1, s = e.length > 3;
      return s && n === 1 ? /* @__PURE__ */ i(p.Fragment, { children: [/* @__PURE__ */ r(H, {}), /* @__PURE__ */ r(h, { children: /* @__PURE__ */ r(q, {}) })] }, `ellipsis-${n}`) : s && n > 1 && !a ? null : /* @__PURE__ */ i(p.Fragment, { children: [/* @__PURE__ */ r(H, {}), /* @__PURE__ */ r(h, { children: a || t.isCurrent ? /* @__PURE__ */ r(J, { children: t.label }) : /* @__PURE__ */ r(U, {
        href: t.href,
        children: t.label
      }) })] }, t.label);
    })] })
  });
}
function L({ breadcrumbs: e, onBackClick: t, backLabel: n }) {
  return !t || !e || e.length === 0 ? null : /* @__PURE__ */ r(M, {
    appearance: "link",
    variant: "primary",
    size: "sm",
    startIcon: /* @__PURE__ */ r(D, { className: "size-5" }),
    onClick: t,
    "aria-label": `Go back: ${n}`,
    className: "md:hidden text-secondary-foreground px-0 hover:no-underline",
    children: n
  });
}
function T({ actions: e }) {
  return !e || e.length === 0 ? null : /* @__PURE__ */ r("div", {
    className: "flex items-center gap-3 delight-stagger motion-reduce:!animate-none",
    style: { "--delight-delay": "120ms" },
    children: e.map((t, n) => /* @__PURE__ */ r(M, {
      variant: t.variant ?? (n === e.length - 1 ? "primary" : "secondary"),
      onClick: t.onClick,
      ...t.buttonProps,
      children: t.label
    }, `${t.label}-${n}`))
  });
}
function R({ searchId: e, searchPlaceholder: t, searchShortcut: n, onSearch: a }) {
  return t ? /* @__PURE__ */ r("search", {
    className: "relative flex-1 min-w-0 max-w-xs delight-stagger motion-reduce:!animate-none",
    style: { "--delight-delay": "180ms" },
    children: /* @__PURE__ */ i("div", {
      className: "group/search relative",
      children: [
        /* @__PURE__ */ r(K, {
          className: "absolute start-3 top-1/2 -translate-y-1/2 size-5 text-text-quaternary pointer-events-none transition-colors duration-150 group-focus-within/search:text-primary motion-reduce:transition-none",
          "aria-hidden": "true"
        }),
        /* @__PURE__ */ r("input", {
          id: e,
          type: "text",
          placeholder: t,
          "aria-label": t,
          onChange: (s) => a?.(s.target.value),
          className: l("peer w-full rounded-lg border border-border bg-background py-2.5 pe-10 ps-10", "text-base text-foreground placeholder:text-muted-foreground", "shadow-xs transition-[border-color,box-shadow] duration-150 motion-reduce:transition-none", "focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary")
        }),
        n && /* @__PURE__ */ r(F, {
          variant: "outline",
          size: "xs",
          className: "absolute end-3 top-1/2 -translate-y-1/2 transition-opacity duration-150 peer-focus-visible:opacity-0 motion-reduce:transition-none",
          "aria-hidden": "true",
          children: n
        })
      ]
    })
  }) : null;
}
function re(e) {
  if (!e) return "";
  const t = e.split(" ").filter(Boolean);
  return t.length >= 2 ? `${t[0][0]}${t[1][0]}`.toUpperCase() : e.slice(0, 2).toUpperCase();
}
function O({ hasAvatar: e, isBanner: t, avatarSrc: n, avatarFallback: a, avatarStatusIcon: s }) {
  return e ? t ? /* @__PURE__ */ i("div", {
    className: l("relative shrink-0 rounded-full ring-4 ring-bg-primary shadow-lg", "size-24 md:size-40", "delight-fade-in motion-reduce:!animate-none"),
    children: [n ? /* @__PURE__ */ r("img", {
      src: n,
      alt: a || "",
      className: "size-full rounded-full object-cover"
    }) : /* @__PURE__ */ r("div", {
      className: "flex size-full items-center justify-center rounded-full bg-accent text-2xl font-semibold text-muted-foreground md:text-4xl",
      children: re(a)
    }), s === "verified" && /* @__PURE__ */ r("div", {
      className: "absolute bottom-0 end-0 flex size-6 items-center justify-center rounded-full border-2 border-primary bg-primary/10 md:size-10",
      children: /* @__PURE__ */ i("svg", {
        className: "size-3 text-primary md:size-5",
        fill: "currentColor",
        viewBox: "0 0 20 20",
        "aria-hidden": "true",
        children: [/* @__PURE__ */ r("title", { children: "Verified" }), /* @__PURE__ */ r("path", {
          fillRule: "evenodd",
          d: "M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z",
          clipRule: "evenodd"
        })]
      })
    })]
  }) : /* @__PURE__ */ r(S, {
    src: n,
    fallback: a,
    alt: a,
    size: "xl",
    indicator: s
  }) : null;
}
function I({ title: e, supportingText: t, isCentered: n }) {
  return /* @__PURE__ */ i("div", {
    className: l("flex flex-col min-w-0", n ? "items-center" : "flex-1"),
    children: [/* @__PURE__ */ r("h1", {
      className: "text-xl font-semibold text-foreground leading-relaxed delight-stagger motion-reduce:!animate-none",
      style: { "--delight-delay": "0ms" },
      children: e
    }), t && /* @__PURE__ */ r("p", {
      className: "text-base text-muted-foreground leading-6 max-w-prose delight-stagger motion-reduce:!animate-none",
      style: { "--delight-delay": "60ms" },
      children: t
    })]
  });
}
var W = p.forwardRef(({ variant: e = "simple", title: t, supportingText: n, breadcrumbs: a, actions: s, searchPlaceholder: v, searchShortcut: b = "⌘K", onSearch: x, showDivider: y = !0, avatarSrc: N, avatarFallback: _, avatarStatusIcon: C = "verified", onBackClick: w, backLabel: E = "Back", className: z }, P) => {
  const B = p.useId(), o = e ?? "simple", u = o.startsWith("banner"), d = o.includes("centered"), c = o.includes("avatar");
  return u ? /* @__PURE__ */ i("header", {
    ref: P,
    "data-slot": "page-header",
    className: l(j({ variant: o }), z),
    children: [
      /* @__PURE__ */ i("div", {
        className: "relative",
        children: [/* @__PURE__ */ r("div", {
          className: te({ variant: d ? "centered" : "default" }),
          "aria-hidden": "true"
        }), c && /* @__PURE__ */ r("div", {
          className: l("absolute inset-x-0 px-4 md:px-8", "-bottom-12 md:-bottom-20", d && "flex justify-center"),
          children: /* @__PURE__ */ r(O, {
            hasAvatar: c,
            isBanner: u,
            avatarSrc: N,
            avatarFallback: _,
            avatarStatusIcon: C
          })
        })]
      }),
      /* @__PURE__ */ i("div", {
        className: l("px-4 md:px-8", c ? "pt-16 md:pt-24" : "pt-6", d && "flex flex-col items-center"),
        children: [
          /* @__PURE__ */ r("div", {
            className: "md:hidden mb-4",
            children: /* @__PURE__ */ r(L, {
              breadcrumbs: a,
              onBackClick: w,
              backLabel: E
            })
          }),
          !d && /* @__PURE__ */ r("div", {
            className: "hidden md:block",
            children: /* @__PURE__ */ r($, { breadcrumbs: a })
          }),
          /* @__PURE__ */ i("div", {
            className: l(V({ variant: o }), "mt-4 md:mt-6"),
            children: [
              /* @__PURE__ */ r(I, {
                title: t,
                supportingText: n,
                isCentered: d
              }),
              /* @__PURE__ */ r(T, { actions: s }),
              /* @__PURE__ */ r(R, {
                searchId: B,
                searchPlaceholder: v,
                searchShortcut: b,
                onSearch: x
              })
            ]
          })
        ]
      }),
      y && /* @__PURE__ */ r(A, { className: "mt-5 delight-connector-fill motion-reduce:!animate-none" })
    ]
  }) : /* @__PURE__ */ i("header", {
    ref: P,
    "data-slot": "page-header",
    className: l(j({ variant: o }), z),
    children: [
      a && a.length > 0 && /* @__PURE__ */ i("div", { children: [/* @__PURE__ */ r($, { breadcrumbs: a }), /* @__PURE__ */ r(L, {
        breadcrumbs: a,
        onBackClick: w,
        backLabel: E
      })] }),
      /* @__PURE__ */ i("div", {
        className: l(V({ variant: o })),
        children: [
          /* @__PURE__ */ i("div", {
            className: l("flex gap-4 items-center flex-1 min-w-0", c && "flex-row"),
            children: [/* @__PURE__ */ r(O, {
              hasAvatar: c,
              isBanner: u,
              avatarSrc: N,
              avatarFallback: _,
              avatarStatusIcon: C
            }), /* @__PURE__ */ r(I, {
              title: t,
              supportingText: n,
              isCentered: d
            })]
          }),
          /* @__PURE__ */ r(T, { actions: s }),
          /* @__PURE__ */ r(R, {
            searchId: B,
            searchPlaceholder: v,
            searchShortcut: b,
            onSearch: x
          })
        ]
      }),
      y && /* @__PURE__ */ r(A, { className: "delight-connector-fill motion-reduce:!animate-none" })
    ]
  });
});
W.displayName = "PageHeader";
function ne(e) {
  return {
    onSearch: (t) => {
      e.dispatchEvent(new CustomEvent("search", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onBackClick: (t) => {
      e.dispatchEvent(new CustomEvent("back-click", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function ae(e) {
  const { _hostElement: t, ...n } = e, a = f.useMemo(() => t ? ne(t) : {}, [t]);
  return f.createElement(W, {
    ...n,
    ...a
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
}, Z = class extends HTMLElement {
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
    this.appendChild(t), this._root = ee(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, n) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(m).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const n = m[e] || "string";
    this._props[e] = Y(t, n), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), n = m[e] || "string";
    return k(this.getAttribute(t), n);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [n, a] of Object.entries(m)) if (n in this._props) e[n] = this._props[n];
    else {
      const s = n.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[n] = k(this.getAttribute(s), a);
    }
    const t = f.createElement(ae, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(m)) Object.defineProperty(Z.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-page-header") && customElements.define("hf-page-header", Z);
export {
  Z as PageHeaderWC,
  Z as default
};

//# sourceMappingURL=hf-page-header.js.map