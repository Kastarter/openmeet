import { a as K } from "./rolldown-runtime.js";
import { i as Z, n as X, t as J } from "./vendor/react.js";
import { S as Q, _ as Y, p as V, x as $ } from "./vendor/recharts.js";
import { t as L } from "./dist.js";
import { t as O } from "./createLucideIcon.js";
import { t as D } from "./arrow-up.js";
import { t as F } from "./ellipsis-vertical.js";
import { t as T } from "./Button.js";
import { n as m } from "./utils.js";
import { c as ee, s as P } from "./_shared.js";
import { r as te } from "./chart.js";
import { t as se } from "./use-reduced-motion.js";
var re = [["path", {
  d: "M7 7h10v10",
  key: "1tivn9"
}], ["path", {
  d: "M7 17 17 7",
  key: "1vkiza"
}]], ie = O("arrow-up-right", re), oe = [["path", {
  d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
  key: "1nclc0"
}], ["circle", {
  cx: "12",
  cy: "12",
  r: "3",
  key: "1v7zrd"
}]], ne = O("eye", oe), ae = [["path", {
  d: "M16 7h6v6",
  key: "box55l"
}], ["path", {
  d: "m22 7-8.5 8.5-5-5L2 17",
  key: "1t1m79"
}]], z = O("trending-up", ae), c = /* @__PURE__ */ K(Z(), 1), e = J(), R = {
  top: 0,
  right: 0,
  bottom: 0,
  left: 0
};
function W(t, s = 0) {
  return Number.isFinite(t) ? t : s;
}
function le(t, s) {
  return typeof t == "number" && Number.isFinite(t) && t > 0 ? t : s;
}
function de(t) {
  return typeof t == "number" && Number.isFinite(t) && t > 0 ? t : void 0;
}
function ce(t) {
  return typeof t == "number" ? W(t).toLocaleString() : t;
}
var me = L("relative shrink-0", {
  variants: { variant: {
    line: "",
    area: "",
    layers: ""
  } },
  defaultVariants: { variant: "line" }
});
function w({ data: t, color: s, width: i, height: o = 56, variant: n = "line", showMarker: g = !0, trend: a = "positive", className: b, ...p }) {
  const u = c.useId(), C = !se(), l = s || (a === "positive" ? "var(--success)" : "var(--destructive)"), j = de(i), _ = le(o, 56), f = c.useMemo(() => t.map((h) => W(h)), [t]), d = c.useMemo(() => f.map((h, A) => ({
    index: A,
    value: h
  })), [f]), v = c.useMemo(() => ({ value: { color: l } }), [l]), r = f[f.length - 1] ?? 0, k = c.useMemo(() => {
    const h = f.length > 0 ? Math.max(...f) : 0;
    return h <= 0 ? 50 : Math.max(10, Math.min(90, 100 - r / h * 100));
  }, [f, r]), M = c.useMemo(() => ({
    width: j,
    height: _
  }), [_, j]);
  return /* @__PURE__ */ (0, e.jsxs)("div", {
    "data-slot": "metric-mini-chart",
    "aria-hidden": "true",
    inert: !0,
    className: m(me({ variant: n }), b),
    style: M,
    ...p,
    children: [/* @__PURE__ */ (0, e.jsx)(te, {
      config: v,
      className: "size-full",
      children: n === "layers" ? /* @__PURE__ */ (0, e.jsxs)(V, {
        data: d,
        margin: R,
        children: [/* @__PURE__ */ (0, e.jsx)("defs", { children: /* @__PURE__ */ (0, e.jsxs)("linearGradient", {
          id: `fillArea${u}`,
          x1: "0",
          y1: "0",
          x2: "0",
          y2: "1",
          children: [/* @__PURE__ */ (0, e.jsx)("stop", {
            offset: "0%",
            stopColor: l,
            stopOpacity: 0.3
          }), /* @__PURE__ */ (0, e.jsx)("stop", {
            offset: "100%",
            stopColor: l,
            stopOpacity: 0.05
          })]
        }) }), /* @__PURE__ */ (0, e.jsx)($, {
          type: "monotone",
          dataKey: "value",
          stroke: l,
          strokeWidth: 2,
          fill: `url(#fillArea${u})`,
          isAnimationActive: C
        })]
      }) : /* @__PURE__ */ (0, e.jsxs)(Y, {
        data: d,
        margin: R,
        children: [n === "area" && /* @__PURE__ */ (0, e.jsxs)(e.Fragment, { children: [/* @__PURE__ */ (0, e.jsx)("defs", { children: /* @__PURE__ */ (0, e.jsxs)("linearGradient", {
          id: `fillLine${u}`,
          x1: "0",
          y1: "0",
          x2: "0",
          y2: "1",
          children: [/* @__PURE__ */ (0, e.jsx)("stop", {
            offset: "0%",
            stopColor: l,
            stopOpacity: 0.15
          }), /* @__PURE__ */ (0, e.jsx)("stop", {
            offset: "100%",
            stopColor: l,
            stopOpacity: 0.02
          })]
        }) }), /* @__PURE__ */ (0, e.jsx)($, {
          type: "monotone",
          dataKey: "value",
          stroke: "none",
          fill: `url(#fillLine${u})`,
          isAnimationActive: C
        })] }), /* @__PURE__ */ (0, e.jsx)(Q, {
          type: "monotone",
          dataKey: "value",
          stroke: l,
          strokeWidth: 2,
          dot: !1,
          isAnimationActive: C
        })]
      })
    }), g && n === "line" && /* @__PURE__ */ (0, e.jsxs)("div", {
      className: "absolute",
      style: {
        right: 0,
        top: `${k}%`,
        transform: "translate(50%, -50%)"
      },
      children: [/* @__PURE__ */ (0, e.jsx)("div", {
        className: "size-[19px] rounded-full opacity-20",
        style: { backgroundColor: l }
      }), /* @__PURE__ */ (0, e.jsx)("div", {
        className: "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[10px] rounded-full bg-background border-2",
        style: { borderColor: l }
      })]
    })]
  });
}
w.displayName = "MetricMiniChart";
var ue = L("inline-flex items-center gap-0.5", {
  variants: {
    variant: {
      default: "",
      badge: "bg-background border border-border rounded-md shadow-xs px-1.5 py-0.5"
    },
    trend: {
      positive: "",
      negative: ""
    }
  },
  defaultVariants: {
    variant: "default",
    trend: "positive"
  }
});
function x({ value: t, variant: s = "default", trend: i = "positive", icon: o = "arrow", className: n, ...g }) {
  const a = i === "positive" ? "var(--success)" : "var(--destructive)", b = s === "badge" ? "text-secondary-foreground" : i === "positive" ? "text-success" : "text-destructive", p = o === "none" ? null : o === "trend" ? z : o === "arrow-right" ? ie : D, u = s === "badge" ? 12 : 16;
  return /* @__PURE__ */ (0, e.jsxs)("div", {
    className: m(ue({
      variant: s,
      trend: i
    }), n),
    ...g,
    children: [
      p && /* @__PURE__ */ (0, e.jsx)(p, {
        "aria-hidden": "true",
        width: u,
        height: u,
        color: a,
        className: m(i === "negative" && "rotate-180")
      }),
      /* @__PURE__ */ (0, e.jsx)("span", {
        className: "sr-only",
        children: i === "positive" ? "Increased" : "Decreased"
      }),
      /* @__PURE__ */ (0, e.jsx)("span", {
        className: m("text-sm font-medium", b),
        children: t
      })
    ]
  });
}
x.displayName = "MetricChange";
var S = L("relative flex flex-col gap-2 p-5 bg-background rounded-xl border border-border shadow-xs transition-shadow duration-200 ease-out hover:shadow-sm motion-reduce:transition-none", {
  variants: {
    type: {
      simple: "",
      "icon-01": "",
      "icon-02": "",
      "icon-03": "",
      "icon-04": "flex-row items-center",
      "chart-01": "",
      "chart-02": "",
      "chart-03": "",
      "chart-04": "p-0 bg-transparent border-0 shadow-none"
    },
    breakpoint: {
      desktop: "",
      mobile: ""
    }
  },
  defaultVariants: {
    type: "simple",
    breakpoint: "desktop"
  }
}), q = c.memo(function({ title: s, value: i, changeValue: o, changeTrend: n = "positive", changeIcon: g, comparisonText: a, subtitle: b, showDropdown: p = !1, showActions: u = !1, onViewReport: C, onDropdownClick: l, icon: j, iconBgColor: _, iconColor: f, chartData: d, featuredIconVariant: v = "circle", type: r = "simple", breakpoint: k = "desktop", className: M, children: h, ...A }) {
  const H = j || /* @__PURE__ */ (0, e.jsx)(z, {
    width: 24,
    height: 24
  }), N = ce(i), U = r === "icon-01" ? v === "modern" ? "var(--muted)" : "var(--success-muted)" : r === "icon-02" || r === "icon-03" || r === "icon-04" ? "var(--muted)" : "var(--success-muted)", G = r === "icon-01" ? v === "modern" ? "var(--secondary-foreground)" : "var(--success)" : r === "icon-02" ? "var(--secondary-foreground)" : "var(--success)", E = _ || U, I = f || G;
  return r === "chart-04" ? /* @__PURE__ */ (0, e.jsx)("div", {
    "data-slot": "metric-item",
    className: m(S({
      type: r,
      breakpoint: k
    }), M),
    ...A,
    children: /* @__PURE__ */ (0, e.jsxs)("div", {
      className: "flex flex-col gap-0.5 w-full",
      children: [/* @__PURE__ */ (0, e.jsx)("div", {
        className: "flex items-center px-5 pt-3 pb-2 w-full",
        children: /* @__PURE__ */ (0, e.jsx)("p", {
          className: "flex-1 text-sm font-semibold text-foreground",
          children: s
        })
      }), /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "relative bg-background border border-border rounded-xl shadow-xs p-5 flex flex-col gap-5",
        children: [
          /* @__PURE__ */ (0, e.jsxs)("div", {
            className: "flex flex-wrap items-center gap-3",
            children: [/* @__PURE__ */ (0, e.jsx)("p", {
              className: "text-display-sm font-semibold text-foreground",
              children: N
            }), o && /* @__PURE__ */ (0, e.jsxs)("div", {
              className: "flex items-center gap-2",
              children: [/* @__PURE__ */ (0, e.jsx)(x, {
                value: o,
                trend: n,
                icon: g ?? "trend"
              }), a && /* @__PURE__ */ (0, e.jsx)("span", {
                className: "text-sm font-medium text-muted-foreground",
                children: a
              })]
            })]
          }),
          h || (d ? /* @__PURE__ */ (0, e.jsx)(w, {
            data: d,
            width: void 0,
            height: 56,
            variant: "line",
            showMarker: !1,
            trend: n,
            className: "w-full"
          }) : null),
          p && /* @__PURE__ */ (0, e.jsx)("button", {
            type: "button",
            "aria-label": "More options",
            className: "absolute top-2 end-2 p-3 cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background transition-colors duration-150 ease-out hover:text-foreground",
            onClick: l,
            children: /* @__PURE__ */ (0, e.jsx)(F, {
              width: 20,
              height: 20,
              className: "text-muted-foreground"
            })
          })
        ]
      })]
    })
  }) : /* @__PURE__ */ (0, e.jsxs)("div", {
    "data-slot": "metric-item",
    className: m(S({
      type: r,
      breakpoint: k
    }), M),
    ...A,
    children: [
      r === "icon-01" && /* @__PURE__ */ (0, e.jsxs)("div", {
        className: m("flex items-center justify-center shrink-0 relative overflow-clip", v === "modern" || v === "square" ? "rounded-[10px] border border-border shadow-xs" : "rounded-full"),
        style: {
          width: 48,
          height: 48,
          backgroundColor: E,
          color: I
        },
        children: [H, v === "modern" && /* @__PURE__ */ (0, e.jsx)("div", {
          className: "absolute inset-0 pointer-events-none rounded-[10px]",
          style: { boxShadow: "var(--shadow-inset-ring)" }
        })]
      }),
      (r === "icon-02" || r === "icon-03") && /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex items-center gap-3 w-full",
        children: [/* @__PURE__ */ (0, e.jsx)("div", {
          className: m("flex items-center justify-center shrink-0", r === "icon-02" ? "rounded-full" : "rounded-lg border border-border shadow-xs"),
          style: {
            width: 48,
            height: 48,
            backgroundColor: E,
            color: I
          },
          children: j || /* @__PURE__ */ (0, e.jsx)(ne, {
            width: 24,
            height: 24
          })
        }), /* @__PURE__ */ (0, e.jsx)("p", {
          className: "flex-1 text-base font-semibold text-foreground",
          children: s
        })]
      }),
      r === "icon-04" && /* @__PURE__ */ (0, e.jsx)("div", {
        className: m("flex items-center justify-center shrink-0 rounded-md border border-border shadow-xs"),
        style: {
          width: 40,
          height: 40,
          backgroundColor: E,
          color: I
        },
        children: j || /* @__PURE__ */ (0, e.jsx)(z, {
          width: 20,
          height: 20
        })
      }),
      r !== "icon-02" && r !== "icon-03" && /* @__PURE__ */ (0, e.jsxs)("div", {
        className: m("flex flex-col gap-2", r === "icon-04" ? "flex-1 min-w-0" : "w-full"),
        children: [r === "chart-01" || r === "chart-02" ? /* @__PURE__ */ (0, e.jsx)("p", {
          className: "text-base font-semibold text-foreground",
          children: s
        }) : r === "icon-04" || r === "icon-01" ? /* @__PURE__ */ (0, e.jsx)("p", {
          className: "text-sm font-semibold text-muted-foreground",
          children: s
        }) : /* @__PURE__ */ (0, e.jsx)("p", {
          className: "text-sm font-medium text-muted-foreground",
          children: s
        }), r === "simple" || r === "icon-01" || r === "icon-04" ? /* @__PURE__ */ (0, e.jsxs)("div", {
          className: "flex flex-wrap items-center justify-between gap-3 w-full",
          children: [/* @__PURE__ */ (0, e.jsx)("p", {
            className: "text-display-sm font-semibold text-foreground",
            children: N
          }), o && a ? /* @__PURE__ */ (0, e.jsxs)("div", {
            className: "flex items-center gap-2",
            children: [/* @__PURE__ */ (0, e.jsx)(x, {
              value: o,
              trend: n,
              icon: "arrow"
            }), /* @__PURE__ */ (0, e.jsx)("span", {
              className: "text-sm font-medium text-muted-foreground",
              children: a
            })]
          }) : o ? /* @__PURE__ */ (0, e.jsx)(x, {
            value: o,
            trend: n,
            icon: g ?? "arrow-right",
            variant: "badge"
          }) : b ? /* @__PURE__ */ (0, e.jsx)("span", {
            className: "text-sm font-medium text-muted-foreground",
            children: b
          }) : null]
        }) : null]
      }),
      r === "chart-01" && /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex items-end gap-4 w-full",
        children: [/* @__PURE__ */ (0, e.jsxs)("div", {
          className: "flex-1 flex flex-col gap-3",
          children: [/* @__PURE__ */ (0, e.jsx)("p", {
            className: "text-display-sm font-semibold text-foreground",
            children: N
          }), (o || a) && /* @__PURE__ */ (0, e.jsxs)("div", {
            className: "flex items-center gap-2",
            children: [o && /* @__PURE__ */ (0, e.jsx)(x, {
              value: o,
              trend: n,
              icon: "arrow"
            }), a && /* @__PURE__ */ (0, e.jsx)("span", {
              className: "text-sm font-medium text-muted-foreground truncate",
              children: a
            })]
          })]
        }), d && /* @__PURE__ */ (0, e.jsx)(w, {
          data: d,
          width: 112,
          height: 56,
          variant: "line",
          trend: n
        })]
      }),
      r === "chart-02" && /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex items-end gap-4 w-full",
        children: [/* @__PURE__ */ (0, e.jsxs)("div", {
          className: "flex-1 flex items-start gap-2",
          children: [/* @__PURE__ */ (0, e.jsx)("p", {
            className: "text-display-md font-semibold text-foreground",
            children: N
          }), o && /* @__PURE__ */ (0, e.jsx)(x, {
            value: o,
            trend: n,
            icon: "trend"
          })]
        }), d && /* @__PURE__ */ (0, e.jsx)(w, {
          data: d,
          width: 128,
          height: 56,
          variant: "layers",
          showMarker: !1,
          trend: n
        })]
      }),
      r === "chart-03" && /* @__PURE__ */ (0, e.jsxs)(e.Fragment, { children: [/* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex flex-col gap-2 w-full",
        children: [/* @__PURE__ */ (0, e.jsx)("p", {
          className: "text-sm font-medium text-muted-foreground",
          children: s
        }), /* @__PURE__ */ (0, e.jsxs)("div", {
          className: "flex flex-wrap items-center justify-between gap-3 w-full",
          children: [/* @__PURE__ */ (0, e.jsx)("p", {
            className: "text-display-sm font-semibold text-foreground",
            children: N
          }), (o || a) && /* @__PURE__ */ (0, e.jsxs)("div", {
            className: "flex items-center gap-2",
            children: [o && /* @__PURE__ */ (0, e.jsx)(x, {
              value: o,
              trend: n,
              icon: "trend"
            }), a && /* @__PURE__ */ (0, e.jsx)("span", {
              className: "text-sm font-medium text-muted-foreground",
              children: a
            })]
          })]
        })]
      }), d && /* @__PURE__ */ (0, e.jsx)(w, {
        data: d,
        height: 72,
        variant: "area",
        showMarker: !1,
        trend: n,
        className: "w-full"
      })] }),
      (r === "icon-02" || r === "icon-03") && /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex items-end gap-4 w-full",
        children: [/* @__PURE__ */ (0, e.jsxs)("div", {
          className: "flex-1 flex flex-col gap-3",
          children: [/* @__PURE__ */ (0, e.jsx)("p", {
            className: "text-display-md font-semibold text-foreground",
            children: N
          }), (o || a) && /* @__PURE__ */ (0, e.jsxs)("div", {
            className: "flex items-center gap-2",
            children: [o && /* @__PURE__ */ (0, e.jsx)(x, {
              value: o,
              trend: n,
              icon: r === "icon-03" ? "trend" : "arrow"
            }), a && /* @__PURE__ */ (0, e.jsx)("span", {
              className: "text-sm font-medium text-muted-foreground truncate",
              children: a
            })]
          })]
        }), d && /* @__PURE__ */ (0, e.jsx)(w, {
          data: d,
          width: 112,
          height: 56,
          variant: "line",
          trend: n
        })]
      }),
      p && /* @__PURE__ */ (0, e.jsx)("button", {
        type: "button",
        "aria-label": "More options",
        className: "absolute top-2 end-2 cursor-pointer rounded-sm p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background transition-colors duration-150 ease-out hover:text-foreground",
        onClick: l,
        children: /* @__PURE__ */ (0, e.jsx)(F, {
          width: 20,
          height: 20,
          className: "text-muted-foreground"
        })
      }),
      u && /* @__PURE__ */ (0, e.jsx)("div", {
        className: "flex items-center gap-2 pt-2",
        children: /* @__PURE__ */ (0, e.jsx)(T, {
          appearance: "outline",
          variant: "secondary",
          size: "sm",
          onClick: C,
          children: "View report"
        })
      })
    ]
  });
});
q.displayName = "MetricItem";
var fe = X();
function he(t) {
  return {
    onViewReport: (s) => {
      t.dispatchEvent(new CustomEvent("view-report", {
        detail: s,
        bubbles: !0,
        composed: !0
      }));
    },
    onDropdownClick: (s) => {
      t.dispatchEvent(new CustomEvent("dropdown-click", {
        detail: s,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function xe(t) {
  const { _hostElement: s, ...i } = t, o = c.useMemo(() => s ? he(s) : {}, [s]);
  return c.createElement(q, {
    ...i,
    ...o
  });
}
var y = {
  type: "string",
  breakpoint: "string",
  title: "string",
  value: "string",
  changeValue: "string",
  changeTrend: "string",
  changeIcon: "string",
  comparisonText: "string",
  subtitle: "string",
  showDropdown: "boolean",
  showActions: "boolean",
  icon: "json",
  iconBgColor: "string",
  iconColor: "string",
  chartData: "json",
  featuredIconVariant: "string"
}, B = class extends HTMLElement {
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
    const t = [];
    for (const i of Array.from(this.childNodes))
      i.nodeType === Node.TEXT_NODE && !i.textContent?.trim() || t.push(i);
    const s = document.createElement("div");
    for (s.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", t.forEach((i) => this._childrenContainer.appendChild(i)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(s), this._root = (0, fe.createRoot)(s), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, s, i) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(y).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, s) {
    const i = y[t] || "string";
    this._props[t] = ee(s, i), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const s = t.replace(/([A-Z])/g, "-$1").toLowerCase(), i = y[t] || "string";
    return P(this.getAttribute(s), i);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [i, o] of Object.entries(y)) if (i in this._props) t[i] = this._props[i];
    else {
      const n = i.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[i] = P(this.getAttribute(n), o);
    }
    const s = c.createElement(xe, {
      ...t,
      _hostElement: this
    }, c.createElement("span", {
      ref: (i) => {
        i && this._childrenContainer && i.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(s);
  }
};
for (const t of Object.keys(y)) Object.defineProperty(B.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(s) {
    this._setProp(t, s);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-metric-item") && customElements.define("hf-metric-item", B);
export {
  B as MetricItemWC,
  B as default
};

//# sourceMappingURL=hf-metric-item.js.map