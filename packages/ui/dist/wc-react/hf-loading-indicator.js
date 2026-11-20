import { c, s as o } from "./_shared.js";
import { t as p } from "./LoadingIndicator.js";
import n from "react";
import { createRoot as h } from "react-dom/client";
var r = {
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
    const i = document.createElement("div");
    for (i.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", t.forEach((e) => this._childrenContainer.appendChild(e)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(i), this._root = h(i), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, i, e) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(r).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, i) {
    const e = r[t] || "string";
    this._props[t] = c(i, e), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const i = t.replace(/([A-Z])/g, "-$1").toLowerCase(), e = r[t] || "string";
    return o(this.getAttribute(i), e);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [e, a] of Object.entries(r)) if (e in this._props) t[e] = this._props[e];
    else {
      const l = e.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[e] = o(this.getAttribute(l), a);
    }
    const i = n.createElement(p, {
      ...t,
      _hostElement: this
    }, n.createElement("span", {
      ref: (e) => {
        e && this._childrenContainer && e.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(i);
  }
};
for (const t of Object.keys(r)) Object.defineProperty(s.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(i) {
    this._setProp(t, i);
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