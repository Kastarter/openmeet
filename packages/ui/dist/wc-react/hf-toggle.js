import { t as W } from "./dist.js";
import { n as Y } from "./useIsoLayoutEffect.js";
import { c as B, r as K, t as X } from "./useRenderElement.js";
import { c as q, f as C, s as M } from "./_shared.js";
import { t as j } from "./use-controllable-state.js";
import { t as J } from "./useControlled.js";
import { t as Q } from "./ToolbarRootContext.js";
import { n as U, t as z } from "./Toggle.js";
import { t as D } from "./CompositeRoot.js";
import { t as $ } from "./label.js";
import * as s from "react";
import E from "react";
import { createRoot as ee } from "react-dom/client";
import { jsx as d, jsxs as O } from "react/jsx-runtime";
var te = /* @__PURE__ */ s.createContext(void 0);
function oe(e) {
  const t = s.useContext(te);
  if (t === void 0 && !e) throw new Error(B(68));
  return t;
}
var ae = /* @__PURE__ */ (function(e) {
  return e.disabled = "data-disabled", e.orientation = "data-orientation", e.multiple = "data-multiple", e;
})({}), R = { multiple(e) {
  return e ? { [ae.multiple]: "" } : null;
} }, re = /* @__PURE__ */ s.forwardRef(function(t, o) {
  const { defaultValue: a, disabled: n = !1, loopFocus: r = !0, onValueChange: u, orientation: i = "horizontal", multiple: p = !1, value: l, className: c, render: _, style: x, ...h } = t, m = Q(!0), v = oe(!0), N = s.useMemo(() => l !== void 0 || a !== void 0, [l, a]), y = (m?.disabled ?? !1) || (v?.disabled ?? !1) || n, [b, H] = J({
    controlled: l,
    default: l === void 0 ? a ?? K : void 0,
    name: "ToggleGroup",
    state: "value"
  }), P = Y((T, k, A) => {
    let g;
    p ? (g = b.slice(), k ? g.push(T) : g.splice(b.indexOf(T), 1)) : g = k ? [T] : [], u?.(g, A), !A.isCanceled && H(g);
  }), V = {
    disabled: y,
    multiple: p,
    orientation: i
  }, Z = s.useMemo(() => ({
    disabled: y,
    orientation: i,
    setGroupValue: P,
    value: b,
    isValueInitialized: N
  }), [
    y,
    i,
    P,
    b,
    N
  ]), G = { role: "group" }, F = X("div", t, {
    enabled: !!m,
    state: V,
    ref: o,
    props: [G, h],
    stateAttributesMapping: R
  });
  return /* @__PURE__ */ d(U.Provider, {
    value: Z,
    children: m ? F : /* @__PURE__ */ d(D, {
      render: _,
      className: c,
      style: x,
      state: V,
      refs: [o],
      props: [G, h],
      stateAttributesMapping: R,
      loopFocus: r,
      enableHomeAndEndKeys: !0,
      orientation: i
    })
  });
}), w = W("hover:text-foreground aria-pressed:bg-accent focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive gap-1 rounded-md text-sm font-medium transition-[color,background-color,box-shadow,transform] duration-200 [transition-timing-function:cubic-bezier(0.25,1,0.5,1)] active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg:not([class*='size-'])]:size-4 group/toggle hover:bg-muted inline-flex items-center justify-center whitespace-nowrap outline-none focus-visible:ring-[3px] focus-visible:transition-shadow focus-visible:duration-150 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", {
  variants: {
    variant: {
      default: "bg-transparent",
      outline: "border-input hover:bg-muted border bg-transparent shadow-xs"
    },
    size: {
      default: "h-9 min-w-9 px-2",
      sm: "h-8 min-w-8 px-1.5",
      lg: "h-10 min-w-10 px-2.5"
    }
  },
  defaultVariants: {
    variant: "default",
    size: "default"
  }
});
function L({ label: e, className: t, variant: o = "default", size: a = "default", pressed: n, defaultPressed: r = !1, onPressedChange: u, ...i }) {
  const p = s.useId(), [l, c] = j({
    value: n,
    defaultValue: r,
    onChange: u
  });
  return e ? /* @__PURE__ */ O("div", {
    className: "flex items-center gap-2",
    "data-disabled": i.disabled || void 0,
    children: [/* @__PURE__ */ d(z, {
      id: p,
      "data-slot": "toggle",
      className: C(w({
        variant: o,
        size: a,
        className: t
      })),
      pressed: l,
      onPressedChange: c,
      ...i
    }), /* @__PURE__ */ d($, {
      htmlFor: p,
      className: "cursor-pointer",
      children: e
    })]
  }) : /* @__PURE__ */ d(z, {
    "data-slot": "toggle",
    className: C(w({
      variant: o,
      size: a,
      className: t
    })),
    pressed: l,
    onPressedChange: c,
    ...i
  });
}
L.displayName = "Toggle";
var I = s.createContext({
  size: "default",
  variant: "default",
  spacing: 0,
  orientation: "horizontal"
});
function ne({ label: e, className: t, children: o, variant: a, size: n, spacing: r = 0, orientation: u = "horizontal", value: i, defaultValue: p, onValueChange: l, ...c }) {
  const [_, x] = j({
    value: i,
    defaultValue: p ?? [],
    onChange: l
  }), h = s.useMemo(() => ({ "--gap": r }), [r]), m = s.useMemo(() => ({
    variant: a,
    size: n,
    spacing: r,
    orientation: u
  }), [
    u,
    n,
    r,
    a
  ]), v = /* @__PURE__ */ d(re, {
    "data-slot": "toggle-group",
    "data-variant": a,
    "data-size": n,
    "data-spacing": r,
    "data-orientation": u,
    "aria-orientation": void 0,
    style: h,
    className: C("rounded-md data-[spacing=0]:data-[variant=outline]:shadow-xs group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch", t),
    value: _,
    onValueChange: x,
    ...c,
    children: /* @__PURE__ */ d(I.Provider, {
      value: m,
      children: o
    })
  });
  return e ? /* @__PURE__ */ O("div", {
    className: "space-y-2",
    children: [/* @__PURE__ */ d($, { children: e }), v]
  }) : v;
}
ne.displayName = "ToggleGroup";
function ie({ className: e, children: t, variant: o = "default", size: a = "default", ...n }) {
  const r = s.useContext(I);
  return /* @__PURE__ */ d(z, {
    "data-slot": "toggle-group-item",
    "data-variant": r.variant || o,
    "data-size": r.size || a,
    "data-spacing": r.spacing,
    className: C("data-[state=on]:bg-accent group-data-[spacing=0]/toggle-group:rounded-none group-data-[spacing=0]/toggle-group:px-2 group-data-[spacing=0]/toggle-group:shadow-none group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:first:rounded-l-md group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:first:rounded-t-md group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:last:rounded-r-md group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:last:rounded-b-md shrink-0 focus:z-10 focus-visible:z-10 group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:data-[variant=outline]:border-l-0 group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:data-[variant=outline]:border-t-0 group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-l group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-t", w({
      variant: r.variant || o,
      size: r.size || a
    }), e),
    ...n,
    children: t
  });
}
ie.displayName = "ToggleGroupItem";
function se(e) {
  return { onPressedChange: (t) => {
    e.dispatchEvent(new CustomEvent("pressed-change", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function le(e) {
  const { _hostElement: t, ...o } = e, a = E.useMemo(() => t ? se(t) : {}, [t]);
  return E.createElement(L, {
    ...o,
    ...a
  });
}
var f = {
  variant: "string",
  size: "string",
  label: "string",
  pressed: "boolean",
  defaultPressed: "boolean",
  "'aria-label'": "string"
}, S = class extends HTMLElement {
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
    for (const o of Array.from(this.childNodes))
      o.nodeType === Node.TEXT_NODE && !o.textContent?.trim() || e.push(o);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((o) => this._childrenContainer.appendChild(o)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = ee(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, o) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(f).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const o = f[e] || "string";
    this._props[e] = q(t, o), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), o = f[e] || "string";
    return M(this.getAttribute(t), o);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [o, a] of Object.entries(f)) if (o in this._props) e[o] = this._props[o];
    else {
      const n = o.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[o] = M(this.getAttribute(n), a);
    }
    const t = E.createElement(le, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(f)) Object.defineProperty(S.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-toggle") && customElements.define("hf-toggle", S);
export {
  S as ToggleWC,
  S as default
};

//# sourceMappingURL=hf-toggle.js.map