import { t as u } from "./dist.js";
import { t as j } from "./Avatar.js";
import { u as z } from "./useRenderElement.js";
import { c as A, f as d, s as m } from "./_shared.js";
import { t as E } from "./useRender.js";
import * as l from "react";
import T from "react";
import { createRoot as k } from "react-dom/client";
import { Fragment as P, jsx as i, jsxs as c } from "react/jsx-runtime";
var p = l.createContext(!1), R = u("group/item flex items-center gap-4 rounded-xl motion-safe:transition-[background-color,transform] motion-safe:duration-150 hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-ring/50 focus-visible:outline-offset-2", {
  variants: {
    variant: {
      default: "",
      outline: "border border-border",
      muted: "bg-muted"
    },
    size: {
      default: "p-4",
      sm: "px-4 py-3"
    }
  },
  defaultVariants: {
    variant: "default",
    size: "default"
  }
}), f = l.forwardRef(({ title: e, description: t, leading: r, trailing: o, variant: a, size: n, className: x, render: y, ...N }, C) => {
  const I = l.useContext(p), w = /* @__PURE__ */ c(P, { children: [
    r && /* @__PURE__ */ i("div", {
      "data-slot": "item-leading",
      className: "shrink-0",
      children: r
    }),
    /* @__PURE__ */ c("div", {
      "data-slot": "item-content",
      className: "flex flex-1 flex-col gap-1 min-w-0",
      children: [/* @__PURE__ */ i("span", {
        className: "text-sm font-medium text-foreground",
        children: e
      }), t && n !== "sm" && /* @__PURE__ */ i("span", {
        className: "text-sm text-muted-foreground",
        children: t
      })]
    }),
    o && /* @__PURE__ */ i("div", {
      "data-slot": "item-trailing",
      className: "shrink-0 motion-safe:transition-transform motion-safe:duration-150 group-hover/item:translate-x-0.5",
      children: o
    })
  ] });
  return E({
    defaultTagName: I ? "li" : "div",
    render: y,
    ref: C,
    props: z({
      className: d(R({
        variant: a,
        size: n
      }), x),
      children: w
    }, N),
    state: { slot: "item" }
  });
});
f.displayName = "Item";
function h({ src: e, fallback: t, size: r = "md" }) {
  return /* @__PURE__ */ i("div", {
    "data-slot": "item-avatar",
    children: /* @__PURE__ */ i(j, {
      src: e,
      fallback: t,
      size: r
    })
  });
}
h.displayName = "Item.Avatar";
var V = {
  default: "bg-muted text-muted-foreground",
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  error: "bg-destructive/10 text-destructive"
};
function g({ icon: e, color: t = "default" }) {
  return /* @__PURE__ */ i("div", {
    "data-slot": "item-icon",
    "aria-hidden": "true",
    className: d("flex items-center justify-center size-10 rounded-xl motion-safe:transition-transform motion-safe:duration-150 group-hover/item:scale-105", V[t]),
    children: /* @__PURE__ */ i("div", {
      className: "[&>svg]:size-5",
      children: e
    })
  });
}
g.displayName = "Item.Icon";
function v({ src: e, alt: t }) {
  return /* @__PURE__ */ i("div", {
    "data-slot": "item-image",
    className: "size-10 overflow-hidden rounded-lg shrink-0",
    children: /* @__PURE__ */ i("img", {
      src: e,
      alt: t,
      loading: "lazy",
      className: "size-full object-cover motion-safe:transition-transform motion-safe:duration-200 group-hover/item:scale-110"
    })
  });
}
v.displayName = "Item.Image";
var G = u("flex flex-col", {
  variants: {
    variant: {
      default: "",
      outline: "border border-border rounded-xl overflow-hidden"
    },
    divider: {
      none: "",
      line: "divide-y divide-border"
    }
  },
  defaultVariants: {
    variant: "default",
    divider: "none"
  }
}), b = l.forwardRef(({ children: e, variant: t, divider: r, className: o, ...a }, n) => /* @__PURE__ */ i(p.Provider, {
  value: !0,
  children: /* @__PURE__ */ i("ul", {
    ref: n,
    "data-slot": "item-group",
    className: d(G({
      variant: t,
      divider: r
    }), o),
    ...a,
    children: e
  })
}));
b.displayName = "Item.Group";
var O = Object.assign(f, {
  Avatar: h,
  Icon: g,
  Image: v,
  Group: b
}), s = {
  variant: "string",
  size: "string",
  title: "string",
  description: "string",
  leading: "json",
  trailing: "json",
  render: "json",
  className: "string"
}, _ = class extends HTMLElement {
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
    this.appendChild(t), this._root = k(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(s).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = s[e] || "string";
    this._props[e] = A(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = s[e] || "string";
    return m(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [r, o] of Object.entries(s)) if (r in this._props) e[r] = this._props[r];
    else {
      const a = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = m(this.getAttribute(a), o);
    }
    const t = T.createElement(O, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(s)) Object.defineProperty(_.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-item") && customElements.define("hf-item", _);
export {
  _ as ItemWC,
  _ as default
};

//# sourceMappingURL=hf-item.js.map