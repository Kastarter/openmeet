import { t as A } from "./dist.js";
import { t as E } from "./createLucideIcon.js";
import { t as w } from "./chevron-down.js";
import { t as R } from "./chevron-right.js";
import { c as z, f as o, s as f } from "./_shared.js";
import { t as O } from "./use-controllable-state.js";
import { t as c } from "./proxy.js";
import { t as P } from "./AnimatePresence.js";
import { t as j } from "./markdown-renderer.js";
import * as V from "react";
import p from "react";
import { createRoot as B } from "react-dom/client";
import { jsx as n, jsxs as s } from "react/jsx-runtime";
var L = [
  ["path", {
    d: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",
    key: "1gvzjb"
  }],
  ["path", {
    d: "M9 18h6",
    key: "x1upvd"
  }],
  ["path", {
    d: "M10 22h4",
    key: "ceow96"
  }]
], g = E("lightbulb", L), M = A("overflow-hidden rounded-xl border transition-colors", {
  variants: {
    variant: {
      default: "border-border bg-muted",
      thinking: "border-primary bg-primary/10",
      subtle: "border-border bg-background"
    },
    state: {
      idle: "",
      streaming: "border-primary"
    }
  },
  defaultVariants: {
    variant: "default",
    state: "idle"
  }
});
function b({ className: e }) {
  return /* @__PURE__ */ s("div", {
    className: o("flex items-center gap-1", e),
    role: "status",
    "aria-label": "Thinking",
    children: [
      /* @__PURE__ */ n(c.span, {
        className: "size-1.5 rounded-full bg-primary motion-reduce:animate-none",
        animate: { opacity: [
          0.3,
          1,
          0.3
        ] },
        transition: {
          duration: 1.5,
          repeat: Number.POSITIVE_INFINITY,
          delay: 0
        }
      }),
      /* @__PURE__ */ n(c.span, {
        className: "size-1.5 rounded-full bg-primary motion-reduce:animate-none",
        animate: { opacity: [
          0.3,
          1,
          0.3
        ] },
        transition: {
          duration: 1.5,
          repeat: Number.POSITIVE_INFINITY,
          delay: 0.2
        }
      }),
      /* @__PURE__ */ n(c.span, {
        className: "size-1.5 rounded-full bg-primary motion-reduce:animate-none",
        animate: { opacity: [
          0.3,
          1,
          0.3
        ] },
        transition: {
          duration: 1.5,
          repeat: Number.POSITIVE_INFINITY,
          delay: 0.4
        }
      })
    ]
  });
}
function y({ title: e = "Reasoning", isOpen: r, onToggle: t, isStreaming: i = !1, duration: a, contentId: l, className: m }) {
  return /* @__PURE__ */ s("button", {
    type: "button",
    onClick: t,
    "aria-expanded": r,
    "aria-controls": l,
    className: o("flex items-center justify-between w-full px-4 py-3 transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring rounded-xl", m),
    children: [/* @__PURE__ */ s("div", {
      className: "flex items-center gap-2",
      children: [
        /* @__PURE__ */ n(g, {
          className: o("size-4", i ? "text-primary" : "text-text-quaternary"),
          "aria-hidden": "true"
        }),
        /* @__PURE__ */ n("span", {
          className: "text-sm font-medium text-foreground",
          children: e
        }),
        i && /* @__PURE__ */ n(b, {}),
        a && !i && /* @__PURE__ */ n("span", {
          className: "text-xs text-muted-foreground",
          children: a
        })
      ]
    }), r ? /* @__PURE__ */ n(w, {
      className: "size-4 text-muted-foreground transition-transform",
      "aria-hidden": "true"
    }) : /* @__PURE__ */ n(R, {
      className: "size-4 text-muted-foreground rtl:rotate-180 transition-transform",
      "aria-hidden": "true"
    })]
  });
}
y.displayName = "AIReasoningTrigger";
function _({ children: e, markdown: r = !0, className: t }) {
  return /* @__PURE__ */ n("div", {
    className: o("px-4 pb-4", t),
    children: r && typeof e == "string" ? /* @__PURE__ */ n(j, {
      className: "text-sm text-secondary-foreground",
      children: e
    }) : /* @__PURE__ */ n("div", {
      className: "text-sm text-secondary-foreground",
      children: e
    })
  });
}
_.displayName = "AIReasoningContent";
function N({ children: e, title: r = "Reasoning", open: t, defaultOpen: i = !1, onOpenChange: a, isStreaming: l = !1, markdown: m = !0, duration: x, variant: C, className: I }) {
  const h = V.useId(), [u, k] = O({
    value: t,
    defaultValue: i,
    onChange: a
  }), T = () => {
    k(!u);
  };
  return /* @__PURE__ */ s("div", {
    "data-slot": "ai-reasoning-block",
    className: o(M({
      variant: l ? "thinking" : C,
      state: l ? "streaming" : "idle"
    }), I),
    children: [/* @__PURE__ */ n(y, {
      title: r,
      isOpen: u,
      onToggle: T,
      isStreaming: l,
      duration: x,
      contentId: h
    }), /* @__PURE__ */ n(P, { children: u && /* @__PURE__ */ n(c.section, {
      id: h,
      "aria-label": r,
      initial: {
        height: 0,
        opacity: 0
      },
      animate: {
        height: "auto",
        opacity: 1
      },
      exit: {
        height: 0,
        opacity: 0
      },
      transition: { duration: 0.2 },
      className: "overflow-hidden",
      children: /* @__PURE__ */ n(_, {
        markdown: m,
        children: e
      })
    }) })]
  });
}
N.displayName = "AIReasoningBlock";
function $({ text: e = "Thinking...", isThinking: r = !0, action: t, className: i }) {
  return r ? /* @__PURE__ */ s(c.div, {
    "data-slot": "ai-thinking-bar",
    initial: {
      opacity: 0,
      y: -10
    },
    animate: {
      opacity: 1,
      y: 0
    },
    exit: {
      opacity: 0,
      y: -10
    },
    className: o("flex items-center justify-between px-4 py-2 rounded-lg bg-primary/10 border border-primary motion-reduce:animate-none", i),
    children: [/* @__PURE__ */ s("div", {
      className: "flex items-center gap-2",
      children: [
        /* @__PURE__ */ n(g, {
          className: "size-4 text-primary",
          "aria-hidden": "true"
        }),
        /* @__PURE__ */ n("span", {
          className: "text-sm text-primary",
          children: e
        }),
        /* @__PURE__ */ n(b, {})
      ]
    }), t]
  }) : null;
}
$.displayName = "AIThinkingBar";
function D(e) {
  return { onOpenChange: (r) => {
    e.dispatchEvent(new CustomEvent("open-change", {
      detail: r,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function F(e) {
  const { _hostElement: r, ...t } = e, i = p.useMemo(() => r ? D(r) : {}, [r]);
  return p.createElement(N, {
    ...t,
    ...i
  });
}
var d = {
  variant: "string",
  state: "string",
  title: "string",
  open: "boolean",
  defaultOpen: "boolean",
  isStreaming: "boolean",
  markdown: "boolean",
  duration: "string",
  className: "string"
}, v = class extends HTMLElement {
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
    for (const t of Array.from(this.childNodes))
      t.nodeType === Node.TEXT_NODE && !t.textContent?.trim() || e.push(t);
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((t) => this._childrenContainer.appendChild(t)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = B(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, r, t) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(d).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, r) {
    const t = d[e] || "string";
    this._props[e] = z(r, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = d[e] || "string";
    return f(this.getAttribute(r), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, i] of Object.entries(d)) if (t in this._props) e[t] = this._props[t];
    else {
      const a = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = f(this.getAttribute(a), i);
    }
    const r = p.createElement(F, {
      ...e,
      _hostElement: this
    }, p.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const e of Object.keys(d)) Object.defineProperty(v.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-reasoning-block") && customElements.define("hf-ai-reasoning-block", v);
export {
  v as AIReasoningBlockWC,
  v as default
};

//# sourceMappingURL=hf-ai-reasoning-block.js.map