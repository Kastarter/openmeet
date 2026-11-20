import { c as D, f as o, s as F } from "./_shared.js";
import { t as L } from "./Fieldset.js";
import { n as M, t as B } from "./field-props.js";
import { a as $, n as Z, o as H, u as W } from "./Field.js";
import { a as X, c as q, i as g, o as J, r as k, s as K, t as Q } from "./selection-group.js";
import * as m from "react";
import P from "react";
import { createRoot as U } from "react-dom/client";
import { jsx as t, jsxs as l } from "react/jsx-runtime";
function Y({ item: e, checked: r, disabled: i, variant: n, size: s, color: c, filled: f, hasError: d, onToggle: x }) {
  const a = i || e.disabled, u = X[c], b = K[s], p = {
    type: "button",
    role: "checkbox",
    "aria-checked": r,
    disabled: a || void 0,
    onClick: () => x(e.value, !r)
  };
  return n === "default" || n === "simple" ? /* @__PURE__ */ l("button", {
    ...p,
    "data-slot": "checkbox-group-item",
    "data-variant": n,
    className: o("group inline-flex items-start gap-3 text-left cursor-pointer transition-colors bg-transparent", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-2 rounded", a && "cursor-not-allowed opacity-50"),
    children: [/* @__PURE__ */ t(g, {
      type: "checkbox",
      checked: r,
      disabled: a,
      size: s,
      color: d ? "destructive" : c,
      className: o(!r && !a && "group-hover:border-primary")
    }), /* @__PURE__ */ l("span", {
      className: "flex flex-col gap-0.5",
      children: [/* @__PURE__ */ l("span", {
        className: "flex items-center gap-2",
        children: [/* @__PURE__ */ t("span", {
          className: o("font-medium text-foreground select-none", b),
          children: e.label
        }), e.subtext && /* @__PURE__ */ t("span", {
          className: o("text-muted-foreground select-none", b),
          children: e.subtext
        })]
      }), e.description && /* @__PURE__ */ t("span", {
        className: o("text-muted-foreground select-none", b),
        children: e.description
      })]
    })]
  }) : n === "card" ? /* @__PURE__ */ l("button", {
    ...p,
    "data-slot": "checkbox-group-item",
    "data-variant": "card",
    className: o("group relative flex items-center text-left cursor-pointer transition-all delight-selection-press", "bg-card rounded-lg border box-border", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2", s === "lg" ? "p-4 gap-4" : "p-3 gap-3", r ? o("border-2", u.border) : "border border-border", f && "bg-muted/50", a && "cursor-not-allowed opacity-50", !a && !r && "hover:border-muted-foreground/30"),
    children: [
      e.avatar && /* @__PURE__ */ t("div", {
        className: "shrink-0",
        children: e.avatar
      }),
      e.icon && !e.avatar && /* @__PURE__ */ t(k, {
        size: s === "lg" ? "md" : "sm",
        children: e.icon
      }),
      /* @__PURE__ */ l("div", {
        className: "flex-1 flex flex-col gap-0.5 min-w-0",
        children: [/* @__PURE__ */ l("div", {
          className: "flex items-center gap-2",
          children: [/* @__PURE__ */ t("span", {
            className: o("font-medium text-foreground select-none", b),
            children: e.label
          }), e.badge]
        }), e.description && /* @__PURE__ */ t("span", {
          className: o("text-muted-foreground select-none", b),
          children: e.description
        })]
      }),
      e.image && e.imagePosition === "trailing" && /* @__PURE__ */ t("img", {
        src: e.image,
        alt: "",
        className: "h-5 w-auto object-contain shrink-0"
      }),
      /* @__PURE__ */ t(g, {
        type: "checkbox",
        checked: r,
        disabled: a,
        size: s,
        color: d ? "destructive" : c
      })
    ]
  }) : n === "pill" ? /* @__PURE__ */ l("button", {
    ...p,
    "data-slot": "checkbox-group-item",
    "data-variant": "pill",
    className: o("group inline-flex items-center gap-3 cursor-pointer transition-all rounded-full delight-selection-press", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2", s === "lg" ? "px-4 py-3" : "px-3 py-2.5", r ? o(u.bg, u.text) : "bg-background border border-border", a && "cursor-not-allowed opacity-50", !a && !r && "hover:border-muted-foreground/30"),
    children: [/* @__PURE__ */ t(g, {
      type: "checkbox",
      checked: r,
      disabled: a,
      size: s,
      color: d ? "destructive" : c,
      className: r ? "bg-white/20 border-transparent" : void 0
    }), /* @__PURE__ */ t("span", {
      className: o("font-medium select-none", b),
      children: e.label
    })]
  }) : n === "stacked" ? /* @__PURE__ */ l("button", {
    ...p,
    "data-slot": "checkbox-group-item",
    "data-variant": "stacked",
    className: o("group w-full text-left cursor-pointer transition-all delight-selection-press", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2", "rounded-xl overflow-hidden", a && "cursor-not-allowed opacity-50"),
    children: [/* @__PURE__ */ l("div", {
      className: o("flex items-center justify-between p-3 bg-background border", r ? o("border-2", u.border) : "border-border", "rounded-t-xl", !e.description && "rounded-b-xl"),
      children: [/* @__PURE__ */ t("span", {
        className: o("font-medium text-foreground select-none", b),
        children: e.label
      }), /* @__PURE__ */ t(g, {
        type: "checkbox",
        checked: r,
        disabled: a,
        size: s,
        color: d ? "destructive" : c
      })]
    }), e.description && /* @__PURE__ */ t("div", {
      className: o("p-3 bg-background border border-t-0", r ? o("border-2 border-t-0", u.border) : "border-border", "rounded-b-xl"),
      children: /* @__PURE__ */ t("span", {
        className: o("text-muted-foreground select-none", b),
        children: e.description
      })
    })]
  }) : n === "chip" ? /* @__PURE__ */ l("button", {
    ...p,
    "data-slot": "checkbox-group-item",
    "data-variant": "chip",
    className: o("group relative flex items-center text-left cursor-pointer transition-all delight-selection-press", "bg-card rounded-xl border box-border", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2", s === "lg" ? "py-3 px-4 gap-4" : s === "md" ? "py-2 px-4 gap-3" : "py-1.5 px-3 gap-2.5", r ? "border-2 border-primary" : "border border-border", a && "cursor-not-allowed opacity-50", !a && !r && "hover:border-muted-foreground/30"),
    children: [/* @__PURE__ */ l("div", {
      className: "flex items-center gap-3 flex-1",
      children: [/* @__PURE__ */ t(Q, {
        color: e.dotColor,
        size: s
      }), /* @__PURE__ */ t("span", {
        className: o("font-medium text-secondary-foreground select-none flex-1", b),
        children: e.label
      })]
    }), /* @__PURE__ */ t(g, {
      type: "checkbox",
      checked: r,
      disabled: a,
      size: s,
      color: d ? "destructive" : c
    })]
  }) : n === "icon-simple" ? /* @__PURE__ */ l("button", {
    ...p,
    "data-slot": "checkbox-group-item",
    "data-variant": "icon-simple",
    className: o("group relative flex items-start text-left cursor-pointer transition-all delight-selection-press", "bg-card rounded-xl border box-border", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2", s === "lg" ? "p-4 gap-4" : "p-4 gap-3", r ? o("border-2", u.border) : "border border-border", a && "cursor-not-allowed opacity-50", !a && !r && "hover:border-muted-foreground/30"),
    children: [
      e.icon && /* @__PURE__ */ t(k, {
        size: s === "lg" ? "md" : "sm",
        children: e.icon
      }),
      /* @__PURE__ */ l("div", {
        className: "flex-1 min-w-0 space-y-0",
        children: [/* @__PURE__ */ l("div", {
          className: "flex items-center gap-1 flex-wrap",
          children: [/* @__PURE__ */ t("span", {
            className: o("font-medium text-secondary-foreground", s === "lg" ? "text-base leading-6" : "text-sm leading-5"),
            children: e.label
          }), e.subtext && /* @__PURE__ */ t("span", {
            className: o("text-muted-foreground", s === "lg" ? "text-base leading-6" : "text-sm leading-5"),
            children: e.subtext
          })]
        }), e.description && /* @__PURE__ */ t("p", {
          className: o("text-muted-foreground", s === "lg" ? "text-base leading-6" : "text-sm leading-5"),
          children: e.description
        })]
      }),
      /* @__PURE__ */ t("div", {
        className: "shrink-0 pt-0.5",
        children: /* @__PURE__ */ t(g, {
          type: "checkbox",
          checked: r,
          disabled: a,
          size: s,
          color: d ? "destructive" : c
        })
      })
    ]
  }) : n === "icon-card" ? /* @__PURE__ */ l("button", {
    ...p,
    "data-slot": "checkbox-group-item",
    "data-variant": "icon-card",
    className: o("group relative flex flex-col text-left cursor-pointer transition-all delight-selection-press", "bg-background rounded-xl border box-border overflow-hidden", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2", r ? o("border-2", u.border) : "border border-border", a && "cursor-not-allowed opacity-50", !a && !r && "hover:border-muted-foreground/30"),
    children: [/* @__PURE__ */ l("div", {
      className: o("flex items-center gap-1 w-full border-b px-3 py-3", r ? u.border : "border-border"),
      children: [/* @__PURE__ */ l("div", {
        className: "flex items-center gap-3 flex-1",
        children: [e.icon && /* @__PURE__ */ t(k, {
          size: s === "lg" ? "md" : "sm",
          children: e.icon
        }), /* @__PURE__ */ t("span", {
          className: "font-semibold text-secondary-foreground text-base leading-6",
          children: e.label
        })]
      }), /* @__PURE__ */ t(g, {
        type: "checkbox",
        checked: r,
        disabled: a,
        size: s,
        color: d ? "destructive" : c
      })]
    }), /* @__PURE__ */ t("div", {
      className: "p-4 w-full",
      children: /* @__PURE__ */ l("div", {
        className: "flex items-start gap-1",
        children: [/* @__PURE__ */ l("div", {
          className: "flex-1 space-y-1",
          children: [e.price && /* @__PURE__ */ l("div", {
            className: "flex items-end gap-1",
            children: [/* @__PURE__ */ t("span", {
              className: "text-display-sm font-semibold text-secondary-foreground",
              children: e.price
            }), e.pricePeriod && /* @__PURE__ */ t("span", {
              className: "text-sm text-muted-foreground pb-[3px]",
              children: e.pricePeriod
            })]
          }), e.description && /* @__PURE__ */ t("p", {
            className: "text-sm text-muted-foreground leading-5",
            children: e.description
          })]
        }), e.badge]
      })
    })]
  }) : n === "avatar" ? /* @__PURE__ */ l("button", {
    ...p,
    "data-slot": "checkbox-group-item",
    "data-variant": "avatar",
    className: o("group relative flex items-start text-left cursor-pointer transition-all delight-selection-press", "bg-card rounded-xl border box-border", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2", s === "lg" ? "p-4 gap-4" : "p-4 gap-3", r ? o("border-2", u.border) : "border border-border", a && "cursor-not-allowed opacity-50", !a && !r && "hover:border-muted-foreground/30"),
    children: [
      e.avatar && /* @__PURE__ */ t("div", {
        className: "shrink-0",
        children: e.avatar
      }),
      /* @__PURE__ */ l("div", {
        className: "flex-1 min-w-0 space-y-0",
        children: [/* @__PURE__ */ l("div", {
          className: "flex items-center gap-1 flex-wrap",
          children: [/* @__PURE__ */ t("span", {
            className: o("font-medium text-secondary-foreground", s === "lg" ? "text-base leading-6" : "text-sm leading-5"),
            children: e.label
          }), e.subtext && /* @__PURE__ */ t("span", {
            className: o("text-muted-foreground", s === "lg" ? "text-base leading-6" : "text-sm leading-5"),
            children: e.subtext
          })]
        }), e.description && /* @__PURE__ */ t("p", {
          className: o("text-muted-foreground", s === "lg" ? "text-base leading-6" : "text-sm leading-5"),
          children: e.description
        })]
      }),
      /* @__PURE__ */ t("div", {
        className: "shrink-0 pt-0.5",
        children: /* @__PURE__ */ t(g, {
          type: "checkbox",
          checked: r,
          disabled: a,
          size: s,
          color: d ? "destructive" : c
        })
      })
    ]
  }) : n === "payment" ? /* @__PURE__ */ l("button", {
    ...p,
    "data-slot": "checkbox-group-item",
    "data-variant": "payment",
    className: o("group relative flex items-start text-left cursor-pointer transition-all delight-selection-press", "bg-card rounded-xl border box-border", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2", s === "lg" ? "p-4 gap-4" : "p-4 gap-3", r ? o("border-2", u.border) : "border border-border", a && "cursor-not-allowed opacity-50", !a && !r && "hover:border-muted-foreground/30"),
    children: [
      e.paymentIcon && /* @__PURE__ */ t("div", {
        className: "shrink-0 w-[46px] h-8 rounded border border-border bg-background flex items-center justify-center overflow-hidden",
        children: e.paymentIcon
      }),
      /* @__PURE__ */ l("div", {
        className: "flex-1 min-w-0 space-y-2",
        children: [
          /* @__PURE__ */ l("div", {
            className: "flex items-center gap-1 flex-wrap",
            children: [/* @__PURE__ */ t("span", {
              className: o("font-medium text-secondary-foreground", s === "lg" ? "text-base leading-6" : "text-sm leading-5"),
              children: e.label
            }), e.subtext && /* @__PURE__ */ t("span", {
              className: o("text-muted-foreground", s === "lg" ? "text-base leading-6" : "text-sm leading-5"),
              children: e.subtext
            })]
          }),
          e.description && /* @__PURE__ */ t("p", {
            className: o("text-muted-foreground", s === "lg" ? "text-base leading-6" : "text-sm leading-5"),
            children: e.description
          }),
          e.actions && /* @__PURE__ */ t("div", {
            className: "flex items-center gap-3",
            children: e.actions
          })
        ]
      }),
      /* @__PURE__ */ t("div", {
        className: "shrink-0 pt-0.5",
        children: /* @__PURE__ */ t(g, {
          type: "checkbox",
          checked: r,
          disabled: a,
          size: s,
          color: d ? "destructive" : c
        })
      })
    ]
  }) : null;
}
var z = m.memo(Y), j = m.forwardRef(({ className: e, asFieldset: r = !0, items: i, value: n, defaultValue: s, onValueChange: c, variant: f = "default", size: d = "sm", orientation: x = "horizontal", gap: a = "md", color: u = "primary", filled: b = !1, disabled: p = !1, "aria-label": y, "aria-labelledby": w, ...N }, _) => {
  const [C, T] = q({
    value: n,
    defaultValue: s,
    onValueChange: c
  }), V = m.useMemo(() => new Set(C), [C]), O = m.useCallback((h, S) => {
    T(h, S);
  }, [T]), R = W()?.state === "destructive", E = o("m-0 min-w-0 border-0 p-0", J({
    orientation: f === "stacked" ? "vertical" : x,
    gap: a
  }), e), I = i.map((h) => /* @__PURE__ */ t(z, {
    item: h,
    checked: V.has(h.value),
    disabled: p,
    variant: f,
    size: d,
    color: u,
    filled: b,
    hasError: R,
    onToggle: O
  }, h.value));
  return r ? /* @__PURE__ */ t("fieldset", {
    ref: _,
    "data-slot": "checkbox-group",
    "data-variant": f,
    "aria-label": y,
    "aria-labelledby": w,
    className: E,
    ...N,
    children: I
  }) : /* @__PURE__ */ t("div", {
    "data-slot": "checkbox-group",
    "data-variant": f,
    className: E,
    ...N,
    children: I
  });
});
j.displayName = "CheckboxGroupControl";
var G = m.forwardRef((e, r) => {
  const [i, n] = M(e), s = m.useId();
  if (!B(i)) return /* @__PURE__ */ t(j, {
    ref: r,
    ...n
  });
  const { label: c, description: f, error: d, fieldClassName: x } = i, { id: a, form: u, name: b, disabled: p, "aria-label": y, "aria-labelledby": w, "aria-describedby": N, "aria-invalid": _, ...C } = n;
  return /* @__PURE__ */ l(L, {
    ref: r,
    id: a,
    form: u,
    name: b,
    legend: c,
    disabled: p,
    className: x,
    "aria-label": y,
    "aria-labelledby": w,
    "aria-describedby": [N, d || f ? s : null].filter(Boolean).join(" ") || void 0,
    "aria-invalid": d ? !0 : _,
    children: [/* @__PURE__ */ t(j, {
      asFieldset: !1,
      disabled: p,
      ...C
    }), (d || f) && /* @__PURE__ */ l(Z, {
      id: s,
      children: [d && /* @__PURE__ */ t(H, { children: d }), !d && f && /* @__PURE__ */ t($, { children: f })]
    })]
  });
});
G.displayName = "CheckboxGroup";
function ee(e) {
  return { onValueChange: (r) => {
    e.dispatchEvent(new CustomEvent("value-change", {
      detail: r,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function re(e) {
  const { _hostElement: r, ...i } = e, n = P.useMemo(() => r ? ee(r) : {}, [r]);
  return P.createElement(G, {
    ...i,
    ...n
  });
}
var v = {
  items: "json",
  value: "json",
  defaultValue: "json",
  variant: "string",
  size: "string",
  orientation: "string",
  gap: "string",
  color: "string",
  filled: "boolean",
  disabled: "boolean",
  "'aria-label'": "string",
  "'aria-labelledby'": "string"
}, A = class extends HTMLElement {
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
    for (const i of Array.from(this.childNodes))
      i.nodeType === Node.TEXT_NODE && !i.textContent?.trim() || e.push(i);
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((i) => this._childrenContainer.appendChild(i)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = U(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, r, i) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(v).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, r) {
    const i = v[e] || "string";
    this._props[e] = D(r, i), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), i = v[e] || "string";
    return F(this.getAttribute(r), i);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [i, n] of Object.entries(v)) if (i in this._props) e[i] = this._props[i];
    else {
      const s = i.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[i] = F(this.getAttribute(s), n);
    }
    const r = P.createElement(re, {
      ...e,
      _hostElement: this
    });
    this._root.render(r);
  }
};
for (const e of Object.keys(v)) Object.defineProperty(A.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-checkbox-group") && customElements.define("hf-checkbox-group", A);
export {
  A as CheckboxGroupWC,
  A as default
};

//# sourceMappingURL=hf-checkbox-group.js.map