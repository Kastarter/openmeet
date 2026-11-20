import { a as te } from "./rolldown-runtime.js";
import { i as re, n as le, t as se } from "./vendor/react.js";
import { t as ae } from "./ellipsis-vertical.js";
import { t as ie } from "./maximize-2.js";
import { t as oe } from "./minimize-2.js";
import { t as V } from "./Button.js";
import { n } from "./utils.js";
import { c as ne, s as R } from "./_shared.js";
import { t as y } from "./DropdownMenu.js";
import { o as pe, t as de } from "./AppShellContent.js";
var i = /* @__PURE__ */ te(re(), 1), s = se(), g = "AppShellCard.Header", k = "AppShellCard.Toolbar", _ = "AppShellCard.Actions", A = "AppShellCard.Menu", I = "AppShellCard.Title";
function S(e) {
  if (!(!e.type || typeof e.type == "string"))
    return e.type.__appShellCardType;
}
function u(e, r) {
  return e.__appShellCardType = r, e;
}
function T(e) {
  return typeof e == "string" || typeof e == "number" ? String(e) : Array.isArray(e) ? e.map(T).join("") : i.isValidElement(e) ? T(e.props.children) : "";
}
function Y(e) {
  let r = "";
  return i.Children.forEach(e, (t) => {
    if (!(r || !i.isValidElement(t))) {
      if (S(t) === I) {
        r = T(t.props.children).trim();
        return;
      }
      r = Y(t.props.children);
    }
  }), r;
}
var ce = {
  none: "",
  md: "p-4 sm:p-6"
}, he = {
  none: "shadow-none",
  "2xs": "shadow-2xs",
  xs: "shadow-xs",
  sm: "shadow-sm",
  md: "shadow-md",
  lg: "shadow-lg",
  xl: "shadow-xl",
  "2xl": "shadow-2xl"
}, $ = "flex shrink-0 items-center gap-4 overflow-hidden border-b border-border px-4 py-3 sm:gap-6 sm:p-6", B = i.forwardRef(function({ className: r, bodyPadding: t = "md", elevation: C = "md", bodyClassName: b, bodyAriaLabel: Z, inset: W = !1, children: U, ...X }, F) {
  const o = pe(), G = i.useId(), P = i.useRef(null);
  i.useEffect(() => {
    const l = P.current;
    if (!l) return;
    const a = () => {
      const O = l.scrollHeight > l.clientHeight, H = O && l.scrollTop > 0 ? "1" : "0", L = O && l.scrollTop + l.clientHeight < l.scrollHeight - 1 ? "1" : "0";
      l.style.getPropertyValue("--scroll-t") !== H && l.style.setProperty("--scroll-t", H), l.style.getPropertyValue("--scroll-b") !== L && l.style.setProperty("--scroll-b", L);
    };
    l.addEventListener("scroll", a, { passive: !0 });
    const M = new ResizeObserver(a);
    return M.observe(l), a(), () => {
      l.removeEventListener("scroll", a), M.disconnect();
    };
  }, []);
  let d = null, p = null, f = null, c = null;
  const m = [], x = [];
  for (const l of i.Children.toArray(U)) {
    if (!i.isValidElement(l)) {
      x.push(l);
      continue;
    }
    const a = S(l);
    a === g ? p = l : a === k ? d = l : a === _ ? f = l : a === A ? c = l : x.push(l);
  }
  if (d) for (const l of i.Children.toArray(d.props.children)) {
    if (!i.isValidElement(l)) {
      m.push(l);
      continue;
    }
    const a = S(l);
    a === g ? p = l : a === _ ? f = l : a === A ? c = l : m.push(l);
  }
  const J = d || p || f || c || m.length > 0 || o?.onExpandedChange, z = p ? Y(p) : "", K = Z ?? (z ? `${z} content` : "Card content"), { children: me, className: Q, ...ee } = d?.props ?? {};
  return /* @__PURE__ */ (0, s.jsxs)(de, {
    ref: F,
    "data-slot": "app-shell-card",
    className: n(he[C], "transition-[margin] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]", W && !o?.expanded ? "mx-5 my-10" : "m-0", r),
    ...X,
    children: [J && /* @__PURE__ */ (0, s.jsxs)("div", {
      role: "toolbar",
      "aria-label": "Card actions",
      ...ee,
      "data-slot": "app-shell-card-toolbar",
      className: n($, Q),
      children: [
        p,
        m,
        f,
        c && /* @__PURE__ */ (0, s.jsxs)(y, { children: [/* @__PURE__ */ (0, s.jsx)(y.Trigger, { render: /* @__PURE__ */ (0, s.jsx)(V, {
          appearance: "ghost",
          size: "icon",
          "aria-label": "More options",
          children: /* @__PURE__ */ (0, s.jsx)(ae, { className: "size-5" })
        }) }), /* @__PURE__ */ (0, s.jsx)(y.Popup, {
          id: `${G}-popup`,
          align: "end",
          sideOffset: 4,
          children: c.props.children
        })] }),
        o?.onExpandedChange && /* @__PURE__ */ (0, s.jsx)(V, {
          appearance: "ghost",
          size: "icon",
          onClick: () => o.onExpandedChange?.(!o.expanded),
          "aria-label": o.expanded ? "Minimize panel" : "Maximize panel",
          children: /* @__PURE__ */ (0, s.jsx)("span", {
            className: "delight-fade-in inline-flex",
            children: o.expanded ? /* @__PURE__ */ (0, s.jsx)(oe, { className: "size-5" }) : /* @__PURE__ */ (0, s.jsx)(ie, { className: "size-5" })
          }, String(o.expanded))
        })
      ]
    }), /* @__PURE__ */ (0, s.jsx)("section", {
      ref: P,
      "data-slot": "app-shell-card-body",
      "aria-label": K || "Card content",
      tabIndex: 0,
      className: n("delight-scroll-shadow flex-1 min-h-0 overflow-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-b-[inherit]", ce[t], b),
      children: x
    })]
  });
});
B.displayName = "AppShellCard";
function v({ className: e, children: r, ...t }) {
  return /* @__PURE__ */ (0, s.jsx)("div", {
    "data-slot": "app-shell-card-toolbar",
    role: "toolbar",
    "aria-label": "Card actions",
    className: n($, e),
    ...t,
    children: r
  });
}
v.displayName = "AppShellCard.Toolbar";
u(v, k);
function E({ className: e, children: r, ...t }) {
  return /* @__PURE__ */ (0, s.jsx)("div", {
    "data-slot": "app-shell-card-header",
    className: n("flex min-w-0 flex-1 flex-col justify-center", e),
    ...t,
    children: r
  });
}
E.displayName = "AppShellCard.Header";
u(E, g);
function N({ className: e, children: r, ...t }) {
  return /* @__PURE__ */ (0, s.jsx)("h3", {
    "data-slot": "app-shell-card-title",
    className: n("text-lg font-semibold leading-7 text-foreground", e),
    ...t,
    children: r
  });
}
N.displayName = "AppShellCard.Title";
u(N, I);
function q({ className: e, children: r, ...t }) {
  return /* @__PURE__ */ (0, s.jsx)("p", {
    "data-slot": "app-shell-card-subtitle",
    className: n("text-sm leading-5 text-secondary-foreground", e),
    ...t,
    children: r
  });
}
q.displayName = "AppShellCard.Subtitle";
function j({ className: e, children: r, ...t }) {
  return /* @__PURE__ */ (0, s.jsx)("div", {
    "data-slot": "app-shell-card-actions",
    className: n("flex shrink-0 items-center gap-2", e),
    ...t,
    children: r
  });
}
j.displayName = "AppShellCard.Actions";
u(j, _);
function w({ children: e }) {
  return e;
}
w.displayName = "AppShellCard.Menu";
u(w, A);
var ue = Object.assign(B, {
  Toolbar: v,
  Header: E,
  Title: N,
  Subtitle: q,
  Actions: j,
  Menu: w
}), fe = le(), h = {
  bodyPadding: "string",
  elevation: "string",
  bodyClassName: "string",
  bodyAriaLabel: "string",
  inset: "boolean"
}, D = class extends HTMLElement {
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
    this.appendChild(r), this._root = (0, fe.createRoot)(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, r, t) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(h).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, r) {
    const t = h[e] || "string";
    this._props[e] = ne(r, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = h[e] || "string";
    return R(this.getAttribute(r), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, C] of Object.entries(h)) if (t in this._props) e[t] = this._props[t];
    else {
      const b = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = R(this.getAttribute(b), C);
    }
    const r = i.createElement(ue, {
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
for (const e of Object.keys(h)) Object.defineProperty(D.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-app-shell-card") && customElements.define("hf-app-shell-card", D);
export {
  D as AppShellCardWC,
  D as default
};

//# sourceMappingURL=hf-app-shell-card.js.map