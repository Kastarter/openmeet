import { a as C } from "./rolldown-runtime.js";
import { i as b, n as x, t as y } from "./vendor/react.js";
import { n as a } from "./utils.js";
import { c as v, s as l } from "./_shared.js";
var s = y(), N = {
  none: "",
  md: "py-6 data-[size=sm]:py-4"
}, j = {
  none: "",
  md: "px-6 group-data-[size=sm]/card:px-4"
}, w = {
  default: "shadow-xs",
  glass: "backdrop-blur-[5px] supports-backdrop-filter:backdrop-blur-[5px] shadow-none ring-0",
  "glass-shadow": "backdrop-blur-[5px] supports-backdrop-filter:backdrop-blur-[5px] shadow-[0_2px_12px_rgba(0,0,0,0.04)] ring-0",
  "glass-elevated": "backdrop-blur-[5px] supports-backdrop-filter:backdrop-blur-[5px] shadow-[0_4px_32px_rgba(0,0,0,0.10)] ring-0"
};
function n({ className: t, size: e = "default", padding: r = "md", appearance: o = "default", ...d }) {
  return /* @__PURE__ */ (0, s.jsx)("div", {
    "data-slot": "card",
    "data-size": e,
    "data-appearance": o,
    className: a("ring-foreground/10 bg-card text-card-foreground gap-6 overflow-hidden rounded-xl text-sm ring-1 has-[>img:first-child]:pt-0 data-[size=sm]:gap-4 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl group/card flex flex-col", w[o], N[r], t),
    ...d
  });
}
n.displayName = "Card";
function p({ className: t, ...e }) {
  return /* @__PURE__ */ (0, s.jsx)("div", {
    "data-slot": "card-header",
    className: a("gap-1 rounded-t-xl px-6 group-data-[size=sm]/card:px-4 [.border-b]:pb-6 group-data-[size=sm]/card:[.border-b]:pb-4 group/card-header @container/card-header grid auto-rows-min items-start has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]", t),
    ...e
  });
}
p.displayName = "Card.Header";
function u({ className: t, ...e }) {
  return /* @__PURE__ */ (0, s.jsx)("div", {
    "data-slot": "card-title",
    className: a("text-base leading-normal font-medium group-data-[size=sm]/card:text-sm", t),
    ...e
  });
}
u.displayName = "Card.Title";
function m({ className: t, ...e }) {
  return /* @__PURE__ */ (0, s.jsx)("div", {
    "data-slot": "card-description",
    className: a("text-muted-foreground text-sm", t),
    ...e
  });
}
m.displayName = "Card.Description";
function h({ className: t, ...e }) {
  return /* @__PURE__ */ (0, s.jsx)("div", {
    "data-slot": "card-action",
    className: a("col-start-2 row-span-2 row-start-1 self-start justify-self-end", t),
    ...e
  });
}
h.displayName = "Card.Action";
function f({ className: t, padding: e = "md", ...r }) {
  return /* @__PURE__ */ (0, s.jsx)("div", {
    "data-slot": "card-content",
    className: a(j[e], t),
    ...r
  });
}
f.displayName = "Card.Content";
function _({ className: t, ...e }) {
  return /* @__PURE__ */ (0, s.jsx)("div", {
    "data-slot": "card-footer",
    className: a("rounded-b-xl px-6 group-data-[size=sm]/card:px-4 [.border-t]:pt-6 group-data-[size=sm]/card:[.border-t]:pt-4 flex items-center", t),
    ...e
  });
}
_.displayName = "Card.Footer";
var z = Object.assign(n, {
  Root: n,
  Header: p,
  Title: u,
  Description: m,
  Action: h,
  Content: f,
  Footer: _
}), c = /* @__PURE__ */ C(b(), 1), k = x(), i = {
  size: "string",
  padding: "string",
  appearance: "string"
}, g = class extends HTMLElement {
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
    this.appendChild(e), this._root = (0, k.createRoot)(e), this._render();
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
    this._props[t] = v(e, r), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const e = t.replace(/([A-Z])/g, "-$1").toLowerCase(), r = i[t] || "string";
    return l(this.getAttribute(e), r);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [r, o] of Object.entries(i)) if (r in this._props) t[r] = this._props[r];
    else {
      const d = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[r] = l(this.getAttribute(d), o);
    }
    const e = c.createElement(z, {
      ...t,
      _hostElement: this
    }, c.createElement("span", {
      ref: (r) => {
        r && this._childrenContainer && r.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(e);
  }
};
for (const t of Object.keys(i)) Object.defineProperty(g.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(e) {
    this._setProp(t, e);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-card") && customElements.define("hf-card", g);
export {
  g as CardWC,
  g as default
};

//# sourceMappingURL=hf-card.js.map