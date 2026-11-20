import { a as V } from "./rolldown-runtime.js";
import { i as A, n as $, t as O } from "./vendor/react.js";
import { t as g } from "./dist.js";
import { t as L } from "./check.js";
import { n as c, r as M } from "./utils.js";
import { c as q, s as k } from "./_shared.js";
import { t as H } from "./create-safe-context.js";
var a = /* @__PURE__ */ V(A(), 1), s = O(), W = g("flex items-center justify-center shrink-0 size-[38px] font-medium text-lg transition-all duration-200 ease-out motion-reduce:transition-none", {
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
}), Z = g("shrink-0 transition-colors duration-200 ease-out motion-reduce:transition-none", {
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
}), D = g("text-base leading-6", {
  variants: { status: {
    complete: "text-card-foreground",
    active: "text-card-foreground",
    incomplete: "text-muted-foreground"
  } },
  defaultVariants: { status: "incomplete" }
}), F = g("text-sm leading-5 text-muted-foreground"), [R, X] = H("Steps"), S = a.createContext(0);
function B({ index: e, status: t, shape: r, bulletType: i }) {
  return i === "icon" ? t === "complete" ? /* @__PURE__ */ (0, s.jsx)(L, { className: "size-[22px] delight-check-draw" }) : t === "active" ? /* @__PURE__ */ (0, s.jsx)("div", { className: c("size-5 bg-primary", r === "rounded" ? "rounded-sm" : "rounded-full") }) : /* @__PURE__ */ (0, s.jsx)("div", { className: "size-1.5 rounded-full bg-current" }) : e + 1;
}
function z({ index: e, status: t, shape: r, bulletType: i }) {
  return /* @__PURE__ */ (0, s.jsx)("div", {
    "data-slot": "steps-indicator",
    "aria-hidden": "true",
    className: c(W({
      shape: r,
      status: t
    }), t === "complete" && "delight-check-bounce", t === "active" && "delight-pulse-once"),
    children: /* @__PURE__ */ (0, s.jsx)(B, {
      index: e,
      status: t,
      shape: r,
      bulletType: i
    })
  });
}
z.displayName = "StepIndicator";
function P({ orientation: e, isComplete: t }) {
  return /* @__PURE__ */ (0, s.jsx)("div", {
    "data-slot": "steps-connector",
    "aria-hidden": "true",
    className: c(Z({
      orientation: e,
      status: t ? "complete" : "incomplete"
    }), t && "delight-connector-fill")
  });
}
P.displayName = "StepConnector";
function _({ children: e, className: t }) {
  return /* @__PURE__ */ (0, s.jsx)("span", {
    "data-slot": "steps-subtext",
    className: c(F(), t),
    children: e
  });
}
_.displayName = "Steps.Subtext";
function j({ status: e, onClick: t, children: r, className: i }) {
  const o = X(), l = a.useContext(S), u = e ?? o.getStepStatus(l), h = l === 0, d = t ?? (o.onStepClick ? () => o.onStepClick?.(l) : void 0);
  let m = null, b = null;
  a.Children.forEach(r, (f) => {
    a.isValidElement(f) && f.type === _ ? b = f : f != null && f !== !1 && (m = f);
  });
  const C = h ? void 0 : o.getStepStatus(l - 1), v = !h && /* @__PURE__ */ (0, s.jsx)(P, {
    orientation: o.orientation,
    isComplete: C === "complete"
  }), n = o.orientation === "horizontal", p = /* @__PURE__ */ (0, s.jsx)(z, {
    index: l,
    status: u,
    shape: o.shape,
    bulletType: o.bulletType
  }), N = /* @__PURE__ */ (0, s.jsxs)("div", {
    "data-slot": "steps-label",
    className: c("flex flex-col", n ? "items-center gap-0.5 text-center w-0 whitespace-nowrap" : "items-start gap-0.5 ml-2.5"),
    children: [/* @__PURE__ */ (0, s.jsx)("span", {
      className: D({ status: u }),
      children: m
    }), b]
  }), E = n ? /* @__PURE__ */ (0, s.jsxs)("div", {
    className: "flex w-full items-start",
    children: [v, /* @__PURE__ */ (0, s.jsxs)("div", {
      className: "flex flex-col items-center",
      children: [p, N]
    })]
  }) : /* @__PURE__ */ (0, s.jsxs)("div", {
    className: "flex flex-col items-start",
    children: [v, /* @__PURE__ */ (0, s.jsxs)("div", {
      className: "flex items-center",
      children: [p, N]
    })]
  }), y = a.useMemo(() => M(m), [m]), w = u === "complete" ? ", completed" : u === "active" ? ", current" : "";
  return /* @__PURE__ */ (0, s.jsx)("li", {
    "data-slot": "steps-item",
    "aria-current": u === "active" ? "step" : void 0,
    "aria-label": !d && y ? `Step ${l + 1}: ${y}${w}` : void 0,
    className: c(n && !h && "flex-1", !d && i),
    children: d ? /* @__PURE__ */ (0, s.jsx)("button", {
      type: "button",
      onClick: d,
      "aria-label": `Step ${l + 1}: ${y || ""}${w}`,
      className: c("cursor-pointer", n && "w-full", i, "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm"),
      children: E
    }) : E
  });
}
j.displayName = "Steps.Item";
function T({ steps: e, currentStep: t = 0, orientation: r = "horizontal", shape: i = "rounded", bulletType: o = "text", onStepClick: l, children: u, className: h }) {
  const d = a.useCallback((n) => n < t ? "complete" : n === t ? "active" : "incomplete", [t]), m = a.useMemo(() => ({
    orientation: r,
    shape: i,
    bulletType: o,
    onStepClick: l,
    getStepStatus: d
  }), [
    r,
    i,
    o,
    l,
    d
  ]), b = !e && a.Children.count(u) > 0, C = () => !e || e.length === 0 ? null : e.map((n, p) => /* @__PURE__ */ (0, s.jsx)(S.Provider, {
    value: p,
    children: /* @__PURE__ */ (0, s.jsxs)(j, { children: [n.label, n.subtext && /* @__PURE__ */ (0, s.jsx)(_, { children: n.subtext })] })
  }, `${p}-${n.label}`)), v = () => a.Children.map(u, (n, p) => /* @__PURE__ */ (0, s.jsx)(S.Provider, {
    value: p,
    children: n
  }));
  return /* @__PURE__ */ (0, s.jsx)(R.Provider, {
    value: m,
    children: /* @__PURE__ */ (0, s.jsx)("nav", {
      "aria-label": "Progress steps",
      "data-slot": "steps",
      tabIndex: 0,
      className: c("overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", h),
      children: /* @__PURE__ */ (0, s.jsx)("ol", {
        "data-slot": "steps-list",
        className: c("flex", r === "horizontal" ? "flex-row items-start" : "flex-col items-start"),
        children: b ? v() : C()
      })
    })
  });
}
T.displayName = "Steps";
var G = Object.assign(T, {
  Item: j,
  Subtext: _
}), J = $();
function K(e) {
  return { onStepClick: (t) => {
    e.dispatchEvent(new CustomEvent("step-click", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function Q(e) {
  const { _hostElement: t, ...r } = e, i = a.useMemo(() => t ? K(t) : {}, [t]);
  return a.createElement(G, {
    ...r,
    ...i
  });
}
var x = {
  steps: "json",
  currentStep: "number",
  orientation: "string",
  shape: "string",
  bulletType: "string",
  className: "string"
}, I = class extends HTMLElement {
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
    this.appendChild(t), this._root = (0, J.createRoot)(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(x).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = x[e] || "string";
    this._props[e] = q(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = x[e] || "string";
    return k(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [r, i] of Object.entries(x)) if (r in this._props) e[r] = this._props[r];
    else {
      const o = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = k(this.getAttribute(o), i);
    }
    const t = a.createElement(Q, {
      ...e,
      _hostElement: this
    }, a.createElement("span", {
      ref: (r) => {
        r && this._childrenContainer && r.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(t);
  }
};
for (const e of Object.keys(x)) Object.defineProperty(I.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-steps") && customElements.define("hf-steps", I);
export {
  I as StepsWC,
  I as default
};

//# sourceMappingURL=hf-steps.js.map