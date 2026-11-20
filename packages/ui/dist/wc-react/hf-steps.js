import { t as _ } from "./dist.js";
import { t as j } from "./check.js";
import { c as O, f as c, p as L, s as T } from "./_shared.js";
import { t as M } from "./create-safe-context.js";
import * as l from "react";
import C from "react";
import { createRoot as H } from "react-dom/client";
import { jsx as n, jsxs as h } from "react/jsx-runtime";
var R = _("flex items-center justify-center shrink-0 size-[38px] font-medium text-lg transition-all duration-200 ease-out motion-reduce:transition-none", {
  variants: {
    shape: {
      rounded: "rounded-lg",
      round: "rounded-full"
    },
    status: {
      complete: "bg-primary text-primary-foreground shadow-sm",
      active: "bg-primary-foreground border-2 border-primary text-primary shadow-sm",
      incomplete: "bg-accent text-muted-foreground"
    }
  },
  defaultVariants: {
    shape: "rounded",
    status: "incomplete"
  }
}), W = _("shrink-0 transition-colors duration-200 ease-out motion-reduce:transition-none", {
  variants: {
    orientation: {
      horizontal: "h-0.5 flex-1 min-w-4 mx-2 mt-[18px]",
      vertical: "w-0.5 h-[30px] my-1 ml-[18px]"
    },
    status: {
      complete: "bg-primary",
      incomplete: "bg-border"
    }
  },
  defaultVariants: {
    orientation: "horizontal",
    status: "incomplete"
  }
}), Z = _("text-base leading-6", {
  variants: { status: {
    complete: "text-card-foreground",
    active: "text-card-foreground",
    incomplete: "text-muted-foreground"
  } },
  defaultVariants: { status: "incomplete" }
}), D = _("text-sm leading-5 text-muted-foreground"), [F, X] = M("Steps"), E = l.createContext(0);
function q({ index: e, status: t, shape: r, bulletType: i }) {
  return i === "icon" ? t === "complete" ? /* @__PURE__ */ n(j, { className: "size-[22px] delight-check-draw" }) : t === "active" ? /* @__PURE__ */ n("div", { className: c("size-5 bg-primary", r === "rounded" ? "rounded-sm" : "rounded-full") }) : /* @__PURE__ */ n("div", { className: "size-1.5 rounded-full bg-current" }) : e + 1;
}
function I({ index: e, status: t, shape: r, bulletType: i }) {
  return /* @__PURE__ */ n("div", {
    "data-slot": "steps-indicator",
    "aria-hidden": "true",
    className: c(R({
      shape: r,
      status: t
    }), t === "complete" && "delight-check-bounce", t === "active" && "delight-pulse-once"),
    children: /* @__PURE__ */ n(q, {
      index: e,
      status: t,
      shape: r,
      bulletType: i
    })
  });
}
I.displayName = "StepIndicator";
function V({ orientation: e, isComplete: t }) {
  return /* @__PURE__ */ n("div", {
    "data-slot": "steps-connector",
    "aria-hidden": "true",
    className: c(W({
      orientation: e,
      status: t ? "complete" : "incomplete"
    }), t && "delight-connector-fill")
  });
}
V.displayName = "StepConnector";
function y({ children: e, className: t }) {
  return /* @__PURE__ */ n("span", {
    "data-slot": "steps-subtext",
    className: c(D(), t),
    children: e
  });
}
y.displayName = "Steps.Subtext";
function w({ status: e, onClick: t, children: r, className: i }) {
  const o = X(), a = l.useContext(E), d = e ?? o.getStepStatus(a), b = a === 0, u = t ?? (o.onStepClick ? () => o.onStepClick?.(a) : void 0);
  let m = null, x = null;
  l.Children.forEach(r, (f) => {
    l.isValidElement(f) && f.type === y ? x = f : f != null && f !== !1 && (m = f);
  });
  const S = b ? void 0 : o.getStepStatus(a - 1), g = !b && /* @__PURE__ */ n(V, {
    orientation: o.orientation,
    isComplete: S === "complete"
  }), s = o.orientation === "horizontal", p = /* @__PURE__ */ n(I, {
    index: a,
    status: d,
    shape: o.shape,
    bulletType: o.bulletType
  }), k = /* @__PURE__ */ h("div", {
    "data-slot": "steps-label",
    className: c("flex flex-col", s ? "items-center gap-0.5 text-center w-0 whitespace-nowrap" : "items-start gap-0.5 ml-2.5"),
    children: [/* @__PURE__ */ n("span", {
      className: Z({ status: d }),
      children: m
    }), x]
  }), z = s ? /* @__PURE__ */ h("div", {
    className: "flex w-full items-start",
    children: [g, /* @__PURE__ */ h("div", {
      className: "flex flex-col items-center",
      children: [p, k]
    })]
  }) : /* @__PURE__ */ h("div", {
    className: "flex flex-col items-start",
    children: [g, /* @__PURE__ */ h("div", {
      className: "flex items-center",
      children: [p, k]
    })]
  }), N = l.useMemo(() => L(m), [m]), P = d === "complete" ? ", completed" : d === "active" ? ", current" : "";
  return /* @__PURE__ */ n("li", {
    "data-slot": "steps-item",
    "aria-current": d === "active" ? "step" : void 0,
    "aria-label": !u && N ? `Step ${a + 1}: ${N}${P}` : void 0,
    className: c(s && !b && "flex-1", !u && i),
    children: u ? /* @__PURE__ */ n("button", {
      type: "button",
      onClick: u,
      "aria-label": `Step ${a + 1}: ${N || ""}${P}`,
      className: c("cursor-pointer", s && "w-full", i, "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm"),
      children: z
    }) : z
  });
}
w.displayName = "Steps.Item";
function $({ steps: e, currentStep: t = 0, orientation: r = "horizontal", shape: i = "rounded", bulletType: o = "text", onStepClick: a, children: d, className: b }) {
  const u = l.useCallback((s) => s < t ? "complete" : s === t ? "active" : "incomplete", [t]), m = l.useMemo(() => ({
    orientation: r,
    shape: i,
    bulletType: o,
    onStepClick: a,
    getStepStatus: u
  }), [
    r,
    i,
    o,
    a,
    u
  ]), x = !e && l.Children.count(d) > 0, S = () => !e || e.length === 0 ? null : e.map((s, p) => /* @__PURE__ */ n(E.Provider, {
    value: p,
    children: /* @__PURE__ */ h(w, { children: [s.label, s.subtext && /* @__PURE__ */ n(y, { children: s.subtext })] })
  }, `${p}-${s.label}`)), g = () => l.Children.map(d, (s, p) => /* @__PURE__ */ n(E.Provider, {
    value: p,
    children: s
  }));
  return /* @__PURE__ */ n(F.Provider, {
    value: m,
    children: /* @__PURE__ */ n("nav", {
      "aria-label": "Progress steps",
      "data-slot": "steps",
      tabIndex: 0,
      className: c("overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", b),
      children: /* @__PURE__ */ n("ol", {
        "data-slot": "steps-list",
        className: c("flex", r === "horizontal" ? "flex-row items-start" : "flex-col items-start"),
        children: x ? g() : S()
      })
    })
  });
}
$.displayName = "Steps";
var B = Object.assign($, {
  Item: w,
  Subtext: y
});
function G(e) {
  return { onStepClick: (t) => {
    e.dispatchEvent(new CustomEvent("step-click", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function J(e) {
  const { _hostElement: t, ...r } = e, i = C.useMemo(() => t ? G(t) : {}, [t]);
  return C.createElement(B, {
    ...r,
    ...i
  });
}
var v = {
  steps: "json",
  currentStep: "number",
  orientation: "string",
  shape: "string",
  bulletType: "string",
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
    for (const r of Array.from(this.childNodes))
      r.nodeType === Node.TEXT_NODE && !r.textContent?.trim() || e.push(r);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((r) => this._childrenContainer.appendChild(r)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = H(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(v).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = v[e] || "string";
    this._props[e] = O(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = v[e] || "string";
    return T(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [r, i] of Object.entries(v)) if (r in this._props) e[r] = this._props[r];
    else {
      const o = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = T(this.getAttribute(o), i);
    }
    const t = C.createElement(J, {
      ...e,
      _hostElement: this
    }, C.createElement("span", {
      ref: (r) => {
        r && this._childrenContainer && r.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(t);
  }
};
for (const e of Object.keys(v)) Object.defineProperty(A.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-steps") && customElements.define("hf-steps", A);
export {
  A as StepsWC,
  A as default
};

//# sourceMappingURL=hf-steps.js.map