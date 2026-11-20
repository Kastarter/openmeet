import { a as S } from "./rolldown-runtime.js";
import { i as T, n as V, t as q } from "./vendor/react.js";
import { t as p } from "./dist.js";
import { t as L } from "./createLucideIcon.js";
import { t as N } from "./check.js";
import { t as y } from "./chevron-down.js";
import { t as _ } from "./chevron-right.js";
import { t as h } from "./circle-alert.js";
import { t as M } from "./clock.js";
import { n } from "./utils.js";
import { c as P, s as j } from "./_shared.js";
import { t as C } from "./proxy.js";
import { t as k } from "./AnimatePresence.js";
var O = [
  ["path", {
    d: "M12 2v4",
    key: "3427ic"
  }],
  ["path", {
    d: "m16.2 7.8 2.9-2.9",
    key: "r700ao"
  }],
  ["path", {
    d: "M18 12h4",
    key: "wj9ykh"
  }],
  ["path", {
    d: "m16.2 16.2 2.9 2.9",
    key: "1bxg5t"
  }],
  ["path", {
    d: "M12 18v4",
    key: "jadmvz"
  }],
  ["path", {
    d: "m4.9 19.1 2.9-2.9",
    key: "bwix9q"
  }],
  ["path", {
    d: "M2 12h4",
    key: "j09sii"
  }],
  ["path", {
    d: "m4.9 4.9 2.9 2.9",
    key: "giyufr"
  }]
], $ = L("loader", O), x = /* @__PURE__ */ S(T(), 1), t = q(), D = p("overflow-hidden rounded-xl border", {
  variants: { variant: {
    default: "border-border bg-background",
    subtle: "border-border bg-muted"
  } },
  defaultVariants: { variant: "default" }
}), R = p("flex items-start gap-3 px-4 py-3 transition-colors", {
  variants: { status: {
    pending: "text-muted-foreground",
    running: "text-primary",
    completed: "text-success",
    error: "text-destructive"
  } },
  defaultVariants: { status: "pending" }
}), Z = p("size-5 shrink-0 flex items-center justify-center rounded-full", {
  variants: { status: {
    pending: "bg-accent text-muted-foreground",
    running: "bg-primary/20 text-primary",
    completed: "bg-success/20 text-success",
    error: "bg-destructive/20 text-destructive"
  } },
  defaultVariants: { status: "pending" }
});
function F(e) {
  return e < 1e3 ? `${e}ms` : `${(e / 1e3).toFixed(1)}s`;
}
function E({ status: e, index: r, className: s }) {
  const i = n(Z({ status: e }), s);
  switch (e) {
    case "running":
      return /* @__PURE__ */ (0, t.jsx)("div", {
        className: n(i, "delight-status-pulse motion-reduce:!animate-none"),
        children: /* @__PURE__ */ (0, t.jsx)($, { className: "size-3 animate-spin motion-reduce:animate-none" })
      });
    case "completed":
      return /* @__PURE__ */ (0, t.jsx)("div", {
        className: n(i, "delight-check-bounce motion-reduce:!animate-none"),
        children: /* @__PURE__ */ (0, t.jsx)(N, { className: "size-3" })
      });
    case "error":
      return /* @__PURE__ */ (0, t.jsx)("div", {
        className: n(i, "delight-shake motion-reduce:!animate-none"),
        children: /* @__PURE__ */ (0, t.jsx)(h, { className: "size-3" })
      });
    default:
      return /* @__PURE__ */ (0, t.jsx)("div", {
        className: i,
        children: /* @__PURE__ */ (0, t.jsx)("span", {
          className: "text-xs font-medium",
          children: r + 1
        })
      });
  }
}
E.displayName = "StepIcon";
function z({ step: e, index: r, isLast: s, expandable: i = !0, defaultExpanded: c = !1 }) {
  const [d, u] = x.useState(c), a = e.content || e.error;
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    "data-slot": "ai-step-item",
    className: n(!s && "border-b border-border"),
    children: [/* @__PURE__ */ (0, t.jsxs)("button", {
      type: "button",
      onClick: () => a && i && u(!d),
      disabled: !a || !i,
      "aria-expanded": a && i ? d : void 0,
      className: n(R({ status: e.status }), a && i && "hover:bg-muted cursor-pointer", "w-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"),
      children: [
        /* @__PURE__ */ (0, t.jsx)(E, {
          status: e.status,
          index: r
        }),
        /* @__PURE__ */ (0, t.jsxs)("div", {
          className: "flex-1 min-w-0 text-start",
          children: [/* @__PURE__ */ (0, t.jsxs)("div", {
            className: "flex items-center gap-2",
            children: [/* @__PURE__ */ (0, t.jsx)("span", {
              className: n("text-sm font-medium", e.status === "pending" ? "text-text-quaternary" : "text-foreground"),
              children: e.title
            }), e.duration !== void 0 && e.status === "completed" && /* @__PURE__ */ (0, t.jsx)("span", {
              className: "text-xs text-muted-foreground",
              children: F(e.duration)
            })]
          }), e.description && /* @__PURE__ */ (0, t.jsx)("p", {
            className: "text-xs text-text-quaternary mt-0.5",
            children: e.description
          })]
        }),
        a && i && /* @__PURE__ */ (0, t.jsx)("div", {
          className: "shrink-0",
          children: d ? /* @__PURE__ */ (0, t.jsx)(y, { className: "size-4 text-muted-foreground" }) : /* @__PURE__ */ (0, t.jsx)(_, { className: "size-4 text-muted-foreground rtl:rotate-180" })
        })
      ]
    }), /* @__PURE__ */ (0, t.jsx)(k, { children: d && a && /* @__PURE__ */ (0, t.jsx)(C.div, {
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
      children: /* @__PURE__ */ (0, t.jsx)("div", {
        className: "px-4 pb-3 ps-12",
        children: e.error ? /* @__PURE__ */ (0, t.jsx)("div", {
          className: "p-3 rounded-lg bg-destructive/10 border border-destructive/50",
          children: /* @__PURE__ */ (0, t.jsxs)("div", {
            className: "flex items-start gap-2",
            children: [/* @__PURE__ */ (0, t.jsx)(h, { className: "size-4 text-destructive mt-0.5 shrink-0" }), /* @__PURE__ */ (0, t.jsx)("p", {
              className: "text-sm text-destructive",
              children: e.error
            })]
          })
        }) : e.content
      })
    }) })]
  });
}
z.displayName = "AIStepItem";
function w({ steps: e, title: r, variant: s, collapsible: i = !0, defaultExpanded: c = !0, stepsExpandable: d = !0, className: u }) {
  const [a, I] = x.useState(c), f = e.filter((o) => o.status === "completed").length, g = e.length, v = e.some((o) => o.status === "error"), m = e.some((o) => o.status === "running");
  return /* @__PURE__ */ (0, t.jsxs)("section", {
    "data-slot": "ai-steps",
    "aria-label": r || "Steps",
    className: n(D({ variant: s }), u),
    children: [(r || i) && /* @__PURE__ */ (0, t.jsxs)("button", {
      type: "button",
      onClick: () => i && I(!a),
      disabled: !i,
      "aria-expanded": i ? a : void 0,
      className: n("flex items-center justify-between w-full px-4 py-3 border-b border-border", i && "hover:bg-muted cursor-pointer", "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"),
      children: [/* @__PURE__ */ (0, t.jsxs)("div", {
        className: "flex items-center gap-2",
        children: [
          m && /* @__PURE__ */ (0, t.jsx)(M, { className: "size-4 text-primary animate-pulse motion-reduce:animate-none" }),
          v && !m && /* @__PURE__ */ (0, t.jsx)(h, { className: "size-4 text-destructive" }),
          !m && !v && f === g && /* @__PURE__ */ (0, t.jsx)(N, { className: "size-4 text-success" }),
          /* @__PURE__ */ (0, t.jsx)("span", {
            className: "text-sm font-medium text-foreground",
            children: r || "Steps"
          }),
          /* @__PURE__ */ (0, t.jsxs)("span", {
            className: "text-xs text-text-quaternary",
            children: [
              "(",
              f,
              "/",
              g,
              ")"
            ]
          })
        ]
      }), i && /* @__PURE__ */ (0, t.jsx)("div", {
        className: "shrink-0",
        children: a ? /* @__PURE__ */ (0, t.jsx)(y, { className: "size-4 text-muted-foreground" }) : /* @__PURE__ */ (0, t.jsx)(_, { className: "size-4 text-muted-foreground rtl:rotate-180" })
      })]
    }), /* @__PURE__ */ (0, t.jsx)(k, {
      initial: !1,
      children: a && /* @__PURE__ */ (0, t.jsx)(C.div, {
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
        children: /* @__PURE__ */ (0, t.jsx)("ol", {
          className: "list-none m-0 p-0",
          children: e.map((o, b) => /* @__PURE__ */ (0, t.jsx)("li", { children: /* @__PURE__ */ (0, t.jsx)(z, {
            step: o,
            index: b,
            isLast: b === e.length - 1,
            expandable: d
          }) }, o.id))
        })
      })
    })]
  });
}
w.displayName = "AISteps";
var H = V(), l = {
  variant: "string",
  steps: "json",
  title: "string",
  collapsible: "boolean",
  defaultExpanded: "boolean",
  stepsExpandable: "boolean",
  className: "string"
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
    for (const s of Array.from(this.childNodes))
      s.nodeType === Node.TEXT_NODE && !s.textContent?.trim() || e.push(s);
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((s) => this._childrenContainer.appendChild(s)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = (0, H.createRoot)(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, r, s) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(l).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, r) {
    const s = l[e] || "string";
    this._props[e] = P(r, s), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), s = l[e] || "string";
    return j(this.getAttribute(r), s);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [s, i] of Object.entries(l)) if (s in this._props) e[s] = this._props[s];
    else {
      const c = s.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[s] = j(this.getAttribute(c), i);
    }
    const r = x.createElement(w, {
      ...e,
      _hostElement: this
    });
    this._root.render(r);
  }
};
for (const e of Object.keys(l)) Object.defineProperty(A.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-steps") && customElements.define("hf-ai-steps", A);
export {
  A as AIStepsWC,
  A as default
};

//# sourceMappingURL=hf-ai-steps.js.map