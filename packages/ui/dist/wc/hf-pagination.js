import { a as l } from "./rolldown-runtime.js";
import { i as c, n as h } from "./vendor/react.js";
import { t as u } from "./Pagination.js";
import { c as d, s as o } from "./_shared.js";
var i = /* @__PURE__ */ l(c(), 1), m = h();
function _(e) {
  return {
    onPageChange: (r) => {
      e.dispatchEvent(new CustomEvent("page-change", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onPerPageChange: (r) => {
      e.dispatchEvent(new CustomEvent("per-page-change", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function g(e) {
  const { _hostElement: r, ...t } = e, s = i.useMemo(() => r ? _(r) : {}, [r]);
  return i.createElement(u, {
    ...t,
    ...s
  });
}
var n = {
  type: "string",
  size: "string",
  variant: "string",
  shape: "string",
  prevNextStyle: "string",
  currentPage: "number",
  totalPages: "number",
  siblingCount: "number",
  showPageNumbers: "boolean",
  previousText: "string",
  nextText: "string",
  itemsPerPage: "number",
  perPageOptions: "json",
  activeColor: "string"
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
    this.appendChild(r), this._root = (0, m.createRoot)(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, r, t) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(n).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, r) {
    const t = n[e] || "string";
    this._props[e] = d(r, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = n[e] || "string";
    return o(this.getAttribute(r), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, s] of Object.entries(n)) if (t in this._props) e[t] = this._props[t];
    else {
      const p = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = o(this.getAttribute(p), s);
    }
    const r = i.createElement(g, {
      ...e,
      _hostElement: this
    }, i.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const e of Object.keys(n)) Object.defineProperty(a.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-pagination") && customElements.define("hf-pagination", a);
export {
  a as PaginationWC,
  a as default
};

//# sourceMappingURL=hf-pagination.js.map