import { a as c } from "./rolldown-runtime.js";
import { i as p, n as h } from "./vendor/react.js";
import { t as d } from "./Badge.js";
import { c as u, s } from "./_shared.js";
var n = /* @__PURE__ */ c(p(), 1), _ = h();
function m(e) {
  return { onClose: (r) => {
    e.dispatchEvent(new CustomEvent("close", {
      detail: r,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function f(e) {
  const { _hostElement: r, ...t } = e, o = n.useMemo(() => r ? m(r) : {}, [r]);
  return n.createElement(d, {
    ...t,
    ...o
  });
}
var i = {
  variant: "string",
  color: "string",
  size: "string",
  shape: "string",
  leadingIcon: "json",
  trailingIcon: "json",
  avatar: "json",
  iconOnly: "boolean",
  closable: "boolean"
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
    this._props[e] = u(r, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = i[e] || "string";
    return s(this.getAttribute(r), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, o] of Object.entries(i)) if (t in this._props) e[t] = this._props[t];
    else {
      const l = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = s(this.getAttribute(l), o);
    }
    const r = n.createElement(f, {
      ...e,
      _hostElement: this
    }, n.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const e of Object.keys(i)) Object.defineProperty(a.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-badge") && customElements.define("hf-badge", a);
export {
  a as BadgeWC,
  a as default
};

//# sourceMappingURL=hf-badge.js.map