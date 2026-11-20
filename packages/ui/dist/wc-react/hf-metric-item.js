import { S as J, _ as Q, p as Y, x as P } from "./vendor/recharts.js";
import { t as O } from "./dist.js";
import { t as F } from "./createLucideIcon.js";
import { t as V } from "./arrow-up.js";
import { t as R } from "./ellipsis-vertical.js";
import { t as D } from "./Button.js";
import { c as T, f as m, s as W } from "./_shared.js";
import { r as ee } from "./chart.js";
import { t as te } from "./use-reduced-motion.js";
import * as b from "react";
import j from "react";
import { createRoot as re } from "react-dom/client";
import { Fragment as H, jsx as e, jsxs as s } from "react/jsx-runtime";
var ie = [["path", {
  d: "M7 7h10v10",
  key: "1tivn9"
}], ["path", {
  d: "M7 17 17 7",
  key: "1vkiza"
}]], oe = F("arrow-up-right", ie), se = [["path", {
  d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
  key: "1nclc0"
}], ["circle", {
  cx: "12",
  cy: "12",
  r: "3",
  key: "1v7zrd"
}]], ne = F("eye", se), ae = [["path", {
  d: "M16 7h6v6",
  key: "box55l"
}], ["path", {
  d: "m22 7-8.5 8.5-5-5L2 17",
  key: "1t1m79"
}]], L = F("trending-up", ae), S = {
  top: 0,
  right: 0,
  bottom: 0,
  left: 0
};
function U(t, r = 0) {
  return Number.isFinite(t) ? t : r;
}
function le(t, r) {
  return typeof t == "number" && Number.isFinite(t) && t > 0 ? t : r;
}
function de(t) {
  return typeof t == "number" && Number.isFinite(t) && t > 0 ? t : void 0;
}
function ce(t) {
  return typeof t == "number" ? U(t).toLocaleString() : t;
}
var me = O("relative shrink-0", {
  variants: { variant: {
    line: "",
    area: "",
    layers: ""
  } },
  defaultVariants: { variant: "line" }
});
function y({ data: t, color: r, width: o, height: n = 56, variant: a = "line", showMarker: x = !0, trend: l = "positive", className: N, ...v }) {
  const u = b.useId(), _ = !te(), d = r || (l === "positive" ? "var(--success)" : "var(--destructive)"), w = de(o), M = le(n, 56), f = b.useMemo(() => t.map((h) => U(h)), [t]), c = b.useMemo(() => f.map((h, I) => ({
    index: I,
    value: h
  })), [f]), g = b.useMemo(() => ({ value: { color: d } }), [d]), i = f[f.length - 1] ?? 0, A = b.useMemo(() => {
    const h = f.length > 0 ? Math.max(...f) : 0;
    return h <= 0 ? 50 : Math.max(10, Math.min(90, 100 - i / h * 100));
  }, [f, i]), E = b.useMemo(() => ({
    width: w,
    height: M
  }), [M, w]);
  return /* @__PURE__ */ s("div", {
    "data-slot": "metric-mini-chart",
    "aria-hidden": "true",
    inert: !0,
    className: m(me({ variant: a }), N),
    style: E,
    ...v,
    children: [/* @__PURE__ */ e(ee, {
      config: g,
      className: "size-full",
      children: a === "layers" ? /* @__PURE__ */ s(Y, {
        data: c,
        margin: S,
        children: [/* @__PURE__ */ e("defs", { children: /* @__PURE__ */ s("linearGradient", {
          id: `fillArea${u}`,
          x1: "0",
          y1: "0",
          x2: "0",
          y2: "1",
          children: [/* @__PURE__ */ e("stop", {
            offset: "0%",
            stopColor: d,
            stopOpacity: 0.3
          }), /* @__PURE__ */ e("stop", {
            offset: "100%",
            stopColor: d,
            stopOpacity: 0.05
          })]
        }) }), /* @__PURE__ */ e(P, {
          type: "monotone",
          dataKey: "value",
          stroke: d,
          strokeWidth: 2,
          fill: `url(#fillArea${u})`,
          isAnimationActive: _
        })]
      }) : /* @__PURE__ */ s(Q, {
        data: c,
        margin: S,
        children: [a === "area" && /* @__PURE__ */ s(H, { children: [/* @__PURE__ */ e("defs", { children: /* @__PURE__ */ s("linearGradient", {
          id: `fillLine${u}`,
          x1: "0",
          y1: "0",
          x2: "0",
          y2: "1",
          children: [/* @__PURE__ */ e("stop", {
            offset: "0%",
            stopColor: d,
            stopOpacity: 0.15
          }), /* @__PURE__ */ e("stop", {
            offset: "100%",
            stopColor: d,
            stopOpacity: 0.02
          })]
        }) }), /* @__PURE__ */ e(P, {
          type: "monotone",
          dataKey: "value",
          stroke: "none",
          fill: `url(#fillLine${u})`,
          isAnimationActive: _
        })] }), /* @__PURE__ */ e(J, {
          type: "monotone",
          dataKey: "value",
          stroke: d,
          strokeWidth: 2,
          dot: !1,
          isAnimationActive: _
        })]
      })
    }), x && a === "line" && /* @__PURE__ */ s("div", {
      className: "absolute",
      style: {
        right: 0,
        top: `${A}%`,
        transform: "translate(50%, -50%)"
      },
      children: [/* @__PURE__ */ e("div", {
        className: "size-[19px] rounded-full opacity-20",
        style: { backgroundColor: d }
      }), /* @__PURE__ */ e("div", {
        className: "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[10px] rounded-full bg-background border-2",
        style: { borderColor: d }
      })]
    })]
  });
}
y.displayName = "MetricMiniChart";
var ue = O("inline-flex items-center gap-0.5", {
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
function p({ value: t, variant: r = "default", trend: o = "positive", icon: n = "arrow", className: a, ...x }) {
  const l = o === "positive" ? "var(--success)" : "var(--destructive)", N = r === "badge" ? "text-secondary-foreground" : o === "positive" ? "text-success" : "text-destructive", v = n === "none" ? null : n === "trend" ? L : n === "arrow-right" ? oe : V, u = r === "badge" ? 12 : 16;
  return /* @__PURE__ */ s("div", {
    className: m(ue({
      variant: r,
      trend: o
    }), a),
    ...x,
    children: [
      v && /* @__PURE__ */ e(v, {
        "aria-hidden": "true",
        width: u,
        height: u,
        color: l,
        className: m(o === "negative" && "rotate-180")
      }),
      /* @__PURE__ */ e("span", {
        className: "sr-only",
        children: o === "positive" ? "Increased" : "Decreased"
      }),
      /* @__PURE__ */ e("span", {
        className: m("text-sm font-medium", N),
        children: t
      })
    ]
  });
}
p.displayName = "MetricChange";
var B = O("relative flex flex-col gap-2 p-5 bg-background rounded-xl border border-border shadow-xs transition-shadow duration-200 ease-out hover:shadow-sm motion-reduce:transition-none", {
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
}), G = b.memo(function({ title: r, value: o, changeValue: n, changeTrend: a = "positive", changeIcon: x, comparisonText: l, subtitle: N, showDropdown: v = !1, showActions: u = !1, onViewReport: _, onDropdownClick: d, icon: w, iconBgColor: M, iconColor: f, chartData: c, featuredIconVariant: g = "circle", type: i = "simple", breakpoint: A = "desktop", className: E, children: h, ...I }) {
  const Z = w || /* @__PURE__ */ e(L, {
    width: 24,
    height: 24
  }), C = ce(o), q = i === "icon-01" ? g === "modern" ? "var(--muted)" : "var(--success-muted)" : i === "icon-02" || i === "icon-03" || i === "icon-04" ? "var(--muted)" : "var(--success-muted)", X = i === "icon-01" ? g === "modern" ? "var(--secondary-foreground)" : "var(--success)" : i === "icon-02" ? "var(--secondary-foreground)" : "var(--success)", z = M || q, $ = f || X;
  return i === "chart-04" ? /* @__PURE__ */ e("div", {
    "data-slot": "metric-item",
    className: m(B({
      type: i,
      breakpoint: A
    }), E),
    ...I,
    children: /* @__PURE__ */ s("div", {
      className: "flex flex-col gap-0.5 w-full",
      children: [/* @__PURE__ */ e("div", {
        className: "flex items-center px-5 pt-3 pb-2 w-full",
        children: /* @__PURE__ */ e("p", {
          className: "flex-1 text-sm font-semibold text-foreground",
          children: r
        })
      }), /* @__PURE__ */ s("div", {
        className: "relative bg-background border border-border rounded-xl shadow-xs p-5 flex flex-col gap-5",
        children: [
          /* @__PURE__ */ s("div", {
            className: "flex flex-wrap items-center gap-3",
            children: [/* @__PURE__ */ e("p", {
              className: "text-display-sm font-semibold text-foreground",
              children: C
            }), n && /* @__PURE__ */ s("div", {
              className: "flex items-center gap-2",
              children: [/* @__PURE__ */ e(p, {
                value: n,
                trend: a,
                icon: x ?? "trend"
              }), l && /* @__PURE__ */ e("span", {
                className: "text-sm font-medium text-muted-foreground",
                children: l
              })]
            })]
          }),
          h || (c ? /* @__PURE__ */ e(y, {
            data: c,
            width: void 0,
            height: 56,
            variant: "line",
            showMarker: !1,
            trend: a,
            className: "w-full"
          }) : null),
          v && /* @__PURE__ */ e("button", {
            type: "button",
            "aria-label": "More options",
            className: "absolute top-2 end-2 p-3 cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background transition-colors duration-150 ease-out hover:text-foreground",
            onClick: d,
            children: /* @__PURE__ */ e(R, {
              width: 20,
              height: 20,
              className: "text-muted-foreground"
            })
          })
        ]
      })]
    })
  }) : /* @__PURE__ */ s("div", {
    "data-slot": "metric-item",
    className: m(B({
      type: i,
      breakpoint: A
    }), E),
    ...I,
    children: [
      i === "icon-01" && /* @__PURE__ */ s("div", {
        className: m("flex items-center justify-center shrink-0 relative overflow-clip", g === "modern" || g === "square" ? "rounded-[10px] border border-border shadow-xs" : "rounded-full"),
        style: {
          width: 48,
          height: 48,
          backgroundColor: z,
          color: $
        },
        children: [Z, g === "modern" && /* @__PURE__ */ e("div", {
          className: "absolute inset-0 pointer-events-none rounded-[10px]",
          style: { boxShadow: "var(--shadow-inset-ring)" }
        })]
      }),
      (i === "icon-02" || i === "icon-03") && /* @__PURE__ */ s("div", {
        className: "flex items-center gap-3 w-full",
        children: [/* @__PURE__ */ e("div", {
          className: m("flex items-center justify-center shrink-0", i === "icon-02" ? "rounded-full" : "rounded-lg border border-border shadow-xs"),
          style: {
            width: 48,
            height: 48,
            backgroundColor: z,
            color: $
          },
          children: w || /* @__PURE__ */ e(ne, {
            width: 24,
            height: 24
          })
        }), /* @__PURE__ */ e("p", {
          className: "flex-1 text-base font-semibold text-foreground",
          children: r
        })]
      }),
      i === "icon-04" && /* @__PURE__ */ e("div", {
        className: m("flex items-center justify-center shrink-0 rounded-md border border-border shadow-xs"),
        style: {
          width: 40,
          height: 40,
          backgroundColor: z,
          color: $
        },
        children: w || /* @__PURE__ */ e(L, {
          width: 20,
          height: 20
        })
      }),
      i !== "icon-02" && i !== "icon-03" && /* @__PURE__ */ s("div", {
        className: m("flex flex-col gap-2", i === "icon-04" ? "flex-1 min-w-0" : "w-full"),
        children: [i === "chart-01" || i === "chart-02" ? /* @__PURE__ */ e("p", {
          className: "text-base font-semibold text-foreground",
          children: r
        }) : i === "icon-04" || i === "icon-01" ? /* @__PURE__ */ e("p", {
          className: "text-sm font-semibold text-muted-foreground",
          children: r
        }) : /* @__PURE__ */ e("p", {
          className: "text-sm font-medium text-muted-foreground",
          children: r
        }), i === "simple" || i === "icon-01" || i === "icon-04" ? /* @__PURE__ */ s("div", {
          className: "flex flex-wrap items-center justify-between gap-3 w-full",
          children: [/* @__PURE__ */ e("p", {
            className: "text-display-sm font-semibold text-foreground",
            children: C
          }), n && l ? /* @__PURE__ */ s("div", {
            className: "flex items-center gap-2",
            children: [/* @__PURE__ */ e(p, {
              value: n,
              trend: a,
              icon: "arrow"
            }), /* @__PURE__ */ e("span", {
              className: "text-sm font-medium text-muted-foreground",
              children: l
            })]
          }) : n ? /* @__PURE__ */ e(p, {
            value: n,
            trend: a,
            icon: x ?? "arrow-right",
            variant: "badge"
          }) : N ? /* @__PURE__ */ e("span", {
            className: "text-sm font-medium text-muted-foreground",
            children: N
          }) : null]
        }) : null]
      }),
      i === "chart-01" && /* @__PURE__ */ s("div", {
        className: "flex items-end gap-4 w-full",
        children: [/* @__PURE__ */ s("div", {
          className: "flex-1 flex flex-col gap-3",
          children: [/* @__PURE__ */ e("p", {
            className: "text-display-sm font-semibold text-foreground",
            children: C
          }), (n || l) && /* @__PURE__ */ s("div", {
            className: "flex items-center gap-2",
            children: [n && /* @__PURE__ */ e(p, {
              value: n,
              trend: a,
              icon: "arrow"
            }), l && /* @__PURE__ */ e("span", {
              className: "text-sm font-medium text-muted-foreground truncate",
              children: l
            })]
          })]
        }), c && /* @__PURE__ */ e(y, {
          data: c,
          width: 112,
          height: 56,
          variant: "line",
          trend: a
        })]
      }),
      i === "chart-02" && /* @__PURE__ */ s("div", {
        className: "flex items-end gap-4 w-full",
        children: [/* @__PURE__ */ s("div", {
          className: "flex-1 flex items-start gap-2",
          children: [/* @__PURE__ */ e("p", {
            className: "text-display-md font-semibold text-foreground",
            children: C
          }), n && /* @__PURE__ */ e(p, {
            value: n,
            trend: a,
            icon: "trend"
          })]
        }), c && /* @__PURE__ */ e(y, {
          data: c,
          width: 128,
          height: 56,
          variant: "layers",
          showMarker: !1,
          trend: a
        })]
      }),
      i === "chart-03" && /* @__PURE__ */ s(H, { children: [/* @__PURE__ */ s("div", {
        className: "flex flex-col gap-2 w-full",
        children: [/* @__PURE__ */ e("p", {
          className: "text-sm font-medium text-muted-foreground",
          children: r
        }), /* @__PURE__ */ s("div", {
          className: "flex flex-wrap items-center justify-between gap-3 w-full",
          children: [/* @__PURE__ */ e("p", {
            className: "text-display-sm font-semibold text-foreground",
            children: C
          }), (n || l) && /* @__PURE__ */ s("div", {
            className: "flex items-center gap-2",
            children: [n && /* @__PURE__ */ e(p, {
              value: n,
              trend: a,
              icon: "trend"
            }), l && /* @__PURE__ */ e("span", {
              className: "text-sm font-medium text-muted-foreground",
              children: l
            })]
          })]
        })]
      }), c && /* @__PURE__ */ e(y, {
        data: c,
        height: 72,
        variant: "area",
        showMarker: !1,
        trend: a,
        className: "w-full"
      })] }),
      (i === "icon-02" || i === "icon-03") && /* @__PURE__ */ s("div", {
        className: "flex items-end gap-4 w-full",
        children: [/* @__PURE__ */ s("div", {
          className: "flex-1 flex flex-col gap-3",
          children: [/* @__PURE__ */ e("p", {
            className: "text-display-md font-semibold text-foreground",
            children: C
          }), (n || l) && /* @__PURE__ */ s("div", {
            className: "flex items-center gap-2",
            children: [n && /* @__PURE__ */ e(p, {
              value: n,
              trend: a,
              icon: i === "icon-03" ? "trend" : "arrow"
            }), l && /* @__PURE__ */ e("span", {
              className: "text-sm font-medium text-muted-foreground truncate",
              children: l
            })]
          })]
        }), c && /* @__PURE__ */ e(y, {
          data: c,
          width: 112,
          height: 56,
          variant: "line",
          trend: a
        })]
      }),
      v && /* @__PURE__ */ e("button", {
        type: "button",
        "aria-label": "More options",
        className: "absolute top-2 end-2 cursor-pointer rounded-sm p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background transition-colors duration-150 ease-out hover:text-foreground",
        onClick: d,
        children: /* @__PURE__ */ e(R, {
          width: 20,
          height: 20,
          className: "text-muted-foreground"
        })
      }),
      u && /* @__PURE__ */ e("div", {
        className: "flex items-center gap-2 pt-2",
        children: /* @__PURE__ */ e(D, {
          appearance: "outline",
          variant: "secondary",
          size: "sm",
          onClick: _,
          children: "View report"
        })
      })
    ]
  });
});
G.displayName = "MetricItem";
function fe(t) {
  return {
    onViewReport: (r) => {
      t.dispatchEvent(new CustomEvent("view-report", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onDropdownClick: (r) => {
      t.dispatchEvent(new CustomEvent("dropdown-click", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function he(t) {
  const { _hostElement: r, ...o } = t, n = j.useMemo(() => r ? fe(r) : {}, [r]);
  return j.createElement(G, {
    ...o,
    ...n
  });
}
var k = {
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
}, K = class extends HTMLElement {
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
    for (const o of Array.from(this.childNodes))
      o.nodeType === Node.TEXT_NODE && !o.textContent?.trim() || t.push(o);
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", t.forEach((o) => this._childrenContainer.appendChild(o)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = re(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, r, o) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(k).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, r) {
    const o = k[t] || "string";
    this._props[t] = T(r, o), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const r = t.replace(/([A-Z])/g, "-$1").toLowerCase(), o = k[t] || "string";
    return W(this.getAttribute(r), o);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [o, n] of Object.entries(k)) if (o in this._props) t[o] = this._props[o];
    else {
      const a = o.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[o] = W(this.getAttribute(a), n);
    }
    const r = j.createElement(he, {
      ...t,
      _hostElement: this
    }, j.createElement("span", {
      ref: (o) => {
        o && this._childrenContainer && o.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const t of Object.keys(k)) Object.defineProperty(K.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(r) {
    this._setProp(t, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-metric-item") && customElements.define("hf-metric-item", K);
export {
  K as MetricItemWC,
  K as default
};

//# sourceMappingURL=hf-metric-item.js.map