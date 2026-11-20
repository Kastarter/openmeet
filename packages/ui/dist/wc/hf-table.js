import { a as h } from "./rolldown-runtime.js";
import { i as m, n as b, t as u } from "./vendor/react.js";
import { n as o } from "./utils.js";
import { c as f, s as n } from "./_shared.js";
var a = /* @__PURE__ */ h(m(), 1), s = u(), d = a.forwardRef(({ className: e, disableOverflow: r, ...t }, l) => /* @__PURE__ */ (0, s.jsx)("div", {
  "data-slot": "table-container",
  className: o("relative w-full", !r && "overflow-x-auto"),
  children: /* @__PURE__ */ (0, s.jsx)("table", {
    ref: l,
    "data-slot": "table",
    className: o("w-full caption-bottom text-sm", e),
    ...t
  })
}));
d.displayName = "Table";
var _ = a.forwardRef(({ className: e, ...r }, t) => /* @__PURE__ */ (0, s.jsx)("thead", {
  ref: t,
  "data-slot": "table-header",
  className: o("[&_tr]:border-b", e),
  ...r
}));
_.displayName = "TableHeader";
var y = a.forwardRef(({ className: e, ...r }, t) => /* @__PURE__ */ (0, s.jsx)("tbody", {
  ref: t,
  "data-slot": "table-body",
  className: o("[&_tr:last-child]:border-0", e),
  ...r
}));
y.displayName = "TableBody";
var C = a.forwardRef(({ className: e, ...r }, t) => /* @__PURE__ */ (0, s.jsx)("tfoot", {
  ref: t,
  "data-slot": "table-footer",
  className: o("bg-muted/50 border-t font-medium [&>tr]:last:border-b-0", e),
  ...r
}));
C.displayName = "TableFooter";
var T = a.forwardRef(({ className: e, ...r }, t) => /* @__PURE__ */ (0, s.jsx)("tr", {
  ref: t,
  "data-slot": "table-row",
  className: o("hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors duration-200 ease-[var(--ease-smooth)] motion-reduce:transition-none", e),
  ...r
}));
T.displayName = "TableRow";
var w = a.forwardRef(({ className: e, ...r }, t) => /* @__PURE__ */ (0, s.jsx)("th", {
  ref: t,
  "data-slot": "table-head",
  className: o("text-foreground h-10 px-2 text-start align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pe-0", e),
  ...r
}));
w.displayName = "TableHead";
var N = a.forwardRef(({ className: e, ...r }, t) => /* @__PURE__ */ (0, s.jsx)("td", {
  ref: t,
  "data-slot": "table-cell",
  className: o("p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pe-0", e),
  ...r
}));
N.displayName = "TableCell";
var v = a.forwardRef(({ className: e, ...r }, t) => /* @__PURE__ */ (0, s.jsx)("caption", {
  ref: t,
  "data-slot": "table-caption",
  className: o("text-muted-foreground mt-4 text-sm", e),
  ...r
}));
v.displayName = "TableCaption";
var x = b(), i = { disableOverflow: "boolean" }, c = class extends HTMLElement {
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
    this.appendChild(r), this._root = (0, x.createRoot)(r), this._render();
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
    this._props[e] = f(r, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = i[e] || "string";
    return n(this.getAttribute(r), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, l] of Object.entries(i)) if (t in this._props) e[t] = this._props[t];
    else {
      const p = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = n(this.getAttribute(p), l);
    }
    const r = a.createElement(d, {
      ...e,
      _hostElement: this
    }, a.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const e of Object.keys(i)) Object.defineProperty(c.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-table") && customElements.define("hf-table", c);
export {
  c as TableWC,
  c as default
};

//# sourceMappingURL=hf-table.js.map