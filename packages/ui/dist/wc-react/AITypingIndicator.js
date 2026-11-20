import { f as l } from "./_shared.js";
import { jsx as n, jsxs as m } from "react/jsx-runtime";
var g = {
  sm: {
    dot: 3,
    gap: 3,
    height: 6
  },
  md: {
    dot: 4,
    gap: 4,
    height: 8
  },
  lg: {
    dot: 6,
    gap: 6,
    height: 12
  }
};
function p({ size: e = "md", color: o, speed: a = 1400, className: r }) {
  const t = g[e], s = {
    width: t.dot,
    height: t.dot,
    backgroundColor: o || "var(--text-quaternary)"
  }, d = `
    @keyframes typing-bounce-${a} {
      0%, 60%, 100% { transform: translateY(0); }
      30% { transform: translateY(-${t.dot}px); }
    }
    @media (prefers-reduced-motion: reduce) {
      [data-slot="ai-typing-indicator"] span {
        animation: none !important;
      }
    }
  `;
  return /* @__PURE__ */ m("output", {
    "data-slot": "ai-typing-indicator",
    "aria-label": "AI is typing",
    "aria-live": "polite",
    "aria-busy": "true",
    className: l("inline-flex items-end", r),
    style: {
      gap: t.gap,
      height: t.height
    },
    children: [/* @__PURE__ */ n("style", { children: d }), [
      0,
      1,
      2
    ].map((i) => /* @__PURE__ */ n("span", {
      "data-testid": "typing-dot",
      "aria-hidden": "true",
      className: "rounded-full",
      style: {
        ...s,
        animation: `typing-bounce-${a} ${a}ms ease-in-out infinite`,
        animationDelay: `${i * 200}ms`,
        willChange: "transform"
      }
    }, i))]
  });
}
p.displayName = "AITypingIndicator";
export {
  p as t
};

//# sourceMappingURL=AITypingIndicator.js.map