import { t as j } from "./dist.js";
import { t as W } from "./check.js";
import { n as L, t as $ } from "./thumbs-up.js";
import { t as T } from "./Button.js";
import { c as D, f as h, s as w } from "./_shared.js";
import { t as H } from "./Textarea2.js";
import { t as P } from "./proxy.js";
import { t as M } from "./AnimatePresence.js";
import * as d from "react";
import F from "react";
import { createRoot as Z } from "react-dom/client";
import { jsx as r, jsxs as f } from "react/jsx-runtime";
var I = j("flex items-center gap-2 rounded-xl border transition-colors", {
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
}), q = j("flex items-center justify-center rounded-full transition-colors", {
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
function x({ type: e, isSelected: t, onClick: i, size: s = "md", disabled: n = !1 }) {
  const l = e === "positive" ? $ : L;
  return /* @__PURE__ */ r("button", {
    type: "button",
    onClick: i,
    disabled: n,
    className: h(q({
      variant: t ? e : "default",
      size: s
    }), "delight-click-ripple focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring transition-colors duration-150 ease-out motion-reduce:transition-none", n && "opacity-50 cursor-not-allowed"),
    "aria-label": e === "positive" ? "Helpful" : "Not helpful",
    "aria-pressed": t,
    children: /* @__PURE__ */ r(l, { className: {
      sm: "size-4",
      md: "size-5",
      lg: "size-6"
    }[s] })
  });
}
function U({ reasons: e, selected: t, onSelect: i }) {
  return /* @__PURE__ */ r("div", {
    className: "flex flex-wrap gap-2",
    role: "group",
    "aria-label": "Feedback reasons",
    children: e.map((s) => /* @__PURE__ */ r("button", {
      type: "button",
      onClick: () => i(s.key),
      "aria-pressed": t === s.key,
      className: h("px-3 py-1.5 rounded-full text-sm transition-colors duration-150 ease-out motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", t === s.key ? "bg-primary text-primary-foreground" : "bg-muted text-secondary-foreground hover:bg-accent"),
      children: s.label
    }, s.key))
  });
}
function X({ feedbackType: e, reasons: t, onSubmit: i, onCancel: s, placeholder: n, commentRequired: l = !1 }) {
  const [c, u] = d.useState(""), [a, p] = d.useState(), o = e === "negative" ? "What could be improved?" : "What did you find helpful?";
  return /* @__PURE__ */ r(P.div, {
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
    children: /* @__PURE__ */ f("div", {
      className: "pt-3 space-y-3",
      children: [
        t && t.length > 0 && /* @__PURE__ */ r(U, {
          reasons: t,
          selected: a,
          onSelect: p
        }),
        /* @__PURE__ */ r(H, {
          value: c,
          onChange: (v) => u(v.target.value),
          placeholder: n || o,
          rows: 3,
          className: "text-sm",
          required: l
        }),
        /* @__PURE__ */ f("div", {
          className: "flex items-center justify-end gap-2",
          children: [/* @__PURE__ */ r(T, {
            appearance: "ghost",
            variant: "secondary",
            size: "sm",
            onClick: s,
            children: "Cancel"
          }), /* @__PURE__ */ r(T, {
            size: "sm",
            onClick: () => i({
              reason: a,
              comment: c
            }),
            disabled: l && !c.trim(),
            children: "Submit"
          })]
        })
      ]
    })
  });
}
function B({ value: e, onChange: t, showForm: i = !1, reasons: s, prompt: n = "Was this helpful?", thankYouMessage: l = "Thanks for your feedback!", commentPlaceholder: c, commentRequired: u = !1, allowChange: a = !0, variant: p, size: o, className: v }) {
  const N = e !== void 0, [E, k] = d.useState(e || null), [S, y] = d.useState(!1), [C, z] = d.useState(!1), b = S ? E : N ? e : E;
  d.useEffect(() => {
    e !== void 0 && k(e);
  }, [e]);
  const A = (_) => {
    if (C && !a) return;
    const m = b === _ ? null : _;
    (!N || i) && k(m), i && m ? y(!0) : i && m === null ? (y(!1), k(null), t?.({ type: null })) : (t?.({ type: m }), m && z(!0));
  }, V = ({ reason: _, comment: m }) => {
    t?.({
      type: b,
      reason: _,
      comment: m
    }), y(!1), z(!0);
  }, O = () => {
    y(!1), N || k(null);
  };
  return C && !a ? /* @__PURE__ */ f(P.div, {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    "data-slot": "ai-feedback-bar",
    className: h(I({
      variant: p,
      size: o
    }), "motion-reduce:!opacity-100", v),
    children: [/* @__PURE__ */ r(W, { className: "size-4 text-success delight-check-bounce motion-reduce:!animate-none" }), /* @__PURE__ */ r("span", {
      className: "text-sm text-muted-foreground",
      children: l
    })]
  }) : /* @__PURE__ */ f("div", {
    "data-slot": "ai-feedback-bar",
    className: h("space-y-0", v),
    children: [/* @__PURE__ */ f("div", {
      className: h(I({
        variant: p,
        size: o
      })),
      children: [n && /* @__PURE__ */ r("span", {
        className: "text-sm text-foreground me-1",
        children: n
      }), /* @__PURE__ */ f("div", {
        className: "flex items-center gap-1",
        role: "group",
        "aria-label": "Rate this response",
        children: [/* @__PURE__ */ r(x, {
          type: "positive",
          isSelected: b === "positive",
          onClick: () => A("positive"),
          size: o || "md",
          disabled: C && !a
        }), /* @__PURE__ */ r(x, {
          type: "negative",
          isSelected: b === "negative",
          onClick: () => A("negative"),
          size: o || "md",
          disabled: C && !a
        })]
      })]
    }), /* @__PURE__ */ r(M, { children: S && /* @__PURE__ */ r(X, {
      feedbackType: b,
      reasons: s,
      onSubmit: V,
      onCancel: O,
      placeholder: c,
      commentRequired: u
    }) })]
  });
}
B.displayName = "AIFeedbackBar";
function Y({ value: e, onChange: t, size: i = "md", className: s }) {
  const n = e !== void 0, [l, c] = d.useState(e || null), u = n ? e : l;
  d.useEffect(() => {
    e !== void 0 && c(e);
  }, [e]);
  const a = (p) => {
    const o = u === p ? null : p;
    n || c(o), t?.(o);
  };
  return /* @__PURE__ */ f("div", {
    "data-slot": "ai-feedback-icons",
    className: h("flex items-center gap-1", s),
    role: "group",
    "aria-label": "Rate this response",
    children: [/* @__PURE__ */ r(x, {
      type: "positive",
      isSelected: u === "positive",
      onClick: () => a("positive"),
      size: i
    }), /* @__PURE__ */ r(x, {
      type: "negative",
      isSelected: u === "negative",
      onClick: () => a("negative"),
      size: i
    })]
  });
}
Y.displayName = "AIFeedbackIcons";
function G(e) {
  return { onChange: (t) => {
    e.dispatchEvent(new CustomEvent("change", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function J(e) {
  const { _hostElement: t, ...i } = e, s = F.useMemo(() => t ? G(t) : {}, [t]);
  return F.createElement(B, {
    ...i,
    ...s
  });
}
var g = {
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
}, R = class extends HTMLElement {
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
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((i) => this._childrenContainer.appendChild(i)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = Z(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, i) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(g).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const i = g[e] || "string";
    this._props[e] = D(t, i), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), i = g[e] || "string";
    return w(this.getAttribute(t), i);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [i, s] of Object.entries(g)) if (i in this._props) e[i] = this._props[i];
    else {
      const n = i.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[i] = w(this.getAttribute(n), s);
    }
    const t = F.createElement(J, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(g)) Object.defineProperty(R.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-feedback-bar") && customElements.define("hf-ai-feedback-bar", R);
export {
  R as AIFeedbackBarWC,
  R as default
};

//# sourceMappingURL=hf-ai-feedback-bar.js.map