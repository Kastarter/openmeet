import { a as l } from "./rolldown-runtime.js";
import { i as c, n as p } from "./vendor/react.js";
import { c as h, s } from "./_shared.js";
import { n as d } from "./AIAsciiDiagram.js";
var _ = /* @__PURE__ */ l(c(), 1), m = p(), r = {
  scaleMode: "string",
  content: "string",
  mode: "string",
  caption: "string",
  className: "string",
  ariaLabel: "string"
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
    const i = document.createElement("div");
    for (i.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", t.forEach((e) => this._childrenContainer.appendChild(e)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(i), this._root = (0, m.createRoot)(i), this._render();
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
    this._props[t] = h(i, e), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const i = t.replace(/([A-Z])/g, "-$1").toLowerCase(), e = r[t] || "string";
    return s(this.getAttribute(i), e);
  }
  _render() {
    if (!this._root) return;
    const t = {};
    for (const [e, n] of Object.entries(r)) if (e in this._props) t[e] = this._props[e];
    else {
      const a = e.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[e] = s(this.getAttribute(a), n);
    }
    const i = _.createElement(d, {
      ...t,
      _hostElement: this
    });
    this._root.render(i);
  }
};
for (const t of Object.keys(r)) Object.defineProperty(o.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(i) {
    this._setProp(t, i);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-ascii-diagram") && customElements.define("hf-ai-ascii-diagram", o);
export {
  o as AIAsciiDiagramWC,
  o as default
};

//# sourceMappingURL=hf-ai-ascii-diagram.js.map