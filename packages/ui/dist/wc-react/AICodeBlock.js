import { r as B } from "./rolldown-runtime.js";
import { t as I } from "./dist.js";
import { t as A } from "./check.js";
import { t as R } from "./copy.js";
import { t as H } from "./Button.js";
import { f as d } from "./_shared.js";
import { n as z } from "./syntax-highlight.js";
import { n as T, t as F } from "./syntax-highlight-react.js";
import * as i from "react";
import { jsx as e, jsxs as l } from "react/jsx-runtime";
var h = I("relative overflow-hidden rounded-xl border border-border bg-muted", {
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
function p({ language: o, fileName: r, showCopyButton: n = !0, onCopy: a, copied: t = !1, className: c, actions: m }) {
  return /* @__PURE__ */ l("div", {
    "data-slot": "ai-code-block-header",
    className: d("flex items-center justify-between px-4 py-2 border-b border-border bg-accent", c),
    children: [/* @__PURE__ */ l("div", {
      className: "flex items-center gap-2",
      children: [r && /* @__PURE__ */ e("span", {
        className: "text-sm font-medium text-secondary-foreground",
        children: r
      }), o && !r && /* @__PURE__ */ e("span", {
        className: "text-xs font-medium text-text-quaternary uppercase",
        children: o
      })]
    }), /* @__PURE__ */ l("div", {
      className: "flex items-center gap-2",
      children: [m, n && /* @__PURE__ */ l(H, {
        appearance: "ghost",
        variant: "secondary",
        size: "sm",
        onClick: a,
        "aria-label": t ? "Copied to clipboard" : "Copy code to clipboard",
        className: "h-7 px-2 text-text-quaternary hover:text-secondary-foreground transition-colors duration-150 ease-out",
        children: [t ? /* @__PURE__ */ e(A, { className: "size-4 text-success delight-bounce-in motion-reduce:animate-none" }) : /* @__PURE__ */ e(R, { className: "size-4" }), /* @__PURE__ */ e("span", {
          className: "ms-1.5 text-xs",
          children: t ? "Copied!" : "Copy"
        })]
      })]
    })]
  });
}
p.displayName = "AICodeBlockHeader";
function j({ children: o, showLineNumbers: r, startLineNumber: n }) {
  return r && typeof o == "string" ? /* @__PURE__ */ l("div", {
    className: "flex",
    children: [/* @__PURE__ */ e("div", {
      className: "flex flex-col items-end pe-4 select-none border-e border-border me-4",
      children: o.split(`
`).map((a, t) => /* @__PURE__ */ e("span", {
        className: "text-muted-foreground leading-relaxed",
        children: n + t
      }, t))
    }), /* @__PURE__ */ e("section", {
      className: "flex-1 overflow-x-auto [overflow-wrap:normal] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      "aria-label": "Code content",
      tabIndex: 0,
      children: /* @__PURE__ */ e("pre", {
        className: "m-0 [overflow-wrap:normal]",
        children: /* @__PURE__ */ e("code", { children: o })
      })
    })]
  }) : /* @__PURE__ */ e("section", {
    className: "overflow-x-auto [overflow-wrap:normal] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    "aria-label": "Code content",
    tabIndex: 0,
    children: /* @__PURE__ */ e("pre", {
      className: "m-0 [overflow-wrap:normal]",
      children: /* @__PURE__ */ e("code", { children: o })
    })
  });
}
function _({ children: o, showLineNumbers: r = !1, startLineNumber: n = 1, className: a }) {
  return /* @__PURE__ */ e("div", {
    "data-slot": "ai-code-block-content",
    className: d("p-4 text-sm font-mono leading-relaxed", a),
    children: /* @__PURE__ */ e(j, {
      showLineNumbers: r,
      startLineNumber: n,
      children: o
    })
  });
}
_.displayName = "AICodeBlockContent";
function v({ code: o, language: r = "plaintext", fileName: n, showHeader: a = !0, showCopyButton: t = !0, showLineNumbers: c = !1, startLineNumber: m = 1, highlightedCode: f, size: y, className: C, headerActions: k }) {
  const w = i.useMemo(() => f ? T(f) : F(o), [o, f]), [u, b] = i.useReducer(V, {
    copied: !1,
    resetKey: 0
  }), { copied: g } = u, x = i.useRef(null);
  i.useEffect(() => {
    if (!u.copied) return;
    const s = setTimeout(() => {
      b(!1);
    }, 2e3);
    return () => {
      clearTimeout(s);
    };
  }, [u]);
  const N = i.useCallback(async () => {
    try {
      const s = x.current?.ownerDocument.defaultView;
      if (!s) return;
      await s.navigator.clipboard.writeText(o), b(!0);
    } catch (s) {
      console.error("Failed to copy code:", s);
    }
  }, [o]);
  return /* @__PURE__ */ l("div", {
    ref: x,
    "data-slot": "ai-code-block",
    className: d(h({ size: y }), C),
    style: z,
    children: [a && /* @__PURE__ */ e(p, {
      language: r,
      fileName: n,
      showCopyButton: t,
      onCopy: N,
      copied: g,
      actions: k
    }), /* @__PURE__ */ e("section", {
      className: d("p-4 overflow-x-auto font-mono leading-relaxed [overflow-wrap:normal] !bg-transparent !m-0 !border-0 !rounded-none", "[&_.sh__line]:block [&_.sh__line]:leading-relaxed", c && ["[&_.sh__line]:[counter-increment:sh-line]", "[&_.sh__line]:before:[content:counter(sh-line)] [&_.sh__line]:before:inline-block [&_.sh__line]:before:w-8 [&_.sh__line]:before:me-4 [&_.sh__line]:before:text-end [&_.sh__line]:before:text-muted-foreground [&_.sh__line]:before:select-none"]),
      style: c ? { counterReset: `sh-line ${m - 1}` } : void 0,
      "aria-label": "Code content",
      tabIndex: 0,
      children: /* @__PURE__ */ e("pre", {
        className: "!m-0 !bg-transparent [overflow-wrap:normal]",
        children: w
      })
    })]
  });
}
v.displayName = "AICodeBlock";
var Y = /* @__PURE__ */ B({
  AICodeBlock: () => v,
  AICodeBlockContent: () => _,
  AICodeBlockHeader: () => p,
  codeBlockVariants: () => h
});
export {
  v as n,
  Y as t
};

//# sourceMappingURL=AICodeBlock.js.map