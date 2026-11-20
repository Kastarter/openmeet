/* Modified by OpenMeet contributors, 2026: rebrand. See packages/ui/NOTICE. */
import { a as c } from "./rolldown-runtime.js";
import { i as l, n as u } from "./vendor/react.js";
var f = /* @__PURE__ */ c(l(), 1), p = u();
function i(t, e) {
  typeof console < "u" && typeof console.warn == "function" && console.warn("[openmeet-ui wc] Ignoring invalid " + t + " value:", e);
}
function o(t, e) {
  if (t !== null)
    switch (e) {
      case "number": {
        const r = Number(t);
        if (!Number.isFinite(r)) {
          i(e, t);
          return;
        }
        return r;
      }
      case "boolean":
        return t !== "false" && t !== "0";
      case "json":
        try {
          return JSON.parse(t);
        } catch {
          i(e, t);
          return;
        }
      default:
        return t;
    }
}
function h(t, e) {
  if (e === "boolean" && typeof t == "boolean") return t;
  if (e === "number" && typeof t == "number") {
    if (!Number.isFinite(t)) {
      i(e, t);
      return;
    }
    return t;
  }
  if (e === "string" && typeof t == "string" || e === "json" && typeof t == "object" && t !== null) return t;
  if (typeof t == "string") switch (e) {
    case "boolean":
      return t !== "false" && t !== "0" && t !== "";
    case "number": {
      const r = Number(t);
      if (!Number.isFinite(r)) {
        i(e, t);
        return;
      }
      return r;
    }
    case "json":
      try {
        return JSON.parse(t);
      } catch {
        i(e, t);
        return;
      }
    default:
      return t;
  }
  if (e === "number" || e === "json") {
    i(e, t);
    return;
  }
  return t;
}
function d(t) {
  return Array.isArray(t) ? t : [];
}
function g(t) {
  if (t !== void 0)
    return d(t);
}
function a(t) {
  return t.replace(/([A-Z])/g, "-$1").toLowerCase();
}
function _(t) {
  const e = /* @__PURE__ */ new Map();
  for (const r of Array.from(t.children)) {
    const n = r.getAttribute("slot") ?? "", s = e.get(n) ?? [];
    s.push(r), e.set(n, s);
  }
  return e;
}
function y(t) {
  return t ? f.createElement("span", {
    ref: (e) => {
      e && t && e.replaceWith(t);
    },
    style: { display: "contents" }
  }) : null;
}
function m(t) {
  const e = document.createElement("div");
  e.style.display = "contents";
  for (const r of t) e.appendChild(r);
  return e;
}
function w(t, e, r) {
  t.dispatchEvent(new CustomEvent(e, {
    detail: r,
    bubbles: !0,
    composed: !0
  }));
}
var N = class extends HTMLElement {
  _root = null;
  _reactContainer = null;
  _props = {};
  _slotContainers = /* @__PURE__ */ new Map();
  _defaultSlotContainer = null;
  _initialized = !1;
  connectedCallback() {
    setTimeout(() => this._initialize(), 0);
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null, this._reactContainer = null;
  }
  _initialize() {
    if (this._initialized) return;
    this._initialized = !0;
    const t = _(this);
    for (const [e, r] of t) {
      const n = m(r);
      e === "" ? this._defaultSlotContainer = n : this._slotContainers.set(e, n);
    }
    for (; this.firstChild; ) this.removeChild(this.firstChild);
    this._reactContainer = document.createElement("div"), this._reactContainer.style.display = "contents", this.appendChild(this._reactContainer), this._root = (0, p.createRoot)(this._reactContainer), this._render();
  }
  attributeChangedCallback(t, e, r) {
    this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const e = a(t), r = this.propDefs[t] ?? "string";
    return o(this.getAttribute(e), r);
  }
  _setProp(t, e) {
    const r = this.propDefs[t] ?? "string";
    this._props[t] = h(e, r), this._render();
  }
  _readAllProps() {
    const t = {};
    for (const [e, r] of Object.entries(this.propDefs)) if (e in this._props) t[e] = this._props[e];
    else {
      const n = a(e);
      t[e] = o(this.getAttribute(n), r);
    }
    return t;
  }
  _getSlot(t) {
    return this._slotContainers.get(t) ?? null;
  }
  _getDefaultSlot() {
    return this._defaultSlotContainer;
  }
  _render() {
    !this._root || !this._initialized || this._root.render(this._renderReact());
  }
};
function A(t, e) {
  for (const r of Object.keys(e)) Object.defineProperty(t.prototype, r, {
    get() {
      return this._getProp(r);
    },
    set(n) {
      this._setProp(r, n);
    },
    enumerable: !0,
    configurable: !0
  });
}
function E(t, e) {
  typeof customElements < "u" && !customElements.get(t) && customElements.define(t, e);
}
export {
  w as a,
  h as c,
  a as i,
  y as l,
  d as n,
  A as o,
  g as r,
  o as s,
  N as t,
  E as u
};

//# sourceMappingURL=_shared.js.map