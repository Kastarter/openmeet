import { a as c } from "./rolldown-runtime.js";
import { i as p, n as h } from "./vendor/react.js";
import { c as d, s as o } from "./_shared.js";
import { t as _ } from "./LoadingIndicator.js";
var n = /* @__PURE__ */ c(p(), 1), u = h(), i = {
  size: "string",
  variant: "string",
  showText: "boolean",
  text: "string",
  color: "string",
  trackColor: "string"
}, s = class extends HTMLElement {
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
    this.appendChild(r), this._root = (0, u.createRoot)(r), this._render();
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
    this._props[t] = d(r, e), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const r = t.replace(/([A-Z])/g, "-$1").toLowerCase(), e = i[t] || "string";
    return o(this.getAttribute(r), e);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [e, a] of Object.entries(i)) if (e in this._props) t[e] = this._props[e];
    else {
      const l = e.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[e] = o(this.getAttribute(l), a);
    }
    const r = n.createElement(_, {
      ...t,
      _hostElement: this
    }, n.createElement("span", {
      ref: (e) => {
        e && this._childrenContainer && e.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const t of Object.keys(i)) Object.defineProperty(s.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(r) {
    this._setProp(t, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-loading-indicator") && customElements.define("hf-loading-indicator", s);
export {
  s as LoadingIndicatorWC,
  s as default
};

//# sourceMappingURL=hf-loading-indicator.js.map