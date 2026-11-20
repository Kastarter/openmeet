import { c as p, s as o } from "./_shared.js";
import { t as c } from "./Field.js";
import s from "react";
import { createRoot as h } from "react-dom/client";
var r = {
  layout: "string",
  state: "string",
  disabled: "boolean",
  required: "boolean"
}, n = class extends HTMLElement {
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
    return o(this.getAttribute(i), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, l] of Object.entries(r)) if (t in this._props) e[t] = this._props[t];
    else {
      const a = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = o(this.getAttribute(a), l);
    }
    const i = s.createElement(c, {
      ...e,
      _hostElement: this
    }, s.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(i);
  }
};
for (const e of Object.keys(r)) Object.defineProperty(n.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(i) {
    this._setProp(e, i);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-field") && customElements.define("hf-field", n);
export {
  n as FieldWC,
  n as default
};

//# sourceMappingURL=hf-field.js.map