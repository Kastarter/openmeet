import { c as p, s as o } from "./_shared.js";
import { t as l } from "./AITypingIndicator.js";
import c from "react";
import { createRoot as d } from "react-dom/client";
var r = {
  size: "string",
  color: "string",
  speed: "number",
  className: "string"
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
    this.appendChild(i), this._root = d(i), this._render();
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
    this._props[t] = p(i, e), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const i = t.replace(/([A-Z])/g, "-$1").toLowerCase(), e = r[t] || "string";
    return o(this.getAttribute(i), e);
  }
  _render() {
    if (!this._root) return;
    const t = {};
    for (const [e, n] of Object.entries(r)) if (e in this._props) t[e] = this._props[e];
    else {
      const a = e.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[e] = o(this.getAttribute(a), n);
    }
    const i = c.createElement(l, {
      ...t,
      _hostElement: this
    });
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
typeof customElements < "u" && !customElements.get("hf-ai-typing-indicator") && customElements.define("hf-ai-typing-indicator", s);
export {
  s as AITypingIndicatorWC,
  s as default
};

//# sourceMappingURL=hf-ai-typing-indicator.js.map