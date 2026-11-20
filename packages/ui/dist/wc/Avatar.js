import { a as B } from "./rolldown-runtime.js";
import { i as T, t as U } from "./vendor/react.js";
import { t as E } from "./dist.js";
import { t as V } from "./createLucideIcon.js";
import { t as $ } from "./check.js";
import { t as K } from "./pencil.js";
import { t as I } from "./plus.js";
import { t as R } from "./star.js";
import { n as r } from "./utils.js";
import { n as q, r as O, t as D } from "./AvatarFallback.js";
var H = [["path", {
  d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2",
  key: "975kel"
}], ["circle", {
  cx: "12",
  cy: "7",
  r: "4",
  key: "17ys0d"
}]], X = V("user", H), b = /* @__PURE__ */ B(T(), 1), e = U(), k = b.createContext(null);
function J() {
  return b.useContext(k);
}
function Q(s) {
  return typeof s == "number" && Number.isFinite(s) && s > 0 ? Math.floor(s) : null;
}
var W = E("relative flex shrink-0", {
  variants: {
    size: {
      xs: "size-6",
      sm: "size-8",
      md: "size-10",
      lg: "size-12",
      xl: "size-14",
      "2xl": "size-16"
    },
    shape: {
      circle: "rounded-full",
      rounded: "rounded-lg"
    }
  },
  defaultVariants: {
    size: "sm",
    shape: "rounded"
  }
}), C = {
  primary: "ring-2 ring-ring",
  success: "ring-2 ring-success",
  warning: "ring-2 ring-warning",
  destructive: "ring-2 ring-destructive"
}, N = {
  primary: {
    bg: "bg-primary/10",
    text: "text-primary"
  },
  indigo: {
    bg: "bg-indigo-500/10",
    text: "text-indigo-500"
  },
  purple: {
    bg: "bg-purple-500/10",
    text: "text-purple-500"
  },
  success: {
    bg: "bg-success/10",
    text: "text-success"
  },
  warning: {
    bg: "bg-warning/10",
    text: "text-warning"
  },
  slate: {
    bg: "bg-slate-400/10",
    text: "text-slate-400"
  }
}, S = "bg-muted", Y = "text-foreground", A = "bg-[color-mix(in_srgb,var(--background)_97%,var(--foreground)_3%)]", Z = {
  xs: "text-[10px]",
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base",
  xl: "text-lg",
  "2xl": "text-xl"
}, M = {
  xs: "text-xs leading-4",
  sm: "text-xs leading-4",
  md: "text-xs leading-4",
  lg: "text-xs leading-4",
  xl: "text-xs leading-4",
  "2xl": "text-xs leading-4"
}, ee = {
  xs: "size-3",
  sm: "size-4",
  md: "size-5",
  lg: "size-6",
  xl: "size-7",
  "2xl": "size-8"
}, se = {
  xs: "size-2",
  sm: "size-2.5",
  md: "size-3",
  lg: "size-3.5",
  xl: "size-4",
  "2xl": "size-5"
}, re = {
  xs: "size-3.5",
  sm: "size-4",
  md: "size-5",
  lg: "size-6",
  xl: "size-7",
  "2xl": "size-8"
}, j = {
  online: "Online",
  away: "Away",
  busy: "Busy",
  offline: "Offline",
  success: "Success",
  verified: "Verified",
  upload: "Upload",
  edit: "Edit"
}, te = {
  xs: "size-2",
  sm: "size-2.5",
  md: "size-3",
  lg: "size-3.5",
  xl: "size-4",
  "2xl": "size-5"
}, _ = {
  xs: "size-7",
  sm: "size-8",
  md: "size-9",
  lg: "size-12",
  xl: "size-14",
  "2xl": "size-16"
}, ae = {
  xs: "size-6",
  sm: "size-6",
  md: "size-6",
  lg: "size-6",
  xl: "size-7",
  "2xl": "size-8"
}, ie = {
  xs: "-space-x-2.5",
  sm: "-space-x-3",
  md: "-space-x-3.5",
  lg: "-space-x-5",
  xl: "-space-x-6",
  "2xl": "-space-x-7"
}, le = {
  xs: "px-0.5 py-0.5",
  sm: "px-1 py-1",
  md: "px-1 py-1",
  lg: "p-1",
  xl: "px-2 py-2",
  "2xl": "px-2.5 py-2.5"
}, ne = {
  xs: "px-1",
  sm: "px-1.5",
  md: "px-2",
  lg: "px-2",
  xl: "px-3",
  "2xl": "px-3.5"
};
function oe(s) {
  if (!s) return "";
  const t = s.split(" ");
  return t.length >= 2 ? `${t[0][0]}${t[1][0]}`.toUpperCase() : s.slice(0, 2).toUpperCase();
}
function de({ indicator: s, indicatorPosition: t, sizeKey: i }) {
  if (!s) return null;
  const a = se[i], l = re[i], u = te[i], h = t === "top-right" ? "absolute top-0 end-0" : "absolute bottom-0 end-0", c = t === "top-right" ? "absolute -top-1 -end-1" : "absolute -bottom-0.5 -end-0.5", d = {
    online: "bg-success",
    away: "bg-warning",
    busy: "bg-destructive",
    offline: "bg-muted"
  }[s];
  if (d) {
    const m = s !== "offline";
    return /* @__PURE__ */ (0, e.jsx)("span", {
      role: "status",
      "aria-label": j[s],
      className: r(h, "block rounded-full border-2 border-background", d, a, m && "delight-status-pulse")
    });
  }
  switch (s) {
    case "success":
      return /* @__PURE__ */ (0, e.jsx)("div", {
        role: "img",
        "aria-label": j[s],
        className: r(c, "flex items-center justify-center rounded-full bg-success", l),
        children: /* @__PURE__ */ (0, e.jsx)($, {
          "aria-hidden": "true",
          className: r("text-white stroke-[3]", u)
        })
      });
    case "verified":
      return /* @__PURE__ */ (0, e.jsx)("div", {
        role: "img",
        "aria-label": j[s],
        className: r(c, "flex items-center justify-center rounded-full bg-warning delight-badge-shimmer", l),
        children: /* @__PURE__ */ (0, e.jsx)(R, {
          "aria-hidden": "true",
          className: r("text-white fill-current", u)
        })
      });
    case "upload":
      return /* @__PURE__ */ (0, e.jsx)("div", {
        role: "img",
        "aria-label": j[s],
        className: r(c, "flex items-center justify-center rounded-full bg-slate-400 border border-background", l),
        children: /* @__PURE__ */ (0, e.jsx)(I, {
          "aria-hidden": "true",
          className: r("text-white", u)
        })
      });
    case "edit":
      return /* @__PURE__ */ (0, e.jsx)("div", {
        role: "img",
        "aria-label": j[s],
        className: r(c, "flex items-center justify-center rounded-full bg-background border-2 border-border", l),
        children: /* @__PURE__ */ (0, e.jsx)(K, {
          "aria-hidden": "true",
          className: r("text-foreground", u)
        })
      });
    default:
      return null;
  }
}
var ue = b.forwardRef(function({ src: t, alt: i, fallback: a, icon: l, size: u = "sm", shape: h = "rounded", type: c, ring: d, indicator: m, indicatorPosition: f = "top-right", softColor: n, className: p }, o) {
  const x = J(), v = x?.size ?? u, z = x?.shape ?? h, g = v || "sm", w = c ?? (t ? "image" : l ? "icon" : a || i ? "initials" : "icon"), L = () => d ? d === !0 ? C.primary : C[d] : "", y = z === "circle" ? "rounded-full" : "rounded-lg", F = x ? r("relative flex shrink-0", _[g], y) : W({
    size: v,
    shape: z
  }), G = () => n ? r(N[n].bg, N[n].text) : r(x ? A : S, Y), P = () => w === "image" && t ? "" : n ? N[n].bg : x ? A : S;
  return /* @__PURE__ */ (0, e.jsxs)("div", {
    ref: o,
    "data-slot": "avatar",
    className: r("relative inline-block", F, P(), L(), p),
    children: [/* @__PURE__ */ (0, e.jsxs)(O, {
      "data-slot": "avatar-root",
      "data-size": v,
      className: r("relative flex size-full shrink-0 select-none overflow-hidden", y),
      children: [w === "image" && t && /* @__PURE__ */ (0, e.jsx)(q, {
        "data-slot": "avatar-image",
        src: t,
        alt: i ?? "",
        className: r("aspect-square size-full object-cover delight-fade-in", y)
      }), /* @__PURE__ */ (0, e.jsx)(D, {
        "data-slot": "avatar-fallback",
        className: r("flex size-full items-center justify-center font-normal", y, G(), Z[g]),
        children: a || i ? oe(a || i) : l ?? /* @__PURE__ */ (0, e.jsx)(X, { className: r(n ? N[n].text : "text-muted-foreground", ee[g]) })
      })]
    }), /* @__PURE__ */ (0, e.jsx)(de, {
      indicator: m,
      indicatorPosition: f,
      sizeKey: g
    })]
  });
});
ue.displayName = "Avatar";
function ce(s, t) {
  return b.isValidElement(s) && s.key !== null ? s.key : `avatar-slot-${t}`;
}
function xe({ pillText: s, remainingCount: t, sizeKey: i }) {
  if (!s) return /* @__PURE__ */ (0, e.jsxs)("span", {
    className: r("text-foreground", M[i]),
    children: ["+", t]
  });
  const a = s.split("{count}");
  return /* @__PURE__ */ (0, e.jsxs)(e.Fragment, { children: [
    a[0] && /* @__PURE__ */ (0, e.jsx)("span", {
      className: "text-muted-foreground",
      children: a[0]
    }),
    /* @__PURE__ */ (0, e.jsxs)("span", {
      "data-slot": "avatar-group-pill-count",
      className: "text-foreground",
      children: ["+", t]
    }),
    a[1] && /* @__PURE__ */ (0, e.jsx)("span", {
      className: "text-muted-foreground",
      children: a[1]
    })
  ] });
}
function ge({ max: s, size: t = "lg", children: i, className: a, variant: l = "default", pillText: u, showAddButton: h, onAddClick: c, ...d }) {
  const m = b.Children.toArray(i), f = Q(s), n = f === null ? m : m.slice(0, f), p = f === null ? 0 : Math.max(0, m.length - f), o = t || "lg", x = b.useMemo(() => ({
    size: t,
    shape: "circle"
  }), [t]), v = /* @__PURE__ */ (0, e.jsxs)("div", {
    "data-slot": "avatar-group-stack",
    className: r("flex items-center", ie[o]),
    children: [
      n.map((z, g) => /* @__PURE__ */ (0, e.jsx)("div", {
        className: "ring-2 ring-background rounded-full delight-stagger",
        style: {
          zIndex: g + 1,
          "--delight-delay": `${g * 50}ms`
        },
        children: z
      }, ce(z, g))),
      p > 0 && l === "default" && /* @__PURE__ */ (0, e.jsx)("div", {
        role: "img",
        "aria-label": `${p} more`,
        className: r("relative flex shrink-0 items-center justify-center rounded-full ring-2 ring-background", A, _[o]),
        style: { zIndex: n.length + 1 },
        children: /* @__PURE__ */ (0, e.jsxs)("span", {
          "aria-hidden": "true",
          className: r("text-foreground font-normal", M[o]),
          children: ["+", p]
        })
      }),
      h && l === "default" && /* @__PURE__ */ (0, e.jsx)("button", {
        type: "button",
        onClick: c,
        "aria-label": "Add avatar",
        className: r("flex shrink-0 items-center justify-center rounded-full ring-2 ring-background hover:bg-muted-foreground/10 transition-colors", A, _[o]),
        style: { zIndex: n.length + 1 },
        children: /* @__PURE__ */ (0, e.jsx)(I, { className: r("text-muted-foreground", ae[o]) })
      })
    ]
  });
  return l === "pill" ? /* @__PURE__ */ (0, e.jsx)(k.Provider, {
    value: x,
    children: /* @__PURE__ */ (0, e.jsxs)("div", {
      "data-slot": "avatar-group",
      className: r("inline-flex items-center rounded-full bg-background border border-border shadow-sm", le[o], a),
      ...d,
      children: [v, p > 0 && /* @__PURE__ */ (0, e.jsx)("span", {
        "data-slot": "avatar-group-pill-text",
        className: r(ne[o], M[o]),
        children: /* @__PURE__ */ (0, e.jsx)(xe, {
          pillText: u,
          remainingCount: p,
          sizeKey: o
        })
      })]
    })
  }) : /* @__PURE__ */ (0, e.jsx)(k.Provider, {
    value: x,
    children: /* @__PURE__ */ (0, e.jsx)("div", {
      "data-slot": "avatar-group",
      className: r("inline-flex items-center", a),
      ...d,
      children: v
    })
  });
}
ge.displayName = "AvatarGroup";
export {
  ge as n,
  ue as t
};

//# sourceMappingURL=Avatar.js.map