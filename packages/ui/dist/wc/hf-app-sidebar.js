/* Modified by OpenMeet contributors, 2026: rebrand. See packages/ui/NOTICE. */
import { a as Pe } from "./rolldown-runtime.js";
import { i as $e, t as ze } from "./vendor/react.js";
import { t as ne } from "./dist.js";
import { t as k } from "./createLucideIcon.js";
import { t as Me } from "./calendar.js";
import { t as re } from "./chevron-right.js";
import { t as Fe } from "./circle.js";
import { t as Be } from "./file-text.js";
import { t as Re } from "./house.js";
import { a as se, c as ie, d as le, f as ce, g as h, h as He, l as de, m as Te, n as pe, o as A, p as De, r as ue, s as w, t as Ve, u as qe } from "./sidebar.js";
import { t as Ue } from "./settings.js";
import { t as ee } from "./Avatar.js";
import { n as l } from "./utils.js";
import { t as fe } from "./Badge.js";
import { a as te, i as Ge, l as We, n as Ke, o as Ze, t as Je, u as Qe } from "./_shared.js";
import { t as Xe } from "./Separator3.js";
import { t as me } from "./BrandIcon.js";
import { n as z, r as M, t as F } from "./tooltip2.js";
import { a as Ye, i as et, s as tt } from "./Popover2.js";
var at = [["path", {
  d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719",
  key: "1sd12s"
}]], be = k("message-circle", at), ot = [
  ["rect", {
    width: "18",
    height: "18",
    x: "3",
    y: "3",
    rx: "2",
    key: "afitv7"
  }],
  ["path", {
    d: "M9 3v18",
    key: "fh3hqa"
  }],
  ["path", {
    d: "m16 15-3-3 3-3",
    key: "14y99z"
  }]
], nt = k("panel-left-close", ot), rt = [
  ["rect", {
    width: "18",
    height: "18",
    x: "3",
    y: "3",
    rx: "2",
    key: "afitv7"
  }],
  ["path", {
    d: "M9 3v18",
    key: "fh3hqa"
  }],
  ["path", {
    d: "m14 9 3 3-3 3",
    key: "8010ee"
  }]
], st = k("panel-left-open", rt), it = [
  ["path", {
    d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
    key: "1yyitq"
  }],
  ["path", {
    d: "M16 3.128a4 4 0 0 1 0 7.744",
    key: "16gr8j"
  }],
  ["path", {
    d: "M22 21v-2a4 4 0 0 0-3-3.87",
    key: "kshegd"
  }],
  ["circle", {
    cx: "9",
    cy: "7",
    r: "4",
    key: "nufk8"
  }]
], lt = k("users", it), ct = [
  ["rect", {
    width: "8",
    height: "8",
    x: "3",
    y: "3",
    rx: "2",
    key: "by2w9f"
  }],
  ["path", {
    d: "M7 11v4a2 2 0 0 0 2 2h4",
    key: "xkn7yn"
  }],
  ["rect", {
    width: "8",
    height: "8",
    x: "13",
    y: "13",
    rx: "2",
    key: "1cgmvn"
  }]
], dt = k("workflow", ct), d = /* @__PURE__ */ Pe($e(), 1), e = ze();
function xe(t, a) {
  return a == null ? t : `${t}, ${typeof a == "number" ? `${a} ${a === 1 ? "item" : "items"}` : a}`;
}
function he(t, a) {
  return t ? "bg-transparent" : a ?? "bg-muted";
}
function ge(t, a) {
  return typeof t == "number" && Number.isFinite(t) && t >= 0 ? Math.floor(t) : a;
}
var B = /* @__PURE__ */ Symbol("AppSidebarImplicitSlot");
function j(t, a) {
  const o = t;
  return o[B] = a, o;
}
function pt(t) {
  return (typeof t == "function" || typeof t == "object" && t !== null) && B in t;
}
function P(t) {
  if (pt(t)) return t[B];
  if (typeof t == "object" && t !== null) {
    const a = t;
    return P(a.type) ?? P(a.render);
  }
}
function ut(t) {
  return d.useMemo(() => {
    const a = {
      header: [],
      content: [],
      footer: [],
      explicitHeader: null,
      explicitContent: null,
      explicitFooter: null
    };
    return d.Children.forEach(t, (o) => {
      if (!d.isValidElement(o)) return;
      const n = o.type;
      if (n === H) {
        a.explicitHeader = o;
        return;
      }
      if (n === T) {
        a.explicitContent = o;
        return;
      }
      if (n === D) {
        a.explicitFooter = o;
        return;
      }
      const r = P(n);
      r === "header" ? a.header.push(o) : r === "content" ? a.content.push(o) : r === "footer" ? a.footer.push(o) : a.content.push(o);
    }), a;
  }, [t]);
}
var ve = d.createContext({ side: "left" });
function ft() {
  return d.useContext(ve);
}
var mt = /* @__PURE__ */ (0, e.jsx)(me, {
  icon: "mark",
  size: "lg"
});
function R({ logo: t, compactedLogo: a, subtext: o, className: n, ...r }) {
  const { state: c, toggleSidebar: p } = h(), u = c === "collapsed", f = a ?? mt;
  return u ? /* @__PURE__ */ (0, e.jsx)("div", {
    "data-slot": "app-sidebar-logo",
    className: l("flex items-center justify-center", n),
    ...r,
    children: /* @__PURE__ */ (0, e.jsxs)("button", {
      type: "button",
      onClick: p,
      className: "group/logo relative flex min-h-11 min-w-11 items-center justify-center rounded-md p-1 transition-colors duration-200 ease-smooth hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
      "aria-label": "Expand sidebar",
      children: [/* @__PURE__ */ (0, e.jsx)("span", {
        className: "transition-opacity duration-200 ease-smooth group-hover/logo:opacity-0 motion-reduce:transition-none",
        children: f
      }), /* @__PURE__ */ (0, e.jsx)(st, { className: "absolute size-5 opacity-0 transition-opacity duration-200 ease-smooth group-hover/logo:opacity-100 motion-reduce:transition-none" })]
    })
  }) : /* @__PURE__ */ (0, e.jsxs)("div", {
    "data-slot": "app-sidebar-logo",
    className: l("flex items-center justify-between px-3", n),
    ...r,
    children: [/* @__PURE__ */ (0, e.jsxs)("div", {
      className: "flex flex-col gap-0",
      children: [/* @__PURE__ */ (0, e.jsx)("div", {
        className: "flex items-center gap-2",
        children: t || /* @__PURE__ */ (0, e.jsxs)(e.Fragment, { children: [/* @__PURE__ */ (0, e.jsx)(me, {
          icon: "mark",
          size: "lg"
        }), /* @__PURE__ */ (0, e.jsx)("span", {
          className: "text-lg font-semibold tracking-tight text-foreground",
          children: "OpenMeet"
        })] })
      }), o && /* @__PURE__ */ (0, e.jsx)("p", {
        className: "text-sm text-sidebar-foreground",
        children: o
      })]
    }), /* @__PURE__ */ (0, e.jsx)("button", {
      type: "button",
      onClick: p,
      className: "relative flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-200 ease-smooth hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none after:absolute after:-inset-2",
      "aria-label": "Collapse sidebar",
      children: /* @__PURE__ */ (0, e.jsx)(nt, {
        "aria-hidden": "true",
        className: "size-4"
      })
    })]
  });
}
R.displayName = "AppSidebar.Logo";
function H({ children: t, className: a }) {
  return /* @__PURE__ */ (0, e.jsx)("div", {
    "data-slot": "app-sidebar-header",
    className: a,
    children: t
  });
}
H.displayName = "AppSidebar.Header";
function T({ children: t, className: a }) {
  return /* @__PURE__ */ (0, e.jsx)("div", {
    "data-slot": "app-sidebar-content",
    className: a,
    children: t
  });
}
T.displayName = "AppSidebar.Content";
function D({ children: t, className: a }) {
  return /* @__PURE__ */ (0, e.jsx)("div", {
    "data-slot": "app-sidebar-footer",
    className: a,
    children: t
  });
}
D.displayName = "AppSidebar.Footer";
function V({ children: t, "aria-label": a = "Sidebar navigation", className: o }) {
  const n = /* @__PURE__ */ (0, e.jsx)(le, {
    className: "gap-0.5 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:gap-2",
    children: d.Children.map(t, (r) => /* @__PURE__ */ (0, e.jsx)(ce, { children: r }))
  });
  return /* @__PURE__ */ (0, e.jsx)(A, {
    "data-slot": "app-sidebar-nav",
    className: l("shrink-0 p-0 group-data-[collapsible=icon]:w-auto", o),
    children: /* @__PURE__ */ (0, e.jsx)(w, { children: /* @__PURE__ */ (0, e.jsx)("nav", {
      "aria-label": a,
      children: n
    }) })
  });
}
V.displayName = "AppSidebar.Nav";
j(V, "content");
function je({ label: t, className: a }) {
  return /* @__PURE__ */ (0, e.jsxs)("div", {
    "data-slot": "app-sidebar-nav-section",
    role: "separator",
    "aria-label": t,
    className: l("py-2", a),
    children: [/* @__PURE__ */ (0, e.jsx)("div", {
      className: "flex h-8 items-center px-2 group-data-[collapsible=icon]:hidden",
      children: /* @__PURE__ */ (0, e.jsx)("span", {
        className: "text-xs font-medium text-sidebar-foreground/80",
        children: t
      })
    }), /* @__PURE__ */ (0, e.jsxs)("div", {
      className: "hidden py-2 group-data-[collapsible=icon]:block",
      children: [/* @__PURE__ */ (0, e.jsx)("span", {
        className: "sr-only",
        children: t
      }), /* @__PURE__ */ (0, e.jsx)(Xe, { className: "mx-auto w-8" })]
    })]
  });
}
je.displayName = "AppSidebar.NavSection";
var Ne = ne("relative flex w-full items-center gap-1.5 rounded-md px-2 py-2 text-sm font-normal transition-[color,background-color] duration-200 ease-smooth motion-reduce:transition-none", {
  variants: { state: {
    default: "text-sidebar-foreground hover:bg-background",
    active: "bg-primary/10 text-sidebar-foreground"
  } },
  defaultVariants: { state: "default" }
});
function ye({ icon: t, label: a, isActive: o = !1, badge: n, onClick: r, href: c, className: p, children: u }) {
  const { state: f, containerRef: m } = h(), { side: s } = ft(), N = f === "collapsed", i = d.Children.count(u) > 0, [b, L] = d.useState(o && i), G = d.useId(), W = s === "right" ? "left" : "right", Ie = "linear-gradient(108deg, var(--opacity-white-87) 0.5219%, var(--opacity-white-75) 98.419%)", _e = s === "right" ? "justify-end rounded-l-xl rounded-r-none" : "justify-start rounded-r-xl rounded-l-none", Ee = s === "right" ? "rounded-l-xl" : "rounded-r-xl", Le = d.useMemo(() => ({ getBoundingClientRect: () => {
    const g = m.current, x = g?.getBoundingClientRect(), Y = g?.ownerDocument.defaultView?.innerHeight ?? x?.height ?? 0, O = x ? s === "right" ? x.left : x.right : 0;
    return {
      x: O,
      y: 0,
      top: 0,
      right: O,
      bottom: Y,
      left: O,
      width: 0,
      height: Y
    };
  } }), [m, s]);
  d.useEffect(() => {
    o && i && L(!0);
  }, [o, i]);
  const y = xe(a, n), K = /* @__PURE__ */ (0, e.jsx)("span", {
    "data-slot": "nav-icon",
    className: "flex shrink-0 items-center p-0.5 [&>svg]:size-4",
    children: t
  }), Z = /* @__PURE__ */ (0, e.jsx)("span", {
    className: "flex-1 text-start group-data-[collapsible=icon]:hidden",
    children: a
  }), J = n != null && /* @__PURE__ */ (0, e.jsx)(fe, {
    size: "sm",
    variant: "soft",
    color: o ? "secondary" : "primary",
    className: "group-data-[collapsible=icon]:hidden",
    "aria-hidden": "true",
    children: n
  }), Q = i && /* @__PURE__ */ (0, e.jsx)(re, {
    "aria-hidden": "true",
    className: l("size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-smooth group-data-[collapsible=icon]:hidden motion-reduce:transition-none", b && "rotate-90", o && b && "text-primary")
  }), S = l(Ne({ state: o ? "active" : "default" }), "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", "min-h-11 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:py-2 group-data-[collapsible=icon]:w-11 group-data-[collapsible=icon]:h-11", p), C = o ? { "aria-current": "page" } : {};
  if (N) {
    const g = /* @__PURE__ */ (0, e.jsx)("span", {
      "data-slot": "nav-icon",
      className: "flex shrink-0 items-center justify-center p-0.5 [&>svg]:size-4",
      children: t
    }), x = c ? /* @__PURE__ */ (0, e.jsx)("a", {
      href: c,
      className: l(S),
      "aria-label": y,
      ...C,
      "data-slot": "app-sidebar-nav-item",
      children: g
    }) : /* @__PURE__ */ (0, e.jsx)("button", {
      type: "button",
      onClick: i ? () => L(!b) : r,
      className: l(S, "cursor-pointer"),
      "aria-label": y,
      ...C,
      "data-slot": "app-sidebar-nav-item",
      children: g
    });
    return i ? /* @__PURE__ */ (0, e.jsxs)(Ye, { children: [/* @__PURE__ */ (0, e.jsx)(tt, {
      className: l(S, "cursor-pointer"),
      "aria-label": y,
      "data-slot": "app-sidebar-nav-item",
      children: g
    }), /* @__PURE__ */ (0, e.jsx)(et, {
      side: W,
      align: "start",
      sideOffset: 0,
      alignOffset: 0,
      anchor: Le,
      collisionAvoidance: {
        side: "none",
        align: "none",
        fallbackAxisSide: "none"
      },
      positionMethod: "fixed",
      "aria-label": `${a} sub-navigation`,
      style: { "--app-sidebar-flyout-panel-bg": Ie },
      className: l("flex h-[var(--anchor-height)] w-[276px] border-0 bg-transparent p-0 ring-0 shadow-none", "overflow-clip", _e),
      children: /* @__PURE__ */ (0, e.jsxs)("div", {
        className: l("flex h-full w-64 flex-col gap-0.5 overflow-y-auto p-3 shadow-[var(--shadow-hover-card)]", "supports-backdrop-filter:backdrop-blur-[60px] [background-image:var(--app-sidebar-flyout-panel-bg)] delight-tooltip-stagger", Ee),
        "data-slot": "app-sidebar-nav-flyout-panel",
        role: "group",
        "aria-label": a,
        children: [/* @__PURE__ */ (0, e.jsx)("p", {
          className: "px-2 pb-2 pt-1 text-xs font-semibold text-primary opacity-70",
          "aria-hidden": "true",
          children: a
        }), u]
      })
    })] }) : a ? /* @__PURE__ */ (0, e.jsxs)(F, { children: [/* @__PURE__ */ (0, e.jsx)(M, { render: x }), /* @__PURE__ */ (0, e.jsx)(z, {
      side: W,
      sideOffset: 8,
      children: a
    })] }) : x;
  }
  const Oe = () => {
    i && L(!b), r?.();
  }, X = c && !i ? /* @__PURE__ */ (0, e.jsxs)("a", {
    href: c,
    className: S,
    "aria-label": y,
    ...C,
    "data-slot": "app-sidebar-nav-item",
    children: [
      K,
      Z,
      J,
      Q
    ]
  }) : /* @__PURE__ */ (0, e.jsxs)("button", {
    type: "button",
    onClick: Oe,
    className: l(S, "cursor-pointer"),
    "aria-label": y,
    "aria-expanded": i ? b : void 0,
    "aria-controls": i ? G : void 0,
    ...C,
    "data-slot": "app-sidebar-nav-item",
    children: [
      K,
      Z,
      J,
      Q
    ]
  });
  return i ? /* @__PURE__ */ (0, e.jsxs)(e.Fragment, { children: [X, b && /* @__PURE__ */ (0, e.jsx)("ul", {
    id: G,
    role: "group",
    "aria-label": `${a} sub-navigation`,
    className: "flex flex-col items-start py-1 pl-6",
    children: u
  })] }) : X;
}
ye.displayName = "AppSidebar.NavItem";
function Se({ label: t, badge: a, isActive: o = !1, href: n, onClick: r, className: c }) {
  const p = xe(t, a), u = l(Ne({ state: o ? "active" : "default" }), "min-h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", "transition-[color,background-color,transform] ltr:hover:translate-x-0.5 rtl:hover:-translate-x-0.5 motion-reduce:ltr:hover:translate-x-0 motion-reduce:rtl:hover:translate-x-0", c), f = o ? { "aria-current": "page" } : {}, m = /* @__PURE__ */ (0, e.jsxs)(e.Fragment, { children: [/* @__PURE__ */ (0, e.jsx)("span", {
    className: "flex-1 text-start",
    children: t
  }), a != null && /* @__PURE__ */ (0, e.jsx)(fe, {
    size: "sm",
    variant: "soft",
    color: o ? "secondary" : "primary",
    "aria-hidden": "true",
    children: a
  })] });
  return n ? /* @__PURE__ */ (0, e.jsx)("a", {
    href: n,
    className: u,
    "aria-label": p,
    ...f,
    "data-slot": "app-sidebar-nav-sub",
    children: m
  }) : /* @__PURE__ */ (0, e.jsx)("button", {
    type: "button",
    onClick: r,
    className: l(u, "cursor-pointer delight-selection-press"),
    "aria-label": p,
    ...f,
    "data-slot": "app-sidebar-nav-sub",
    children: m
  });
}
Se.displayName = "AppSidebar.NavSub";
function I({ count: t = 3, className: a }) {
  const o = ge(t, 3);
  return /* @__PURE__ */ (0, e.jsx)(A, {
    className: l("shrink-0 p-0 group-data-[collapsible=icon]:w-auto", a),
    children: /* @__PURE__ */ (0, e.jsx)(w, { children: /* @__PURE__ */ (0, e.jsx)(le, {
      className: "gap-0.5 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:gap-2",
      children: Array.from({ length: o }).map((n, r) => /* @__PURE__ */ (0, e.jsx)(ce, { children: /* @__PURE__ */ (0, e.jsx)(Te, {}) }, `nav-skeleton-${r}`))
    }) })
  });
}
I.displayName = "AppSidebar.NavSkeleton";
j(I, "content");
function q({ label: t = "Recent Chats", children: a, className: o }) {
  const { state: n } = h();
  return n === "collapsed" ? null : /* @__PURE__ */ (0, e.jsxs)(A, {
    "data-slot": "app-sidebar-chat-list",
    className: l("mt-4 flex min-h-0 flex-1 flex-col p-0", o),
    children: [/* @__PURE__ */ (0, e.jsx)(ie, {
      className: "shrink-0 px-3 py-1 text-xs font-bold text-muted-foreground",
      children: t
    }), /* @__PURE__ */ (0, e.jsx)(w, {
      className: "flex-1 overflow-hidden",
      children: /* @__PURE__ */ (0, e.jsx)("div", {
        className: "flex h-full flex-col overflow-y-auto pb-5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        tabIndex: 0,
        role: "list",
        "aria-label": t,
        children: a
      })
    })]
  });
}
q.displayName = "AppSidebar.ChatList";
j(q, "content");
var bt = ne("flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 min-h-11 transition-[color,background-color,transform] duration-200 ease-smooth cursor-pointer motion-reduce:transition-none ltr:hover:translate-x-0.5 rtl:hover:-translate-x-0.5 motion-reduce:ltr:hover:translate-x-0 motion-reduce:rtl:hover:translate-x-0", {
  variants: { state: {
    default: "hover:bg-muted",
    hover: "bg-muted",
    selected: "bg-primary/10"
  } },
  defaultVariants: { state: "default" }
});
function ke({ title: t, time: a, icon: o, isSelected: n = !1, onClick: r, onContextMenu: c, className: p }) {
  const { state: u } = h();
  if (u === "collapsed") {
    const f = /* @__PURE__ */ (0, e.jsx)("button", {
      type: "button",
      onClick: r,
      onContextMenu: c,
      "data-slot": "app-sidebar-chat-item",
      "aria-label": t || void 0,
      className: l("flex size-11 items-center justify-center rounded-md transition-colors duration-200 ease-smooth motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", n ? "bg-primary/10" : "hover:bg-muted", p),
      children: o || /* @__PURE__ */ (0, e.jsx)(be, { className: "size-5 text-secondary-foreground" })
    });
    return !t && !a ? f : /* @__PURE__ */ (0, e.jsxs)(F, { children: [/* @__PURE__ */ (0, e.jsx)(M, { render: f }), /* @__PURE__ */ (0, e.jsx)(z, {
      side: "right",
      sideOffset: 8,
      children: /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex flex-col",
        children: [/* @__PURE__ */ (0, e.jsx)("span", {
          className: "font-medium",
          children: t
        }), a && /* @__PURE__ */ (0, e.jsx)("span", {
          className: "text-xs text-muted-foreground",
          children: a
        })]
      })
    })] });
  }
  return /* @__PURE__ */ (0, e.jsx)("div", {
    role: "listitem",
    children: /* @__PURE__ */ (0, e.jsxs)("button", {
      type: "button",
      onClick: r,
      onContextMenu: c,
      "data-slot": "app-sidebar-chat-item",
      "aria-label": t,
      className: l(bt({ state: n ? "selected" : "default" }), "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", p),
      children: [/* @__PURE__ */ (0, e.jsx)("span", {
        className: "text-base font-semibold text-secondary-foreground truncate",
        children: t
      }), a && /* @__PURE__ */ (0, e.jsx)("span", {
        className: "text-xs font-normal text-muted-foreground shrink-0",
        children: a
      })]
    })
  });
}
ke.displayName = "AppSidebar.ChatItem";
function _({ count: t = 5, label: a = "Recent Chats", className: o }) {
  const n = ge(t, 5);
  return /* @__PURE__ */ (0, e.jsxs)(A, {
    className: l("mt-4 flex min-h-0 flex-1 flex-col p-0 group-data-[collapsible=icon]:hidden", o),
    children: [/* @__PURE__ */ (0, e.jsx)(ie, {
      className: "shrink-0 px-3 py-1 text-xs font-bold text-muted-foreground",
      children: a
    }), /* @__PURE__ */ (0, e.jsx)(w, {
      className: "flex-1 overflow-hidden",
      children: /* @__PURE__ */ (0, e.jsx)("div", {
        className: "flex h-full flex-col overflow-y-auto pb-5",
        children: Array.from({ length: n }).map((r, c) => /* @__PURE__ */ (0, e.jsx)(De, {}, `chat-skeleton-${c}`))
      })
    })]
  });
}
_.displayName = "AppSidebar.ChatListSkeleton";
j(_, "content");
function U({ name: t, subtitle: a, avatarSrc: o, isOnline: n = !1, onExpand: r, className: c }) {
  const { state: p } = h();
  if (p === "collapsed") {
    const u = /* @__PURE__ */ (0, e.jsx)("button", {
      type: "button",
      onClick: r,
      "data-slot": "app-sidebar-account",
      "aria-label": t ? `${t} account menu` : "Account menu",
      "aria-haspopup": "true",
      className: l("flex items-center justify-center rounded-lg transition-opacity duration-200 ease-smooth hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none", c),
      children: /* @__PURE__ */ (0, e.jsx)(ee, {
        src: o,
        alt: t,
        fallback: t,
        size: "sm",
        indicator: n ? "online" : void 0
      })
    });
    return !t && !a ? u : /* @__PURE__ */ (0, e.jsxs)(F, { children: [/* @__PURE__ */ (0, e.jsx)(M, { render: u }), /* @__PURE__ */ (0, e.jsx)(z, {
      side: "right",
      sideOffset: 8,
      children: /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex flex-col",
        children: [t && /* @__PURE__ */ (0, e.jsx)("span", {
          className: "font-medium",
          children: t
        }), a && /* @__PURE__ */ (0, e.jsx)("span", {
          className: "text-xs text-muted-foreground",
          children: a
        })]
      })
    })] });
  }
  return /* @__PURE__ */ (0, e.jsxs)("button", {
    type: "button",
    onClick: r,
    "data-slot": "app-sidebar-account",
    "aria-label": t ? `${t} account menu` : "Account menu",
    "aria-haspopup": "true",
    className: l("flex w-full items-center gap-2 rounded-md p-2 transition-colors duration-200 ease-smooth hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none", c),
    children: [
      /* @__PURE__ */ (0, e.jsx)(ee, {
        src: o,
        alt: t,
        fallback: t,
        size: "sm",
        indicator: n ? "online" : void 0
      }),
      /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex flex-1 flex-col items-start overflow-hidden",
        children: [/* @__PURE__ */ (0, e.jsx)("span", {
          className: "w-full truncate text-start text-sm font-medium text-sidebar-foreground",
          children: t
        }), a && /* @__PURE__ */ (0, e.jsx)("span", {
          className: "w-full truncate text-start text-xs font-light text-sidebar-foreground",
          children: a
        })]
      }),
      /* @__PURE__ */ (0, e.jsx)(re, {
        "aria-hidden": "true",
        className: "size-4 shrink-0 text-muted-foreground"
      })
    ]
  });
}
U.displayName = "AppSidebar.Account";
j(U, "footer");
function E({ className: t }) {
  return /* @__PURE__ */ (0, e.jsx)(Ve, { className: t });
}
E.displayName = "AppSidebar.AccountSkeleton";
j(E, "footer");
function Ce({ navCount: t = 4, chatCount: a = 5, logo: o, compactedLogo: n, collapsible: r = "icon", side: c = "left", rounded: p = !1, sidebarBgColor: u, className: f }) {
  const { state: m } = h();
  return /* @__PURE__ */ (0, e.jsxs)(pe, {
    collapsible: r,
    side: c,
    rounded: p,
    className: l(he(m === "collapsed", u), f),
    children: [
      /* @__PURE__ */ (0, e.jsx)(de, {
        className: "gap-4 pb-0 pt-6 group-data-[collapsible=icon]:px-4",
        children: /* @__PURE__ */ (0, e.jsx)(R, {
          logo: o,
          compactedLogo: n
        })
      }),
      /* @__PURE__ */ (0, e.jsxs)(ue, {
        className: "flex flex-col gap-0 overflow-hidden px-3 py-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-4",
        children: [/* @__PURE__ */ (0, e.jsx)(I, { count: t }), /* @__PURE__ */ (0, e.jsx)(_, { count: a })]
      }),
      /* @__PURE__ */ (0, e.jsx)(se, {
        className: "gap-4 px-4 pb-6 pt-0 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-4",
        children: /* @__PURE__ */ (0, e.jsx)(E, {})
      })
    ]
  });
}
Ce.displayName = "AppSidebar.Skeleton";
function Ae({ logo: t, compactedLogo: a, logoSubtext: o, collapsible: n = "icon", side: r = "left", rounded: c = !1, sidebarBgColor: p, className: u, children: f, ...m }) {
  const { state: s } = h(), N = he(s === "collapsed", p), i = ut(f);
  return /* @__PURE__ */ (0, e.jsx)(ve.Provider, {
    value: { side: r },
    children: /* @__PURE__ */ (0, e.jsxs)(pe, {
      collapsible: n,
      side: r,
      rounded: c,
      className: l(N, u),
      ...m,
      children: [
        /* @__PURE__ */ (0, e.jsx)(de, {
          className: "gap-4 pb-0 pt-6 group-data-[collapsible=icon]:px-4",
          children: /* @__PURE__ */ (0, e.jsx)(R, {
            logo: t,
            compactedLogo: a,
            subtext: o
          })
        }),
        /* @__PURE__ */ (0, e.jsx)(ue, {
          className: "flex flex-col gap-0 overflow-hidden px-3 py-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-4",
          children: i.explicitContent ? i.explicitContent.props.children : i.content
        }),
        /* @__PURE__ */ (0, e.jsx)(se, {
          className: "gap-4 px-4 pb-6 pt-0 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-4",
          children: i.explicitFooter ? i.explicitFooter.props.children : i.footer
        })
      ]
    })
  });
}
Ae.displayName = "AppSidebar";
var v = Object.assign(Ae, {
  Header: H,
  Content: T,
  Footer: D,
  Nav: V,
  NavSection: je,
  NavItem: ye,
  NavSub: Se,
  NavSkeleton: I,
  ChatList: q,
  ChatItem: ke,
  ChatListSkeleton: _,
  Account: U,
  AccountSkeleton: E,
  Skeleton: Ce
}), $ = {
  navItems: "json",
  activeNavItemId: "string",
  account: "json",
  logo: "json",
  collapsible: "string",
  connected: "boolean",
  defaultOpen: "boolean",
  side: "string",
  compactedLogo: "string",
  sidebarBgColor: "string",
  rounded: "boolean",
  logoSubtext: "string"
}, xt = {
  home: Re,
  users: lt,
  calendar: Me,
  "file-text": Be,
  settings: Ue,
  "message-circle": be,
  workflow: dt
}, ae = /* @__PURE__ */ new Set();
function ht(t) {
  return t?.trim().replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/[\s_]+/g, "-").toLowerCase() || void 0;
}
function gt(t) {
  const a = ht(t);
  if (a) {
    const o = xt[a];
    if (o) return d.createElement(o, { "aria-hidden": !0 });
    ae.has(a) || (ae.add(a), console.warn(`[hf-app-sidebar] Unsupported nav item icon "${a}". Falling back to "circle".`));
  }
  return d.createElement(Fe, { "aria-hidden": !0 });
}
function vt(t) {
  return t.type === "section";
}
function oe(t, a) {
  if (t)
    return t.src ? d.createElement("img", {
      src: t.src,
      alt: t.alt || a
    }) : null;
}
var we = class extends Je {
  get propDefs() {
    return $;
  }
  static get observedAttributes() {
    return Object.keys($).map(Ge);
  }
  _renderReact() {
    const t = this._readAllProps(), a = this._getSlot("content"), o = Ke(t.navItems), n = t.account, r = t.logo, c = t.compactedLogo ? oe({
      src: String(t.compactedLogo),
      alt: r?.alt
    }, r?.alt || "Logo") : void 0, p = this;
    function u(s) {
      te(p, "nav-item-click", s);
    }
    function f(s) {
      te(p, "open-change", s);
    }
    const m = [];
    return m.push(d.createElement(v, {
      key: "sidebar",
      collapsible: t.collapsible || "icon",
      side: t.side || "left",
      rounded: t.rounded,
      sidebarBgColor: t.sidebarBgColor,
      logoSubtext: t.logoSubtext,
      logo: oe(r, "Logo"),
      compactedLogo: c
    }, o.length > 0 && d.createElement(v.Nav, { key: "nav" }, ...o.map((s, N) => vt(s) ? d.createElement(v.NavSection, {
      key: s.id || `section-${N}`,
      label: s.label
    }) : d.createElement(v.NavItem, {
      key: s.id,
      icon: gt(s.icon),
      label: s.label,
      isActive: s.isActive || s.id === t.activeNavItemId,
      badge: s.badge,
      href: s.href,
      onClick: () => u(s)
    }, ...s.children ? s.children.map((i, b) => d.createElement(v.NavSub, {
      key: `${s.id}-sub-${b}`,
      label: i.label,
      badge: i.badge,
      href: i.href,
      isActive: i.isActive
    })) : []))), n && d.createElement(v.Account, {
      key: "account",
      name: n.name,
      subtitle: n.subtitle,
      avatarSrc: n.avatarSrc,
      isOnline: n.isOnline
    }))), a && m.push(d.createElement(qe, {
      key: "inset",
      connected: t.connected
    }, We(a))), d.createElement(He, {
      defaultOpen: t.defaultOpen ?? !1,
      onOpenChange: f,
      connected: t.connected
    }, ...m);
  }
};
Ze(we, $);
Qe("hf-app-sidebar", we);
export {
  we as AppSidebarWC,
  we as default
};

//# sourceMappingURL=hf-app-sidebar.js.map