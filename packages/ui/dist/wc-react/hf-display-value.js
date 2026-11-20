import { t as V } from "./circle-question-mark.js";
import { t as D } from "./Avatar.js";
import { c as L, f as c, s as v } from "./_shared.js";
import { t as $ } from "./Badge.js";
import { t as q } from "./Tag.js";
import { t as O } from "./Tooltip.js";
import * as R from "react";
import N from "react";
import { createRoot as P } from "react-dom/client";
import { jsx as r, jsxs as i } from "react/jsx-runtime";
function Z(e) {
  return e.id ?? `${e.label}:${e.avatarAlt ?? "no-avatar"}`;
}
function H({ label: e, helpIcon: a, helpTooltip: t }) {
  return e ? /* @__PURE__ */ i("div", {
    className: "flex items-center gap-0.5",
    children: [/* @__PURE__ */ r("span", {
      className: "text-sm font-medium leading-5 text-secondary-foreground dark:text-text-quaternary",
      children: e
    }), a && /* @__PURE__ */ r(O, {
      trigger: /* @__PURE__ */ r("button", {
        type: "button",
        className: "text-muted-foreground hover:text-text-quaternary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full transition-colors duration-200 ease-smooth motion-reduce:transition-none",
        "aria-label": t || `Help for ${e}`,
        children: /* @__PURE__ */ r(V, { className: "size-4" })
      }),
      content: t || e
    })]
  }) : null;
}
function M({ hint: e }) {
  return e ? /* @__PURE__ */ r("p", {
    className: "text-sm font-normal leading-5 text-muted-foreground dark:text-muted-foreground w-full",
    children: e
  }) : null;
}
function W({ type: e, icon: a, value: t, children: n, leadingText: o, trailingText: f, displayPaddingY: l, linkHref: m, tags: s, avatarProps: u, avatarSupportingText: h, badgeProps: g, badgeLabel: x }) {
  switch (e) {
    case "icon-leading":
      return /* @__PURE__ */ i("div", {
        className: "flex items-center gap-2 flex-1 min-w-0",
        children: [a && /* @__PURE__ */ r("span", {
          className: "shrink-0 text-text-quaternary [&>svg]:size-5",
          children: a
        }), /* @__PURE__ */ r("span", {
          className: "text-base font-normal leading-6 text-foreground dark:text-foreground truncate",
          children: t ?? n
        })]
      });
    case "leading-text":
      return /* @__PURE__ */ i("div", {
        className: "flex items-start w-full",
        children: [o && /* @__PURE__ */ r("div", {
          className: c("flex items-center gap-1 overflow-hidden", l),
          children: /* @__PURE__ */ r("span", {
            className: "text-base font-normal leading-6 text-secondary-foreground dark:text-text-quaternary whitespace-nowrap",
            children: o
          })
        }), /* @__PURE__ */ r("div", {
          className: c("flex-1 flex items-center gap-2 min-w-0", l, "ps-3"),
          children: /* @__PURE__ */ r("span", {
            className: "text-base font-normal leading-6 text-foreground dark:text-foreground truncate",
            children: t ?? n
          })
        })]
      });
    case "trailing-text":
      return /* @__PURE__ */ i("div", {
        className: "flex items-start w-full",
        children: [/* @__PURE__ */ r("div", {
          className: c("flex-1 flex items-center gap-2 min-w-0", l),
          children: /* @__PURE__ */ r("span", {
            className: "text-base font-normal leading-6 text-foreground dark:text-foreground truncate",
            children: t ?? n
          })
        }), f && /* @__PURE__ */ r("div", {
          className: c("flex items-center gap-1 overflow-hidden px-3", l),
          children: /* @__PURE__ */ r("span", {
            className: "text-base font-normal leading-6 text-secondary-foreground dark:text-text-quaternary whitespace-nowrap",
            children: f
          })
        })]
      });
    case "link":
      return /* @__PURE__ */ r("div", {
        className: "flex items-center gap-2 flex-1 min-w-0",
        children: m ? /* @__PURE__ */ r("a", {
          href: m,
          className: "text-sm font-normal leading-5 text-primary hover:text-primary dark:text-primary dark:hover:text-primary truncate transition-colors duration-200 ease-smooth motion-reduce:transition-none hover:underline",
          target: "_blank",
          rel: "noopener noreferrer",
          children: t ?? n ?? m
        }) : /* @__PURE__ */ r("span", {
          className: "text-sm font-normal leading-5 text-primary dark:text-primary truncate",
          children: t ?? n
        })
      });
    case "tags":
      return /* @__PURE__ */ i("div", {
        className: "flex items-center gap-1.5 flex-wrap",
        children: [s?.map((d) => /* @__PURE__ */ r(q, {
          size: "md",
          avatar: d.avatar,
          ...d,
          children: d.label
        }, Z(d))), n]
      });
    case "avatar":
      return /* @__PURE__ */ i("div", {
        className: "flex items-center gap-2",
        children: [/* @__PURE__ */ r(D, {
          size: "lg",
          ...u
        }), /* @__PURE__ */ i("div", {
          className: "flex flex-col",
          children: [/* @__PURE__ */ r("span", {
            className: "text-sm font-semibold leading-5 text-foreground dark:text-foreground",
            children: t ?? n ?? u?.fallback
          }), h && /* @__PURE__ */ r("span", {
            className: "text-sm font-normal leading-5 text-muted-foreground dark:text-muted-foreground",
            children: h
          })]
        })]
      });
    case "badge":
      return /* @__PURE__ */ r("div", {
        className: "flex items-center gap-2 flex-1 min-w-0",
        children: /* @__PURE__ */ r($, {
          variant: "dot",
          color: "success",
          ...g,
          children: x ?? t ?? n
        })
      });
    default:
      return /* @__PURE__ */ r("div", {
        className: "flex items-center gap-2 flex-1 min-w-0",
        children: /* @__PURE__ */ r("span", {
          className: "text-base font-normal leading-6 text-foreground dark:text-foreground truncate",
          children: t ?? n ?? /* @__PURE__ */ r("span", {
            className: "text-muted-foreground dark:text-text-quaternary italic",
            children: "—"
          })
        })
      });
  }
}
var _ = R.forwardRef(({ className: e, label: a, value: t, hint: n, helpIcon: o = !1, helpTooltip: f, icon: l, size: m = "sm", type: s = "default", rtl: u = !1, leadingText: h, trailingText: g, linkHref: x, avatarProps: d, avatarSupportingText: w, badgeProps: C, badgeLabel: k, tags: T, children: E, ...j }, z) => {
  const A = u, y = m === "md" ? "py-2.5" : "py-2";
  return /* @__PURE__ */ i("div", {
    ref: z,
    "data-slot": "display-value",
    dir: A ? "rtl" : void 0,
    className: c("flex flex-col gap-1.5", s === "tags" || s === "avatar" || s === "badge" ? "w-[400px]" : "w-[320px]", e),
    ...j,
    children: [
      /* @__PURE__ */ r(H, {
        label: a,
        helpIcon: o,
        helpTooltip: f
      }),
      /* @__PURE__ */ r("div", {
        "data-slot": "display-value-content",
        className: c("flex items-center gap-2 w-full rounded-md", s !== "leading-text" && s !== "trailing-text" && y),
        children: /* @__PURE__ */ r(W, {
          type: s,
          icon: l,
          value: t,
          leadingText: h,
          trailingText: g,
          displayPaddingY: y,
          linkHref: x,
          tags: T,
          avatarProps: d,
          avatarSupportingText: w,
          badgeProps: C,
          badgeLabel: k,
          children: E
        })
      }),
      /* @__PURE__ */ r(M, { hint: n })
    ]
  });
});
_.displayName = "DisplayValue";
var p = {
  label: "string",
  value: "json",
  hint: "string",
  helpIcon: "boolean",
  helpTooltip: "string",
  icon: "json",
  size: "string",
  type: "string",
  rtl: "boolean",
  leadingText: "string",
  trailingText: "string",
  linkHref: "string",
  avatarProps: "json",
  avatarSupportingText: "string",
  badgeProps: "json",
  badgeLabel: "string",
  tags: "json"
}, b = class extends HTMLElement {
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
    const a = document.createElement("div");
    for (a.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((t) => this._childrenContainer.appendChild(t)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(a), this._root = P(a), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, a, t) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(p).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, a) {
    const t = p[e] || "string";
    this._props[e] = L(a, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const a = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = p[e] || "string";
    return v(this.getAttribute(a), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, n] of Object.entries(p)) if (t in this._props) e[t] = this._props[t];
    else {
      const o = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = v(this.getAttribute(o), n);
    }
    const a = N.createElement(_, {
      ...e,
      _hostElement: this
    }, N.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(a);
  }
};
for (const e of Object.keys(p)) Object.defineProperty(b.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(a) {
    this._setProp(e, a);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-display-value") && customElements.define("hf-display-value", b);
export {
  b as DisplayValueWC,
  b as default
};

//# sourceMappingURL=hf-display-value.js.map