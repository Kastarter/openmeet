import { c, f as h, s } from "./_shared.js";
import o from "react";
import { createRoot as d } from "react-dom/client";
import { jsx as _ } from "react/jsx-runtime";
function n({ ratio: t, className: i, ...e }) {
  return /* @__PURE__ */ _("div", {
    "data-slot": "aspect-ratio",
    style: { "--ratio": t },
    className: h("relative aspect-(--ratio)", i),
    ...e
  });
}
n.displayName = "AspectRatio";
var r = {}, a = class extends HTMLElement {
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
    this._props[t] = c(i, e), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const i = t.replace(/([A-Z])/g, "-$1").toLowerCase(), e = r[t] || "string";
    return s(this.getAttribute(i), e);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [e, l] of Object.entries(r)) if (e in this._props) t[e] = this._props[e];
    else {
      const p = e.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[e] = s(this.getAttribute(p), l);
    }
    const i = o.createElement(n, {
      ...t,
      _hostElement: this
    }, o.createElement("span", {
      ref: (e) => {
        e && this._childrenContainer && e.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(i);
  }
};
for (const t of Object.keys(r)) Object.defineProperty(a.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(i) {
    this._setProp(t, i);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-aspect-ratio") && customElements.define("hf-aspect-ratio", a);
export {
  a as AspectRatioWC,
  a as default
};

//# sourceMappingURL=hf-aspect-ratio.js.map