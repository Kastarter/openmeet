import { t as n } from "./dist.js";
import { f as a } from "./_shared.js";
import { n as q } from "./close-button.js";
import * as x from "react";
import { jsx as r, jsxs as b } from "react/jsx-runtime";
var M = n("inline-flex items-center justify-center gap-[3px] rounded-[6px] border border-border bg-background font-medium text-secondary-foreground transition-colors duration-200 ease-smooth motion-reduce:transition-none dark:border-border dark:bg-foreground dark:text-text-quaternary", {
  variants: { size: {
    sm: "px-2 py-[3px] text-xs leading-[18px]",
    md: "px-[9px] py-0.5 text-sm leading-5",
    lg: "px-2.5 py-1 text-sm leading-5"
  } },
  defaultVariants: { size: "md" }
}), S = n("shrink-0 rounded-full", {
  variants: {
    size: {
      sm: "size-1.5",
      md: "size-1.5",
      lg: "size-2"
    },
    color: {
      gray: "bg-muted",
      success: "bg-success/10",
      error: "bg-destructive/10",
      warning: "bg-warning/10",
      brand: "bg-primary/10"
    }
  },
  defaultVariants: {
    size: "md",
    color: "success"
  }
}), $ = n("flex items-center justify-center rounded-[3px] bg-surface-1 font-medium text-secondary-foreground dark:text-text-quaternary", {
  variants: { size: {
    sm: "h-4 min-w-[16px] px-1 text-xs",
    md: "h-5 min-w-[20px] px-1 text-xs",
    lg: "h-5 min-w-[20px] px-1.5 text-sm"
  } },
  defaultVariants: { size: "md" }
}), G = n("shrink-0 rounded border border-border bg-background dark:border-border dark:bg-foreground", {
  variants: { size: {
    sm: "size-3.5",
    md: "size-4",
    lg: "size-[18px]"
  } },
  defaultVariants: { size: "md" }
}), I = {
  sm: "sm",
  md: "sm",
  lg: "md"
}, W = n("shrink-0", {
  variants: { size: {
    sm: "size-4 [&>svg]:size-4",
    md: "size-4 [&>svg]:size-4",
    lg: "size-5 [&>svg]:size-5"
  } },
  defaultVariants: { size: "md" }
}), A = n("shrink-0 overflow-hidden rounded-full ring-1 ring-foreground/8 dark:ring-foreground/10", {
  variants: { size: {
    sm: "size-3.5",
    md: "size-4",
    lg: "size-5"
  } },
  defaultVariants: { size: "md" }
}), D = x.forwardRef(({ className: h, size: e = "md", children: l, icon: t, dot: o, dotColor: v = "success", avatar: s, avatarAlt: k, checkbox: i, checked: c, defaultChecked: y = !1, onCheckedChange: C, removable: p, onRemove: V, count: m, rtl: N, ...w }, z) => {
  const g = p || m !== void 0, u = c !== void 0, [j, L] = x.useState(y), d = u ? c : j, R = () => {
    const f = !d;
    u || L(f), C?.(f);
  }, T = a(i && e === "sm" && "ps-[5px]", i && e === "md" && "ps-1.5", i && e === "lg" && "ps-1.5", o && e === "sm" && "ps-1.5", o && e === "md" && "ps-[7px]", o && e === "lg" && "ps-2", (t || s) && e === "sm" && "ps-1", (t || s) && e === "md" && "ps-1", (t || s) && e === "lg" && "ps-1.5", g && e === "sm" && "pe-1", g && e === "md" && "pe-1", g && e === "lg" && "pe-1.5"), B = a(e === "sm" && "gap-1", e === "md" && "gap-[5px]", e === "lg" && "gap-1.5");
  return /* @__PURE__ */ b("span", {
    ref: z,
    "data-slot": "tag",
    dir: N ? "rtl" : void 0,
    className: a(M({ size: e }), T, h),
    ...w,
    children: [/* @__PURE__ */ b("span", {
      "data-slot": "tag-content",
      className: a("flex items-center", B),
      children: [
        i && /* @__PURE__ */ r("button", {
          "data-slot": "tag-checkbox",
          type: "button",
          role: "checkbox",
          "aria-checked": d,
          "aria-label": `Toggle ${typeof l == "string" ? l : "tag"}`,
          onClick: R,
          className: a(G({ size: e }), "transition-all duration-200 ease-smooth motion-reduce:transition-none", "hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1", d && "flex items-center justify-center bg-primary/10 border-primary"),
          children: d && /* @__PURE__ */ r("svg", {
            className: a("text-primary-foreground transition-transform duration-200 ease-smooth motion-reduce:transition-none", e === "sm" && "size-2.5", e === "md" && "size-3", e === "lg" && "size-3.5"),
            viewBox: "0 0 12 12",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "2",
            strokeLinecap: "round",
            strokeLinejoin: "round",
            children: /* @__PURE__ */ r("path", { d: "M2.5 6L5 8.5L9.5 3.5" })
          })
        }),
        o && !t && !s && /* @__PURE__ */ r("span", {
          "data-slot": "tag-dot",
          className: S({
            size: e,
            color: v
          })
        }),
        s && /* @__PURE__ */ r("span", {
          "data-slot": "tag-avatar",
          className: A({ size: e }),
          children: typeof s == "string" ? /* @__PURE__ */ r("img", {
            src: s,
            alt: k || "",
            className: "size-full object-cover"
          }) : s
        }),
        t && !s && /* @__PURE__ */ r("span", {
          "data-slot": "tag-icon",
          className: W({ size: e }),
          children: t
        }),
        /* @__PURE__ */ r("span", {
          "data-slot": "tag-label",
          className: "whitespace-nowrap",
          children: l
        }),
        m !== void 0 && /* @__PURE__ */ r("span", {
          "data-slot": "tag-count",
          className: $({ size: e }),
          children: m
        })
      ]
    }), p && /* @__PURE__ */ r(q, {
      "data-slot": "tag-remove",
      size: I[e ?? "md"],
      onClick: V,
      "aria-label": "Remove tag"
    })]
  });
});
D.displayName = "Tag";
export {
  D as t
};

//# sourceMappingURL=Tag.js.map