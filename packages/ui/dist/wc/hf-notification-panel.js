import { a as M } from "./rolldown-runtime.js";
import { i as P, n as V, t as $ } from "./vendor/react.js";
import { t as C } from "./dist.js";
import { t as O } from "./createLucideIcon.js";
import { t as T } from "./calendar.js";
import { t as L } from "./clock.js";
import { t as R } from "./settings.js";
import { t as I } from "./Avatar.js";
import { t as B } from "./x.js";
import { t as u } from "./Button.js";
import { n as c } from "./utils.js";
import { c as S, s as y } from "./_shared.js";
import { t as W } from "./scroll-area.js";
import { t as N } from "./proxy.js";
import { t as k } from "./use-reduced-motion2.js";
var q = [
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
], H = O("bell-ring", q), x = /* @__PURE__ */ M(P(), 1), e = $(), Z = C("rounded-full shrink-0 bg-primary", {
  variants: { size: {
    sm: "size-2",
    md: "size-2.5"
  } },
  defaultVariants: { size: "sm" }
});
function _(t, s) {
  const i = t.slice(0, s).reduce((r, l) => r + l.text.length, 0), a = t[s];
  return `${i}:${a.highlighted ? "highlight" : "plain"}:${a.text}`;
}
function K(t) {
  return `${t.primary ? "primary" : "secondary"}:${t.label}`;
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
function D({ avatarSrc: t, avatarFallback: s, name: i, time: a, title: r, description: l, unread: v = !0, showOnlineStatus: g = !0, type: d = "message", meetingDate: m, meetingTime: p, actions: f, highlightedSegments: n, onClick: E, className: A }) {
  return /* @__PURE__ */ (0, e.jsxs)(N.li, {
    "data-slot": "notification-panel-item",
    className: c("relative flex gap-3 items-start w-full rounded-lg list-none", "transition-colors duration-150 ease-out hover:bg-accent/50 motion-reduce:transition-none", A),
    variants: X,
    children: [/* @__PURE__ */ (0, e.jsx)(I, {
      src: t,
      fallback: s || i,
      size: "lg",
      indicator: g ? "online" : void 0,
      className: "shrink-0"
    }), /* @__PURE__ */ (0, e.jsxs)("div", {
      className: "flex-1 min-w-0 flex flex-col gap-3",
      children: [
        /* @__PURE__ */ (0, e.jsxs)("div", {
          className: "flex flex-col gap-1",
          children: [
            /* @__PURE__ */ (0, e.jsxs)("div", {
              className: "flex items-center gap-2 flex-wrap",
              children: [/* @__PURE__ */ (0, e.jsx)("span", {
                className: "text-sm font-medium text-secondary-foreground",
                children: i
              }), /* @__PURE__ */ (0, e.jsx)("span", {
                className: "text-xs text-muted-foreground",
                children: a
              })]
            }),
            /* @__PURE__ */ (0, e.jsxs)("div", {
              className: "flex items-center gap-2",
              children: [v && /* @__PURE__ */ (0, e.jsx)("span", {
                className: c(Z(), "animate-pulse motion-reduce:animate-none"),
                "aria-hidden": "true"
              }), /* @__PURE__ */ (0, e.jsx)("button", {
                type: "button",
                className: c("text-sm font-bold text-secondary-foreground text-start", "cursor-pointer bg-transparent border-0 p-0", "after:absolute after:inset-0 after:rounded-lg", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:rounded-sm"),
                onClick: E,
                "aria-label": [
                  v && "Unread",
                  d !== "message" && d,
                  "notification:",
                  r
                ].filter(Boolean).join(" "),
                children: r
              })]
            }),
            l && !n && /* @__PURE__ */ (0, e.jsx)("p", {
              className: "text-sm text-muted-foreground line-clamp-2",
              children: l
            }),
            n && /* @__PURE__ */ (0, e.jsx)("p", {
              className: "text-sm text-muted-foreground line-clamp-2",
              children: n.map((o, j) => o.highlighted ? /* @__PURE__ */ (0, e.jsx)("span", {
                className: "font-medium text-primary",
                children: o.text
              }, _(n, j)) : /* @__PURE__ */ (0, e.jsx)("span", { children: o.text }, _(n, j)))
            })
          ]
        }),
        d === "meeting" && (m || p) && /* @__PURE__ */ (0, e.jsxs)("div", {
          className: "flex items-center gap-1 flex-wrap",
          children: [m && /* @__PURE__ */ (0, e.jsxs)("div", {
            className: "flex items-center gap-2 flex-1 min-w-0",
            children: [/* @__PURE__ */ (0, e.jsx)(T, { className: "size-5 text-muted-foreground shrink-0" }), /* @__PURE__ */ (0, e.jsx)("span", {
              className: "text-sm text-muted-foreground truncate",
              children: m
            })]
          }), p && /* @__PURE__ */ (0, e.jsxs)("div", {
            className: "flex items-center gap-2 flex-1 min-w-0",
            children: [/* @__PURE__ */ (0, e.jsx)(L, { className: "size-5 text-muted-foreground shrink-0" }), /* @__PURE__ */ (0, e.jsx)("span", {
              className: "text-sm text-muted-foreground truncate",
              children: p
            })]
          })]
        }),
        f && f.length > 0 && /* @__PURE__ */ (0, e.jsx)("div", {
          className: "flex items-center gap-3 relative z-10",
          children: f.map((o) => /* @__PURE__ */ (0, e.jsx)(u, {
            appearance: "link",
            variant: "primary",
            size: "sm",
            className: c("min-h-11 px-1", o.primary ? "text-primary font-semibold" : "text-secondary-foreground font-semibold"),
            onClick: o.onClick,
            children: o.label
          }, K(o)))
        })
      ]
    })]
  });
}
D.displayName = "NotificationPanelItem";
function U({ title: t, children: s, className: i }) {
  const a = k(), r = (0, x.useMemo)(() => ({ visible: { transition: { staggerChildren: a ? 0 : 0.05 } } }), [a]);
  return /* @__PURE__ */ (0, e.jsxs)("div", {
    "data-slot": "notification-section",
    className: c("flex flex-col gap-4", i),
    children: [/* @__PURE__ */ (0, e.jsxs)("div", {
      className: "flex flex-col gap-3",
      children: [/* @__PURE__ */ (0, e.jsx)("h3", {
        className: "text-sm font-medium text-secondary-foreground",
        children: t
      }), /* @__PURE__ */ (0, e.jsx)("div", {
        className: "h-px bg-surface-2",
        "aria-hidden": "true"
      })]
    }), /* @__PURE__ */ (0, e.jsx)(N.ul, {
      className: "flex flex-col gap-6",
      initial: "hidden",
      animate: "visible",
      variants: r,
      children: s
    })]
  });
}
U.displayName = "NotificationSection";
var b = "min-h-11 px-1 text-primary font-normal", F = C("relative flex flex-col overflow-hidden", {
  variants: { variant: {
    desktop: "bg-muted border border-border rounded-3xl shadow-3xl",
    mobile: "bg-background shadow-xl"
  } },
  defaultVariants: { variant: "desktop" }
});
function w({ title: t = "Notifications", variant: s = "desktop", onSettingsClick: i, onMarkAllRead: a, onClearAll: r, onClose: l, children: v, showOverlay: g = !1, width: d = 573, height: m = 675, className: p }) {
  const f = k(), n = /* @__PURE__ */ (0, e.jsxs)("section", {
    "data-slot": "notification-panel",
    "aria-label": t,
    className: c(F({ variant: s }), p),
    style: {
      width: s === "desktop" ? d : "100%",
      maxWidth: "100%",
      height: s === "desktop" ? m : "100%"
    },
    children: [/* @__PURE__ */ (0, e.jsx)("div", {
      className: "flex flex-col pb-4",
      children: /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex flex-col gap-6 px-6",
        children: [
          /* @__PURE__ */ (0, e.jsxs)("div", {
            className: "flex gap-4 items-start pt-6",
            children: [/* @__PURE__ */ (0, e.jsx)("div", {
              className: "shrink-0 size-10 flex items-center justify-center bg-card/60 border border-border rounded-lg shadow-sm",
              children: /* @__PURE__ */ (0, e.jsx)(N.span, {
                animate: f ? void 0 : { rotate: [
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
                children: /* @__PURE__ */ (0, e.jsx)(H, { className: "size-5 text-secondary-foreground" })
              })
            }), /* @__PURE__ */ (0, e.jsx)("div", {
              className: "flex-1 flex flex-col gap-0.5 justify-center",
              children: /* @__PURE__ */ (0, e.jsx)("h2", {
                className: "text-xl font-semibold text-foreground",
                children: t
              })
            })]
          }),
          /* @__PURE__ */ (0, e.jsxs)("div", {
            className: "flex items-start justify-between",
            children: [/* @__PURE__ */ (0, e.jsx)(u, {
              appearance: "link",
              variant: "primary",
              size: "sm",
              className: b,
              startIcon: /* @__PURE__ */ (0, e.jsx)(R, { className: "size-5" }),
              onClick: i,
              children: "Settings"
            }), /* @__PURE__ */ (0, e.jsxs)("div", {
              className: "flex items-start gap-1",
              children: [
                /* @__PURE__ */ (0, e.jsx)(u, {
                  appearance: "link",
                  variant: "primary",
                  size: "sm",
                  className: b,
                  onClick: a,
                  children: "Mark all read"
                }),
                /* @__PURE__ */ (0, e.jsx)("div", {
                  className: "size-6 flex items-center justify-center self-center",
                  children: /* @__PURE__ */ (0, e.jsx)("div", { className: "w-px h-5 bg-surface-2" })
                }),
                /* @__PURE__ */ (0, e.jsx)(u, {
                  appearance: "link",
                  variant: "primary",
                  size: "sm",
                  className: b,
                  onClick: r,
                  children: "Clear all"
                })
              ]
            })]
          }),
          /* @__PURE__ */ (0, e.jsx)(u, {
            appearance: "ghost",
            variant: "secondary",
            size: "icon",
            "aria-label": "Close notifications",
            className: "absolute top-3 end-4 size-10 text-muted-foreground hover:text-foreground transition-colors duration-150 ease-out [&_svg]:transition-transform [&_svg]:duration-200 [&_svg]:ease-out hover:[&_svg]:rotate-90 motion-reduce:[&_svg]:transition-none",
            onClick: l,
            children: /* @__PURE__ */ (0, e.jsx)(B, { className: "size-5" })
          })
        ]
      })
    }), /* @__PURE__ */ (0, e.jsx)(W, {
      className: "flex-1 min-h-0",
      children: /* @__PURE__ */ (0, e.jsx)("div", {
        className: "flex flex-col gap-4 px-6 pb-6",
        "aria-live": "polite",
        children: v
      })
    })]
  });
  return s === "mobile" && g ? /* @__PURE__ */ (0, e.jsxs)("div", {
    className: "relative flex items-start ps-6 h-full w-full",
    children: [/* @__PURE__ */ (0, e.jsx)("div", { className: "absolute inset-0 bg-foreground/70 backdrop-blur" }), /* @__PURE__ */ (0, e.jsx)("div", {
      className: "relative flex-1 h-full",
      children: n
    })]
  }) : n;
}
w.displayName = "NotificationPanel";
var G = V();
function J(t) {
  return {
    onSettingsClick: (s) => {
      t.dispatchEvent(new CustomEvent("settings-click", {
        detail: s,
        bubbles: !0,
        composed: !0
      }));
    },
    onMarkAllRead: (s) => {
      t.dispatchEvent(new CustomEvent("mark-all-read", {
        detail: s,
        bubbles: !0,
        composed: !0
      }));
    },
    onClearAll: (s) => {
      t.dispatchEvent(new CustomEvent("clear-all", {
        detail: s,
        bubbles: !0,
        composed: !0
      }));
    },
    onClose: (s) => {
      t.dispatchEvent(new CustomEvent("close", {
        detail: s,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function Q(t) {
  const { _hostElement: s, ...i } = t, a = x.useMemo(() => s ? J(s) : {}, [s]);
  return x.createElement(w, {
    ...i,
    ...a
  });
}
var h = {
  variant: "string",
  title: "string",
  showOverlay: "boolean",
  width: "number",
  height: "number",
  className: "string"
}, z = class extends HTMLElement {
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
    for (const i of Array.from(this.childNodes))
      i.nodeType === Node.TEXT_NODE && !i.textContent?.trim() || t.push(i);
    const s = document.createElement("div");
    for (s.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", t.forEach((i) => this._childrenContainer.appendChild(i)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(s), this._root = (0, G.createRoot)(s), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, s, i) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(h).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, s) {
    const i = h[t] || "string";
    this._props[t] = S(s, i), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const s = t.replace(/([A-Z])/g, "-$1").toLowerCase(), i = h[t] || "string";
    return y(this.getAttribute(s), i);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [i, a] of Object.entries(h)) if (i in this._props) t[i] = this._props[i];
    else {
      const r = i.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[i] = y(this.getAttribute(r), a);
    }
    const s = x.createElement(Q, {
      ...t,
      _hostElement: this
    }, x.createElement("span", {
      ref: (i) => {
        i && this._childrenContainer && i.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(s);
  }
};
for (const t of Object.keys(h)) Object.defineProperty(z.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(s) {
    this._setProp(t, s);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-notification-panel") && customElements.define("hf-notification-panel", z);
export {
  z as NotificationPanelWC,
  z as default
};

//# sourceMappingURL=hf-notification-panel.js.map