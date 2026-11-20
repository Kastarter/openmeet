import { t as h } from "./dist.js";
import { t as T } from "./createLucideIcon.js";
import { t as y } from "./check.js";
import { t as _ } from "./chevron-down.js";
import { t as C } from "./chevron-right.js";
import { t as f } from "./circle-alert.js";
import { t as V } from "./clock.js";
import { c as L, f as o, s as N } from "./_shared.js";
import { t as k } from "./proxy.js";
import { t as z } from "./AnimatePresence.js";
import * as E from "react";
import P from "react";
import { createRoot as $ } from "react-dom/client";
import { jsx as t, jsxs as n } from "react/jsx-runtime";
var M = [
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
], O = T("loader", M), R = h("overflow-hidden rounded-xl border", {
  variants: { variant: {
    default: "border-border bg-background",
    subtle: "border-border bg-muted"
  } },
  defaultVariants: { variant: "default" }
}), q = h("flex items-start gap-3 px-4 py-3 transition-colors", {
  variants: { status: {
    pending: "text-muted-foreground",
    running: "text-primary",
    completed: "text-success",
    error: "text-destructive"
  } },
  defaultVariants: { status: "pending" }
}), D = h("size-5 shrink-0 flex items-center justify-center rounded-full", {
  variants: { status: {
    pending: "bg-accent text-muted-foreground",
    running: "bg-primary/20 text-primary",
    completed: "bg-success/20 text-success",
    error: "bg-destructive/20 text-destructive"
  } },
  defaultVariants: { status: "pending" }
});
function Z(e) {
  return e < 1e3 ? `${e}ms` : `${(e / 1e3).toFixed(1)}s`;
}
function w({ status: e, index: i, className: r }) {
  const s = o(D({ status: e }), r);
  switch (e) {
    case "running":
      return /* @__PURE__ */ t("div", {
        className: o(s, "delight-status-pulse motion-reduce:!animate-none"),
        children: /* @__PURE__ */ t(O, { className: "size-3 animate-spin motion-reduce:animate-none" })
      });
    case "completed":
      return /* @__PURE__ */ t("div", {
        className: o(s, "delight-check-bounce motion-reduce:!animate-none"),
        children: /* @__PURE__ */ t(y, { className: "size-3" })
      });
    case "error":
      return /* @__PURE__ */ t("div", {
        className: o(s, "delight-shake motion-reduce:!animate-none"),
        children: /* @__PURE__ */ t(f, { className: "size-3" })
      });
    default:
      return /* @__PURE__ */ t("div", {
        className: s,
        children: /* @__PURE__ */ t("span", {
          className: "text-xs font-medium",
          children: i + 1
        })
      });
  }
}
w.displayName = "StepIcon";
function A({ step: e, index: i, isLast: r, expandable: s = !0, defaultExpanded: l = !1 }) {
  const [c, m] = E.useState(l), a = e.content || e.error;
  return /* @__PURE__ */ n("div", {
    "data-slot": "ai-step-item",
    className: o(!r && "border-b border-border"),
    children: [/* @__PURE__ */ n("button", {
      type: "button",
      onClick: () => a && s && m(!c),
      disabled: !a || !s,
      "aria-expanded": a && s ? c : void 0,
      className: o(q({ status: e.status }), a && s && "hover:bg-muted cursor-pointer", "w-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"),
      children: [
        /* @__PURE__ */ t(w, {
          status: e.status,
          index: i
        }),
        /* @__PURE__ */ n("div", {
          className: "flex-1 min-w-0 text-start",
          children: [/* @__PURE__ */ n("div", {
            className: "flex items-center gap-2",
            children: [/* @__PURE__ */ t("span", {
              className: o("text-sm font-medium", e.status === "pending" ? "text-text-quaternary" : "text-foreground"),
              children: e.title
            }), e.duration !== void 0 && e.status === "completed" && /* @__PURE__ */ t("span", {
              className: "text-xs text-muted-foreground",
              children: Z(e.duration)
            })]
          }), e.description && /* @__PURE__ */ t("p", {
            className: "text-xs text-text-quaternary mt-0.5",
            children: e.description
          })]
        }),
        a && s && /* @__PURE__ */ t("div", {
          className: "shrink-0",
          children: c ? /* @__PURE__ */ t(_, { className: "size-4 text-muted-foreground" }) : /* @__PURE__ */ t(C, { className: "size-4 text-muted-foreground rtl:rotate-180" })
        })
      ]
    }), /* @__PURE__ */ t(z, { children: c && a && /* @__PURE__ */ t(k.div, {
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
      children: /* @__PURE__ */ t("div", {
        className: "px-4 pb-3 ps-12",
        children: e.error ? /* @__PURE__ */ t("div", {
          className: "p-3 rounded-lg bg-destructive/10 border border-destructive/50",
          children: /* @__PURE__ */ n("div", {
            className: "flex items-start gap-2",
            children: [/* @__PURE__ */ t(f, { className: "size-4 text-destructive mt-0.5 shrink-0" }), /* @__PURE__ */ t("p", {
              className: "text-sm text-destructive",
              children: e.error
            })]
          })
        }) : e.content
      })
    }) })]
  });
}
A.displayName = "AIStepItem";
function I({ steps: e, title: i, variant: r, collapsible: s = !0, defaultExpanded: l = !0, stepsExpandable: c = !0, className: m }) {
  const [a, S] = E.useState(l), g = e.filter((d) => d.status === "completed").length, x = e.length, v = e.some((d) => d.status === "error"), p = e.some((d) => d.status === "running");
  return /* @__PURE__ */ n("section", {
    "data-slot": "ai-steps",
    "aria-label": i || "Steps",
    className: o(R({ variant: r }), m),
    children: [(i || s) && /* @__PURE__ */ n("button", {
      type: "button",
      onClick: () => s && S(!a),
      disabled: !s,
      "aria-expanded": s ? a : void 0,
      className: o("flex items-center justify-between w-full px-4 py-3 border-b border-border", s && "hover:bg-muted cursor-pointer", "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"),
      children: [/* @__PURE__ */ n("div", {
        className: "flex items-center gap-2",
        children: [
          p && /* @__PURE__ */ t(V, { className: "size-4 text-primary animate-pulse motion-reduce:animate-none" }),
          v && !p && /* @__PURE__ */ t(f, { className: "size-4 text-destructive" }),
          !p && !v && g === x && /* @__PURE__ */ t(y, { className: "size-4 text-success" }),
          /* @__PURE__ */ t("span", {
            className: "text-sm font-medium text-foreground",
            children: i || "Steps"
          }),
          /* @__PURE__ */ n("span", {
            className: "text-xs text-text-quaternary",
            children: [
              "(",
              g,
              "/",
              x,
              ")"
            ]
          })
        ]
      }), s && /* @__PURE__ */ t("div", {
        className: "shrink-0",
        children: a ? /* @__PURE__ */ t(_, { className: "size-4 text-muted-foreground" }) : /* @__PURE__ */ t(C, { className: "size-4 text-muted-foreground rtl:rotate-180" })
      })]
    }), /* @__PURE__ */ t(z, {
      initial: !1,
      children: a && /* @__PURE__ */ t(k.div, {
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
        children: /* @__PURE__ */ t("ol", {
          className: "list-none m-0 p-0",
          children: e.map((d, b) => /* @__PURE__ */ t("li", { children: /* @__PURE__ */ t(A, {
            step: d,
            index: b,
            isLast: b === e.length - 1,
            expandable: c
          }) }, d.id))
        })
      })
    })]
  });
}
I.displayName = "AISteps";
var u = {
  variant: "string",
  steps: "json",
  title: "string",
  collapsible: "boolean",
  defaultExpanded: "boolean",
  stepsExpandable: "boolean",
  className: "string"
}, j = class extends HTMLElement {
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
    for (const r of Array.from(this.childNodes))
      r.nodeType === Node.TEXT_NODE && !r.textContent?.trim() || e.push(r);
    const i = document.createElement("div");
    for (i.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((r) => this._childrenContainer.appendChild(r)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(i), this._root = $(i), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, i, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(u).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, i) {
    const r = u[e] || "string";
    this._props[e] = L(i, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const i = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = u[e] || "string";
    return N(this.getAttribute(i), r);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [r, s] of Object.entries(u)) if (r in this._props) e[r] = this._props[r];
    else {
      const l = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = N(this.getAttribute(l), s);
    }
    const i = P.createElement(I, {
      ...e,
      _hostElement: this
    });
    this._root.render(i);
  }
};
for (const e of Object.keys(u)) Object.defineProperty(j.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(i) {
    this._setProp(e, i);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-steps") && customElements.define("hf-ai-steps", j);
export {
  j as AIStepsWC,
  j as default
};

//# sourceMappingURL=hf-ai-steps.js.map