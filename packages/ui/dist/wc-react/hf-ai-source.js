import { t as C } from "./dist.js";
import { t as _ } from "./createLucideIcon.js";
import { c as S, f as u, s as y } from "./_shared.js";
import { n as A, r as E, t as T } from "./tooltip2.js";
import * as p from "react";
import k from "react";
import { createRoot as w } from "react-dom/client";
import { Fragment as M, jsx as i, jsxs as o } from "react/jsx-runtime";
var $ = [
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
], b = _("external-link", $), I = [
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
], L = _("globe", I), z = C("inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", {
  variants: { variant: {
    default: "text-sm text-primary hover:text-primary underline underline-offset-2 rounded-sm",
    pill: "px-2.5 py-1 rounded-full bg-accent hover:bg-surface-2 text-xs text-secondary-foreground delight-selection-press",
    minimal: "text-xs text-text-quaternary hover:text-secondary-foreground rounded-sm"
  } },
  defaultVariants: { variant: "default" }
}), V = 3;
function j(e) {
  return Number.isFinite(e) && e >= 0 ? Math.floor(e) : V;
}
function h({ url: e, favicon: r, className: t }) {
  const [n, a] = p.useState(!1), s = p.useMemo(() => {
    if (r) return r;
    try {
      return `https://www.google.com/s2/favicons?domain=${new URL(e).hostname}&sz=32`;
    } catch {
      return null;
    }
  }, [e, r]);
  return !s || n ? /* @__PURE__ */ i(L, { className: u("size-4 text-muted-foreground", t) }) : /* @__PURE__ */ i("img", {
    src: s,
    alt: "",
    className: u("size-4 rounded delight-fade-in motion-reduce:!animate-none", t),
    onError: () => a(!0)
  });
}
h.displayName = "SourceFavicon";
function m({ source: e, variant: r, showFavicon: t = !0, className: n, onClick: a }) {
  const s = e.title || e.siteName || e.url, d = u(z({ variant: r }), n), l = /* @__PURE__ */ o(M, { children: [
    t && /* @__PURE__ */ i(h, {
      url: e.url,
      favicon: e.favicon
    }),
    /* @__PURE__ */ i("span", {
      className: "truncate max-w-[200px]",
      children: s
    }),
    r === "default" && /* @__PURE__ */ i(b, {
      className: "size-3 shrink-0",
      "aria-hidden": "true"
    })
  ] });
  return a ? /* @__PURE__ */ i("button", {
    type: "button",
    "data-slot": "ai-source-trigger",
    onClick: a,
    className: d,
    "aria-label": `Source: ${s}`,
    children: l
  }) : /* @__PURE__ */ i("a", {
    "data-slot": "ai-source-trigger",
    href: e.url,
    target: "_blank",
    rel: "noopener noreferrer",
    className: d,
    "aria-label": `Source: ${s}`,
    children: l
  });
}
m.displayName = "AISourceTrigger";
function v({ source: e, className: r }) {
  const t = p.useMemo(() => {
    try {
      return new URL(e.url).hostname;
    } catch {
      return e.url;
    }
  }, [e.url]);
  return /* @__PURE__ */ o("div", {
    className: u("p-3 max-w-xs space-y-2", r),
    children: [
      /* @__PURE__ */ o("div", {
        className: "flex items-start gap-2",
        children: [/* @__PURE__ */ i(h, {
          url: e.url,
          favicon: e.favicon,
          className: "mt-0.5"
        }), /* @__PURE__ */ o("div", {
          className: "flex-1 min-w-0",
          children: [/* @__PURE__ */ i("p", {
            className: "text-sm font-medium text-foreground truncate",
            children: e.title || t
          }), /* @__PURE__ */ i("p", {
            className: "text-xs text-text-quaternary truncate",
            children: t
          })]
        })]
      }),
      e.description && /* @__PURE__ */ i("p", {
        className: "text-xs text-muted-foreground line-clamp-2",
        children: e.description
      }),
      /* @__PURE__ */ o("a", {
        href: e.url,
        target: "_blank",
        rel: "noopener noreferrer",
        className: "flex items-center gap-1 text-xs text-primary hover:text-primary",
        children: ["Visit source", /* @__PURE__ */ i(b, { className: "size-3" })]
      })
    ]
  });
}
v.displayName = "AISourceContent";
function f({ source: e, variant: r, showFavicon: t = !0, showTooltip: n = !0, className: a }) {
  return n ? /* @__PURE__ */ o(T, { children: [/* @__PURE__ */ i(E, { render: /* @__PURE__ */ i("span", {
    "data-slot": "ai-source",
    children: /* @__PURE__ */ i(m, {
      source: e,
      variant: r,
      showFavicon: t,
      className: a
    })
  }) }), /* @__PURE__ */ i(A, {
    side: "top",
    className: "p-0",
    children: /* @__PURE__ */ i(v, { source: e })
  })] }) : /* @__PURE__ */ i("span", {
    "data-slot": "ai-source",
    children: /* @__PURE__ */ i(m, {
      source: e,
      variant: r,
      showFavicon: t,
      className: a
    })
  });
}
f.displayName = "AISource";
function q({ sources: e, maxVisible: r = 3, showAll: t = !1, onShowMore: n, className: a }) {
  const s = j(r), d = t ? e : e.slice(0, s), l = Math.max(0, e.length - s);
  return /* @__PURE__ */ o("nav", {
    "data-slot": "ai-source-list",
    "aria-label": "Sources",
    className: u("flex flex-wrap items-center gap-2", a),
    children: [
      /* @__PURE__ */ i("span", {
        className: "text-xs text-text-quaternary",
        children: "Sources:"
      }),
      d.map((g, x) => /* @__PURE__ */ i("span", {
        className: "delight-stagger motion-reduce:!animate-none",
        style: { "--delight-delay": `${x * 50}ms` },
        children: /* @__PURE__ */ i(f, {
          source: g,
          variant: "pill"
        })
      }, `${g.url}-${x}`)),
      !t && l > 0 && /* @__PURE__ */ o("button", {
        type: "button",
        onClick: n,
        "aria-label": `Show ${l} more sources`,
        className: "px-2.5 py-1 rounded-full bg-accent hover:bg-surface-2 text-xs text-secondary-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring delight-selection-press",
        children: [
          "+",
          l,
          " more"
        ]
      })
    ]
  });
}
q.displayName = "AISourceList";
var c = {
  variant: "string",
  source: "json",
  showFavicon: "boolean",
  showTooltip: "boolean",
  className: "string"
}, N = class extends HTMLElement {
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
    for (const t of Array.from(this.childNodes))
      t.nodeType === Node.TEXT_NODE && !t.textContent?.trim() || e.push(t);
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((t) => this._childrenContainer.appendChild(t)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = w(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, r, t) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(c).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, r) {
    const t = c[e] || "string";
    this._props[e] = S(r, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = c[e] || "string";
    return y(this.getAttribute(r), t);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [t, n] of Object.entries(c)) if (t in this._props) e[t] = this._props[t];
    else {
      const a = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = y(this.getAttribute(a), n);
    }
    const r = k.createElement(f, {
      ...e,
      _hostElement: this
    });
    this._root.render(r);
  }
};
for (const e of Object.keys(c)) Object.defineProperty(N.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-source") && customElements.define("hf-ai-source", N);
export {
  N as AISourceWC,
  N as default
};

//# sourceMappingURL=hf-ai-source.js.map