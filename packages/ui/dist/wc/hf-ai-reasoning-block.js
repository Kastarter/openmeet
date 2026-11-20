import { a as k } from "./rolldown-runtime.js";
import { i as T, n as E, t as A } from "./vendor/react.js";
import { t as w } from "./dist.js";
import { t as z } from "./createLucideIcon.js";
import { t as R } from "./chevron-down.js";
import { t as O } from "./chevron-right.js";
import { n as s } from "./utils.js";
import { c as P, s as h } from "./_shared.js";
import { t as V } from "./use-controllable-state.js";
import { t as c } from "./proxy.js";
import { t as B } from "./AnimatePresence.js";
import { t as M } from "./markdown-renderer.js";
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
], f = z("lightbulb", L), d = /* @__PURE__ */ k(T(), 1), n = A(), q = w("overflow-hidden rounded-xl border transition-colors", {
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
function g({ className: e }) {
  return /* @__PURE__ */ (0, n.jsxs)("div", {
    className: s("flex items-center gap-1", e),
    role: "status",
    "aria-label": "Thinking",
    children: [
      /* @__PURE__ */ (0, n.jsx)(c.span, {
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
      /* @__PURE__ */ (0, n.jsx)(c.span, {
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
      /* @__PURE__ */ (0, n.jsx)(c.span, {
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
function b({ title: e = "Reasoning", isOpen: r, onToggle: t, isStreaming: i = !1, duration: a, contentId: o, className: p }) {
  return /* @__PURE__ */ (0, n.jsxs)("button", {
    type: "button",
    onClick: t,
    "aria-expanded": r,
    "aria-controls": o,
    className: s("flex items-center justify-between w-full px-4 py-3 transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring rounded-xl", p),
    children: [/* @__PURE__ */ (0, n.jsxs)("div", {
      className: "flex items-center gap-2",
      children: [
        /* @__PURE__ */ (0, n.jsx)(f, {
          className: s("size-4", i ? "text-primary" : "text-text-quaternary"),
          "aria-hidden": "true"
        }),
        /* @__PURE__ */ (0, n.jsx)("span", {
          className: "text-sm font-medium text-foreground",
          children: e
        }),
        i && /* @__PURE__ */ (0, n.jsx)(g, {}),
        a && !i && /* @__PURE__ */ (0, n.jsx)("span", {
          className: "text-xs text-muted-foreground",
          children: a
        })
      ]
    }), r ? /* @__PURE__ */ (0, n.jsx)(R, {
      className: "size-4 text-muted-foreground transition-transform",
      "aria-hidden": "true"
    }) : /* @__PURE__ */ (0, n.jsx)(O, {
      className: "size-4 text-muted-foreground rtl:rotate-180 transition-transform",
      "aria-hidden": "true"
    })]
  });
}
b.displayName = "AIReasoningTrigger";
function x({ children: e, markdown: r = !0, className: t }) {
  return /* @__PURE__ */ (0, n.jsx)("div", {
    className: s("px-4 pb-4", t),
    children: r && typeof e == "string" ? /* @__PURE__ */ (0, n.jsx)(M, {
      className: "text-sm text-secondary-foreground",
      children: e
    }) : /* @__PURE__ */ (0, n.jsx)("div", {
      className: "text-sm text-secondary-foreground",
      children: e
    })
  });
}
x.displayName = "AIReasoningContent";
function y({ children: e, title: r = "Reasoning", open: t, defaultOpen: i = !1, onOpenChange: a, isStreaming: o = !1, markdown: p = !0, duration: N, variant: v, className: j }) {
  const m = d.useId(), [u, C] = V({
    value: t,
    defaultValue: i,
    onChange: a
  }), I = () => {
    C(!u);
  };
  return /* @__PURE__ */ (0, n.jsxs)("div", {
    "data-slot": "ai-reasoning-block",
    className: s(q({
      variant: o ? "thinking" : v,
      state: o ? "streaming" : "idle"
    }), j),
    children: [/* @__PURE__ */ (0, n.jsx)(b, {
      title: r,
      isOpen: u,
      onToggle: I,
      isStreaming: o,
      duration: N,
      contentId: m
    }), /* @__PURE__ */ (0, n.jsx)(B, { children: u && /* @__PURE__ */ (0, n.jsx)(c.section, {
      id: m,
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
      children: /* @__PURE__ */ (0, n.jsx)(x, {
        markdown: p,
        children: e
      })
    }) })]
  });
}
y.displayName = "AIReasoningBlock";
function D({ text: e = "Thinking...", isThinking: r = !0, action: t, className: i }) {
  return r ? /* @__PURE__ */ (0, n.jsxs)(c.div, {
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
    className: s("flex items-center justify-between px-4 py-2 rounded-lg bg-primary/10 border border-primary motion-reduce:animate-none", i),
    children: [/* @__PURE__ */ (0, n.jsxs)("div", {
      className: "flex items-center gap-2",
      children: [
        /* @__PURE__ */ (0, n.jsx)(f, {
          className: "size-4 text-primary",
          "aria-hidden": "true"
        }),
        /* @__PURE__ */ (0, n.jsx)("span", {
          className: "text-sm text-primary",
          children: e
        }),
        /* @__PURE__ */ (0, n.jsx)(g, {})
      ]
    }), t]
  }) : null;
}
D.displayName = "AIThinkingBar";
var F = E();
function W(e) {
  return { onOpenChange: (r) => {
    e.dispatchEvent(new CustomEvent("open-change", {
      detail: r,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function Y(e) {
  const { _hostElement: r, ...t } = e, i = d.useMemo(() => r ? W(r) : {}, [r]);
  return d.createElement(y, {
    ...t,
    ...i
  });
}
var l = {
  variant: "string",
  state: "string",
  title: "string",
  open: "boolean",
  defaultOpen: "boolean",
  isStreaming: "boolean",
  markdown: "boolean",
  duration: "string",
  className: "string"
}, _ = class extends HTMLElement {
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
    this.appendChild(r), this._root = (0, F.createRoot)(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, r, t) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(l).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, r) {
    const t = l[e] || "string";
    this._props[e] = P(r, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = l[e] || "string";
    return h(this.getAttribute(r), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, i] of Object.entries(l)) if (t in this._props) e[t] = this._props[t];
    else {
      const a = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = h(this.getAttribute(a), i);
    }
    const r = d.createElement(Y, {
      ...e,
      _hostElement: this
    }, d.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const e of Object.keys(l)) Object.defineProperty(_.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-reasoning-block") && customElements.define("hf-ai-reasoning-block", _);
export {
  _ as AIReasoningBlockWC,
  _ as default
};

//# sourceMappingURL=hf-ai-reasoning-block.js.map