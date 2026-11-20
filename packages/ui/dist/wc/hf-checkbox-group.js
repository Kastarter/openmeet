import { a as O } from "./rolldown-runtime.js";
import { i as D, n as L, t as M } from "./vendor/react.js";
import { n as t } from "./utils.js";
import { c as R, s as T } from "./_shared.js";
import { t as B } from "./Fieldset.js";
import { n as q, t as Z } from "./field-props.js";
import { a as $, n as H, o as W, u as X } from "./Field.js";
import { a as J, c as K, i as x, o as Q, r as _, s as U, t as Y } from "./selection-group.js";
var f = /* @__PURE__ */ O(D(), 1), r = M();
function z({ item: e, checked: s, disabled: l, variant: i, size: o, color: d, filled: b, hasError: n, onToggle: g }) {
  const a = l || e.disabled, c = J[d], p = U[o], u = {
    type: "button",
    role: "checkbox",
    "aria-checked": s,
    disabled: a || void 0,
    onClick: () => g(e.value, !s)
  };
  if (i === "default" || i === "simple") return /* @__PURE__ */ (0, r.jsxs)("button", {
    ...u,
    "data-slot": "checkbox-group-item",
    "data-variant": i,
    className: t("group inline-flex items-start gap-3 text-left cursor-pointer transition-colors bg-transparent", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-2 rounded", a && "cursor-not-allowed opacity-50"),
    children: [/* @__PURE__ */ (0, r.jsx)(x, {
      type: "checkbox",
      checked: s,
      disabled: a,
      size: o,
      color: n ? "destructive" : d,
      className: t(!s && !a && "group-hover:border-primary")
    }), /* @__PURE__ */ (0, r.jsxs)("span", {
      className: "flex flex-col gap-0.5",
      children: [/* @__PURE__ */ (0, r.jsxs)("span", {
        className: "flex items-center gap-2",
        children: [/* @__PURE__ */ (0, r.jsx)("span", {
          className: t("font-medium text-foreground select-none", p),
          children: e.label
        }), e.subtext && /* @__PURE__ */ (0, r.jsx)("span", {
          className: t("text-muted-foreground select-none", p),
          children: e.subtext
        })]
      }), e.description && /* @__PURE__ */ (0, r.jsx)("span", {
        className: t("text-muted-foreground select-none", p),
        children: e.description
      })]
    })]
  });
  if (i === "card") return /* @__PURE__ */ (0, r.jsxs)("button", {
    ...u,
    "data-slot": "checkbox-group-item",
    "data-variant": "card",
    className: t("group relative flex items-center text-left cursor-pointer transition-all delight-selection-press", "bg-card rounded-lg border box-border", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2", o === "lg" ? "p-4 gap-4" : "p-3 gap-3", s ? t("border-2", c.border) : "border border-border", b && "bg-muted/50", a && "cursor-not-allowed opacity-50", !a && !s && "hover:border-muted-foreground/30"),
    children: [
      e.avatar && /* @__PURE__ */ (0, r.jsx)("div", {
        className: "shrink-0",
        children: e.avatar
      }),
      e.icon && !e.avatar && /* @__PURE__ */ (0, r.jsx)(_, {
        size: o === "lg" ? "md" : "sm",
        children: e.icon
      }),
      /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex-1 flex flex-col gap-0.5 min-w-0",
        children: [/* @__PURE__ */ (0, r.jsxs)("div", {
          className: "flex items-center gap-2",
          children: [/* @__PURE__ */ (0, r.jsx)("span", {
            className: t("font-medium text-foreground select-none", p),
            children: e.label
          }), e.badge]
        }), e.description && /* @__PURE__ */ (0, r.jsx)("span", {
          className: t("text-muted-foreground select-none", p),
          children: e.description
        })]
      }),
      e.image && e.imagePosition === "trailing" && /* @__PURE__ */ (0, r.jsx)("img", {
        src: e.image,
        alt: "",
        className: "h-5 w-auto object-contain shrink-0"
      }),
      /* @__PURE__ */ (0, r.jsx)(x, {
        type: "checkbox",
        checked: s,
        disabled: a,
        size: o,
        color: n ? "destructive" : d
      })
    ]
  });
  if (i === "pill") {
    const m = o === "lg" ? "px-4 py-3" : "px-3 py-2.5";
    return /* @__PURE__ */ (0, r.jsxs)("button", {
      ...u,
      "data-slot": "checkbox-group-item",
      "data-variant": "pill",
      className: t("group inline-flex items-center gap-3 cursor-pointer transition-all rounded-full delight-selection-press", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2", m, s ? t(c.bg, c.text) : "bg-background border border-border", a && "cursor-not-allowed opacity-50", !a && !s && "hover:border-muted-foreground/30"),
      children: [/* @__PURE__ */ (0, r.jsx)(x, {
        type: "checkbox",
        checked: s,
        disabled: a,
        size: o,
        color: n ? "destructive" : d,
        className: s ? "bg-white/20 border-transparent" : void 0
      }), /* @__PURE__ */ (0, r.jsx)("span", {
        className: t("font-medium select-none", p),
        children: e.label
      })]
    });
  }
  return i === "stacked" ? /* @__PURE__ */ (0, r.jsxs)("button", {
    ...u,
    "data-slot": "checkbox-group-item",
    "data-variant": "stacked",
    className: t("group w-full text-left cursor-pointer transition-all delight-selection-press", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2", "rounded-xl overflow-hidden", a && "cursor-not-allowed opacity-50"),
    children: [/* @__PURE__ */ (0, r.jsxs)("div", {
      className: t("flex items-center justify-between p-3 bg-background border", s ? t("border-2", c.border) : "border-border", "rounded-t-xl", !e.description && "rounded-b-xl"),
      children: [/* @__PURE__ */ (0, r.jsx)("span", {
        className: t("font-medium text-foreground select-none", p),
        children: e.label
      }), /* @__PURE__ */ (0, r.jsx)(x, {
        type: "checkbox",
        checked: s,
        disabled: a,
        size: o,
        color: n ? "destructive" : d
      })]
    }), e.description && /* @__PURE__ */ (0, r.jsx)("div", {
      className: t("p-3 bg-background border border-t-0", s ? t("border-2 border-t-0", c.border) : "border-border", "rounded-b-xl"),
      children: /* @__PURE__ */ (0, r.jsx)("span", {
        className: t("text-muted-foreground select-none", p),
        children: e.description
      })
    })]
  }) : i === "chip" ? /* @__PURE__ */ (0, r.jsxs)("button", {
    ...u,
    "data-slot": "checkbox-group-item",
    "data-variant": "chip",
    className: t("group relative flex items-center text-left cursor-pointer transition-all delight-selection-press", "bg-card rounded-xl border box-border", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2", o === "lg" ? "py-3 px-4 gap-4" : o === "md" ? "py-2 px-4 gap-3" : "py-1.5 px-3 gap-2.5", s ? "border-2 border-primary" : "border border-border", a && "cursor-not-allowed opacity-50", !a && !s && "hover:border-muted-foreground/30"),
    children: [/* @__PURE__ */ (0, r.jsxs)("div", {
      className: "flex items-center gap-3 flex-1",
      children: [/* @__PURE__ */ (0, r.jsx)(Y, {
        color: e.dotColor,
        size: o
      }), /* @__PURE__ */ (0, r.jsx)("span", {
        className: t("font-medium text-secondary-foreground select-none flex-1", p),
        children: e.label
      })]
    }), /* @__PURE__ */ (0, r.jsx)(x, {
      type: "checkbox",
      checked: s,
      disabled: a,
      size: o,
      color: n ? "destructive" : d
    })]
  }) : i === "icon-simple" ? /* @__PURE__ */ (0, r.jsxs)("button", {
    ...u,
    "data-slot": "checkbox-group-item",
    "data-variant": "icon-simple",
    className: t("group relative flex items-start text-left cursor-pointer transition-all delight-selection-press", "bg-card rounded-xl border box-border", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2", o === "lg" ? "p-4 gap-4" : "p-4 gap-3", s ? t("border-2", c.border) : "border border-border", a && "cursor-not-allowed opacity-50", !a && !s && "hover:border-muted-foreground/30"),
    children: [
      e.icon && /* @__PURE__ */ (0, r.jsx)(_, {
        size: o === "lg" ? "md" : "sm",
        children: e.icon
      }),
      /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex-1 min-w-0 space-y-0",
        children: [/* @__PURE__ */ (0, r.jsxs)("div", {
          className: "flex items-center gap-1 flex-wrap",
          children: [/* @__PURE__ */ (0, r.jsx)("span", {
            className: t("font-medium text-secondary-foreground", o === "lg" ? "text-base leading-6" : "text-sm leading-5"),
            children: e.label
          }), e.subtext && /* @__PURE__ */ (0, r.jsx)("span", {
            className: t("text-muted-foreground", o === "lg" ? "text-base leading-6" : "text-sm leading-5"),
            children: e.subtext
          })]
        }), e.description && /* @__PURE__ */ (0, r.jsx)("p", {
          className: t("text-muted-foreground", o === "lg" ? "text-base leading-6" : "text-sm leading-5"),
          children: e.description
        })]
      }),
      /* @__PURE__ */ (0, r.jsx)("div", {
        className: "shrink-0 pt-0.5",
        children: /* @__PURE__ */ (0, r.jsx)(x, {
          type: "checkbox",
          checked: s,
          disabled: a,
          size: o,
          color: n ? "destructive" : d
        })
      })
    ]
  }) : i === "icon-card" ? /* @__PURE__ */ (0, r.jsxs)("button", {
    ...u,
    "data-slot": "checkbox-group-item",
    "data-variant": "icon-card",
    className: t("group relative flex flex-col text-left cursor-pointer transition-all delight-selection-press", "bg-background rounded-xl border box-border overflow-hidden", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2", s ? t("border-2", c.border) : "border border-border", a && "cursor-not-allowed opacity-50", !a && !s && "hover:border-muted-foreground/30"),
    children: [/* @__PURE__ */ (0, r.jsxs)("div", {
      className: t("flex items-center gap-1 w-full border-b px-3 py-3", s ? c.border : "border-border"),
      children: [/* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex items-center gap-3 flex-1",
        children: [e.icon && /* @__PURE__ */ (0, r.jsx)(_, {
          size: o === "lg" ? "md" : "sm",
          children: e.icon
        }), /* @__PURE__ */ (0, r.jsx)("span", {
          className: "font-semibold text-secondary-foreground text-base leading-6",
          children: e.label
        })]
      }), /* @__PURE__ */ (0, r.jsx)(x, {
        type: "checkbox",
        checked: s,
        disabled: a,
        size: o,
        color: n ? "destructive" : d
      })]
    }), /* @__PURE__ */ (0, r.jsx)("div", {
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
    })]
  }) : i === "avatar" ? /* @__PURE__ */ (0, r.jsxs)("button", {
    ...u,
    "data-slot": "checkbox-group-item",
    "data-variant": "avatar",
    className: t("group relative flex items-start text-left cursor-pointer transition-all delight-selection-press", "bg-card rounded-xl border box-border", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2", o === "lg" ? "p-4 gap-4" : "p-4 gap-3", s ? t("border-2", c.border) : "border border-border", a && "cursor-not-allowed opacity-50", !a && !s && "hover:border-muted-foreground/30"),
    children: [
      e.avatar && /* @__PURE__ */ (0, r.jsx)("div", {
        className: "shrink-0",
        children: e.avatar
      }),
      /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex-1 min-w-0 space-y-0",
        children: [/* @__PURE__ */ (0, r.jsxs)("div", {
          className: "flex items-center gap-1 flex-wrap",
          children: [/* @__PURE__ */ (0, r.jsx)("span", {
            className: t("font-medium text-secondary-foreground", o === "lg" ? "text-base leading-6" : "text-sm leading-5"),
            children: e.label
          }), e.subtext && /* @__PURE__ */ (0, r.jsx)("span", {
            className: t("text-muted-foreground", o === "lg" ? "text-base leading-6" : "text-sm leading-5"),
            children: e.subtext
          })]
        }), e.description && /* @__PURE__ */ (0, r.jsx)("p", {
          className: t("text-muted-foreground", o === "lg" ? "text-base leading-6" : "text-sm leading-5"),
          children: e.description
        })]
      }),
      /* @__PURE__ */ (0, r.jsx)("div", {
        className: "shrink-0 pt-0.5",
        children: /* @__PURE__ */ (0, r.jsx)(x, {
          type: "checkbox",
          checked: s,
          disabled: a,
          size: o,
          color: n ? "destructive" : d
        })
      })
    ]
  }) : i === "payment" ? /* @__PURE__ */ (0, r.jsxs)("button", {
    ...u,
    "data-slot": "checkbox-group-item",
    "data-variant": "payment",
    className: t("group relative flex items-start text-left cursor-pointer transition-all delight-selection-press", "bg-card rounded-xl border box-border", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2", o === "lg" ? "p-4 gap-4" : "p-4 gap-3", s ? t("border-2", c.border) : "border border-border", a && "cursor-not-allowed opacity-50", !a && !s && "hover:border-muted-foreground/30"),
    children: [
      e.paymentIcon && /* @__PURE__ */ (0, r.jsx)("div", {
        className: "shrink-0 w-[46px] h-8 rounded border border-border bg-background flex items-center justify-center overflow-hidden",
        children: e.paymentIcon
      }),
      /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex-1 min-w-0 space-y-2",
        children: [
          /* @__PURE__ */ (0, r.jsxs)("div", {
            className: "flex items-center gap-1 flex-wrap",
            children: [/* @__PURE__ */ (0, r.jsx)("span", {
              className: t("font-medium text-secondary-foreground", o === "lg" ? "text-base leading-6" : "text-sm leading-5"),
              children: e.label
            }), e.subtext && /* @__PURE__ */ (0, r.jsx)("span", {
              className: t("text-muted-foreground", o === "lg" ? "text-base leading-6" : "text-sm leading-5"),
              children: e.subtext
            })]
          }),
          e.description && /* @__PURE__ */ (0, r.jsx)("p", {
            className: t("text-muted-foreground", o === "lg" ? "text-base leading-6" : "text-sm leading-5"),
            children: e.description
          }),
          e.actions && /* @__PURE__ */ (0, r.jsx)("div", {
            className: "flex items-center gap-3",
            children: e.actions
          })
        ]
      }),
      /* @__PURE__ */ (0, r.jsx)("div", {
        className: "shrink-0 pt-0.5",
        children: /* @__PURE__ */ (0, r.jsx)(x, {
          type: "checkbox",
          checked: s,
          disabled: a,
          size: o,
          color: n ? "destructive" : d
        })
      })
    ]
  }) : null;
}
var ee = f.memo(z), w = f.forwardRef(({ className: e, asFieldset: s = !0, items: l, value: i, defaultValue: o, onValueChange: d, variant: b = "default", size: n = "sm", orientation: g = "horizontal", gap: a = "md", color: c = "primary", filled: p = !1, disabled: u = !1, "aria-label": m, "aria-labelledby": N, ...j }, C) => {
  const [y, k] = K({
    value: i,
    defaultValue: o,
    onValueChange: d
  }), G = f.useMemo(() => new Set(y), [y]), A = f.useCallback((h, V) => {
    k(h, V);
  }, [k]), S = X()?.state === "destructive", P = t("m-0 min-w-0 border-0 p-0", Q({
    orientation: b === "stacked" ? "vertical" : g,
    gap: a
  }), e), E = l.map((h) => /* @__PURE__ */ (0, r.jsx)(ee, {
    item: h,
    checked: G.has(h.value),
    disabled: u,
    variant: b,
    size: n,
    color: c,
    filled: p,
    hasError: S,
    onToggle: A
  }, h.value));
  return s ? /* @__PURE__ */ (0, r.jsx)("fieldset", {
    ref: C,
    "data-slot": "checkbox-group",
    "data-variant": b,
    "aria-label": m,
    "aria-labelledby": N,
    className: P,
    ...j,
    children: E
  }) : /* @__PURE__ */ (0, r.jsx)("div", {
    "data-slot": "checkbox-group",
    "data-variant": b,
    className: P,
    ...j,
    children: E
  });
});
w.displayName = "CheckboxGroupControl";
var I = f.forwardRef((e, s) => {
  const [l, i] = q(e), o = f.useId();
  if (!Z(l)) return /* @__PURE__ */ (0, r.jsx)(w, {
    ref: s,
    ...i
  });
  const { label: d, description: b, error: n, fieldClassName: g } = l, { id: a, form: c, name: p, disabled: u, "aria-label": m, "aria-labelledby": N, "aria-describedby": j, "aria-invalid": C, ...y } = i;
  return /* @__PURE__ */ (0, r.jsxs)(B, {
    ref: s,
    id: a,
    form: c,
    name: p,
    legend: d,
    disabled: u,
    className: g,
    "aria-label": m,
    "aria-labelledby": N,
    "aria-describedby": [j, n || b ? o : null].filter(Boolean).join(" ") || void 0,
    "aria-invalid": n ? !0 : C,
    children: [/* @__PURE__ */ (0, r.jsx)(w, {
      asFieldset: !1,
      disabled: u,
      ...y
    }), (n || b) && /* @__PURE__ */ (0, r.jsxs)(H, {
      id: o,
      children: [n && /* @__PURE__ */ (0, r.jsx)(W, { children: n }), !n && b && /* @__PURE__ */ (0, r.jsx)($, { children: b })]
    })]
  });
});
I.displayName = "CheckboxGroup";
var re = L();
function se(e) {
  return { onValueChange: (s) => {
    e.dispatchEvent(new CustomEvent("value-change", {
      detail: s,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function te(e) {
  const { _hostElement: s, ...l } = e, i = f.useMemo(() => s ? se(s) : {}, [s]);
  return f.createElement(I, {
    ...l,
    ...i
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
}, F = class extends HTMLElement {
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
    for (const l of Array.from(this.childNodes))
      l.nodeType === Node.TEXT_NODE && !l.textContent?.trim() || e.push(l);
    const s = document.createElement("div");
    for (s.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((l) => this._childrenContainer.appendChild(l)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(s), this._root = (0, re.createRoot)(s), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, s, l) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(v).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, s) {
    const l = v[e] || "string";
    this._props[e] = R(s, l), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const s = e.replace(/([A-Z])/g, "-$1").toLowerCase(), l = v[e] || "string";
    return T(this.getAttribute(s), l);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [l, i] of Object.entries(v)) if (l in this._props) e[l] = this._props[l];
    else {
      const o = l.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[l] = T(this.getAttribute(o), i);
    }
    const s = f.createElement(te, {
      ...e,
      _hostElement: this
    });
    this._root.render(s);
  }
};
for (const e of Object.keys(v)) Object.defineProperty(F.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(s) {
    this._setProp(e, s);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-checkbox-group") && customElements.define("hf-checkbox-group", F);
export {
  F as CheckboxGroupWC,
  F as default
};

//# sourceMappingURL=hf-checkbox-group.js.map