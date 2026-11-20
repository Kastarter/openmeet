import { t as C } from "./dist.js";
import { t as P } from "./circle-alert.js";
import { n as V, t as L } from "./triangle-alert.js";
import { t as N } from "./info.js";
import { t as O } from "./Avatar.js";
import { t as B } from "./x.js";
import { c as $, f as p, s as y } from "./_shared.js";
import { t as T } from "./Progress.js";
import * as R from "react";
import g from "react";
import { createRoot as W } from "react-dom/client";
import { jsx as r, jsxs as i } from "react/jsx-runtime";
var Z = C("relative flex gap-4 items-start overflow-hidden p-4 rounded-xl border bg-card shadow-sm", {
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
}), D = C("", {
  variants: { variant: {
    primary: "border-primary text-primary",
    success: "border-success text-success",
    warning: "border-warning text-warning",
    error: "border-destructive text-destructive"
  } },
  defaultVariants: { variant: "primary" }
}), H = ({ variant: e }) => {
  const t = D({ variant: e }), s = {
    primary: N,
    success: V,
    warning: L,
    error: P
  }[e];
  return /* @__PURE__ */ i("div", {
    className: "relative size-5 shrink-0",
    children: [
      /* @__PURE__ */ r("div", { className: p("absolute -inset-[45%] rounded-full border-2 opacity-10", t) }),
      /* @__PURE__ */ r("div", { className: p("absolute -inset-[20%] rounded-full border-2 opacity-30", t) }),
      /* @__PURE__ */ r(s, { className: p("size-5", t) })
    ]
  });
}, m = ({ children: e }) => /* @__PURE__ */ r("div", {
  className: "flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card shadow-sm",
  children: /* @__PURE__ */ r("div", {
    className: "text-secondary-foreground",
    children: e
  })
}), M = ({ onClick: e }) => /* @__PURE__ */ r("button", {
  type: "button",
  onClick: e,
  className: "absolute end-1 top-1 flex size-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-muted-foreground",
  "aria-label": "Close notification",
  children: /* @__PURE__ */ r(B, { className: "size-5" })
}), h = ({ primaryAction: e, secondaryAction: t, stacked: s = !1 }) => !e && !t ? null : s ? /* @__PURE__ */ i("div", {
  className: "flex flex-col gap-2",
  children: [e && /* @__PURE__ */ r("button", {
    type: "button",
    onClick: e.onClick,
    className: "w-full rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    children: e.label
  }), t && /* @__PURE__ */ r("button", {
    type: "button",
    onClick: t.onClick,
    className: "w-full rounded-lg border border-border bg-card px-3 py-2 text-sm font-semibold text-secondary-foreground hover:bg-surface-2 transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    children: t.label
  })]
}) : /* @__PURE__ */ i("div", {
  className: "flex items-center gap-3",
  children: [e && /* @__PURE__ */ r("button", {
    type: "button",
    onClick: e.onClick,
    className: "min-h-9 py-1.5 text-sm font-semibold text-primary hover:text-primary/80 rounded-sm transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    children: e.label
  }), t && /* @__PURE__ */ r("button", {
    type: "button",
    onClick: t.onClick,
    className: "min-h-9 py-1.5 text-sm font-semibold text-secondary-foreground hover:text-foreground rounded-sm transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    children: t.label
  })]
});
function X({ variant: e, icon: t, avatarProps: s, imageSrc: o, imageAlt: n }) {
  switch (e) {
    case "primary":
    case "success":
    case "warning":
    case "error":
      return /* @__PURE__ */ r(H, { variant: e });
    case "gray":
      return t ? /* @__PURE__ */ r(m, { children: t }) : /* @__PURE__ */ r(m, { children: /* @__PURE__ */ r(N, { className: "size-5" }) });
    case "avatar":
      return /* @__PURE__ */ r("div", {
        className: "relative",
        children: /* @__PURE__ */ r(O, {
          size: "md",
          indicator: "online",
          ...s
        })
      });
    case "image":
      return o ? /* @__PURE__ */ r("div", {
        className: "size-[72px] shrink-0 overflow-hidden rounded-lg",
        children: /* @__PURE__ */ r("img", {
          src: o,
          alt: n || "Notification image",
          loading: "lazy",
          className: "size-full object-cover"
        })
      }) : null;
    case "progress":
      return t ? /* @__PURE__ */ r(m, { children: t }) : /* @__PURE__ */ r(m, { children: /* @__PURE__ */ r(N, { className: "size-5" }) });
    default:
      return null;
  }
}
function q({ variant: e, title: t, supportingText: s, timestamp: o, imageSrc: n, imageAlt: b, progressValue: v, progressLabel: x, primaryAction: a, secondaryAction: l, stackedActions: d }) {
  const c = a || l;
  return e === "progress" ? /* @__PURE__ */ i("div", {
    className: "flex min-w-0 flex-1 flex-col gap-4 pe-10",
    children: [
      /* @__PURE__ */ i("div", {
        className: "flex flex-col gap-1",
        children: [/* @__PURE__ */ r("h3", {
          className: "text-sm font-semibold text-foreground",
          children: t
        }), s && /* @__PURE__ */ r("p", {
          className: "text-sm text-secondary-foreground",
          children: s
        })]
      }),
      /* @__PURE__ */ r(T, {
        value: v,
        size: "md",
        showValue: !0,
        labelPosition: "inline",
        valueFormat: (f) => x || `${f}%`
      }),
      c && /* @__PURE__ */ r(h, {
        primaryAction: a,
        secondaryAction: l,
        stacked: d
      })
    ]
  }) : e === "avatar" ? /* @__PURE__ */ i("div", {
    className: "flex min-w-0 flex-1 flex-col gap-3 pe-10",
    children: [/* @__PURE__ */ i("div", {
      className: "flex flex-col gap-1",
      children: [/* @__PURE__ */ i("div", {
        className: "flex items-center gap-2",
        children: [/* @__PURE__ */ r("h3", {
          className: "text-sm font-semibold text-foreground",
          children: t
        }), o && /* @__PURE__ */ r("span", {
          className: "text-sm text-text-quaternary",
          children: o
        })]
      }), s && /* @__PURE__ */ r("p", {
        className: "text-sm text-secondary-foreground",
        children: s
      })]
    }), c && /* @__PURE__ */ r(h, {
      primaryAction: a,
      secondaryAction: l,
      stacked: d
    })]
  }) : e === "image" ? /* @__PURE__ */ i("div", {
    className: "flex min-w-0 flex-1 flex-col gap-3 pe-10",
    children: [
      /* @__PURE__ */ i("div", {
        className: "flex flex-col gap-1",
        children: [/* @__PURE__ */ r("h3", {
          className: "text-sm font-semibold text-foreground",
          children: t
        }), s && /* @__PURE__ */ r("p", {
          className: "text-sm text-secondary-foreground",
          children: s
        })]
      }),
      n && /* @__PURE__ */ r("div", {
        className: "w-full aspect-video overflow-hidden rounded-lg",
        children: /* @__PURE__ */ r("img", {
          src: n,
          alt: b || "Notification image",
          loading: "lazy",
          className: "size-full object-cover"
        })
      }),
      c && /* @__PURE__ */ r(h, {
        primaryAction: a,
        secondaryAction: l,
        stacked: d
      })
    ]
  }) : /* @__PURE__ */ i("div", {
    className: "flex min-w-0 flex-1 flex-col gap-3 pe-10 pt-0.5",
    children: [/* @__PURE__ */ i("div", {
      className: "flex flex-col gap-1",
      children: [/* @__PURE__ */ r("h3", {
        className: "text-sm font-semibold text-foreground",
        children: t
      }), s && /* @__PURE__ */ r("p", {
        className: "text-sm text-secondary-foreground",
        children: s
      })]
    }), c && /* @__PURE__ */ r(h, {
      primaryAction: a,
      secondaryAction: l
    })]
  });
}
var _ = R.memo(function({ variant: t = "primary", title: s, supportingText: o, showCloseButton: n = !0, onClose: b, primaryAction: v, secondaryAction: x, icon: a, avatarProps: l, timestamp: d, imageSrc: c, imageAlt: f, progressValue: k = 0, progressLabel: z, stackedActions: E = !1, className: j, ...I }) {
  return /* @__PURE__ */ i("article", {
    "data-slot": "notification-item",
    className: p(Z({ variant: t }), "transition-shadow duration-200 ease-out hover:shadow-md motion-reduce:transition-none", j),
    ...I,
    children: [
      /* @__PURE__ */ r(X, {
        variant: t,
        icon: a,
        avatarProps: l,
        imageSrc: c,
        imageAlt: f
      }),
      /* @__PURE__ */ r(q, {
        variant: t,
        title: s,
        supportingText: o,
        timestamp: d,
        imageSrc: c,
        imageAlt: f,
        progressValue: k,
        progressLabel: z,
        primaryAction: v,
        secondaryAction: x,
        stackedActions: E
      }),
      n && /* @__PURE__ */ r(M, { onClick: b })
    ]
  });
});
_.displayName = "NotificationItem";
function F(e) {
  return { onClose: (t) => {
    e.dispatchEvent(new CustomEvent("close", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function G(e) {
  const { _hostElement: t, ...s } = e, o = g.useMemo(() => t ? F(t) : {}, [t]);
  return g.createElement(_, {
    ...s,
    ...o
  });
}
var u = {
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
}, w = class extends HTMLElement {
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
    for (const s of Array.from(this.childNodes))
      s.nodeType === Node.TEXT_NODE && !s.textContent?.trim() || e.push(s);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((s) => this._childrenContainer.appendChild(s)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = W(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, s) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(u).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const s = u[e] || "string";
    this._props[e] = $(t, s), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), s = u[e] || "string";
    return y(this.getAttribute(t), s);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [s, o] of Object.entries(u)) if (s in this._props) e[s] = this._props[s];
    else {
      const n = s.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[s] = y(this.getAttribute(n), o);
    }
    const t = g.createElement(G, {
      ...e,
      _hostElement: this
    }, g.createElement("span", {
      ref: (s) => {
        s && this._childrenContainer && s.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(t);
  }
};
for (const e of Object.keys(u)) Object.defineProperty(w.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-notification-item") && customElements.define("hf-notification-item", w);
export {
  w as NotificationItemWC,
  w as default
};

//# sourceMappingURL=hf-notification-item.js.map