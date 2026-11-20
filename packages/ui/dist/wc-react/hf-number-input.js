import { t as se } from "./chevron-down.js";
import { t as le } from "./chevron-up.js";
import { t as Z } from "./minus.js";
import { t as W } from "./plus.js";
import { c as ue, f as o, s as ee } from "./_shared.js";
import { t as ce } from "./FieldTooltip.js";
import { n as de, t as me } from "./field-props.js";
import { a as pe, c as fe, i as he, l as be, n as ve, o as ge, r as xe, s as Ce, t as ye } from "./Field.js";
import { t as $ } from "./Input.js";
import * as d from "react";
import J from "react";
import { createRoot as Ne } from "react-dom/client";
import { jsx as t, jsxs as h } from "react/jsx-runtime";
var F = {
  sm: "h-8 text-sm",
  md: "h-9 text-sm",
  lg: "h-11 text-base"
}, X = {
  sm: "px-2",
  md: "px-3",
  lg: "px-4"
}, _ = {
  sm: "[&>svg]:size-3.5",
  md: "[&>svg]:size-4",
  lg: "[&>svg]:size-5"
}, H = {
  default: "border-input bg-card focus-within:border-primary",
  success: "border-success bg-card",
  destructive: "border-destructive bg-card"
};
function G(e, r, n) {
  let s = e;
  return r !== void 0 && s < r && (s = r), n !== void 0 && s > n && (s = n), s;
}
function te(e) {
  return typeof e == "number" && Number.isFinite(e) ? e : void 0;
}
function z(e, r) {
  return typeof e == "number" && Number.isFinite(e) ? e : r;
}
function we(e, { delay: r = 400, interval: n = 100 } = {}) {
  const s = d.useRef(void 0), u = d.useRef(void 0), w = d.useCallback(() => {
    e(), s.current = setTimeout(() => {
      u.current = setInterval(e, n);
    }, r);
  }, [
    e,
    r,
    n
  ]), g = d.useCallback(() => {
    s.current && clearTimeout(s.current), u.current && clearInterval(u.current);
  }, []);
  return d.useEffect(() => g, [g]), {
    start: w,
    stop: g
  };
}
function y({ onClick: e, disabled: r, dimDisabled: n = !0, children: s, className: u, ...w }) {
  const { start: g, stop: m } = we(e);
  return /* @__PURE__ */ t("button", {
    type: "button",
    tabIndex: -1,
    disabled: r,
    onMouseDown: r ? void 0 : g,
    onMouseUp: m,
    onMouseLeave: m,
    onTouchStart: r ? void 0 : g,
    onTouchEnd: m,
    className: o("flex items-center justify-center transition-[colors,transform] duration-150 ease-smooth motion-reduce:transition-none", "hover:bg-muted active:bg-muted/80 active:scale-95 motion-reduce:active:scale-100", n && "disabled:opacity-50", "disabled:pointer-events-none", "[@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11", u),
    ...w,
    children: s
  });
}
var Q = d.forwardRef(({ className: e, value: r, defaultValue: n = 0, onChange: s, min: u, max: w, step: g = 1, variant: m = "default", size: a = "md", state: M = "default", destructive: S = !1, withinField: p = !1, disabled: i, readOnly: f, ...N }, k) => {
  const I = r !== void 0, b = te(u), v = te(w), T = z(g, 1), Y = z(n, 0), oe = z(r, Y), [ie, ae] = d.useState(() => G(Y, b, v)), l = I ? G(oe, b, v) : ie, [R, U] = d.useState(String(l));
  d.useEffect(() => {
    U(String(l));
  }, [l]);
  const D = d.useCallback((c) => {
    const B = G(z(c, l), b, v);
    I || ae(B), s?.(B), U(String(B));
  }, [
    b,
    v,
    I,
    s,
    l
  ]), A = d.useCallback(() => {
    D(l + T);
  }, [
    l,
    T,
    D
  ]), P = d.useCallback(() => {
    D(l - T);
  }, [
    l,
    T,
    D
  ]), V = (c) => {
    U(c.target.value);
  }, K = (c) => {
    const B = parseFloat(R);
    Number.isNaN(B) ? U(String(l)) : D(B), N.onBlur?.(c);
  }, j = (c) => {
    c.key === "ArrowUp" ? (c.preventDefault(), D(l + T * (c.shiftKey ? 10 : 1))) : c.key === "ArrowDown" && (c.preventDefault(), D(l - T * (c.shiftKey ? 10 : 1))), N.onKeyDown?.(c);
  }, L = b !== void 0 && l <= b, q = v !== void 0 && l >= v, E = !f, x = S ? "destructive" : M, C = !i;
  return m === "default" ? /* @__PURE__ */ t("div", {
    "data-slot": "number-input",
    className: o("relative flex", e),
    children: /* @__PURE__ */ h("div", {
      className: o("flex w-full items-center overflow-hidden rounded-lg border transition-[border-color,box-shadow] duration-200 ease-smooth motion-reduce:transition-none", H[x], i && !p && "opacity-50"),
      children: [/* @__PURE__ */ t($, {
        ref: k,
        type: "text",
        inputMode: "numeric",
        role: "spinbutton",
        "data-slot": "number-input-field",
        value: R,
        onChange: V,
        onBlur: K,
        onKeyDown: j,
        disabled: i,
        readOnly: f,
        "aria-invalid": x === "destructive" || void 0,
        "aria-valuemin": b,
        "aria-valuemax": v,
        "aria-valuenow": l,
        className: o("flex-1 border-0 bg-transparent text-center outline-none", "focus:ring-0", F[a], X[a]),
        ...N
      }), E && /* @__PURE__ */ h("div", {
        className: "flex items-center gap-1.5 px-1.5",
        children: [/* @__PURE__ */ t(y, {
          onClick: P,
          disabled: i || L,
          dimDisabled: C,
          "aria-label": "Decrease value",
          className: o("rounded bg-primary/10 p-1 text-primary", _[a]),
          children: /* @__PURE__ */ t(Z, {})
        }), /* @__PURE__ */ t(y, {
          onClick: A,
          disabled: i || q,
          dimDisabled: C,
          "aria-label": "Increase value",
          className: o("rounded bg-primary/10 p-1 text-primary", _[a]),
          children: /* @__PURE__ */ t(W, {})
        })]
      })]
    })
  }) : m === "verticalButtons" ? /* @__PURE__ */ t("div", {
    "data-slot": "number-input",
    className: o("relative flex", e),
    children: /* @__PURE__ */ h("div", {
      className: o("flex w-full items-center overflow-hidden rounded-lg border transition-[border-color,box-shadow] duration-200 ease-smooth motion-reduce:transition-none", H[x], i && !p && "opacity-50"),
      children: [/* @__PURE__ */ t($, {
        ref: k,
        type: "text",
        inputMode: "numeric",
        role: "spinbutton",
        "data-slot": "number-input-field",
        value: R,
        onChange: V,
        onBlur: K,
        onKeyDown: j,
        disabled: i,
        readOnly: f,
        "aria-invalid": x === "destructive" || void 0,
        "aria-valuemin": b,
        "aria-valuemax": v,
        "aria-valuenow": l,
        className: o("flex-1 border-0 bg-transparent text-center outline-none", "focus:ring-0", F[a], X[a]),
        ...N
      }), E && /* @__PURE__ */ h("div", {
        className: "flex h-full flex-col border-l border-input",
        children: [/* @__PURE__ */ t(y, {
          onClick: A,
          disabled: i || q,
          dimDisabled: C,
          "aria-label": "Increase value",
          className: o("flex-1 border-b border-input px-1.5 text-muted-foreground", _[a]),
          children: /* @__PURE__ */ t(le, {})
        }), /* @__PURE__ */ t(y, {
          onClick: P,
          disabled: i || L,
          dimDisabled: C,
          "aria-label": "Decrease value",
          className: o("flex-1 px-1.5 text-muted-foreground", _[a]),
          children: /* @__PURE__ */ t(se, {})
        })]
      })]
    })
  }) : m === "horizontalButtons" ? /* @__PURE__ */ t("div", {
    "data-slot": "number-input",
    className: o("relative flex", e),
    children: /* @__PURE__ */ h("div", {
      className: o("flex w-full items-center overflow-hidden rounded-lg border transition-[border-color,box-shadow] duration-200 ease-smooth motion-reduce:transition-none", H[x], i && !p && "opacity-50"),
      children: [/* @__PURE__ */ t($, {
        ref: k,
        type: "text",
        inputMode: "numeric",
        role: "spinbutton",
        "data-slot": "number-input-field",
        value: R,
        onChange: V,
        onBlur: K,
        onKeyDown: j,
        disabled: i,
        readOnly: f,
        "aria-invalid": x === "destructive" || void 0,
        "aria-valuemin": b,
        "aria-valuemax": v,
        "aria-valuenow": l,
        className: o("flex-1 border-0 bg-transparent text-center outline-none", "focus:ring-0", F[a], X[a]),
        ...N
      }), E && /* @__PURE__ */ h("div", {
        className: "flex h-full items-center",
        children: [/* @__PURE__ */ t(y, {
          onClick: P,
          disabled: i || L,
          dimDisabled: C,
          "aria-label": "Decrease value",
          className: o("h-full border-l border-input px-2.5 text-muted-foreground", _[a]),
          children: /* @__PURE__ */ t(Z, {})
        }), /* @__PURE__ */ t(y, {
          onClick: A,
          disabled: i || q,
          dimDisabled: C,
          "aria-label": "Increase value",
          className: o("h-full border-l border-input px-2.5 text-muted-foreground", _[a]),
          children: /* @__PURE__ */ t(W, {})
        })]
      })]
    })
  }) : m === "stretchedButtons" ? /* @__PURE__ */ t("div", {
    "data-slot": "number-input",
    className: o("relative flex", e),
    children: /* @__PURE__ */ h("div", {
      className: o("flex w-full items-center overflow-hidden rounded-lg border transition-[border-color,box-shadow] duration-200 ease-smooth motion-reduce:transition-none", H[x], i && !p && "opacity-50"),
      children: [
        E && /* @__PURE__ */ t(y, {
          onClick: P,
          disabled: i || L,
          dimDisabled: C,
          "aria-label": "Decrease value",
          className: o("h-full border-r border-input px-2.5 text-muted-foreground", _[a], F[a]),
          children: /* @__PURE__ */ t(Z, {})
        }),
        /* @__PURE__ */ t($, {
          ref: k,
          type: "text",
          inputMode: "numeric",
          role: "spinbutton",
          "data-slot": "number-input-field",
          value: R,
          onChange: V,
          onBlur: K,
          onKeyDown: j,
          disabled: i,
          readOnly: f,
          "aria-invalid": x === "destructive" || void 0,
          "aria-valuemin": b,
          "aria-valuemax": v,
          "aria-valuenow": l,
          className: o("flex-1 border-0 bg-transparent text-center outline-none", "focus:ring-0", F[a], X[a]),
          ...N
        }),
        E && /* @__PURE__ */ t(y, {
          onClick: A,
          disabled: i || q,
          dimDisabled: C,
          "aria-label": "Increase value",
          className: o("h-full border-l border-input px-2.5 text-muted-foreground", _[a], F[a]),
          children: /* @__PURE__ */ t(W, {})
        })
      ]
    })
  }) : m === "mini" ? /* @__PURE__ */ t("div", {
    "data-slot": "number-input",
    className: o("relative flex w-32", e),
    children: /* @__PURE__ */ h("div", {
      className: o("flex h-9 w-full items-center gap-1.5 overflow-hidden rounded-lg border px-3 transition-[border-color,box-shadow] duration-200 ease-smooth motion-reduce:transition-none", H[x], i && !p && "opacity-50"),
      children: [
        E && /* @__PURE__ */ t(y, {
          onClick: P,
          disabled: i || L,
          dimDisabled: C,
          "aria-label": "Decrease value",
          className: o("size-6 shrink-0 rounded bg-primary/10 p-1 text-foreground hover:bg-primary/15 active:bg-primary/20", "[&>svg]:size-3.5"),
          children: /* @__PURE__ */ t(Z, {})
        }),
        /* @__PURE__ */ t($, {
          ref: k,
          type: "text",
          inputMode: "numeric",
          role: "spinbutton",
          "data-slot": "number-input-field",
          value: R,
          onChange: V,
          onBlur: K,
          onKeyDown: j,
          disabled: i,
          readOnly: f,
          "aria-invalid": x === "destructive" || void 0,
          "aria-valuemin": b,
          "aria-valuemax": v,
          "aria-valuenow": l,
          className: o("h-8 min-w-0 flex-1 border-0 bg-transparent px-3 text-center text-sm font-normal outline-none", "focus:ring-0"),
          ...N
        }),
        E && /* @__PURE__ */ t(y, {
          onClick: A,
          disabled: i || q,
          dimDisabled: C,
          "aria-label": "Increase value",
          className: o("size-6 shrink-0 rounded bg-primary/10 p-1 text-foreground hover:bg-primary/15 active:bg-primary/20", "[&>svg]:size-3.5"),
          children: /* @__PURE__ */ t(W, {})
        })
      ]
    })
  }) : null;
});
Q.displayName = "NumberInputControl";
var re = d.forwardRef((e, r) => {
  const [n, s] = de(e);
  if (!me(n)) return /* @__PURE__ */ t(Q, {
    ref: r,
    ...s,
    required: n.required
  });
  const { label: u, required: w, labelIcon: g, tooltip: m, topRight: a, description: M, bottomRight: S, error: p, fieldClassName: i } = n, f = s, N = u || a, k = M || S || p, I = p || f.destructive ? "destructive" : f.state;
  return /* @__PURE__ */ h(ye, {
    state: I === "default" ? void 0 : I,
    disabled: f.disabled,
    className: i,
    children: [
      N && /* @__PURE__ */ h(fe, { children: [u && /* @__PURE__ */ h(Ce, {
        required: w,
        labelIcon: g,
        children: [u, m && /* @__PURE__ */ t(ce, { content: m })]
      }), a && /* @__PURE__ */ t(be, { children: a })] }),
      /* @__PURE__ */ t(he, { children: () => /* @__PURE__ */ t(Q, {
        ref: r,
        ...f,
        required: w,
        destructive: !!p || f.destructive,
        withinField: !0
      }) }),
      k && /* @__PURE__ */ h(ve, { children: [
        p && /* @__PURE__ */ t(ge, { children: p }),
        !p && M && /* @__PURE__ */ t(pe, { children: M }),
        S && /* @__PURE__ */ t(xe, {
          className: "ms-auto",
          children: S
        })
      ] })
    ]
  });
});
re.displayName = "NumberInput";
function _e(e) {
  return { onChange: (r) => {
    e.dispatchEvent(new CustomEvent("change", {
      detail: r,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function ke(e) {
  const { _hostElement: r, ...n } = e, s = J.useMemo(() => r ? _e(r) : {}, [r]);
  return J.createElement(re, {
    ...n,
    ...s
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
}, ne = class extends HTMLElement {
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
    for (const n of Array.from(this.childNodes))
      n.nodeType === Node.TEXT_NODE && !n.textContent?.trim() || e.push(n);
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((n) => this._childrenContainer.appendChild(n)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = Ne(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, r, n) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(O).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, r) {
    const n = O[e] || "string";
    this._props[e] = ue(r, n), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), n = O[e] || "string";
    return ee(this.getAttribute(r), n);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [n, s] of Object.entries(O)) if (n in this._props) e[n] = this._props[n];
    else {
      const u = n.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[n] = ee(this.getAttribute(u), s);
    }
    const r = J.createElement(ke, {
      ...e,
      _hostElement: this
    });
    this._root.render(r);
  }
};
for (const e of Object.keys(O)) Object.defineProperty(ne.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-number-input") && customElements.define("hf-number-input", ne);
export {
  ne as NumberInputWC,
  ne as default
};

//# sourceMappingURL=hf-number-input.js.map