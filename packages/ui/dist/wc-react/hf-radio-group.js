import { c as Z, f as a, s as j } from "./_shared.js";
import { t as H } from "./Fieldset.js";
import { n as W, t as B } from "./field-props.js";
import { a as X, d as J, n as K, o as Q } from "./Field.js";
import { a as w, i as b, l as U, o as Y, r as R, s as k, t as z } from "./selection-group.js";
import * as x from "react";
import F from "react";
import { createRoot as ee } from "react-dom/client";
import { jsx as r, jsxs as t } from "react/jsx-runtime";
var h = "transition-[border-color,background-color,box-shadow] duration-150 motion-reduce:transition-none", I = ({ item: e, name: n, checked: o, onChange: g, variant: p, size: i, color: c, filled: m, disabled: v }) => {
  const l = x.useId(), s = v || e.disabled, d = k[i], u = x.useCallback(() => {
    g(e.value);
  }, [e.value, g]);
  if (p === "card") {
    const f = e.image && e.imagePosition === "left", C = w[c];
    return /* @__PURE__ */ t("label", {
      htmlFor: l,
      "data-slot": "radio-group-item",
      "data-variant": "card",
      className: a("group relative flex items-center cursor-pointer", h, "bg-card rounded-lg border box-border", "focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2", i === "lg" ? "p-4 gap-4" : "p-3 gap-3", o ? a("border-2", C.border) : "border border-border", m && "bg-muted/50", s && "cursor-not-allowed opacity-50", !s && !o && "hover:border-muted-foreground/30 hover:shadow-sm", f && "overflow-hidden"),
      children: [
        /* @__PURE__ */ r("input", {
          type: "radio",
          id: l,
          name: n,
          value: e.value,
          disabled: s,
          checked: o,
          onChange: u,
          className: "sr-only peer"
        }),
        f && /* @__PURE__ */ r("img", {
          src: e.image,
          alt: e.imageAlt ?? "",
          className: "h-[68px] w-28 rounded-lg object-cover shrink-0"
        }),
        e.avatar && /* @__PURE__ */ r("div", {
          className: "shrink-0",
          children: e.avatar
        }),
        e.icon && !e.avatar && /* @__PURE__ */ r(R, {
          size: i,
          children: e.icon
        }),
        /* @__PURE__ */ t("div", {
          className: "flex-1 flex flex-col gap-0.5 min-w-0",
          children: [/* @__PURE__ */ t("div", {
            className: "flex items-center gap-2",
            children: [/* @__PURE__ */ r("span", {
              className: a("font-medium text-foreground select-none", d),
              children: e.label
            }), e.badge]
          }), (e.subtext || e.description) && /* @__PURE__ */ r("span", {
            className: a("text-muted-foreground select-none", d),
            children: e.subtext || e.description
          })]
        }),
        e.image && e.imagePosition === "trailing" && /* @__PURE__ */ r("img", {
          src: e.image,
          alt: e.imageAlt ?? "",
          className: "h-5 w-auto object-contain shrink-0"
        }),
        /* @__PURE__ */ r(b, {
          type: "radio",
          checked: o,
          size: i,
          color: c
        })
      ]
    });
  }
  if (p === "pill") {
    const f = w[c];
    return /* @__PURE__ */ t("label", {
      htmlFor: l,
      "data-slot": "radio-group-item",
      "data-variant": "pill",
      className: a("group inline-flex items-center gap-3 cursor-pointer rounded-full", h, "focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2", i === "lg" ? "px-4 py-3" : "px-3 py-2.5", o ? a(f.bg, f.text) : "bg-background border border-border", s && "cursor-not-allowed opacity-50", !s && !o && "hover:border-muted-foreground/30"),
      children: [
        /* @__PURE__ */ r("input", {
          type: "radio",
          id: l,
          name: n,
          value: e.value,
          disabled: s,
          checked: o,
          onChange: u,
          className: "sr-only peer"
        }),
        /* @__PURE__ */ r(b, {
          type: "radio",
          checked: o,
          size: i,
          color: c,
          className: o ? "bg-white/20 border-transparent" : void 0
        }),
        /* @__PURE__ */ r("span", {
          className: a("font-medium select-none", d),
          children: e.label
        })
      ]
    });
  }
  if (p === "stacked") {
    const f = w[c];
    return /* @__PURE__ */ t("label", {
      htmlFor: l,
      "data-slot": "radio-group-item",
      "data-variant": "stacked",
      className: a("group cursor-pointer", h, "focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2", "rounded-xl overflow-hidden", s && "cursor-not-allowed opacity-50"),
      children: [
        /* @__PURE__ */ r("input", {
          type: "radio",
          id: l,
          name: n,
          value: e.value,
          disabled: s,
          checked: o,
          onChange: u,
          className: "sr-only peer"
        }),
        /* @__PURE__ */ t("div", {
          className: a("flex items-center justify-between p-3 bg-background border", o ? a("border-2", f.border) : "border-border", "rounded-t-xl", !e.description && "rounded-b-xl"),
          children: [/* @__PURE__ */ r("span", {
            className: a("font-medium text-foreground select-none", d),
            children: e.label
          }), /* @__PURE__ */ r(b, {
            type: "radio",
            checked: o,
            size: i,
            color: c
          })]
        }),
        e.description && /* @__PURE__ */ r("div", {
          className: a("p-3 bg-background border border-t-0", o ? a("border-2 border-t-0", f.border) : "border-border", "rounded-b-xl"),
          children: /* @__PURE__ */ r("span", {
            className: a("text-muted-foreground select-none", d),
            children: e.description
          })
        })
      ]
    });
  }
  if (p === "simple") return /* @__PURE__ */ t("label", {
    htmlFor: l,
    "data-slot": "radio-group-item",
    "data-variant": "simple",
    className: a("group inline-flex items-start gap-3 cursor-pointer transition-colors motion-reduce:transition-none min-h-[44px]", "focus-within:outline-none", s && "cursor-not-allowed opacity-50"),
    children: [
      /* @__PURE__ */ r("input", {
        type: "radio",
        id: l,
        name: n,
        value: e.value,
        disabled: s,
        checked: o,
        onChange: u,
        className: "sr-only peer"
      }),
      /* @__PURE__ */ r(b, {
        type: "radio",
        size: i,
        checked: o,
        color: c,
        disabled: s,
        className: "group-focus-within:ring-2 group-focus-within:ring-primary/20"
      }),
      /* @__PURE__ */ t("span", {
        className: "flex flex-col gap-0.5",
        children: [/* @__PURE__ */ t("span", {
          className: a("font-medium text-foreground select-none", d),
          children: [e.label, e.subtext && /* @__PURE__ */ r("span", {
            className: "text-muted-foreground font-normal ml-1",
            children: e.subtext
          })]
        }), e.description && /* @__PURE__ */ r("span", {
          className: a("text-muted-foreground select-none", d),
          children: e.description
        })]
      })
    ]
  });
  if (p === "chip") return /* @__PURE__ */ t("label", {
    htmlFor: l,
    "data-slot": "radio-group-item",
    "data-variant": "chip",
    className: a("group relative flex items-center cursor-pointer", h, "bg-card rounded-xl border box-border", "focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2", i === "lg" ? "py-3 px-4 gap-4" : i === "md" ? "py-2 px-4 gap-3" : "py-1.5 px-3 gap-2.5", o ? "border-2 border-primary" : "border border-border", s && "cursor-not-allowed opacity-50", !s && !o && "hover:shadow-sm"),
    children: [
      /* @__PURE__ */ r("input", {
        type: "radio",
        id: l,
        name: n,
        value: e.value,
        disabled: s,
        checked: o,
        onChange: u,
        className: "sr-only peer"
      }),
      /* @__PURE__ */ t("div", {
        className: "flex items-center gap-3 flex-1",
        children: [/* @__PURE__ */ r(z, {
          color: e.dotColor,
          size: i
        }), /* @__PURE__ */ t("span", {
          className: a("font-medium text-secondary-foreground select-none flex-1", e.subtext && "flex items-center justify-between", d),
          children: [/* @__PURE__ */ r("span", { children: e.label }), e.subtext && /* @__PURE__ */ r("span", {
            className: "text-muted-foreground font-normal",
            children: e.subtext
          })]
        })]
      }),
      /* @__PURE__ */ r(b, {
        type: "radio",
        checked: o,
        size: i,
        color: c
      })
    ]
  });
  if (p === "icon-simple") return /* @__PURE__ */ t("label", {
    htmlFor: l,
    "data-slot": "radio-group-item",
    "data-variant": "icon-simple",
    className: a("relative flex items-start bg-background rounded-xl cursor-pointer", h, "border box-border", "focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2", "dark:bg-card", i === "lg" ? "p-5 gap-4" : "p-4 gap-3", o ? "border-2 border-primary" : "border border-border", s && "cursor-not-allowed opacity-50", !s && !o && "hover:shadow-sm"),
    children: [
      /* @__PURE__ */ r("input", {
        type: "radio",
        id: l,
        name: n,
        value: e.value,
        disabled: s,
        checked: o,
        onChange: u,
        className: "sr-only peer"
      }),
      /* @__PURE__ */ t("div", {
        className: "flex gap-3 flex-1 items-start",
        children: [e.icon && /* @__PURE__ */ r(R, {
          size: i,
          children: e.icon
        }), /* @__PURE__ */ t("div", {
          className: "flex-1 min-w-0",
          children: [/* @__PURE__ */ t("div", {
            className: "flex items-center gap-1 flex-wrap",
            children: [/* @__PURE__ */ r("span", {
              className: a("font-medium text-secondary-foreground", d),
              children: e.label
            }), e.subtext && /* @__PURE__ */ r("span", {
              className: a("text-muted-foreground", d),
              children: e.subtext
            })]
          }), e.description && /* @__PURE__ */ r("p", {
            className: a("text-muted-foreground", d),
            children: e.description
          })]
        })]
      }),
      /* @__PURE__ */ r("div", {
        className: "shrink-0 pt-0.5",
        children: /* @__PURE__ */ r(b, {
          type: "radio",
          checked: o,
          size: i,
          color: c
        })
      })
    ]
  });
  if (p === "icon-card") {
    const f = w[c];
    return /* @__PURE__ */ t("label", {
      htmlFor: l,
      "data-slot": "radio-group-item",
      "data-variant": "icon-card",
      className: a("relative flex flex-col bg-background rounded-xl cursor-pointer", h, "border box-border", "focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2", "dark:bg-card", o ? "border-2 border-primary" : "border border-border", s && "cursor-not-allowed opacity-50", !s && !o && "hover:shadow-sm"),
      children: [
        /* @__PURE__ */ r("input", {
          type: "radio",
          id: l,
          name: n,
          value: e.value,
          disabled: s,
          checked: o,
          onChange: u,
          className: "sr-only peer"
        }),
        /* @__PURE__ */ t("div", {
          className: a("flex items-center gap-1 w-full rounded-t-xl border-b px-3 py-3", o ? f.border : "border-border"),
          children: [/* @__PURE__ */ t("div", {
            className: "flex items-center gap-3 flex-1",
            children: [e.icon && /* @__PURE__ */ r(R, {
              size: i,
              children: e.icon
            }), /* @__PURE__ */ r("span", {
              className: "font-semibold text-secondary-foreground text-base leading-6",
              children: e.label
            })]
          }), /* @__PURE__ */ r(b, {
            type: "radio",
            checked: o,
            size: i,
            color: c
          })]
        }),
        /* @__PURE__ */ r("div", {
          className: "p-4 w-full",
          children: /* @__PURE__ */ t("div", {
            className: "flex items-start gap-1",
            children: [/* @__PURE__ */ t("div", {
              className: "flex-1 space-y-1",
              children: [e.price && /* @__PURE__ */ t("div", {
                className: "flex items-end gap-1",
                children: [/* @__PURE__ */ r("span", {
                  className: "text-display-sm font-semibold text-secondary-foreground",
                  children: e.price
                }), e.pricePeriod && /* @__PURE__ */ r("span", {
                  className: "text-sm text-muted-foreground pb-[3px]",
                  children: e.pricePeriod
                })]
              }), e.description && /* @__PURE__ */ r("p", {
                className: "text-sm text-muted-foreground leading-5",
                children: e.description
              })]
            }), e.badge]
          })
        })
      ]
    });
  }
  return p === "avatar" ? /* @__PURE__ */ t("label", {
    htmlFor: l,
    "data-slot": "radio-group-item",
    "data-variant": "avatar",
    className: a("relative flex items-start bg-background rounded-xl cursor-pointer", h, "border box-border", "focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2", "dark:bg-card", i === "lg" ? "p-5 gap-4" : "p-4 gap-3", o ? "border-2 border-primary" : "border border-border", s && "cursor-not-allowed opacity-50", !s && !o && "hover:shadow-sm"),
    children: [
      /* @__PURE__ */ r("input", {
        type: "radio",
        id: l,
        name: n,
        value: e.value,
        disabled: s,
        checked: o,
        onChange: u,
        className: "sr-only peer"
      }),
      /* @__PURE__ */ t("div", {
        className: "flex gap-3 flex-1 items-start",
        children: [e.avatar && /* @__PURE__ */ r("div", {
          className: "shrink-0",
          children: e.avatar
        }), /* @__PURE__ */ t("div", {
          className: "flex-1 min-w-0",
          children: [/* @__PURE__ */ t("div", {
            className: "flex items-center gap-1 flex-wrap",
            children: [/* @__PURE__ */ r("span", {
              className: a("font-medium text-secondary-foreground", d),
              children: e.label
            }), e.subtext && /* @__PURE__ */ r("span", {
              className: a("text-muted-foreground", d),
              children: e.subtext
            })]
          }), e.description && /* @__PURE__ */ r("p", {
            className: a("text-muted-foreground", d),
            children: e.description
          })]
        })]
      }),
      /* @__PURE__ */ r("div", {
        className: "shrink-0 pt-0.5",
        children: /* @__PURE__ */ r(b, {
          type: "radio",
          checked: o,
          size: i,
          color: c
        })
      })
    ]
  }) : p === "payment" ? /* @__PURE__ */ t("label", {
    htmlFor: l,
    "data-slot": "radio-group-item",
    "data-variant": "payment",
    className: a("relative flex items-start bg-background rounded-xl cursor-pointer", h, "border box-border", "focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2", "dark:bg-card", i === "lg" ? "p-5 gap-4" : "p-4 gap-3", o ? "border-2 border-primary" : "border border-border", s && "cursor-not-allowed opacity-50", !s && !o && "hover:shadow-sm"),
    children: [
      /* @__PURE__ */ r("input", {
        type: "radio",
        id: l,
        name: n,
        value: e.value,
        disabled: s,
        checked: o,
        onChange: u,
        className: "sr-only peer"
      }),
      /* @__PURE__ */ t("div", {
        className: "flex gap-3 flex-1 items-start",
        children: [e.paymentIcon && /* @__PURE__ */ r("div", {
          className: "shrink-0 w-[46px] h-8 rounded border border-border bg-background flex items-center justify-center overflow-hidden",
          children: e.paymentIcon
        }), /* @__PURE__ */ t("div", {
          className: "flex-1 min-w-0 space-y-2",
          children: [
            /* @__PURE__ */ t("div", {
              className: "flex items-center gap-1 flex-wrap",
              children: [/* @__PURE__ */ r("span", {
                className: a("font-medium text-secondary-foreground", d),
                children: e.label
              }), e.subtext && /* @__PURE__ */ r("span", {
                className: a("text-muted-foreground", d),
                children: e.subtext
              })]
            }),
            e.description && /* @__PURE__ */ r("p", {
              className: a("text-muted-foreground", d),
              children: e.description
            }),
            e.actions && /* @__PURE__ */ r("div", {
              className: "flex items-center gap-3",
              children: e.actions
            })
          ]
        })]
      }),
      /* @__PURE__ */ r("div", {
        className: "shrink-0 pt-0.5",
        children: /* @__PURE__ */ r(b, {
          type: "radio",
          checked: o,
          size: i,
          color: c
        })
      })
    ]
  }) : /* @__PURE__ */ t("label", {
    htmlFor: l,
    "data-slot": "radio-group-item",
    "data-variant": "default",
    className: a("group inline-flex items-start gap-3 cursor-pointer transition-colors motion-reduce:transition-none min-h-[44px]", "focus-within:outline-none", s && "cursor-not-allowed opacity-50"),
    children: [
      /* @__PURE__ */ r("input", {
        type: "radio",
        id: l,
        name: n,
        value: e.value,
        disabled: s,
        checked: o,
        onChange: u,
        className: "sr-only peer"
      }),
      /* @__PURE__ */ r(b, {
        type: "radio",
        size: i,
        checked: o,
        color: c,
        disabled: s,
        className: a(!o && !s && "group-hover:border-primary", "group-focus-within:ring-2 group-focus-within:ring-primary/20")
      }),
      /* @__PURE__ */ t("span", {
        className: "flex flex-col gap-0.5",
        children: [/* @__PURE__ */ t("span", {
          className: a("font-medium text-foreground select-none", d),
          children: [e.label, e.subtext && /* @__PURE__ */ r("span", {
            className: "text-muted-foreground font-normal ml-1",
            children: e.subtext
          })]
        }), e.description && /* @__PURE__ */ r("span", {
          className: a("text-muted-foreground select-none", d),
          children: e.description
        })]
      })
    ]
  });
};
I.displayName = "RadioGroupItemRenderer";
var re = x.memo(I), E = x.forwardRef(({ className: e, items: n, value: o, defaultValue: g, onValueChange: p, variant: i = "default", size: c = "sm", orientation: m = "horizontal", gap: v = "md", color: l = "primary", filled: s, disabled: d = !1, required: u, name: f, "aria-label": C, "aria-labelledby": G, ...O }, V) => {
  const [S, P] = U({
    value: o,
    defaultValue: g,
    onValueChange: p
  }), q = x.useId(), D = f ?? q, L = x.useCallback((y) => {
    P(y);
  }, [P]), _ = J(), $ = _.state === "destructive" ? "destructive" : l, M = i === "stacked" ? "vertical" : m;
  return /* @__PURE__ */ r("div", {
    ref: V,
    role: "radiogroup",
    "data-slot": "radio-group",
    "data-variant": i,
    "aria-label": C,
    "aria-labelledby": G,
    "aria-invalid": _["aria-invalid"],
    "aria-describedby": _["aria-describedby"],
    "aria-required": u || void 0,
    className: a(Y({
      orientation: M,
      gap: v
    }), e),
    ...O,
    children: n.map((y) => /* @__PURE__ */ r(re, {
      item: y,
      name: D,
      checked: S === y.value,
      onChange: L,
      variant: i,
      size: c,
      color: $,
      filled: s,
      disabled: d
    }, y.value))
  });
});
E.displayName = "RadioGroupControl";
var A = x.forwardRef((e, n) => {
  const [o, g] = W(e), p = o.required;
  if (!B(o)) return /* @__PURE__ */ r(E, {
    ref: n,
    required: p,
    ...g
  });
  const { label: i, description: c, error: m, fieldClassName: v } = o;
  return /* @__PURE__ */ t(H, {
    legend: i,
    className: v,
    children: [/* @__PURE__ */ r(E, {
      ref: n,
      required: p,
      ...g
    }), (m || c) && /* @__PURE__ */ t(K, { children: [m && /* @__PURE__ */ r(Q, { children: m }), !m && c && /* @__PURE__ */ r(X, { children: c })] })]
  });
});
A.displayName = "RadioGroup";
function oe(e) {
  return { onValueChange: (n) => {
    e.dispatchEvent(new CustomEvent("value-change", {
      detail: n,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function ae(e) {
  const { _hostElement: n, ...o } = e, g = F.useMemo(() => n ? oe(n) : {}, [n]);
  return F.createElement(A, {
    ...o,
    ...g
  });
}
var N = {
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
}, T = class extends HTMLElement {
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
    for (const o of Array.from(this.childNodes))
      o.nodeType === Node.TEXT_NODE && !o.textContent?.trim() || e.push(o);
    const n = document.createElement("div");
    for (n.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((o) => this._childrenContainer.appendChild(o)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(n), this._root = ee(n), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, n, o) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(N).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, n) {
    const o = N[e] || "string";
    this._props[e] = Z(n, o), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const n = e.replace(/([A-Z])/g, "-$1").toLowerCase(), o = N[e] || "string";
    return j(this.getAttribute(n), o);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [o, g] of Object.entries(N)) if (o in this._props) e[o] = this._props[o];
    else {
      const p = o.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[o] = j(this.getAttribute(p), g);
    }
    const n = F.createElement(ae, {
      ...e,
      _hostElement: this
    });
    this._root.render(n);
  }
};
for (const e of Object.keys(N)) Object.defineProperty(T.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(n) {
    this._setProp(e, n);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-radio-group") && customElements.define("hf-radio-group", T);
export {
  T as RadioGroupWC,
  T as default
};

//# sourceMappingURL=hf-radio-group.js.map