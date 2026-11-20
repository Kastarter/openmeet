import { a as A } from "./rolldown-runtime.js";
import { i as q, n as V, t as D } from "./vendor/react.js";
import { t as L } from "./circle-question-mark.js";
import { t as $ } from "./Avatar.js";
import { n as d } from "./utils.js";
import { t as O } from "./Badge.js";
import { c as P, s as _ } from "./_shared.js";
import { t as M } from "./Tag.js";
import { t as R } from "./Tooltip.js";
var g = /* @__PURE__ */ A(q(), 1), e = D();
function Z(t) {
  return t.id ?? `${t.label}:${t.avatarAlt ?? "no-avatar"}`;
}
function H({ label: t, helpIcon: s, helpTooltip: r }) {
  return t ? /* @__PURE__ */ (0, e.jsxs)("div", {
    className: "flex items-center gap-0.5",
    children: [/* @__PURE__ */ (0, e.jsx)("span", {
      className: "text-sm font-medium leading-5 text-secondary-foreground dark:text-text-quaternary",
      children: t
    }), s && /* @__PURE__ */ (0, e.jsx)(R, {
      trigger: /* @__PURE__ */ (0, e.jsx)("button", {
        type: "button",
        className: "text-muted-foreground hover:text-text-quaternary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full transition-colors duration-200 ease-smooth motion-reduce:transition-none",
        "aria-label": r || `Help for ${t}`,
        children: /* @__PURE__ */ (0, e.jsx)(L, { className: "size-4" })
      }),
      content: r || t
    })]
  }) : null;
}
function W({ hint: t }) {
  return t ? /* @__PURE__ */ (0, e.jsx)("p", {
    className: "text-sm font-normal leading-5 text-muted-foreground dark:text-muted-foreground w-full",
    children: t
  }) : null;
}
function B({ type: t, icon: s, value: r, children: a, leadingText: i, trailingText: p, displayPaddingY: o, linkHref: c, tags: n, avatarProps: x, avatarSupportingText: u, badgeProps: f, badgeLabel: h }) {
  switch (t) {
    case "icon-leading":
      return /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex items-center gap-2 flex-1 min-w-0",
        children: [s && /* @__PURE__ */ (0, e.jsx)("span", {
          className: "shrink-0 text-text-quaternary [&>svg]:size-5",
          children: s
        }), /* @__PURE__ */ (0, e.jsx)("span", {
          className: "text-base font-normal leading-6 text-foreground dark:text-foreground truncate",
          children: r ?? a
        })]
      });
    case "leading-text":
      return /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex items-start w-full",
        children: [i && /* @__PURE__ */ (0, e.jsx)("div", {
          className: d("flex items-center gap-1 overflow-hidden", o),
          children: /* @__PURE__ */ (0, e.jsx)("span", {
            className: "text-base font-normal leading-6 text-secondary-foreground dark:text-text-quaternary whitespace-nowrap",
            children: i
          })
        }), /* @__PURE__ */ (0, e.jsx)("div", {
          className: d("flex-1 flex items-center gap-2 min-w-0", o, "ps-3"),
          children: /* @__PURE__ */ (0, e.jsx)("span", {
            className: "text-base font-normal leading-6 text-foreground dark:text-foreground truncate",
            children: r ?? a
          })
        })]
      });
    case "trailing-text":
      return /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex items-start w-full",
        children: [/* @__PURE__ */ (0, e.jsx)("div", {
          className: d("flex-1 flex items-center gap-2 min-w-0", o),
          children: /* @__PURE__ */ (0, e.jsx)("span", {
            className: "text-base font-normal leading-6 text-foreground dark:text-foreground truncate",
            children: r ?? a
          })
        }), p && /* @__PURE__ */ (0, e.jsx)("div", {
          className: d("flex items-center gap-1 overflow-hidden px-3", o),
          children: /* @__PURE__ */ (0, e.jsx)("span", {
            className: "text-base font-normal leading-6 text-secondary-foreground dark:text-text-quaternary whitespace-nowrap",
            children: p
          })
        })]
      });
    case "link":
      return /* @__PURE__ */ (0, e.jsx)("div", {
        className: "flex items-center gap-2 flex-1 min-w-0",
        children: c ? /* @__PURE__ */ (0, e.jsx)("a", {
          href: c,
          className: "text-sm font-normal leading-5 text-primary hover:text-primary dark:text-primary dark:hover:text-primary truncate transition-colors duration-200 ease-smooth motion-reduce:transition-none hover:underline",
          target: "_blank",
          rel: "noopener noreferrer",
          children: r ?? a ?? c
        }) : /* @__PURE__ */ (0, e.jsx)("span", {
          className: "text-sm font-normal leading-5 text-primary dark:text-primary truncate",
          children: r ?? a
        })
      });
    case "tags":
      return /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex items-center gap-1.5 flex-wrap",
        children: [n?.map((l) => /* @__PURE__ */ (0, e.jsx)(M, {
          size: "md",
          avatar: l.avatar,
          ...l,
          children: l.label
        }, Z(l))), a]
      });
    case "avatar":
      return /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex items-center gap-2",
        children: [/* @__PURE__ */ (0, e.jsx)($, {
          size: "lg",
          ...x
        }), /* @__PURE__ */ (0, e.jsxs)("div", {
          className: "flex flex-col",
          children: [/* @__PURE__ */ (0, e.jsx)("span", {
            className: "text-sm font-semibold leading-5 text-foreground dark:text-foreground",
            children: r ?? a ?? x?.fallback
          }), u && /* @__PURE__ */ (0, e.jsx)("span", {
            className: "text-sm font-normal leading-5 text-muted-foreground dark:text-muted-foreground",
            children: u
          })]
        })]
      });
    case "badge":
      return /* @__PURE__ */ (0, e.jsx)("div", {
        className: "flex items-center gap-2 flex-1 min-w-0",
        children: /* @__PURE__ */ (0, e.jsx)(O, {
          variant: "dot",
          color: "success",
          ...f,
          children: h ?? r ?? a
        })
      });
    default:
      return /* @__PURE__ */ (0, e.jsx)("div", {
        className: "flex items-center gap-2 flex-1 min-w-0",
        children: /* @__PURE__ */ (0, e.jsx)("span", {
          className: "text-base font-normal leading-6 text-foreground dark:text-foreground truncate",
          children: r ?? a ?? /* @__PURE__ */ (0, e.jsx)("span", {
            className: "text-muted-foreground dark:text-text-quaternary italic",
            children: "—"
          })
        })
      });
  }
}
var v = g.forwardRef(({ className: t, label: s, value: r, hint: a, helpIcon: i = !1, helpTooltip: p, icon: o, size: c = "sm", type: n = "default", rtl: x = !1, leadingText: u, trailingText: f, linkHref: h, avatarProps: l, avatarSupportingText: N, badgeProps: b, badgeLabel: w, tags: C, children: k, ...E }, T) => {
  const z = x, j = c === "md" ? "py-2.5" : "py-2";
  return /* @__PURE__ */ (0, e.jsxs)("div", {
    ref: T,
    "data-slot": "display-value",
    dir: z ? "rtl" : void 0,
    className: d("flex flex-col gap-1.5", n === "tags" || n === "avatar" || n === "badge" ? "w-[400px]" : "w-[320px]", t),
    ...E,
    children: [
      /* @__PURE__ */ (0, e.jsx)(H, {
        label: s,
        helpIcon: i,
        helpTooltip: p
      }),
      /* @__PURE__ */ (0, e.jsx)("div", {
        "data-slot": "display-value-content",
        className: d("flex items-center gap-2 w-full rounded-md", n !== "leading-text" && n !== "trailing-text" && j),
        children: /* @__PURE__ */ (0, e.jsx)(B, {
          type: n,
          icon: o,
          value: r,
          leadingText: u,
          trailingText: f,
          displayPaddingY: j,
          linkHref: h,
          tags: C,
          avatarProps: l,
          avatarSupportingText: N,
          badgeProps: b,
          badgeLabel: w,
          children: k
        })
      }),
      /* @__PURE__ */ (0, e.jsx)(W, { hint: a })
    ]
  });
});
v.displayName = "DisplayValue";
var I = V(), m = {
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
}, y = class extends HTMLElement {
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
    const s = document.createElement("div");
    for (s.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", t.forEach((r) => this._childrenContainer.appendChild(r)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(s), this._root = (0, I.createRoot)(s), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, s, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(m).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, s) {
    const r = m[t] || "string";
    this._props[t] = P(s, r), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const s = t.replace(/([A-Z])/g, "-$1").toLowerCase(), r = m[t] || "string";
    return _(this.getAttribute(s), r);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [r, a] of Object.entries(m)) if (r in this._props) t[r] = this._props[r];
    else {
      const i = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[r] = _(this.getAttribute(i), a);
    }
    const s = g.createElement(v, {
      ...t,
      _hostElement: this
    }, g.createElement("span", {
      ref: (r) => {
        r && this._childrenContainer && r.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(s);
  }
};
for (const t of Object.keys(m)) Object.defineProperty(y.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(s) {
    this._setProp(t, s);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-display-value") && customElements.define("hf-display-value", y);
export {
  y as DisplayValueWC,
  y as default
};

//# sourceMappingURL=hf-display-value.js.map