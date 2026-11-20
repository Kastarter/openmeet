import { t as w } from "./dist.js";
import { t as k } from "./arrow-down.js";
import { t as I } from "./Button.js";
import { f as x } from "./_shared.js";
import { t as y } from "./proxy.js";
import { t as N } from "./AnimatePresence.js";
import * as e from "react";
import { jsx as p, jsxs as H } from "react/jsx-runtime";
var T = w("fixed flex items-center justify-center shadow-lg transition-all", {
  variants: {
    variant: {
      default: "bg-background hover:bg-muted border border-border",
      primary: "bg-primary/10 hover:bg-primary/90 text-primary-foreground",
      ghost: "bg-card/80 hover:bg-background supports-backdrop-filter:backdrop-blur-sm border border-border"
    },
    size: {
      sm: "size-8 rounded-full",
      md: "size-10 rounded-full",
      lg: "size-12 rounded-xl"
    },
    position: {
      "bottom-center": "bottom-4 start-1/2 -translate-x-1/2 rtl:translate-x-1/2",
      "bottom-right": "bottom-4 end-4",
      "bottom-left": "bottom-4 start-4"
    }
  },
  defaultVariants: {
    variant: "default",
    size: "md",
    position: "bottom-center"
  }
});
function P({ threshold: a = 50, behavior: s = "smooth", autoScroll: u = !1 } = {}) {
  const n = e.useRef(null), m = e.useRef(null), [b, f] = e.useState(!0), [d, h] = e.useState(!0), i = e.useCallback((t) => {
    const r = t ?? s;
    m.current ? m.current.scrollIntoView({ behavior: r }) : n.current && (n.current.scrollTop = n.current.scrollHeight);
  }, [s]), c = e.useCallback(() => {
    const t = n.current;
    if (!t) return !0;
    const { scrollTop: r, scrollHeight: l, clientHeight: o } = t;
    return l - r - o <= a;
  }, [a]);
  return e.useEffect(() => {
    const t = n.current;
    if (!t) return;
    const r = () => {
      const l = c();
      f((o) => o === l ? o : l), u && l && h((o) => o || !0);
    };
    return r(), t.addEventListener("scroll", r, { passive: !0 }), () => t.removeEventListener("scroll", r);
  }, [c, u]), e.useEffect(() => {
    const t = n.current;
    if (!t) return;
    const r = new ResizeObserver(() => {
      const l = c();
      f((o) => o === l ? o : l);
    });
    return r.observe(t), () => r.disconnect();
  }, [c]), {
    isAtBottom: b,
    scrollToBottom: i,
    containerRef: n,
    anchorRef: m,
    shouldAutoScroll: d,
    handleUserScroll: e.useCallback(() => {
      c() || h(!1);
    }, [c]),
    triggerAutoScroll: e.useCallback(() => {
      u && d && requestAnimationFrame(() => {
        i("smooth");
      });
    }, [
      u,
      d,
      i
    ])
  };
}
function V(a) {
  switch (a) {
    case "sm":
      return "size-4";
    case "lg":
      return "size-6";
    default:
      return "size-5";
  }
}
function j({ scrollRef: a, containerRef: s, threshold: u = 50, onClick: n, visible: m, variant: b, size: f, position: d, label: h = "Scroll to bottom", unreadCount: i, className: c }) {
  const [t, r] = e.useState(!1);
  e.useEffect(() => {
    if (m !== void 0) return;
    const g = s?.current;
    if (!g) return;
    const v = () => {
      const { scrollTop: A, scrollHeight: z, clientHeight: B } = g;
      r(z - A - B > u);
    };
    return v(), g.addEventListener("scroll", v, { passive: !0 }), () => g.removeEventListener("scroll", v);
  }, [
    s,
    u,
    m
  ]);
  const l = m ?? t, o = () => {
    n ? n() : a?.current ? a.current.scrollIntoView({ behavior: "smooth" }) : s?.current && (s.current.scrollTop = s.current.scrollHeight);
  }, S = V(f);
  return /* @__PURE__ */ p(N, { children: l && /* @__PURE__ */ H(y.div, {
    "data-slot": "ai-scroll-button",
    initial: {
      opacity: 0,
      y: 20,
      scale: 0.9
    },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1
    },
    exit: {
      opacity: 0,
      y: 20,
      scale: 0.9
    },
    transition: {
      duration: 0.2,
      ease: [
        0.4,
        0,
        0.2,
        1
      ]
    },
    className: x(T({
      variant: b,
      size: f,
      position: d
    }), "motion-reduce:transition-none", c),
    children: [/* @__PURE__ */ p(I, {
      appearance: "ghost",
      variant: "secondary",
      size: "icon",
      onClick: o,
      className: "size-full rounded-full",
      "aria-label": h,
      children: /* @__PURE__ */ p(k, { className: x(S, b === "primary" ? "text-primary-foreground" : "text-muted-foreground") })
    }), i !== void 0 && i > 0 && /* @__PURE__ */ p(y.div, {
      initial: { scale: 0 },
      animate: { scale: 1 },
      transition: {
        type: "spring",
        stiffness: 500,
        damping: 30
      },
      className: "absolute -top-1 -end-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-destructive text-primary-foreground text-xs font-medium motion-reduce:transition-none",
      "aria-label": `${i > 99 ? "99+" : i} new messages`,
      children: i > 99 ? "99+" : i
    })]
  }) });
}
j.displayName = "AIScrollButton";
var E = e.forwardRef(({ className: a }, s) => /* @__PURE__ */ p("div", {
  ref: s,
  className: x("h-px w-full", a),
  "aria-hidden": !0
}));
E.displayName = "AIScrollAnchor";
export {
  j as n,
  P as r,
  E as t
};

//# sourceMappingURL=AIScrollButton.js.map