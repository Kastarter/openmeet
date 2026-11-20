import { a as p } from "./rolldown-runtime.js";
import { i as c, n as h } from "./vendor/react.js";
import { c as u, s } from "./_shared.js";
import { t as d } from "./AIContainer.js";
var i = /* @__PURE__ */ p(c(), 1), m = h();
function _(e) {
  return { onMinimize: (t) => {
    e.dispatchEvent(new CustomEvent("minimize", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function f(e) {
  const { _hostElement: t, ...r } = e, n = i.useMemo(() => t ? _(t) : {}, [t]);
  return i.createElement(d, {
    ...r,
    ...n
  });
}
var o = {
  messages: "json",
  inputProps: "json",
  showMinimize: "boolean",
  emptyContent: "json",
  showScrollButton: "boolean",
  scrollThreshold: "number",
  autoScrollOnNewMessage: "boolean",
  autoScrollKey: "string",
  showTopFade: "boolean",
  className: "string",
  messageAreaClassName: "string"
}, a = class extends HTMLElement {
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
    for (const r of Array.from(this.childNodes))
      r.nodeType === Node.TEXT_NODE && !r.textContent?.trim() || e.push(r);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((r) => this._childrenContainer.appendChild(r)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = (0, m.createRoot)(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(o).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = o[e] || "string";
    this._props[e] = u(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = o[e] || "string";
    return s(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [r, n] of Object.entries(o)) if (r in this._props) e[r] = this._props[r];
    else {
      const l = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = s(this.getAttribute(l), n);
    }
    const t = i.createElement(f, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(o)) Object.defineProperty(a.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-container") && customElements.define("hf-ai-container", a);
export {
  a as AIContainerWC,
  a as default
};

//# sourceMappingURL=hf-ai-container.js.map