import { t as d } from "./dist.js";
import { c as v, f as s, s as a } from "./_shared.js";
import { t as C } from "./LoadingIndicator.js";
import l from "react";
import { createRoot as k } from "react-dom/client";
import { jsx as c, jsxs as E } from "react/jsx-runtime";
var N = d("relative", {
  variants: { fill: {
    content: "",
    container: "h-full w-full"
  } },
  defaultVariants: { fill: "content" }
}), T = d("absolute inset-0 z-10 flex items-center justify-center transition-opacity duration-200 ease-smooth motion-reduce:transition-none", {
  variants: {
    blur: {
      none: "",
      sm: "supports-backdrop-filter:backdrop-blur-sm",
      md: "supports-backdrop-filter:backdrop-blur-md"
    },
    background: {
      transparent: "",
      light: "bg-card/80",
      solid: "bg-card"
    }
  },
  defaultVariants: {
    blur: "none",
    background: "light"
  }
});
function p({ loading: t = !1, size: r = "md", variant: e = "line-simple", showText: n = !0, text: o, color: u, fill: f, blur: m, background: g, className: _, children: b, ...y }) {
  return /* @__PURE__ */ E("div", {
    className: s(N({ fill: f }), _),
    "aria-busy": t,
    ...y,
    children: [b, t && /* @__PURE__ */ c("div", {
      className: s(T({
        blur: m,
        background: g
      })),
      "data-slot": "loading-overlay",
      children: /* @__PURE__ */ c(C, {
        size: r,
        variant: e,
        showText: n,
        text: o,
        color: u
      })
    })]
  });
}
p.displayName = "LoadingOverlay";
var i = {
  fill: "string",
  blur: "string",
  background: "string",
  loading: "boolean",
  size: "string",
  variant: "string",
  showText: "boolean",
  text: "string",
  color: "string"
}, h = class extends HTMLElement {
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
    for (const e of Array.from(this.childNodes))
      e.nodeType === Node.TEXT_NODE && !e.textContent?.trim() || t.push(e);
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", t.forEach((e) => this._childrenContainer.appendChild(e)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = k(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, r, e) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(i).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, r) {
    const e = i[t] || "string";
    this._props[t] = v(r, e), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const r = t.replace(/([A-Z])/g, "-$1").toLowerCase(), e = i[t] || "string";
    return a(this.getAttribute(r), e);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [e, n] of Object.entries(i)) if (e in this._props) t[e] = this._props[e];
    else {
      const o = e.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[e] = a(this.getAttribute(o), n);
    }
    const r = l.createElement(p, {
      ...t,
      _hostElement: this
    }, l.createElement("span", {
      ref: (e) => {
        e && this._childrenContainer && e.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const t of Object.keys(i)) Object.defineProperty(h.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(r) {
    this._setProp(t, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-loading-overlay") && customElements.define("hf-loading-overlay", h);
export {
  h as LoadingOverlayWC,
  h as default
};

//# sourceMappingURL=hf-loading-overlay.js.map