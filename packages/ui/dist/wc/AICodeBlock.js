import { a as g, r as N } from "./rolldown-runtime.js";
import { i as B, t as I } from "./vendor/react.js";
import { t as A } from "./dist.js";
import { t as H } from "./check.js";
import { t as R } from "./copy.js";
import { t as z } from "./Button.js";
import { n as c } from "./utils.js";
import { n as T } from "./syntax-highlight.js";
import { n as q, t as F } from "./syntax-highlight-react.js";
var l = /* @__PURE__ */ g(B(), 1), e = I(), b = A("relative overflow-hidden rounded-xl border border-border bg-muted", {
  variants: { size: {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base"
  } },
  defaultVariants: { size: "md" }
});
function V(o, r) {
  return r ? {
    copied: !0,
    resetKey: o.resetKey + 1
  } : {
    ...o,
    copied: !1
  };
}
function f({ language: o, fileName: r, showCopyButton: s = !0, onCopy: a, copied: t = !1, className: i, actions: d }) {
  return /* @__PURE__ */ (0, e.jsxs)("div", {
    "data-slot": "ai-code-block-header",
    className: c("flex items-center justify-between px-4 py-2 border-b border-border bg-accent", i),
    children: [/* @__PURE__ */ (0, e.jsxs)("div", {
      className: "flex items-center gap-2",
      children: [r && /* @__PURE__ */ (0, e.jsx)("span", {
        className: "text-sm font-medium text-secondary-foreground",
        children: r
      }), o && !r && /* @__PURE__ */ (0, e.jsx)("span", {
        className: "text-xs font-medium text-text-quaternary uppercase",
        children: o
      })]
    }), /* @__PURE__ */ (0, e.jsxs)("div", {
      className: "flex items-center gap-2",
      children: [d, s && /* @__PURE__ */ (0, e.jsxs)(z, {
        appearance: "ghost",
        variant: "secondary",
        size: "sm",
        onClick: a,
        "aria-label": t ? "Copied to clipboard" : "Copy code to clipboard",
        className: "h-7 px-2 text-text-quaternary hover:text-secondary-foreground transition-colors duration-150 ease-out",
        children: [t ? /* @__PURE__ */ (0, e.jsx)(H, { className: "size-4 text-success delight-bounce-in motion-reduce:animate-none" }) : /* @__PURE__ */ (0, e.jsx)(R, { className: "size-4" }), /* @__PURE__ */ (0, e.jsx)("span", {
          className: "ms-1.5 text-xs",
          children: t ? "Copied!" : "Copy"
        })]
      })]
    })]
  });
}
f.displayName = "AICodeBlockHeader";
function E({ children: o, showLineNumbers: r, startLineNumber: s }) {
  return r && typeof o == "string" ? /* @__PURE__ */ (0, e.jsxs)("div", {
    className: "flex",
    children: [/* @__PURE__ */ (0, e.jsx)("div", {
      className: "flex flex-col items-end pe-4 select-none border-e border-border me-4",
      children: o.split(`
`).map((a, t) => /* @__PURE__ */ (0, e.jsx)("span", {
        className: "text-muted-foreground leading-relaxed",
        children: s + t
      }, t))
    }), /* @__PURE__ */ (0, e.jsx)("section", {
      className: "flex-1 overflow-x-auto [overflow-wrap:normal] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      "aria-label": "Code content",
      tabIndex: 0,
      children: /* @__PURE__ */ (0, e.jsx)("pre", {
        className: "m-0 [overflow-wrap:normal]",
        children: /* @__PURE__ */ (0, e.jsx)("code", { children: o })
      })
    })]
  }) : /* @__PURE__ */ (0, e.jsx)("section", {
    className: "overflow-x-auto [overflow-wrap:normal] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    "aria-label": "Code content",
    tabIndex: 0,
    children: /* @__PURE__ */ (0, e.jsx)("pre", {
      className: "m-0 [overflow-wrap:normal]",
      children: /* @__PURE__ */ (0, e.jsx)("code", { children: o })
    })
  });
}
function _({ children: o, showLineNumbers: r = !1, startLineNumber: s = 1, className: a }) {
  return /* @__PURE__ */ (0, e.jsx)("div", {
    "data-slot": "ai-code-block-content",
    className: c("p-4 text-sm font-mono leading-relaxed", a),
    children: /* @__PURE__ */ (0, e.jsx)(E, {
      showLineNumbers: r,
      startLineNumber: s,
      children: o
    })
  });
}
_.displayName = "AICodeBlockContent";
function h({ code: o, language: r = "plaintext", fileName: s, showHeader: a = !0, showCopyButton: t = !0, showLineNumbers: i = !1, startLineNumber: d = 1, highlightedCode: m, size: v, className: y, headerActions: C }) {
  const j = l.useMemo(() => m ? q(m) : F(o), [o, m]), [u, x] = l.useReducer(V, {
    copied: !1,
    resetKey: 0
  }), { copied: k } = u, p = l.useRef(null);
  l.useEffect(() => {
    if (!u.copied) return;
    const n = setTimeout(() => {
      x(!1);
    }, 2e3);
    return () => {
      clearTimeout(n);
    };
  }, [u]);
  const w = l.useCallback(async () => {
    try {
      const n = p.current?.ownerDocument.defaultView;
      if (!n) return;
      await n.navigator.clipboard.writeText(o), x(!0);
    } catch (n) {
      console.error("Failed to copy code:", n);
    }
  }, [o]);
  return /* @__PURE__ */ (0, e.jsxs)("div", {
    ref: p,
    "data-slot": "ai-code-block",
    className: c(b({ size: v }), y),
    style: T,
    children: [a && /* @__PURE__ */ (0, e.jsx)(f, {
      language: r,
      fileName: s,
      showCopyButton: t,
      onCopy: w,
      copied: k,
      actions: C
    }), /* @__PURE__ */ (0, e.jsx)("section", {
      className: c("p-4 overflow-x-auto font-mono leading-relaxed [overflow-wrap:normal] !bg-transparent !m-0 !border-0 !rounded-none", "[&_.sh__line]:block [&_.sh__line]:leading-relaxed", i && ["[&_.sh__line]:[counter-increment:sh-line]", "[&_.sh__line]:before:[content:counter(sh-line)] [&_.sh__line]:before:inline-block [&_.sh__line]:before:w-8 [&_.sh__line]:before:me-4 [&_.sh__line]:before:text-end [&_.sh__line]:before:text-muted-foreground [&_.sh__line]:before:select-none"]),
      style: i ? { counterReset: `sh-line ${d - 1}` } : void 0,
      "aria-label": "Code content",
      tabIndex: 0,
      children: /* @__PURE__ */ (0, e.jsx)("pre", {
        className: "!m-0 !bg-transparent [overflow-wrap:normal]",
        children: j
      })
    })]
  });
}
h.displayName = "AICodeBlock";
var L = /* @__PURE__ */ N({
  AICodeBlock: () => h,
  AICodeBlockContent: () => _,
  AICodeBlockHeader: () => f,
  codeBlockVariants: () => b
});
export {
  h as n,
  L as t
};

//# sourceMappingURL=AICodeBlock.js.map