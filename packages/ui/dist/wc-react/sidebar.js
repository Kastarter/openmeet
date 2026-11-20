import { t as xe } from "./dist.js";
import { t as Se } from "./createLucideIcon.js";
import { u as w } from "./useRenderElement.js";
import { t as ye } from "./Button.js";
import { f as i } from "./_shared.js";
import { t as Ne } from "./create-safe-context.js";
import { t as M } from "./useRender.js";
import { t as we } from "./separator2.js";
import { t as S } from "./skeleton.js";
import { t as Me } from "./input3.js";
import { t as ke } from "./close-button.js";
import { a as _e, c as K, i as Ce, l as Ie, n as Te, s as ze, t as De } from "./DialogTrigger.js";
import { t as Ee } from "./DialogRoot.js";
import { n as Be, r as Pe, t as Re } from "./tooltip2.js";
import * as n from "react";
import { jsx as t, jsxs as b } from "react/jsx-runtime";
var Ae = [["rect", {
  width: "18",
  height: "18",
  x: "3",
  y: "3",
  rx: "2",
  key: "afitv7"
}], ["path", {
  d: "M9 3v18",
  key: "fh3hqa"
}]], Oe = Se("panel-left", Ae);
function F({ ...e }) {
  return /* @__PURE__ */ t(Ee, {
    "data-slot": "sheet",
    ...e
  });
}
function $({ ...e }) {
  return /* @__PURE__ */ t(De, {
    "data-slot": "sheet-trigger",
    ...e
  });
}
function q({ ...e }) {
  return /* @__PURE__ */ t(K, {
    "data-slot": "sheet-close",
    ...e
  });
}
function R({ ...e }) {
  return /* @__PURE__ */ t(Ce, {
    "data-slot": "sheet-portal",
    ...e
  });
}
function A({ className: e, disableAnimation: a, disableBackdropBlur: r, ...o }) {
  return /* @__PURE__ */ t(Ie, {
    "data-slot": "sheet-overlay",
    className: i("bg-background/80/10 fixed inset-0 z-50", !a && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 duration-100 data-ending-style:opacity-0 data-starting-style:opacity-0", !r && "supports-backdrop-filter:backdrop-blur-xs", e),
    ...o
  });
}
function O({ className: e, children: a, side: r = "right", showCloseButton: o = !0, disableAnimation: d, disableBackdropBlur: l, ...u }) {
  return /* @__PURE__ */ b(R, { children: [/* @__PURE__ */ t(A, {
    disableAnimation: d,
    disableBackdropBlur: l
  }), /* @__PURE__ */ b(_e, {
    "data-slot": "sheet-content",
    "data-side": r,
    className: i("bg-background fixed z-50 flex flex-col gap-4 bg-clip-padding text-sm shadow-lg data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm", !d && "data-open:animate-in data-closed:animate-out data-[side=right]:data-closed:slide-out-to-right-10 data-[side=right]:data-open:slide-in-from-right-10 data-[side=left]:data-closed:slide-out-to-left-10 data-[side=left]:data-open:slide-in-from-left-10 data-[side=top]:data-closed:slide-out-to-top-10 data-[side=top]:data-open:slide-in-from-top-10 data-closed:fade-out-0 data-open:fade-in-0 data-[side=bottom]:data-closed:slide-out-to-bottom-10 data-[side=bottom]:data-open:slide-in-from-bottom-10 transition duration-200 ease-in-out", e),
    ...u,
    children: [a, o && /* @__PURE__ */ t(K, { render: /* @__PURE__ */ t(ke, { className: "absolute top-4 end-4" }) })]
  })] });
}
function L({ className: e, ...a }) {
  return /* @__PURE__ */ t("div", {
    "data-slot": "sheet-header",
    className: i("gap-1.5 p-4 flex flex-col", e),
    ...a
  });
}
function V({ className: e, ...a }) {
  return /* @__PURE__ */ t("div", {
    "data-slot": "sheet-footer",
    className: i("gap-2 p-4 mt-auto flex flex-col", e),
    ...a
  });
}
function G({ className: e, ...a }) {
  return /* @__PURE__ */ t(Te, {
    "data-slot": "sheet-title",
    className: i("text-foreground font-medium", e),
    ...a
  });
}
function H({ className: e, ...a }) {
  return /* @__PURE__ */ t(ze, {
    "data-slot": "sheet-description",
    className: i("text-muted-foreground text-sm", e),
    ...a
  });
}
$.displayName = "Sheet.Trigger";
q.displayName = "Sheet.Close";
R.displayName = "Sheet.Portal";
A.displayName = "Sheet.Overlay";
O.displayName = "Sheet.Content";
L.displayName = "Sheet.Header";
V.displayName = "Sheet.Footer";
G.displayName = "Sheet.Title";
H.displayName = "Sheet.Description";
F.displayName = "Sheet";
var Le = Object.assign(F, {
  Trigger: $,
  Close: q,
  Portal: R,
  Overlay: A,
  Content: O,
  Header: L,
  Footer: V,
  Title: G,
  Description: H
});
function Ge() {
  const [e, a] = n.useState(!1);
  return n.useEffect(() => {
    const r = window.matchMedia("(max-width: 767px)"), o = (d) => {
      a(d.matches);
    };
    return o(r), r.addEventListener ? r.addEventListener("change", o) : "addListener" in r && r.addListener(o), () => {
      r.removeEventListener ? r.removeEventListener("change", o) : "removeListener" in r && r.removeListener(o);
    };
  }, []), e;
}
var He = "sidebar_state", je = 3600 * 24 * 7, I = "324px", E = "18rem", B = "108px", Ke = "b", [W, T] = Ne("SidebarProvider");
function Fe({ defaultOpen: e = !1, open: a, onOpenChange: r, connected: o = !0, loading: d = !1, contentBgColor: l, className: u, style: p, children: f, ...m }) {
  const c = Ge(), [g, k] = n.useState(!1), [y, z] = n.useState(e), h = a ?? y, _ = n.useRef(h);
  _.current = h;
  const v = n.useCallback((s) => {
    const x = typeof s == "function" ? s(_.current) : s;
    r ? r(x) : z(x), document.cookie = `${He}=${x}; path=/; max-age=${je}`;
  }, [r]), N = n.useCallback(() => c ? k((s) => !s) : v((s) => !s), [c, v]), D = n.useRef(null), he = n.useRef(null);
  n.useEffect(() => {
    const s = (C) => {
      C.key === Ke && (C.metaKey || C.ctrlKey) && (C.preventDefault(), N());
    }, x = D.current?.ownerDocument.defaultView ?? window;
    if (x)
      return x.addEventListener("keydown", s), () => x.removeEventListener("keydown", s);
  }, [N]), n.useEffect(() => {
    const s = D.current?.ownerDocument.documentElement ?? document.documentElement;
    return s.style.setProperty("--sidebar-width", I), s.style.setProperty("--sidebar-width-mobile", E), s.style.setProperty("--sidebar-width-icon", B), c ? (s.style.setProperty("--sidebar-mobile", "1"), s.style.setProperty("--sidebar-width-current", E), s.dataset.sidebarMobile = "true") : (s.style.setProperty("--sidebar-mobile", "0"), s.style.setProperty("--sidebar-width-current", I), s.dataset.sidebarMobile = "false"), () => {
      s.style.removeProperty("--sidebar-mobile"), s.style.removeProperty("--sidebar-width"), s.style.removeProperty("--sidebar-width-mobile"), s.style.removeProperty("--sidebar-width-icon"), s.style.removeProperty("--sidebar-width-current"), delete s.dataset.sidebarMobile;
    };
  }, [c]);
  const j = h ? "expanded" : "collapsed", ve = n.useMemo(() => ({
    state: j,
    open: h,
    setOpen: v,
    isMobile: c,
    openMobile: g,
    setOpenMobile: k,
    toggleSidebar: N,
    connected: o,
    loading: d,
    contentBgColor: l,
    containerRef: he
  }), [
    j,
    h,
    v,
    c,
    g,
    N,
    o,
    d,
    l
  ]);
  return /* @__PURE__ */ t(W.Provider, {
    value: ve,
    children: /* @__PURE__ */ t("div", {
      ref: D,
      "data-slot": "sidebar-wrapper",
      style: {
        "--sidebar-width": I,
        "--sidebar-width-icon": B,
        ...p
      },
      className: i("group/sidebar-wrapper flex w-full", o ? "h-full" : "min-h-svh", u),
      ...m,
      children: f
    })
  });
}
Fe.displayName = "SidebarProvider";
function P({ side: e = "left", collapsible: a = "offcanvas", width: r = I, collapsedWidth: o = B, mobileWidth: d = E, offsetTop: l = "0px", offsetBottom: u = "0px", rounded: p = !1, className: f, style: m, children: c, ...g }) {
  const { isMobile: k, state: y, openMobile: z, setOpenMobile: h, connected: _, containerRef: v } = T(), N = n.useMemo(() => p ? e === "left" ? "rounded-r-(--sidebar-radius,0.5rem)" : "rounded-l-(--sidebar-radius,0.5rem)" : "", [p, e]);
  return _ ? /* @__PURE__ */ t("div", {
    ref: v,
    "data-slot": "sidebar",
    "data-state": y,
    "data-collapsible": y === "collapsed" ? a : "",
    "data-connected": "true",
    className: i("group text-sidebar-foreground flex h-full w-full flex-col overflow-hidden", f),
    style: {
      "--sidebar-width": r,
      "--sidebar-width-icon": o,
      ...m
    },
    ...g,
    children: c
  }) : a === "none" ? /* @__PURE__ */ t("div", {
    "data-slot": "sidebar",
    className: i("bg-sidebar text-sidebar-foreground flex h-full w-(--sidebar-width) flex-col", f),
    ...g,
    children: c
  }) : k ? /* @__PURE__ */ t(Le, {
    open: z,
    onOpenChange: h,
    ...g,
    children: /* @__PURE__ */ b(O, {
      "data-sidebar": "sidebar",
      "data-slot": "sidebar",
      "data-mobile": "true",
      className: "bg-sidebar text-sidebar-foreground w-(--sidebar-width) p-0 [&>button]:hidden",
      style: { "--sidebar-width": d },
      side: e,
      children: [/* @__PURE__ */ b(L, {
        className: "sr-only",
        children: [/* @__PURE__ */ t(G, { children: "Sidebar" }), /* @__PURE__ */ t(H, { children: "Displays the mobile sidebar." })]
      }), /* @__PURE__ */ t("div", {
        className: "flex h-full w-full flex-col",
        children: c
      })]
    })
  }) : /* @__PURE__ */ b("div", {
    className: "group peer text-sidebar-foreground hidden md:block",
    "data-state": y,
    "data-collapsible": y === "collapsed" ? a : "",
    "data-side": e,
    "data-slot": "sidebar",
    children: [/* @__PURE__ */ t("div", {
      "data-slot": "sidebar-gap-container",
      className: i("grid transition-[grid-template-columns] duration-200 ease-linear motion-reduce:transition-none", "grid-cols-[var(--sidebar-width)]", "group-data-[collapsible=offcanvas]:grid-cols-[0fr]", "group-data-[side=right]:rotate-180", "group-data-[collapsible=icon]:grid-cols-[var(--sidebar-width-icon)]"),
      children: /* @__PURE__ */ t("div", {
        "data-slot": "sidebar-gap",
        className: "overflow-hidden bg-transparent"
      })
    }), /* @__PURE__ */ t("div", {
      ref: v,
      "data-slot": "sidebar-container",
      style: {
        "--sidebar-width": r,
        "--sidebar-width-icon": o,
        "--sidebar-offset-top": l,
        "--sidebar-offset-bottom": u,
        ...m
      },
      className: i("fixed z-10 hidden transition-[left,right,width,height,top,bottom] duration-200 ease-linear will-change-[width,transform] motion-reduce:transition-none md:flex", "w-(--sidebar-width)", "top-[var(--sidebar-offset-top)] bottom-[var(--sidebar-offset-bottom)] h-[calc(100svh-var(--sidebar-offset-top)-var(--sidebar-offset-bottom))]", e === "left" ? "left-0 group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]" : "right-0 group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]", "group-data-[collapsible=icon]:w-(--sidebar-width-icon)", f),
      ...g,
      children: /* @__PURE__ */ t("div", {
        "data-sidebar": "sidebar",
        "data-slot": "sidebar-inner",
        className: i("flex size-full flex-col", N),
        children: c
      })
    })]
  });
}
P.displayName = "Sidebar";
function U({ className: e, onClick: a, ...r }) {
  const { toggleSidebar: o, open: d } = T();
  return /* @__PURE__ */ b(ye, {
    "data-sidebar": "trigger",
    "data-slot": "sidebar-trigger",
    appearance: "ghost",
    variant: "secondary",
    size: "icon-sm",
    "aria-label": "Toggle sidebar",
    "aria-expanded": d,
    className: i(e),
    onClick: (l) => {
      a?.(l), o();
    },
    ...r,
    children: [/* @__PURE__ */ t(Oe, { "aria-hidden": "true" }), /* @__PURE__ */ t("span", {
      className: "sr-only",
      children: "Toggle Sidebar"
    })]
  });
}
U.displayName = "SidebarTrigger";
function X({ className: e, ...a }) {
  const { toggleSidebar: r } = T();
  return /* @__PURE__ */ t("button", {
    "data-sidebar": "rail",
    "data-slot": "sidebar-rail",
    "aria-label": "Toggle Sidebar",
    tabIndex: -1,
    onClick: r,
    title: "Toggle Sidebar",
    className: i("hover:after:bg-sidebar-border absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 transition-all ease-linear motion-reduce:transition-none group-data-[side=left]:-right-4 group-data-[side=right]:left-0 after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] sm:flex", "in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize", "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize", "hover:group-data-[collapsible=offcanvas]:bg-sidebar group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full", "[[data-side=left][data-collapsible=offcanvas]_&]:-right-2", "[[data-side=right][data-collapsible=offcanvas]_&]:-left-2", e),
    ...a
  });
}
X.displayName = "SidebarRail";
function Y({ className: e, connected: a, contentBgColor: r, ...o }) {
  const d = n.useContext(W), l = a ?? d?.connected ?? !1, u = d?.isMobile ?? !1, p = r ?? d?.contentBgColor ?? "bg-background";
  return l ? /* @__PURE__ */ t("main", {
    "data-slot": "sidebar-inset",
    "data-connected": "true",
    "data-mobile": u ? "true" : "false",
    className: i("relative flex h-full w-full flex-1 flex-col overflow-hidden", p, u && "p-0", e),
    ...o
  }) : /* @__PURE__ */ t("main", {
    "data-slot": "sidebar-inset",
    "data-mobile": u ? "true" : "false",
    className: i(p, "relative flex w-full flex-1 flex-col", e),
    ...o
  });
}
Y.displayName = "SidebarInset";
function J({ className: e, ...a }) {
  return /* @__PURE__ */ t(Me, {
    "data-slot": "sidebar-input",
    "data-sidebar": "input",
    className: i("bg-background h-8 w-full shadow-none", e),
    ...a
  });
}
J.displayName = "SidebarInput";
function Q({ className: e, ...a }) {
  return /* @__PURE__ */ t("div", {
    "data-slot": "sidebar-header",
    "data-sidebar": "header",
    className: i("gap-[var(--sidebar-gap,0.5rem)] p-[var(--sidebar-padding-inner,0.5rem)] flex shrink-0 flex-col", e),
    ...a
  });
}
Q.displayName = "SidebarHeader";
function Z({ className: e, ...a }) {
  return /* @__PURE__ */ t("div", {
    "data-slot": "sidebar-footer",
    "data-sidebar": "footer",
    className: i("gap-[var(--sidebar-gap,0.5rem)] p-[var(--sidebar-padding-inner,0.5rem)] flex shrink-0 flex-col", e),
    ...a
  });
}
Z.displayName = "SidebarFooter";
function ee({ className: e, ...a }) {
  return /* @__PURE__ */ t(we, {
    "data-slot": "sidebar-separator",
    "data-sidebar": "separator",
    className: i("bg-sidebar-border mx-2 w-auto", e),
    ...a
  });
}
ee.displayName = "SidebarSeparator";
function ae({ className: e, ...a }) {
  return /* @__PURE__ */ t("div", {
    "data-slot": "sidebar-content",
    "data-sidebar": "content",
    className: i("no-scrollbar gap-[var(--sidebar-gap,0.5rem)] flex min-h-0 flex-1 flex-col overflow-auto group-data-[collapsible=icon]:overflow-hidden", e),
    ...a
  });
}
ae.displayName = "SidebarContent";
function te({ className: e, ...a }) {
  return /* @__PURE__ */ t("div", {
    "data-slot": "sidebar-group",
    "data-sidebar": "group",
    className: i("p-[var(--sidebar-padding-inner,0.5rem)] relative flex w-full min-w-0 flex-col", e),
    ...a
  });
}
te.displayName = "SidebarGroup";
function re({ className: e, render: a, ...r }) {
  return M({
    defaultTagName: "div",
    props: w({ className: i("text-sidebar-foreground/80 ring-sidebar-ring h-8 rounded-md px-2 text-xs font-medium transition-[transform,opacity] duration-200 ease-linear motion-reduce:transition-none group-data-[collapsible=icon]:-translate-y-8 group-data-[collapsible=icon]:opacity-0 focus-visible:ring-2 [&>svg]:size-4 flex shrink-0 items-center outline-hidden [&>svg]:shrink-0", e) }, r),
    render: a,
    state: {
      slot: "sidebar-group-label",
      sidebar: "group-label"
    }
  });
}
re.displayName = "SidebarGroupLabel";
function ie({ className: e, render: a, ...r }) {
  return M({
    defaultTagName: "button",
    props: w({ className: i("text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground absolute top-3.5 end-3 w-5 rounded-md p-0 focus-visible:ring-2 [&>svg]:size-4 flex aspect-square items-center justify-center outline-hidden transition-transform motion-reduce:transition-none [&>svg]:shrink-0 after:absolute after:-inset-2 group-data-[collapsible=icon]:hidden", e) }, r),
    render: a,
    state: {
      slot: "sidebar-group-action",
      sidebar: "group-action"
    }
  });
}
ie.displayName = "SidebarGroupAction";
function oe({ className: e, ...a }) {
  return /* @__PURE__ */ t("div", {
    "data-slot": "sidebar-group-content",
    "data-sidebar": "group-content",
    className: i("text-sm w-full", e),
    ...a
  });
}
oe.displayName = "SidebarGroupContent";
function se({ className: e, ...a }) {
  return /* @__PURE__ */ t("ul", {
    "data-slot": "sidebar-menu",
    "data-sidebar": "menu",
    className: i("gap-[var(--sidebar-gap,0.5rem)] flex w-full min-w-0 flex-col", e),
    ...a
  });
}
se.displayName = "SidebarMenu";
function de({ className: e, ...a }) {
  return /* @__PURE__ */ t("li", {
    "data-slot": "sidebar-menu-item",
    "data-sidebar": "menu-item",
    className: i("group/menu-item relative", e),
    ...a
  });
}
de.displayName = "SidebarMenuItem";
var $e = xe("ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground data-open:hover:bg-sidebar-accent data-open:hover:text-sidebar-accent-foreground gap-2 rounded-md p-2 text-left text-sm transition-[width,height,padding] motion-reduce:transition-none group-has-data-[sidebar=menu-action]/menu-item:pe-8 group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! focus-visible:ring-2 data-active:font-medium peer/menu-button flex w-full items-center overflow-hidden outline-hidden group/menu-button disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&>span:last-child]:truncate [&_svg]:size-4 [&_svg]:shrink-0", {
  variants: {
    variant: {
      default: "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
      outline: "bg-background hover:bg-sidebar-accent hover:text-sidebar-accent-foreground shadow-[0_0_0_1px_var(--sidebar-border)] hover:shadow-[0_0_0_1px_var(--sidebar-accent)]"
    },
    size: {
      default: "min-h-11 text-sm",
      sm: "min-h-8 text-xs",
      lg: "h-12 text-sm group-data-[collapsible=icon]:p-0!"
    }
  },
  defaultVariants: {
    variant: "default",
    size: "default"
  }
});
function ne({ render: e, isActive: a = !1, variant: r = "default", size: o = "default", tooltip: d, className: l, ...u }) {
  const { isMobile: p, state: f } = T(), m = M({
    defaultTagName: "button",
    props: w({ className: i($e({
      variant: r,
      size: o
    }), l) }, u),
    render: d ? Pe : e,
    state: {
      slot: "sidebar-menu-button",
      sidebar: "menu-button",
      size: o,
      active: a
    }
  });
  return d ? (typeof d == "string" && (d = { children: d }), /* @__PURE__ */ b(Re, { children: [m, /* @__PURE__ */ t(Be, {
    side: "right",
    align: "center",
    hidden: f !== "collapsed" || p,
    ...d
  })] })) : m;
}
ne.displayName = "SidebarMenuButton";
function le({ className: e, render: a, showOnHover: r = !1, ...o }) {
  return M({
    defaultTagName: "button",
    props: w({ className: i("text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground peer-hover/menu-button:text-sidebar-accent-foreground absolute top-1.5 right-1 aspect-square w-5 rounded-md p-0 peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 focus-visible:ring-2 [&>svg]:size-4 flex items-center justify-center outline-hidden transition-transform motion-reduce:transition-none group-data-[collapsible=icon]:hidden after:absolute after:-inset-2 [&>svg]:shrink-0", r && "peer-data-active/menu-button:text-sidebar-accent-foreground group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 data-open:opacity-100 md:opacity-0", e) }, o),
    render: a,
    state: {
      slot: "sidebar-menu-action",
      sidebar: "menu-action"
    }
  });
}
le.displayName = "SidebarMenuAction";
function ue({ className: e, ...a }) {
  return /* @__PURE__ */ t("div", {
    "data-slot": "sidebar-menu-badge",
    "data-sidebar": "menu-badge",
    className: i("text-sidebar-foreground peer-hover/menu-button:text-sidebar-accent-foreground peer-data-active/menu-button:text-sidebar-accent-foreground pointer-events-none absolute end-1 flex h-5 min-w-5 rounded-md px-1 text-xs font-medium peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 flex items-center justify-center tabular-nums select-none group-data-[collapsible=icon]:hidden", e),
    ...a
  });
}
ue.displayName = "SidebarMenuBadge";
function ce({ className: e, showIcon: a = !1, ...r }) {
  const [o] = n.useState(() => `${Math.floor(Math.random() * 40) + 50}%`);
  return /* @__PURE__ */ b("div", {
    "data-slot": "sidebar-menu-skeleton",
    "data-sidebar": "menu-skeleton",
    className: i("h-8 gap-2 rounded-md px-2 flex items-center", e),
    ...r,
    children: [a && /* @__PURE__ */ t(S, {
      className: "size-4 rounded-md",
      "data-sidebar": "menu-skeleton-icon"
    }), /* @__PURE__ */ t(S, {
      className: "h-4 max-w-(--skeleton-width) flex-1",
      "data-sidebar": "menu-skeleton-text",
      style: { "--skeleton-width": o }
    })]
  });
}
ce.displayName = "SidebarMenuSkeleton";
function be({ className: e, ...a }) {
  return /* @__PURE__ */ b("div", {
    "data-slot": "sidebar-nav-skeleton",
    "data-sidebar": "nav-skeleton",
    className: i("flex h-10 w-full items-center gap-3 rounded-md px-3 py-2", "group-data-[collapsible=icon]:h-11 group-data-[collapsible=icon]:w-[76px] group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:py-3", e),
    ...a,
    children: [/* @__PURE__ */ t(S, { className: "size-5 shrink-0 rounded" }), /* @__PURE__ */ t(S, { className: "h-4 flex-1 group-data-[collapsible=icon]:hidden" })]
  });
}
be.displayName = "SidebarNavSkeleton";
function pe({ className: e, ...a }) {
  return /* @__PURE__ */ b("div", {
    "data-slot": "sidebar-account-skeleton",
    "data-sidebar": "account-skeleton",
    className: i("flex w-full items-center gap-2 rounded-md p-2", e),
    ...a,
    children: [/* @__PURE__ */ t(S, { className: "size-8 shrink-0 rounded-lg" }), /* @__PURE__ */ b("div", {
      className: "flex flex-1 flex-col gap-1 group-data-[collapsible=icon]:hidden",
      children: [/* @__PURE__ */ t(S, { className: "h-3.5 w-20" }), /* @__PURE__ */ t(S, { className: "h-3 w-16" })]
    })]
  });
}
pe.displayName = "SidebarAccountSkeleton";
function fe({ className: e, ...a }) {
  return /* @__PURE__ */ t("ul", {
    "data-slot": "sidebar-menu-sub",
    "data-sidebar": "menu-sub",
    className: i("border-sidebar-border mx-3.5 translate-x-px gap-[var(--sidebar-gap,0.5rem)] border-l px-2.5 py-0.5 group-data-[collapsible=icon]:hidden flex min-w-0 flex-col", e),
    ...a
  });
}
fe.displayName = "SidebarMenuSub";
function me({ className: e, ...a }) {
  return /* @__PURE__ */ t("li", {
    "data-slot": "sidebar-menu-sub-item",
    "data-sidebar": "menu-sub-item",
    className: i("group/menu-sub-item relative", e),
    ...a
  });
}
me.displayName = "SidebarMenuSubItem";
function ge({ render: e, size: a = "md", isActive: r = !1, className: o, ...d }) {
  return M({
    defaultTagName: "a",
    props: w({ className: i("text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground [&>svg]:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground min-h-9 gap-2 rounded-md px-2 focus-visible:ring-2 data-[size=md]:text-sm data-[size=sm]:text-xs [&>svg]:size-4 flex min-w-0 -translate-x-px items-center overflow-hidden outline-hidden group-data-[collapsible=icon]:hidden disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&>span:last-child]:truncate [&>svg]:shrink-0", o) }, d),
    render: e,
    state: {
      slot: "sidebar-menu-sub-button",
      sidebar: "menu-sub-button",
      size: a,
      active: r
    }
  });
}
ge.displayName = "SidebarMenuSubButton";
var sa = Object.assign(P, {
  Root: P,
  Header: Q,
  Content: ae,
  Footer: Z,
  Group: te,
  GroupLabel: re,
  GroupContent: oe,
  GroupAction: ie,
  Menu: se,
  MenuItem: de,
  MenuButton: ne,
  MenuAction: le,
  MenuBadge: ue,
  MenuSkeleton: ce,
  MenuSub: fe,
  MenuSubItem: me,
  MenuSubButton: ge,
  Input: J,
  Separator: ee,
  Rail: X,
  Inset: Y,
  Trigger: U,
  NavSkeleton: be,
  AccountSkeleton: pe
});
export {
  Ge as _,
  Z as a,
  re as c,
  se as d,
  de as f,
  T as g,
  Fe as h,
  W as i,
  Q as l,
  be as m,
  sa as n,
  te as o,
  ce as p,
  ae as r,
  oe as s,
  pe as t,
  Y as u,
  O as v,
  Le as y
};

//# sourceMappingURL=sidebar.js.map