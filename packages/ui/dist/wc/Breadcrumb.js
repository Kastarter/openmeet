import { a as _ } from "./rolldown-runtime.js";
import { i as S, t as $ } from "./vendor/react.js";
import { t as I } from "./dist.js";
import { t as E } from "./createLucideIcon.js";
import { t as d } from "./chevron-right.js";
import { t as P } from "./ellipsis.js";
import { t as w } from "./house.js";
import { u as q } from "./useRenderElement.js";
import { n as s } from "./utils.js";
import { t as z } from "./useRender.js";
var H = [["path", {
  d: "M22 2 2 22",
  key: "y4kqgn"
}]], M = E("slash", H), u = /* @__PURE__ */ _(S(), 1), a = $();
function c({ className: r, ...e }) {
  return /* @__PURE__ */ (0, a.jsx)("nav", {
    "aria-label": "breadcrumb",
    "data-slot": "breadcrumb",
    className: s(r),
    ...e
  });
}
function b({ className: r, ...e }) {
  return /* @__PURE__ */ (0, a.jsx)("ol", {
    "data-slot": "breadcrumb-list",
    className: s("text-muted-foreground gap-1.5 text-sm sm:gap-2.5 flex flex-wrap items-center break-words", r),
    ...e
  });
}
function p({ className: r, ...e }) {
  return /* @__PURE__ */ (0, a.jsx)("li", {
    "data-slot": "breadcrumb-item",
    className: s("gap-1.5 inline-flex items-center", r),
    ...e
  });
}
function m({ className: r, render: e, ...t }) {
  return z({
    defaultTagName: "a",
    props: q({ className: s("hover:text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-sm", r) }, t),
    render: e,
    state: { slot: "breadcrumb-link" }
  });
}
function f({ className: r, ...e }) {
  return /* @__PURE__ */ (0, a.jsx)("span", {
    "data-slot": "breadcrumb-page",
    role: "link",
    "aria-disabled": "true",
    "aria-current": "page",
    className: s("text-foreground font-normal", r),
    ...e
  });
}
function x({ children: r, className: e, ...t }) {
  return /* @__PURE__ */ (0, a.jsx)("li", {
    "data-slot": "breadcrumb-separator",
    role: "presentation",
    "aria-hidden": "true",
    className: s("[&>svg]:size-3.5", e),
    ...t,
    children: r ?? /* @__PURE__ */ (0, a.jsx)(d, { className: "rtl:rotate-180" })
  });
}
function R({ className: r, ...e }) {
  return /* @__PURE__ */ (0, a.jsxs)("span", {
    "data-slot": "breadcrumb-ellipsis",
    role: "presentation",
    "aria-hidden": "true",
    className: s("size-5 [&>svg]:size-4 flex items-center justify-center", r),
    ...e,
    children: [/* @__PURE__ */ (0, a.jsx)(P, {}), /* @__PURE__ */ (0, a.jsx)("span", {
      className: "sr-only",
      children: "More"
    })]
  });
}
c.displayName = "Breadcrumb";
b.displayName = "BreadcrumbList";
p.displayName = "BreadcrumbItem";
m.displayName = "BreadcrumbLink";
f.displayName = "BreadcrumbPage";
x.displayName = "BreadcrumbSeparator";
R.displayName = "BreadcrumbEllipsis";
var g = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-sm", l = I('inline-flex items-center transition-[color,opacity,background-color,border-color,text-decoration-color] duration-200 ease-out whitespace-nowrap relative before:absolute before:inset-x-0 before:top-1/2 before:-translate-y-1/2 before:min-h-11 before:content-[""] sm:before:content-none motion-reduce:transition-none', {
  variants: {
    variant: {
      text: "text-sm font-normal text-muted-foreground hover:text-foreground underline decoration-transparent underline-offset-4 hover:decoration-current/30",
      "soft-badge": "text-xs font-normal text-primary rounded-full px-2 py-0.5 bg-primary/10 hover:bg-primary/15",
      "outline-badge": "text-xs font-normal text-foreground rounded-full px-2 py-0.5 border border-muted-foreground/50 hover:border-muted-foreground"
    },
    isCurrent: {
      true: "",
      false: ""
    }
  },
  compoundVariants: [
    {
      variant: "text",
      isCurrent: !0,
      className: "text-foreground no-underline"
    },
    {
      variant: "text",
      isCurrent: !1,
      className: "text-muted-foreground"
    },
    {
      variant: "soft-badge",
      isCurrent: !0,
      className: "bg-primary/10"
    },
    {
      variant: "soft-badge",
      isCurrent: !1,
      className: "bg-primary/10 opacity-50"
    },
    {
      variant: "outline-badge",
      isCurrent: !0,
      className: "border-primary text-foreground"
    },
    {
      variant: "outline-badge",
      isCurrent: !1,
      className: "border-muted-foreground/50 opacity-50"
    }
  ],
  defaultVariants: {
    variant: "text",
    isCurrent: !1
  }
}), N = u.createContext({ separator: "chevron" }), V = () => u.useContext(N);
function i({ className: r, separator: e = "chevron", ring: t = !1, children: o, ...n }) {
  const L = u.useMemo(() => ({ separator: e }), [e]);
  return /* @__PURE__ */ (0, a.jsx)(N.Provider, {
    value: L,
    children: /* @__PURE__ */ (0, a.jsx)(c, {
      className: s(t && "inline-flex border border-ring/50 rounded-full px-2.5 py-0.5", r),
      ...n,
      children: o
    })
  });
}
function y({ className: r, ...e }) {
  return /* @__PURE__ */ (0, a.jsx)(b, {
    className: s("flex-nowrap gap-1", r),
    ...e
  });
}
function v({ className: r, ...e }) {
  return /* @__PURE__ */ (0, a.jsx)(p, {
    className: s("gap-1", r),
    ...e
  });
}
function B({ className: r, variant: e = "text", isCurrent: t = !1, ...o }) {
  return /* @__PURE__ */ (0, a.jsx)(m, {
    className: s(l({
      variant: e,
      isCurrent: t
    }), r),
    ...o
  });
}
function h({ className: r, variant: e = "text", ...t }) {
  return /* @__PURE__ */ (0, a.jsx)(f, {
    className: s(l({
      variant: e,
      isCurrent: !0
    }), r),
    ...t
  });
}
function j({ className: r, type: e, ...t }) {
  const { separator: o } = V(), n = e ?? o;
  return /* @__PURE__ */ (0, a.jsx)(x, {
    className: s("[&>svg]:size-3.5 text-text-quaternary transition-opacity duration-200 ease-out motion-reduce:transition-none", r),
    ...t,
    children: n === "slash" ? /* @__PURE__ */ (0, a.jsx)(M, {}) : /* @__PURE__ */ (0, a.jsx)(d, { className: "rtl:rotate-180" })
  });
}
function C({ className: r, variant: e = "text", ...t }) {
  return /* @__PURE__ */ (0, a.jsx)("button", {
    type: "button",
    "data-slot": "breadcrumb-ellipsis",
    "aria-label": "Show more breadcrumb items",
    className: s(l({
      variant: e,
      isCurrent: !1
    }), `cursor-pointer hover:text-foreground ${g}`, r),
    ...t,
    children: "…"
  });
}
function k({ className: r, variant: e = "text", srLabel: t = "Home", ...o }) {
  return /* @__PURE__ */ (0, a.jsxs)(m, {
    className: s(`group inline-flex items-center text-text-quaternary hover:text-secondary-foreground transition-colors duration-200 ease-out motion-reduce:transition-none ${g}`, e === "soft-badge" && "rounded-full px-1.5 py-0.5 bg-primary/10 text-primary", e === "outline-badge" && "rounded-full px-1.5 py-0.5 border border-muted-foreground/50", r),
    ...o,
    children: [/* @__PURE__ */ (0, a.jsx)(w, { className: "size-3.5 transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none" }), /* @__PURE__ */ (0, a.jsx)("span", {
      className: "sr-only",
      children: t
    })]
  });
}
i.displayName = "Breadcrumb";
y.displayName = "BreadcrumbList";
v.displayName = "BreadcrumbItem";
B.displayName = "BreadcrumbLink";
h.displayName = "BreadcrumbPage";
j.displayName = "BreadcrumbSeparator";
C.displayName = "BreadcrumbEllipsis";
k.displayName = "BreadcrumbHomeLink";
var W = Object.assign(i, {
  Root: i,
  List: y,
  Item: v,
  Link: B,
  Page: h,
  Separator: j,
  Ellipsis: C,
  HomeLink: k
});
export {
  B as a,
  j as c,
  v as i,
  C as n,
  y as o,
  k as r,
  h as s,
  W as t
};

//# sourceMappingURL=Breadcrumb.js.map