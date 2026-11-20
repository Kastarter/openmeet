import { a as c } from "./rolldown-runtime.js";
import { i as p, n as h } from "./vendor/react.js";
import { c as d, s } from "./_shared.js";
import { t as u } from "./Progress.js";
var o = /* @__PURE__ */ c(p(), 1), _ = h(), i = {
  type: "string",
  value: "number",
  circular: "boolean",
  segments: "number",
  variant: "string",
  size: "string",
  label: "string",
  subLabel: "string",
  showValue: "boolean",
  labelPosition: "string",
  valueFormat: "json",
  icon: "json",
  avatarSrc: "string",
  avatarFallback: "string",
  strokeWidth: "number",
  color: "string",
  trackColor: "string"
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
    this._props[e] = d(r, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = i[e] || "string";
    return s(this.getAttribute(r), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, a] of Object.entries(i)) if (t in this._props) e[t] = this._props[t];
    else {
      const l = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = s(this.getAttribute(l), a);
    }
    const r = o.createElement(u, {
      ...e,
      _hostElement: this
    }, o.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const e of Object.keys(i)) Object.defineProperty(n.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-progress") && customElements.define("hf-progress", n);
export {
  n as ProgressWC,
  n as default
};

//# sourceMappingURL=hf-progress.js.map