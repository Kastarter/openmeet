import { t as a } from "./FileTypeIcon.js";
import { c as p, s } from "./_shared.js";
import c from "react";
import { createRoot as h } from "react-dom/client";
var r = {
  extension: "string",
  fileType: "string",
  variant: "string",
  size: "string",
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
    const e = [];
    for (const t of Array.from(this.childNodes))
      t.nodeType === Node.TEXT_NODE && !t.textContent?.trim() || e.push(t);
    const i = document.createElement("div");
    for (i.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((t) => this._childrenContainer.appendChild(t)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(i), this._root = h(i), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, i, t) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(r).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, i) {
    const t = r[e] || "string";
    this._props[e] = p(i, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const i = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = r[e] || "string";
    return s(this.getAttribute(i), t);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [t, n] of Object.entries(r)) if (t in this._props) e[t] = this._props[t];
    else {
      const l = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = s(this.getAttribute(l), n);
    }
    const i = c.createElement(a, {
      ...e,
      _hostElement: this
    });
    this._root.render(i);
  }
};
for (const e of Object.keys(r)) Object.defineProperty(o.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(i) {
    this._setProp(e, i);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-file-type-icon") && customElements.define("hf-file-type-icon", o);
export {
  o as FileTypeIconWC,
  o as default
};

//# sourceMappingURL=hf-file-type-icon.js.map