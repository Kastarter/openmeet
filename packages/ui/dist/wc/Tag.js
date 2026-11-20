import { a as T } from "./rolldown-runtime.js";
import { i as B, t as M } from "./vendor/react.js";
import { t as n } from "./dist.js";
import { n as a } from "./utils.js";
import { n as R } from "./close-button.js";
var f = /* @__PURE__ */ T(B(), 1), s = M(), S = n("inline-flex items-center justify-center gap-[3px] rounded-[6px] border border-border bg-background font-medium text-secondary-foreground transition-colors duration-200 ease-smooth motion-reduce:transition-none dark:border-border dark:bg-foreground dark:text-text-quaternary", {
  variants: { size: {
    sm: "px-2 py-[3px] text-xs leading-[18px]",
    md: "px-[9px] py-0.5 text-sm leading-5",
    lg: "px-2.5 py-1 text-sm leading-5"
  } },
  defaultVariants: { size: "md" }
}), E = n("shrink-0 rounded-full", {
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
}), G = n("flex items-center justify-center rounded-[3px] bg-surface-1 font-medium text-secondary-foreground dark:text-text-quaternary", {
  variants: { size: {
    sm: "h-4 min-w-[16px] px-1 text-xs",
    md: "h-5 min-w-[20px] px-1 text-xs",
    lg: "h-5 min-w-[20px] px-1.5 text-sm"
  } },
  defaultVariants: { size: "md" }
}), I = n("shrink-0 rounded border border-border bg-background dark:border-border dark:bg-foreground", {
  variants: { size: {
    sm: "size-3.5",
    md: "size-4",
    lg: "size-[18px]"
  } },
  defaultVariants: { size: "md" }
}), W = {
  sm: "sm",
  md: "sm",
  lg: "md"
}, $ = n("shrink-0", {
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
}), D = f.forwardRef(({ className: b, size: e = "md", children: m, icon: t, dot: o, dotColor: v = "success", avatar: r, avatarAlt: h, checkbox: i, checked: c, defaultChecked: k = !1, onCheckedChange: y, removable: p, onRemove: j, count: l, rtl: C, ...V }, N) => {
  const g = p || l !== void 0, u = c !== void 0, [w, z] = f.useState(k), d = u ? c : w, _ = () => {
    const x = !d;
    u || z(x), y?.(x);
  }, q = a(i && e === "sm" && "ps-[5px]", i && e === "md" && "ps-1.5", i && e === "lg" && "ps-1.5", o && e === "sm" && "ps-1.5", o && e === "md" && "ps-[7px]", o && e === "lg" && "ps-2", (t || r) && e === "sm" && "ps-1", (t || r) && e === "md" && "ps-1", (t || r) && e === "lg" && "ps-1.5", g && e === "sm" && "pe-1", g && e === "md" && "pe-1", g && e === "lg" && "pe-1.5"), L = a(e === "sm" && "gap-1", e === "md" && "gap-[5px]", e === "lg" && "gap-1.5");
  return /* @__PURE__ */ (0, s.jsxs)("span", {
    ref: N,
    "data-slot": "tag",
    dir: C ? "rtl" : void 0,
    className: a(S({ size: e }), q, b),
    ...V,
    children: [/* @__PURE__ */ (0, s.jsxs)("span", {
      "data-slot": "tag-content",
      className: a("flex items-center", L),
      children: [
        i && /* @__PURE__ */ (0, s.jsx)("button", {
          "data-slot": "tag-checkbox",
          type: "button",
          role: "checkbox",
          "aria-checked": d,
          "aria-label": `Toggle ${typeof m == "string" ? m : "tag"}`,
          onClick: _,
          className: a(I({ size: e }), "transition-all duration-200 ease-smooth motion-reduce:transition-none", "hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1", d && "flex items-center justify-center bg-primary/10 border-primary"),
          children: d && /* @__PURE__ */ (0, s.jsx)("svg", {
            className: a("text-primary-foreground transition-transform duration-200 ease-smooth motion-reduce:transition-none", e === "sm" && "size-2.5", e === "md" && "size-3", e === "lg" && "size-3.5"),
            viewBox: "0 0 12 12",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "2",
            strokeLinecap: "round",
            strokeLinejoin: "round",
            children: /* @__PURE__ */ (0, s.jsx)("path", { d: "M2.5 6L5 8.5L9.5 3.5" })
          })
        }),
        o && !t && !r && /* @__PURE__ */ (0, s.jsx)("span", {
          "data-slot": "tag-dot",
          className: E({
            size: e,
            color: v
          })
        }),
        r && /* @__PURE__ */ (0, s.jsx)("span", {
          "data-slot": "tag-avatar",
          className: A({ size: e }),
          children: typeof r == "string" ? /* @__PURE__ */ (0, s.jsx)("img", {
            src: r,
            alt: h || "",
            className: "size-full object-cover"
          }) : r
        }),
        t && !r && /* @__PURE__ */ (0, s.jsx)("span", {
          "data-slot": "tag-icon",
          className: $({ size: e }),
          children: t
        }),
        /* @__PURE__ */ (0, s.jsx)("span", {
          "data-slot": "tag-label",
          className: "whitespace-nowrap",
          children: m
        }),
        l !== void 0 && /* @__PURE__ */ (0, s.jsx)("span", {
          "data-slot": "tag-count",
          className: G({ size: e }),
          children: l
        })
      ]
    }), p && /* @__PURE__ */ (0, s.jsx)(R, {
      "data-slot": "tag-remove",
      size: W[e ?? "md"],
      onClick: j,
      "aria-label": "Remove tag"
    })]
  });
});
D.displayName = "Tag";
export {
  D as t
};

//# sourceMappingURL=Tag.js.map