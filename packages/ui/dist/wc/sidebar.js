import { a as xe } from "./rolldown-runtime.js";
import { i as ve, t as Se } from "./vendor/react.js";
import { t as ye } from "./dist.js";
import { t as Ne } from "./createLucideIcon.js";
import { u as N } from "./useRenderElement.js";
import { t as we } from "./Button.js";
import { n as i } from "./utils.js";
import { t as je } from "./create-safe-context.js";
import { t as w } from "./useRender.js";
import { t as Me } from "./separator2.js";
import { t as v } from "./skeleton.js";
import { t as ke } from "./input3.js";
import { t as _e } from "./close-button.js";
import { a as Ce, c as H, i as Ie, l as Te, n as ze, s as De, t as Ee } from "./DialogTrigger.js";
import { t as Be } from "./DialogRoot.js";
import { n as Pe, r as Re, t as Ae } from "./tooltip2.js";
var Oe = [["rect", {
  width: "18",
  height: "18",
  x: "3",
  y: "3",
  rx: "2",
  key: "afitv7"
}], ["path", {
  d: "M9 3v18",
  key: "fh3hqa"
}]], Le = Ne("panel-left", Oe), n = /* @__PURE__ */ xe(ve(), 1), t = Se();
function K({ ...e }) {
  return /* @__PURE__ */ (0, t.jsx)(Be, {
    "data-slot": "sheet",
    ...e
  });
}
function q({ ...e }) {
  return /* @__PURE__ */ (0, t.jsx)(Ee, {
    "data-slot": "sheet-trigger",
    ...e
  });
}
function F({ ...e }) {
  return /* @__PURE__ */ (0, t.jsx)(H, {
    "data-slot": "sheet-close",
    ...e
  });
}
function B({ ...e }) {
  return /* @__PURE__ */ (0, t.jsx)(Ie, {
    "data-slot": "sheet-portal",
    ...e
  });
}
function P({ className: e, disableAnimation: a, disableBackdropBlur: r, ...s }) {
  return /* @__PURE__ */ (0, t.jsx)(Te, {
    "data-slot": "sheet-overlay",
    className: i("bg-background/80/10 fixed inset-0 z-50", !a && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 duration-100 data-ending-style:opacity-0 data-starting-style:opacity-0", !r && "supports-backdrop-filter:backdrop-blur-xs", e),
    ...s
  });
}
function R({ className: e, children: a, side: r = "right", showCloseButton: s = !0, disableAnimation: d, disableBackdropBlur: l, ...u }) {
  return /* @__PURE__ */ (0, t.jsxs)(B, { children: [/* @__PURE__ */ (0, t.jsx)(P, {
    disableAnimation: d,
    disableBackdropBlur: l
  }), /* @__PURE__ */ (0, t.jsxs)(Ce, {
    "data-slot": "sheet-content",
    "data-side": r,
    className: i("bg-background fixed z-50 flex flex-col gap-4 bg-clip-padding text-sm shadow-lg data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm", !d && "data-open:animate-in data-closed:animate-out data-[side=right]:data-closed:slide-out-to-right-10 data-[side=right]:data-open:slide-in-from-right-10 data-[side=left]:data-closed:slide-out-to-left-10 data-[side=left]:data-open:slide-in-from-left-10 data-[side=top]:data-closed:slide-out-to-top-10 data-[side=top]:data-open:slide-in-from-top-10 data-closed:fade-out-0 data-open:fade-in-0 data-[side=bottom]:data-closed:slide-out-to-bottom-10 data-[side=bottom]:data-open:slide-in-from-bottom-10 transition duration-200 ease-in-out", e),
    ...u,
    children: [a, s && /* @__PURE__ */ (0, t.jsx)(H, { render: /* @__PURE__ */ (0, t.jsx)(_e, { className: "absolute top-4 end-4" }) })]
  })] });
}
function A({ className: e, ...a }) {
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "sheet-header",
    className: i("gap-1.5 p-4 flex flex-col", e),
    ...a
  });
}
function $({ className: e, ...a }) {
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "sheet-footer",
    className: i("gap-2 p-4 mt-auto flex flex-col", e),
    ...a
  });
}
function O({ className: e, ...a }) {
  return /* @__PURE__ */ (0, t.jsx)(ze, {
    "data-slot": "sheet-title",
    className: i("text-foreground font-medium", e),
    ...a
  });
}
function L({ className: e, ...a }) {
  return /* @__PURE__ */ (0, t.jsx)(De, {
    "data-slot": "sheet-description",
    className: i("text-muted-foreground text-sm", e),
    ...a
  });
}
q.displayName = "Sheet.Trigger";
F.displayName = "Sheet.Close";
B.displayName = "Sheet.Portal";
P.displayName = "Sheet.Overlay";
R.displayName = "Sheet.Content";
A.displayName = "Sheet.Header";
$.displayName = "Sheet.Footer";
O.displayName = "Sheet.Title";
L.displayName = "Sheet.Description";
K.displayName = "Sheet";
var Ge = Object.assign(K, {
  Trigger: q,
  Close: F,
  Portal: B,
  Overlay: P,
  Content: R,
  Header: A,
  Footer: $,
  Title: O,
  Description: L
});
function He() {
  const [e, a] = n.useState(!1);
  return n.useEffect(() => {
    const r = window.matchMedia("(max-width: 767px)"), s = (d) => {
      a(d.matches);
    };
    return s(r), r.addEventListener ? r.addEventListener("change", s) : "addListener" in r && r.addListener(s), () => {
      r.removeEventListener ? r.removeEventListener("change", s) : "removeListener" in r && r.removeListener(s);
    };
  }, []), e;
}
var Ke = "sidebar_state", qe = 3600 * 24 * 7, _ = "324px", z = "18rem", D = "108px", Fe = "b", [V, C] = je("SidebarProvider");
function $e({ defaultOpen: e = !1, open: a, onOpenChange: r, connected: s = !0, loading: d = !1, contentBgColor: l, className: u, style: b, children: p, ...m }) {
  const c = He(), [f, j] = n.useState(!1), [S, I] = n.useState(e), g = a ?? S, M = n.useRef(g);
  M.current = g;
  const h = n.useCallback((o) => {
    const x = typeof o == "function" ? o(M.current) : o;
    r ? r(x) : I(x), document.cookie = `${Ke}=${x}; path=/; max-age=${qe}`;
  }, [r]), y = n.useCallback(() => c ? j((o) => !o) : h((o) => !o), [c, h]), T = n.useRef(null), ge = n.useRef(null);
  n.useEffect(() => {
    const o = (k) => {
      k.key === Fe && (k.metaKey || k.ctrlKey) && (k.preventDefault(), y());
    }, x = T.current?.ownerDocument.defaultView ?? window;
    if (x)
      return x.addEventListener("keydown", o), () => x.removeEventListener("keydown", o);
  }, [y]), n.useEffect(() => {
    const o = T.current?.ownerDocument.documentElement ?? document.documentElement;
    return o.style.setProperty("--sidebar-width", _), o.style.setProperty("--sidebar-width-mobile", z), o.style.setProperty("--sidebar-width-icon", D), c ? (o.style.setProperty("--sidebar-mobile", "1"), o.style.setProperty("--sidebar-width-current", z), o.dataset.sidebarMobile = "true") : (o.style.setProperty("--sidebar-mobile", "0"), o.style.setProperty("--sidebar-width-current", _), o.dataset.sidebarMobile = "false"), () => {
      o.style.removeProperty("--sidebar-mobile"), o.style.removeProperty("--sidebar-width"), o.style.removeProperty("--sidebar-width-mobile"), o.style.removeProperty("--sidebar-width-icon"), o.style.removeProperty("--sidebar-width-current"), delete o.dataset.sidebarMobile;
    };
  }, [c]);
  const G = g ? "expanded" : "collapsed", he = n.useMemo(() => ({
    state: G,
    open: g,
    setOpen: h,
    isMobile: c,
    openMobile: f,
    setOpenMobile: j,
    toggleSidebar: y,
    connected: s,
    loading: d,
    contentBgColor: l,
    containerRef: ge
  }), [
    G,
    g,
    h,
    c,
    f,
    y,
    s,
    d,
    l
  ]);
  return /* @__PURE__ */ (0, t.jsx)(V.Provider, {
    value: he,
    children: /* @__PURE__ */ (0, t.jsx)("div", {
      ref: T,
      "data-slot": "sidebar-wrapper",
      style: {
        "--sidebar-width": _,
        "--sidebar-width-icon": D,
        ...b
      },
      className: i("group/sidebar-wrapper flex w-full", s ? "h-full" : "min-h-svh", u),
      ...m,
      children: p
    })
  });
}
$e.displayName = "SidebarProvider";
function E({ side: e = "left", collapsible: a = "offcanvas", width: r = _, collapsedWidth: s = D, mobileWidth: d = z, offsetTop: l = "0px", offsetBottom: u = "0px", rounded: b = !1, className: p, style: m, children: c, ...f }) {
  const { isMobile: j, state: S, openMobile: I, setOpenMobile: g, connected: M, containerRef: h } = C(), y = n.useMemo(() => b ? e === "left" ? "rounded-r-(--sidebar-radius,0.5rem)" : "rounded-l-(--sidebar-radius,0.5rem)" : "", [b, e]);
  return M ? /* @__PURE__ */ (0, t.jsx)("div", {
    ref: h,
    "data-slot": "sidebar",
    "data-state": S,
    "data-collapsible": S === "collapsed" ? a : "",
    "data-connected": "true",
    className: i("group text-sidebar-foreground flex h-full w-full flex-col overflow-hidden", p),
    style: {
      "--sidebar-width": r,
      "--sidebar-width-icon": s,
      ...m
    },
    ...f,
    children: c
  }) : a === "none" ? /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "sidebar",
    className: i("bg-sidebar text-sidebar-foreground flex h-full w-(--sidebar-width) flex-col", p),
    ...f,
    children: c
  }) : j ? /* @__PURE__ */ (0, t.jsx)(Ge, {
    open: I,
    onOpenChange: g,
    ...f,
    children: /* @__PURE__ */ (0, t.jsxs)(R, {
      "data-sidebar": "sidebar",
      "data-slot": "sidebar",
      "data-mobile": "true",
      className: "bg-sidebar text-sidebar-foreground w-(--sidebar-width) p-0 [&>button]:hidden",
      style: { "--sidebar-width": d },
      side: e,
      children: [/* @__PURE__ */ (0, t.jsxs)(A, {
        className: "sr-only",
        children: [/* @__PURE__ */ (0, t.jsx)(O, { children: "Sidebar" }), /* @__PURE__ */ (0, t.jsx)(L, { children: "Displays the mobile sidebar." })]
      }), /* @__PURE__ */ (0, t.jsx)("div", {
        className: "flex h-full w-full flex-col",
        children: c
      })]
    })
  }) : /* @__PURE__ */ (0, t.jsxs)("div", {
    className: "group peer text-sidebar-foreground hidden md:block",
    "data-state": S,
    "data-collapsible": S === "collapsed" ? a : "",
    "data-side": e,
    "data-slot": "sidebar",
    children: [/* @__PURE__ */ (0, t.jsx)("div", {
      "data-slot": "sidebar-gap-container",
      className: i("grid transition-[grid-template-columns] duration-200 ease-linear motion-reduce:transition-none", "grid-cols-[var(--sidebar-width)]", "group-data-[collapsible=offcanvas]:grid-cols-[0fr]", "group-data-[side=right]:rotate-180", "group-data-[collapsible=icon]:grid-cols-[var(--sidebar-width-icon)]"),
      children: /* @__PURE__ */ (0, t.jsx)("div", {
        "data-slot": "sidebar-gap",
        className: "overflow-hidden bg-transparent"
      })
    }), /* @__PURE__ */ (0, t.jsx)("div", {
      ref: h,
      "data-slot": "sidebar-container",
      style: {
        "--sidebar-width": r,
        "--sidebar-width-icon": s,
        "--sidebar-offset-top": l,
        "--sidebar-offset-bottom": u,
        ...m
      },
      className: i("fixed z-10 hidden transition-[left,right,width,height,top,bottom] duration-200 ease-linear will-change-[width,transform] motion-reduce:transition-none md:flex", "w-(--sidebar-width)", "top-[var(--sidebar-offset-top)] bottom-[var(--sidebar-offset-bottom)] h-[calc(100svh-var(--sidebar-offset-top)-var(--sidebar-offset-bottom))]", e === "left" ? "left-0 group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]" : "right-0 group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]", "group-data-[collapsible=icon]:w-(--sidebar-width-icon)", p),
      ...f,
      children: /* @__PURE__ */ (0, t.jsx)("div", {
        "data-sidebar": "sidebar",
        "data-slot": "sidebar-inner",
        className: i("flex size-full flex-col", y),
        children: c
      })
    })]
  });
}
E.displayName = "Sidebar";
function W({ className: e, onClick: a, ...r }) {
  const { toggleSidebar: s, open: d } = C();
  return /* @__PURE__ */ (0, t.jsxs)(we, {
    "data-sidebar": "trigger",
    "data-slot": "sidebar-trigger",
    appearance: "ghost",
    variant: "secondary",
    size: "icon-sm",
    "aria-label": "Toggle sidebar",
    "aria-expanded": d,
    className: i(e),
    onClick: (l) => {
      a?.(l), s();
    },
    ...r,
    children: [/* @__PURE__ */ (0, t.jsx)(Le, { "aria-hidden": "true" }), /* @__PURE__ */ (0, t.jsx)("span", {
      className: "sr-only",
      children: "Toggle Sidebar"
    })]
  });
}
W.displayName = "SidebarTrigger";
function U({ className: e, ...a }) {
  const { toggleSidebar: r } = C();
  return /* @__PURE__ */ (0, t.jsx)("button", {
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
U.displayName = "SidebarRail";
function X({ className: e, connected: a, contentBgColor: r, ...s }) {
  const d = n.useContext(V), l = a ?? d?.connected ?? !1, u = d?.isMobile ?? !1, b = r ?? d?.contentBgColor ?? "bg-background";
  return l ? /* @__PURE__ */ (0, t.jsx)("main", {
    "data-slot": "sidebar-inset",
    "data-connected": "true",
    "data-mobile": u ? "true" : "false",
    className: i("relative flex h-full w-full flex-1 flex-col overflow-hidden", b, u && "p-0", e),
    ...s
  }) : /* @__PURE__ */ (0, t.jsx)("main", {
    "data-slot": "sidebar-inset",
    "data-mobile": u ? "true" : "false",
    className: i(b, "relative flex w-full flex-1 flex-col", e),
    ...s
  });
}
X.displayName = "SidebarInset";
function Y({ className: e, ...a }) {
  return /* @__PURE__ */ (0, t.jsx)(ke, {
    "data-slot": "sidebar-input",
    "data-sidebar": "input",
    className: i("bg-background h-8 w-full shadow-none", e),
    ...a
  });
}
Y.displayName = "SidebarInput";
function J({ className: e, ...a }) {
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "sidebar-header",
    "data-sidebar": "header",
    className: i("gap-[var(--sidebar-gap,0.5rem)] p-[var(--sidebar-padding-inner,0.5rem)] flex shrink-0 flex-col", e),
    ...a
  });
}
J.displayName = "SidebarHeader";
function Q({ className: e, ...a }) {
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "sidebar-footer",
    "data-sidebar": "footer",
    className: i("gap-[var(--sidebar-gap,0.5rem)] p-[var(--sidebar-padding-inner,0.5rem)] flex shrink-0 flex-col", e),
    ...a
  });
}
Q.displayName = "SidebarFooter";
function Z({ className: e, ...a }) {
  return /* @__PURE__ */ (0, t.jsx)(Me, {
    "data-slot": "sidebar-separator",
    "data-sidebar": "separator",
    className: i("bg-sidebar-border mx-2 w-auto", e),
    ...a
  });
}
Z.displayName = "SidebarSeparator";
function ee({ className: e, ...a }) {
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "sidebar-content",
    "data-sidebar": "content",
    className: i("no-scrollbar gap-[var(--sidebar-gap,0.5rem)] flex min-h-0 flex-1 flex-col overflow-auto group-data-[collapsible=icon]:overflow-hidden", e),
    ...a
  });
}
ee.displayName = "SidebarContent";
function ae({ className: e, ...a }) {
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "sidebar-group",
    "data-sidebar": "group",
    className: i("p-[var(--sidebar-padding-inner,0.5rem)] relative flex w-full min-w-0 flex-col", e),
    ...a
  });
}
ae.displayName = "SidebarGroup";
function te({ className: e, render: a, ...r }) {
  return w({
    defaultTagName: "div",
    props: N({ className: i("text-sidebar-foreground/80 ring-sidebar-ring h-8 rounded-md px-2 text-xs font-medium transition-[transform,opacity] duration-200 ease-linear motion-reduce:transition-none group-data-[collapsible=icon]:-translate-y-8 group-data-[collapsible=icon]:opacity-0 focus-visible:ring-2 [&>svg]:size-4 flex shrink-0 items-center outline-hidden [&>svg]:shrink-0", e) }, r),
    render: a,
    state: {
      slot: "sidebar-group-label",
      sidebar: "group-label"
    }
  });
}
te.displayName = "SidebarGroupLabel";
function re({ className: e, render: a, ...r }) {
  return w({
    defaultTagName: "button",
    props: N({ className: i("text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground absolute top-3.5 end-3 w-5 rounded-md p-0 focus-visible:ring-2 [&>svg]:size-4 flex aspect-square items-center justify-center outline-hidden transition-transform motion-reduce:transition-none [&>svg]:shrink-0 after:absolute after:-inset-2 group-data-[collapsible=icon]:hidden", e) }, r),
    render: a,
    state: {
      slot: "sidebar-group-action",
      sidebar: "group-action"
    }
  });
}
re.displayName = "SidebarGroupAction";
function ie({ className: e, ...a }) {
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "sidebar-group-content",
    "data-sidebar": "group-content",
    className: i("text-sm w-full", e),
    ...a
  });
}
ie.displayName = "SidebarGroupContent";
function se({ className: e, ...a }) {
  return /* @__PURE__ */ (0, t.jsx)("ul", {
    "data-slot": "sidebar-menu",
    "data-sidebar": "menu",
    className: i("gap-[var(--sidebar-gap,0.5rem)] flex w-full min-w-0 flex-col", e),
    ...a
  });
}
se.displayName = "SidebarMenu";
function oe({ className: e, ...a }) {
  return /* @__PURE__ */ (0, t.jsx)("li", {
    "data-slot": "sidebar-menu-item",
    "data-sidebar": "menu-item",
    className: i("group/menu-item relative", e),
    ...a
  });
}
oe.displayName = "SidebarMenuItem";
var Ve = ye("ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground data-open:hover:bg-sidebar-accent data-open:hover:text-sidebar-accent-foreground gap-2 rounded-md p-2 text-left text-sm transition-[width,height,padding] motion-reduce:transition-none group-has-data-[sidebar=menu-action]/menu-item:pe-8 group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! focus-visible:ring-2 data-active:font-medium peer/menu-button flex w-full items-center overflow-hidden outline-hidden group/menu-button disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&>span:last-child]:truncate [&_svg]:size-4 [&_svg]:shrink-0", {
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
function de({ render: e, isActive: a = !1, variant: r = "default", size: s = "default", tooltip: d, className: l, ...u }) {
  const { isMobile: b, state: p } = C(), m = w({
    defaultTagName: "button",
    props: N({ className: i(Ve({
      variant: r,
      size: s
    }), l) }, u),
    render: d ? Re : e,
    state: {
      slot: "sidebar-menu-button",
      sidebar: "menu-button",
      size: s,
      active: a
    }
  });
  return d ? (typeof d == "string" && (d = { children: d }), /* @__PURE__ */ (0, t.jsxs)(Ae, { children: [m, /* @__PURE__ */ (0, t.jsx)(Pe, {
    side: "right",
    align: "center",
    hidden: p !== "collapsed" || b,
    ...d
  })] })) : m;
}
de.displayName = "SidebarMenuButton";
function ne({ className: e, render: a, showOnHover: r = !1, ...s }) {
  return w({
    defaultTagName: "button",
    props: N({ className: i("text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground peer-hover/menu-button:text-sidebar-accent-foreground absolute top-1.5 right-1 aspect-square w-5 rounded-md p-0 peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 focus-visible:ring-2 [&>svg]:size-4 flex items-center justify-center outline-hidden transition-transform motion-reduce:transition-none group-data-[collapsible=icon]:hidden after:absolute after:-inset-2 [&>svg]:shrink-0", r && "peer-data-active/menu-button:text-sidebar-accent-foreground group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 data-open:opacity-100 md:opacity-0", e) }, s),
    render: a,
    state: {
      slot: "sidebar-menu-action",
      sidebar: "menu-action"
    }
  });
}
ne.displayName = "SidebarMenuAction";
function le({ className: e, ...a }) {
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "sidebar-menu-badge",
    "data-sidebar": "menu-badge",
    className: i("text-sidebar-foreground peer-hover/menu-button:text-sidebar-accent-foreground peer-data-active/menu-button:text-sidebar-accent-foreground pointer-events-none absolute end-1 flex h-5 min-w-5 rounded-md px-1 text-xs font-medium peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 flex items-center justify-center tabular-nums select-none group-data-[collapsible=icon]:hidden", e),
    ...a
  });
}
le.displayName = "SidebarMenuBadge";
function ue({ className: e, showIcon: a = !1, ...r }) {
  const [s] = n.useState(() => `${Math.floor(Math.random() * 40) + 50}%`);
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    "data-slot": "sidebar-menu-skeleton",
    "data-sidebar": "menu-skeleton",
    className: i("h-8 gap-2 rounded-md px-2 flex items-center", e),
    ...r,
    children: [a && /* @__PURE__ */ (0, t.jsx)(v, {
      className: "size-4 rounded-md",
      "data-sidebar": "menu-skeleton-icon"
    }), /* @__PURE__ */ (0, t.jsx)(v, {
      className: "h-4 max-w-(--skeleton-width) flex-1",
      "data-sidebar": "menu-skeleton-text",
      style: { "--skeleton-width": s }
    })]
  });
}
ue.displayName = "SidebarMenuSkeleton";
function ce({ className: e, ...a }) {
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    "data-slot": "sidebar-nav-skeleton",
    "data-sidebar": "nav-skeleton",
    className: i("flex h-10 w-full items-center gap-3 rounded-md px-3 py-2", "group-data-[collapsible=icon]:h-11 group-data-[collapsible=icon]:w-[76px] group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:py-3", e),
    ...a,
    children: [/* @__PURE__ */ (0, t.jsx)(v, { className: "size-5 shrink-0 rounded" }), /* @__PURE__ */ (0, t.jsx)(v, { className: "h-4 flex-1 group-data-[collapsible=icon]:hidden" })]
  });
}
ce.displayName = "SidebarNavSkeleton";
function be({ className: e, ...a }) {
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    "data-slot": "sidebar-account-skeleton",
    "data-sidebar": "account-skeleton",
    className: i("flex w-full items-center gap-2 rounded-md p-2", e),
    ...a,
    children: [/* @__PURE__ */ (0, t.jsx)(v, { className: "size-8 shrink-0 rounded-lg" }), /* @__PURE__ */ (0, t.jsxs)("div", {
      className: "flex flex-1 flex-col gap-1 group-data-[collapsible=icon]:hidden",
      children: [/* @__PURE__ */ (0, t.jsx)(v, { className: "h-3.5 w-20" }), /* @__PURE__ */ (0, t.jsx)(v, { className: "h-3 w-16" })]
    })]
  });
}
be.displayName = "SidebarAccountSkeleton";
function pe({ className: e, ...a }) {
  return /* @__PURE__ */ (0, t.jsx)("ul", {
    "data-slot": "sidebar-menu-sub",
    "data-sidebar": "menu-sub",
    className: i("border-sidebar-border mx-3.5 translate-x-px gap-[var(--sidebar-gap,0.5rem)] border-l px-2.5 py-0.5 group-data-[collapsible=icon]:hidden flex min-w-0 flex-col", e),
    ...a
  });
}
pe.displayName = "SidebarMenuSub";
function me({ className: e, ...a }) {
  return /* @__PURE__ */ (0, t.jsx)("li", {
    "data-slot": "sidebar-menu-sub-item",
    "data-sidebar": "menu-sub-item",
    className: i("group/menu-sub-item relative", e),
    ...a
  });
}
me.displayName = "SidebarMenuSubItem";
function fe({ render: e, size: a = "md", isActive: r = !1, className: s, ...d }) {
  return w({
    defaultTagName: "a",
    props: N({ className: i("text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground [&>svg]:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground min-h-9 gap-2 rounded-md px-2 focus-visible:ring-2 data-[size=md]:text-sm data-[size=sm]:text-xs [&>svg]:size-4 flex min-w-0 -translate-x-px items-center overflow-hidden outline-hidden group-data-[collapsible=icon]:hidden disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&>span:last-child]:truncate [&>svg]:shrink-0", s) }, d),
    render: e,
    state: {
      slot: "sidebar-menu-sub-button",
      sidebar: "menu-sub-button",
      size: a,
      active: r
    }
  });
}
fe.displayName = "SidebarMenuSubButton";
var la = Object.assign(E, {
  Root: E,
  Header: J,
  Content: ee,
  Footer: Q,
  Group: ae,
  GroupLabel: te,
  GroupContent: ie,
  GroupAction: re,
  Menu: se,
  MenuItem: oe,
  MenuButton: de,
  MenuAction: ne,
  MenuBadge: le,
  MenuSkeleton: ue,
  MenuSub: pe,
  MenuSubItem: me,
  MenuSubButton: fe,
  Input: Y,
  Separator: Z,
  Rail: U,
  Inset: X,
  Trigger: W,
  NavSkeleton: ce,
  AccountSkeleton: be
});
export {
  He as _,
  Q as a,
  te as c,
  se as d,
  oe as f,
  C as g,
  $e as h,
  V as i,
  J as l,
  ce as m,
  la as n,
  ae as o,
  ue as p,
  ee as r,
  ie as s,
  be as t,
  X as u,
  R as v,
  Ge as y
};

//# sourceMappingURL=sidebar.js.map