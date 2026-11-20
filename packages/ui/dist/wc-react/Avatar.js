import { t as B } from "./dist.js";
import { t as T } from "./createLucideIcon.js";
import { t as U } from "./check.js";
import { t as $ } from "./pencil.js";
import { t as F } from "./plus.js";
import { t as V } from "./star.js";
import { f as t } from "./_shared.js";
import { n as E, r as R, t as K } from "./AvatarFallback.js";
import * as h from "react";
import { Fragment as O, jsx as r, jsxs as m } from "react/jsx-runtime";
var D = [["path", {
  d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2",
  key: "975kel"
}], ["circle", {
  cx: "12",
  cy: "7",
  r: "4",
  key: "17ys0d"
}]], q = T("user", D), w = h.createContext(null);
function H() {
  return h.useContext(w);
}
function X(e) {
  return typeof e == "number" && Number.isFinite(e) && e > 0 ? Math.floor(e) : null;
}
var J = B("relative flex shrink-0", {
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
}), _ = {
  primary: "ring-2 ring-ring",
  success: "ring-2 ring-success",
  warning: "ring-2 ring-warning",
  destructive: "ring-2 ring-destructive"
}, k = {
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
}, j = "bg-muted", Q = "text-foreground", M = "bg-[color-mix(in_srgb,var(--background)_97%,var(--foreground)_3%)]", W = {
  xs: "text-[10px]",
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base",
  xl: "text-lg",
  "2xl": "text-xl"
}, C = {
  xs: "text-xs leading-4",
  sm: "text-xs leading-4",
  md: "text-xs leading-4",
  lg: "text-xs leading-4",
  xl: "text-xs leading-4",
  "2xl": "text-xs leading-4"
}, Y = {
  xs: "size-3",
  sm: "size-4",
  md: "size-5",
  lg: "size-6",
  xl: "size-7",
  "2xl": "size-8"
}, Z = {
  xs: "size-2",
  sm: "size-2.5",
  md: "size-3",
  lg: "size-3.5",
  xl: "size-4",
  "2xl": "size-5"
}, ee = {
  xs: "size-3.5",
  sm: "size-4",
  md: "size-5",
  lg: "size-6",
  xl: "size-7",
  "2xl": "size-8"
}, N = {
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
}, S = {
  xs: "size-7",
  sm: "size-8",
  md: "size-9",
  lg: "size-12",
  xl: "size-14",
  "2xl": "size-16"
}, re = {
  xs: "size-6",
  sm: "size-6",
  md: "size-6",
  lg: "size-6",
  xl: "size-7",
  "2xl": "size-8"
}, ae = {
  xs: "-space-x-2.5",
  sm: "-space-x-3",
  md: "-space-x-3.5",
  lg: "-space-x-5",
  xl: "-space-x-6",
  "2xl": "-space-x-7"
}, se = {
  xs: "px-0.5 py-0.5",
  sm: "px-1 py-1",
  md: "px-1 py-1",
  lg: "p-1",
  xl: "px-2 py-2",
  "2xl": "px-2.5 py-2.5"
}, ie = {
  xs: "px-1",
  sm: "px-1.5",
  md: "px-2",
  lg: "px-2",
  xl: "px-3",
  "2xl": "px-3.5"
};
function le(e) {
  if (!e) return "";
  const a = e.split(" ");
  return a.length >= 2 ? `${a[0][0]}${a[1][0]}`.toUpperCase() : e.slice(0, 2).toUpperCase();
}
function ne({ indicator: e, indicatorPosition: a, sizeKey: i }) {
  if (!e) return null;
  const s = Z[i], l = ee[i], u = te[i], z = a === "top-right" ? "absolute top-0 end-0" : "absolute bottom-0 end-0", c = a === "top-right" ? "absolute -top-1 -end-1" : "absolute -bottom-0.5 -end-0.5", d = {
    online: "bg-success",
    away: "bg-warning",
    busy: "bg-destructive",
    offline: "bg-muted"
  }[e];
  if (d) {
    const p = e !== "offline";
    return /* @__PURE__ */ r("span", {
      role: "status",
      "aria-label": N[e],
      className: t(z, "block rounded-full border-2 border-background", d, s, p && "delight-status-pulse")
    });
  }
  switch (e) {
    case "success":
      return /* @__PURE__ */ r("div", {
        role: "img",
        "aria-label": N[e],
        className: t(c, "flex items-center justify-center rounded-full bg-success", l),
        children: /* @__PURE__ */ r(U, {
          "aria-hidden": "true",
          className: t("text-white stroke-[3]", u)
        })
      });
    case "verified":
      return /* @__PURE__ */ r("div", {
        role: "img",
        "aria-label": N[e],
        className: t(c, "flex items-center justify-center rounded-full bg-warning delight-badge-shimmer", l),
        children: /* @__PURE__ */ r(V, {
          "aria-hidden": "true",
          className: t("text-white fill-current", u)
        })
      });
    case "upload":
      return /* @__PURE__ */ r("div", {
        role: "img",
        "aria-label": N[e],
        className: t(c, "flex items-center justify-center rounded-full bg-slate-400 border border-background", l),
        children: /* @__PURE__ */ r(F, {
          "aria-hidden": "true",
          className: t("text-white", u)
        })
      });
    case "edit":
      return /* @__PURE__ */ r("div", {
        role: "img",
        "aria-label": N[e],
        className: t(c, "flex items-center justify-center rounded-full bg-background border-2 border-border", l),
        children: /* @__PURE__ */ r($, {
          "aria-hidden": "true",
          className: t("text-foreground", u)
        })
      });
    default:
      return null;
  }
}
var oe = h.forwardRef(function({ src: a, alt: i, fallback: s, icon: l, size: u = "sm", shape: z = "rounded", type: c, ring: d, indicator: p, indicatorPosition: v = "top-right", softColor: n, className: f }, o) {
  const g = H(), b = g?.size ?? u, y = g?.shape ?? z, x = b || "sm", I = c ?? (a ? "image" : l ? "icon" : s || i ? "initials" : "icon"), L = () => d ? d === !0 ? _.primary : _[d] : "", A = y === "circle" ? "rounded-full" : "rounded-lg", G = g ? t("relative flex shrink-0", S[x], A) : J({
    size: b,
    shape: y
  }), P = () => n ? t(k[n].bg, k[n].text) : t(g ? M : j, Q);
  return /* @__PURE__ */ m("div", {
    ref: o,
    "data-slot": "avatar",
    className: t("relative inline-block", G, I === "image" && a ? "" : n ? k[n].bg : g ? M : j, L(), f),
    children: [/* @__PURE__ */ m(R, {
      "data-slot": "avatar-root",
      "data-size": b,
      className: t("relative flex size-full shrink-0 select-none overflow-hidden", A),
      children: [I === "image" && a && /* @__PURE__ */ r(E, {
        "data-slot": "avatar-image",
        src: a,
        alt: i ?? "",
        className: t("aspect-square size-full object-cover delight-fade-in", A)
      }), /* @__PURE__ */ r(K, {
        "data-slot": "avatar-fallback",
        className: t("flex size-full items-center justify-center font-normal", A, P(), W[x]),
        children: s || i ? le(s || i) : l ?? /* @__PURE__ */ r(q, { className: t(n ? k[n].text : "text-muted-foreground", Y[x]) })
      })]
    }), /* @__PURE__ */ r(ne, {
      indicator: p,
      indicatorPosition: v,
      sizeKey: x
    })]
  });
});
oe.displayName = "Avatar";
function de(e, a) {
  return h.isValidElement(e) && e.key !== null ? e.key : `avatar-slot-${a}`;
}
function ue({ pillText: e, remainingCount: a, sizeKey: i }) {
  if (!e) return /* @__PURE__ */ m("span", {
    className: t("text-foreground", C[i]),
    children: ["+", a]
  });
  const s = e.split("{count}");
  return /* @__PURE__ */ m(O, { children: [
    s[0] && /* @__PURE__ */ r("span", {
      className: "text-muted-foreground",
      children: s[0]
    }),
    /* @__PURE__ */ m("span", {
      "data-slot": "avatar-group-pill-count",
      className: "text-foreground",
      children: ["+", a]
    }),
    s[1] && /* @__PURE__ */ r("span", {
      className: "text-muted-foreground",
      children: s[1]
    })
  ] });
}
function ce({ max: e, size: a = "lg", children: i, className: s, variant: l = "default", pillText: u, showAddButton: z, onAddClick: c, ...d }) {
  const p = h.Children.toArray(i), v = X(e), n = v === null ? p : p.slice(0, v), f = v === null ? 0 : Math.max(0, p.length - v), o = a || "lg", g = h.useMemo(() => ({
    size: a,
    shape: "circle"
  }), [a]), b = /* @__PURE__ */ m("div", {
    "data-slot": "avatar-group-stack",
    className: t("flex items-center", ae[o]),
    children: [
      n.map((y, x) => /* @__PURE__ */ r("div", {
        className: "ring-2 ring-background rounded-full delight-stagger",
        style: {
          zIndex: x + 1,
          "--delight-delay": `${x * 50}ms`
        },
        children: y
      }, de(y, x))),
      f > 0 && l === "default" && /* @__PURE__ */ r("div", {
        role: "img",
        "aria-label": `${f} more`,
        className: t("relative flex shrink-0 items-center justify-center rounded-full ring-2 ring-background", M, S[o]),
        style: { zIndex: n.length + 1 },
        children: /* @__PURE__ */ m("span", {
          "aria-hidden": "true",
          className: t("text-foreground font-normal", C[o]),
          children: ["+", f]
        })
      }),
      z && l === "default" && /* @__PURE__ */ r("button", {
        type: "button",
        onClick: c,
        "aria-label": "Add avatar",
        className: t("flex shrink-0 items-center justify-center rounded-full ring-2 ring-background hover:bg-muted-foreground/10 transition-colors", M, S[o]),
        style: { zIndex: n.length + 1 },
        children: /* @__PURE__ */ r(F, { className: t("text-muted-foreground", re[o]) })
      })
    ]
  });
  return l === "pill" ? /* @__PURE__ */ r(w.Provider, {
    value: g,
    children: /* @__PURE__ */ m("div", {
      "data-slot": "avatar-group",
      className: t("inline-flex items-center rounded-full bg-background border border-border shadow-sm", se[o], s),
      ...d,
      children: [b, f > 0 && /* @__PURE__ */ r("span", {
        "data-slot": "avatar-group-pill-text",
        className: t(ie[o], C[o]),
        children: /* @__PURE__ */ r(ue, {
          pillText: u,
          remainingCount: f,
          sizeKey: o
        })
      })]
    })
  }) : /* @__PURE__ */ r(w.Provider, {
    value: g,
    children: /* @__PURE__ */ r("div", {
      "data-slot": "avatar-group",
      className: t("inline-flex items-center", s),
      ...d,
      children: b
    })
  });
}
ce.displayName = "AvatarGroup";
export {
  ce as n,
  oe as t
};

//# sourceMappingURL=Avatar.js.map