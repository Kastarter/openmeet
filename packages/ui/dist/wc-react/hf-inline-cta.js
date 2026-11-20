/* Modified by OpenMeet contributors, 2026: rebrand. See packages/ui/NOTICE. */
import { t as k } from "./dist.js";
import { t as T } from "./createLucideIcon.js";
import { t as o } from "./Button.js";
import { c as A, f as d, s as y } from "./_shared.js";
import { t as I } from "./Input2.js";
import * as j from "react";
import _ from "react";
import { createRoot as P } from "react-dom/client";
import { Fragment as b, jsx as r, jsxs as a } from "react/jsx-runtime";
var D = [["path", {
  d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7",
  key: "132q7q"
}], ["rect", {
  x: "2",
  y: "4",
  width: "20",
  height: "16",
  rx: "2",
  key: "izxlao"
}]], O = T("mail", D), N = k("relative bg-background overflow-hidden shadow-xs", {
  variants: { variant: {
    bordered: "border border-border rounded-xl",
    "full-width": "border-y border-border"
  } },
  defaultVariants: { variant: "bordered" }
});
function S({ title: e, description: t, primaryLabel: i = "Changelog", onPrimaryClick: n, secondaryLabel: l = "Dismiss", onSecondaryClick: m, stackedActions: s = !1, variant: u, className: c, ...p }) {
  return /* @__PURE__ */ a("section", {
    "data-slot": "inline-cta",
    "aria-label": typeof e == "string" ? e : "Call to action",
    className: d(N({ variant: u }), "flex flex-col gap-5 p-6", c),
    ...p,
    children: [/* @__PURE__ */ a("div", {
      className: "flex flex-col gap-0.5",
      children: [/* @__PURE__ */ r("h3", {
        className: "text-lg font-semibold leading-7 text-foreground",
        children: e
      }), t && /* @__PURE__ */ r("p", {
        className: "text-sm leading-5 text-muted-foreground",
        children: t
      })]
    }), /* @__PURE__ */ r("div", {
      className: d("flex gap-3", s ? "flex-col w-full" : "flex-row items-center"),
      children: s ? /* @__PURE__ */ a(b, { children: [/* @__PURE__ */ r(o, {
        appearance: "gradient",
        variant: "primary",
        size: "md",
        onClick: n,
        className: "w-full",
        children: i
      }), l && /* @__PURE__ */ r(o, {
        appearance: "outline",
        variant: "secondary",
        size: "md",
        onClick: m,
        className: "w-full",
        children: l
      })] }) : /* @__PURE__ */ a(b, { children: [l && /* @__PURE__ */ r(o, {
        appearance: "outline",
        variant: "secondary",
        size: "md",
        onClick: m,
        children: l
      }), /* @__PURE__ */ r(o, {
        appearance: "gradient",
        variant: "primary",
        size: "md",
        onClick: n,
        children: i
      })] })
    })]
  });
}
function V({ title: e, description: t, inputLabel: i = "Subscribe to updates", inputPlaceholder: n = "you@example.com", submitLabel: l = "Subscribe", onSubmit: m, stackedLayout: s = !1, defaultValue: u = "", loading: c = !1, variant: p, className: h, ...x }) {
  const [g, v] = j.useState(u), E = (C) => {
    C.preventDefault(), m?.(g);
  };
  return /* @__PURE__ */ a("section", {
    "data-slot": "inline-cta",
    "aria-label": typeof e == "string" ? e : "Subscribe",
    className: d(N({ variant: p }), "flex flex-col gap-5 p-6", h),
    ...x,
    children: [/* @__PURE__ */ a("div", {
      className: "flex flex-col gap-0.5",
      children: [/* @__PURE__ */ r("h3", {
        className: "text-lg font-semibold leading-7 text-foreground",
        children: e
      }), t && /* @__PURE__ */ r("p", {
        className: "text-sm leading-5 text-muted-foreground",
        children: t
      })]
    }), /* @__PURE__ */ a("form", {
      onSubmit: E,
      className: d("flex gap-4", s ? "flex-col w-full" : "flex-row items-end max-w-md"),
      children: [/* @__PURE__ */ r("div", {
        className: d(s ? "w-full" : "flex-1"),
        children: /* @__PURE__ */ r(I, {
          type: "email",
          label: i,
          placeholder: n,
          value: g,
          onChange: (C) => v(C.target.value),
          startIcon: /* @__PURE__ */ r(O, {}),
          required: !0
        })
      }), /* @__PURE__ */ r(o, {
        type: "submit",
        appearance: "gradient",
        variant: "primary",
        size: "lg",
        loading: c,
        className: d(s && "w-full"),
        children: l
      })]
    })]
  });
}
function $({ title: e, description: t, imageSrc: i, imageAlt: n = "Featured image", showPlayButton: l = !1, onPlayClick: m, primaryLabel: s = "Changelog", onPrimaryClick: u, secondaryLabel: c = "Dismiss", onSecondaryClick: p, stackedActions: h = !1, variant: x, className: g, ...v }) {
  return /* @__PURE__ */ a("section", {
    "data-slot": "inline-cta",
    "aria-label": typeof e == "string" ? e : "Call to action",
    className: d(N({ variant: x }), "flex flex-col", g),
    ...v,
    children: [/* @__PURE__ */ a("div", {
      className: "relative aspect-video w-full overflow-hidden",
      children: [
        /* @__PURE__ */ r("img", {
          src: i,
          alt: n,
          loading: "lazy",
          className: "absolute inset-0 size-full object-cover"
        }),
        /* @__PURE__ */ r("div", { className: "absolute inset-0 border border-border rounded-t-xl" }),
        l && /* @__PURE__ */ r("button", {
          type: "button",
          onClick: m,
          className: "absolute bottom-3 start-3 size-11 rounded-full bg-card/80 supports-backdrop-filter:backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors",
          "aria-label": "Play video",
          children: /* @__PURE__ */ r("svg", {
            className: "size-4 ms-0.5 text-foreground",
            fill: "currentColor",
            viewBox: "0 0 16 16",
            children: /* @__PURE__ */ r("path", { d: "M4 3.5v9l8-4.5-8-4.5z" })
          })
        })
      ]
    }), /* @__PURE__ */ a("div", {
      className: "flex flex-col gap-5 p-4 border-x border-b border-border rounded-b-xl",
      children: [/* @__PURE__ */ a("div", {
        className: "flex flex-col gap-0.5",
        children: [/* @__PURE__ */ r("h3", {
          className: "text-lg font-semibold leading-7 text-foreground",
          children: e
        }), t && /* @__PURE__ */ r("p", {
          className: "text-sm leading-5 text-muted-foreground",
          children: t
        })]
      }), /* @__PURE__ */ r("div", {
        className: d("flex gap-3", h ? "flex-col w-full" : "flex-row items-center"),
        children: h ? /* @__PURE__ */ a(b, { children: [/* @__PURE__ */ r(o, {
          appearance: "gradient",
          variant: "primary",
          size: "md",
          onClick: u,
          className: "w-full",
          children: s
        }), c && /* @__PURE__ */ r(o, {
          appearance: "outline",
          variant: "secondary",
          size: "md",
          onClick: p,
          className: "w-full",
          children: c
        })] }) : /* @__PURE__ */ a(b, { children: [c && /* @__PURE__ */ r(o, {
          appearance: "outline",
          variant: "secondary",
          size: "md",
          onClick: p,
          children: c
        }), /* @__PURE__ */ r(o, {
          appearance: "gradient",
          variant: "primary",
          size: "md",
          onClick: u,
          children: s
        })] })
      })]
    })]
  });
}
function w(e) {
  switch (e.type) {
    case "actions":
      return /* @__PURE__ */ r(S, { ...e });
    case "email":
      return /* @__PURE__ */ r(V, { ...e });
    case "image":
      return /* @__PURE__ */ r($, { ...e });
    default:
      return null;
  }
}
w.displayName = "InlineCTA";
function M(e) {
  return {
    onPrimaryClick: (t) => {
      e.dispatchEvent(new CustomEvent("primary-click", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onSecondaryClick: (t) => {
      e.dispatchEvent(new CustomEvent("secondary-click", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function q(e) {
  const { _hostElement: t, ...i } = e, n = _.useMemo(() => t ? M(t) : {}, [t]);
  return _.createElement(w, {
    ...i,
    ...n
  });
}
var f = {
  variant: "string",
  title: "json",
  description: "json",
  type: "string",
  primaryLabel: "string",
  secondaryLabel: "string",
  stackedActions: "boolean"
}, z = class extends HTMLElement {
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
    for (const i of Array.from(this.childNodes))
      i.nodeType === Node.TEXT_NODE && !i.textContent?.trim() || e.push(i);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((i) => this._childrenContainer.appendChild(i)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = P(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, i) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(f).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const i = f[e] || "string";
    this._props[e] = A(t, i), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), i = f[e] || "string";
    return y(this.getAttribute(t), i);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [i, n] of Object.entries(f)) if (i in this._props) e[i] = this._props[i];
    else {
      const l = i.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[i] = y(this.getAttribute(l), n);
    }
    const t = _.createElement(q, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(f)) Object.defineProperty(z.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-inline-cta") && customElements.define("hf-inline-cta", z);
export {
  z as InlineCTAWC,
  z as default
};

//# sourceMappingURL=hf-inline-cta.js.map