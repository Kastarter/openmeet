import { a as D } from "./rolldown-runtime.js";
import { i as F, t as T } from "./vendor/react.js";
import { t as M } from "./dist.js";
import { t as R } from "./check.js";
import { n as P, t as A } from "./spinner.js";
import { t as U } from "./x.js";
import { t as G } from "./useRenderElement.js";
import { t as H } from "./useButton.js";
import { n as o } from "./utils.js";
import { t as W } from "./Badge.js";
var l = /* @__PURE__ */ D(F(), 1), z = /* @__PURE__ */ l.forwardRef(function(e, t) {
  const { render: c, className: _, disabled: u = !1, focusableWhenDisabled: b = !1, nativeButton: n = !0, style: j, ...x } = e, { getButtonProps: p, buttonRef: h } = H({
    disabled: u,
    focusableWhenDisabled: b,
    native: n
  });
  return G("button", e, {
    state: { disabled: u },
    ref: [t, h],
    props: [x, p]
  });
}), a = T(), i = "focus-visible:scale-[1.015] motion-reduce:focus-visible:scale-100", X = M("focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 border border-transparent bg-clip-padding text-sm font-medium focus-visible:ring-[3px] aria-invalid:ring-[3px] [&_svg:not([class*='size-'])]:size-4 inline-flex origin-center items-center justify-center whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-200 ease-smooth motion-reduce:transition-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none shrink-0 [&_svg]:shrink-0 outline-none group/button select-none", {
  variants: {
    appearance: {
      solid: `${i} delight-click-ripple`,
      gradient: `${i} bg-linear-[113deg] hover:opacity-80 delight-click-ripple`,
      soft: `${i} delight-click-ripple`,
      outline: `${i} bg-background shadow-xs`,
      ghost: `${i} bg-transparent`,
      link: "border-none bg-transparent p-0 h-auto underline-offset-4 hover:underline focus-visible:ring-0 focus-visible:border-transparent",
      ai: `${i} bg-transparent border-0`
    },
    variant: {
      primary: "",
      secondary: "",
      info: "",
      success: "",
      warning: "",
      destructive: ""
    },
    size: {
      default: "h-9 gap-1.5 px-2.5 in-data-[slot=button-group]:rounded-full has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2",
      xs: "h-6 gap-1 px-2 text-xs in-data-[slot=button-group]:rounded-full has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&_svg:not([class*='size-'])]:size-3",
      sm: "h-8 gap-1 px-2.5 in-data-[slot=button-group]:rounded-full has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5",
      md: "h-10 gap-1.5 px-3.5 has-data-[icon=inline-end]:pe-3 has-data-[icon=inline-start]:ps-3",
      lg: "h-11 gap-2 px-4 has-data-[icon=inline-end]:pe-3.5 has-data-[icon=inline-start]:ps-3.5",
      xl: "h-12 gap-2 px-4.5 text-base has-data-[icon=inline-end]:pe-4 has-data-[icon=inline-start]:ps-4 [&_svg:not([class*='size-'])]:size-5",
      "2xl": "h-14 gap-2.5 px-5 text-lg has-data-[icon=inline-end]:pe-4.5 has-data-[icon=inline-start]:ps-4.5 [&_svg:not([class*='size-'])]:size-6",
      icon: "size-9",
      "icon-xs": "size-6 in-data-[slot=button-group]:rounded-full [&_svg:not([class*='size-'])]:size-3",
      "icon-sm": "size-8 in-data-[slot=button-group]:rounded-full",
      "icon-lg": "size-10",
      "icon-xl": "size-12 [&_svg:not([class*='size-'])]:size-5",
      "icon-2xl": "size-14 [&_svg:not([class*='size-'])]:size-6"
    },
    shape: {
      rounded: "rounded-md",
      round: "rounded-full"
    }
  },
  compoundVariants: [
    {
      appearance: "solid",
      variant: "primary",
      className: "bg-primary text-primary-foreground hover:bg-primary-hover"
    },
    {
      appearance: "solid",
      variant: "secondary",
      className: "bg-secondary text-secondary-foreground hover:bg-secondary/80 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground"
    },
    {
      appearance: "solid",
      variant: "info",
      className: "bg-info text-primary-foreground hover:bg-info/80"
    },
    {
      appearance: "solid",
      variant: "success",
      className: "bg-success text-primary-foreground hover:bg-success/80"
    },
    {
      appearance: "solid",
      variant: "warning",
      className: "bg-warning text-primary-foreground hover:bg-warning/80"
    },
    {
      appearance: "solid",
      variant: "destructive",
      className: "bg-destructive text-primary-foreground hover:bg-destructive/80"
    },
    {
      appearance: "gradient",
      variant: "primary",
      className: "from-custom-tw-gradient-from to-custom-tw-gradient-to text-primary-foreground hover:from-custom-tw-gradient-to hover:to-custom-tw-gradient-from"
    },
    {
      appearance: "gradient",
      variant: "secondary",
      className: "from-secondary to-secondary/60 text-secondary-foreground hover:from-secondary/60 hover:to-secondary"
    },
    {
      appearance: "gradient",
      variant: "info",
      className: "from-info to-info/60 text-primary-foreground hover:from-info/60 hover:to-info"
    },
    {
      appearance: "gradient",
      variant: "success",
      className: "from-success to-success/60 text-primary-foreground hover:from-success/60 hover:to-success"
    },
    {
      appearance: "gradient",
      variant: "warning",
      className: "from-warning to-warning/60 text-primary-foreground hover:from-warning/60 hover:to-warning"
    },
    {
      appearance: "gradient",
      variant: "destructive",
      className: "from-destructive to-destructive/60 text-primary-foreground hover:from-destructive/60 hover:to-destructive"
    },
    {
      appearance: "soft",
      variant: "primary",
      className: "bg-primary/10 border-primary text-primary hover:bg-primary/20 hover:text-primary dark:bg-primary/30 dark:border-primary dark:text-primary dark:hover:bg-primary/50 shadow-xs"
    },
    {
      appearance: "soft",
      variant: "secondary",
      className: "bg-secondary/10 text-secondary-foreground hover:bg-secondary/20"
    },
    {
      appearance: "soft",
      variant: "info",
      className: "bg-info/10 text-info hover:bg-info/20"
    },
    {
      appearance: "soft",
      variant: "success",
      className: "bg-success/10 text-success hover:bg-success/20"
    },
    {
      appearance: "soft",
      variant: "warning",
      className: "bg-warning/10 text-warning hover:bg-warning/20"
    },
    {
      appearance: "soft",
      variant: "destructive",
      className: "bg-destructive/10 hover:bg-destructive/20 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/20 text-destructive focus-visible:border-destructive/40 dark:hover:bg-destructive/30"
    },
    {
      appearance: "outline",
      className: "bg-card border-border backdrop-blur-[2px] shadow-none supports-backdrop-filter:backdrop-blur-[2px]"
    },
    {
      appearance: "outline",
      shape: "rounded",
      className: "rounded-xl"
    },
    {
      appearance: "outline",
      size: "xs",
      className: "h-[26px] gap-1 px-2"
    },
    {
      appearance: "outline",
      size: "sm",
      className: "h-8 gap-1.5 px-2.5"
    },
    {
      appearance: "outline",
      size: "default",
      className: "h-9 gap-2 px-4"
    },
    {
      appearance: "outline",
      size: "md",
      className: "h-10 gap-2 px-4"
    },
    {
      appearance: "outline",
      size: "lg",
      className: "h-10 gap-2 px-4.5"
    },
    {
      appearance: "outline",
      variant: "primary",
      className: "border-border text-foreground hover:bg-muted/50"
    },
    {
      appearance: "outline",
      variant: "secondary",
      className: "border-border text-secondary-foreground hover:bg-muted/50 aria-expanded:bg-muted/50 aria-expanded:text-foreground"
    },
    {
      appearance: "outline",
      variant: "info",
      className: "border-border text-info hover:bg-info/10"
    },
    {
      appearance: "outline",
      variant: "success",
      className: "border-border text-success hover:bg-success/10"
    },
    {
      appearance: "outline",
      variant: "warning",
      className: "border-border text-warning hover:bg-warning/10"
    },
    {
      appearance: "outline",
      variant: "destructive",
      className: "border-border text-destructive hover:bg-destructive/10"
    },
    {
      appearance: "ghost",
      variant: "primary",
      className: "text-primary hover:bg-primary/10"
    },
    {
      appearance: "ghost",
      variant: "secondary",
      className: "hover:bg-muted hover:text-foreground dark:hover:bg-muted/50 aria-expanded:bg-muted aria-expanded:text-foreground"
    },
    {
      appearance: "ghost",
      variant: "info",
      className: "text-info hover:bg-info/10"
    },
    {
      appearance: "ghost",
      variant: "success",
      className: "text-success hover:bg-success/10"
    },
    {
      appearance: "ghost",
      variant: "warning",
      className: "text-warning hover:bg-warning/10"
    },
    {
      appearance: "ghost",
      variant: "destructive",
      className: "text-destructive hover:bg-destructive/10"
    },
    {
      appearance: "ai",
      variant: "primary",
      className: "text-primary hover:bg-primary/10"
    },
    {
      appearance: "ai",
      variant: "secondary",
      className: "text-secondary-foreground hover:bg-muted"
    },
    {
      appearance: "link",
      variant: "primary",
      className: "text-primary"
    },
    {
      appearance: "link",
      variant: "secondary",
      className: "text-secondary-foreground"
    },
    {
      appearance: "link",
      variant: "info",
      className: "text-info"
    },
    {
      appearance: "link",
      variant: "success",
      className: "text-success"
    },
    {
      appearance: "link",
      variant: "warning",
      className: "text-warning"
    },
    {
      appearance: "link",
      variant: "destructive",
      className: "text-destructive hover:text-destructive/80"
    }
  ],
  defaultVariants: {
    appearance: "solid",
    variant: "primary",
    size: "default",
    shape: "rounded"
  }
}), Z = {
  success: "bg-success",
  error: "bg-destructive",
  warning: "bg-warning",
  brand: "bg-primary",
  gray: "bg-muted"
}, J = [
  "icon",
  "icon-xs",
  "icon-sm",
  "icon-lg",
  "icon-xl",
  "icon-2xl"
], K = 600, Q = ({ color: r = "success", className: e }) => /* @__PURE__ */ (0, a.jsx)("span", {
  "aria-hidden": "true",
  className: o("size-2 rounded-full shrink-0 delight-breathing", Z[r], e)
});
function Y({ appearance: r, badge: e, shape: t, variant: c }) {
  return l.isValidElement(e) ? e : e === !0 || e === !1 || e == null ? null : /* @__PURE__ */ (0, a.jsx)(W, {
    color: c,
    shape: t,
    size: "sm",
    variant: (r === "solid" || r === "gradient") && c !== "secondary" ? "white" : "soft",
    children: e
  });
}
var I = l.forwardRef(({ children: r, loading: e = !1, disabled: t, startIcon: c, endIcon: _, dotIndicator: u = !1, dotColor: b = "success", badge: n, iconOnly: j = !1, animated: x, render: p, className: h, appearance: y = "solid", variant: B = "primary", shape: S = "rounded", size: C = "default", ...d }, m) => {
  const [s, $] = l.useState(() => ({
    wasLoading: e,
    visible: !1,
    token: 0
  }));
  if (s.wasLoading !== e) {
    const f = s.wasLoading && !e;
    $({
      wasLoading: e,
      visible: f,
      token: f ? s.token + 1 : s.token
    });
  }
  l.useEffect(() => {
    if (!s.visible) return;
    const f = s.token, q = setTimeout(() => {
      $((k) => k.token === f ? {
        ...k,
        visible: !1
      } : k);
    }, K);
    return () => clearTimeout(q);
  }, [s.visible, s.token]);
  const v = s.visible && !e, g = y === "ai", O = g ? x ?? e : !1, N = o(X({
    appearance: y,
    variant: B,
    shape: S,
    size: C
  }), h);
  if (p) return /* @__PURE__ */ (0, a.jsx)(z, {
    ref: m,
    "data-slot": "button",
    className: N,
    render: p,
    ...d,
    children: r
  });
  const w = j || J.includes(C), E = !w && !d["aria-label"] && !d["aria-labelledby"] && (typeof r == "string" || typeof r == "number") && (typeof n == "string" || typeof n == "number") ? {
    ...d,
    "aria-label": `${r} ${n}`
  } : d, V = w ? null : /* @__PURE__ */ (0, a.jsx)(Y, {
    appearance: y,
    badge: n,
    shape: S,
    variant: B
  }), L = w ? /* @__PURE__ */ (0, a.jsx)(z, {
    ref: g ? void 0 : m,
    "data-slot": "button",
    disabled: t || e,
    className: o(N, e && "relative"),
    ...E,
    children: e ? /* @__PURE__ */ (0, a.jsx)(A, { className: "delight-fade-in" }) : v ? /* @__PURE__ */ (0, a.jsx)(R, { className: "delight-bounce-in" }) : r
  }) : /* @__PURE__ */ (0, a.jsxs)(z, {
    ref: g ? void 0 : m,
    "data-slot": "button",
    disabled: t || e,
    className: o(N, (e || v) && "relative"),
    ...E,
    children: [
      e && /* @__PURE__ */ (0, a.jsx)(A, { className: "absolute delight-fade-in" }),
      v && !e && /* @__PURE__ */ (0, a.jsx)(R, { className: "absolute delight-bounce-in" }),
      /* @__PURE__ */ (0, a.jsxs)("span", {
        className: o("flex items-center gap-2", (e || v) && "invisible"),
        children: [
          u && /* @__PURE__ */ (0, a.jsx)(Q, { color: b }),
          c,
          r,
          _,
          V
        ]
      })
    ]
  });
  return g ? /* @__PURE__ */ (0, a.jsx)(P, {
    ref: m,
    animated: O,
    active: !0,
    disabled: t,
    className: "w-auto inline-flex motion-reduce:animate-none",
    innerClassName: "flex",
    children: L
  }) : L;
});
I.displayName = "Button";
function ee({ className: r, size: e = "icon-sm", ...t }) {
  return /* @__PURE__ */ (0, a.jsx)(I, {
    appearance: "ghost",
    variant: "secondary",
    size: e,
    iconOnly: !0,
    className: o("text-text-quaternary hover:text-secondary-foreground", r),
    "aria-label": "Clear",
    ...t,
    children: /* @__PURE__ */ (0, a.jsx)(U, {})
  });
}
ee.displayName = "ClearButton";
export {
  ee as n,
  I as t
};

//# sourceMappingURL=Button.js.map