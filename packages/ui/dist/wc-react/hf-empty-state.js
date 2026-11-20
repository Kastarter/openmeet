import { t as L } from "./dist.js";
import { t as Z } from "./createLucideIcon.js";
import { t as V } from "./FileTypeIcon.js";
import { t as G } from "./search.js";
import { t as B } from "./Button.js";
import { c as R, f as l, s as b } from "./_shared.js";
import { t as H } from "./FeaturedIcon.js";
import * as h from "react";
import _ from "react";
import { createRoot as D } from "react-dom/client";
import { Fragment as N, jsx as t, jsxs as i } from "react/jsx-runtime";
var F = [["path", {
  d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
  key: "mvr1a0"
}]], W = Z("heart", F), X = {
  sm: "size-[336px]",
  md: "size-[480px]",
  lg: "size-[768px]"
}, q = {
  sm: "24px 24px",
  md: "32px 32px",
  lg: "48px 48px"
}, J = {
  sm: {
    cloud: "h-[118px] w-[152px]",
    box: "h-[124px] w-[152px]",
    documents: "h-[118px] w-[152px]",
    "credit-card": "h-[118px] w-[152px]"
  },
  md: {
    cloud: "h-32 w-[172px]",
    box: "h-[136px] w-[172px]",
    documents: "h-32 w-[172px]",
    "credit-card": "h-[134px] w-[172px]"
  },
  lg: {
    cloud: "h-40 w-[220px]",
    box: "h-[168px] w-[220px]",
    documents: "h-40 w-[220px]",
    "credit-card": "h-40 w-[220px]"
  }
}, K = {
  sm: "p-2",
  md: "p-2.5",
  lg: "p-2.5"
}, Q = {
  sm: "size-4",
  md: "size-4",
  lg: "size-5"
}, w = {
  cloud: "top-[58%]",
  box: "top-[58%]",
  documents: "top-[60%]",
  "credit-card": "top-[60%]"
}, U = {
  sm: "size-[104px]",
  md: "size-32",
  lg: "size-40"
}, Y = {
  sm: "size-20",
  md: "size-24",
  lg: "size-28"
}, tt = {
  sm: "gap-1",
  md: "gap-2",
  lg: "gap-2"
}, et = {
  sm: "gap-4",
  md: "gap-5",
  lg: "gap-5"
}, rt = {
  sm: "gap-6",
  md: "gap-8",
  lg: "gap-8"
}, at = {
  sm: "sm",
  md: "md",
  lg: "lg"
}, st = {
  sm: "md",
  md: "md",
  lg: "md"
}, it = {
  2: "h2",
  3: "h3",
  4: "h4"
};
function k({ icon: r, size: e }) {
  return /* @__PURE__ */ t("span", {
    "data-slot": "empty-state-icon-glyph",
    "data-testid": "empty-state-icon-glyph",
    "data-centered": "true",
    "aria-hidden": "true",
    className: l("inline-flex shrink-0 items-center justify-center leading-none [line-height:0] [&>svg]:block [&>svg]:size-full [&>svg]:shrink-0", Q[e]),
    children: r
  });
}
var ot = (r, e = !1) => ({
  backgroundImage: e ? "radial-gradient(circle, color-mix(in oklch, var(--border) 70%, transparent) 1px, transparent 1px)" : ["linear-gradient(to right, color-mix(in oklch, var(--border) 54%, transparent) 1px, transparent 1px)", "linear-gradient(to bottom, color-mix(in oklch, var(--border) 54%, transparent) 1px, transparent 1px)"].join(", "),
  backgroundSize: q[r]
}), lt = {
  sm: [
    96,
    144,
    192,
    240,
    288,
    336
  ],
  md: [
    96,
    160,
    224,
    288,
    352,
    416,
    480
  ],
  lg: [
    96,
    192,
    288,
    384,
    480,
    576,
    672,
    768
  ]
}, z = h.forwardRef(({ className: r, size: e = "sm", variant: a = "circles", style: s, ...o }, p) => a === "none" ? null : /* @__PURE__ */ i("div", {
  ref: p,
  "data-slot": "empty-state-background-pattern",
  "data-testid": "empty-state-pattern",
  "data-size": e,
  "data-variant": a,
  "aria-hidden": "true",
  className: l("pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden opacity-75", X[e], r),
  style: s,
  ...o,
  children: [
    /* @__PURE__ */ t("div", { className: "absolute inset-0 bg-[radial-gradient(circle_at_center,var(--background)_0%,transparent_68%)]" }),
    a === "circles" && /* @__PURE__ */ t("div", {
      className: "absolute inset-0",
      children: Array.from({ length: 7 }, (d, n) => /* @__PURE__ */ t("span", {
        className: "absolute left-1/2 top-1/2 rounded-full border border-border/60",
        style: {
          width: `${(n + 1) * 14}%`,
          height: `${(n + 1) * 14}%`,
          transform: "translate(-50%, -50%)"
        }
      }, n))
    }),
    (a === "grid" || a === "grid-dot") && /* @__PURE__ */ t("div", {
      className: "absolute inset-0 opacity-70 [mask-image:radial-gradient(circle_at_center,black_0%,black_48%,transparent_76%)]",
      style: ot(e, a === "grid-dot")
    }),
    a === "squares" && /* @__PURE__ */ t("div", {
      className: "absolute inset-0",
      children: lt[e].map((d) => /* @__PURE__ */ t("span", {
        className: "absolute left-1/2 top-1/2 rounded-xl border border-border/55",
        style: {
          width: d,
          height: d,
          transform: "translate(-50%, -50%) rotate(-12.5deg)"
        }
      }, d))
    })
  ]
}));
z.displayName = "EmptyStateBackgroundPattern";
function nt({ tone: r }) {
  const e = r === "primary" ? "bg-primary/70" : "bg-muted-foreground/10";
  return /* @__PURE__ */ i(N, { children: [
    /* @__PURE__ */ t("span", { className: l("absolute left-[7%] top-[8%] size-2 rounded-full", e) }),
    /* @__PURE__ */ t("span", { className: l("absolute right-[6%] top-[18%] size-3 rounded-full", e) }),
    /* @__PURE__ */ t("span", { className: l("absolute bottom-[10%] left-[8%] size-3 rounded-full", e) }),
    /* @__PURE__ */ t("span", { className: l("absolute bottom-[18%] right-[13%] size-2 rounded-full", e) })
  ] });
}
function dt({ accentId: r, shadeId: e, tone: a }) {
  return /* @__PURE__ */ i("g", {
    className: "drop-shadow-[0_8px_16px_var(--shadow-soft-3-color)]",
    children: [/* @__PURE__ */ t("path", {
      d: "M54 110c-21 0-38-14-38-32 0-16 14-30 33-32 8-19 27-31 49-31 27 0 50 19 55 43 17 3 30 16 30 32 0 19-18 34-40 34H55c-1 0-1-14-1-14Z",
      fill: `url(#${e})`
    }), /* @__PURE__ */ t("path", {
      d: "M68 106c-18 0-32-12-32-27 0-13 11-24 27-26 7-16 23-26 42-26 23 0 42 16 46 36 15 3 26 14 26 28 0 16-15 29-34 29H68v-14Z",
      fill: `url(#${r})`,
      opacity: a === "primary" ? 0.78 : 0.36
    })]
  });
}
function ct({ accentId: r, shadeId: e }) {
  return /* @__PURE__ */ i("g", {
    className: "drop-shadow-[0_8px_16px_var(--shadow-soft-3-color)]",
    children: [
      /* @__PURE__ */ t("path", {
        d: "M72 42 132 20l55 31-62 24-53-33Z",
        fill: `url(#${r})`
      }),
      /* @__PURE__ */ t("path", {
        d: "M72 42v72l53 34V75L72 42Z",
        fill: `url(#${e})`
      }),
      /* @__PURE__ */ t("path", {
        d: "M125 75v73l62-35V51l-62 24Z",
        fill: "var(--card)"
      }),
      /* @__PURE__ */ t("path", {
        d: "M132 20v33l24 14V34l-24-14Z",
        fill: "currentColor",
        opacity: "0.34"
      }),
      /* @__PURE__ */ t("path", {
        d: "M72 42 132 20l55 31-62 24-53-33Z",
        fill: "none",
        stroke: "var(--border)"
      })
    ]
  });
}
function pt({ accentId: r, shadeId: e }) {
  return /* @__PURE__ */ i("g", {
    className: "drop-shadow-[0_8px_16px_var(--shadow-soft-3-color)]",
    children: [
      /* @__PURE__ */ i("g", {
        transform: "translate(44 48) rotate(-18)",
        children: [/* @__PURE__ */ t("rect", {
          width: "58",
          height: "78",
          rx: "7",
          fill: `url(#${e})`,
          stroke: "var(--border)"
        }), /* @__PURE__ */ t("path", {
          d: "M15 21h28M15 35h21M15 49h28",
          stroke: "currentColor",
          strokeOpacity: "0.28"
        })]
      }),
      /* @__PURE__ */ i("g", {
        transform: "translate(83 32)",
        children: [/* @__PURE__ */ t("rect", {
          width: "58",
          height: "88",
          rx: "7",
          fill: "var(--card)",
          stroke: "var(--border)"
        }), /* @__PURE__ */ t("path", {
          d: "M16 26h28M16 41h22M16 56h28",
          stroke: "currentColor",
          strokeOpacity: "0.32"
        })]
      }),
      /* @__PURE__ */ i("g", {
        transform: "translate(121 47) rotate(18)",
        children: [/* @__PURE__ */ t("rect", {
          width: "58",
          height: "78",
          rx: "7",
          fill: `url(#${r})`,
          stroke: "var(--border)"
        }), /* @__PURE__ */ t("path", {
          d: "M15 21h28M15 35h21M15 49h28",
          stroke: "currentColor",
          strokeOpacity: "0.32"
        })]
      })
    ]
  });
}
function mt({ accentId: r, shadeId: e }) {
  return /* @__PURE__ */ i("g", {
    className: "drop-shadow-[0_8px_16px_var(--shadow-soft-3-color)]",
    children: [
      /* @__PURE__ */ t("rect", {
        x: "42",
        y: "48",
        width: "136",
        height: "82",
        rx: "12",
        fill: `url(#${e})`,
        stroke: "var(--border)"
      }),
      /* @__PURE__ */ t("rect", {
        x: "42",
        y: "70",
        width: "136",
        height: "16",
        fill: `url(#${r})`,
        opacity: "0.72"
      }),
      /* @__PURE__ */ t("rect", {
        x: "58",
        y: "104",
        width: "28",
        height: "8",
        rx: "2",
        fill: "currentColor",
        opacity: "0.28"
      }),
      /* @__PURE__ */ t("rect", {
        x: "58",
        y: "116",
        width: "58",
        height: "5",
        rx: "2.5",
        fill: "currentColor",
        opacity: "0.18"
      }),
      /* @__PURE__ */ t("circle", {
        cx: "146",
        cy: "112",
        r: "10",
        fill: "currentColor",
        opacity: "0.24"
      }),
      /* @__PURE__ */ t("circle", {
        cx: "158",
        cy: "112",
        r: "10",
        fill: "currentColor",
        opacity: "0.38"
      })
    ]
  });
}
var S = h.forwardRef(({ className: r, size: e = "sm", variant: a = "cloud", tone: s = "primary", icon: o = /* @__PURE__ */ t(W, { "aria-hidden": "true" }), ...p }, d) => {
  const n = h.useId(), m = h.useId(), c = s === "primary";
  return /* @__PURE__ */ i("div", {
    ref: d,
    "data-slot": "empty-state-illustration",
    "data-testid": "empty-state-illustration",
    "data-size": e,
    "data-variant": a,
    "data-tone": s,
    "aria-hidden": "true",
    className: l("relative shrink-0 text-primary", !c && "text-muted-foreground", J[e][a], r),
    ...p,
    children: [
      /* @__PURE__ */ t("div", {
        "data-slot": "empty-state-illustration-background",
        "data-testid": "empty-state-illustration-background",
        "data-centered": "true",
        className: l("absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full", c ? "bg-primary/20" : "bg-muted/80", U[e], w[a])
      }),
      /* @__PURE__ */ t(nt, { tone: s }),
      /* @__PURE__ */ i("svg", {
        viewBox: "0 0 220 168",
        className: "absolute inset-0 size-full overflow-visible",
        fill: "none",
        "aria-hidden": "true",
        children: [
          /* @__PURE__ */ i("defs", { children: [/* @__PURE__ */ i("linearGradient", {
            id: n,
            x1: "25",
            y1: "12",
            x2: "190",
            y2: "148",
            children: [/* @__PURE__ */ t("stop", {
              stopColor: c ? "var(--primary)" : "var(--muted)",
              stopOpacity: c ? 0.34 : 0.74
            }), /* @__PURE__ */ t("stop", {
              stopColor: "var(--card)",
              stopOpacity: 0.95
            })]
          }), /* @__PURE__ */ i("linearGradient", {
            id: m,
            x1: "54",
            y1: "18",
            x2: "165",
            y2: "140",
            children: [/* @__PURE__ */ t("stop", { stopColor: "var(--card)" }), /* @__PURE__ */ t("stop", {
              stopColor: c ? "var(--primary)" : "var(--muted-foreground)",
              stopOpacity: c ? 0.18 : 0.14
            })]
          })] }),
          a === "cloud" && /* @__PURE__ */ t(dt, {
            accentId: n,
            shadeId: m,
            tone: s
          }),
          a === "box" && /* @__PURE__ */ t(ct, {
            accentId: n,
            shadeId: m
          }),
          a === "documents" && /* @__PURE__ */ t(pt, {
            accentId: n,
            shadeId: m
          }),
          a === "credit-card" && /* @__PURE__ */ t(mt, {
            accentId: n,
            shadeId: m
          })
        ]
      }),
      /* @__PURE__ */ t("div", {
        "data-slot": "empty-state-illustration-icon",
        "data-testid": "empty-state-illustration-icon",
        "data-centered": "true",
        className: l("absolute left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl bg-primary/10 text-primary shadow-xs backdrop-blur-md supports-backdrop-filter:backdrop-blur-md [&>svg]:shrink-0", !c && "bg-muted text-muted-foreground", K[e], w[a]),
        children: /* @__PURE__ */ t(k, {
          icon: o,
          size: e
        })
      })
    ]
  });
});
S.displayName = "EmptyStateIllustration";
var ut = L("relative isolate mx-auto flex w-full max-w-[512px] items-center justify-center overflow-visible py-8 text-center", {
  variants: { size: {
    sm: "min-h-[212px]",
    md: "min-h-[280px]",
    lg: "min-h-[360px]"
  } },
  defaultVariants: { size: "sm" }
});
function ht(r, e) {
  return !r || r === "auto" ? e === "illustration" ? "grid" : e === "none" ? "none" : "circles" : r;
}
function C(r, e) {
  const { label: a, onClick: s, startIcon: o, disabled: p, loading: d, "aria-label": n } = r;
  return /* @__PURE__ */ t(B, {
    appearance: e === "primary" ? "solid" : "outline",
    variant: e === "primary" ? "primary" : "secondary",
    size: "sm",
    shape: "rounded",
    onClick: s,
    disabled: p,
    loading: d,
    startIcon: o,
    "aria-label": n,
    type: "button",
    children: a
  });
}
var E = h.forwardRef(({ className: r, title: e, description: a, size: s = "sm", media: o = "featured-icon", pattern: p = "auto", icon: d, iconLabel: n, illustrationVariant: m = "cloud", illustrationTone: c = "gray", fileExtension: y, fileType: I = "document", primaryAction: f, secondaryAction: g, actions: x, headingLevel: M = 3, ...$ }, T) => {
  const O = it[M], P = ht(p, o), v = d ?? /* @__PURE__ */ t(G, { "aria-hidden": "true" }), A = x || f || g;
  return /* @__PURE__ */ t("section", {
    ref: T,
    "data-slot": "empty-state",
    "aria-label": typeof e == "string" ? e : "Empty state",
    className: l(ut({ size: s }), r),
    ...$,
    children: /* @__PURE__ */ i("div", {
      "data-slot": "empty-state-content",
      className: l("relative z-10 flex min-w-0 flex-1 flex-col items-center", rt[s]),
      children: [/* @__PURE__ */ i("div", {
        "data-slot": "empty-state-body",
        className: l("flex w-full flex-col items-center", et[s]),
        children: [o !== "none" && /* @__PURE__ */ i("div", {
          "data-slot": "empty-state-media",
          "data-testid": "empty-state-media",
          "data-media": o,
          "data-centered": "true",
          className: "relative flex w-full min-w-0 justify-center",
          children: [
            /* @__PURE__ */ t(z, {
              size: s,
              variant: P,
              "data-centered": "true",
              className: "z-0"
            }),
            o === "featured-icon" && /* @__PURE__ */ t(H, {
              "data-slot": "empty-state-featured-icon",
              size: at[s],
              shape: "rounded",
              intent: "default",
              icon: /* @__PURE__ */ t(k, {
                icon: v,
                size: s
              }),
              "aria-label": n,
              className: "relative z-10 delight-stagger motion-reduce:animate-none"
            }),
            o === "illustration" && /* @__PURE__ */ t(S, {
              size: s,
              variant: m,
              tone: c,
              icon: v,
              className: "relative z-10 delight-stagger motion-reduce:animate-none"
            }),
            o === "file-type-icon" && /* @__PURE__ */ t("div", {
              "data-slot": "empty-state-file-icon-wrap",
              "data-testid": "empty-state-file-icon-wrap",
              "data-centered": "true",
              className: l("relative z-10 flex items-center justify-center rounded-full bg-linear-[104deg,color-mix(in_oklch,var(--card)_60%,transparent),color-mix(in_oklch,var(--muted)_55%,transparent)] delight-stagger motion-reduce:animate-none", Y[s]),
              children: /* @__PURE__ */ t("div", {
                "data-slot": "empty-state-file-icon-optical-center",
                "data-testid": "empty-state-file-icon-optical-center",
                "data-centered": "true",
                children: /* @__PURE__ */ t(V, {
                  extension: y,
                  fileType: y ? void 0 : I,
                  size: st[s],
                  className: "drop-shadow-[0_1px_2px_var(--shadow-xs-1-color)]"
                })
              })
            })
          ]
        }), /* @__PURE__ */ i("div", {
          "data-slot": "empty-state-text",
          className: l("flex w-full max-w-[352px] flex-col items-center text-center", tt[s]),
          children: [/* @__PURE__ */ t(O, {
            className: "w-full text-base font-semibold leading-6 text-foreground",
            children: e
          }), a && /* @__PURE__ */ t("p", {
            className: "w-full text-sm leading-5 text-secondary-foreground",
            children: a
          })]
        })]
      }), A && /* @__PURE__ */ t("div", {
        "data-slot": "empty-state-actions",
        className: "flex flex-wrap items-center justify-center gap-3",
        children: x ?? /* @__PURE__ */ i(N, { children: [g && C(g, "secondary"), f && C(f, "primary")] })
      })]
    })
  });
});
E.displayName = "EmptyState";
var u = {
  title: "json",
  description: "json",
  size: "string",
  media: "string",
  pattern: "string",
  icon: "json",
  iconLabel: "string",
  illustrationVariant: "string",
  illustrationTone: "string",
  fileExtension: "string",
  fileType: "string",
  primaryAction: "json",
  secondaryAction: "json",
  actions: "json",
  headingLevel: "string"
}, j = class extends HTMLElement {
  _root = null;
  _childrenContainer = null;
  _props = {};
  _initialized = !1;
  connectedCallback() {
    setTimeout(() => this._initialize(), 0);
  }
  _initialize() {
    if (this._initialized) return;
    this._initialized = !0;
    const r = [];
    for (const a of Array.from(this.childNodes))
      a.nodeType === Node.TEXT_NODE && !a.textContent?.trim() || r.push(a);
    const e = document.createElement("div");
    for (e.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", r.forEach((a) => this._childrenContainer.appendChild(a)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(e), this._root = D(e), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(r, e, a) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(u).map((r) => r.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(r, e) {
    const a = u[r] || "string";
    this._props[r] = R(e, a), this._render();
  }
  _getProp(r) {
    if (r in this._props) return this._props[r];
    const e = r.replace(/([A-Z])/g, "-$1").toLowerCase(), a = u[r] || "string";
    return b(this.getAttribute(e), a);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const r = {};
    for (const [a, s] of Object.entries(u)) if (a in this._props) r[a] = this._props[a];
    else {
      const o = a.replace(/([A-Z])/g, "-$1").toLowerCase();
      r[a] = b(this.getAttribute(o), s);
    }
    const e = _.createElement(E, {
      ...r,
      _hostElement: this
    }, _.createElement("span", {
      ref: (a) => {
        a && this._childrenContainer && a.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(e);
  }
};
for (const r of Object.keys(u)) Object.defineProperty(j.prototype, r, {
  get() {
    return this._getProp(r);
  },
  set(e) {
    this._setProp(r, e);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-empty-state") && customElements.define("hf-empty-state", j);
export {
  j as EmptyStateWC,
  j as default
};

//# sourceMappingURL=hf-empty-state.js.map