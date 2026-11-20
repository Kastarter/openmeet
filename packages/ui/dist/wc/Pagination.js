import { t as le } from "./vendor/react.js";
import { t as E } from "./dist.js";
import { t as F } from "./createLucideIcon.js";
import { t as M } from "./chevron-down.js";
import { t as g } from "./chevron-left.js";
import { t as k } from "./chevron-right.js";
import { t as B } from "./ellipsis.js";
import { n as c } from "./utils.js";
var de = [["path", {
  d: "m11 17-5-5 5-5",
  key: "13zhaf"
}], ["path", {
  d: "m18 17-5-5 5-5",
  key: "h8a8et"
}]], D = F("chevrons-left", de), ce = [["path", {
  d: "m6 17 5-5-5-5",
  key: "xnjwq"
}], ["path", {
  d: "m13 17 5-5-5-5",
  key: "17xmmf"
}]], O = F("chevrons-right", ce), t = le(), p = {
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
}, ue = {
  primary: "bg-primary text-primary-foreground",
  info: "bg-info text-primary-foreground",
  warning: "bg-warning text-primary-foreground",
  success: "bg-success text-primary-foreground",
  destructive: "bg-destructive text-primary-foreground"
};
function xe(e) {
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
var V = (e) => e === "outlined" ? "border border-border bg-background/60 backdrop-blur-sm text-secondary-foreground hover:bg-muted" : "text-secondary-foreground hover:bg-muted", R = (e) => e === "rounded" ? "rounded-full" : "rounded-xl", me = {
  previous: g,
  next: k,
  first: D,
  last: O
}, fe = {
  previous: "Go to previous page",
  next: "Go to next page",
  first: "Go to first page",
  last: "Go to last page"
}, pe = 3, be = 10, U = 1, z = 1, _ = [
  10,
  20,
  50
];
function $(e, s) {
  return typeof e == "number" && Number.isFinite(e) && e > 0 ? Math.floor(e) : s;
}
function S(e, s) {
  return typeof e == "number" && Number.isFinite(e) && e >= 0 ? Math.floor(e) : s;
}
function W(e, s, r) {
  return Math.min(r, Math.max(s, Math.floor(e)));
}
function H(e, s) {
  return typeof e != "number" || !Number.isFinite(e) ? U : W(e, 1, s);
}
function ve(e, s) {
  return s <= 0 || typeof e != "number" || !Number.isFinite(e) ? 0 : W(e, 0, s - 1);
}
function he(e) {
  if (!e) return _;
  const s = Array.from(new Set(e.filter((r) => Number.isFinite(r) && r > 0).map((r) => Math.floor(r))));
  return s.length > 0 ? s : _;
}
function Ne(e, s) {
  return typeof e == "number" && Number.isFinite(e) && e > 0 ? Math.floor(e) : s[0] ?? _[0];
}
var ye = E("flex items-center justify-center", {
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
}), je = E("shrink-0 rounded-full", {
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
function ge({ className: e, total: s = 3, current: r = 0, variant: n = "dot", size: o = "md", framed: a = !1, onDotClick: i, ...d }) {
  const l = S(s, pe), u = ve(r, l);
  return /* @__PURE__ */ (0, t.jsx)("div", {
    className: c(ye({
      size: o,
      style: n,
      framed: a
    }), e),
    role: "tablist",
    "aria-label": "Pagination dots",
    ...d,
    children: Array.from({ length: l }, (x, m) => m + 1).map((x) => {
      const m = x - 1;
      return /* @__PURE__ */ (0, t.jsx)("button", {
        type: "button",
        role: "tab",
        "aria-selected": m === u,
        "aria-label": `Go to page ${x}`,
        onClick: () => i?.(m),
        className: c(je({
          size: o,
          style: n,
          current: m === u
        }), i && "cursor-pointer transition-colors duration-200 ease-smooth motion-reduce:transition-none", !i && "cursor-default")
      }, x);
    })
  });
}
ge.displayName = "PaginationDots";
function T(e, s, r) {
  const n = $(s, U), o = H(e, n), a = S(r, z);
  if (n <= a * 2 + 5) return Array.from({ length: n }, (x, m) => m + 1);
  const i = Math.max(o - a, 1), d = Math.min(o + a, n), l = i > 2, u = d < n - 1;
  if (!l && u) {
    const x = 3 + 2 * a;
    return [
      ...Array.from({ length: x }, (m, b) => b + 1),
      "ellipsis",
      n
    ];
  }
  if (l && !u) {
    const x = 3 + 2 * a;
    return [
      1,
      "ellipsis",
      ...Array.from({ length: x }, (m, b) => n - x + b + 1)
    ];
  }
  return [
    1,
    "ellipsis",
    ...Array.from({ length: d - i + 1 }, (x, m) => i + m),
    "ellipsis",
    n
  ];
}
function A(e, s, r) {
  return e !== "ellipsis" ? e : `ellipsis:${s[r - 1] ?? "start"}:${s[r + 1] ?? "end"}`;
}
var v = "relative inline-flex items-center justify-center font-medium shrink-0 select-none outline-none transition-[color,background-color,border-color,box-shadow] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50", y = 'before:absolute before:left-1/2 before:top-1/2 before:h-full before:min-h-11 before:w-full before:min-w-11 before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-[inherit] before:content-[""]';
function K({ page: e, isActive: s, size: r, variant: n, shape: o, activeColor: a, onClick: i }) {
  const d = p[r];
  return /* @__PURE__ */ (0, t.jsx)("button", {
    type: "button",
    onClick: i,
    "aria-current": s ? "page" : void 0,
    className: c(v, y, d.sq, d.text, R(o), s ? ue[a] : V(n)),
    children: e
  });
}
K.displayName = "PageButton";
function L({ size: e, shape: s }) {
  const r = p[e];
  return /* @__PURE__ */ (0, t.jsx)("span", {
    "aria-hidden": !0,
    className: c("inline-flex items-center justify-center text-muted-foreground shrink-0", r.sq, R(s)),
    children: /* @__PURE__ */ (0, t.jsx)(B, { className: r.icon })
  });
}
L.displayName = "EllipsisIndicator";
function f({ direction: e, disabled: s, size: r, variant: n, prevNextStyle: o, text: a, onClick: i }) {
  const d = p[r], l = o === "icon-only", u = e === "previous" ? g : k;
  return /* @__PURE__ */ (0, t.jsxs)("button", {
    type: "button",
    onClick: i,
    disabled: s,
    "aria-label": e === "previous" ? "Go to previous page" : "Go to next page",
    className: c(v, y, "rounded-xl", l ? d.sq : [
      d.h,
      d.pxNav,
      d.gap
    ], d.text, V(n)),
    children: [
      e === "previous" && /* @__PURE__ */ (0, t.jsx)(u, { className: c(d.icon, "rtl:rotate-180") }),
      !l && /* @__PURE__ */ (0, t.jsx)("span", { children: a }),
      e === "next" && /* @__PURE__ */ (0, t.jsx)(u, { className: c(d.icon, "rtl:rotate-180") })
    ]
  });
}
f.displayName = "NavButton";
function h({ direction: e, disabled: s, size: r, onClick: n, className: o }) {
  const a = p[r], i = me[e];
  return /* @__PURE__ */ (0, t.jsx)("button", {
    type: "button",
    onClick: n,
    disabled: s,
    "aria-label": fe[e],
    className: c(v, y, "rounded-xl text-secondary-foreground hover:bg-muted", a.sq, o),
    children: /* @__PURE__ */ (0, t.jsx)(i, { className: c(a.icon, "rtl:rotate-180") })
  });
}
h.displayName = "IconNavButton";
function C({ currentPage: e, totalPages: s, size: r }) {
  const n = p[r];
  return /* @__PURE__ */ (0, t.jsxs)("span", {
    className: c("text-muted-foreground whitespace-nowrap", n.text),
    children: [
      "Page ",
      /* @__PURE__ */ (0, t.jsx)("span", {
        className: "text-foreground",
        children: e
      }),
      " of",
      " ",
      /* @__PURE__ */ (0, t.jsx)("span", {
        className: "text-foreground",
        children: s
      })
    ]
  });
}
C.displayName = "PageInfo";
function j({ currentPage: e, totalPages: s, siblingCount: r, size: n, variant: o, shape: a, activeColor: i, onPageChange: d }) {
  const l = T(e, s, r);
  return /* @__PURE__ */ (0, t.jsx)(t.Fragment, { children: l.map((u, x) => u === "ellipsis" ? /* @__PURE__ */ (0, t.jsx)(L, {
    size: n,
    shape: a
  }, A(u, l, x)) : /* @__PURE__ */ (0, t.jsx)(K, {
    page: u,
    isActive: u === e,
    size: n,
    variant: o,
    shape: a,
    activeColor: i,
    onClick: () => d(u)
  }, u)) });
}
function J({ currentPage: e, totalPages: s, siblingCount: r, size: n, variant: o, shape: a, prevNextStyle: i, activeColor: d, previousText: l, nextText: u, onPageChange: x, showPageNumbers: m }) {
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    className: "flex items-center gap-1",
    children: [
      /* @__PURE__ */ (0, t.jsx)(f, {
        direction: "previous",
        disabled: e <= 1,
        size: n,
        variant: o,
        prevNextStyle: i,
        text: l,
        onClick: () => x(e - 1)
      }),
      m && /* @__PURE__ */ (0, t.jsx)(j, {
        currentPage: e,
        totalPages: s,
        siblingCount: r,
        size: n,
        variant: o,
        shape: a,
        activeColor: d,
        onPageChange: x
      }),
      /* @__PURE__ */ (0, t.jsx)(f, {
        direction: "next",
        disabled: e >= s,
        size: n,
        variant: o,
        prevNextStyle: i,
        text: u,
        onClick: () => x(e + 1)
      })
    ]
  });
}
function ke({ currentPage: e, totalPages: s, size: r, variant: n, previousText: o, nextText: a, onPageChange: i }) {
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    className: "flex w-full items-center justify-between",
    children: [/* @__PURE__ */ (0, t.jsx)(f, {
      direction: "previous",
      disabled: e <= 1,
      size: r,
      variant: n,
      prevNextStyle: "icon-text",
      text: o,
      onClick: () => i(e - 1)
    }), /* @__PURE__ */ (0, t.jsx)(f, {
      direction: "next",
      disabled: e >= s,
      size: r,
      variant: n,
      prevNextStyle: "icon-text",
      text: a,
      onClick: () => i(e + 1)
    })]
  });
}
function Ce({ currentPage: e, totalPages: s, siblingCount: r, size: n, shape: o, activeColor: a, previousText: i, nextText: d, onPageChange: l, showPageNumbers: u }) {
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    className: "flex items-start gap-1.5",
    children: [
      /* @__PURE__ */ (0, t.jsx)(f, {
        direction: "previous",
        disabled: e <= 1,
        size: n,
        variant: "outlined",
        prevNextStyle: "icon-text",
        text: i,
        onClick: () => l(e - 1)
      }),
      u && /* @__PURE__ */ (0, t.jsx)(j, {
        currentPage: e,
        totalPages: s,
        siblingCount: r,
        size: n,
        variant: "outlined",
        shape: o,
        activeColor: a,
        onPageChange: l
      }),
      /* @__PURE__ */ (0, t.jsx)(f, {
        direction: "next",
        disabled: e >= s,
        size: n,
        variant: "outlined",
        prevNextStyle: "icon-text",
        text: d,
        onClick: () => l(e + 1)
      })
    ]
  });
}
function we({ currentPage: e, totalPages: s, siblingCount: r, size: n, onPageChange: o }) {
  const a = T(e, s, r), i = p[n], d = c(v, "border-y border-s border-input", i.sq, i.text);
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    className: "inline-flex items-start",
    children: [
      /* @__PURE__ */ (0, t.jsx)("button", {
        type: "button",
        onClick: () => o(e - 1),
        disabled: e <= 1,
        "aria-label": "Go to previous page",
        className: c(d, "rounded-s-lg text-secondary-foreground hover:bg-muted"),
        children: /* @__PURE__ */ (0, t.jsx)(g, { className: c(i.icon, "rtl:rotate-180") })
      }),
      a.map((l, u) => /* @__PURE__ */ (0, t.jsx)("button", {
        type: "button",
        onClick: () => l !== "ellipsis" && o(l),
        disabled: l === "ellipsis",
        "aria-current": l === e ? "page" : void 0,
        "aria-label": l === "ellipsis" ? "More pages" : `Go to page ${l}`,
        className: c(d, l === e ? "bg-accent text-accent-foreground" : "text-foreground hover:bg-muted", l === "ellipsis" && "pointer-events-none"),
        children: l === "ellipsis" ? /* @__PURE__ */ (0, t.jsx)(B, { className: i.icon }) : l
      }, A(l, a, u))),
      /* @__PURE__ */ (0, t.jsx)("button", {
        type: "button",
        onClick: () => o(e + 1),
        disabled: e >= s,
        "aria-label": "Go to next page",
        className: c(d, "rounded-e-lg border-e text-secondary-foreground hover:bg-muted"),
        children: /* @__PURE__ */ (0, t.jsx)(k, { className: c(i.icon, "rtl:rotate-180") })
      })
    ]
  });
}
function Ie({ currentPage: e, totalPages: s, size: r, onPageChange: n }) {
  const o = p[r], a = c(v, "border-y border-s border-border", o.sq);
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    className: "inline-flex items-start",
    children: [
      /* @__PURE__ */ (0, t.jsx)("button", {
        type: "button",
        onClick: () => n(e - 1),
        disabled: e <= 1,
        "aria-label": "Go to previous page",
        className: c(a, "rounded-s-md text-secondary-foreground hover:bg-muted"),
        children: /* @__PURE__ */ (0, t.jsx)(g, { className: c(o.icon, "rtl:rotate-180") })
      }),
      /* @__PURE__ */ (0, t.jsxs)("div", {
        className: c("inline-flex items-center justify-center border-y border-s border-input", o.h, "px-4", o.text, "font-medium text-foreground"),
        children: [/* @__PURE__ */ (0, t.jsx)("span", { children: e }), /* @__PURE__ */ (0, t.jsxs)("span", {
          className: "text-muted-foreground",
          children: ["/", s]
        })]
      }),
      /* @__PURE__ */ (0, t.jsx)("button", {
        type: "button",
        onClick: () => n(e + 1),
        disabled: e >= s,
        "aria-label": "Go to next page",
        className: c(a, "rounded-e-md border-e text-secondary-foreground hover:bg-muted"),
        children: /* @__PURE__ */ (0, t.jsx)(k, { className: c(o.icon, "rtl:rotate-180") })
      })
    ]
  });
}
function _e({ currentPage: e, totalPages: s, siblingCount: r, size: n, shape: o, activeColor: a, onPageChange: i, showPageNumbers: d }) {
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    className: "flex items-center gap-1.5",
    children: [
      /* @__PURE__ */ (0, t.jsx)(h, {
        direction: "previous",
        disabled: e <= 1,
        size: n,
        onClick: () => i(e - 1)
      }),
      d && /* @__PURE__ */ (0, t.jsx)(j, {
        currentPage: e,
        totalPages: s,
        siblingCount: r,
        size: n,
        variant: "default",
        shape: o,
        activeColor: a,
        onPageChange: i
      }),
      /* @__PURE__ */ (0, t.jsx)(h, {
        direction: "next",
        disabled: e >= s,
        size: n,
        onClick: () => i(e + 1)
      })
    ]
  });
}
function Se({ currentPage: e, totalPages: s, siblingCount: r, size: n, shape: o, activeColor: a, onPageChange: i, showPageNumbers: d }) {
  const l = p[n];
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    className: "flex items-center gap-1.5",
    children: [
      /* @__PURE__ */ (0, t.jsxs)("button", {
        type: "button",
        onClick: () => i(1),
        disabled: e <= 1,
        className: c(v, y, "rounded-md text-secondary-foreground hover:bg-muted", l.h, l.pxNav, l.gap, l.text),
        children: [/* @__PURE__ */ (0, t.jsx)(D, { className: c(l.icon, "rtl:rotate-180") }), /* @__PURE__ */ (0, t.jsx)("span", { children: "First" })]
      }),
      /* @__PURE__ */ (0, t.jsx)(h, {
        direction: "previous",
        disabled: e <= 1,
        size: n,
        onClick: () => i(e - 1)
      }),
      d && /* @__PURE__ */ (0, t.jsx)(j, {
        currentPage: e,
        totalPages: s,
        siblingCount: r,
        size: n,
        variant: "default",
        shape: o,
        activeColor: a,
        onPageChange: i
      }),
      /* @__PURE__ */ (0, t.jsx)(h, {
        direction: "next",
        disabled: e >= s,
        size: n,
        onClick: () => i(e + 1)
      }),
      /* @__PURE__ */ (0, t.jsxs)("button", {
        type: "button",
        onClick: () => i(s),
        disabled: e >= s,
        className: c(v, y, "rounded-md text-secondary-foreground hover:bg-muted", l.h, l.pxNav, l.gap, l.text),
        children: [/* @__PURE__ */ (0, t.jsx)("span", { children: "Last" }), /* @__PURE__ */ (0, t.jsx)(O, { className: c(l.icon, "rtl:rotate-180") })]
      })
    ]
  });
}
function Te({ currentPage: e, totalPages: s, siblingCount: r, size: n, shape: o, activeColor: a, previousText: i, nextText: d, onPageChange: l, showPageNumbers: u }) {
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    className: "flex w-full items-center justify-between",
    children: [/* @__PURE__ */ (0, t.jsx)(C, {
      currentPage: e,
      totalPages: s,
      size: n
    }), /* @__PURE__ */ (0, t.jsxs)("div", {
      className: "flex items-center gap-1",
      children: [
        /* @__PURE__ */ (0, t.jsx)(f, {
          direction: "previous",
          disabled: e <= 1,
          size: n,
          variant: "default",
          prevNextStyle: "icon-text",
          text: i,
          onClick: () => l(e - 1)
        }),
        u && /* @__PURE__ */ (0, t.jsx)(j, {
          currentPage: e,
          totalPages: s,
          siblingCount: r,
          size: n,
          variant: "default",
          shape: o,
          activeColor: a,
          onPageChange: l
        }),
        /* @__PURE__ */ (0, t.jsx)(f, {
          direction: "next",
          disabled: e >= s,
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
function Ae({ currentPage: e, totalPages: s, size: r, onPageChange: n }) {
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    className: "flex w-full items-center justify-between gap-1",
    children: [
      /* @__PURE__ */ (0, t.jsx)(h, {
        direction: "previous",
        disabled: e <= 1,
        size: r,
        onClick: () => n(e - 1)
      }),
      /* @__PURE__ */ (0, t.jsx)(C, {
        currentPage: e,
        totalPages: s,
        size: r
      }),
      /* @__PURE__ */ (0, t.jsx)(h, {
        direction: "next",
        disabled: e >= s,
        size: r,
        onClick: () => n(e + 1)
      })
    ]
  });
}
function Le({ currentPage: e, totalPages: s, siblingCount: r, size: n, shape: o, activeColor: a, previousText: i, onPageChange: d, showPageNumbers: l, itemsPerPage: u, perPageOptions: x, onPerPageChange: m }) {
  const b = p[n];
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    className: "flex items-center gap-1.5",
    children: [
      /* @__PURE__ */ (0, t.jsx)(C, {
        currentPage: e,
        totalPages: s,
        size: n
      }),
      /* @__PURE__ */ (0, t.jsx)(f, {
        direction: "previous",
        disabled: e <= 1,
        size: n,
        variant: "default",
        prevNextStyle: "icon-text",
        text: i,
        onClick: () => d(e - 1)
      }),
      l && /* @__PURE__ */ (0, t.jsx)(j, {
        currentPage: e,
        totalPages: s,
        siblingCount: r,
        size: n,
        variant: "default",
        shape: o,
        activeColor: a,
        onPageChange: d
      }),
      m && /* @__PURE__ */ (0, t.jsxs)("div", {
        className: c("relative inline-flex items-center justify-center rounded-md border border-border font-medium", b.h, "px-4", b.gap, b.text, "text-foreground"),
        children: [
          /* @__PURE__ */ (0, t.jsx)("select", {
            value: u,
            onChange: (N) => m(Number(N.target.value)),
            className: "absolute inset-0 cursor-pointer opacity-0",
            "aria-label": "Items per page",
            children: (x ?? [
              10,
              20,
              50
            ]).map((N) => /* @__PURE__ */ (0, t.jsxs)("option", {
              value: N,
              children: [N, "/page"]
            }, N))
          }),
          /* @__PURE__ */ (0, t.jsxs)("span", { children: [u ?? 10, "/page"] }),
          /* @__PURE__ */ (0, t.jsx)(M, { className: b.icon })
        ]
      })
    ]
  });
}
function Ge({ currentPage: e, totalPages: s, size: r, onPageChange: n }) {
  const o = p[r];
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    className: "flex items-center gap-1",
    children: [
      /* @__PURE__ */ (0, t.jsx)(h, {
        direction: "previous",
        disabled: e <= 1,
        size: r,
        onClick: () => n(e - 1)
      }),
      /* @__PURE__ */ (0, t.jsxs)("div", {
        className: c("relative inline-flex items-center justify-center rounded-xl border border-border font-medium", o.h, "px-4", o.gap, o.text, "text-foreground"),
        children: [
          /* @__PURE__ */ (0, t.jsx)("select", {
            value: e,
            onChange: (a) => n(Number(a.target.value)),
            className: "absolute inset-0 cursor-pointer opacity-0",
            "aria-label": "Select page",
            children: Array.from({ length: s }, (a, i) => /* @__PURE__ */ (0, t.jsxs)("option", {
              value: i + 1,
              children: ["Page ", i + 1]
            }, i + 1))
          }),
          /* @__PURE__ */ (0, t.jsxs)("span", { children: ["Page ", e] }),
          /* @__PURE__ */ (0, t.jsx)(M, { className: o.icon })
        ]
      }),
      /* @__PURE__ */ (0, t.jsx)(h, {
        direction: "next",
        disabled: e >= s,
        size: r,
        onClick: () => n(e + 1)
      })
    ]
  });
}
function qe({ currentPage: e, totalPages: s, siblingCount: r, size: n, onPageChange: o }) {
  const a = T(e, s, r), i = p[n];
  return /* @__PURE__ */ (0, t.jsx)("div", {
    className: "flex items-start gap-1",
    children: a.map((d, l) => d === "ellipsis" ? /* @__PURE__ */ (0, t.jsx)(L, {
      size: n,
      shape: "square"
    }, A(d, a, l)) : /* @__PURE__ */ (0, t.jsx)("button", {
      type: "button",
      onClick: () => o(d),
      "aria-current": d === e ? "page" : void 0,
      className: c(v, y, i.sq, i.text, d === e ? "border-b-2 border-foreground text-foreground" : "text-foreground hover:bg-muted"),
      children: d
    }, d))
  });
}
function Ee({ currentPage: e, totalPages: s, size: r, previousText: n, nextText: o, onPageChange: a }) {
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    className: "flex items-center gap-1",
    children: [/* @__PURE__ */ (0, t.jsx)(f, {
      direction: "previous",
      disabled: e <= 1,
      size: r,
      variant: "outlined",
      prevNextStyle: "icon-text",
      text: n,
      onClick: () => a(e - 1)
    }), /* @__PURE__ */ (0, t.jsx)(f, {
      direction: "next",
      disabled: e >= s,
      size: r,
      variant: "outlined",
      prevNextStyle: "icon-text",
      text: o,
      onClick: () => a(e + 1)
    })]
  });
}
function Fe({ currentPage: e, totalPages: s, size: r, previousText: n, nextText: o, onPageChange: a }) {
  const i = p[r];
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    className: "inline-flex items-center",
    children: [/* @__PURE__ */ (0, t.jsx)("button", {
      type: "button",
      onClick: () => a(e - 1),
      disabled: e <= 1,
      className: c(v, "rounded-s-md border border-border bg-background text-foreground hover:bg-muted", i.h, i.pxNav, i.gap, i.text),
      children: n
    }), /* @__PURE__ */ (0, t.jsx)("button", {
      type: "button",
      onClick: () => a(e + 1),
      disabled: e >= s,
      className: c(v, "rounded-e-md border border-s-0 border-border bg-primary/10 text-foreground hover:bg-muted", i.h, i.pxNav, i.gap, i.text),
      children: o
    })]
  });
}
function Me(e) {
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
var Be = {
  default: J,
  "previous-next": ke,
  "with-buttons": Ce,
  combine: we,
  "combine-steps": Ie,
  minimal: _e,
  "first-last": Se,
  "page-number": Te,
  "left-right-chevron": Ae,
  "page-dropdown": Le,
  "page-dropdown-nav": Ge,
  "with-underline": qe,
  outline: Ee,
  "box-style": Fe
};
function De({ className: e, type: s = "default", size: r = "md", variant: n = "default", shape: o = "square", prevNextStyle: a = "icon-text", currentPage: i = 1, totalPages: d = 10, siblingCount: l = 1, onPageChange: u, showPageNumbers: x = !0, previousText: m = "Previous", nextText: b = "Next", itemsPerPage: N, perPageOptions: Q, onPerPageChange: X, activeColor: Y = "primary", ...Z }) {
  const P = xe(r), w = $(d, be), ee = H(i, w), te = S(l, z), G = he(Q), se = Ne(N, G), { resolvedType: ne, card: re, overrideVariant: ie } = Me(s), oe = {
    currentPage: ee,
    totalPages: w,
    siblingCount: te,
    size: P,
    variant: ie ?? n,
    shape: o === "circle" ? "rounded" : o,
    prevNextStyle: a,
    activeColor: Y,
    previousText: m,
    nextText: b,
    onPageChange: (q) => {
      if (!u || !Number.isFinite(q)) return;
      const I = Math.floor(q);
      I >= 1 && I <= w && u(I);
    },
    showPageNumbers: x,
    itemsPerPage: se,
    perPageOptions: G,
    onPerPageChange: X
  }, ae = Be[ne] ?? J;
  return /* @__PURE__ */ (0, t.jsx)("nav", {
    "aria-label": "pagination",
    "data-slot": "pagination",
    className: c("flex w-full", re && "rounded-xl border border-border bg-background p-4 dark:border-border dark:bg-muted", e),
    ...Z,
    children: /* @__PURE__ */ (0, t.jsx)(ae, { ...oe })
  });
}
De.displayName = "Pagination";
export {
  De as t
};

//# sourceMappingURL=Pagination.js.map