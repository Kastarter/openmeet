import { t as M } from "./dist.js";
import { t as B } from "./createLucideIcon.js";
import { t as D } from "./chevron-down.js";
import { t as C } from "./chevron-left.js";
import { t as w } from "./chevron-right.js";
import { t as j } from "./ellipsis.js";
import { f as c } from "./_shared.js";
import { Fragment as de, jsx as r, jsxs as m } from "react/jsx-runtime";
var ce = [["path", {
  d: "m11 17-5-5 5-5",
  key: "13zhaf"
}], ["path", {
  d: "m18 17-5-5 5-5",
  key: "h8a8et"
}]], O = B("chevrons-left", ce), ue = [["path", {
  d: "m6 17 5-5-5-5",
  key: "xnjwq"
}], ["path", {
  d: "m13 17 5-5-5-5",
  key: "17xmmf"
}]], V = B("chevrons-right", ue), x = {
  xs: {
    h: "h-[26px]",
    sq: "size-[26px]",
    px: "px-2",
    pxNav: "px-2",
    gap: "gap-1.5",
    text: "text-xs",
    icon: "size-4"
  },
  sm: {
    h: "h-8",
    sq: "size-8",
    px: "px-3",
    pxNav: "px-3",
    gap: "gap-1.5",
    text: "text-sm",
    icon: "size-4"
  },
  md: {
    h: "h-9",
    sq: "size-9",
    px: "px-3.5",
    pxNav: "px-4",
    gap: "gap-2",
    text: "text-sm",
    icon: "size-4"
  },
  lg: {
    h: "h-10",
    sq: "size-10",
    px: "px-4",
    pxNav: "px-6",
    gap: "gap-2",
    text: "text-sm",
    icon: "size-4"
  }
}, me = {
  primary: "bg-primary text-primary-foreground",
  info: "bg-info text-primary-foreground",
  warning: "bg-warning text-primary-foreground",
  success: "bg-success text-primary-foreground",
  destructive: "bg-destructive text-primary-foreground"
};
function fe(e) {
  switch (e) {
    case "xs":
    case "sm":
    case "md":
    case "lg":
      return e;
    default:
      return "md";
  }
}
var R = (e) => e === "outlined" ? "border border-border bg-background/60 backdrop-blur-sm text-secondary-foreground hover:bg-muted" : "text-secondary-foreground hover:bg-muted", U = (e) => e === "rounded" ? "rounded-full" : "rounded-xl", pe = {
  previous: C,
  next: w,
  first: O,
  last: V
}, be = {
  previous: "Go to previous page",
  next: "Go to next page",
  first: "Go to first page",
  last: "Go to last page"
}, xe = 3, ve = 10, z = 1, $ = 1, _ = [
  10,
  20,
  50
];
function W(e, t) {
  return typeof e == "number" && Number.isFinite(e) && e > 0 ? Math.floor(e) : t;
}
function A(e, t) {
  return typeof e == "number" && Number.isFinite(e) && e >= 0 ? Math.floor(e) : t;
}
function H(e, t, i) {
  return Math.min(i, Math.max(t, Math.floor(e)));
}
function K(e, t) {
  return typeof e != "number" || !Number.isFinite(e) ? z : H(e, 1, t);
}
function he(e, t) {
  return t <= 0 || typeof e != "number" || !Number.isFinite(e) ? 0 : H(e, 0, t - 1);
}
function Ne(e) {
  if (!e) return _;
  const t = Array.from(new Set(e.filter((i) => Number.isFinite(i) && i > 0).map((i) => Math.floor(i))));
  return t.length > 0 ? t : _;
}
function ye(e, t) {
  return typeof e == "number" && Number.isFinite(e) && e > 0 ? Math.floor(e) : t[0] ?? _[0];
}
var ge = M("flex items-center justify-center", {
  variants: {
    size: {
      md: "",
      lg: ""
    },
    style: {
      dot: "",
      line: ""
    },
    framed: {
      true: "rounded-full bg-card dark:bg-muted",
      false: ""
    }
  },
  compoundVariants: [
    {
      size: "md",
      style: "dot",
      framed: !0,
      className: "gap-3 p-2"
    },
    {
      size: "md",
      style: "line",
      framed: !0,
      className: "w-40 gap-2 p-2"
    },
    {
      size: "lg",
      style: "dot",
      framed: !0,
      className: "gap-4 p-3"
    },
    {
      size: "lg",
      style: "line",
      framed: !0,
      className: "w-44 gap-3 p-3"
    },
    {
      size: "md",
      style: "dot",
      framed: !1,
      className: "gap-3"
    },
    {
      size: "md",
      style: "line",
      framed: !1,
      className: "w-36 gap-2"
    },
    {
      size: "lg",
      style: "dot",
      framed: !1,
      className: "gap-4"
    },
    {
      size: "lg",
      style: "line",
      framed: !1,
      className: "w-38 gap-3"
    }
  ],
  defaultVariants: {
    size: "md",
    style: "dot",
    framed: !1
  }
}), ke = M("shrink-0 rounded-full", {
  variants: {
    size: {
      md: "",
      lg: ""
    },
    style: {
      dot: "",
      line: "min-h-px min-w-px grow basis-0"
    },
    current: {
      true: "bg-primary/10 dark:bg-primary",
      false: "bg-surface-2 dark:bg-muted"
    }
  },
  compoundVariants: [
    {
      size: "md",
      style: "dot",
      className: "size-2"
    },
    {
      size: "lg",
      style: "dot",
      className: "size-2.5"
    },
    {
      size: "md",
      style: "line",
      className: "h-1.5"
    },
    {
      size: "lg",
      style: "line",
      className: "h-2"
    }
  ],
  defaultVariants: {
    size: "md",
    style: "dot",
    current: !1
  }
});
function Ce({ className: e, total: t = 3, current: i = 0, variant: n = "dot", size: s = "md", framed: a = !1, onDotClick: o, ...d }) {
  const l = A(t, xe), u = he(i, l);
  return /* @__PURE__ */ r("div", {
    className: c(ge({
      size: s,
      style: n,
      framed: a
    }), e),
    role: "tablist",
    "aria-label": "Pagination dots",
    ...d,
    children: Array.from({ length: l }, (f, p) => p + 1).map((f) => {
      const p = f - 1;
      return /* @__PURE__ */ r("button", {
        type: "button",
        role: "tab",
        "aria-selected": p === u,
        "aria-label": `Go to page ${f}`,
        onClick: () => o?.(p),
        className: c(ke({
          size: s,
          style: n,
          current: p === u
        }), o && "cursor-pointer transition-colors duration-200 ease-smooth motion-reduce:transition-none", !o && "cursor-default")
      }, f);
    })
  });
}
Ce.displayName = "PaginationDots";
function L(e, t, i) {
  const n = W(t, z), s = K(e, n), a = A(i, $);
  if (n <= a * 2 + 5) return Array.from({ length: n }, (f, p) => p + 1);
  const o = Math.max(s - a, 1), d = Math.min(s + a, n), l = o > 2, u = d < n - 1;
  if (!l && u) {
    const f = 3 + 2 * a;
    return [
      ...Array.from({ length: f }, (p, v) => v + 1),
      "ellipsis",
      n
    ];
  }
  if (l && !u) {
    const f = 3 + 2 * a;
    return [
      1,
      "ellipsis",
      ...Array.from({ length: f }, (p, v) => n - f + v + 1)
    ];
  }
  return [
    1,
    "ellipsis",
    ...Array.from({ length: d - o + 1 }, (f, p) => o + p),
    "ellipsis",
    n
  ];
}
function G(e, t, i) {
  return e !== "ellipsis" ? e : `ellipsis:${t[i - 1] ?? "start"}:${t[i + 1] ?? "end"}`;
}
var h = "relative inline-flex items-center justify-center font-medium shrink-0 select-none outline-none transition-[color,background-color,border-color,box-shadow] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50", g = 'before:absolute before:left-1/2 before:top-1/2 before:h-full before:min-h-11 before:w-full before:min-w-11 before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-[inherit] before:content-[""]';
function J({ page: e, isActive: t, size: i, variant: n, shape: s, activeColor: a, onClick: o }) {
  const d = x[i];
  return /* @__PURE__ */ r("button", {
    type: "button",
    onClick: o,
    "aria-current": t ? "page" : void 0,
    className: c(h, g, d.sq, d.text, U(s), t ? me[a] : R(n)),
    children: e
  });
}
J.displayName = "PageButton";
function E({ size: e, shape: t }) {
  const i = x[e];
  return /* @__PURE__ */ r("span", {
    "aria-hidden": !0,
    className: c("inline-flex items-center justify-center text-muted-foreground shrink-0", i.sq, U(t)),
    children: /* @__PURE__ */ r(j, { className: i.icon })
  });
}
E.displayName = "EllipsisIndicator";
function b({ direction: e, disabled: t, size: i, variant: n, prevNextStyle: s, text: a, onClick: o }) {
  const d = x[i], l = s === "icon-only", u = e === "previous" ? C : w;
  return /* @__PURE__ */ m("button", {
    type: "button",
    onClick: o,
    disabled: t,
    "aria-label": e === "previous" ? "Go to previous page" : "Go to next page",
    className: c(h, g, "rounded-xl", l ? d.sq : [
      d.h,
      d.pxNav,
      d.gap
    ], d.text, R(n)),
    children: [
      e === "previous" && /* @__PURE__ */ r(u, { className: c(d.icon, "rtl:rotate-180") }),
      !l && /* @__PURE__ */ r("span", { children: a }),
      e === "next" && /* @__PURE__ */ r(u, { className: c(d.icon, "rtl:rotate-180") })
    ]
  });
}
b.displayName = "NavButton";
function N({ direction: e, disabled: t, size: i, onClick: n, className: s }) {
  const a = x[i], o = pe[e];
  return /* @__PURE__ */ r("button", {
    type: "button",
    onClick: n,
    disabled: t,
    "aria-label": be[e],
    className: c(h, g, "rounded-xl text-secondary-foreground hover:bg-muted", a.sq, s),
    children: /* @__PURE__ */ r(o, { className: c(a.icon, "rtl:rotate-180") })
  });
}
N.displayName = "IconNavButton";
function I({ currentPage: e, totalPages: t, size: i }) {
  const n = x[i];
  return /* @__PURE__ */ m("span", {
    className: c("text-muted-foreground whitespace-nowrap", n.text),
    children: [
      "Page ",
      /* @__PURE__ */ r("span", {
        className: "text-foreground",
        children: e
      }),
      " of",
      " ",
      /* @__PURE__ */ r("span", {
        className: "text-foreground",
        children: t
      })
    ]
  });
}
I.displayName = "PageInfo";
function k({ currentPage: e, totalPages: t, siblingCount: i, size: n, variant: s, shape: a, activeColor: o, onPageChange: d }) {
  const l = L(e, t, i);
  return /* @__PURE__ */ r(de, { children: l.map((u, f) => u === "ellipsis" ? /* @__PURE__ */ r(E, {
    size: n,
    shape: a
  }, G(u, l, f)) : /* @__PURE__ */ r(J, {
    page: u,
    isActive: u === e,
    size: n,
    variant: s,
    shape: a,
    activeColor: o,
    onClick: () => d(u)
  }, u)) });
}
function Q({ currentPage: e, totalPages: t, siblingCount: i, size: n, variant: s, shape: a, prevNextStyle: o, activeColor: d, previousText: l, nextText: u, onPageChange: f, showPageNumbers: p }) {
  return /* @__PURE__ */ m("div", {
    className: "flex items-center gap-1",
    children: [
      /* @__PURE__ */ r(b, {
        direction: "previous",
        disabled: e <= 1,
        size: n,
        variant: s,
        prevNextStyle: o,
        text: l,
        onClick: () => f(e - 1)
      }),
      p && /* @__PURE__ */ r(k, {
        currentPage: e,
        totalPages: t,
        siblingCount: i,
        size: n,
        variant: s,
        shape: a,
        activeColor: d,
        onPageChange: f
      }),
      /* @__PURE__ */ r(b, {
        direction: "next",
        disabled: e >= t,
        size: n,
        variant: s,
        prevNextStyle: o,
        text: u,
        onClick: () => f(e + 1)
      })
    ]
  });
}
function we({ currentPage: e, totalPages: t, size: i, variant: n, previousText: s, nextText: a, onPageChange: o }) {
  return /* @__PURE__ */ m("div", {
    className: "flex w-full items-center justify-between",
    children: [/* @__PURE__ */ r(b, {
      direction: "previous",
      disabled: e <= 1,
      size: i,
      variant: n,
      prevNextStyle: "icon-text",
      text: s,
      onClick: () => o(e - 1)
    }), /* @__PURE__ */ r(b, {
      direction: "next",
      disabled: e >= t,
      size: i,
      variant: n,
      prevNextStyle: "icon-text",
      text: a,
      onClick: () => o(e + 1)
    })]
  });
}
function Ie({ currentPage: e, totalPages: t, siblingCount: i, size: n, shape: s, activeColor: a, previousText: o, nextText: d, onPageChange: l, showPageNumbers: u }) {
  return /* @__PURE__ */ m("div", {
    className: "flex items-start gap-1.5",
    children: [
      /* @__PURE__ */ r(b, {
        direction: "previous",
        disabled: e <= 1,
        size: n,
        variant: "outlined",
        prevNextStyle: "icon-text",
        text: o,
        onClick: () => l(e - 1)
      }),
      u && /* @__PURE__ */ r(k, {
        currentPage: e,
        totalPages: t,
        siblingCount: i,
        size: n,
        variant: "outlined",
        shape: s,
        activeColor: a,
        onPageChange: l
      }),
      /* @__PURE__ */ r(b, {
        direction: "next",
        disabled: e >= t,
        size: n,
        variant: "outlined",
        prevNextStyle: "icon-text",
        text: d,
        onClick: () => l(e + 1)
      })
    ]
  });
}
function Se({ currentPage: e, totalPages: t, siblingCount: i, size: n, onPageChange: s }) {
  const a = L(e, t, i), o = x[n], d = c(h, "border-y border-s border-input", o.sq, o.text);
  return /* @__PURE__ */ m("div", {
    className: "inline-flex items-start",
    children: [
      /* @__PURE__ */ r("button", {
        type: "button",
        onClick: () => s(e - 1),
        disabled: e <= 1,
        "aria-label": "Go to previous page",
        className: c(d, "rounded-s-lg text-secondary-foreground hover:bg-muted"),
        children: /* @__PURE__ */ r(C, { className: c(o.icon, "rtl:rotate-180") })
      }),
      a.map((l, u) => /* @__PURE__ */ r("button", {
        type: "button",
        onClick: () => l !== "ellipsis" && s(l),
        disabled: l === "ellipsis",
        "aria-current": l === e ? "page" : void 0,
        "aria-label": l === "ellipsis" ? "More pages" : `Go to page ${l}`,
        className: c(d, l === e ? "bg-accent text-accent-foreground" : "text-foreground hover:bg-muted", l === "ellipsis" && "pointer-events-none"),
        children: l === "ellipsis" ? /* @__PURE__ */ r(j, { className: o.icon }) : l
      }, G(l, a, u))),
      /* @__PURE__ */ r("button", {
        type: "button",
        onClick: () => s(e + 1),
        disabled: e >= t,
        "aria-label": "Go to next page",
        className: c(d, "rounded-e-lg border-e text-secondary-foreground hover:bg-muted"),
        children: /* @__PURE__ */ r(w, { className: c(o.icon, "rtl:rotate-180") })
      })
    ]
  });
}
function Te({ currentPage: e, totalPages: t, size: i, onPageChange: n }) {
  const s = x[i], a = c(h, "border-y border-s border-border", s.sq);
  return /* @__PURE__ */ m("div", {
    className: "inline-flex items-start",
    children: [
      /* @__PURE__ */ r("button", {
        type: "button",
        onClick: () => n(e - 1),
        disabled: e <= 1,
        "aria-label": "Go to previous page",
        className: c(a, "rounded-s-md text-secondary-foreground hover:bg-muted"),
        children: /* @__PURE__ */ r(C, { className: c(s.icon, "rtl:rotate-180") })
      }),
      /* @__PURE__ */ m("div", {
        className: c("inline-flex items-center justify-center border-y border-s border-input", s.h, "px-4", s.text, "font-medium text-foreground"),
        children: [/* @__PURE__ */ r("span", { children: e }), /* @__PURE__ */ m("span", {
          className: "text-muted-foreground",
          children: ["/", t]
        })]
      }),
      /* @__PURE__ */ r("button", {
        type: "button",
        onClick: () => n(e + 1),
        disabled: e >= t,
        "aria-label": "Go to next page",
        className: c(a, "rounded-e-md border-e text-secondary-foreground hover:bg-muted"),
        children: /* @__PURE__ */ r(w, { className: c(s.icon, "rtl:rotate-180") })
      })
    ]
  });
}
function _e({ currentPage: e, totalPages: t, siblingCount: i, size: n, shape: s, activeColor: a, onPageChange: o, showPageNumbers: d }) {
  return /* @__PURE__ */ m("div", {
    className: "flex items-center gap-1.5",
    children: [
      /* @__PURE__ */ r(N, {
        direction: "previous",
        disabled: e <= 1,
        size: n,
        onClick: () => o(e - 1)
      }),
      d && /* @__PURE__ */ r(k, {
        currentPage: e,
        totalPages: t,
        siblingCount: i,
        size: n,
        variant: "default",
        shape: s,
        activeColor: a,
        onPageChange: o
      }),
      /* @__PURE__ */ r(N, {
        direction: "next",
        disabled: e >= t,
        size: n,
        onClick: () => o(e + 1)
      })
    ]
  });
}
function Ae({ currentPage: e, totalPages: t, siblingCount: i, size: n, shape: s, activeColor: a, onPageChange: o, showPageNumbers: d }) {
  const l = x[n];
  return /* @__PURE__ */ m("div", {
    className: "flex items-center gap-1.5",
    children: [
      /* @__PURE__ */ m("button", {
        type: "button",
        onClick: () => o(1),
        disabled: e <= 1,
        className: c(h, g, "rounded-md text-secondary-foreground hover:bg-muted", l.h, l.pxNav, l.gap, l.text),
        children: [/* @__PURE__ */ r(O, { className: c(l.icon, "rtl:rotate-180") }), /* @__PURE__ */ r("span", { children: "First" })]
      }),
      /* @__PURE__ */ r(N, {
        direction: "previous",
        disabled: e <= 1,
        size: n,
        onClick: () => o(e - 1)
      }),
      d && /* @__PURE__ */ r(k, {
        currentPage: e,
        totalPages: t,
        siblingCount: i,
        size: n,
        variant: "default",
        shape: s,
        activeColor: a,
        onPageChange: o
      }),
      /* @__PURE__ */ r(N, {
        direction: "next",
        disabled: e >= t,
        size: n,
        onClick: () => o(e + 1)
      }),
      /* @__PURE__ */ m("button", {
        type: "button",
        onClick: () => o(t),
        disabled: e >= t,
        className: c(h, g, "rounded-md text-secondary-foreground hover:bg-muted", l.h, l.pxNav, l.gap, l.text),
        children: [/* @__PURE__ */ r("span", { children: "Last" }), /* @__PURE__ */ r(V, { className: c(l.icon, "rtl:rotate-180") })]
      })
    ]
  });
}
function Le({ currentPage: e, totalPages: t, siblingCount: i, size: n, shape: s, activeColor: a, previousText: o, nextText: d, onPageChange: l, showPageNumbers: u }) {
  return /* @__PURE__ */ m("div", {
    className: "flex w-full items-center justify-between",
    children: [/* @__PURE__ */ r(I, {
      currentPage: e,
      totalPages: t,
      size: n
    }), /* @__PURE__ */ m("div", {
      className: "flex items-center gap-1",
      children: [
        /* @__PURE__ */ r(b, {
          direction: "previous",
          disabled: e <= 1,
          size: n,
          variant: "default",
          prevNextStyle: "icon-text",
          text: o,
          onClick: () => l(e - 1)
        }),
        u && /* @__PURE__ */ r(k, {
          currentPage: e,
          totalPages: t,
          siblingCount: i,
          size: n,
          variant: "default",
          shape: s,
          activeColor: a,
          onPageChange: l
        }),
        /* @__PURE__ */ r(b, {
          direction: "next",
          disabled: e >= t,
          size: n,
          variant: "default",
          prevNextStyle: "icon-text",
          text: d,
          onClick: () => l(e + 1)
        })
      ]
    })]
  });
}
function Ge({ currentPage: e, totalPages: t, size: i, onPageChange: n }) {
  return /* @__PURE__ */ m("div", {
    className: "flex w-full items-center justify-between gap-1",
    children: [
      /* @__PURE__ */ r(N, {
        direction: "previous",
        disabled: e <= 1,
        size: i,
        onClick: () => n(e - 1)
      }),
      /* @__PURE__ */ r(I, {
        currentPage: e,
        totalPages: t,
        size: i
      }),
      /* @__PURE__ */ r(N, {
        direction: "next",
        disabled: e >= t,
        size: i,
        onClick: () => n(e + 1)
      })
    ]
  });
}
function Ee({ currentPage: e, totalPages: t, siblingCount: i, size: n, shape: s, activeColor: a, previousText: o, onPageChange: d, showPageNumbers: l, itemsPerPage: u, perPageOptions: f, onPerPageChange: p }) {
  const v = x[n];
  return /* @__PURE__ */ m("div", {
    className: "flex items-center gap-1.5",
    children: [
      /* @__PURE__ */ r(I, {
        currentPage: e,
        totalPages: t,
        size: n
      }),
      /* @__PURE__ */ r(b, {
        direction: "previous",
        disabled: e <= 1,
        size: n,
        variant: "default",
        prevNextStyle: "icon-text",
        text: o,
        onClick: () => d(e - 1)
      }),
      l && /* @__PURE__ */ r(k, {
        currentPage: e,
        totalPages: t,
        siblingCount: i,
        size: n,
        variant: "default",
        shape: s,
        activeColor: a,
        onPageChange: d
      }),
      p && /* @__PURE__ */ m("div", {
        className: c("relative inline-flex items-center justify-center rounded-md border border-border font-medium", v.h, "px-4", v.gap, v.text, "text-foreground"),
        children: [
          /* @__PURE__ */ r("select", {
            value: u,
            onChange: (y) => p(Number(y.target.value)),
            className: "absolute inset-0 cursor-pointer opacity-0",
            "aria-label": "Items per page",
            children: (f ?? [
              10,
              20,
              50
            ]).map((y) => /* @__PURE__ */ m("option", {
              value: y,
              children: [y, "/page"]
            }, y))
          }),
          /* @__PURE__ */ m("span", { children: [u ?? 10, "/page"] }),
          /* @__PURE__ */ r(D, { className: v.icon })
        ]
      })
    ]
  });
}
function Fe({ currentPage: e, totalPages: t, size: i, onPageChange: n }) {
  const s = x[i];
  return /* @__PURE__ */ m("div", {
    className: "flex items-center gap-1",
    children: [
      /* @__PURE__ */ r(N, {
        direction: "previous",
        disabled: e <= 1,
        size: i,
        onClick: () => n(e - 1)
      }),
      /* @__PURE__ */ m("div", {
        className: c("relative inline-flex items-center justify-center rounded-xl border border-border font-medium", s.h, "px-4", s.gap, s.text, "text-foreground"),
        children: [
          /* @__PURE__ */ r("select", {
            value: e,
            onChange: (a) => n(Number(a.target.value)),
            className: "absolute inset-0 cursor-pointer opacity-0",
            "aria-label": "Select page",
            children: Array.from({ length: t }, (a, o) => /* @__PURE__ */ m("option", {
              value: o + 1,
              children: ["Page ", o + 1]
            }, o + 1))
          }),
          /* @__PURE__ */ m("span", { children: ["Page ", e] }),
          /* @__PURE__ */ r(D, { className: s.icon })
        ]
      }),
      /* @__PURE__ */ r(N, {
        direction: "next",
        disabled: e >= t,
        size: i,
        onClick: () => n(e + 1)
      })
    ]
  });
}
function qe({ currentPage: e, totalPages: t, siblingCount: i, size: n, onPageChange: s }) {
  const a = L(e, t, i), o = x[n];
  return /* @__PURE__ */ r("div", {
    className: "flex items-start gap-1",
    children: a.map((d, l) => d === "ellipsis" ? /* @__PURE__ */ r(E, {
      size: n,
      shape: "square"
    }, G(d, a, l)) : /* @__PURE__ */ r("button", {
      type: "button",
      onClick: () => s(d),
      "aria-current": d === e ? "page" : void 0,
      className: c(h, g, o.sq, o.text, d === e ? "border-b-2 border-foreground text-foreground" : "text-foreground hover:bg-muted"),
      children: d
    }, d))
  });
}
function Me({ currentPage: e, totalPages: t, size: i, previousText: n, nextText: s, onPageChange: a }) {
  return /* @__PURE__ */ m("div", {
    className: "flex items-center gap-1",
    children: [/* @__PURE__ */ r(b, {
      direction: "previous",
      disabled: e <= 1,
      size: i,
      variant: "outlined",
      prevNextStyle: "icon-text",
      text: n,
      onClick: () => a(e - 1)
    }), /* @__PURE__ */ r(b, {
      direction: "next",
      disabled: e >= t,
      size: i,
      variant: "outlined",
      prevNextStyle: "icon-text",
      text: s,
      onClick: () => a(e + 1)
    })]
  });
}
function Be({ currentPage: e, totalPages: t, size: i, previousText: n, nextText: s, onPageChange: a }) {
  const o = x[i];
  return /* @__PURE__ */ m("div", {
    className: "inline-flex items-center",
    children: [/* @__PURE__ */ r("button", {
      type: "button",
      onClick: () => a(e - 1),
      disabled: e <= 1,
      className: c(h, "rounded-s-md border border-border bg-background text-foreground hover:bg-muted", o.h, o.pxNav, o.gap, o.text),
      children: n
    }), /* @__PURE__ */ r("button", {
      type: "button",
      onClick: () => a(e + 1),
      disabled: e >= t,
      className: c(h, "rounded-e-md border border-s-0 border-border bg-primary/10 text-foreground hover:bg-muted", o.h, o.pxNav, o.gap, o.text),
      children: s
    })]
  });
}
function De(e) {
  switch (e) {
    case "page-default":
      return {
        resolvedType: "default",
        card: !1
      };
    case "page-minimal":
      return {
        resolvedType: "outline",
        card: !1,
        overrideVariant: "outlined"
      };
    case "card-default":
      return {
        resolvedType: "default",
        card: !0,
        overrideVariant: "outlined"
      };
    case "card-minimal":
      return {
        resolvedType: "page-number",
        card: !0
      };
    case "card-button-group":
      return {
        resolvedType: "combine",
        card: !1
      };
    default:
      return {
        resolvedType: e,
        card: !1
      };
  }
}
var je = {
  default: Q,
  "previous-next": we,
  "with-buttons": Ie,
  combine: Se,
  "combine-steps": Te,
  minimal: _e,
  "first-last": Ae,
  "page-number": Le,
  "left-right-chevron": Ge,
  "page-dropdown": Ee,
  "page-dropdown-nav": Fe,
  "with-underline": qe,
  outline: Me,
  "box-style": Be
};
function Oe({ className: e, type: t = "default", size: i = "md", variant: n = "default", shape: s = "square", prevNextStyle: a = "icon-text", currentPage: o = 1, totalPages: d = 10, siblingCount: l = 1, onPageChange: u, showPageNumbers: f = !0, previousText: p = "Previous", nextText: v = "Next", itemsPerPage: y, perPageOptions: X, onPerPageChange: Y, activeColor: Z = "primary", ...P }) {
  const ee = fe(i), S = W(d, ve), te = K(o, S), ne = A(l, $), F = Ne(X), re = ye(y, F), { resolvedType: ie, card: oe, overrideVariant: se } = De(t), ae = {
    currentPage: te,
    totalPages: S,
    siblingCount: ne,
    size: ee,
    variant: se ?? n,
    shape: s === "circle" ? "rounded" : s,
    prevNextStyle: a,
    activeColor: Z,
    previousText: p,
    nextText: v,
    onPageChange: (q) => {
      if (!u || !Number.isFinite(q)) return;
      const T = Math.floor(q);
      T >= 1 && T <= S && u(T);
    },
    showPageNumbers: f,
    itemsPerPage: re,
    perPageOptions: F,
    onPerPageChange: Y
  }, le = je[ie] ?? Q;
  return /* @__PURE__ */ r("nav", {
    "aria-label": "pagination",
    "data-slot": "pagination",
    className: c("flex w-full", oe && "rounded-xl border border-border bg-background p-4 dark:border-border dark:bg-muted", e),
    ...P,
    children: /* @__PURE__ */ r(le, { ...ae })
  });
}
Oe.displayName = "Pagination";
export {
  Oe as t
};

//# sourceMappingURL=Pagination.js.map