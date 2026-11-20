/* Modified by OpenMeet contributors, 2026: rebrand. See packages/ui/NOTICE. */
import { t as se } from "./dist.js";
import { t as w } from "./createLucideIcon.js";
import { t as ze } from "./calendar.js";
import { t as le } from "./chevron-right.js";
import { t as Me } from "./circle.js";
import { t as Fe } from "./file-text.js";
import { t as Be } from "./house.js";
import { a as ce, c as de, d as pe, f as ue, g as x, h as Re, l as fe, m as He, n as me, o as E, p as Te, r as be, s as L, t as De, u as Ve } from "./sidebar.js";
import { t as Ue } from "./settings.js";
import { t as oe } from "./Avatar.js";
import { a as ne, f as c, i as Ge, l as We, n as qe, o as Ke, t as Ze, u as Je } from "./_shared.js";
import { t as he } from "./Badge.js";
import { t as Qe } from "./Separator3.js";
import { t as ge } from "./BrandIcon.js";
import { n as F, r as B, t as R } from "./tooltip2.js";
import { a as Xe, i as Ye, s as et } from "./Popover2.js";
import * as h from "react";
import b from "react";
import { Fragment as H, jsx as t, jsxs as s } from "react/jsx-runtime";
var tt = [["path", {
  d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719",
  key: "1sd12s"
}]], ve = w("message-circle", tt), at = [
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
], ot = w("panel-left-close", at), nt = [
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
], rt = w("panel-left-open", nt), it = [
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
], st = w("users", it), lt = [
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
], ct = w("workflow", lt);
function xe(e, a) {
  return a == null ? e : `${e}, ${typeof a == "number" ? `${a} ${a === 1 ? "item" : "items"}` : a}`;
}
function Ne(e, a) {
  return e ? "bg-transparent" : a ?? "bg-muted";
}
function ye(e, a) {
  return typeof e == "number" && Number.isFinite(e) && e >= 0 ? Math.floor(e) : a;
}
var T = /* @__PURE__ */ Symbol("AppSidebarImplicitSlot");
function S(e, a) {
  const o = e;
  return o[T] = a, o;
}
function dt(e) {
  return (typeof e == "function" || typeof e == "object" && e !== null) && T in e;
}
function z(e) {
  if (dt(e)) return e[T];
  if (typeof e == "object" && e !== null) {
    const a = e;
    return z(a.type) ?? z(a.render);
  }
}
function pt(e) {
  return h.useMemo(() => {
    const a = {
      header: [],
      content: [],
      footer: [],
      explicitHeader: null,
      explicitContent: null,
      explicitFooter: null
    };
    return h.Children.forEach(e, (o) => {
      if (!h.isValidElement(o)) return;
      const n = o.type;
      if (n === V) {
        a.explicitHeader = o;
        return;
      }
      if (n === U) {
        a.explicitContent = o;
        return;
      }
      if (n === G) {
        a.explicitFooter = o;
        return;
      }
      const r = z(n);
      r === "header" ? a.header.push(o) : r === "content" ? a.content.push(o) : r === "footer" ? a.footer.push(o) : a.content.push(o);
    }), a;
  }, [e]);
}
var Se = h.createContext({ side: "left" });
function ut() {
  return h.useContext(Se);
}
var ft = /* @__PURE__ */ t(ge, {
  icon: "mark",
  size: "lg"
});
function D({ logo: e, compactedLogo: a, subtext: o, className: n, ...r }) {
  const { state: d, toggleSidebar: p } = x(), u = d === "collapsed", f = a ?? ft;
  return u ? /* @__PURE__ */ t("div", {
    "data-slot": "app-sidebar-logo",
    className: c("flex items-center justify-center", n),
    ...r,
    children: /* @__PURE__ */ s("button", {
      type: "button",
      onClick: p,
      className: "group/logo relative flex min-h-11 min-w-11 items-center justify-center rounded-md p-1 transition-colors duration-200 ease-smooth hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
      "aria-label": "Expand sidebar",
      children: [/* @__PURE__ */ t("span", {
        className: "transition-opacity duration-200 ease-smooth group-hover/logo:opacity-0 motion-reduce:transition-none",
        children: f
      }), /* @__PURE__ */ t(rt, { className: "absolute size-5 opacity-0 transition-opacity duration-200 ease-smooth group-hover/logo:opacity-100 motion-reduce:transition-none" })]
    })
  }) : /* @__PURE__ */ s("div", {
    "data-slot": "app-sidebar-logo",
    className: c("flex items-center justify-between px-3", n),
    ...r,
    children: [/* @__PURE__ */ s("div", {
      className: "flex flex-col gap-0",
      children: [/* @__PURE__ */ t("div", {
        className: "flex items-center gap-2",
        children: e || /* @__PURE__ */ s(H, { children: [/* @__PURE__ */ t(ge, {
          icon: "mark",
          size: "lg"
        }), /* @__PURE__ */ t("span", {
          className: "text-lg font-semibold tracking-tight text-foreground",
          children: "OpenMeet"
        })] })
      }), o && /* @__PURE__ */ t("p", {
        className: "text-sm text-sidebar-foreground",
        children: o
      })]
    }), /* @__PURE__ */ t("button", {
      type: "button",
      onClick: p,
      className: "relative flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-200 ease-smooth hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none after:absolute after:-inset-2",
      "aria-label": "Collapse sidebar",
      children: /* @__PURE__ */ t(ot, {
        "aria-hidden": "true",
        className: "size-4"
      })
    })]
  });
}
D.displayName = "AppSidebar.Logo";
function V({ children: e, className: a }) {
  return /* @__PURE__ */ t("div", {
    "data-slot": "app-sidebar-header",
    className: a,
    children: e
  });
}
V.displayName = "AppSidebar.Header";
function U({ children: e, className: a }) {
  return /* @__PURE__ */ t("div", {
    "data-slot": "app-sidebar-content",
    className: a,
    children: e
  });
}
U.displayName = "AppSidebar.Content";
function G({ children: e, className: a }) {
  return /* @__PURE__ */ t("div", {
    "data-slot": "app-sidebar-footer",
    className: a,
    children: e
  });
}
G.displayName = "AppSidebar.Footer";
function W({ children: e, "aria-label": a = "Sidebar navigation", className: o }) {
  const n = /* @__PURE__ */ t(pe, {
    className: "gap-0.5 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:gap-2",
    children: h.Children.map(e, (r) => /* @__PURE__ */ t(ue, { children: r }))
  });
  return /* @__PURE__ */ t(E, {
    "data-slot": "app-sidebar-nav",
    className: c("shrink-0 p-0 group-data-[collapsible=icon]:w-auto", o),
    children: /* @__PURE__ */ t(L, { children: /* @__PURE__ */ t("nav", {
      "aria-label": a,
      children: n
    }) })
  });
}
W.displayName = "AppSidebar.Nav";
S(W, "content");
function ke({ label: e, className: a }) {
  return /* @__PURE__ */ s("div", {
    "data-slot": "app-sidebar-nav-section",
    role: "separator",
    "aria-label": e,
    className: c("py-2", a),
    children: [/* @__PURE__ */ t("div", {
      className: "flex h-8 items-center px-2 group-data-[collapsible=icon]:hidden",
      children: /* @__PURE__ */ t("span", {
        className: "text-xs font-medium text-sidebar-foreground/80",
        children: e
      })
    }), /* @__PURE__ */ s("div", {
      className: "hidden py-2 group-data-[collapsible=icon]:block",
      children: [/* @__PURE__ */ t("span", {
        className: "sr-only",
        children: e
      }), /* @__PURE__ */ t(Qe, { className: "mx-auto w-8" })]
    })]
  });
}
ke.displayName = "AppSidebar.NavSection";
var Ce = se("relative flex w-full items-center gap-1.5 rounded-md px-2 py-2 text-sm font-normal transition-[color,background-color] duration-200 ease-smooth motion-reduce:transition-none", {
  variants: { state: {
    default: "text-sidebar-foreground hover:bg-background",
    active: "bg-primary/10 text-sidebar-foreground"
  } },
  defaultVariants: { state: "default" }
});
function Ae({ icon: e, label: a, isActive: o = !1, badge: n, onClick: r, href: d, className: p, children: u }) {
  const { state: f, containerRef: m } = x(), { side: i } = ut(), k = f === "collapsed", l = h.Children.count(u) > 0, [g, $] = h.useState(o && l), Z = h.useId(), J = i === "right" ? "left" : "right", _e = "linear-gradient(108deg, var(--opacity-white-87) 0.5219%, var(--opacity-white-75) 98.419%)", Pe = i === "right" ? "justify-end rounded-l-xl rounded-r-none" : "justify-start rounded-r-xl rounded-l-none", $e = i === "right" ? "rounded-l-xl" : "rounded-r-xl", je = h.useMemo(() => ({ getBoundingClientRect: () => {
    const N = m.current, v = N?.getBoundingClientRect(), ae = N?.ownerDocument.defaultView?.innerHeight ?? v?.height ?? 0, j = v ? i === "right" ? v.left : v.right : 0;
    return {
      x: j,
      y: 0,
      top: 0,
      right: j,
      bottom: ae,
      left: j,
      width: 0,
      height: ae
    };
  } }), [m, i]);
  h.useEffect(() => {
    o && l && $(!0);
  }, [o, l]);
  const C = xe(a, n), Q = /* @__PURE__ */ t("span", {
    "data-slot": "nav-icon",
    className: "flex shrink-0 items-center p-0.5 [&>svg]:size-4",
    children: e
  }), X = /* @__PURE__ */ t("span", {
    className: "flex-1 text-start group-data-[collapsible=icon]:hidden",
    children: a
  }), Y = n != null && /* @__PURE__ */ t(he, {
    size: "sm",
    variant: "soft",
    color: o ? "secondary" : "primary",
    className: "group-data-[collapsible=icon]:hidden",
    "aria-hidden": "true",
    children: n
  }), ee = l && /* @__PURE__ */ t(le, {
    "aria-hidden": "true",
    className: c("size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-smooth group-data-[collapsible=icon]:hidden motion-reduce:transition-none", g && "rotate-90", o && g && "text-primary")
  }), A = c(Ce({ state: o ? "active" : "default" }), "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", "min-h-11 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:py-2 group-data-[collapsible=icon]:w-11 group-data-[collapsible=icon]:h-11", p), I = o ? { "aria-current": "page" } : {};
  if (k) {
    const N = /* @__PURE__ */ t("span", {
      "data-slot": "nav-icon",
      className: "flex shrink-0 items-center justify-center p-0.5 [&>svg]:size-4",
      children: e
    }), v = d ? /* @__PURE__ */ t("a", {
      href: d,
      className: c(A),
      "aria-label": C,
      ...I,
      "data-slot": "app-sidebar-nav-item",
      children: N
    }) : /* @__PURE__ */ t("button", {
      type: "button",
      onClick: l ? () => $(!g) : r,
      className: c(A, "cursor-pointer"),
      "aria-label": C,
      ...I,
      "data-slot": "app-sidebar-nav-item",
      children: N
    });
    return l ? /* @__PURE__ */ s(Xe, { children: [/* @__PURE__ */ t(et, {
      className: c(A, "cursor-pointer"),
      "aria-label": C,
      "data-slot": "app-sidebar-nav-item",
      children: N
    }), /* @__PURE__ */ t(Ye, {
      side: J,
      align: "start",
      sideOffset: 0,
      alignOffset: 0,
      anchor: je,
      collisionAvoidance: {
        side: "none",
        align: "none",
        fallbackAxisSide: "none"
      },
      positionMethod: "fixed",
      "aria-label": `${a} sub-navigation`,
      style: { "--app-sidebar-flyout-panel-bg": _e },
      className: c("flex h-[var(--anchor-height)] w-[276px] border-0 bg-transparent p-0 ring-0 shadow-none", "overflow-clip", Pe),
      children: /* @__PURE__ */ s("div", {
        className: c("flex h-full w-64 flex-col gap-0.5 overflow-y-auto p-3 shadow-[var(--shadow-hover-card)]", "supports-backdrop-filter:backdrop-blur-[60px] [background-image:var(--app-sidebar-flyout-panel-bg)] delight-tooltip-stagger", $e),
        "data-slot": "app-sidebar-nav-flyout-panel",
        role: "group",
        "aria-label": a,
        children: [/* @__PURE__ */ t("p", {
          className: "px-2 pb-2 pt-1 text-xs font-semibold text-primary opacity-70",
          "aria-hidden": "true",
          children: a
        }), u]
      })
    })] }) : a ? /* @__PURE__ */ s(R, { children: [/* @__PURE__ */ t(B, { render: v }), /* @__PURE__ */ t(F, {
      side: J,
      sideOffset: 8,
      children: a
    })] }) : v;
  }
  const te = d && !l ? /* @__PURE__ */ s("a", {
    href: d,
    className: A,
    "aria-label": C,
    ...I,
    "data-slot": "app-sidebar-nav-item",
    children: [
      Q,
      X,
      Y,
      ee
    ]
  }) : /* @__PURE__ */ s("button", {
    type: "button",
    onClick: () => {
      l && $(!g), r?.();
    },
    className: c(A, "cursor-pointer"),
    "aria-label": C,
    "aria-expanded": l ? g : void 0,
    "aria-controls": l ? Z : void 0,
    ...I,
    "data-slot": "app-sidebar-nav-item",
    children: [
      Q,
      X,
      Y,
      ee
    ]
  });
  return l ? /* @__PURE__ */ s(H, { children: [te, g && /* @__PURE__ */ t("ul", {
    id: Z,
    role: "group",
    "aria-label": `${a} sub-navigation`,
    className: "flex flex-col items-start py-1 pl-6",
    children: u
  })] }) : te;
}
Ae.displayName = "AppSidebar.NavItem";
function we({ label: e, badge: a, isActive: o = !1, href: n, onClick: r, className: d }) {
  const p = xe(e, a), u = c(Ce({ state: o ? "active" : "default" }), "min-h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", "transition-[color,background-color,transform] ltr:hover:translate-x-0.5 rtl:hover:-translate-x-0.5 motion-reduce:ltr:hover:translate-x-0 motion-reduce:rtl:hover:translate-x-0", d), f = o ? { "aria-current": "page" } : {}, m = /* @__PURE__ */ s(H, { children: [/* @__PURE__ */ t("span", {
    className: "flex-1 text-start",
    children: e
  }), a != null && /* @__PURE__ */ t(he, {
    size: "sm",
    variant: "soft",
    color: o ? "secondary" : "primary",
    "aria-hidden": "true",
    children: a
  })] });
  return n ? /* @__PURE__ */ t("a", {
    href: n,
    className: u,
    "aria-label": p,
    ...f,
    "data-slot": "app-sidebar-nav-sub",
    children: m
  }) : /* @__PURE__ */ t("button", {
    type: "button",
    onClick: r,
    className: c(u, "cursor-pointer delight-selection-press"),
    "aria-label": p,
    ...f,
    "data-slot": "app-sidebar-nav-sub",
    children: m
  });
}
we.displayName = "AppSidebar.NavSub";
function O({ count: e = 3, className: a }) {
  const o = ye(e, 3);
  return /* @__PURE__ */ t(E, {
    className: c("shrink-0 p-0 group-data-[collapsible=icon]:w-auto", a),
    children: /* @__PURE__ */ t(L, { children: /* @__PURE__ */ t(pe, {
      className: "gap-0.5 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:gap-2",
      children: Array.from({ length: o }).map((n, r) => /* @__PURE__ */ t(ue, { children: /* @__PURE__ */ t(He, {}) }, `nav-skeleton-${r}`))
    }) })
  });
}
O.displayName = "AppSidebar.NavSkeleton";
S(O, "content");
function q({ label: e = "Recent Chats", children: a, className: o }) {
  const { state: n } = x();
  return n === "collapsed" ? null : /* @__PURE__ */ s(E, {
    "data-slot": "app-sidebar-chat-list",
    className: c("mt-4 flex min-h-0 flex-1 flex-col p-0", o),
    children: [/* @__PURE__ */ t(de, {
      className: "shrink-0 px-3 py-1 text-xs font-bold text-muted-foreground",
      children: e
    }), /* @__PURE__ */ t(L, {
      className: "flex-1 overflow-hidden",
      children: /* @__PURE__ */ t("div", {
        className: "flex h-full flex-col overflow-y-auto pb-5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        tabIndex: 0,
        role: "list",
        "aria-label": e,
        children: a
      })
    })]
  });
}
q.displayName = "AppSidebar.ChatList";
S(q, "content");
var mt = se("flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 min-h-11 transition-[color,background-color,transform] duration-200 ease-smooth cursor-pointer motion-reduce:transition-none ltr:hover:translate-x-0.5 rtl:hover:-translate-x-0.5 motion-reduce:ltr:hover:translate-x-0 motion-reduce:rtl:hover:translate-x-0", {
  variants: { state: {
    default: "hover:bg-muted",
    hover: "bg-muted",
    selected: "bg-primary/10"
  } },
  defaultVariants: { state: "default" }
});
function Ie({ title: e, time: a, icon: o, isSelected: n = !1, onClick: r, onContextMenu: d, className: p }) {
  const { state: u } = x();
  if (u === "collapsed") {
    const f = /* @__PURE__ */ t("button", {
      type: "button",
      onClick: r,
      onContextMenu: d,
      "data-slot": "app-sidebar-chat-item",
      "aria-label": e || void 0,
      className: c("flex size-11 items-center justify-center rounded-md transition-colors duration-200 ease-smooth motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", n ? "bg-primary/10" : "hover:bg-muted", p),
      children: o || /* @__PURE__ */ t(ve, { className: "size-5 text-secondary-foreground" })
    });
    return !e && !a ? f : /* @__PURE__ */ s(R, { children: [/* @__PURE__ */ t(B, { render: f }), /* @__PURE__ */ t(F, {
      side: "right",
      sideOffset: 8,
      children: /* @__PURE__ */ s("div", {
        className: "flex flex-col",
        children: [/* @__PURE__ */ t("span", {
          className: "font-medium",
          children: e
        }), a && /* @__PURE__ */ t("span", {
          className: "text-xs text-muted-foreground",
          children: a
        })]
      })
    })] });
  }
  return /* @__PURE__ */ t("div", {
    role: "listitem",
    children: /* @__PURE__ */ s("button", {
      type: "button",
      onClick: r,
      onContextMenu: d,
      "data-slot": "app-sidebar-chat-item",
      "aria-label": e,
      className: c(mt({ state: n ? "selected" : "default" }), "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", p),
      children: [/* @__PURE__ */ t("span", {
        className: "text-base font-semibold text-secondary-foreground truncate",
        children: e
      }), a && /* @__PURE__ */ t("span", {
        className: "text-xs font-normal text-muted-foreground shrink-0",
        children: a
      })]
    })
  });
}
Ie.displayName = "AppSidebar.ChatItem";
function _({ count: e = 5, label: a = "Recent Chats", className: o }) {
  const n = ye(e, 5);
  return /* @__PURE__ */ s(E, {
    className: c("mt-4 flex min-h-0 flex-1 flex-col p-0 group-data-[collapsible=icon]:hidden", o),
    children: [/* @__PURE__ */ t(de, {
      className: "shrink-0 px-3 py-1 text-xs font-bold text-muted-foreground",
      children: a
    }), /* @__PURE__ */ t(L, {
      className: "flex-1 overflow-hidden",
      children: /* @__PURE__ */ t("div", {
        className: "flex h-full flex-col overflow-y-auto pb-5",
        children: Array.from({ length: n }).map((r, d) => /* @__PURE__ */ t(Te, {}, `chat-skeleton-${d}`))
      })
    })]
  });
}
_.displayName = "AppSidebar.ChatListSkeleton";
S(_, "content");
function K({ name: e, subtitle: a, avatarSrc: o, isOnline: n = !1, onExpand: r, className: d }) {
  const { state: p } = x();
  if (p === "collapsed") {
    const u = /* @__PURE__ */ t("button", {
      type: "button",
      onClick: r,
      "data-slot": "app-sidebar-account",
      "aria-label": e ? `${e} account menu` : "Account menu",
      "aria-haspopup": "true",
      className: c("flex items-center justify-center rounded-lg transition-opacity duration-200 ease-smooth hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none", d),
      children: /* @__PURE__ */ t(oe, {
        src: o,
        alt: e,
        fallback: e,
        size: "sm",
        indicator: n ? "online" : void 0
      })
    });
    return !e && !a ? u : /* @__PURE__ */ s(R, { children: [/* @__PURE__ */ t(B, { render: u }), /* @__PURE__ */ t(F, {
      side: "right",
      sideOffset: 8,
      children: /* @__PURE__ */ s("div", {
        className: "flex flex-col",
        children: [e && /* @__PURE__ */ t("span", {
          className: "font-medium",
          children: e
        }), a && /* @__PURE__ */ t("span", {
          className: "text-xs text-muted-foreground",
          children: a
        })]
      })
    })] });
  }
  return /* @__PURE__ */ s("button", {
    type: "button",
    onClick: r,
    "data-slot": "app-sidebar-account",
    "aria-label": e ? `${e} account menu` : "Account menu",
    "aria-haspopup": "true",
    className: c("flex w-full items-center gap-2 rounded-md p-2 transition-colors duration-200 ease-smooth hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none", d),
    children: [
      /* @__PURE__ */ t(oe, {
        src: o,
        alt: e,
        fallback: e,
        size: "sm",
        indicator: n ? "online" : void 0
      }),
      /* @__PURE__ */ s("div", {
        className: "flex flex-1 flex-col items-start overflow-hidden",
        children: [/* @__PURE__ */ t("span", {
          className: "w-full truncate text-start text-sm font-medium text-sidebar-foreground",
          children: e
        }), a && /* @__PURE__ */ t("span", {
          className: "w-full truncate text-start text-xs font-light text-sidebar-foreground",
          children: a
        })]
      }),
      /* @__PURE__ */ t(le, {
        "aria-hidden": "true",
        className: "size-4 shrink-0 text-muted-foreground"
      })
    ]
  });
}
K.displayName = "AppSidebar.Account";
S(K, "footer");
function P({ className: e }) {
  return /* @__PURE__ */ t(De, { className: e });
}
P.displayName = "AppSidebar.AccountSkeleton";
S(P, "footer");
function Ee({ navCount: e = 4, chatCount: a = 5, logo: o, compactedLogo: n, collapsible: r = "icon", side: d = "left", rounded: p = !1, sidebarBgColor: u, className: f }) {
  const { state: m } = x();
  return /* @__PURE__ */ s(me, {
    collapsible: r,
    side: d,
    rounded: p,
    className: c(Ne(m === "collapsed", u), f),
    children: [
      /* @__PURE__ */ t(fe, {
        className: "gap-4 pb-0 pt-6 group-data-[collapsible=icon]:px-4",
        children: /* @__PURE__ */ t(D, {
          logo: o,
          compactedLogo: n
        })
      }),
      /* @__PURE__ */ s(be, {
        className: "flex flex-col gap-0 overflow-hidden px-3 py-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-4",
        children: [/* @__PURE__ */ t(O, { count: e }), /* @__PURE__ */ t(_, { count: a })]
      }),
      /* @__PURE__ */ t(ce, {
        className: "gap-4 px-4 pb-6 pt-0 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-4",
        children: /* @__PURE__ */ t(P, {})
      })
    ]
  });
}
Ee.displayName = "AppSidebar.Skeleton";
function Le({ logo: e, compactedLogo: a, logoSubtext: o, collapsible: n = "icon", side: r = "left", rounded: d = !1, sidebarBgColor: p, className: u, children: f, ...m }) {
  const { state: i } = x(), k = Ne(i === "collapsed", p), l = pt(f);
  return /* @__PURE__ */ t(Se.Provider, {
    value: { side: r },
    children: /* @__PURE__ */ s(me, {
      collapsible: n,
      side: r,
      rounded: d,
      className: c(k, u),
      ...m,
      children: [
        /* @__PURE__ */ t(fe, {
          className: "gap-4 pb-0 pt-6 group-data-[collapsible=icon]:px-4",
          children: /* @__PURE__ */ t(D, {
            logo: e,
            compactedLogo: a,
            subtext: o
          })
        }),
        /* @__PURE__ */ t(be, {
          className: "flex flex-col gap-0 overflow-hidden px-3 py-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-4",
          children: l.explicitContent ? l.explicitContent.props.children : l.content
        }),
        /* @__PURE__ */ t(ce, {
          className: "gap-4 px-4 pb-6 pt-0 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-4",
          children: l.explicitFooter ? l.explicitFooter.props.children : l.footer
        })
      ]
    })
  });
}
Le.displayName = "AppSidebar";
var y = Object.assign(Le, {
  Header: V,
  Content: U,
  Footer: G,
  Nav: W,
  NavSection: ke,
  NavItem: Ae,
  NavSub: we,
  NavSkeleton: O,
  ChatList: q,
  ChatItem: Ie,
  ChatListSkeleton: _,
  Account: K,
  AccountSkeleton: P,
  Skeleton: Ee
}), M = {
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
}, bt = {
  home: Be,
  users: st,
  calendar: ze,
  "file-text": Fe,
  settings: Ue,
  "message-circle": ve,
  workflow: ct
}, re = /* @__PURE__ */ new Set();
function ht(e) {
  return e?.trim().replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/[\s_]+/g, "-").toLowerCase() || void 0;
}
function gt(e) {
  const a = ht(e);
  if (a) {
    const o = bt[a];
    if (o) return b.createElement(o, { "aria-hidden": !0 });
    re.has(a) || (re.add(a), console.warn(`[hf-app-sidebar] Unsupported nav item icon "${a}". Falling back to "circle".`));
  }
  return b.createElement(Me, { "aria-hidden": !0 });
}
function vt(e) {
  return e.type === "section";
}
function ie(e, a) {
  if (e)
    return e.src ? b.createElement("img", {
      src: e.src,
      alt: e.alt || a
    }) : null;
}
var Oe = class extends Ze {
  get propDefs() {
    return M;
  }
  static get observedAttributes() {
    return Object.keys(M).map(Ge);
  }
  _renderReact() {
    const e = this._readAllProps(), a = this._getSlot("content"), o = qe(e.navItems), n = e.account, r = e.logo, d = e.compactedLogo ? ie({
      src: String(e.compactedLogo),
      alt: r?.alt
    }, r?.alt || "Logo") : void 0, p = this;
    function u(i) {
      ne(p, "nav-item-click", i);
    }
    function f(i) {
      ne(p, "open-change", i);
    }
    const m = [];
    return m.push(b.createElement(y, {
      key: "sidebar",
      collapsible: e.collapsible || "icon",
      side: e.side || "left",
      rounded: e.rounded,
      sidebarBgColor: e.sidebarBgColor,
      logoSubtext: e.logoSubtext,
      logo: ie(r, "Logo"),
      compactedLogo: d
    }, o.length > 0 && b.createElement(y.Nav, { key: "nav" }, ...o.map((i, k) => vt(i) ? b.createElement(y.NavSection, {
      key: i.id || `section-${k}`,
      label: i.label
    }) : b.createElement(y.NavItem, {
      key: i.id,
      icon: gt(i.icon),
      label: i.label,
      isActive: i.isActive || i.id === e.activeNavItemId,
      badge: i.badge,
      href: i.href,
      onClick: () => u(i)
    }, ...i.children ? i.children.map((l, g) => b.createElement(y.NavSub, {
      key: `${i.id}-sub-${g}`,
      label: l.label,
      badge: l.badge,
      href: l.href,
      isActive: l.isActive
    })) : []))), n && b.createElement(y.Account, {
      key: "account",
      name: n.name,
      subtitle: n.subtitle,
      avatarSrc: n.avatarSrc,
      isOnline: n.isOnline
    }))), a && m.push(b.createElement(Ve, {
      key: "inset",
      connected: e.connected
    }, We(a))), b.createElement(Re, {
      defaultOpen: e.defaultOpen ?? !1,
      onOpenChange: f,
      connected: e.connected
    }, ...m);
  }
};
Ke(Oe, M);
Je("hf-app-sidebar", Oe);
export {
  Oe as AppSidebarWC,
  Oe as default
};

//# sourceMappingURL=hf-app-sidebar.js.map