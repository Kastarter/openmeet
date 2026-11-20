import { a as M } from "./rolldown-runtime.js";
import { i as Z, n as $, t as H } from "./vendor/react.js";
import { n as o } from "./utils.js";
import { c as W, s as F } from "./_shared.js";
import { t as B } from "./Fieldset.js";
import { n as X, t as J } from "./field-props.js";
import { a as K, d as Q, n as U, o as Y } from "./Field.js";
import { a as y, i as f, l as k, o as z, r as C, s as ee, t as re } from "./selection-group.js";
var g = /* @__PURE__ */ M(Z(), 1), r = H(), m = "transition-[border-color,background-color,box-shadow] duration-150 motion-reduce:transition-none", P = ({ item: e, name: a, checked: s, onChange: x, variant: c, size: n, color: d, filled: b, disabled: h }) => {
  const i = g.useId(), t = h || e.disabled, l = ee[n], p = g.useCallback(() => {
    x(e.value);
  }, [e.value, x]);
  if (c === "card") {
    const u = e.image && e.imagePosition === "left", N = y[d];
    return /* @__PURE__ */ (0, r.jsxs)("label", {
      htmlFor: i,
      "data-slot": "radio-group-item",
      "data-variant": "card",
      className: o("group relative flex items-center cursor-pointer", m, "bg-card rounded-lg border box-border", "focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2", n === "lg" ? "p-4 gap-4" : "p-3 gap-3", s ? o("border-2", N.border) : "border border-border", b && "bg-muted/50", t && "cursor-not-allowed opacity-50", !t && !s && "hover:border-muted-foreground/30 hover:shadow-sm", u && "overflow-hidden"),
      children: [
        /* @__PURE__ */ (0, r.jsx)("input", {
          type: "radio",
          id: i,
          name: a,
          value: e.value,
          disabled: t,
          checked: s,
          onChange: p,
          className: "sr-only peer"
        }),
        u && /* @__PURE__ */ (0, r.jsx)("img", {
          src: e.image,
          alt: e.imageAlt ?? "",
          className: "h-[68px] w-28 rounded-lg object-cover shrink-0"
        }),
        e.avatar && /* @__PURE__ */ (0, r.jsx)("div", {
          className: "shrink-0",
          children: e.avatar
        }),
        e.icon && !e.avatar && /* @__PURE__ */ (0, r.jsx)(C, {
          size: n,
          children: e.icon
        }),
        /* @__PURE__ */ (0, r.jsxs)("div", {
          className: "flex-1 flex flex-col gap-0.5 min-w-0",
          children: [/* @__PURE__ */ (0, r.jsxs)("div", {
            className: "flex items-center gap-2",
            children: [/* @__PURE__ */ (0, r.jsx)("span", {
              className: o("font-medium text-foreground select-none", l),
              children: e.label
            }), e.badge]
          }), (e.subtext || e.description) && /* @__PURE__ */ (0, r.jsx)("span", {
            className: o("text-muted-foreground select-none", l),
            children: e.subtext || e.description
          })]
        }),
        e.image && e.imagePosition === "trailing" && /* @__PURE__ */ (0, r.jsx)("img", {
          src: e.image,
          alt: e.imageAlt ?? "",
          className: "h-5 w-auto object-contain shrink-0"
        }),
        /* @__PURE__ */ (0, r.jsx)(f, {
          type: "radio",
          checked: s,
          size: n,
          color: d
        })
      ]
    });
  }
  if (c === "pill") {
    const u = y[d];
    return /* @__PURE__ */ (0, r.jsxs)("label", {
      htmlFor: i,
      "data-slot": "radio-group-item",
      "data-variant": "pill",
      className: o("group inline-flex items-center gap-3 cursor-pointer rounded-full", m, "focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2", n === "lg" ? "px-4 py-3" : "px-3 py-2.5", s ? o(u.bg, u.text) : "bg-background border border-border", t && "cursor-not-allowed opacity-50", !t && !s && "hover:border-muted-foreground/30"),
      children: [
        /* @__PURE__ */ (0, r.jsx)("input", {
          type: "radio",
          id: i,
          name: a,
          value: e.value,
          disabled: t,
          checked: s,
          onChange: p,
          className: "sr-only peer"
        }),
        /* @__PURE__ */ (0, r.jsx)(f, {
          type: "radio",
          checked: s,
          size: n,
          color: d,
          className: s ? "bg-white/20 border-transparent" : void 0
        }),
        /* @__PURE__ */ (0, r.jsx)("span", {
          className: o("font-medium select-none", l),
          children: e.label
        })
      ]
    });
  }
  if (c === "stacked") {
    const u = y[d];
    return /* @__PURE__ */ (0, r.jsxs)("label", {
      htmlFor: i,
      "data-slot": "radio-group-item",
      "data-variant": "stacked",
      className: o("group cursor-pointer", m, "focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2", "rounded-xl overflow-hidden", t && "cursor-not-allowed opacity-50"),
      children: [
        /* @__PURE__ */ (0, r.jsx)("input", {
          type: "radio",
          id: i,
          name: a,
          value: e.value,
          disabled: t,
          checked: s,
          onChange: p,
          className: "sr-only peer"
        }),
        /* @__PURE__ */ (0, r.jsxs)("div", {
          className: o("flex items-center justify-between p-3 bg-background border", s ? o("border-2", u.border) : "border-border", "rounded-t-xl", !e.description && "rounded-b-xl"),
          children: [/* @__PURE__ */ (0, r.jsx)("span", {
            className: o("font-medium text-foreground select-none", l),
            children: e.label
          }), /* @__PURE__ */ (0, r.jsx)(f, {
            type: "radio",
            checked: s,
            size: n,
            color: d
          })]
        }),
        e.description && /* @__PURE__ */ (0, r.jsx)("div", {
          className: o("p-3 bg-background border border-t-0", s ? o("border-2 border-t-0", u.border) : "border-border", "rounded-b-xl"),
          children: /* @__PURE__ */ (0, r.jsx)("span", {
            className: o("text-muted-foreground select-none", l),
            children: e.description
          })
        })
      ]
    });
  }
  if (c === "simple") return /* @__PURE__ */ (0, r.jsxs)("label", {
    htmlFor: i,
    "data-slot": "radio-group-item",
    "data-variant": "simple",
    className: o("group inline-flex items-start gap-3 cursor-pointer transition-colors motion-reduce:transition-none min-h-[44px]", "focus-within:outline-none", t && "cursor-not-allowed opacity-50"),
    children: [
      /* @__PURE__ */ (0, r.jsx)("input", {
        type: "radio",
        id: i,
        name: a,
        value: e.value,
        disabled: t,
        checked: s,
        onChange: p,
        className: "sr-only peer"
      }),
      /* @__PURE__ */ (0, r.jsx)(f, {
        type: "radio",
        size: n,
        checked: s,
        color: d,
        disabled: t,
        className: "group-focus-within:ring-2 group-focus-within:ring-primary/20"
      }),
      /* @__PURE__ */ (0, r.jsxs)("span", {
        className: "flex flex-col gap-0.5",
        children: [/* @__PURE__ */ (0, r.jsxs)("span", {
          className: o("font-medium text-foreground select-none", l),
          children: [e.label, e.subtext && /* @__PURE__ */ (0, r.jsx)("span", {
            className: "text-muted-foreground font-normal ml-1",
            children: e.subtext
          })]
        }), e.description && /* @__PURE__ */ (0, r.jsx)("span", {
          className: o("text-muted-foreground select-none", l),
          children: e.description
        })]
      })
    ]
  });
  if (c === "chip") return /* @__PURE__ */ (0, r.jsxs)("label", {
    htmlFor: i,
    "data-slot": "radio-group-item",
    "data-variant": "chip",
    className: o("group relative flex items-center cursor-pointer", m, "bg-card rounded-xl border box-border", "focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2", n === "lg" ? "py-3 px-4 gap-4" : n === "md" ? "py-2 px-4 gap-3" : "py-1.5 px-3 gap-2.5", s ? "border-2 border-primary" : "border border-border", t && "cursor-not-allowed opacity-50", !t && !s && "hover:shadow-sm"),
    children: [
      /* @__PURE__ */ (0, r.jsx)("input", {
        type: "radio",
        id: i,
        name: a,
        value: e.value,
        disabled: t,
        checked: s,
        onChange: p,
        className: "sr-only peer"
      }),
      /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex items-center gap-3 flex-1",
        children: [/* @__PURE__ */ (0, r.jsx)(re, {
          color: e.dotColor,
          size: n
        }), /* @__PURE__ */ (0, r.jsxs)("span", {
          className: o("font-medium text-secondary-foreground select-none flex-1", e.subtext && "flex items-center justify-between", l),
          children: [/* @__PURE__ */ (0, r.jsx)("span", { children: e.label }), e.subtext && /* @__PURE__ */ (0, r.jsx)("span", {
            className: "text-muted-foreground font-normal",
            children: e.subtext
          })]
        })]
      }),
      /* @__PURE__ */ (0, r.jsx)(f, {
        type: "radio",
        checked: s,
        size: n,
        color: d
      })
    ]
  });
  if (c === "icon-simple") return /* @__PURE__ */ (0, r.jsxs)("label", {
    htmlFor: i,
    "data-slot": "radio-group-item",
    "data-variant": "icon-simple",
    className: o("relative flex items-start bg-background rounded-xl cursor-pointer", m, "border box-border", "focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2", "dark:bg-card", n === "lg" ? "p-5 gap-4" : "p-4 gap-3", s ? "border-2 border-primary" : "border border-border", t && "cursor-not-allowed opacity-50", !t && !s && "hover:shadow-sm"),
    children: [
      /* @__PURE__ */ (0, r.jsx)("input", {
        type: "radio",
        id: i,
        name: a,
        value: e.value,
        disabled: t,
        checked: s,
        onChange: p,
        className: "sr-only peer"
      }),
      /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex gap-3 flex-1 items-start",
        children: [e.icon && /* @__PURE__ */ (0, r.jsx)(C, {
          size: n,
          children: e.icon
        }), /* @__PURE__ */ (0, r.jsxs)("div", {
          className: "flex-1 min-w-0",
          children: [/* @__PURE__ */ (0, r.jsxs)("div", {
            className: "flex items-center gap-1 flex-wrap",
            children: [/* @__PURE__ */ (0, r.jsx)("span", {
              className: o("font-medium text-secondary-foreground", l),
              children: e.label
            }), e.subtext && /* @__PURE__ */ (0, r.jsx)("span", {
              className: o("text-muted-foreground", l),
              children: e.subtext
            })]
          }), e.description && /* @__PURE__ */ (0, r.jsx)("p", {
            className: o("text-muted-foreground", l),
            children: e.description
          })]
        })]
      }),
      /* @__PURE__ */ (0, r.jsx)("div", {
        className: "shrink-0 pt-0.5",
        children: /* @__PURE__ */ (0, r.jsx)(f, {
          type: "radio",
          checked: s,
          size: n,
          color: d
        })
      })
    ]
  });
  if (c === "icon-card") {
    const u = y[d];
    return /* @__PURE__ */ (0, r.jsxs)("label", {
      htmlFor: i,
      "data-slot": "radio-group-item",
      "data-variant": "icon-card",
      className: o("relative flex flex-col bg-background rounded-xl cursor-pointer", m, "border box-border", "focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2", "dark:bg-card", s ? "border-2 border-primary" : "border border-border", t && "cursor-not-allowed opacity-50", !t && !s && "hover:shadow-sm"),
      children: [
        /* @__PURE__ */ (0, r.jsx)("input", {
          type: "radio",
          id: i,
          name: a,
          value: e.value,
          disabled: t,
          checked: s,
          onChange: p,
          className: "sr-only peer"
        }),
        /* @__PURE__ */ (0, r.jsxs)("div", {
          className: o("flex items-center gap-1 w-full rounded-t-xl border-b px-3 py-3", s ? u.border : "border-border"),
          children: [/* @__PURE__ */ (0, r.jsxs)("div", {
            className: "flex items-center gap-3 flex-1",
            children: [e.icon && /* @__PURE__ */ (0, r.jsx)(C, {
              size: n,
              children: e.icon
            }), /* @__PURE__ */ (0, r.jsx)("span", {
              className: "font-semibold text-secondary-foreground text-base leading-6",
              children: e.label
            })]
          }), /* @__PURE__ */ (0, r.jsx)(f, {
            type: "radio",
            checked: s,
            size: n,
            color: d
          })]
        }),
        /* @__PURE__ */ (0, r.jsx)("div", {
          className: "p-4 w-full",
          children: /* @__PURE__ */ (0, r.jsxs)("div", {
            className: "flex items-start gap-1",
            children: [/* @__PURE__ */ (0, r.jsxs)("div", {
              className: "flex-1 space-y-1",
              children: [e.price && /* @__PURE__ */ (0, r.jsxs)("div", {
                className: "flex items-end gap-1",
                children: [/* @__PURE__ */ (0, r.jsx)("span", {
                  className: "text-display-sm font-semibold text-secondary-foreground",
                  children: e.price
                }), e.pricePeriod && /* @__PURE__ */ (0, r.jsx)("span", {
                  className: "text-sm text-muted-foreground pb-[3px]",
                  children: e.pricePeriod
                })]
              }), e.description && /* @__PURE__ */ (0, r.jsx)("p", {
                className: "text-sm text-muted-foreground leading-5",
                children: e.description
              })]
            }), e.badge]
          })
        })
      ]
    });
  }
  return c === "avatar" ? /* @__PURE__ */ (0, r.jsxs)("label", {
    htmlFor: i,
    "data-slot": "radio-group-item",
    "data-variant": "avatar",
    className: o("relative flex items-start bg-background rounded-xl cursor-pointer", m, "border box-border", "focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2", "dark:bg-card", n === "lg" ? "p-5 gap-4" : "p-4 gap-3", s ? "border-2 border-primary" : "border border-border", t && "cursor-not-allowed opacity-50", !t && !s && "hover:shadow-sm"),
    children: [
      /* @__PURE__ */ (0, r.jsx)("input", {
        type: "radio",
        id: i,
        name: a,
        value: e.value,
        disabled: t,
        checked: s,
        onChange: p,
        className: "sr-only peer"
      }),
      /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex gap-3 flex-1 items-start",
        children: [e.avatar && /* @__PURE__ */ (0, r.jsx)("div", {
          className: "shrink-0",
          children: e.avatar
        }), /* @__PURE__ */ (0, r.jsxs)("div", {
          className: "flex-1 min-w-0",
          children: [/* @__PURE__ */ (0, r.jsxs)("div", {
            className: "flex items-center gap-1 flex-wrap",
            children: [/* @__PURE__ */ (0, r.jsx)("span", {
              className: o("font-medium text-secondary-foreground", l),
              children: e.label
            }), e.subtext && /* @__PURE__ */ (0, r.jsx)("span", {
              className: o("text-muted-foreground", l),
              children: e.subtext
            })]
          }), e.description && /* @__PURE__ */ (0, r.jsx)("p", {
            className: o("text-muted-foreground", l),
            children: e.description
          })]
        })]
      }),
      /* @__PURE__ */ (0, r.jsx)("div", {
        className: "shrink-0 pt-0.5",
        children: /* @__PURE__ */ (0, r.jsx)(f, {
          type: "radio",
          checked: s,
          size: n,
          color: d
        })
      })
    ]
  }) : c === "payment" ? /* @__PURE__ */ (0, r.jsxs)("label", {
    htmlFor: i,
    "data-slot": "radio-group-item",
    "data-variant": "payment",
    className: o("relative flex items-start bg-background rounded-xl cursor-pointer", m, "border box-border", "focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2", "dark:bg-card", n === "lg" ? "p-5 gap-4" : "p-4 gap-3", s ? "border-2 border-primary" : "border border-border", t && "cursor-not-allowed opacity-50", !t && !s && "hover:shadow-sm"),
    children: [
      /* @__PURE__ */ (0, r.jsx)("input", {
        type: "radio",
        id: i,
        name: a,
        value: e.value,
        disabled: t,
        checked: s,
        onChange: p,
        className: "sr-only peer"
      }),
      /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex gap-3 flex-1 items-start",
        children: [e.paymentIcon && /* @__PURE__ */ (0, r.jsx)("div", {
          className: "shrink-0 w-[46px] h-8 rounded border border-border bg-background flex items-center justify-center overflow-hidden",
          children: e.paymentIcon
        }), /* @__PURE__ */ (0, r.jsxs)("div", {
          className: "flex-1 min-w-0 space-y-2",
          children: [
            /* @__PURE__ */ (0, r.jsxs)("div", {
              className: "flex items-center gap-1 flex-wrap",
              children: [/* @__PURE__ */ (0, r.jsx)("span", {
                className: o("font-medium text-secondary-foreground", l),
                children: e.label
              }), e.subtext && /* @__PURE__ */ (0, r.jsx)("span", {
                className: o("text-muted-foreground", l),
                children: e.subtext
              })]
            }),
            e.description && /* @__PURE__ */ (0, r.jsx)("p", {
              className: o("text-muted-foreground", l),
              children: e.description
            }),
            e.actions && /* @__PURE__ */ (0, r.jsx)("div", {
              className: "flex items-center gap-3",
              children: e.actions
            })
          ]
        })]
      }),
      /* @__PURE__ */ (0, r.jsx)("div", {
        className: "shrink-0 pt-0.5",
        children: /* @__PURE__ */ (0, r.jsx)(f, {
          type: "radio",
          checked: s,
          size: n,
          color: d
        })
      })
    ]
  }) : /* @__PURE__ */ (0, r.jsxs)("label", {
    htmlFor: i,
    "data-slot": "radio-group-item",
    "data-variant": "default",
    className: o("group inline-flex items-start gap-3 cursor-pointer transition-colors motion-reduce:transition-none min-h-[44px]", "focus-within:outline-none", t && "cursor-not-allowed opacity-50"),
    children: [
      /* @__PURE__ */ (0, r.jsx)("input", {
        type: "radio",
        id: i,
        name: a,
        value: e.value,
        disabled: t,
        checked: s,
        onChange: p,
        className: "sr-only peer"
      }),
      /* @__PURE__ */ (0, r.jsx)(f, {
        type: "radio",
        size: n,
        checked: s,
        color: d,
        disabled: t,
        className: o(!s && !t && "group-hover:border-primary", "group-focus-within:ring-2 group-focus-within:ring-primary/20")
      }),
      /* @__PURE__ */ (0, r.jsxs)("span", {
        className: "flex flex-col gap-0.5",
        children: [/* @__PURE__ */ (0, r.jsxs)("span", {
          className: o("font-medium text-foreground select-none", l),
          children: [e.label, e.subtext && /* @__PURE__ */ (0, r.jsx)("span", {
            className: "text-muted-foreground font-normal ml-1",
            children: e.subtext
          })]
        }), e.description && /* @__PURE__ */ (0, r.jsx)("span", {
          className: o("text-muted-foreground select-none", l),
          children: e.description
        })]
      })
    ]
  });
};
P.displayName = "RadioGroupItemRenderer";
var se = g.memo(P), _ = g.forwardRef(({ className: e, items: a, value: s, defaultValue: x, onValueChange: c, variant: n = "default", size: d = "sm", orientation: b = "horizontal", gap: h = "md", color: i = "primary", filled: t, disabled: l = !1, required: p, name: u, "aria-label": N, "aria-labelledby": A, ...T }, G) => {
  const [q, E] = k({
    value: s,
    defaultValue: x,
    onValueChange: c
  }), O = g.useId(), S = u ?? O, V = g.useCallback((j) => {
    E(j);
  }, [E]), w = Q(), D = w.state === "destructive" ? "destructive" : i, L = n === "stacked" ? "vertical" : b;
  return /* @__PURE__ */ (0, r.jsx)("div", {
    ref: G,
    role: "radiogroup",
    "data-slot": "radio-group",
    "data-variant": n,
    "aria-label": N,
    "aria-labelledby": A,
    "aria-invalid": w["aria-invalid"],
    "aria-describedby": w["aria-describedby"],
    "aria-required": p || void 0,
    className: o(z({
      orientation: L,
      gap: h
    }), e),
    ...T,
    children: a.map((j) => /* @__PURE__ */ (0, r.jsx)(se, {
      item: j,
      name: S,
      checked: q === j.value,
      onChange: V,
      variant: n,
      size: d,
      color: D,
      filled: t,
      disabled: l
    }, j.value))
  });
});
_.displayName = "RadioGroupControl";
var R = g.forwardRef((e, a) => {
  const [s, x] = X(e), c = s.required;
  if (!J(s)) return /* @__PURE__ */ (0, r.jsx)(_, {
    ref: a,
    required: c,
    ...x
  });
  const { label: n, description: d, error: b, fieldClassName: h } = s;
  return /* @__PURE__ */ (0, r.jsxs)(B, {
    legend: n,
    className: h,
    children: [/* @__PURE__ */ (0, r.jsx)(_, {
      ref: a,
      required: c,
      ...x
    }), (b || d) && /* @__PURE__ */ (0, r.jsxs)(U, { children: [b && /* @__PURE__ */ (0, r.jsx)(Y, { children: b }), !b && d && /* @__PURE__ */ (0, r.jsx)(K, { children: d })] })]
  });
});
R.displayName = "RadioGroup";
var oe = $();
function ae(e) {
  return { onValueChange: (a) => {
    e.dispatchEvent(new CustomEvent("value-change", {
      detail: a,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function te(e) {
  const { _hostElement: a, ...s } = e, x = g.useMemo(() => a ? ae(a) : {}, [a]);
  return g.createElement(R, {
    ...s,
    ...x
  });
}
var v = {
  items: "json",
  value: "string",
  defaultValue: "string",
  variant: "string",
  size: "string",
  orientation: "string",
  gap: "string",
  color: "string",
  filled: "boolean",
  disabled: "boolean",
  name: "string",
  required: "boolean",
  "'aria-label'": "string",
  "'aria-labelledby'": "string"
}, I = class extends HTMLElement {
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
    const e = [];
    for (const s of Array.from(this.childNodes))
      s.nodeType === Node.TEXT_NODE && !s.textContent?.trim() || e.push(s);
    const a = document.createElement("div");
    for (a.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((s) => this._childrenContainer.appendChild(s)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(a), this._root = (0, oe.createRoot)(a), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, a, s) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(v).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, a) {
    const s = v[e] || "string";
    this._props[e] = W(a, s), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const a = e.replace(/([A-Z])/g, "-$1").toLowerCase(), s = v[e] || "string";
    return F(this.getAttribute(a), s);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [s, x] of Object.entries(v)) if (s in this._props) e[s] = this._props[s];
    else {
      const c = s.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[s] = F(this.getAttribute(c), x);
    }
    const a = g.createElement(te, {
      ...e,
      _hostElement: this
    });
    this._root.render(a);
  }
};
for (const e of Object.keys(v)) Object.defineProperty(I.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(a) {
    this._setProp(e, a);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-radio-group") && customElements.define("hf-radio-group", I);
export {
  I as RadioGroupWC,
  I as default
};

//# sourceMappingURL=hf-radio-group.js.map