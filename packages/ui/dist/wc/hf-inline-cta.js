/* Modified by OpenMeet contributors, 2026: rebrand. See packages/ui/NOTICE. */
import { a as w } from "./rolldown-runtime.js";
import { i as E, n as z, t as k } from "./vendor/react.js";
import { t as T } from "./dist.js";
import { t as A } from "./createLucideIcon.js";
import { t as l } from "./Button.js";
import { n as c } from "./utils.js";
import { c as I, s as _ } from "./_shared.js";
import { t as q } from "./Input2.js";
var P = [["path", {
  d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7",
  key: "132q7q"
}], ["rect", {
  x: "2",
  y: "4",
  width: "20",
  height: "16",
  rx: "2",
  key: "izxlao"
}]], S = A("mail", P), x = /* @__PURE__ */ w(E(), 1), e = k(), j = T("relative bg-background overflow-hidden shadow-xs", {
  variants: { variant: {
    bordered: "border border-border rounded-xl",
    "full-width": "border-y border-border"
  } },
  defaultVariants: { variant: "bordered" }
});
function D({ title: t, description: r, primaryLabel: i = "Changelog", onPrimaryClick: s, secondaryLabel: a = "Dismiss", onSecondaryClick: d, stackedActions: n = !1, variant: m, className: o, ...u }) {
  return /* @__PURE__ */ (0, e.jsxs)("section", {
    "data-slot": "inline-cta",
    "aria-label": typeof t == "string" ? t : "Call to action",
    className: c(j({ variant: m }), "flex flex-col gap-5 p-6", o),
    ...u,
    children: [/* @__PURE__ */ (0, e.jsxs)("div", {
      className: "flex flex-col gap-0.5",
      children: [/* @__PURE__ */ (0, e.jsx)("h3", {
        className: "text-lg font-semibold leading-7 text-foreground",
        children: t
      }), r && /* @__PURE__ */ (0, e.jsx)("p", {
        className: "text-sm leading-5 text-muted-foreground",
        children: r
      })]
    }), /* @__PURE__ */ (0, e.jsx)("div", {
      className: c("flex gap-3", n ? "flex-col w-full" : "flex-row items-center"),
      children: n ? /* @__PURE__ */ (0, e.jsxs)(e.Fragment, { children: [/* @__PURE__ */ (0, e.jsx)(l, {
        appearance: "gradient",
        variant: "primary",
        size: "md",
        onClick: s,
        className: "w-full",
        children: i
      }), a && /* @__PURE__ */ (0, e.jsx)(l, {
        appearance: "outline",
        variant: "secondary",
        size: "md",
        onClick: d,
        className: "w-full",
        children: a
      })] }) : /* @__PURE__ */ (0, e.jsxs)(e.Fragment, { children: [a && /* @__PURE__ */ (0, e.jsx)(l, {
        appearance: "outline",
        variant: "secondary",
        size: "md",
        onClick: d,
        children: a
      }), /* @__PURE__ */ (0, e.jsx)(l, {
        appearance: "gradient",
        variant: "primary",
        size: "md",
        onClick: s,
        children: i
      })] })
    })]
  });
}
function F({ title: t, description: r, inputLabel: i = "Subscribe to updates", inputPlaceholder: s = "you@example.com", submitLabel: a = "Subscribe", onSubmit: d, stackedLayout: n = !1, defaultValue: m = "", loading: o = !1, variant: u, className: f, ...g }) {
  const [h, b] = x.useState(m), y = (v) => {
    v.preventDefault(), d?.(h);
  };
  return /* @__PURE__ */ (0, e.jsxs)("section", {
    "data-slot": "inline-cta",
    "aria-label": typeof t == "string" ? t : "Subscribe",
    className: c(j({ variant: u }), "flex flex-col gap-5 p-6", f),
    ...g,
    children: [/* @__PURE__ */ (0, e.jsxs)("div", {
      className: "flex flex-col gap-0.5",
      children: [/* @__PURE__ */ (0, e.jsx)("h3", {
        className: "text-lg font-semibold leading-7 text-foreground",
        children: t
      }), r && /* @__PURE__ */ (0, e.jsx)("p", {
        className: "text-sm leading-5 text-muted-foreground",
        children: r
      })]
    }), /* @__PURE__ */ (0, e.jsxs)("form", {
      onSubmit: y,
      className: c("flex gap-4", n ? "flex-col w-full" : "flex-row items-end max-w-md"),
      children: [/* @__PURE__ */ (0, e.jsx)("div", {
        className: c(n ? "w-full" : "flex-1"),
        children: /* @__PURE__ */ (0, e.jsx)(q, {
          type: "email",
          label: i,
          placeholder: s,
          value: h,
          onChange: (v) => b(v.target.value),
          startIcon: /* @__PURE__ */ (0, e.jsx)(S, {}),
          required: !0
        })
      }), /* @__PURE__ */ (0, e.jsx)(l, {
        type: "submit",
        appearance: "gradient",
        variant: "primary",
        size: "lg",
        loading: o,
        className: c(n && "w-full"),
        children: a
      })]
    })]
  });
}
function M({ title: t, description: r, imageSrc: i, imageAlt: s = "Featured image", showPlayButton: a = !1, onPlayClick: d, primaryLabel: n = "Changelog", onPrimaryClick: m, secondaryLabel: o = "Dismiss", onSecondaryClick: u, stackedActions: f = !1, variant: g, className: h, ...b }) {
  return /* @__PURE__ */ (0, e.jsxs)("section", {
    "data-slot": "inline-cta",
    "aria-label": typeof t == "string" ? t : "Call to action",
    className: c(j({ variant: g }), "flex flex-col", h),
    ...b,
    children: [/* @__PURE__ */ (0, e.jsxs)("div", {
      className: "relative aspect-video w-full overflow-hidden",
      children: [
        /* @__PURE__ */ (0, e.jsx)("img", {
          src: i,
          alt: s,
          loading: "lazy",
          className: "absolute inset-0 size-full object-cover"
        }),
        /* @__PURE__ */ (0, e.jsx)("div", { className: "absolute inset-0 border border-border rounded-t-xl" }),
        a && /* @__PURE__ */ (0, e.jsx)("button", {
          type: "button",
          onClick: d,
          className: "absolute bottom-3 start-3 size-11 rounded-full bg-card/80 supports-backdrop-filter:backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors",
          "aria-label": "Play video",
          children: /* @__PURE__ */ (0, e.jsx)("svg", {
            className: "size-4 ms-0.5 text-foreground",
            fill: "currentColor",
            viewBox: "0 0 16 16",
            children: /* @__PURE__ */ (0, e.jsx)("path", { d: "M4 3.5v9l8-4.5-8-4.5z" })
          })
        })
      ]
    }), /* @__PURE__ */ (0, e.jsxs)("div", {
      className: "flex flex-col gap-5 p-4 border-x border-b border-border rounded-b-xl",
      children: [/* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex flex-col gap-0.5",
        children: [/* @__PURE__ */ (0, e.jsx)("h3", {
          className: "text-lg font-semibold leading-7 text-foreground",
          children: t
        }), r && /* @__PURE__ */ (0, e.jsx)("p", {
          className: "text-sm leading-5 text-muted-foreground",
          children: r
        })]
      }), /* @__PURE__ */ (0, e.jsx)("div", {
        className: c("flex gap-3", f ? "flex-col w-full" : "flex-row items-center"),
        children: f ? /* @__PURE__ */ (0, e.jsxs)(e.Fragment, { children: [/* @__PURE__ */ (0, e.jsx)(l, {
          appearance: "gradient",
          variant: "primary",
          size: "md",
          onClick: m,
          className: "w-full",
          children: n
        }), o && /* @__PURE__ */ (0, e.jsx)(l, {
          appearance: "outline",
          variant: "secondary",
          size: "md",
          onClick: u,
          className: "w-full",
          children: o
        })] }) : /* @__PURE__ */ (0, e.jsxs)(e.Fragment, { children: [o && /* @__PURE__ */ (0, e.jsx)(l, {
          appearance: "outline",
          variant: "secondary",
          size: "md",
          onClick: u,
          children: o
        }), /* @__PURE__ */ (0, e.jsx)(l, {
          appearance: "gradient",
          variant: "primary",
          size: "md",
          onClick: m,
          children: n
        })] })
      })]
    })]
  });
}
function C(t) {
  switch (t.type) {
    case "actions":
      return /* @__PURE__ */ (0, e.jsx)(D, { ...t });
    case "email":
      return /* @__PURE__ */ (0, e.jsx)(F, { ...t });
    case "image":
      return /* @__PURE__ */ (0, e.jsx)(M, { ...t });
    default:
      return null;
  }
}
C.displayName = "InlineCTA";
var O = z();
function V(t) {
  return {
    onPrimaryClick: (r) => {
      t.dispatchEvent(new CustomEvent("primary-click", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onSecondaryClick: (r) => {
      t.dispatchEvent(new CustomEvent("secondary-click", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function Z(t) {
  const { _hostElement: r, ...i } = t, s = x.useMemo(() => r ? V(r) : {}, [r]);
  return x.createElement(C, {
    ...i,
    ...s
  });
}
var p = {
  variant: "string",
  title: "json",
  description: "json",
  type: "string",
  primaryLabel: "string",
  secondaryLabel: "string",
  stackedActions: "boolean"
}, N = class extends HTMLElement {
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
    for (const i of Array.from(this.childNodes))
      i.nodeType === Node.TEXT_NODE && !i.textContent?.trim() || t.push(i);
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", t.forEach((i) => this._childrenContainer.appendChild(i)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = (0, O.createRoot)(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, r, i) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(p).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, r) {
    const i = p[t] || "string";
    this._props[t] = I(r, i), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const r = t.replace(/([A-Z])/g, "-$1").toLowerCase(), i = p[t] || "string";
    return _(this.getAttribute(r), i);
  }
  _render() {
    if (!this._root) return;
    const t = {};
    for (const [i, s] of Object.entries(p)) if (i in this._props) t[i] = this._props[i];
    else {
      const a = i.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[i] = _(this.getAttribute(a), s);
    }
    const r = x.createElement(Z, {
      ...t,
      _hostElement: this
    });
    this._root.render(r);
  }
};
for (const t of Object.keys(p)) Object.defineProperty(N.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(r) {
    this._setProp(t, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-inline-cta") && customElements.define("hf-inline-cta", N);
export {
  N as InlineCTAWC,
  N as default
};

//# sourceMappingURL=hf-inline-cta.js.map