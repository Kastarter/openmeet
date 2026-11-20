import { a as I } from "./rolldown-runtime.js";
import { i as P, n as V, t as L } from "./vendor/react.js";
import { t as N } from "./dist.js";
import { t as O } from "./circle-alert.js";
import { n as B, t as q } from "./triangle-alert.js";
import { t as v } from "./info.js";
import { t as T } from "./Avatar.js";
import { t as $ } from "./x.js";
import { n as x } from "./utils.js";
import { c as M, s as j } from "./_shared.js";
import { t as W } from "./Progress.js";
var u = /* @__PURE__ */ I(P(), 1), e = L(), Z = N("relative flex gap-4 items-start overflow-hidden p-4 rounded-xl border bg-card shadow-sm", {
  variants: { variant: {
    primary: "",
    success: "",
    warning: "",
    error: "",
    gray: "",
    avatar: "",
    image: "",
    progress: "",
    none: ""
  } },
  defaultVariants: { variant: "primary" }
}), D = N("", {
  variants: { variant: {
    primary: "border-primary text-primary",
    success: "border-success text-success",
    warning: "border-warning text-warning",
    error: "border-destructive text-destructive"
  } },
  defaultVariants: { variant: "primary" }
}), H = ({ variant: s }) => {
  const t = D({ variant: s }), r = {
    primary: v,
    success: B,
    warning: q,
    error: O
  }[s];
  return /* @__PURE__ */ (0, e.jsxs)("div", {
    className: "relative size-5 shrink-0",
    children: [
      /* @__PURE__ */ (0, e.jsx)("div", { className: x("absolute -inset-[45%] rounded-full border-2 opacity-10", t) }),
      /* @__PURE__ */ (0, e.jsx)("div", { className: x("absolute -inset-[20%] rounded-full border-2 opacity-30", t) }),
      /* @__PURE__ */ (0, e.jsx)(r, { className: x("size-5", t) })
    ]
  });
}, m = ({ children: s }) => /* @__PURE__ */ (0, e.jsx)("div", {
  className: "flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card shadow-sm",
  children: /* @__PURE__ */ (0, e.jsx)("div", {
    className: "text-secondary-foreground",
    children: s
  })
}), X = ({ onClick: s }) => /* @__PURE__ */ (0, e.jsx)("button", {
  type: "button",
  onClick: s,
  className: "absolute end-1 top-1 flex size-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-muted-foreground",
  "aria-label": "Close notification",
  children: /* @__PURE__ */ (0, e.jsx)($, { className: "size-5" })
}), h = ({ primaryAction: s, secondaryAction: t, stacked: r = !1 }) => !s && !t ? null : r ? /* @__PURE__ */ (0, e.jsxs)("div", {
  className: "flex flex-col gap-2",
  children: [s && /* @__PURE__ */ (0, e.jsx)("button", {
    type: "button",
    onClick: s.onClick,
    className: "w-full rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    children: s.label
  }), t && /* @__PURE__ */ (0, e.jsx)("button", {
    type: "button",
    onClick: t.onClick,
    className: "w-full rounded-lg border border-border bg-card px-3 py-2 text-sm font-semibold text-secondary-foreground hover:bg-surface-2 transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    children: t.label
  })]
}) : /* @__PURE__ */ (0, e.jsxs)("div", {
  className: "flex items-center gap-3",
  children: [s && /* @__PURE__ */ (0, e.jsx)("button", {
    type: "button",
    onClick: s.onClick,
    className: "min-h-9 py-1.5 text-sm font-semibold text-primary hover:text-primary/80 rounded-sm transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    children: s.label
  }), t && /* @__PURE__ */ (0, e.jsx)("button", {
    type: "button",
    onClick: t.onClick,
    className: "min-h-9 py-1.5 text-sm font-semibold text-secondary-foreground hover:text-foreground rounded-sm transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    children: t.label
  })]
});
function F({ variant: s, icon: t, avatarProps: r, imageSrc: i, imageAlt: o }) {
  switch (s) {
    case "primary":
    case "success":
    case "warning":
    case "error":
      return /* @__PURE__ */ (0, e.jsx)(H, { variant: s });
    case "gray":
      return t ? /* @__PURE__ */ (0, e.jsx)(m, { children: t }) : /* @__PURE__ */ (0, e.jsx)(m, { children: /* @__PURE__ */ (0, e.jsx)(v, { className: "size-5" }) });
    case "avatar":
      return /* @__PURE__ */ (0, e.jsx)("div", {
        className: "relative",
        children: /* @__PURE__ */ (0, e.jsx)(T, {
          size: "md",
          indicator: "online",
          ...r
        })
      });
    case "image":
      return i ? /* @__PURE__ */ (0, e.jsx)("div", {
        className: "size-[72px] shrink-0 overflow-hidden rounded-lg",
        children: /* @__PURE__ */ (0, e.jsx)("img", {
          src: i,
          alt: o || "Notification image",
          loading: "lazy",
          className: "size-full object-cover"
        })
      }) : null;
    case "progress":
      return t ? /* @__PURE__ */ (0, e.jsx)(m, { children: t }) : /* @__PURE__ */ (0, e.jsx)(m, { children: /* @__PURE__ */ (0, e.jsx)(v, { className: "size-5" }) });
    default:
      return null;
  }
}
function R({ variant: s, title: t, supportingText: r, timestamp: i, imageSrc: o, imageAlt: p, progressValue: g, progressLabel: b, primaryAction: n, secondaryAction: a, stackedActions: c }) {
  const l = n || a;
  return s === "progress" ? /* @__PURE__ */ (0, e.jsxs)("div", {
    className: "flex min-w-0 flex-1 flex-col gap-4 pe-10",
    children: [
      /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex flex-col gap-1",
        children: [/* @__PURE__ */ (0, e.jsx)("h3", {
          className: "text-sm font-semibold text-foreground",
          children: t
        }), r && /* @__PURE__ */ (0, e.jsx)("p", {
          className: "text-sm text-secondary-foreground",
          children: r
        })]
      }),
      /* @__PURE__ */ (0, e.jsx)(W, {
        value: g,
        size: "md",
        showValue: !0,
        labelPosition: "inline",
        valueFormat: (f) => b || `${f}%`
      }),
      l && /* @__PURE__ */ (0, e.jsx)(h, {
        primaryAction: n,
        secondaryAction: a,
        stacked: c
      })
    ]
  }) : s === "avatar" ? /* @__PURE__ */ (0, e.jsxs)("div", {
    className: "flex min-w-0 flex-1 flex-col gap-3 pe-10",
    children: [/* @__PURE__ */ (0, e.jsxs)("div", {
      className: "flex flex-col gap-1",
      children: [/* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex items-center gap-2",
        children: [/* @__PURE__ */ (0, e.jsx)("h3", {
          className: "text-sm font-semibold text-foreground",
          children: t
        }), i && /* @__PURE__ */ (0, e.jsx)("span", {
          className: "text-sm text-text-quaternary",
          children: i
        })]
      }), r && /* @__PURE__ */ (0, e.jsx)("p", {
        className: "text-sm text-secondary-foreground",
        children: r
      })]
    }), l && /* @__PURE__ */ (0, e.jsx)(h, {
      primaryAction: n,
      secondaryAction: a,
      stacked: c
    })]
  }) : s === "image" ? /* @__PURE__ */ (0, e.jsxs)("div", {
    className: "flex min-w-0 flex-1 flex-col gap-3 pe-10",
    children: [
      /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex flex-col gap-1",
        children: [/* @__PURE__ */ (0, e.jsx)("h3", {
          className: "text-sm font-semibold text-foreground",
          children: t
        }), r && /* @__PURE__ */ (0, e.jsx)("p", {
          className: "text-sm text-secondary-foreground",
          children: r
        })]
      }),
      o && /* @__PURE__ */ (0, e.jsx)("div", {
        className: "w-full aspect-video overflow-hidden rounded-lg",
        children: /* @__PURE__ */ (0, e.jsx)("img", {
          src: o,
          alt: p || "Notification image",
          loading: "lazy",
          className: "size-full object-cover"
        })
      }),
      l && /* @__PURE__ */ (0, e.jsx)(h, {
        primaryAction: n,
        secondaryAction: a,
        stacked: c
      })
    ]
  }) : /* @__PURE__ */ (0, e.jsxs)("div", {
    className: "flex min-w-0 flex-1 flex-col gap-3 pe-10 pt-0.5",
    children: [/* @__PURE__ */ (0, e.jsxs)("div", {
      className: "flex flex-col gap-1",
      children: [/* @__PURE__ */ (0, e.jsx)("h3", {
        className: "text-sm font-semibold text-foreground",
        children: t
      }), r && /* @__PURE__ */ (0, e.jsx)("p", {
        className: "text-sm text-secondary-foreground",
        children: r
      })]
    }), l && /* @__PURE__ */ (0, e.jsx)(h, {
      primaryAction: n,
      secondaryAction: a
    })]
  });
}
var _ = u.memo(function({ variant: t = "primary", title: r, supportingText: i, showCloseButton: o = !0, onClose: p, primaryAction: g, secondaryAction: b, icon: n, avatarProps: a, timestamp: c, imageSrc: l, imageAlt: f, progressValue: C = 0, progressLabel: w, stackedActions: k = !1, className: z, ...E }) {
  return /* @__PURE__ */ (0, e.jsxs)("article", {
    "data-slot": "notification-item",
    className: x(Z({ variant: t }), "transition-shadow duration-200 ease-out hover:shadow-md motion-reduce:transition-none", z),
    ...E,
    children: [
      /* @__PURE__ */ (0, e.jsx)(F, {
        variant: t,
        icon: n,
        avatarProps: a,
        imageSrc: l,
        imageAlt: f
      }),
      /* @__PURE__ */ (0, e.jsx)(R, {
        variant: t,
        title: r,
        supportingText: i,
        timestamp: c,
        imageSrc: l,
        imageAlt: f,
        progressValue: C,
        progressLabel: w,
        primaryAction: g,
        secondaryAction: b,
        stackedActions: k
      }),
      o && /* @__PURE__ */ (0, e.jsx)(X, { onClick: p })
    ]
  });
});
_.displayName = "NotificationItem";
var G = V();
function J(s) {
  return { onClose: (t) => {
    s.dispatchEvent(new CustomEvent("close", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function K(s) {
  const { _hostElement: t, ...r } = s, i = u.useMemo(() => t ? J(t) : {}, [t]);
  return u.createElement(_, {
    ...r,
    ...i
  });
}
var d = {
  variant: "string",
  title: "string",
  supportingText: "string",
  showCloseButton: "boolean",
  primaryAction: "json",
  secondaryAction: "json",
  icon: "json",
  avatarProps: "json",
  timestamp: "string",
  imageSrc: "string",
  imageAlt: "string",
  progressValue: "number",
  progressLabel: "string",
  stackedActions: "boolean"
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
    const s = [];
    for (const r of Array.from(this.childNodes))
      r.nodeType === Node.TEXT_NODE && !r.textContent?.trim() || s.push(r);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", s.forEach((r) => this._childrenContainer.appendChild(r)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = (0, G.createRoot)(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(s, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(d).map((s) => s.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(s, t) {
    const r = d[s] || "string";
    this._props[s] = M(t, r), this._render();
  }
  _getProp(s) {
    if (s in this._props) return this._props[s];
    const t = s.replace(/([A-Z])/g, "-$1").toLowerCase(), r = d[s] || "string";
    return j(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const s = {};
    for (const [r, i] of Object.entries(d)) if (r in this._props) s[r] = this._props[r];
    else {
      const o = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      s[r] = j(this.getAttribute(o), i);
    }
    const t = u.createElement(K, {
      ...s,
      _hostElement: this
    }, u.createElement("span", {
      ref: (r) => {
        r && this._childrenContainer && r.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(t);
  }
};
for (const s of Object.keys(d)) Object.defineProperty(y.prototype, s, {
  get() {
    return this._getProp(s);
  },
  set(t) {
    this._setProp(s, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-notification-item") && customElements.define("hf-notification-item", y);
export {
  y as NotificationItemWC,
  y as default
};

//# sourceMappingURL=hf-notification-item.js.map