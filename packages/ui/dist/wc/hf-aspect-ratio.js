import { a as c } from "./rolldown-runtime.js";
import { i as h, n as d, t as _ } from "./vendor/react.js";
import { n as u } from "./utils.js";
import { c as m, s } from "./_shared.js";
var f = _();
function n({ ratio: t, className: r, ...e }) {
  return /* @__PURE__ */ (0, f.jsx)("div", {
    "data-slot": "aspect-ratio",
    style: { "--ratio": t },
    className: u("relative aspect-(--ratio)", r),
    ...e
  });
}
n.displayName = "AspectRatio";
var o = /* @__PURE__ */ c(h(), 1), C = d(), i = {}, a = class extends HTMLElement {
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
    this.appendChild(r), this._root = (0, C.createRoot)(r), this._render();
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
    this._props[t] = m(r, e), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const r = t.replace(/([A-Z])/g, "-$1").toLowerCase(), e = i[t] || "string";
    return s(this.getAttribute(r), e);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [e, p] of Object.entries(i)) if (e in this._props) t[e] = this._props[e];
    else {
      const l = e.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[e] = s(this.getAttribute(l), p);
    }
    const r = o.createElement(n, {
      ...t,
      _hostElement: this
    }, o.createElement("span", {
      ref: (e) => {
        e && this._childrenContainer && e.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const t of Object.keys(i)) Object.defineProperty(a.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(r) {
    this._setProp(t, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-aspect-ratio") && customElements.define("hf-aspect-ratio", a);
export {
  a as AspectRatioWC,
  a as default
};

//# sourceMappingURL=hf-aspect-ratio.js.map