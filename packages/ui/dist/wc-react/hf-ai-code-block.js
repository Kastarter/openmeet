import { c as l, s as i } from "./_shared.js";
import { n as c } from "./AICodeBlock.js";
import p from "react";
import { createRoot as h } from "react-dom/client";
var o = {
  size: "string",
  code: "string",
  language: "string",
  fileName: "string",
  showHeader: "boolean",
  showCopyButton: "boolean",
  showLineNumbers: "boolean",
  startLineNumber: "number",
  highlightedCode: "string",
  className: "string",
  headerActions: "json"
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
    const e = [];
    for (const t of Array.from(this.childNodes))
      t.nodeType === Node.TEXT_NODE && !t.textContent?.trim() || e.push(t);
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((t) => this._childrenContainer.appendChild(t)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = h(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, r, t) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(o).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, r) {
    const t = o[e] || "string";
    this._props[e] = l(r, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = o[e] || "string";
    return i(this.getAttribute(r), t);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [t, n] of Object.entries(o)) if (t in this._props) e[t] = this._props[t];
    else {
      const a = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = i(this.getAttribute(a), n);
    }
    const r = p.createElement(c, {
      ...e,
      _hostElement: this
    });
    this._root.render(r);
  }
};
for (const e of Object.keys(o)) Object.defineProperty(s.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-code-block") && customElements.define("hf-ai-code-block", s);
export {
  s as AICodeBlockWC,
  s as default
};

//# sourceMappingURL=hf-ai-code-block.js.map