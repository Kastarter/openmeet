import { a as _e } from "./rolldown-runtime.js";
import { i as Fe, t as Ee } from "./vendor/react.js";
import { t as K } from "./check.js";
import { t as ze } from "./chevron-right.js";
import { c as Be, f as Ge, p as He } from "./floating-ui.utils.dom.js";
import { n as Ae, t as Le } from "./useIsoLayoutEffect.js";
import { c as Ue, i as X, t as qe, u as Ye } from "./useRenderElement.js";
import { r as $e, t as Ke } from "./useButton.js";
import { n as d } from "./utils.js";
import { $ as Xe, D as Je, E as We, O as Qe, T as Ve, i as q, q as Y, v as Ze } from "./popupStateMapping.js";
import { t as C } from "./owner.js";
import { n as J } from "./useTimeout.js";
import { n as $ } from "./shadowDom.js";
import { n as et, t as tt } from "./safePolygon.js";
import { r as ot } from "./createBaseUIEventDetails.js";
import { a as nt } from "./useScrollLock.js";
import { t as rt } from "./useBaseUiId.js";
import { t as st } from "./useFocus.js";
import { t as at } from "./getPseudoElementBounds.js";
import { t as it } from "./Separator.js";
import { t as ut } from "./useTriggerFocusGuards.js";
import { t as dt } from "./CompositeItem.js";
import { t as ct } from "./Kbd.js";
import { _ as W, a as pt, c as lt, d as mt, f as ft, g as gt, h as xt, i as bt, l as Q, m as wt, n as Mt, o as vt, p as ht, r as yt, s as Dt, t as Nt, u as jt } from "./MenuSubmenuTrigger.js";
var u = /* @__PURE__ */ _e(Fe(), 1);
function V(e) {
  if (Ge(e) && e.hasAttribute("data-rootownerid")) return e.getAttribute("data-rootownerid") ?? void 0;
  if (!He(e))
    return V(Be(e));
}
function Tt(e) {
  const { enabled: o = !0, mouseDownAction: n, open: r } = e, a = u.useRef(!1);
  return u.useMemo(() => o ? {
    onMouseDown: (i) => {
      (n === "open" && !r || n === "close" && r) && (a.current = !0, C(i.currentTarget).addEventListener("click", () => {
        a.current = !1;
      }, { once: !0 }));
    },
    onClick: (i) => {
      a.current && (a.current = !1, i.preventBaseUIHandler());
    }
  } : X, [
    o,
    n,
    r
  ]);
}
var t = Ee(), D = 2, Rt = Xe(function(o, n) {
  const { render: r, className: a, style: i, disabled: g = !1, nativeButton: j = !0, id: T, openOnHover: b, delay: fe = 100, closeDelay: _ = 0, handle: ge, payload: xe, ...be } = o, we = W(!0), s = ge?.store ?? we?.store;
  if (!s) throw new Error(Ue(85));
  const p = rt(T), Me = s.useState("isTriggerActive", p), R = s.useState("floatingRootContext"), l = s.useState("isOpenedByTrigger", p), ve = s.useState("triggerPopupId", p), v = u.useRef(null), c = St(), he = $e(!0), F = Je(), h = u.useMemo(() => F ?? new Qe(), [F]), { registerTrigger: ye, isMountedByThisTrigger: E } = Ze(p, v, s, {
    payload: xe,
    closeDelay: _,
    parent: c,
    floatingTreeRoot: h,
    floatingNodeId: Ve(h),
    floatingParentNodeId: We(),
    keyboardEventRelay: he?.relayKeyboardEvent
  }), m = c.type === "menubar", De = s.useState("disabled"), w = g || De || m && c.context.disabled, { getButtonProps: Ne, buttonRef: je } = Ke({
    disabled: w,
    native: j
  });
  u.useEffect(() => {
    !l && c.type === void 0 && (s.context.allowMouseUpTriggerRef.current = !1);
  }, [
    s,
    l,
    c.type
  ]);
  const x = u.useRef(null), z = J(), I = Ae((f) => {
    if (!x.current) return;
    z.clear(), s.context.allowMouseUpTriggerRef.current = !1;
    const M = f.target;
    if ($(x.current, M) || $(s.select("positionerElement"), M) || M === x.current || M != null && V(M) === s.select("rootId")) return;
    const y = at(x.current);
    f.clientX >= y.left - D && f.clientX <= y.right + D && f.clientY >= y.top - D && f.clientY <= y.bottom + D || h.events.emit("close", {
      domEvent: f,
      reason: ot
    });
  });
  u.useEffect(() => {
    l && s.select("lastOpenChangeReason") === "trigger-hover" && C(x.current).addEventListener("mouseup", I, { once: !0 });
  }, [
    l,
    I,
    s
  ]);
  const S = m && c.context.hasSubmenuOpen, Te = et(R, {
    enabled: (b ?? S) && !w && c.type !== "context-menu" && (!m || S && !E),
    handleClose: tt({ blockPointerEvents: !m }),
    mouseOnly: !0,
    move: !1,
    restMs: c.type === void 0 ? fe : void 0,
    delay: { close: _ },
    triggerElementRef: v,
    externalTree: h,
    isActiveTrigger: Me,
    isClosing: () => s.select("transitionStatus") === "ending"
  }), Re = It(l, s.select("lastOpenChangeReason")), B = nt(R, {
    enabled: !w && c.type !== "context-menu",
    event: l && m ? "click" : "mousedown",
    toggle: !0,
    ignoreMouse: !1,
    stickIfOpen: c.type === void 0 ? Re : !1
  }), G = st(R, { enabled: !w && S }), Ie = Tt({
    open: l,
    enabled: m,
    mouseDownAction: "open"
  }), Se = u.useMemo(() => Ye(G.reference, B.reference), [G.reference, B.reference]), Ce = s.useState("triggerProps", E), { preFocusGuardRef: ke, handlePreFocusGuardFocus: Pe, handleFocusTargetFocus: Oe } = ut(s, v), H = {
    disabled: w,
    open: l
  }, A = [
    x,
    n,
    je,
    ye,
    v
  ], L = [
    Se,
    Te ?? X,
    Ce,
    {
      "aria-haspopup": "menu",
      "aria-controls": ve,
      id: p,
      onMouseDown: (f) => {
        s.select("open") || (z.start(200, () => {
          s.context.allowMouseUpTriggerRef.current = !0;
        }), C(f.currentTarget).addEventListener("mouseup", I, { once: !0 }));
      }
    },
    m ? { role: "menuitem" } : {},
    Ie,
    be,
    Ne
  ], U = qe("button", o, {
    enabled: !m,
    stateAttributesMapping: q,
    state: H,
    ref: A,
    props: L
  });
  return m ? /* @__PURE__ */ (0, t.jsx)(dt, {
    tag: "button",
    render: r,
    className: a,
    style: i,
    state: H,
    refs: A,
    props: L,
    stateAttributesMapping: q
  }) : l ? /* @__PURE__ */ (0, t.jsxs)(u.Fragment, { children: [
    /* @__PURE__ */ (0, t.jsx)(Y, {
      ref: ke,
      onFocus: Pe
    }, `${p}-pre-focus-guard`),
    /* @__PURE__ */ (0, t.jsx)(u.Fragment, { children: U }, p),
    /* @__PURE__ */ (0, t.jsx)(Y, {
      ref: s.context.triggerFocusTargetRef,
      onFocus: Oe
    }, `${p}-post-focus-guard`)
  ] }) : /* @__PURE__ */ (0, t.jsx)(u.Fragment, { children: U }, p);
});
function It(e, o) {
  const n = J(), [r, a] = u.useState(!1);
  return Le(() => {
    e && o === "trigger-hover" ? (a(!0), n.start(500, () => {
      a(!1);
    })) : e || (n.clear(), a(!1));
  }, [
    e,
    o,
    n
  ]), r;
}
function St() {
  const e = gt(!0), o = W(!0), n = bt(!0);
  return u.useMemo(() => n ? {
    type: "menubar",
    context: n
  } : e && !o ? {
    type: "context-menu",
    context: e
  } : { type: void 0 }, [
    e,
    o,
    n
  ]);
}
function N({ ...e }) {
  return /* @__PURE__ */ (0, t.jsx)(yt, {
    "data-slot": "dropdown-menu-root",
    ...e
  });
}
N.displayName = "DropdownMenu.Root";
function Z({ ...e }) {
  return /* @__PURE__ */ (0, t.jsx)(Q, {
    "data-slot": "dropdown-menu-portal",
    ...e
  });
}
Z.displayName = "DropdownMenu.Portal";
function k({ ...e }) {
  return /* @__PURE__ */ (0, t.jsx)(Rt, {
    "data-slot": "dropdown-menu-trigger",
    ...e
  });
}
k.displayName = "DropdownMenu.Trigger";
function ee({ ...e }) {
  return /* @__PURE__ */ (0, t.jsx)(ht, {
    "data-slot": "dropdown-menu-group",
    ...e
  });
}
ee.displayName = "DropdownMenu.Group";
function te({ ...e }) {
  return /* @__PURE__ */ (0, t.jsx)(Mt, {
    "data-slot": "dropdown-menu-sub",
    ...e
  });
}
te.displayName = "DropdownMenu.Sub";
function oe({ className: e, inset: o, children: n, ...r }) {
  return /* @__PURE__ */ (0, t.jsxs)(Nt, {
    "data-slot": "dropdown-menu-sub-trigger",
    "data-inset": o,
    className: d("focus:bg-accent focus:text-accent-foreground data-open:bg-accent data-open:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground gap-2 rounded-sm px-2 py-2 text-sm [&_svg:not([class*='size-'])]:size-4 group/dd-sub flex cursor-default items-center outline-hidden select-none data-[inset]:ps-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 transition-[color,background-color,transform] duration-150 active:scale-[0.99]", e),
    ...r,
    children: [n, /* @__PURE__ */ (0, t.jsx)(ze, { className: "ms-auto rtl:rotate-180 transition-transform duration-150 group-data-open/dd-sub:translate-x-0.5" })]
  });
}
oe.displayName = "DropdownMenu.SubTrigger";
function ne({ ...e }) {
  return /* @__PURE__ */ (0, t.jsx)(Dt, {
    "data-slot": "dropdown-menu-radio-group",
    ...e
  });
}
ne.displayName = "DropdownMenu.RadioGroup";
function re({ className: e, children: o, ...n }) {
  return /* @__PURE__ */ (0, t.jsxs)(vt, {
    "data-slot": "dropdown-menu-radio-item",
    className: d("focus:bg-accent focus:text-accent-foreground focus:**:text-accent-foreground gap-2 rounded-sm py-2 pe-8 ps-2 text-sm [&_svg:not([class*='size-'])]:size-4 relative flex cursor-default items-center outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 transition-colors duration-150", e),
    ...n,
    children: [/* @__PURE__ */ (0, t.jsx)("span", {
      className: "pointer-events-none absolute end-2 flex items-center justify-center",
      "data-slot": "dropdown-menu-radio-item-indicator",
      children: /* @__PURE__ */ (0, t.jsx)(pt, {
        className: "animate-in zoom-in-75 duration-150 motion-reduce:animate-none",
        children: /* @__PURE__ */ (0, t.jsx)(K, {})
      })
    }), o]
  });
}
re.displayName = "DropdownMenu.RadioItem";
function se({ className: e, children: o, checked: n, ...r }) {
  return /* @__PURE__ */ (0, t.jsxs)(xt, {
    "data-slot": "dropdown-menu-checkbox-item",
    className: d("focus:bg-accent focus:text-accent-foreground focus:**:text-accent-foreground gap-2 rounded-sm py-2 pe-8 ps-2 text-sm [&_svg:not([class*='size-'])]:size-4 relative flex cursor-default items-center outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 transition-colors duration-150", e),
    checked: n,
    ...r,
    children: [/* @__PURE__ */ (0, t.jsx)("span", {
      className: "pointer-events-none absolute end-2 flex items-center justify-center",
      "data-slot": "dropdown-menu-checkbox-item-indicator",
      children: /* @__PURE__ */ (0, t.jsx)(wt, {
        className: "animate-in zoom-in-75 duration-150 motion-reduce:animate-none",
        children: /* @__PURE__ */ (0, t.jsx)(K, {})
      })
    }), o]
  });
}
se.displayName = "DropdownMenu.CheckboxItem";
function ae({ className: e, ...o }) {
  return /* @__PURE__ */ (0, t.jsx)("span", {
    "data-slot": "dropdown-menu-shortcut",
    className: d("text-muted-foreground group-focus/dropdown-menu-item:text-accent-foreground ms-auto text-xs tracking-widest", e),
    ...o
  });
}
ae.displayName = "DropdownMenu.Shortcut";
var Ct = {
  auto: "",
  sm: "w-48",
  md: "w-56",
  lg: "w-64"
};
function P({ align: e = "start", alignOffset: o = 0, side: n = "bottom", sideOffset: r = 4, width: a = "auto", className: i, ...g }) {
  return /* @__PURE__ */ (0, t.jsx)(Q, { children: /* @__PURE__ */ (0, t.jsx)(lt, {
    className: "isolate z-50 outline-none",
    align: e,
    alignOffset: o,
    side: n,
    sideOffset: r,
    children: /* @__PURE__ */ (0, t.jsx)(jt, {
      "data-slot": "dropdown-menu-popup",
      className: d("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2", "border border-border bg-popover text-popover-foreground min-w-32 rounded-lg p-1 shadow-sm z-50 max-h-(--available-height) w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none data-closed:overflow-hidden", "duration-200 motion-reduce:animate-none", Ct[a], i),
      ...g
    })
  }) });
}
P.displayName = "DropdownMenu.Popup";
function ie({ align: e = "start", alignOffset: o = -3, side: n = "right", sideOffset: r = 0, className: a, ...i }) {
  return /* @__PURE__ */ (0, t.jsx)(P, {
    "data-slot": "dropdown-menu-sub-popup",
    className: d("min-w-[96px] w-auto", a),
    align: e,
    alignOffset: o,
    side: n,
    sideOffset: r,
    ...i
  });
}
ie.displayName = "DropdownMenu.SubPopup";
function ue({ className: e, avatar: o, title: n, subtitle: r, children: a, ...i }) {
  return a ? /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "dropdown-menu-header",
    className: d("border-b border-border px-4 py-3", e),
    ...i,
    children: a
  }) : /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "dropdown-menu-header",
    className: d("border-b border-border px-4 py-3", e),
    ...i,
    children: /* @__PURE__ */ (0, t.jsxs)("div", {
      className: "flex items-center gap-3",
      children: [o, /* @__PURE__ */ (0, t.jsxs)("div", {
        className: "flex flex-col min-w-0",
        children: [n && /* @__PURE__ */ (0, t.jsx)("span", {
          className: "text-sm font-semibold text-foreground truncate",
          children: n
        }), r && /* @__PURE__ */ (0, t.jsx)("span", {
          className: "text-sm text-muted-foreground truncate",
          children: r
        })]
      })]
    })
  });
}
ue.displayName = "DropdownMenu.Header";
function de({ className: e, inset: o, ...n }) {
  return /* @__PURE__ */ (0, t.jsx)(ft, {
    "data-slot": "dropdown-menu-label",
    "data-inset": o,
    className: d("px-4 py-2 text-xs font-medium text-text-quaternary uppercase tracking-wider", "data-[inset]:ps-8", e),
    ...n
  });
}
de.displayName = "DropdownMenu.Label";
function ce({ className: e, icon: o, shortcut: n, destructive: r = !1, render: a, inset: i, variant: g = "default", children: j, ...T }) {
  const b = r || g === "destructive";
  return /* @__PURE__ */ (0, t.jsxs)(mt, {
    "data-slot": "dropdown-menu-item",
    "data-inset": i,
    "data-variant": b ? "destructive" : g,
    className: d("group/dropdown-menu-item relative flex items-center gap-2 mx-1.5 px-2.5 py-2 rounded-md cursor-pointer outline-none", "text-sm font-semibold text-secondary-foreground", "focus:bg-muted focus:text-secondary-foreground", "data-[disabled]:pointer-events-none data-[disabled]:opacity-50", "data-[inset]:ps-8", "[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0", "transition-[color,background-color,transform] duration-150 active:scale-[0.99]", b && "text-destructive focus:text-destructive focus:bg-destructive/10", e),
    render: a,
    ...T,
    children: [
      o && /* @__PURE__ */ (0, t.jsx)("span", {
        className: d("size-4 shrink-0 transition-colors duration-150", b ? "text-destructive" : "text-text-quaternary group-focus/dropdown-menu-item:text-secondary-foreground"),
        children: o
      }),
      /* @__PURE__ */ (0, t.jsx)("span", {
        className: "flex-1",
        children: j
      }),
      n && /* @__PURE__ */ (0, t.jsx)(O, {
        className: "transition-colors duration-150 group-focus/dropdown-menu-item:bg-primary/10 group-focus/dropdown-menu-item:text-primary",
        children: n
      })
    ]
  });
}
ce.displayName = "DropdownMenu.Item";
function pe({ className: e, ...o }) {
  return /* @__PURE__ */ (0, t.jsx)(it, {
    "data-slot": "dropdown-menu-separator",
    className: d("my-1 h-px bg-surface-2", e),
    ...o
  });
}
pe.displayName = "DropdownMenu.Separator";
function le({ className: e, children: o, ...n }) {
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "dropdown-menu-items",
    className: d("py-1", e),
    ...n,
    children: o
  });
}
le.displayName = "DropdownMenu.Items";
function O({ className: e, children: o, ...n }) {
  return /* @__PURE__ */ (0, t.jsx)(ct, {
    variant: "outline",
    size: "xs",
    className: e,
    ...n,
    children: o
  });
}
O.displayName = "DropdownMenu.ShortcutBadge";
function me({ trigger: e, open: o, onOpenChange: n, children: r }) {
  return /* @__PURE__ */ (0, t.jsxs)(N, {
    open: o,
    onOpenChange: n,
    children: [/* @__PURE__ */ (0, t.jsx)(k, { render: e }), r]
  });
}
me.displayName = "DropdownMenu.Simple";
var oo = Object.assign(N, {
  Root: N,
  Portal: Z,
  Trigger: k,
  Popup: P,
  Group: ee,
  Label: de,
  Item: ce,
  CheckboxItem: se,
  RadioGroup: ne,
  RadioItem: re,
  Separator: pe,
  Shortcut: ae,
  ShortcutBadge: O,
  Sub: te,
  SubTrigger: oe,
  SubPopup: ie,
  Header: ue,
  Items: le,
  Simple: me
});
export {
  oo as t
};

//# sourceMappingURL=DropdownMenu.js.map