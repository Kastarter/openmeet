import { t as S } from "./dist.js";
import { t as P } from "./createLucideIcon.js";
import { t as m } from "./chevron-right.js";
import { t as w } from "./ellipsis.js";
import { t as E } from "./house.js";
import { u as z } from "./useRenderElement.js";
import { f as o } from "./_shared.js";
import { t as H } from "./useRender.js";
import * as u from "react";
import { jsx as a, jsxs as c } from "react/jsx-runtime";
var R = [["path", {
  d: "M22 2 2 22",
  key: "y4kqgn"
}]], j = P("slash", R);
function b({ className: r, ...e }) {
  return /* @__PURE__ */ a("nav", {
    "aria-label": "breadcrumb",
    "data-slot": "breadcrumb",
    className: o(r),
    ...e
  });
}
function p({ className: r, ...e }) {
  return /* @__PURE__ */ a("ol", {
    "data-slot": "breadcrumb-list",
    className: o("text-muted-foreground gap-1.5 text-sm sm:gap-2.5 flex flex-wrap items-center break-words", r),
    ...e
  });
}
function f({ className: r, ...e }) {
  return /* @__PURE__ */ a("li", {
    "data-slot": "breadcrumb-item",
    className: o("gap-1.5 inline-flex items-center", r),
    ...e
  });
}
function l({ className: r, render: e, ...t }) {
  return H({
    defaultTagName: "a",
    props: z({ className: o("hover:text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-sm", r) }, t),
    render: e,
    state: { slot: "breadcrumb-link" }
  });
}
function g({ className: r, ...e }) {
  return /* @__PURE__ */ a("span", {
    "data-slot": "breadcrumb-page",
    role: "link",
    "aria-disabled": "true",
    "aria-current": "page",
    className: o("text-foreground font-normal", r),
    ...e
  });
}
function x({ children: r, className: e, ...t }) {
  return /* @__PURE__ */ a("li", {
    "data-slot": "breadcrumb-separator",
    role: "presentation",
    "aria-hidden": "true",
    className: o("[&>svg]:size-3.5", e),
    ...t,
    children: r ?? /* @__PURE__ */ a(m, { className: "rtl:rotate-180" })
  });
}
function V({ className: r, ...e }) {
  return /* @__PURE__ */ c("span", {
    "data-slot": "breadcrumb-ellipsis",
    role: "presentation",
    "aria-hidden": "true",
    className: o("size-5 [&>svg]:size-4 flex items-center justify-center", r),
    ...e,
    children: [/* @__PURE__ */ a(w, {}), /* @__PURE__ */ a("span", {
      className: "sr-only",
      children: "More"
    })]
  });
}
b.displayName = "Breadcrumb";
p.displayName = "BreadcrumbList";
f.displayName = "BreadcrumbItem";
l.displayName = "BreadcrumbLink";
g.displayName = "BreadcrumbPage";
x.displayName = "BreadcrumbSeparator";
V.displayName = "BreadcrumbEllipsis";
var N = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-sm", d = S('inline-flex items-center transition-[color,opacity,background-color,border-color,text-decoration-color] duration-200 ease-out whitespace-nowrap relative before:absolute before:inset-x-0 before:top-1/2 before:-translate-y-1/2 before:min-h-11 before:content-[""] sm:before:content-none motion-reduce:transition-none', {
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
}), y = u.createContext({ separator: "chevron" }), q = () => u.useContext(y);
function i({ className: r, separator: e = "chevron", ring: t = !1, children: n, ...s }) {
  const I = u.useMemo(() => ({ separator: e }), [e]);
  return /* @__PURE__ */ a(y.Provider, {
    value: I,
    children: /* @__PURE__ */ a(b, {
      className: o(t && "inline-flex border border-ring/50 rounded-full px-2.5 py-0.5", r),
      ...s,
      children: n
    })
  });
}
function v({ className: r, ...e }) {
  return /* @__PURE__ */ a(p, {
    className: o("flex-nowrap gap-1", r),
    ...e
  });
}
function B({ className: r, ...e }) {
  return /* @__PURE__ */ a(f, {
    className: o("gap-1", r),
    ...e
  });
}
function h({ className: r, variant: e = "text", isCurrent: t = !1, ...n }) {
  return /* @__PURE__ */ a(l, {
    className: o(d({
      variant: e,
      isCurrent: t
    }), r),
    ...n
  });
}
function C({ className: r, variant: e = "text", ...t }) {
  return /* @__PURE__ */ a(g, {
    className: o(d({
      variant: e,
      isCurrent: !0
    }), r),
    ...t
  });
}
function k({ className: r, type: e, ...t }) {
  const { separator: n } = q(), s = e ?? n;
  return /* @__PURE__ */ a(x, {
    className: o("[&>svg]:size-3.5 text-text-quaternary transition-opacity duration-200 ease-out motion-reduce:transition-none", r),
    ...t,
    children: s === "slash" ? /* @__PURE__ */ a(j, {}) : /* @__PURE__ */ a(m, { className: "rtl:rotate-180" })
  });
}
function L({ className: r, variant: e = "text", ...t }) {
  return /* @__PURE__ */ a("button", {
    type: "button",
    "data-slot": "breadcrumb-ellipsis",
    "aria-label": "Show more breadcrumb items",
    className: o(d({
      variant: e,
      isCurrent: !1
    }), `cursor-pointer hover:text-foreground ${N}`, r),
    ...t,
    children: "…"
  });
}
function $({ className: r, variant: e = "text", srLabel: t = "Home", ...n }) {
  return /* @__PURE__ */ c(l, {
    className: o(`group inline-flex items-center text-text-quaternary hover:text-secondary-foreground transition-colors duration-200 ease-out motion-reduce:transition-none ${N}`, e === "soft-badge" && "rounded-full px-1.5 py-0.5 bg-primary/10 text-primary", e === "outline-badge" && "rounded-full px-1.5 py-0.5 border border-muted-foreground/50", r),
    ...n,
    children: [/* @__PURE__ */ a(E, { className: "size-3.5 transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none" }), /* @__PURE__ */ a("span", {
      className: "sr-only",
      children: t
    })]
  });
}
i.displayName = "Breadcrumb";
v.displayName = "BreadcrumbList";
B.displayName = "BreadcrumbItem";
h.displayName = "BreadcrumbLink";
C.displayName = "BreadcrumbPage";
k.displayName = "BreadcrumbSeparator";
L.displayName = "BreadcrumbEllipsis";
$.displayName = "BreadcrumbHomeLink";
var J = Object.assign(i, {
  Root: i,
  List: v,
  Item: B,
  Link: h,
  Page: C,
  Separator: k,
  Ellipsis: L,
  HomeLink: $
});
export {
  h as a,
  k as c,
  B as i,
  L as n,
  v as o,
  $ as r,
  C as s,
  J as t
};

//# sourceMappingURL=Breadcrumb.js.map