import { a as w } from "./rolldown-runtime.js";
import { i as j, t as k } from "./vendor/react.js";
import { t as I } from "./dist.js";
import { t as _ } from "./arrow-down.js";
import { t as N } from "./Button.js";
import { n as x } from "./utils.js";
import { t as y } from "./proxy.js";
import { t as H } from "./AnimatePresence.js";
var e = /* @__PURE__ */ w(j(), 1), d = k(), T = I("fixed flex items-center justify-center shadow-lg transition-all", {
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
function $({ threshold: l = 50, behavior: s = "smooth", autoScroll: u = !1 } = {}) {
  const n = e.useRef(null), m = e.useRef(null), [b, f] = e.useState(!0), [p, h] = e.useState(!0), i = e.useCallback((t) => {
    const r = t ?? s;
    m.current ? m.current.scrollIntoView({ behavior: r }) : n.current && (n.current.scrollTop = n.current.scrollHeight);
  }, [s]), c = e.useCallback(() => {
    const t = n.current;
    if (!t) return !0;
    const { scrollTop: r, scrollHeight: a, clientHeight: o } = t;
    return a - r - o <= l;
  }, [l]);
  return e.useEffect(() => {
    const t = n.current;
    if (!t) return;
    const r = () => {
      const a = c();
      f((o) => o === a ? o : a), u && a && h((o) => o || !0);
    };
    return r(), t.addEventListener("scroll", r, { passive: !0 }), () => t.removeEventListener("scroll", r);
  }, [c, u]), e.useEffect(() => {
    const t = n.current;
    if (!t) return;
    const r = new ResizeObserver(() => {
      const a = c();
      f((o) => o === a ? o : a);
    });
    return r.observe(t), () => r.disconnect();
  }, [c]), {
    isAtBottom: b,
    scrollToBottom: i,
    containerRef: n,
    anchorRef: m,
    shouldAutoScroll: p,
    handleUserScroll: e.useCallback(() => {
      c() || h(!1);
    }, [c]),
    triggerAutoScroll: e.useCallback(() => {
      u && p && requestAnimationFrame(() => {
        i("smooth");
      });
    }, [
      u,
      p,
      i
    ])
  };
}
function E(l) {
  switch (l) {
    case "sm":
      return "size-4";
    case "lg":
      return "size-6";
    default:
      return "size-5";
  }
}
function V({ scrollRef: l, containerRef: s, threshold: u = 50, onClick: n, visible: m, variant: b, size: f, position: p, label: h = "Scroll to bottom", unreadCount: i, className: c }) {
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
  const a = m ?? t, o = () => {
    n ? n() : l?.current ? l.current.scrollIntoView({ behavior: "smooth" }) : s?.current && (s.current.scrollTop = s.current.scrollHeight);
  }, S = E(f);
  return /* @__PURE__ */ (0, d.jsx)(H, { children: a && /* @__PURE__ */ (0, d.jsxs)(y.div, {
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
      position: p
    }), "motion-reduce:transition-none", c),
    children: [/* @__PURE__ */ (0, d.jsx)(N, {
      appearance: "ghost",
      variant: "secondary",
      size: "icon",
      onClick: o,
      className: "size-full rounded-full",
      "aria-label": h,
      children: /* @__PURE__ */ (0, d.jsx)(_, { className: x(S, b === "primary" ? "text-primary-foreground" : "text-muted-foreground") })
    }), i !== void 0 && i > 0 && /* @__PURE__ */ (0, d.jsx)(y.div, {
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
V.displayName = "AIScrollButton";
var L = e.forwardRef(({ className: l }, s) => /* @__PURE__ */ (0, d.jsx)("div", {
  ref: s,
  className: x("h-px w-full", l),
  "aria-hidden": !0
}));
L.displayName = "AIScrollAnchor";
export {
  V as n,
  $ as r,
  L as t
};

//# sourceMappingURL=AIScrollButton.js.map