import { t as g } from "./dist.js";
import { t as A } from "./check.js";
import { t as L } from "./copy.js";
import { t as R } from "./Button.js";
import { c as S, f as a, s as b } from "./_shared.js";
import { n as V } from "./syntax-highlight.js";
import { t as j } from "./syntax-highlight-react.js";
import * as s from "react";
import P from "react";
import { createRoot as F } from "react-dom/client";
import { jsx as o, jsxs as _ } from "react/jsx-runtime";
var H = g("overflow-hidden rounded-xl bg-background", {
  variants: { size: {
    sm: "text-xs",
    md: "text-base",
    lg: "text-lg"
  } },
  defaultVariants: { size: "md" }
}), O = g("select-none font-mono font-bold leading-normal text-text-quaternary", {
  variants: { size: {
    sm: "text-xs",
    md: "text-base",
    lg: "text-lg"
  } },
  defaultVariants: { size: "md" }
});
function M(e, t) {
  return t ? {
    copied: !0,
    resetKey: e.resetKey + 1
  } : {
    ...e,
    copied: !1
  };
}
function $(e) {
  return Number.isFinite(e) ? Math.floor(e) : 1;
}
function q({ count: e, startLine: t, size: r }) {
  return /* @__PURE__ */ o("div", {
    "aria-hidden": "true",
    className: a(O({ size: r })),
    children: Array.from({ length: e }, (c, n) => /* @__PURE__ */ o("span", {
      className: "block mb-px last:mb-0",
      children: t + n
    }, n))
  });
}
var y = s.forwardRef(({ code: e, language: t, showLineNumbers: r = !0, startLineNumber: c = 1, showCopyButton: n = !1, size: m, className: x, breakpoint: u = "desktop" }, N) => {
  const v = s.useMemo(() => j(e), [e]), k = s.useMemo(() => e.split(`
`).length, [e]), w = $(c), [d, h] = s.useReducer(M, {
    copied: !1,
    resetKey: 0
  }), { copied: f } = d, p = s.useRef(null);
  s.useImperativeHandle(N, () => p.current), s.useEffect(() => {
    if (!d.copied) return;
    const i = setTimeout(() => {
      h(!1);
    }, 2e3);
    return () => {
      clearTimeout(i);
    };
  }, [d]);
  const T = s.useCallback(async () => {
    try {
      const i = p.current?.ownerDocument.defaultView;
      if (!i) return;
      await i.navigator.clipboard.writeText(e), h(!0);
    } catch (i) {
      console.error("Failed to copy code:", i);
    }
  }, [e]), z = u === "mobile" ? "p-4" : "p-6", E = u === "mobile" ? "py-4 px-4 pb-6" : "py-6 px-6 pb-8";
  return /* @__PURE__ */ _("section", {
    ref: p,
    "data-slot": "code-snippet",
    "aria-label": "Code snippet",
    className: a(H({ size: m }), "relative flex items-start justify-center", x),
    style: V,
    children: [
      (t || n) && /* @__PURE__ */ _("div", {
        className: "absolute top-2 end-2 flex items-center gap-2 z-10",
        children: [t && /* @__PURE__ */ o("span", {
          className: "text-xs font-medium text-text-quaternary uppercase select-none",
          children: t
        }), n && /* @__PURE__ */ o(R, {
          appearance: "ghost",
          variant: "secondary",
          size: "sm",
          onClick: T,
          "aria-label": f ? "Copied to clipboard" : "Copy code to clipboard",
          className: "h-7 px-2 text-text-quaternary hover:text-secondary-foreground transition-colors duration-150 ease-out",
          children: f ? /* @__PURE__ */ o(A, { className: "size-3.5 text-success" }) : /* @__PURE__ */ o(L, { className: "size-3.5" })
        })]
      }),
      r && /* @__PURE__ */ o("div", {
        className: a("shrink-0 self-stretch bg-muted border-e border-border", z),
        children: /* @__PURE__ */ o(q, {
          count: k,
          startLine: w,
          size: m
        })
      }),
      /* @__PURE__ */ o("section", {
        className: a("grow min-w-0 overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", E),
        tabIndex: 0,
        "aria-label": "Code content",
        children: /* @__PURE__ */ o("pre", {
          className: a("font-mono font-medium leading-normal !bg-transparent !p-0 !m-0 !border-0 !rounded-none", "[&_.sh__line]:block [&_.sh__line]:leading-normal [&_.sh__line]:mb-px [&_.sh__line:last-child]:mb-0"),
          children: v
        })
      })
    ]
  });
});
y.displayName = "CodeSnippet";
var l = {
  size: "string",
  code: "string",
  language: "string",
  showLineNumbers: "boolean",
  startLineNumber: "number",
  showCopyButton: "boolean",
  className: "string",
  breakpoint: "string"
}, C = class extends HTMLElement {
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
    this.appendChild(t), this._root = F(t), this._render();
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
    this._props[e] = S(t, r), this._render();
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
      const n = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = b(this.getAttribute(n), c);
    }
    const t = P.createElement(y, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(l)) Object.defineProperty(C.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-code-snippet") && customElements.define("hf-code-snippet", C);
export {
  C as CodeSnippetWC,
  C as default
};

//# sourceMappingURL=hf-code-snippet.js.map