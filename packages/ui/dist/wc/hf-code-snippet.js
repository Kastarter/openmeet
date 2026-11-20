import { a as T } from "./rolldown-runtime.js";
import { i as z, n as A, t as L } from "./vendor/react.js";
import { t as _ } from "./dist.js";
import { t as S } from "./check.js";
import { t as R } from "./copy.js";
import { t as V } from "./Button.js";
import { n as a } from "./utils.js";
import { n as P } from "./syntax-highlight.js";
import { t as q } from "./syntax-highlight-react.js";
import { c as F, s as b } from "./_shared.js";
var i = /* @__PURE__ */ T(z(), 1), s = L(), H = _("overflow-hidden rounded-xl bg-background", {
  variants: { size: {
    sm: "text-xs",
    md: "text-base",
    lg: "text-lg"
  } },
  defaultVariants: { size: "md" }
}), M = _("select-none font-mono font-bold leading-normal text-text-quaternary", {
  variants: { size: {
    sm: "text-xs",
    md: "text-base",
    lg: "text-lg"
  } },
  defaultVariants: { size: "md" }
});
function O(e, t) {
  return t ? {
    copied: !0,
    resetKey: e.resetKey + 1
  } : {
    ...e,
    copied: !1
  };
}
function I(e) {
  return Number.isFinite(e) ? Math.floor(e) : 1;
}
function K({ count: e, startLine: t, size: r }) {
  return /* @__PURE__ */ (0, s.jsx)("div", {
    "aria-hidden": "true",
    className: a(M({ size: r })),
    children: Array.from({ length: e }, (c, o) => /* @__PURE__ */ (0, s.jsx)("span", {
      className: "block mb-px last:mb-0",
      children: t + o
    }, o))
  });
}
var x = i.forwardRef(({ code: e, language: t, showLineNumbers: r = !0, startLineNumber: c = 1, showCopyButton: o = !1, size: m, className: y, breakpoint: u = "desktop" }, C) => {
  const v = i.useMemo(() => q(e), [e]), N = i.useMemo(() => e.split(`
`).length, [e]), j = I(c), [d, h] = i.useReducer(O, {
    copied: !1,
    resetKey: 0
  }), { copied: f } = d, p = i.useRef(null);
  i.useImperativeHandle(C, () => p.current), i.useEffect(() => {
    if (!d.copied) return;
    const n = setTimeout(() => {
      h(!1);
    }, 2e3);
    return () => {
      clearTimeout(n);
    };
  }, [d]);
  const k = i.useCallback(async () => {
    try {
      const n = p.current?.ownerDocument.defaultView;
      if (!n) return;
      await n.navigator.clipboard.writeText(e), h(!0);
    } catch (n) {
      console.error("Failed to copy code:", n);
    }
  }, [e]), w = u === "mobile" ? "p-4" : "p-6", E = u === "mobile" ? "py-4 px-4 pb-6" : "py-6 px-6 pb-8";
  return /* @__PURE__ */ (0, s.jsxs)("section", {
    ref: p,
    "data-slot": "code-snippet",
    "aria-label": "Code snippet",
    className: a(H({ size: m }), "relative flex items-start justify-center", y),
    style: P,
    children: [
      (t || o) && /* @__PURE__ */ (0, s.jsxs)("div", {
        className: "absolute top-2 end-2 flex items-center gap-2 z-10",
        children: [t && /* @__PURE__ */ (0, s.jsx)("span", {
          className: "text-xs font-medium text-text-quaternary uppercase select-none",
          children: t
        }), o && /* @__PURE__ */ (0, s.jsx)(V, {
          appearance: "ghost",
          variant: "secondary",
          size: "sm",
          onClick: k,
          "aria-label": f ? "Copied to clipboard" : "Copy code to clipboard",
          className: "h-7 px-2 text-text-quaternary hover:text-secondary-foreground transition-colors duration-150 ease-out",
          children: f ? /* @__PURE__ */ (0, s.jsx)(S, { className: "size-3.5 text-success" }) : /* @__PURE__ */ (0, s.jsx)(R, { className: "size-3.5" })
        })]
      }),
      r && /* @__PURE__ */ (0, s.jsx)("div", {
        className: a("shrink-0 self-stretch bg-muted border-e border-border", w),
        children: /* @__PURE__ */ (0, s.jsx)(K, {
          count: N,
          startLine: j,
          size: m
        })
      }),
      /* @__PURE__ */ (0, s.jsx)("section", {
        className: a("grow min-w-0 overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", E),
        tabIndex: 0,
        "aria-label": "Code content",
        children: /* @__PURE__ */ (0, s.jsx)("pre", {
          className: a("font-mono font-medium leading-normal !bg-transparent !p-0 !m-0 !border-0 !rounded-none", "[&_.sh__line]:block [&_.sh__line]:leading-normal [&_.sh__line]:mb-px [&_.sh__line:last-child]:mb-0"),
          children: v
        })
      })
    ]
  });
});
x.displayName = "CodeSnippet";
var Z = A(), l = {
  size: "string",
  code: "string",
  language: "string",
  showLineNumbers: "boolean",
  startLineNumber: "number",
  showCopyButton: "boolean",
  className: "string",
  breakpoint: "string"
}, g = class extends HTMLElement {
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
    this.appendChild(t), this._root = (0, Z.createRoot)(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(l).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = l[e] || "string";
    this._props[e] = F(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = l[e] || "string";
    return b(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [r, c] of Object.entries(l)) if (r in this._props) e[r] = this._props[r];
    else {
      const o = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = b(this.getAttribute(o), c);
    }
    const t = i.createElement(x, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(l)) Object.defineProperty(g.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-code-snippet") && customElements.define("hf-code-snippet", g);
export {
  g as CodeSnippetWC,
  g as default
};

//# sourceMappingURL=hf-code-snippet.js.map