import { a as R } from "./rolldown-runtime.js";
import { i as O, n as W, t as q } from "./vendor/react.js";
import { t as T } from "./dist.js";
import { t as L } from "./check.js";
import { n as M, t as D } from "./thumbs-up.js";
import { t as S } from "./Button.js";
import { n as f } from "./utils.js";
import { c as H, s as z } from "./_shared.js";
import { t as Z } from "./Textarea2.js";
import { t as w } from "./proxy.js";
import { t as $ } from "./AnimatePresence.js";
var a = /* @__PURE__ */ R(O(), 1), i = q(), A = T("flex items-center gap-2 rounded-xl border transition-colors", {
  variants: {
    variant: {
      default: "bg-background border-border",
      subtle: "bg-muted border-border",
      inline: "bg-transparent border-transparent"
    },
    size: {
      sm: "px-2 py-1",
      md: "px-3 py-2",
      lg: "px-4 py-3"
    }
  },
  defaultVariants: {
    variant: "default",
    size: "md"
  }
}), U = T("flex items-center justify-center rounded-full transition-colors", {
  variants: {
    variant: {
      default: "hover:bg-accent",
      selected: "bg-primary/10 text-primary",
      positive: "bg-success/10 text-success",
      negative: "bg-destructive/10 text-destructive"
    },
    size: {
      sm: "size-9",
      md: "size-10",
      lg: "size-11"
    }
  },
  defaultVariants: {
    variant: "default",
    size: "md"
  }
});
function _({ type: e, isSelected: t, onClick: s, size: r = "md", disabled: n = !1 }) {
  const c = e === "positive" ? D : M;
  return /* @__PURE__ */ (0, i.jsx)("button", {
    type: "button",
    onClick: s,
    disabled: n,
    className: f(U({
      variant: t ? e : "default",
      size: r
    }), "delight-click-ripple focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring transition-colors duration-150 ease-out motion-reduce:transition-none", n && "opacity-50 cursor-not-allowed"),
    "aria-label": e === "positive" ? "Helpful" : "Not helpful",
    "aria-pressed": t,
    children: /* @__PURE__ */ (0, i.jsx)(c, { className: {
      sm: "size-4",
      md: "size-5",
      lg: "size-6"
    }[r] })
  });
}
function X({ reasons: e, selected: t, onSelect: s }) {
  return /* @__PURE__ */ (0, i.jsx)("div", {
    className: "flex flex-wrap gap-2",
    role: "group",
    "aria-label": "Feedback reasons",
    children: e.map((r) => /* @__PURE__ */ (0, i.jsx)("button", {
      type: "button",
      onClick: () => s(r.key),
      "aria-pressed": t === r.key,
      className: f("px-3 py-1.5 rounded-full text-sm transition-colors duration-150 ease-out motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", t === r.key ? "bg-primary text-primary-foreground" : "bg-muted text-secondary-foreground hover:bg-accent"),
      children: r.label
    }, r.key))
  });
}
function Y({ feedbackType: e, reasons: t, onSubmit: s, onCancel: r, placeholder: n, commentRequired: c = !1 }) {
  const [d, u] = a.useState(""), [o, p] = a.useState(), l = e === "negative" ? "What could be improved?" : "What did you find helpful?";
  return /* @__PURE__ */ (0, i.jsx)(w.div, {
    initial: {
      opacity: 0,
      height: 0
    },
    animate: {
      opacity: 1,
      height: "auto"
    },
    exit: {
      opacity: 0,
      height: 0
    },
    className: "overflow-hidden",
    children: /* @__PURE__ */ (0, i.jsxs)("div", {
      className: "pt-3 space-y-3",
      children: [
        t && t.length > 0 && /* @__PURE__ */ (0, i.jsx)(X, {
          reasons: t,
          selected: o,
          onSelect: p
        }),
        /* @__PURE__ */ (0, i.jsx)(Z, {
          value: d,
          onChange: (g) => u(g.target.value),
          placeholder: n || l,
          rows: 3,
          className: "text-sm",
          required: c
        }),
        /* @__PURE__ */ (0, i.jsxs)("div", {
          className: "flex items-center justify-end gap-2",
          children: [/* @__PURE__ */ (0, i.jsx)(S, {
            appearance: "ghost",
            variant: "secondary",
            size: "sm",
            onClick: r,
            children: "Cancel"
          }), /* @__PURE__ */ (0, i.jsx)(S, {
            size: "sm",
            onClick: () => s({
              reason: o,
              comment: d
            }),
            disabled: c && !d.trim(),
            children: "Submit"
          })]
        })
      ]
    })
  });
}
function I({ value: e, onChange: t, showForm: s = !1, reasons: r, prompt: n = "Was this helpful?", thankYouMessage: c = "Thanks for your feedback!", commentPlaceholder: d, commentRequired: u = !1, allowChange: o = !0, variant: p, size: l, className: g }) {
  const C = e !== void 0, [j, v] = a.useState(e || null), [N, x] = a.useState(!1), [k, F] = a.useState(!1), h = N ? j : C ? e : j;
  a.useEffect(() => {
    e !== void 0 && v(e);
  }, [e]);
  const E = (y) => {
    if (k && !o) return;
    const m = h === y ? null : y;
    (!C || s) && v(m), s && m ? x(!0) : s && m === null ? (x(!1), v(null), t?.({ type: null })) : (t?.({ type: m }), m && F(!0));
  }, B = ({ reason: y, comment: m }) => {
    t?.({
      type: h,
      reason: y,
      comment: m
    }), x(!1), F(!0);
  }, V = () => {
    x(!1), C || v(null);
  };
  return k && !o ? /* @__PURE__ */ (0, i.jsxs)(w.div, {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    "data-slot": "ai-feedback-bar",
    className: f(A({
      variant: p,
      size: l
    }), "motion-reduce:!opacity-100", g),
    children: [/* @__PURE__ */ (0, i.jsx)(L, { className: "size-4 text-success delight-check-bounce motion-reduce:!animate-none" }), /* @__PURE__ */ (0, i.jsx)("span", {
      className: "text-sm text-muted-foreground",
      children: c
    })]
  }) : /* @__PURE__ */ (0, i.jsxs)("div", {
    "data-slot": "ai-feedback-bar",
    className: f("space-y-0", g),
    children: [/* @__PURE__ */ (0, i.jsxs)("div", {
      className: f(A({
        variant: p,
        size: l
      })),
      children: [n && /* @__PURE__ */ (0, i.jsx)("span", {
        className: "text-sm text-foreground me-1",
        children: n
      }), /* @__PURE__ */ (0, i.jsxs)("div", {
        className: "flex items-center gap-1",
        role: "group",
        "aria-label": "Rate this response",
        children: [/* @__PURE__ */ (0, i.jsx)(_, {
          type: "positive",
          isSelected: h === "positive",
          onClick: () => E("positive"),
          size: l || "md",
          disabled: k && !o
        }), /* @__PURE__ */ (0, i.jsx)(_, {
          type: "negative",
          isSelected: h === "negative",
          onClick: () => E("negative"),
          size: l || "md",
          disabled: k && !o
        })]
      })]
    }), /* @__PURE__ */ (0, i.jsx)($, { children: N && /* @__PURE__ */ (0, i.jsx)(Y, {
      feedbackType: h,
      reasons: r,
      onSubmit: B,
      onCancel: V,
      placeholder: d,
      commentRequired: u
    }) })]
  });
}
I.displayName = "AIFeedbackBar";
function G({ value: e, onChange: t, size: s = "md", className: r }) {
  const n = e !== void 0, [c, d] = a.useState(e || null), u = n ? e : c;
  a.useEffect(() => {
    e !== void 0 && d(e);
  }, [e]);
  const o = (p) => {
    const l = u === p ? null : p;
    n || d(l), t?.(l);
  };
  return /* @__PURE__ */ (0, i.jsxs)("div", {
    "data-slot": "ai-feedback-icons",
    className: f("flex items-center gap-1", r),
    role: "group",
    "aria-label": "Rate this response",
    children: [/* @__PURE__ */ (0, i.jsx)(_, {
      type: "positive",
      isSelected: u === "positive",
      onClick: () => o("positive"),
      size: s
    }), /* @__PURE__ */ (0, i.jsx)(_, {
      type: "negative",
      isSelected: u === "negative",
      onClick: () => o("negative"),
      size: s
    })]
  });
}
G.displayName = "AIFeedbackIcons";
var J = W();
function K(e) {
  return { onChange: (t) => {
    e.dispatchEvent(new CustomEvent("change", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function Q(e) {
  const { _hostElement: t, ...s } = e, r = a.useMemo(() => t ? K(t) : {}, [t]);
  return a.createElement(I, {
    ...s,
    ...r
  });
}
var b = {
  variant: "string",
  size: "string",
  value: "string",
  showForm: "boolean",
  reasons: "json",
  prompt: "string",
  thankYouMessage: "string",
  commentPlaceholder: "string",
  commentRequired: "boolean",
  allowChange: "boolean",
  className: "string"
}, P = class extends HTMLElement {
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
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((s) => this._childrenContainer.appendChild(s)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = (0, J.createRoot)(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, s) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(b).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const s = b[e] || "string";
    this._props[e] = H(t, s), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), s = b[e] || "string";
    return z(this.getAttribute(t), s);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [s, r] of Object.entries(b)) if (s in this._props) e[s] = this._props[s];
    else {
      const n = s.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[s] = z(this.getAttribute(n), r);
    }
    const t = a.createElement(Q, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(b)) Object.defineProperty(P.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-feedback-bar") && customElements.define("hf-ai-feedback-bar", P);
export {
  P as AIFeedbackBarWC,
  P as default
};

//# sourceMappingURL=hf-ai-feedback-bar.js.map