import { a as c } from "./rolldown-runtime.js";
import { i as p, n as u } from "./vendor/react.js";
import { c as h, s } from "./_shared.js";
import { n as d } from "./AIScrollButton.js";
var n = /* @__PURE__ */ c(p(), 1), _ = u();
function m(t) {
  return { onClick: (e) => {
    t.dispatchEvent(new CustomEvent("click", {
      detail: e,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function f(t) {
  const { _hostElement: e, ...r } = t, o = n.useMemo(() => e ? m(e) : {}, [e]);
  return n.createElement(d, {
    ...r,
    ...o
  });
}
var i = {
  variant: "string",
  size: "string",
  position: "string",
  scrollRef: "json",
  containerRef: "json",
  threshold: "number",
  visible: "boolean",
  label: "string",
  unreadCount: "number",
  className: "string"
}, l = class extends HTMLElement {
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
    for (const r of Array.from(this.childNodes))
      r.nodeType === Node.TEXT_NODE && !r.textContent?.trim() || t.push(r);
    const e = document.createElement("div");
    for (e.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", t.forEach((r) => this._childrenContainer.appendChild(r)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(e), this._root = (0, _.createRoot)(e), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, e, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(i).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, e) {
    const r = i[t] || "string";
    this._props[t] = h(e, r), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const e = t.replace(/([A-Z])/g, "-$1").toLowerCase(), r = i[t] || "string";
    return s(this.getAttribute(e), r);
  }
  _render() {
    if (!this._root) return;
    const t = {};
    for (const [r, o] of Object.entries(i)) if (r in this._props) t[r] = this._props[r];
    else {
      const a = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[r] = s(this.getAttribute(a), o);
    }
    const e = n.createElement(f, {
      ...t,
      _hostElement: this
    });
    this._root.render(e);
  }
};
for (const t of Object.keys(i)) Object.defineProperty(l.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(e) {
    this._setProp(t, e);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-scroll-button") && customElements.define("hf-ai-scroll-button", l);
export {
  l as AIScrollButtonWC,
  l as default
};

//# sourceMappingURL=hf-ai-scroll-button.js.map