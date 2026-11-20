import { a as p } from "./rolldown-runtime.js";
import { i as c, n as d } from "./vendor/react.js";
import { t as h } from "./Button.js";
import { c as _, s as n } from "./_shared.js";
var o = /* @__PURE__ */ p(c(), 1), u = d(), i = {
  size: "string",
  "aria-label": "string",
  "aria-labelledby": "string",
  "aria-describedby": "string",
  "aria-controls": "string",
  "aria-expanded": "boolean",
  "aria-invalid": "boolean",
  "aria-required": "boolean",
  role: "string",
  title: "string",
  disabled: "boolean",
  name: "string",
  type: "string",
  value: "string",
  appearance: "string",
  variant: "string",
  shape: "string",
  loading: "boolean",
  nativeButton: "boolean",
  startIcon: "json",
  endIcon: "json",
  dotIndicator: "boolean",
  dotColor: "string",
  badge: "json",
  iconOnly: "boolean",
  animated: "boolean",
  render: "json"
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
    this._props[t] = _(r, e), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const r = t.replace(/([A-Z])/g, "-$1").toLowerCase(), e = i[t] || "string";
    return n(this.getAttribute(r), e);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [e, a] of Object.entries(i)) if (e in this._props) t[e] = this._props[e];
    else {
      const l = e.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[e] = n(this.getAttribute(l), a);
    }
    const r = o.createElement(h, {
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
typeof customElements < "u" && !customElements.get("hf-button") && customElements.define("hf-button", s);
export {
  s as ButtonWC,
  s as default
};

//# sourceMappingURL=hf-button.js.map