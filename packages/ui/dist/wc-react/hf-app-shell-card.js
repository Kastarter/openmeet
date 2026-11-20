import { t as le } from "./ellipsis-vertical.js";
import { t as ae } from "./maximize-2.js";
import { t as se } from "./minimize-2.js";
import { t as j } from "./Button.js";
import { c as oe, f as n, s as k } from "./_shared.js";
import { t as g } from "./DropdownMenu.js";
import { o as ie, t as ne } from "./AppShellContent.js";
import * as o from "react";
import $ from "react";
import { createRoot as pe } from "react-dom/client";
import { jsx as a, jsxs as _ } from "react/jsx-runtime";
var A = "AppShellCard.Header", I = "AppShellCard.Toolbar", x = "AppShellCard.Actions", S = "AppShellCard.Menu", Y = "AppShellCard.Title";
function T(e) {
  if (!(!e.type || typeof e.type == "string"))
    return e.type.__appShellCardType;
}
function u(e, r) {
  return e.__appShellCardType = r, e;
}
function v(e) {
  return typeof e == "string" || typeof e == "number" ? String(e) : Array.isArray(e) ? e.map(v).join("") : o.isValidElement(e) ? v(e.props.children) : "";
}
function B(e) {
  let r = "";
  return o.Children.forEach(e, (t) => {
    if (!(r || !o.isValidElement(t))) {
      if (T(t) === Y) {
        r = v(t.props.children).trim();
        return;
      }
      r = B(t.props.children);
    }
  }), r;
}
var de = {
  none: "",
  md: "p-4 sm:p-6"
}, ce = {
  none: "shadow-none",
  "2xs": "shadow-2xs",
  xs: "shadow-xs",
  sm: "shadow-sm",
  md: "shadow-md",
  lg: "shadow-lg",
  xl: "shadow-xl",
  "2xl": "shadow-2xl"
}, D = "flex shrink-0 items-center gap-4 overflow-hidden border-b border-border px-4 py-3 sm:gap-6 sm:p-6", Z = o.forwardRef(function({ className: r, bodyPadding: t = "md", elevation: C = "md", bodyClassName: b, bodyAriaLabel: X, inset: q = !1, children: F, ...G }, J) {
  const i = ie(), K = o.useId(), M = o.useRef(null);
  o.useEffect(() => {
    const l = M.current;
    if (!l) return;
    const s = () => {
      const H = l.scrollHeight > l.clientHeight, L = H && l.scrollTop > 0 ? "1" : "0", V = H && l.scrollTop + l.clientHeight < l.scrollHeight - 1 ? "1" : "0";
      l.style.getPropertyValue("--scroll-t") !== L && l.style.setProperty("--scroll-t", L), l.style.getPropertyValue("--scroll-b") !== V && l.style.setProperty("--scroll-b", V);
    };
    l.addEventListener("scroll", s, { passive: !0 });
    const R = new ResizeObserver(s);
    return R.observe(l), s(), () => {
      l.removeEventListener("scroll", s), R.disconnect();
    };
  }, []);
  let d = null, p = null, f = null, c = null;
  const m = [], y = [];
  for (const l of o.Children.toArray(F)) {
    if (!o.isValidElement(l)) {
      y.push(l);
      continue;
    }
    const s = T(l);
    s === A ? p = l : s === I ? d = l : s === x ? f = l : s === S ? c = l : y.push(l);
  }
  if (d) for (const l of o.Children.toArray(d.props.children)) {
    if (!o.isValidElement(l)) {
      m.push(l);
      continue;
    }
    const s = T(l);
    s === A ? p = l : s === x ? f = l : s === S ? c = l : m.push(l);
  }
  const Q = d || p || f || c || m.length > 0 || i?.onExpandedChange, O = p ? B(p) : "", ee = X ?? (O ? `${O} content` : "Card content"), { children: ue, className: te, ...re } = d?.props ?? {};
  return /* @__PURE__ */ _(ne, {
    ref: J,
    "data-slot": "app-shell-card",
    className: n(ce[C], "transition-[margin] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]", q && !i?.expanded ? "mx-5 my-10" : "m-0", r),
    ...G,
    children: [Q && /* @__PURE__ */ _("div", {
      role: "toolbar",
      "aria-label": "Card actions",
      ...re,
      "data-slot": "app-shell-card-toolbar",
      className: n(D, te),
      children: [
        p,
        m,
        f,
        c && /* @__PURE__ */ _(g, { children: [/* @__PURE__ */ a(g.Trigger, { render: /* @__PURE__ */ a(j, {
          appearance: "ghost",
          size: "icon",
          "aria-label": "More options",
          children: /* @__PURE__ */ a(le, { className: "size-5" })
        }) }), /* @__PURE__ */ a(g.Popup, {
          id: `${K}-popup`,
          align: "end",
          sideOffset: 4,
          children: c.props.children
        })] }),
        i?.onExpandedChange && /* @__PURE__ */ a(j, {
          appearance: "ghost",
          size: "icon",
          onClick: () => i.onExpandedChange?.(!i.expanded),
          "aria-label": i.expanded ? "Minimize panel" : "Maximize panel",
          children: /* @__PURE__ */ a("span", {
            className: "delight-fade-in inline-flex",
            children: i.expanded ? /* @__PURE__ */ a(se, { className: "size-5" }) : /* @__PURE__ */ a(ae, { className: "size-5" })
          }, String(i.expanded))
        })
      ]
    }), /* @__PURE__ */ a("section", {
      ref: M,
      "data-slot": "app-shell-card-body",
      "aria-label": ee || "Card content",
      tabIndex: 0,
      className: n("delight-scroll-shadow flex-1 min-h-0 overflow-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-b-[inherit]", de[t], b),
      children: y
    })]
  });
});
Z.displayName = "AppShellCard";
function E({ className: e, children: r, ...t }) {
  return /* @__PURE__ */ a("div", {
    "data-slot": "app-shell-card-toolbar",
    role: "toolbar",
    "aria-label": "Card actions",
    className: n(D, e),
    ...t,
    children: r
  });
}
E.displayName = "AppShellCard.Toolbar";
u(E, I);
function N({ className: e, children: r, ...t }) {
  return /* @__PURE__ */ a("div", {
    "data-slot": "app-shell-card-header",
    className: n("flex min-w-0 flex-1 flex-col justify-center", e),
    ...t,
    children: r
  });
}
N.displayName = "AppShellCard.Header";
u(N, A);
function w({ className: e, children: r, ...t }) {
  return /* @__PURE__ */ a("h3", {
    "data-slot": "app-shell-card-title",
    className: n("text-lg font-semibold leading-7 text-foreground", e),
    ...t,
    children: r
  });
}
w.displayName = "AppShellCard.Title";
u(w, Y);
function W({ className: e, children: r, ...t }) {
  return /* @__PURE__ */ a("p", {
    "data-slot": "app-shell-card-subtitle",
    className: n("text-sm leading-5 text-secondary-foreground", e),
    ...t,
    children: r
  });
}
W.displayName = "AppShellCard.Subtitle";
function P({ className: e, children: r, ...t }) {
  return /* @__PURE__ */ a("div", {
    "data-slot": "app-shell-card-actions",
    className: n("flex shrink-0 items-center gap-2", e),
    ...t,
    children: r
  });
}
P.displayName = "AppShellCard.Actions";
u(P, x);
function z({ children: e }) {
  return e;
}
z.displayName = "AppShellCard.Menu";
u(z, S);
var he = Object.assign(Z, {
  Toolbar: E,
  Header: N,
  Title: w,
  Subtitle: W,
  Actions: P,
  Menu: z
}), h = {
  bodyPadding: "string",
  elevation: "string",
  bodyClassName: "string",
  bodyAriaLabel: "string",
  inset: "boolean"
}, U = class extends HTMLElement {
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
    this.appendChild(r), this._root = pe(r), this._render();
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
    this._props[e] = oe(r, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = h[e] || "string";
    return k(this.getAttribute(r), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, C] of Object.entries(h)) if (t in this._props) e[t] = this._props[t];
    else {
      const b = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = k(this.getAttribute(b), C);
    }
    const r = $.createElement(he, {
      ...e,
      _hostElement: this
    }, $.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const e of Object.keys(h)) Object.defineProperty(U.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-app-shell-card") && customElements.define("hf-app-shell-card", U);
export {
  U as AppShellCardWC,
  U as default
};

//# sourceMappingURL=hf-app-shell-card.js.map