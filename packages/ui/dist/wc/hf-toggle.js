import { a as H } from "./rolldown-runtime.js";
import { i as Z, n as F, t as W } from "./vendor/react.js";
import { t as Y } from "./dist.js";
import { n as B } from "./useIsoLayoutEffect.js";
import { c as K, r as X, t as J } from "./useRenderElement.js";
import { n as _ } from "./utils.js";
import { c as Q, s as k } from "./_shared.js";
import { t as M } from "./use-controllable-state.js";
import { t as U } from "./useControlled.js";
import { t as D } from "./ToolbarRootContext.js";
import { n as ee, t as z } from "./Toggle.js";
import { t as te } from "./CompositeRoot.js";
import { t as O } from "./label.js";
var n = /* @__PURE__ */ H(Z(), 1), oe = /* @__PURE__ */ n.createContext(void 0);
function re(e) {
  const t = n.useContext(oe);
  if (t === void 0 && !e) throw new Error(K(68));
  return t;
}
var ae = /* @__PURE__ */ (function(e) {
  return e.disabled = "data-disabled", e.orientation = "data-orientation", e.multiple = "data-multiple", e;
})({}), s = W(), A = { multiple(e) {
  return e ? { [ae.multiple]: "" } : null;
} }, ne = /* @__PURE__ */ n.forwardRef(function(t, o) {
  const { defaultValue: r, disabled: i = !1, loopFocus: a = !0, onValueChange: u, orientation: l = "horizontal", multiple: p = !1, value: d, className: c, render: C, style: x, ...h } = t, m = D(!0), v = re(!0), w = n.useMemo(() => d !== void 0 || r !== void 0, [d, r]), y = (m?.disabled ?? !1) || (v?.disabled ?? !1) || i, [b, S] = U({
    controlled: d,
    default: d === void 0 ? r ?? X : void 0,
    name: "ToggleGroup",
    state: "value"
  }), j = B((T, V, G) => {
    let g;
    p ? (g = b.slice(), V ? g.push(T) : g.splice(b.indexOf(T), 1)) : g = V ? [T] : [], u?.(g, G), !G.isCanceled && S(g);
  }), N = {
    disabled: y,
    multiple: p,
    orientation: l
  }, I = n.useMemo(() => ({
    disabled: y,
    orientation: l,
    setGroupValue: j,
    value: b,
    isValueInitialized: w
  }), [
    y,
    l,
    j,
    b,
    w
  ]), P = { role: "group" }, q = J("div", t, {
    enabled: !!m,
    state: N,
    ref: o,
    props: [P, h],
    stateAttributesMapping: A
  });
  return /* @__PURE__ */ (0, s.jsx)(ee.Provider, {
    value: I,
    children: m ? q : /* @__PURE__ */ (0, s.jsx)(te, {
      render: C,
      className: c,
      style: x,
      state: N,
      refs: [o],
      props: [P, h],
      stateAttributesMapping: A,
      loopFocus: a,
      enableHomeAndEndKeys: !0,
      orientation: l
    })
  });
}), E = Y("hover:text-foreground aria-pressed:bg-accent focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive gap-1 rounded-md text-sm font-medium transition-[color,background-color,box-shadow,transform] duration-200 [transition-timing-function:cubic-bezier(0.25,1,0.5,1)] active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg:not([class*='size-'])]:size-4 group/toggle hover:bg-muted inline-flex items-center justify-center whitespace-nowrap outline-none focus-visible:ring-[3px] focus-visible:transition-shadow focus-visible:duration-150 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", {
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
function R({ label: e, className: t, variant: o = "default", size: r = "default", pressed: i, defaultPressed: a = !1, onPressedChange: u, ...l }) {
  const p = n.useId(), [d, c] = M({
    value: i,
    defaultValue: a,
    onChange: u
  });
  return e ? /* @__PURE__ */ (0, s.jsxs)("div", {
    className: "flex items-center gap-2",
    "data-disabled": l.disabled || void 0,
    children: [/* @__PURE__ */ (0, s.jsx)(z, {
      id: p,
      "data-slot": "toggle",
      className: _(E({
        variant: o,
        size: r,
        className: t
      })),
      pressed: d,
      onPressedChange: c,
      ...l
    }), /* @__PURE__ */ (0, s.jsx)(O, {
      htmlFor: p,
      className: "cursor-pointer",
      children: e
    })]
  }) : /* @__PURE__ */ (0, s.jsx)(z, {
    "data-slot": "toggle",
    className: _(E({
      variant: o,
      size: r,
      className: t
    })),
    pressed: d,
    onPressedChange: c,
    ...l
  });
}
R.displayName = "Toggle";
var $ = n.createContext({
  size: "default",
  variant: "default",
  spacing: 0,
  orientation: "horizontal"
});
function ie({ label: e, className: t, children: o, variant: r, size: i, spacing: a = 0, orientation: u = "horizontal", value: l, defaultValue: p, onValueChange: d, ...c }) {
  const [C, x] = M({
    value: l,
    defaultValue: p ?? [],
    onChange: d
  }), h = n.useMemo(() => ({ "--gap": a }), [a]), m = n.useMemo(() => ({
    variant: r,
    size: i,
    spacing: a,
    orientation: u
  }), [
    u,
    i,
    a,
    r
  ]), v = /* @__PURE__ */ (0, s.jsx)(ne, {
    "data-slot": "toggle-group",
    "data-variant": r,
    "data-size": i,
    "data-spacing": a,
    "data-orientation": u,
    "aria-orientation": void 0,
    style: h,
    className: _("rounded-md data-[spacing=0]:data-[variant=outline]:shadow-xs group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch", t),
    value: C,
    onValueChange: x,
    ...c,
    children: /* @__PURE__ */ (0, s.jsx)($.Provider, {
      value: m,
      children: o
    })
  });
  return e ? /* @__PURE__ */ (0, s.jsxs)("div", {
    className: "space-y-2",
    children: [/* @__PURE__ */ (0, s.jsx)(O, { children: e }), v]
  }) : v;
}
ie.displayName = "ToggleGroup";
function se({ className: e, children: t, variant: o = "default", size: r = "default", ...i }) {
  const a = n.useContext($);
  return /* @__PURE__ */ (0, s.jsx)(z, {
    "data-slot": "toggle-group-item",
    "data-variant": a.variant || o,
    "data-size": a.size || r,
    "data-spacing": a.spacing,
    className: _("data-[state=on]:bg-accent group-data-[spacing=0]/toggle-group:rounded-none group-data-[spacing=0]/toggle-group:px-2 group-data-[spacing=0]/toggle-group:shadow-none group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:first:rounded-l-md group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:first:rounded-t-md group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:last:rounded-r-md group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:last:rounded-b-md shrink-0 focus:z-10 focus-visible:z-10 group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:data-[variant=outline]:border-l-0 group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:data-[variant=outline]:border-t-0 group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-l group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-t", E({
      variant: a.variant || o,
      size: a.size || r
    }), e),
    ...i,
    children: t
  });
}
se.displayName = "ToggleGroupItem";
var le = F();
function de(e) {
  return { onPressedChange: (t) => {
    e.dispatchEvent(new CustomEvent("pressed-change", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function ue(e) {
  const { _hostElement: t, ...o } = e, r = n.useMemo(() => t ? de(t) : {}, [t]);
  return n.createElement(R, {
    ...o,
    ...r
  });
}
var f = {
  variant: "string",
  size: "string",
  label: "string",
  pressed: "boolean",
  defaultPressed: "boolean",
  "'aria-label'": "string"
}, L = class extends HTMLElement {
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
    this.appendChild(t), this._root = (0, le.createRoot)(t), this._render();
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
    this._props[e] = Q(t, o), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), o = f[e] || "string";
    return k(this.getAttribute(t), o);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [o, r] of Object.entries(f)) if (o in this._props) e[o] = this._props[o];
    else {
      const i = o.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[o] = k(this.getAttribute(i), r);
    }
    const t = n.createElement(ue, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(f)) Object.defineProperty(L.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-toggle") && customElements.define("hf-toggle", L);
export {
  L as ToggleWC,
  L as default
};

//# sourceMappingURL=hf-toggle.js.map