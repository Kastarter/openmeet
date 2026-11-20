import { a as ie } from "./rolldown-runtime.js";
import { i as se, n as ae, t as le } from "./vendor/react.js";
import { t as ue } from "./chevron-down.js";
import { t as ce } from "./chevron-up.js";
import { t as Z } from "./minus.js";
import { t as $ } from "./plus.js";
import { n as o } from "./utils.js";
import { c as de, s as Q } from "./_shared.js";
import { t as me } from "./FieldTooltip.js";
import { n as pe, t as fe } from "./field-props.js";
import { a as he, c as be, i as ve, l as xe, n as ge, o as je, r as Ce, s as ye, t as Ne } from "./Field.js";
import { t as L } from "./Input.js";
var u = /* @__PURE__ */ ie(se(), 1), e = le(), M = {
  sm: "h-8 text-sm",
  md: "h-9 text-sm",
  lg: "h-11 text-base"
}, W = {
  sm: "px-2",
  md: "px-3",
  lg: "px-4"
}, N = {
  sm: "[&>svg]:size-3.5",
  md: "[&>svg]:size-4",
  lg: "[&>svg]:size-5"
}, H = {
  default: "border-input bg-card focus-within:border-primary",
  success: "border-success bg-card",
  destructive: "border-destructive bg-card"
};
function z(t, r, n) {
  let a = t;
  return r !== void 0 && a < r && (a = r), n !== void 0 && a > n && (a = n), a;
}
function Y(t) {
  return typeof t == "number" && Number.isFinite(t) ? t : void 0;
}
function X(t, r) {
  return typeof t == "number" && Number.isFinite(t) ? t : r;
}
function _e(t, { delay: r = 400, interval: n = 100 } = {}) {
  const a = u.useRef(void 0), c = u.useRef(void 0), y = u.useCallback(() => {
    t(), a.current = setTimeout(() => {
      c.current = setInterval(t, n);
    }, r);
  }, [
    t,
    r,
    n
  ]), v = u.useCallback(() => {
    a.current && clearTimeout(a.current), c.current && clearInterval(c.current);
  }, []);
  return u.useEffect(() => v, [v]), {
    start: y,
    stop: v
  };
}
function j({ onClick: t, disabled: r, dimDisabled: n = !0, children: a, className: c, ...y }) {
  const { start: v, stop: m } = _e(t);
  return /* @__PURE__ */ (0, e.jsx)("button", {
    type: "button",
    tabIndex: -1,
    disabled: r,
    onMouseDown: r ? void 0 : v,
    onMouseUp: m,
    onMouseLeave: m,
    onTouchStart: r ? void 0 : v,
    onTouchEnd: m,
    className: o("flex items-center justify-center transition-[colors,transform] duration-150 ease-smooth motion-reduce:transition-none", "hover:bg-muted active:bg-muted/80 active:scale-95 motion-reduce:active:scale-100", n && "disabled:opacity-50", "disabled:pointer-events-none", "[@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11", c),
    ...y,
    children: a
  });
}
var G = u.forwardRef(({ className: t, value: r, defaultValue: n = 0, onChange: a, min: c, max: y, step: v = 1, variant: m = "default", size: s = "md", state: B = "default", destructive: F = !1, withinField: p = !1, disabled: i, readOnly: f, ...C }, _) => {
  const D = r !== void 0, h = Y(c), b = Y(y), E = X(v, 1), J = X(n, 0), re = X(r, J), [ne, oe] = u.useState(() => z(J, h, b)), l = D ? z(re, h, b) : ne, [I, U] = u.useState(String(l));
  u.useEffect(() => {
    U(String(l));
  }, [l]);
  const w = u.useCallback((d) => {
    const T = z(X(d, l), h, b);
    D || oe(T), a?.(T), U(String(T));
  }, [
    h,
    b,
    D,
    a,
    l
  ]), S = u.useCallback(() => {
    w(l + E);
  }, [
    l,
    E,
    w
  ]), R = u.useCallback(() => {
    w(l - E);
  }, [
    l,
    E,
    w
  ]), A = (d) => {
    U(d.target.value);
  }, P = (d) => {
    const T = parseFloat(I);
    Number.isNaN(T) ? U(String(l)) : w(T), C.onBlur?.(d);
  }, V = (d) => {
    d.key === "ArrowUp" ? (d.preventDefault(), w(l + E * (d.shiftKey ? 10 : 1))) : d.key === "ArrowDown" && (d.preventDefault(), w(l - E * (d.shiftKey ? 10 : 1))), C.onKeyDown?.(d);
  }, K = h !== void 0 && l <= h, q = b !== void 0 && l >= b, k = !f, x = F ? "destructive" : B, g = !i;
  return m === "default" ? /* @__PURE__ */ (0, e.jsx)("div", {
    "data-slot": "number-input",
    className: o("relative flex", t),
    children: /* @__PURE__ */ (0, e.jsxs)("div", {
      className: o("flex w-full items-center overflow-hidden rounded-lg border transition-[border-color,box-shadow] duration-200 ease-smooth motion-reduce:transition-none", H[x], i && !p && "opacity-50"),
      children: [/* @__PURE__ */ (0, e.jsx)(L, {
        ref: _,
        type: "text",
        inputMode: "numeric",
        role: "spinbutton",
        "data-slot": "number-input-field",
        value: I,
        onChange: A,
        onBlur: P,
        onKeyDown: V,
        disabled: i,
        readOnly: f,
        "aria-invalid": x === "destructive" || void 0,
        "aria-valuemin": h,
        "aria-valuemax": b,
        "aria-valuenow": l,
        className: o("flex-1 border-0 bg-transparent text-center outline-none", "focus:ring-0", M[s], W[s]),
        ...C
      }), k && /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex items-center gap-1.5 px-1.5",
        children: [/* @__PURE__ */ (0, e.jsx)(j, {
          onClick: R,
          disabled: i || K,
          dimDisabled: g,
          "aria-label": "Decrease value",
          className: o("rounded bg-primary/10 p-1 text-primary", N[s]),
          children: /* @__PURE__ */ (0, e.jsx)(Z, {})
        }), /* @__PURE__ */ (0, e.jsx)(j, {
          onClick: S,
          disabled: i || q,
          dimDisabled: g,
          "aria-label": "Increase value",
          className: o("rounded bg-primary/10 p-1 text-primary", N[s]),
          children: /* @__PURE__ */ (0, e.jsx)($, {})
        })]
      })]
    })
  }) : m === "verticalButtons" ? /* @__PURE__ */ (0, e.jsx)("div", {
    "data-slot": "number-input",
    className: o("relative flex", t),
    children: /* @__PURE__ */ (0, e.jsxs)("div", {
      className: o("flex w-full items-center overflow-hidden rounded-lg border transition-[border-color,box-shadow] duration-200 ease-smooth motion-reduce:transition-none", H[x], i && !p && "opacity-50"),
      children: [/* @__PURE__ */ (0, e.jsx)(L, {
        ref: _,
        type: "text",
        inputMode: "numeric",
        role: "spinbutton",
        "data-slot": "number-input-field",
        value: I,
        onChange: A,
        onBlur: P,
        onKeyDown: V,
        disabled: i,
        readOnly: f,
        "aria-invalid": x === "destructive" || void 0,
        "aria-valuemin": h,
        "aria-valuemax": b,
        "aria-valuenow": l,
        className: o("flex-1 border-0 bg-transparent text-center outline-none", "focus:ring-0", M[s], W[s]),
        ...C
      }), k && /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex h-full flex-col border-l border-input",
        children: [/* @__PURE__ */ (0, e.jsx)(j, {
          onClick: S,
          disabled: i || q,
          dimDisabled: g,
          "aria-label": "Increase value",
          className: o("flex-1 border-b border-input px-1.5 text-muted-foreground", N[s]),
          children: /* @__PURE__ */ (0, e.jsx)(ce, {})
        }), /* @__PURE__ */ (0, e.jsx)(j, {
          onClick: R,
          disabled: i || K,
          dimDisabled: g,
          "aria-label": "Decrease value",
          className: o("flex-1 px-1.5 text-muted-foreground", N[s]),
          children: /* @__PURE__ */ (0, e.jsx)(ue, {})
        })]
      })]
    })
  }) : m === "horizontalButtons" ? /* @__PURE__ */ (0, e.jsx)("div", {
    "data-slot": "number-input",
    className: o("relative flex", t),
    children: /* @__PURE__ */ (0, e.jsxs)("div", {
      className: o("flex w-full items-center overflow-hidden rounded-lg border transition-[border-color,box-shadow] duration-200 ease-smooth motion-reduce:transition-none", H[x], i && !p && "opacity-50"),
      children: [/* @__PURE__ */ (0, e.jsx)(L, {
        ref: _,
        type: "text",
        inputMode: "numeric",
        role: "spinbutton",
        "data-slot": "number-input-field",
        value: I,
        onChange: A,
        onBlur: P,
        onKeyDown: V,
        disabled: i,
        readOnly: f,
        "aria-invalid": x === "destructive" || void 0,
        "aria-valuemin": h,
        "aria-valuemax": b,
        "aria-valuenow": l,
        className: o("flex-1 border-0 bg-transparent text-center outline-none", "focus:ring-0", M[s], W[s]),
        ...C
      }), k && /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex h-full items-center",
        children: [/* @__PURE__ */ (0, e.jsx)(j, {
          onClick: R,
          disabled: i || K,
          dimDisabled: g,
          "aria-label": "Decrease value",
          className: o("h-full border-l border-input px-2.5 text-muted-foreground", N[s]),
          children: /* @__PURE__ */ (0, e.jsx)(Z, {})
        }), /* @__PURE__ */ (0, e.jsx)(j, {
          onClick: S,
          disabled: i || q,
          dimDisabled: g,
          "aria-label": "Increase value",
          className: o("h-full border-l border-input px-2.5 text-muted-foreground", N[s]),
          children: /* @__PURE__ */ (0, e.jsx)($, {})
        })]
      })]
    })
  }) : m === "stretchedButtons" ? /* @__PURE__ */ (0, e.jsx)("div", {
    "data-slot": "number-input",
    className: o("relative flex", t),
    children: /* @__PURE__ */ (0, e.jsxs)("div", {
      className: o("flex w-full items-center overflow-hidden rounded-lg border transition-[border-color,box-shadow] duration-200 ease-smooth motion-reduce:transition-none", H[x], i && !p && "opacity-50"),
      children: [
        k && /* @__PURE__ */ (0, e.jsx)(j, {
          onClick: R,
          disabled: i || K,
          dimDisabled: g,
          "aria-label": "Decrease value",
          className: o("h-full border-r border-input px-2.5 text-muted-foreground", N[s], M[s]),
          children: /* @__PURE__ */ (0, e.jsx)(Z, {})
        }),
        /* @__PURE__ */ (0, e.jsx)(L, {
          ref: _,
          type: "text",
          inputMode: "numeric",
          role: "spinbutton",
          "data-slot": "number-input-field",
          value: I,
          onChange: A,
          onBlur: P,
          onKeyDown: V,
          disabled: i,
          readOnly: f,
          "aria-invalid": x === "destructive" || void 0,
          "aria-valuemin": h,
          "aria-valuemax": b,
          "aria-valuenow": l,
          className: o("flex-1 border-0 bg-transparent text-center outline-none", "focus:ring-0", M[s], W[s]),
          ...C
        }),
        k && /* @__PURE__ */ (0, e.jsx)(j, {
          onClick: S,
          disabled: i || q,
          dimDisabled: g,
          "aria-label": "Increase value",
          className: o("h-full border-l border-input px-2.5 text-muted-foreground", N[s], M[s]),
          children: /* @__PURE__ */ (0, e.jsx)($, {})
        })
      ]
    })
  }) : m === "mini" ? /* @__PURE__ */ (0, e.jsx)("div", {
    "data-slot": "number-input",
    className: o("relative flex w-32", t),
    children: /* @__PURE__ */ (0, e.jsxs)("div", {
      className: o("flex h-9 w-full items-center gap-1.5 overflow-hidden rounded-lg border px-3 transition-[border-color,box-shadow] duration-200 ease-smooth motion-reduce:transition-none", H[x], i && !p && "opacity-50"),
      children: [
        k && /* @__PURE__ */ (0, e.jsx)(j, {
          onClick: R,
          disabled: i || K,
          dimDisabled: g,
          "aria-label": "Decrease value",
          className: o("size-6 shrink-0 rounded bg-primary/10 p-1 text-foreground hover:bg-primary/15 active:bg-primary/20", "[&>svg]:size-3.5"),
          children: /* @__PURE__ */ (0, e.jsx)(Z, {})
        }),
        /* @__PURE__ */ (0, e.jsx)(L, {
          ref: _,
          type: "text",
          inputMode: "numeric",
          role: "spinbutton",
          "data-slot": "number-input-field",
          value: I,
          onChange: A,
          onBlur: P,
          onKeyDown: V,
          disabled: i,
          readOnly: f,
          "aria-invalid": x === "destructive" || void 0,
          "aria-valuemin": h,
          "aria-valuemax": b,
          "aria-valuenow": l,
          className: o("h-8 min-w-0 flex-1 border-0 bg-transparent px-3 text-center text-sm font-normal outline-none", "focus:ring-0"),
          ...C
        }),
        k && /* @__PURE__ */ (0, e.jsx)(j, {
          onClick: S,
          disabled: i || q,
          dimDisabled: g,
          "aria-label": "Increase value",
          className: o("size-6 shrink-0 rounded bg-primary/10 p-1 text-foreground hover:bg-primary/15 active:bg-primary/20", "[&>svg]:size-3.5"),
          children: /* @__PURE__ */ (0, e.jsx)($, {})
        })
      ]
    })
  }) : null;
});
G.displayName = "NumberInputControl";
var ee = u.forwardRef((t, r) => {
  const [n, a] = pe(t);
  if (!fe(n)) return /* @__PURE__ */ (0, e.jsx)(G, {
    ref: r,
    ...a,
    required: n.required
  });
  const { label: c, required: y, labelIcon: v, tooltip: m, topRight: s, description: B, bottomRight: F, error: p, fieldClassName: i } = n, f = a, C = c || s, _ = B || F || p, D = p || f.destructive ? "destructive" : f.state;
  return /* @__PURE__ */ (0, e.jsxs)(Ne, {
    state: D === "default" ? void 0 : D,
    disabled: f.disabled,
    className: i,
    children: [
      C && /* @__PURE__ */ (0, e.jsxs)(be, { children: [c && /* @__PURE__ */ (0, e.jsxs)(ye, {
        required: y,
        labelIcon: v,
        children: [c, m && /* @__PURE__ */ (0, e.jsx)(me, { content: m })]
      }), s && /* @__PURE__ */ (0, e.jsx)(xe, { children: s })] }),
      /* @__PURE__ */ (0, e.jsx)(ve, { children: () => /* @__PURE__ */ (0, e.jsx)(G, {
        ref: r,
        ...f,
        required: y,
        destructive: !!p || f.destructive,
        withinField: !0
      }) }),
      _ && /* @__PURE__ */ (0, e.jsxs)(ge, { children: [
        p && /* @__PURE__ */ (0, e.jsx)(je, { children: p }),
        !p && B && /* @__PURE__ */ (0, e.jsx)(he, { children: B }),
        F && /* @__PURE__ */ (0, e.jsx)(Ce, {
          className: "ms-auto",
          children: F
        })
      ] })
    ]
  });
});
ee.displayName = "NumberInput";
var we = ae();
function ke(t) {
  return { onChange: (r) => {
    t.dispatchEvent(new CustomEvent("change", {
      detail: r,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function De(t) {
  const { _hostElement: r, ...n } = t, a = u.useMemo(() => r ? ke(r) : {}, [r]);
  return u.createElement(ee, {
    ...n,
    ...a
  });
}
var O = {
  "aria-label": "string",
  "aria-labelledby": "string",
  "aria-describedby": "string",
  "aria-controls": "string",
  "aria-expanded": "boolean",
  "aria-invalid": "boolean",
  "aria-required": "boolean",
  role: "string",
  title: "string",
  autoComplete: "string",
  autoFocus: "boolean",
  checked: "boolean",
  defaultValue: "string",
  disabled: "boolean",
  max: "string",
  min: "string",
  name: "string",
  pattern: "string",
  placeholder: "string",
  readOnly: "boolean",
  required: "boolean",
  step: "string",
  type: "string",
  value: "string",
  variant: "string",
  size: "string",
  state: "string",
  destructive: "boolean"
}, te = class extends HTMLElement {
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
    const t = [];
    for (const n of Array.from(this.childNodes))
      n.nodeType === Node.TEXT_NODE && !n.textContent?.trim() || t.push(n);
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", t.forEach((n) => this._childrenContainer.appendChild(n)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = (0, we.createRoot)(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, r, n) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(O).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, r) {
    const n = O[t] || "string";
    this._props[t] = de(r, n), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const r = t.replace(/([A-Z])/g, "-$1").toLowerCase(), n = O[t] || "string";
    return Q(this.getAttribute(r), n);
  }
  _render() {
    if (!this._root) return;
    const t = {};
    for (const [n, a] of Object.entries(O)) if (n in this._props) t[n] = this._props[n];
    else {
      const c = n.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[n] = Q(this.getAttribute(c), a);
    }
    const r = u.createElement(De, {
      ...t,
      _hostElement: this
    });
    this._root.render(r);
  }
};
for (const t of Object.keys(O)) Object.defineProperty(te.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(r) {
    this._setProp(t, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-number-input") && customElements.define("hf-number-input", te);
export {
  te as NumberInputWC,
  te as default
};

//# sourceMappingURL=hf-number-input.js.map