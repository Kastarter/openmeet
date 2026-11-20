import { a as l } from "./rolldown-runtime.js";
import { i as p, n as c } from "./vendor/react.js";
import { t as h } from "./Avatar.js";
import { c as d, s } from "./_shared.js";
var _ = /* @__PURE__ */ l(p(), 1), u = c(), i = {
  size: "string",
  shape: "string",
  type: "string",
  ring: "string",
  indicator: "string",
  indicatorPosition: "string",
  softColor: "string",
  src: "string",
  alt: "string",
  fallback: "string",
  icon: "json",
  className: "string"
}, o = class extends HTMLElement {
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
    return s(this.getAttribute(r), e);
  }
  _render() {
    if (!this._root) return;
    const t = {};
    for (const [e, n] of Object.entries(i)) if (e in this._props) t[e] = this._props[e];
    else {
      const a = e.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[e] = s(this.getAttribute(a), n);
    }
    const r = _.createElement(h, {
      ...t,
      _hostElement: this
    });
    this._root.render(r);
  }
};
for (const t of Object.keys(i)) Object.defineProperty(o.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(r) {
    this._setProp(t, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-avatar") && customElements.define("hf-avatar", o);
export {
  o as AvatarWC,
  o as default
};

//# sourceMappingURL=hf-avatar.js.map