import { a as j } from "./rolldown-runtime.js";
import { i as N, n as C, t as S } from "./vendor/react.js";
import { t as E } from "./dist.js";
import { t as _ } from "./createLucideIcon.js";
import { n as c } from "./utils.js";
import { c as A, s as g } from "./_shared.js";
import { n as T, r as k, t as w } from "./tooltip2.js";
var M = [
  ["path", {
    d: "M15 3h6v6",
    key: "1q9fwt"
  }],
  ["path", {
    d: "M10 14 21 3",
    key: "gplh6r"
  }],
  ["path", {
    d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
    key: "a6xqqp"
  }]
], y = _("external-link", M), I = [
  ["circle", {
    cx: "12",
    cy: "12",
    r: "10",
    key: "1mglay"
  }],
  ["path", {
    d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20",
    key: "13o1zl"
  }],
  ["path", {
    d: "M2 12h20",
    key: "9i4pu4"
  }]
], L = _("globe", I), d = /* @__PURE__ */ j(N(), 1), t = S(), z = E("inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", {
  variants: { variant: {
    default: "text-sm text-primary hover:text-primary underline underline-offset-2 rounded-sm",
    pill: "px-2.5 py-1 rounded-full bg-accent hover:bg-surface-2 text-xs text-secondary-foreground delight-selection-press",
    minimal: "text-xs text-text-quaternary hover:text-secondary-foreground rounded-sm"
  } },
  defaultVariants: { variant: "default" }
}), $ = 3;
function q(e) {
  return Number.isFinite(e) && e >= 0 ? Math.floor(e) : $;
}
function m({ url: e, favicon: s, className: r }) {
  const [a, i] = d.useState(!1), n = d.useMemo(() => {
    if (s) return s;
    try {
      return `https://www.google.com/s2/favicons?domain=${new URL(e).hostname}&sz=32`;
    } catch {
      return null;
    }
  }, [e, s]);
  return !n || a ? /* @__PURE__ */ (0, t.jsx)(L, { className: c("size-4 text-muted-foreground", r) }) : /* @__PURE__ */ (0, t.jsx)("img", {
    src: n,
    alt: "",
    className: c("size-4 rounded delight-fade-in motion-reduce:!animate-none", r),
    onError: () => i(!0)
  });
}
m.displayName = "SourceFavicon";
function p({ source: e, variant: s, showFavicon: r = !0, className: a, onClick: i }) {
  const n = e.title || e.siteName || e.url, u = c(z({ variant: s }), a), o = /* @__PURE__ */ (0, t.jsxs)(t.Fragment, { children: [
    r && /* @__PURE__ */ (0, t.jsx)(m, {
      url: e.url,
      favicon: e.favicon
    }),
    /* @__PURE__ */ (0, t.jsx)("span", {
      className: "truncate max-w-[200px]",
      children: n
    }),
    s === "default" && /* @__PURE__ */ (0, t.jsx)(y, {
      className: "size-3 shrink-0",
      "aria-hidden": "true"
    })
  ] });
  return i ? /* @__PURE__ */ (0, t.jsx)("button", {
    type: "button",
    "data-slot": "ai-source-trigger",
    onClick: i,
    className: u,
    "aria-label": `Source: ${n}`,
    children: o
  }) : /* @__PURE__ */ (0, t.jsx)("a", {
    "data-slot": "ai-source-trigger",
    href: e.url,
    target: "_blank",
    rel: "noopener noreferrer",
    className: u,
    "aria-label": `Source: ${n}`,
    children: o
  });
}
p.displayName = "AISourceTrigger";
function v({ source: e, className: s }) {
  const r = d.useMemo(() => {
    try {
      return new URL(e.url).hostname;
    } catch {
      return e.url;
    }
  }, [e.url]);
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    className: c("p-3 max-w-xs space-y-2", s),
    children: [
      /* @__PURE__ */ (0, t.jsxs)("div", {
        className: "flex items-start gap-2",
        children: [/* @__PURE__ */ (0, t.jsx)(m, {
          url: e.url,
          favicon: e.favicon,
          className: "mt-0.5"
        }), /* @__PURE__ */ (0, t.jsxs)("div", {
          className: "flex-1 min-w-0",
          children: [/* @__PURE__ */ (0, t.jsx)("p", {
            className: "text-sm font-medium text-foreground truncate",
            children: e.title || r
          }), /* @__PURE__ */ (0, t.jsx)("p", {
            className: "text-xs text-text-quaternary truncate",
            children: r
          })]
        })]
      }),
      e.description && /* @__PURE__ */ (0, t.jsx)("p", {
        className: "text-xs text-muted-foreground line-clamp-2",
        children: e.description
      }),
      /* @__PURE__ */ (0, t.jsxs)("a", {
        href: e.url,
        target: "_blank",
        rel: "noopener noreferrer",
        className: "flex items-center gap-1 text-xs text-primary hover:text-primary",
        children: ["Visit source", /* @__PURE__ */ (0, t.jsx)(y, { className: "size-3" })]
      })
    ]
  });
}
v.displayName = "AISourceContent";
function h({ source: e, variant: s, showFavicon: r = !0, showTooltip: a = !0, className: i }) {
  return a ? /* @__PURE__ */ (0, t.jsxs)(w, { children: [/* @__PURE__ */ (0, t.jsx)(k, { render: /* @__PURE__ */ (0, t.jsx)("span", {
    "data-slot": "ai-source",
    children: /* @__PURE__ */ (0, t.jsx)(p, {
      source: e,
      variant: s,
      showFavicon: r,
      className: i
    })
  }) }), /* @__PURE__ */ (0, t.jsx)(T, {
    side: "top",
    className: "p-0",
    children: /* @__PURE__ */ (0, t.jsx)(v, { source: e })
  })] }) : /* @__PURE__ */ (0, t.jsx)("span", {
    "data-slot": "ai-source",
    children: /* @__PURE__ */ (0, t.jsx)(p, {
      source: e,
      variant: s,
      showFavicon: r,
      className: i
    })
  });
}
h.displayName = "AISource";
function V({ sources: e, maxVisible: s = 3, showAll: r = !1, onShowMore: a, className: i }) {
  const n = q(s), u = r ? e : e.slice(0, n), o = Math.max(0, e.length - n);
  return /* @__PURE__ */ (0, t.jsxs)("nav", {
    "data-slot": "ai-source-list",
    "aria-label": "Sources",
    className: c("flex flex-wrap items-center gap-2", i),
    children: [
      /* @__PURE__ */ (0, t.jsx)("span", {
        className: "text-xs text-text-quaternary",
        children: "Sources:"
      }),
      u.map((f, x) => /* @__PURE__ */ (0, t.jsx)("span", {
        className: "delight-stagger motion-reduce:!animate-none",
        style: { "--delight-delay": `${x * 50}ms` },
        children: /* @__PURE__ */ (0, t.jsx)(h, {
          source: f,
          variant: "pill"
        })
      }, `${f.url}-${x}`)),
      !r && o > 0 && /* @__PURE__ */ (0, t.jsxs)("button", {
        type: "button",
        onClick: a,
        "aria-label": `Show ${o} more sources`,
        className: "px-2.5 py-1 rounded-full bg-accent hover:bg-surface-2 text-xs text-secondary-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring delight-selection-press",
        children: [
          "+",
          o,
          " more"
        ]
      })
    ]
  });
}
V.displayName = "AISourceList";
var O = C(), l = {
  variant: "string",
  source: "json",
  showFavicon: "boolean",
  showTooltip: "boolean",
  className: "string"
}, b = class extends HTMLElement {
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
    this.appendChild(s), this._root = (0, O.createRoot)(s), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, s, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(l).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, s) {
    const r = l[e] || "string";
    this._props[e] = A(s, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const s = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = l[e] || "string";
    return g(this.getAttribute(s), r);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [r, a] of Object.entries(l)) if (r in this._props) e[r] = this._props[r];
    else {
      const i = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = g(this.getAttribute(i), a);
    }
    const s = d.createElement(h, {
      ...e,
      _hostElement: this
    });
    this._root.render(s);
  }
};
for (const e of Object.keys(l)) Object.defineProperty(b.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(s) {
    this._setProp(e, s);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-source") && customElements.define("hf-ai-source", b);
export {
  b as AISourceWC,
  b as default
};

//# sourceMappingURL=hf-ai-source.js.map