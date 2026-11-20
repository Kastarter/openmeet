import { a as x } from "./rolldown-runtime.js";
import { i as h, t as N } from "./vendor/react.js";
import { t as w } from "./dist.js";
import { t as k } from "./x.js";
import { n as s } from "./utils.js";
var j = /* @__PURE__ */ x(h(), 1), r = N(), z = w("inline-flex items-center justify-center gap-1.5 font-medium transition-colors whitespace-nowrap shrink-0 [&>svg]:pointer-events-none [&>svg]:shrink-0", {
  variants: {
    variant: {
      solid: "",
      soft: "",
      outline: "border",
      white: "bg-opacity-white-80 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-current/50",
      dot: "bg-transparent text-muted-foreground"
    },
    color: {
      primary: "",
      secondary: "",
      info: "",
      success: "",
      warning: "",
      destructive: "",
      gray: "",
      cyan: "",
      teal: "",
      green: "",
      blue: "",
      indigo: "",
      purple: "",
      pink: "",
      orange: "",
      yellow: ""
    },
    size: {
      xs: "h-[18px] px-1.5 py-0.5 text-[10px] [&>svg]:size-2.5",
      sm: "h-5 px-2 py-0.5 text-xs [&>svg]:size-3",
      md: "h-[22px] px-2.5 py-1 text-xs [&>svg]:size-3.5",
      lg: "h-[26px] px-3 py-1.5 text-sm [&>svg]:size-4"
    },
    shape: {
      round: "rounded-full",
      rounded: "rounded-sm"
    }
  },
  compoundVariants: [
    {
      variant: "solid",
      color: "primary",
      className: "bg-primary text-primary-foreground hover:bg-primary/90"
    },
    {
      variant: "solid",
      color: "secondary",
      className: "bg-secondary text-secondary-foreground hover:bg-secondary/90"
    },
    {
      variant: "solid",
      color: "info",
      className: "bg-info text-primary-foreground hover:bg-info/90"
    },
    {
      variant: "solid",
      color: "success",
      className: "bg-success text-primary-foreground hover:bg-success/90"
    },
    {
      variant: "solid",
      color: "warning",
      className: "bg-warning text-primary-foreground hover:bg-warning/90"
    },
    {
      variant: "solid",
      color: "destructive",
      className: "bg-destructive text-primary-foreground hover:bg-destructive/90"
    },
    {
      variant: "soft",
      color: "primary",
      className: "bg-soft-primary text-soft-primary-foreground hover:bg-opacity-primary-20 dark:bg-soft-primary dark:text-soft-primary-foreground"
    },
    {
      variant: "soft",
      color: "secondary",
      className: "bg-soft-secondary text-soft-secondary-foreground hover:bg-opacity-secondary-20 dark:bg-soft-secondary dark:text-soft-secondary-foreground"
    },
    {
      variant: "soft",
      color: "info",
      className: "bg-soft-info text-soft-info-foreground hover:bg-opacity-info-20 dark:bg-soft-info dark:text-soft-info-foreground"
    },
    {
      variant: "soft",
      color: "success",
      className: "bg-soft-success text-soft-success-foreground hover:bg-opacity-success-20 dark:bg-soft-success dark:text-soft-success-foreground"
    },
    {
      variant: "soft",
      color: "warning",
      className: "bg-soft-warning text-soft-warning-foreground hover:bg-opacity-warning-20 dark:bg-soft-warning dark:text-soft-warning-foreground"
    },
    {
      variant: "soft",
      color: "destructive",
      className: "bg-soft-destructive text-soft-destructive-foreground hover:bg-opacity-destructive-20 dark:bg-soft-destructive dark:text-soft-destructive-foreground"
    },
    {
      variant: "soft",
      color: "gray",
      className: "bg-soft-gray text-soft-gray-foreground hover:bg-opacity-neutral-20 dark:bg-soft-gray dark:text-soft-gray-foreground"
    },
    {
      variant: "soft",
      color: "cyan",
      className: "bg-soft-cyan text-soft-cyan-foreground hover:bg-opacity-info-20 dark:bg-soft-cyan dark:text-soft-cyan-foreground"
    },
    {
      variant: "soft",
      color: "teal",
      className: "bg-soft-primary text-soft-primary-foreground hover:bg-opacity-primary-20 dark:bg-soft-primary dark:text-soft-primary-foreground"
    },
    {
      variant: "soft",
      color: "green",
      className: "bg-soft-green text-soft-green-foreground hover:bg-opacity-success-20 dark:bg-soft-green dark:text-soft-green-foreground"
    },
    {
      variant: "soft",
      color: "blue",
      className: "bg-soft-blue text-soft-blue-foreground hover:bg-opacity-info-20 dark:bg-soft-blue dark:text-soft-blue-foreground"
    },
    {
      variant: "soft",
      color: "indigo",
      className: "bg-soft-indigo text-soft-indigo-foreground hover:bg-opacity-info-20 dark:bg-soft-indigo dark:text-soft-indigo-foreground"
    },
    {
      variant: "soft",
      color: "purple",
      className: "bg-soft-purple text-soft-purple-foreground hover:bg-opacity-primary-20 dark:bg-soft-purple dark:text-soft-purple-foreground"
    },
    {
      variant: "soft",
      color: "pink",
      className: "bg-soft-pink text-soft-pink-foreground hover:bg-opacity-destructive-20 dark:bg-soft-pink dark:text-soft-pink-foreground"
    },
    {
      variant: "soft",
      color: "orange",
      className: "bg-soft-orange text-soft-orange-foreground hover:bg-opacity-warning-20 dark:bg-soft-orange dark:text-soft-orange-foreground"
    },
    {
      variant: "soft",
      color: "yellow",
      className: "bg-soft-yellow text-soft-yellow-foreground hover:bg-opacity-warning-20 dark:bg-soft-yellow dark:text-soft-yellow-foreground"
    },
    {
      variant: "outline",
      color: "primary",
      className: "border-primary text-primary hover:bg-primary/10"
    },
    {
      variant: "outline",
      color: "secondary",
      className: "border-border text-secondary-foreground hover:bg-secondary/50"
    },
    {
      variant: "outline",
      color: "info",
      className: "border-info text-info hover:bg-info/10"
    },
    {
      variant: "outline",
      color: "success",
      className: "border-success text-success hover:bg-success/10"
    },
    {
      variant: "outline",
      color: "warning",
      className: "border-warning text-warning hover:bg-warning/10"
    },
    {
      variant: "outline",
      color: "destructive",
      className: "border-destructive text-destructive hover:bg-destructive/10"
    },
    {
      variant: "white",
      color: "primary",
      className: "text-primary"
    },
    {
      variant: "white",
      color: "secondary",
      className: "text-secondary-foreground"
    },
    {
      variant: "white",
      color: "info",
      className: "text-info"
    },
    {
      variant: "white",
      color: "success",
      className: "text-success"
    },
    {
      variant: "white",
      color: "warning",
      className: "text-warning"
    },
    {
      variant: "white",
      color: "destructive",
      className: "text-destructive"
    },
    {
      variant: "white",
      color: "gray",
      className: "text-soft-gray-foreground"
    },
    {
      variant: "white",
      color: "cyan",
      className: "text-soft-cyan-foreground"
    },
    {
      variant: "white",
      color: "teal",
      className: "text-primary"
    },
    {
      variant: "white",
      color: "green",
      className: "text-soft-green-foreground"
    },
    {
      variant: "white",
      color: "blue",
      className: "text-soft-blue-foreground"
    },
    {
      variant: "white",
      color: "indigo",
      className: "text-soft-indigo-foreground"
    },
    {
      variant: "white",
      color: "purple",
      className: "text-soft-purple-foreground"
    },
    {
      variant: "white",
      color: "pink",
      className: "text-soft-pink-foreground"
    },
    {
      variant: "white",
      color: "orange",
      className: "text-soft-orange-foreground"
    },
    {
      variant: "white",
      color: "yellow",
      className: "text-soft-yellow-foreground"
    }
  ],
  defaultVariants: {
    variant: "soft",
    color: "secondary",
    size: "sm",
    shape: "round"
  }
}), a = {
  primary: "bg-primary",
  secondary: "bg-muted-foreground",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  cyan: "bg-soft-cyan-foreground"
}, _ = ({ color: e = "secondary" }) => /* @__PURE__ */ (0, r.jsxs)("span", {
  className: "relative flex size-2 shrink-0",
  "aria-hidden": "true",
  children: [/* @__PURE__ */ (0, r.jsx)("span", { className: s("absolute inline-flex size-full animate-ping rounded-full opacity-40 motion-reduce:animate-none", a[e] ?? a.secondary) }), /* @__PURE__ */ (0, r.jsx)("span", { className: s("relative inline-flex size-2 rounded-full", a[e] ?? a.secondary) })]
}), C = (0, j.forwardRef)(({ children: e, leadingIcon: n, trailingIcon: i, avatar: t, iconOnly: d = !1, closable: c = !1, onClose: l, className: u, variant: f = "soft", color: g = "secondary", size: v = "sm", shape: p = "round", ...m }, b) => {
  const o = f === "dot", y = s((t || n || o) && "ps-1.5", (i || c) && "pe-1", d && "px-1.5");
  return /* @__PURE__ */ (0, r.jsxs)("span", {
    ref: b,
    "data-slot": "badge",
    ...o && { role: "status" },
    className: s(z({
      variant: f,
      color: g,
      size: v,
      shape: p
    }), y, u),
    ...m,
    children: [
      o && /* @__PURE__ */ (0, r.jsx)(_, { color: g ?? "secondary" }),
      t && !o && /* @__PURE__ */ (0, r.jsx)("span", {
        className: "shrink-0 -ms-0.5 [&>*]:size-4 [&>*]:rounded-full",
        children: t
      }),
      n && !t && !o && n,
      e,
      i && !c && i,
      c && /* @__PURE__ */ (0, r.jsx)("button", {
        type: "button",
        onClick: l,
        className: "group/close relative shrink-0 rounded-full hover:bg-current/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 -me-0.5 p-0.5 before:absolute before:-inset-3.5 before:content-['']",
        "aria-label": "Remove",
        children: /* @__PURE__ */ (0, r.jsx)(k, { className: "size-3 transition-transform duration-150 ease-out group-hover/close:rotate-90 motion-reduce:transition-none" })
      })
    ]
  });
});
C.displayName = "Badge";
export {
  C as t
};

//# sourceMappingURL=Badge.js.map