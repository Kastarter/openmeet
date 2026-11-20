import { t as b } from "./dist.js";
import { t as A } from "./FileTypeIcon.js";
import { t as E } from "./Avatar.js";
import { c as z, f as u, s as x } from "./_shared.js";
import { t as F } from "./Badge.js";
import * as h from "react";
import y from "react";
import { createRoot as M } from "react-dom/client";
import { Fragment as g, jsx as r, jsxs as d } from "react/jsx-runtime";
var T = b("flex flex-col", {
  variants: { divider: {
    divider: "divide-y divide-border",
    connector: "px-6 py-4",
    none: "gap-4"
  } },
  defaultVariants: { divider: "divider" }
}), j = b("flex gap-3 relative", {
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
function R(e) {
  return e.id ?? `${e.user.name}:${e.timestamp}:${e.activity.text}:${e.activity.link ?? "no-link"}`;
}
function V(e) {
  return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function I(e, i) {
  const t = /* @__PURE__ */ new Set();
  for (const m of i) {
    const n = m.trim();
    n && t.add(n);
  }
  const o = Array.from(t);
  if (o.length === 0) return [];
  const s = new RegExp(`@(?:${o.map(V).join("|")})`, "gi"), c = [];
  let a = 0;
  for (const m of e.matchAll(s)) {
    const n = m.index ?? 0, l = m[0], f = n + l.length;
    n > a && c.push({
      key: `text:${a}:${n}`,
      text: e.slice(a, n),
      isMention: !1
    }), c.push({
      key: `mention:${n}:${f}:${l.toLowerCase()}`,
      text: l,
      isMention: !0
    }), a = f;
  }
  return a < e.length && c.push({
    key: `text:${a}:${e.length}`,
    text: e.slice(a),
    isMention: !1
  }), c;
}
function P({ message: e, mentions: i }) {
  return !i || i.length === 0 ? /* @__PURE__ */ r(g, { children: `"${e}"` }) : /* @__PURE__ */ r(g, { children: I(e, i).map((t) => /* @__PURE__ */ r("span", {
    className: t.isMention ? "font-semibold text-primary" : void 0,
    children: t.text
  }, t.key)) });
}
function L({ content: e, expanded: i }) {
  if (!e || i === !1) return null;
  switch (e.type) {
    case "file":
      return /* @__PURE__ */ d("div", {
        className: "group/file flex gap-3 items-start w-full mt-3 rounded-lg transition-[background-color,transform] duration-150 ease-out motion-reduce:transition-none hover:bg-muted/40 active:scale-[0.99] motion-reduce:active:scale-100 cursor-default",
        children: [/* @__PURE__ */ r(A, {
          extension: e.fileExtension,
          size: "md"
        }), /* @__PURE__ */ d("div", {
          className: "flex flex-col min-w-0 flex-1",
          children: [/* @__PURE__ */ r("p", {
            className: "text-sm font-medium text-secondary-foreground truncate",
            children: e.fileName
          }), /* @__PURE__ */ r("p", {
            className: "text-sm text-muted-foreground",
            children: e.fileSize
          })]
        })]
      });
    case "message":
      return /* @__PURE__ */ r("div", {
        className: "mt-3 border border-border rounded-ee-md rounded-es-md rounded-se-md p-3 shadow-xs w-full transition-shadow duration-200 ease-out hover:shadow-sm motion-reduce:transition-none",
        children: /* @__PURE__ */ r("p", {
          className: "text-sm text-secondary-foreground",
          children: /* @__PURE__ */ r(P, {
            message: e.message,
            mentions: e.mentions
          })
        })
      });
    case "labels":
      return /* @__PURE__ */ r("div", {
        className: "flex flex-wrap gap-1 mt-3",
        children: e.labels.map((t, o) => /* @__PURE__ */ r(F, {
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
var N = h.memo(h.forwardRef(({ className: e, user: i, timestamp: t, dateTime: o, activity: s, content: c, unread: a = !1, avatarSize: m = "lg", divider: n = "divider", feedType: l = "notifications", userHandle: f, expanded: $, isLast: v = !1, ...w }, k) => /* @__PURE__ */ d("article", {
  ref: k,
  "data-slot": "activity-feed-item",
  "aria-label": `${i.name}: ${s.text}${s.link ? ` ${s.link}` : ""}`,
  className: u(j({
    type: l,
    divider: n
  }), "transition-colors duration-150 ease-out motion-reduce:transition-none", "hover:bg-muted/30", e),
  ...w,
  children: [
    /* @__PURE__ */ d("div", {
      className: u("flex flex-col items-center gap-0.5 self-stretch shrink-0", n === "connector" && !v && "pb-0.5"),
      children: [/* @__PURE__ */ r(E, {
        src: i.avatarSrc,
        fallback: i.name,
        size: m,
        indicator: i.online === !0 ? "online" : i.online === !1 ? "offline" : void 0
      }), n === "connector" && !v && /* @__PURE__ */ r("div", { className: "flex-1 w-0.5 min-h-4 rounded-sm bg-border delight-connector-grow" })]
    }),
    /* @__PURE__ */ d("div", {
      className: u("flex flex-col flex-1 min-w-0", n === "connector" && "pb-8"),
      children: [/* @__PURE__ */ d("div", {
        className: "flex flex-col",
        children: [/* @__PURE__ */ d("div", {
          className: "flex items-center gap-2 flex-wrap",
          children: [
            /* @__PURE__ */ r("span", {
              className: "text-sm font-medium text-secondary-foreground",
              children: i.name
            }),
            l === "messages" && f && /* @__PURE__ */ d("span", {
              className: "text-sm text-muted-foreground",
              children: ["@", f]
            }),
            o ? /* @__PURE__ */ r("time", {
              dateTime: o,
              className: "text-xs text-muted-foreground",
              children: t
            }) : /* @__PURE__ */ r("span", {
              className: "text-xs text-muted-foreground",
              children: t
            })
          ]
        }), /* @__PURE__ */ d("p", {
          className: "text-sm text-muted-foreground",
          children: [s.text, s.link && /* @__PURE__ */ d(g, { children: [" ", s.linkHref ? /* @__PURE__ */ r("a", {
            href: s.linkHref,
            className: "font-medium text-primary hover:text-primary/80 transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 rounded-sm",
            children: s.link
          }) : /* @__PURE__ */ r("span", {
            className: "font-medium text-secondary-foreground",
            children: s.link
          })] })]
        })]
      }), /* @__PURE__ */ r(L, {
        content: c,
        expanded: $
      })]
    }),
    a && /* @__PURE__ */ r("div", {
      className: "absolute top-2 end-1 size-2.5",
      "aria-hidden": "true",
      children: /* @__PURE__ */ r("div", { className: "size-2 rounded-full bg-primary delight-unread-pulse" })
    })
  ]
})));
N.displayName = "ActivityFeedItem";
var _ = h.forwardRef(({ className: e, divider: i = "divider", items: t, type: o = "notifications", loading: s, children: c, ...a }, m) => /* @__PURE__ */ r("div", {
  ref: m,
  "data-slot": "activity-feed",
  role: "feed",
  "aria-label": "Activity feed",
  "aria-busy": s || void 0,
  className: u(T({ divider: i }), e),
  ...a,
  children: t ? t.map((n, l) => /* @__PURE__ */ r(N, {
    ...n,
    "aria-setsize": t.length,
    "aria-posinset": l + 1,
    divider: i ?? "divider",
    feedType: o,
    isLast: l === t.length - 1,
    className: u("delight-stagger", n.className),
    style: {
      "--delight-delay": `${l * 60}ms`,
      ...n.style
    }
  }, R(n))) : c
}));
_.displayName = "ActivityFeed";
var p = {
  divider: "string",
  items: "json",
  type: "string",
  loading: "boolean"
}, C = class extends HTMLElement {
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
    const i = document.createElement("div");
    for (i.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((t) => this._childrenContainer.appendChild(t)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(i), this._root = M(i), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, i, t) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(p).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, i) {
    const t = p[e] || "string";
    this._props[e] = z(i, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const i = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = p[e] || "string";
    return x(this.getAttribute(i), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, o] of Object.entries(p)) if (t in this._props) e[t] = this._props[t];
    else {
      const s = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = x(this.getAttribute(s), o);
    }
    const i = y.createElement(_, {
      ...e,
      _hostElement: this
    }, y.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(i);
  }
};
for (const e of Object.keys(p)) Object.defineProperty(C.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(i) {
    this._setProp(e, i);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-activity-feed") && customElements.define("hf-activity-feed", C);
export {
  C as ActivityFeedWC,
  C as default
};

//# sourceMappingURL=hf-activity-feed.js.map