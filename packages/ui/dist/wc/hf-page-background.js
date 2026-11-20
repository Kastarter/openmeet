import { a as d } from "./rolldown-runtime.js";
import { i as h, n as u, t as m } from "./vendor/react.js";
import { n as _ } from "./utils.js";
import { c as g, s as a } from "./_shared.js";
var i = m();
function f() {
  return /* @__PURE__ */ (0, i.jsxs)("g", {
    className: "stroke-border",
    strokeWidth: "1",
    children: [Array.from({ length: 17 }).map((e, t) => /* @__PURE__ */ (0, i.jsx)("line", {
      x1: t * 48,
      y1: "0",
      x2: t * 48,
      y2: "768"
    }, `v-${t}`)), Array.from({ length: 17 }).map((e, t) => /* @__PURE__ */ (0, i.jsx)("line", {
      x1: "0",
      y1: t * 48,
      x2: "768",
      y2: t * 48
    }, `h-${t}`))]
  });
}
function y() {
  return /* @__PURE__ */ (0, i.jsx)("g", {
    className: "stroke-border",
    strokeWidth: "1",
    fill: "none",
    children: [
      48,
      96,
      144,
      192,
      240,
      288,
      336,
      384
    ].map((e) => /* @__PURE__ */ (0, i.jsx)("circle", {
      cx: "384",
      cy: "384",
      r: e
    }, e))
  });
}
var l = "radial-gradient(circle at center, black 0%, transparent 70%)";
function c({ pattern: e, offset: t = "top", className: r }) {
  const s = t === "icon-center", o = s ? void 0 : t === "top" ? -260 : t === "center" ? -384 : t;
  return /* @__PURE__ */ (0, i.jsx)("div", {
    "data-slot": "page-background",
    className: _("pointer-events-none absolute left-1/2 -translate-x-1/2 size-[768px]", s && "top-1/2 -translate-y-1/2", r),
    style: {
      ...o !== void 0 ? { top: o } : {},
      maskImage: l,
      WebkitMaskImage: l
    },
    "aria-hidden": "true",
    children: /* @__PURE__ */ (0, i.jsx)("svg", {
      className: "absolute inset-0 size-[768px]",
      viewBox: "0 0 768 768",
      fill: "none",
      focusable: "false",
      children: e === "grid" ? /* @__PURE__ */ (0, i.jsx)(f, {}) : /* @__PURE__ */ (0, i.jsx)(y, {})
    })
  });
}
c.displayName = "PageBackground";
var b = /* @__PURE__ */ d(h(), 1), x = u(), n = {
  pattern: "string",
  offset: "string",
  className: "string"
}, p = class extends HTMLElement {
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
    this.appendChild(t), this._root = (0, x.createRoot)(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(n).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = n[e] || "string";
    this._props[e] = g(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = n[e] || "string";
    return a(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [r, s] of Object.entries(n)) if (r in this._props) e[r] = this._props[r];
    else {
      const o = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = a(this.getAttribute(o), s);
    }
    const t = b.createElement(c, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(n)) Object.defineProperty(p.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-page-background") && customElements.define("hf-page-background", p);
export {
  p as PageBackgroundWC,
  p as default
};

//# sourceMappingURL=hf-page-background.js.map