import { a as l } from "./rolldown-runtime.js";
import { i as p, n as d } from "./vendor/react.js";
import { c, s as n } from "./_shared.js";
import { t as h } from "./Input2.js";
var u = /* @__PURE__ */ l(p(), 1), _ = d(), i = {
  "aria-label": "string",
  "aria-labelledby": "string",
  "aria-describedby": "string",
  "aria-controls": "string",
  "aria-expanded": "boolean",
  "aria-invalid": "boolean",
  "aria-required": "boolean",
  role: "string",
  title: "string",
  autoComplete: "string",
  autoFocus: "boolean",
  checked: "boolean",
  defaultValue: "string",
  disabled: "boolean",
  max: "string",
  min: "string",
  name: "string",
  pattern: "string",
  placeholder: "string",
  readOnly: "boolean",
  required: "boolean",
  step: "string",
  type: "string",
  value: "string",
  size: "string",
  shape: "string",
  state: "string",
  startIcon: "json",
  endIcon: "json",
  startAddon: "json",
  endAddon: "json",
  hasOutline: "boolean",
  appearance: "string",
  animated: "boolean",
  loading: "boolean"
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
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((t) => this._childrenContainer.appendChild(t)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = (0, _.createRoot)(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, r, t) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(i).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, r) {
    const t = i[e] || "string";
    this._props[e] = c(r, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = i[e] || "string";
    return n(this.getAttribute(r), t);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [t, s] of Object.entries(i)) if (t in this._props) e[t] = this._props[t];
    else {
      const a = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = n(this.getAttribute(a), s);
    }
    const r = u.createElement(h, {
      ...e,
      _hostElement: this
    });
    this._root.render(r);
  }
};
for (const e of Object.keys(i)) Object.defineProperty(o.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-input") && customElements.define("hf-input", o);
export {
  o as InputWC,
  o as default
};

//# sourceMappingURL=hf-input.js.map