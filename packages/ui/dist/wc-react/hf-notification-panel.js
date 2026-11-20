import { t as w } from "./dist.js";
import { t as j } from "./createLucideIcon.js";
import { t as V } from "./calendar.js";
import { t as $ } from "./clock.js";
import { t as O } from "./settings.js";
import { t as R } from "./Avatar.js";
import { t as T } from "./x.js";
import { t as h } from "./Button.js";
import { c as L, f as d, s as _ } from "./_shared.js";
import { t as I } from "./scroll-area.js";
import { t as y } from "./proxy.js";
import { t as z } from "./use-reduced-motion2.js";
import g, { useMemo as B } from "react";
import { createRoot as W } from "react-dom/client";
import { jsx as i, jsxs as r } from "react/jsx-runtime";
var H = [
  ["path", {
    d: "M10.268 21a2 2 0 0 0 3.464 0",
    key: "vwvbt9"
  }],
  ["path", {
    d: "M22 8c0-2.3-.8-4.3-2-6",
    key: "5bb3ad"
  }],
  ["path", {
    d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",
    key: "11g9vi"
  }],
  ["path", {
    d: "M4 2C2.8 3.7 2 5.7 2 8",
    key: "tap9e0"
  }]
], S = j("bell-ring", H), Z = w("rounded-full shrink-0 bg-primary", {
  variants: { size: {
    sm: "size-2",
    md: "size-2.5"
  } },
  defaultVariants: { size: "sm" }
});
function k(e, t) {
  const a = e.slice(0, t).reduce((n, c) => n + c.text.length, 0), s = e[t];
  return `${a}:${s.highlighted ? "highlight" : "plain"}:${s.text}`;
}
function K(e) {
  return `${e.primary ? "primary" : "secondary"}:${e.label}`;
}
var X = {
  hidden: {
    opacity: 0,
    y: 8
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: [
        0,
        0,
        0.2,
        1
      ]
    }
  }
};
function D({ avatarSrc: e, avatarFallback: t, name: a, time: s, title: n, description: c, unread: v = !0, showOnlineStatus: b = !0, type: m = "message", meetingDate: p, meetingTime: f, actions: u, highlightedSegments: o, onClick: P, className: M }) {
  return /* @__PURE__ */ r(y.li, {
    "data-slot": "notification-panel-item",
    className: d("relative flex gap-3 items-start w-full rounded-lg list-none", "transition-colors duration-150 ease-out hover:bg-accent/50 motion-reduce:transition-none", M),
    variants: X,
    children: [/* @__PURE__ */ i(R, {
      src: e,
      fallback: t || a,
      size: "lg",
      indicator: b ? "online" : void 0,
      className: "shrink-0"
    }), /* @__PURE__ */ r("div", {
      className: "flex-1 min-w-0 flex flex-col gap-3",
      children: [
        /* @__PURE__ */ r("div", {
          className: "flex flex-col gap-1",
          children: [
            /* @__PURE__ */ r("div", {
              className: "flex items-center gap-2 flex-wrap",
              children: [/* @__PURE__ */ i("span", {
                className: "text-sm font-medium text-secondary-foreground",
                children: a
              }), /* @__PURE__ */ i("span", {
                className: "text-xs text-muted-foreground",
                children: s
              })]
            }),
            /* @__PURE__ */ r("div", {
              className: "flex items-center gap-2",
              children: [v && /* @__PURE__ */ i("span", {
                className: d(Z(), "animate-pulse motion-reduce:animate-none"),
                "aria-hidden": "true"
              }), /* @__PURE__ */ i("button", {
                type: "button",
                className: d("text-sm font-bold text-secondary-foreground text-start", "cursor-pointer bg-transparent border-0 p-0", "after:absolute after:inset-0 after:rounded-lg", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:rounded-sm"),
                onClick: P,
                "aria-label": [
                  v && "Unread",
                  m !== "message" && m,
                  "notification:",
                  n
                ].filter(Boolean).join(" "),
                children: n
              })]
            }),
            c && !o && /* @__PURE__ */ i("p", {
              className: "text-sm text-muted-foreground line-clamp-2",
              children: c
            }),
            o && /* @__PURE__ */ i("p", {
              className: "text-sm text-muted-foreground line-clamp-2",
              children: o.map((l, C) => l.highlighted ? /* @__PURE__ */ i("span", {
                className: "font-medium text-primary",
                children: l.text
              }, k(o, C)) : /* @__PURE__ */ i("span", { children: l.text }, k(o, C)))
            })
          ]
        }),
        m === "meeting" && (p || f) && /* @__PURE__ */ r("div", {
          className: "flex items-center gap-1 flex-wrap",
          children: [p && /* @__PURE__ */ r("div", {
            className: "flex items-center gap-2 flex-1 min-w-0",
            children: [/* @__PURE__ */ i(V, { className: "size-5 text-muted-foreground shrink-0" }), /* @__PURE__ */ i("span", {
              className: "text-sm text-muted-foreground truncate",
              children: p
            })]
          }), f && /* @__PURE__ */ r("div", {
            className: "flex items-center gap-2 flex-1 min-w-0",
            children: [/* @__PURE__ */ i($, { className: "size-5 text-muted-foreground shrink-0" }), /* @__PURE__ */ i("span", {
              className: "text-sm text-muted-foreground truncate",
              children: f
            })]
          })]
        }),
        u && u.length > 0 && /* @__PURE__ */ i("div", {
          className: "flex items-center gap-3 relative z-10",
          children: u.map((l) => /* @__PURE__ */ i(h, {
            appearance: "link",
            variant: "primary",
            size: "sm",
            className: d("min-h-11 px-1", l.primary ? "text-primary font-semibold" : "text-secondary-foreground font-semibold"),
            onClick: l.onClick,
            children: l.label
          }, K(l)))
        })
      ]
    })]
  });
}
D.displayName = "NotificationPanelItem";
function U({ title: e, children: t, className: a }) {
  const s = z(), n = B(() => ({ visible: { transition: { staggerChildren: s ? 0 : 0.05 } } }), [s]);
  return /* @__PURE__ */ r("div", {
    "data-slot": "notification-section",
    className: d("flex flex-col gap-4", a),
    children: [/* @__PURE__ */ r("div", {
      className: "flex flex-col gap-3",
      children: [/* @__PURE__ */ i("h3", {
        className: "text-sm font-medium text-secondary-foreground",
        children: e
      }), /* @__PURE__ */ i("div", {
        className: "h-px bg-surface-2",
        "aria-hidden": "true"
      })]
    }), /* @__PURE__ */ i(y.ul, {
      className: "flex flex-col gap-6",
      initial: "hidden",
      animate: "visible",
      variants: n,
      children: t
    })]
  });
}
U.displayName = "NotificationSection";
var N = "min-h-11 px-1 text-primary font-normal", q = w("relative flex flex-col overflow-hidden", {
  variants: { variant: {
    desktop: "bg-muted border border-border rounded-3xl shadow-3xl",
    mobile: "bg-background shadow-xl"
  } },
  defaultVariants: { variant: "desktop" }
});
function E({ title: e = "Notifications", variant: t = "desktop", onSettingsClick: a, onMarkAllRead: s, onClearAll: n, onClose: c, children: v, showOverlay: b = !1, width: m = 573, height: p = 675, className: f }) {
  const u = z(), o = /* @__PURE__ */ r("section", {
    "data-slot": "notification-panel",
    "aria-label": e,
    className: d(q({ variant: t }), f),
    style: {
      width: t === "desktop" ? m : "100%",
      maxWidth: "100%",
      height: t === "desktop" ? p : "100%"
    },
    children: [/* @__PURE__ */ i("div", {
      className: "flex flex-col pb-4",
      children: /* @__PURE__ */ r("div", {
        className: "flex flex-col gap-6 px-6",
        children: [
          /* @__PURE__ */ r("div", {
            className: "flex gap-4 items-start pt-6",
            children: [/* @__PURE__ */ i("div", {
              className: "shrink-0 size-10 flex items-center justify-center bg-card/60 border border-border rounded-lg shadow-sm",
              children: /* @__PURE__ */ i(y.span, {
                animate: u ? void 0 : { rotate: [
                  0,
                  12,
                  -10,
                  6,
                  -3,
                  0
                ] },
                transition: {
                  duration: 0.6,
                  delay: 0.3,
                  ease: "easeOut"
                },
                className: "flex",
                children: /* @__PURE__ */ i(S, { className: "size-5 text-secondary-foreground" })
              })
            }), /* @__PURE__ */ i("div", {
              className: "flex-1 flex flex-col gap-0.5 justify-center",
              children: /* @__PURE__ */ i("h2", {
                className: "text-xl font-semibold text-foreground",
                children: e
              })
            })]
          }),
          /* @__PURE__ */ r("div", {
            className: "flex items-start justify-between",
            children: [/* @__PURE__ */ i(h, {
              appearance: "link",
              variant: "primary",
              size: "sm",
              className: N,
              startIcon: /* @__PURE__ */ i(O, { className: "size-5" }),
              onClick: a,
              children: "Settings"
            }), /* @__PURE__ */ r("div", {
              className: "flex items-start gap-1",
              children: [
                /* @__PURE__ */ i(h, {
                  appearance: "link",
                  variant: "primary",
                  size: "sm",
                  className: N,
                  onClick: s,
                  children: "Mark all read"
                }),
                /* @__PURE__ */ i("div", {
                  className: "size-6 flex items-center justify-center self-center",
                  children: /* @__PURE__ */ i("div", { className: "w-px h-5 bg-surface-2" })
                }),
                /* @__PURE__ */ i(h, {
                  appearance: "link",
                  variant: "primary",
                  size: "sm",
                  className: N,
                  onClick: n,
                  children: "Clear all"
                })
              ]
            })]
          }),
          /* @__PURE__ */ i(h, {
            appearance: "ghost",
            variant: "secondary",
            size: "icon",
            "aria-label": "Close notifications",
            className: "absolute top-3 end-4 size-10 text-muted-foreground hover:text-foreground transition-colors duration-150 ease-out [&_svg]:transition-transform [&_svg]:duration-200 [&_svg]:ease-out hover:[&_svg]:rotate-90 motion-reduce:[&_svg]:transition-none",
            onClick: c,
            children: /* @__PURE__ */ i(T, { className: "size-5" })
          })
        ]
      })
    }), /* @__PURE__ */ i(I, {
      className: "flex-1 min-h-0",
      children: /* @__PURE__ */ i("div", {
        className: "flex flex-col gap-4 px-6 pb-6",
        "aria-live": "polite",
        children: v
      })
    })]
  });
  return t === "mobile" && b ? /* @__PURE__ */ r("div", {
    className: "relative flex items-start ps-6 h-full w-full",
    children: [/* @__PURE__ */ i("div", { className: "absolute inset-0 bg-foreground/70 backdrop-blur" }), /* @__PURE__ */ i("div", {
      className: "relative flex-1 h-full",
      children: o
    })]
  }) : o;
}
E.displayName = "NotificationPanel";
function F(e) {
  return {
    onSettingsClick: (t) => {
      e.dispatchEvent(new CustomEvent("settings-click", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onMarkAllRead: (t) => {
      e.dispatchEvent(new CustomEvent("mark-all-read", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onClearAll: (t) => {
      e.dispatchEvent(new CustomEvent("clear-all", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onClose: (t) => {
      e.dispatchEvent(new CustomEvent("close", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function G(e) {
  const { _hostElement: t, ...a } = e, s = g.useMemo(() => t ? F(t) : {}, [t]);
  return g.createElement(E, {
    ...a,
    ...s
  });
}
var x = {
  variant: "string",
  title: "string",
  showOverlay: "boolean",
  width: "number",
  height: "number",
  className: "string"
}, A = class extends HTMLElement {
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
    for (const a of Array.from(this.childNodes))
      a.nodeType === Node.TEXT_NODE && !a.textContent?.trim() || e.push(a);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((a) => this._childrenContainer.appendChild(a)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = W(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, a) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(x).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const a = x[e] || "string";
    this._props[e] = L(t, a), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), a = x[e] || "string";
    return _(this.getAttribute(t), a);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [a, s] of Object.entries(x)) if (a in this._props) e[a] = this._props[a];
    else {
      const n = a.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[a] = _(this.getAttribute(n), s);
    }
    const t = g.createElement(G, {
      ...e,
      _hostElement: this
    }, g.createElement("span", {
      ref: (a) => {
        a && this._childrenContainer && a.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(t);
  }
};
for (const e of Object.keys(x)) Object.defineProperty(A.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-notification-panel") && customElements.define("hf-notification-panel", A);
export {
  A as NotificationPanelWC,
  A as default
};

//# sourceMappingURL=hf-notification-panel.js.map