import { c as m, f as a, s as n } from "./_shared.js";
import * as s from "react";
import d from "react";
import { createRoot as b } from "react-dom/client";
import { jsx as o } from "react/jsx-runtime";
var c = s.forwardRef(({ className: e, disableOverflow: r, ...t }, l) => /* @__PURE__ */ o("div", {
  "data-slot": "table-container",
  className: a("relative w-full", !r && "overflow-x-auto"),
  children: /* @__PURE__ */ o("table", {
    ref: l,
    "data-slot": "table",
    className: a("w-full caption-bottom text-sm", e),
    ...t
  })
}));
c.displayName = "Table";
var f = s.forwardRef(({ className: e, ...r }, t) => /* @__PURE__ */ o("thead", {
  ref: t,
  "data-slot": "table-header",
  className: a("[&_tr]:border-b", e),
  ...r
}));
f.displayName = "TableHeader";
var u = s.forwardRef(({ className: e, ...r }, t) => /* @__PURE__ */ o("tbody", {
  ref: t,
  "data-slot": "table-body",
  className: a("[&_tr:last-child]:border-0", e),
  ...r
}));
u.displayName = "TableBody";
var _ = s.forwardRef(({ className: e, ...r }, t) => /* @__PURE__ */ o("tfoot", {
  ref: t,
  "data-slot": "table-footer",
  className: a("bg-muted/50 border-t font-medium [&>tr]:last:border-b-0", e),
  ...r
}));
_.displayName = "TableFooter";
var y = s.forwardRef(({ className: e, ...r }, t) => /* @__PURE__ */ o("tr", {
  ref: t,
  "data-slot": "table-row",
  className: a("hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors duration-200 ease-[var(--ease-smooth)] motion-reduce:transition-none", e),
  ...r
}));
y.displayName = "TableRow";
var C = s.forwardRef(({ className: e, ...r }, t) => /* @__PURE__ */ o("th", {
  ref: t,
  "data-slot": "table-head",
  className: a("text-foreground h-10 px-2 text-start align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pe-0", e),
  ...r
}));
C.displayName = "TableHead";
var T = s.forwardRef(({ className: e, ...r }, t) => /* @__PURE__ */ o("td", {
  ref: t,
  "data-slot": "table-cell",
  className: a("p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pe-0", e),
  ...r
}));
T.displayName = "TableCell";
var w = s.forwardRef(({ className: e, ...r }, t) => /* @__PURE__ */ o("caption", {
  ref: t,
  "data-slot": "table-caption",
  className: a("text-muted-foreground mt-4 text-sm", e),
  ...r
}));
w.displayName = "TableCaption";
var i = { disableOverflow: "boolean" }, p = class extends HTMLElement {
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
    this.appendChild(r), this._root = b(r), this._render();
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
    this._props[e] = m(r, t), this._render();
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
      const h = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = n(this.getAttribute(h), l);
    }
    const r = d.createElement(c, {
      ...e,
      _hostElement: this
    }, d.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const e of Object.keys(i)) Object.defineProperty(p.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-table") && customElements.define("hf-table", p);
export {
  p as TableWC,
  p as default
};

//# sourceMappingURL=hf-table.js.map