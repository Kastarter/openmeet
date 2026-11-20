import { a as C } from "./rolldown-runtime.js";
import { i as $, n as w, t as k } from "./vendor/react.js";
import { t as g } from "./dist.js";
import { t as A } from "./FileTypeIcon.js";
import { t as E } from "./Avatar.js";
import { n as u } from "./utils.js";
import { t as F } from "./Badge.js";
import { c as z, s as x } from "./_shared.js";
var p = /* @__PURE__ */ C($(), 1), i = k(), M = g("flex flex-col", {
  variants: { divider: {
    divider: "divide-y divide-border",
    connector: "px-6 py-4",
    none: "gap-4"
  } },
  defaultVariants: { divider: "divider" }
}), T = g("flex gap-3 relative", {
  variants: {
    type: {
      notifications: "",
      messages: ""
    },
    divider: {
      divider: "px-4 py-4",
      connector: "pt-0",
      none: "px-4 py-4"
    }
  },
  defaultVariants: {
    type: "notifications",
    divider: "divider"
  }
});
function V(e) {
  return e.id ?? `${e.user.name}:${e.timestamp}:${e.activity.text}:${e.activity.link ?? "no-link"}`;
}
function I(e) {
  return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function P(e, r) {
  const t = /* @__PURE__ */ new Set();
  for (const c of r) {
    const s = c.trim();
    s && t.add(s);
  }
  const o = Array.from(t);
  if (o.length === 0) return [];
  const n = new RegExp(`@(?:${o.map(I).join("|")})`, "gi"), d = [];
  let a = 0;
  for (const c of e.matchAll(n)) {
    const s = c.index ?? 0, l = c[0], m = s + l.length;
    s > a && d.push({
      key: `text:${a}:${s}`,
      text: e.slice(a, s),
      isMention: !1
    }), d.push({
      key: `mention:${s}:${m}:${l.toLowerCase()}`,
      text: l,
      isMention: !0
    }), a = m;
  }
  return a < e.length && d.push({
    key: `text:${a}:${e.length}`,
    text: e.slice(a),
    isMention: !1
  }), d;
}
function S({ message: e, mentions: r }) {
  return !r || r.length === 0 ? /* @__PURE__ */ (0, i.jsx)(i.Fragment, { children: `"${e}"` }) : /* @__PURE__ */ (0, i.jsx)(i.Fragment, { children: P(e, r).map((t) => /* @__PURE__ */ (0, i.jsx)("span", {
    className: t.isMention ? "font-semibold text-primary" : void 0,
    children: t.text
  }, t.key)) });
}
function L({ content: e, expanded: r }) {
  if (!e || r === !1) return null;
  switch (e.type) {
    case "file":
      return /* @__PURE__ */ (0, i.jsxs)("div", {
        className: "group/file flex gap-3 items-start w-full mt-3 rounded-lg transition-[background-color,transform] duration-150 ease-out motion-reduce:transition-none hover:bg-muted/40 active:scale-[0.99] motion-reduce:active:scale-100 cursor-default",
        children: [/* @__PURE__ */ (0, i.jsx)(A, {
          extension: e.fileExtension,
          size: "md"
        }), /* @__PURE__ */ (0, i.jsxs)("div", {
          className: "flex flex-col min-w-0 flex-1",
          children: [/* @__PURE__ */ (0, i.jsx)("p", {
            className: "text-sm font-medium text-secondary-foreground truncate",
            children: e.fileName
          }), /* @__PURE__ */ (0, i.jsx)("p", {
            className: "text-sm text-muted-foreground",
            children: e.fileSize
          })]
        })]
      });
    case "message":
      return /* @__PURE__ */ (0, i.jsx)("div", {
        className: "mt-3 border border-border rounded-ee-md rounded-es-md rounded-se-md p-3 shadow-xs w-full transition-shadow duration-200 ease-out hover:shadow-sm motion-reduce:transition-none",
        children: /* @__PURE__ */ (0, i.jsx)("p", {
          className: "text-sm text-secondary-foreground",
          children: /* @__PURE__ */ (0, i.jsx)(S, {
            message: e.message,
            mentions: e.mentions
          })
        })
      });
    case "labels":
      return /* @__PURE__ */ (0, i.jsx)("div", {
        className: "flex flex-wrap gap-1 mt-3",
        children: e.labels.map((t, o) => /* @__PURE__ */ (0, i.jsx)(F, {
          variant: "outline",
          color: t.color || "primary",
          size: "sm",
          className: "delight-stagger transition-transform duration-150 ease-out motion-reduce:transition-none hover:scale-105 motion-reduce:hover:scale-100",
          style: { "--delight-delay": `${o * 50}ms` },
          children: t.text
        }, t.text))
      });
    default:
      return null;
  }
}
var v = p.memo(p.forwardRef(({ className: e, user: r, timestamp: t, dateTime: o, activity: n, content: d, unread: a = !1, avatarSize: c = "lg", divider: s = "divider", feedType: l = "notifications", userHandle: m, expanded: j, isLast: h = !1, ...b }, N) => /* @__PURE__ */ (0, i.jsxs)("article", {
  ref: N,
  "data-slot": "activity-feed-item",
  "aria-label": `${r.name}: ${n.text}${n.link ? ` ${n.link}` : ""}`,
  className: u(T({
    type: l,
    divider: s
  }), "transition-colors duration-150 ease-out motion-reduce:transition-none", "hover:bg-muted/30", e),
  ...b,
  children: [
    /* @__PURE__ */ (0, i.jsxs)("div", {
      className: u("flex flex-col items-center gap-0.5 self-stretch shrink-0", s === "connector" && !h && "pb-0.5"),
      children: [/* @__PURE__ */ (0, i.jsx)(E, {
        src: r.avatarSrc,
        fallback: r.name,
        size: c,
        indicator: r.online === !0 ? "online" : r.online === !1 ? "offline" : void 0
      }), s === "connector" && !h && /* @__PURE__ */ (0, i.jsx)("div", { className: "flex-1 w-0.5 min-h-4 rounded-sm bg-border delight-connector-grow" })]
    }),
    /* @__PURE__ */ (0, i.jsxs)("div", {
      className: u("flex flex-col flex-1 min-w-0", s === "connector" && "pb-8"),
      children: [/* @__PURE__ */ (0, i.jsxs)("div", {
        className: "flex flex-col",
        children: [/* @__PURE__ */ (0, i.jsxs)("div", {
          className: "flex items-center gap-2 flex-wrap",
          children: [
            /* @__PURE__ */ (0, i.jsx)("span", {
              className: "text-sm font-medium text-secondary-foreground",
              children: r.name
            }),
            l === "messages" && m && /* @__PURE__ */ (0, i.jsxs)("span", {
              className: "text-sm text-muted-foreground",
              children: ["@", m]
            }),
            o ? /* @__PURE__ */ (0, i.jsx)("time", {
              dateTime: o,
              className: "text-xs text-muted-foreground",
              children: t
            }) : /* @__PURE__ */ (0, i.jsx)("span", {
              className: "text-xs text-muted-foreground",
              children: t
            })
          ]
        }), /* @__PURE__ */ (0, i.jsxs)("p", {
          className: "text-sm text-muted-foreground",
          children: [n.text, n.link && /* @__PURE__ */ (0, i.jsxs)(i.Fragment, { children: [" ", n.linkHref ? /* @__PURE__ */ (0, i.jsx)("a", {
            href: n.linkHref,
            className: "font-medium text-primary hover:text-primary/80 transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 rounded-sm",
            children: n.link
          }) : /* @__PURE__ */ (0, i.jsx)("span", {
            className: "font-medium text-secondary-foreground",
            children: n.link
          })] })]
        })]
      }), /* @__PURE__ */ (0, i.jsx)(L, {
        content: d,
        expanded: j
      })]
    }),
    a && /* @__PURE__ */ (0, i.jsx)("div", {
      className: "absolute top-2 end-1 size-2.5",
      "aria-hidden": "true",
      children: /* @__PURE__ */ (0, i.jsx)("div", { className: "size-2 rounded-full bg-primary delight-unread-pulse" })
    })
  ]
})));
v.displayName = "ActivityFeedItem";
var y = p.forwardRef(({ className: e, divider: r = "divider", items: t, type: o = "notifications", loading: n, children: d, ...a }, c) => /* @__PURE__ */ (0, i.jsx)("div", {
  ref: c,
  "data-slot": "activity-feed",
  role: "feed",
  "aria-label": "Activity feed",
  "aria-busy": n || void 0,
  className: u(M({ divider: r }), e),
  ...a,
  children: t ? t.map((s, l) => /* @__PURE__ */ (0, i.jsx)(v, {
    ...s,
    "aria-setsize": t.length,
    "aria-posinset": l + 1,
    divider: r ?? "divider",
    feedType: o,
    isLast: l === t.length - 1,
    className: u("delight-stagger", s.className),
    style: {
      "--delight-delay": `${l * 60}ms`,
      ...s.style
    }
  }, V(s))) : d
}));
y.displayName = "ActivityFeed";
var O = w(), f = {
  divider: "string",
  items: "json",
  type: "string",
  loading: "boolean"
}, _ = class extends HTMLElement {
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
    this.appendChild(r), this._root = (0, O.createRoot)(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, r, t) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(f).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, r) {
    const t = f[e] || "string";
    this._props[e] = z(r, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = f[e] || "string";
    return x(this.getAttribute(r), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, o] of Object.entries(f)) if (t in this._props) e[t] = this._props[t];
    else {
      const n = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = x(this.getAttribute(n), o);
    }
    const r = p.createElement(y, {
      ...e,
      _hostElement: this
    }, p.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const e of Object.keys(f)) Object.defineProperty(_.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-activity-feed") && customElements.define("hf-activity-feed", _);
export {
  _ as ActivityFeedWC,
  _ as default
};

//# sourceMappingURL=hf-activity-feed.js.map