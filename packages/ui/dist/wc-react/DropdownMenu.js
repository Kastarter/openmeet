import { t as X } from "./check.js";
import { t as Ee } from "./chevron-right.js";
import { c as _e, f as Be, p as Ge } from "./floating-ui.utils.dom.js";
import { n as He, t as Ae } from "./useIsoLayoutEffect.js";
import { c as Le, i as J, t as Ue, u as je } from "./useRenderElement.js";
import { r as Ye, t as $e } from "./useButton.js";
import { f as d } from "./_shared.js";
import { $ as qe, D as Ke, E as Xe, O as Je, T as We, i as $, q, v as Qe } from "./popupStateMapping.js";
import { t as P } from "./owner.js";
import { n as W } from "./useTimeout.js";
import { n as K } from "./shadowDom.js";
import { n as Ve, t as Ze } from "./safePolygon.js";
import { r as et } from "./createBaseUIEventDetails.js";
import { a as tt } from "./useScrollLock.js";
import { t as ot } from "./useBaseUiId.js";
import { t as nt } from "./useFocus.js";
import { t as rt } from "./getPseudoElementBounds.js";
import { t as at } from "./Separator.js";
import { t as st } from "./useTriggerFocusGuards.js";
import { t as it } from "./CompositeItem.js";
import { t as ut } from "./Kbd.js";
import { _ as Q, a as dt, c as ct, d as pt, f as lt, g as mt, h as ft, i as gt, l as V, m as bt, n as wt, o as xt, p as Mt, r as ht, s as vt, t as yt, u as Dt } from "./MenuSubmenuTrigger.js";
import * as u from "react";
import { jsx as n, jsxs as g } from "react/jsx-runtime";
function Z(e) {
  if (Be(e) && e.hasAttribute("data-rootownerid")) return e.getAttribute("data-rootownerid") ?? void 0;
  if (!Ge(e))
    return Z(_e(e));
}
function Nt(e) {
  const { enabled: t = !0, mouseDownAction: o, open: r } = e, s = u.useRef(!1);
  return u.useMemo(() => t ? {
    onMouseDown: (i) => {
      (o === "open" && !r || o === "close" && r) && (s.current = !0, P(i.currentTarget).addEventListener("click", () => {
        s.current = !1;
      }, { once: !0 }));
    },
    onClick: (i) => {
      s.current && (s.current = !1, i.preventBaseUIHandler());
    }
  } : J, [
    t,
    o,
    r
  ]);
}
var N = 2, Tt = qe(function(t, o) {
  const { render: r, className: s, style: i, disabled: b = !1, nativeButton: R = !0, id: I, openOnHover: x, delay: ge = 100, closeDelay: E = 0, handle: be, payload: we, ...xe } = t, Me = Q(!0), a = be?.store ?? Me?.store;
  if (!a) throw new Error(Le(85));
  const p = ot(I), he = a.useState("isTriggerActive", p), S = a.useState("floatingRootContext"), l = a.useState("isOpenedByTrigger", p), ve = a.useState("triggerPopupId", p), v = u.useRef(null), c = It(), ye = Ye(!0), _ = Ke(), y = u.useMemo(() => _ ?? new Je(), [_]), { registerTrigger: De, isMountedByThisTrigger: B } = Qe(p, v, a, {
    payload: we,
    closeDelay: E,
    parent: c,
    floatingTreeRoot: y,
    floatingNodeId: We(y),
    floatingParentNodeId: Xe(),
    keyboardEventRelay: ye?.relayKeyboardEvent
  }), m = c.type === "menubar", Ne = a.useState("disabled"), M = b || Ne || m && c.context.disabled, { getButtonProps: Te, buttonRef: Re } = $e({
    disabled: M,
    native: R
  });
  u.useEffect(() => {
    !l && c.type === void 0 && (a.context.allowMouseUpTriggerRef.current = !1);
  }, [
    a,
    l,
    c.type
  ]);
  const w = u.useRef(null), G = W(), C = He((f) => {
    if (!w.current) return;
    G.clear(), a.context.allowMouseUpTriggerRef.current = !1;
    const h = f.target;
    if (K(w.current, h) || K(a.select("positionerElement"), h) || h === w.current || h != null && Z(h) === a.select("rootId")) return;
    const D = rt(w.current);
    f.clientX >= D.left - N && f.clientX <= D.right + N && f.clientY >= D.top - N && f.clientY <= D.bottom + N || y.events.emit("close", {
      domEvent: f,
      reason: et
    });
  });
  u.useEffect(() => {
    l && a.select("lastOpenChangeReason") === "trigger-hover" && P(w.current).addEventListener("mouseup", C, { once: !0 });
  }, [
    l,
    C,
    a
  ]);
  const k = m && c.context.hasSubmenuOpen, Ie = Ve(S, {
    enabled: (x ?? k) && !M && c.type !== "context-menu" && (!m || k && !B),
    handleClose: Ze({ blockPointerEvents: !m }),
    mouseOnly: !0,
    move: !1,
    restMs: c.type === void 0 ? ge : void 0,
    delay: { close: E },
    triggerElementRef: v,
    externalTree: y,
    isActiveTrigger: he,
    isClosing: () => a.select("transitionStatus") === "ending"
  }), Se = Rt(l, a.select("lastOpenChangeReason")), H = tt(S, {
    enabled: !M && c.type !== "context-menu",
    event: l && m ? "click" : "mousedown",
    toggle: !0,
    ignoreMouse: !1,
    stickIfOpen: c.type === void 0 ? Se : !1
  }), A = nt(S, { enabled: !M && k }), Ce = Nt({
    open: l,
    enabled: m,
    mouseDownAction: "open"
  }), ke = u.useMemo(() => je(A.reference, H.reference), [A.reference, H.reference]), Pe = a.useState("triggerProps", B), { preFocusGuardRef: Oe, handlePreFocusGuardFocus: Fe, handleFocusTargetFocus: ze } = st(a, v), L = {
    disabled: M,
    open: l
  }, U = [
    w,
    o,
    Re,
    De,
    v
  ], j = [
    ke,
    Ie ?? J,
    Pe,
    {
      "aria-haspopup": "menu",
      "aria-controls": ve,
      id: p,
      onMouseDown: (f) => {
        a.select("open") || (G.start(200, () => {
          a.context.allowMouseUpTriggerRef.current = !0;
        }), P(f.currentTarget).addEventListener("mouseup", C, { once: !0 }));
      }
    },
    m ? { role: "menuitem" } : {},
    Ce,
    xe,
    Te
  ], Y = Ue("button", t, {
    enabled: !m,
    stateAttributesMapping: $,
    state: L,
    ref: U,
    props: j
  });
  return m ? /* @__PURE__ */ n(it, {
    tag: "button",
    render: r,
    className: s,
    style: i,
    state: L,
    refs: U,
    props: j,
    stateAttributesMapping: $
  }) : l ? /* @__PURE__ */ g(u.Fragment, { children: [
    /* @__PURE__ */ n(q, {
      ref: Oe,
      onFocus: Fe
    }, `${p}-pre-focus-guard`),
    /* @__PURE__ */ n(u.Fragment, { children: Y }, p),
    /* @__PURE__ */ n(q, {
      ref: a.context.triggerFocusTargetRef,
      onFocus: ze
    }, `${p}-post-focus-guard`)
  ] }) : /* @__PURE__ */ n(u.Fragment, { children: Y }, p);
});
function Rt(e, t) {
  const o = W(), [r, s] = u.useState(!1);
  return Ae(() => {
    e && t === "trigger-hover" ? (s(!0), o.start(500, () => {
      s(!1);
    })) : e || (o.clear(), s(!1));
  }, [
    e,
    t,
    o
  ]), r;
}
function It() {
  const e = mt(!0), t = Q(!0), o = gt(!0);
  return u.useMemo(() => o ? {
    type: "menubar",
    context: o
  } : e && !t ? {
    type: "context-menu",
    context: e
  } : { type: void 0 }, [
    e,
    t,
    o
  ]);
}
function T({ ...e }) {
  return /* @__PURE__ */ n(ht, {
    "data-slot": "dropdown-menu-root",
    ...e
  });
}
T.displayName = "DropdownMenu.Root";
function ee({ ...e }) {
  return /* @__PURE__ */ n(V, {
    "data-slot": "dropdown-menu-portal",
    ...e
  });
}
ee.displayName = "DropdownMenu.Portal";
function O({ ...e }) {
  return /* @__PURE__ */ n(Tt, {
    "data-slot": "dropdown-menu-trigger",
    ...e
  });
}
O.displayName = "DropdownMenu.Trigger";
function te({ ...e }) {
  return /* @__PURE__ */ n(Mt, {
    "data-slot": "dropdown-menu-group",
    ...e
  });
}
te.displayName = "DropdownMenu.Group";
function oe({ ...e }) {
  return /* @__PURE__ */ n(wt, {
    "data-slot": "dropdown-menu-sub",
    ...e
  });
}
oe.displayName = "DropdownMenu.Sub";
function ne({ className: e, inset: t, children: o, ...r }) {
  return /* @__PURE__ */ g(yt, {
    "data-slot": "dropdown-menu-sub-trigger",
    "data-inset": t,
    className: d("focus:bg-accent focus:text-accent-foreground data-open:bg-accent data-open:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground gap-2 rounded-sm px-2 py-2 text-sm [&_svg:not([class*='size-'])]:size-4 group/dd-sub flex cursor-default items-center outline-hidden select-none data-[inset]:ps-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 transition-[color,background-color,transform] duration-150 active:scale-[0.99]", e),
    ...r,
    children: [o, /* @__PURE__ */ n(Ee, { className: "ms-auto rtl:rotate-180 transition-transform duration-150 group-data-open/dd-sub:translate-x-0.5" })]
  });
}
ne.displayName = "DropdownMenu.SubTrigger";
function re({ ...e }) {
  return /* @__PURE__ */ n(vt, {
    "data-slot": "dropdown-menu-radio-group",
    ...e
  });
}
re.displayName = "DropdownMenu.RadioGroup";
function ae({ className: e, children: t, ...o }) {
  return /* @__PURE__ */ g(xt, {
    "data-slot": "dropdown-menu-radio-item",
    className: d("focus:bg-accent focus:text-accent-foreground focus:**:text-accent-foreground gap-2 rounded-sm py-2 pe-8 ps-2 text-sm [&_svg:not([class*='size-'])]:size-4 relative flex cursor-default items-center outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 transition-colors duration-150", e),
    ...o,
    children: [/* @__PURE__ */ n("span", {
      className: "pointer-events-none absolute end-2 flex items-center justify-center",
      "data-slot": "dropdown-menu-radio-item-indicator",
      children: /* @__PURE__ */ n(dt, {
        className: "animate-in zoom-in-75 duration-150 motion-reduce:animate-none",
        children: /* @__PURE__ */ n(X, {})
      })
    }), t]
  });
}
ae.displayName = "DropdownMenu.RadioItem";
function se({ className: e, children: t, checked: o, ...r }) {
  return /* @__PURE__ */ g(ft, {
    "data-slot": "dropdown-menu-checkbox-item",
    className: d("focus:bg-accent focus:text-accent-foreground focus:**:text-accent-foreground gap-2 rounded-sm py-2 pe-8 ps-2 text-sm [&_svg:not([class*='size-'])]:size-4 relative flex cursor-default items-center outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 transition-colors duration-150", e),
    checked: o,
    ...r,
    children: [/* @__PURE__ */ n("span", {
      className: "pointer-events-none absolute end-2 flex items-center justify-center",
      "data-slot": "dropdown-menu-checkbox-item-indicator",
      children: /* @__PURE__ */ n(bt, {
        className: "animate-in zoom-in-75 duration-150 motion-reduce:animate-none",
        children: /* @__PURE__ */ n(X, {})
      })
    }), t]
  });
}
se.displayName = "DropdownMenu.CheckboxItem";
function ie({ className: e, ...t }) {
  return /* @__PURE__ */ n("span", {
    "data-slot": "dropdown-menu-shortcut",
    className: d("text-muted-foreground group-focus/dropdown-menu-item:text-accent-foreground ms-auto text-xs tracking-widest", e),
    ...t
  });
}
ie.displayName = "DropdownMenu.Shortcut";
var St = {
  auto: "",
  sm: "w-48",
  md: "w-56",
  lg: "w-64"
};
function F({ align: e = "start", alignOffset: t = 0, side: o = "bottom", sideOffset: r = 4, width: s = "auto", className: i, ...b }) {
  return /* @__PURE__ */ n(V, { children: /* @__PURE__ */ n(ct, {
    className: "isolate z-50 outline-none",
    align: e,
    alignOffset: t,
    side: o,
    sideOffset: r,
    children: /* @__PURE__ */ n(Dt, {
      "data-slot": "dropdown-menu-popup",
      className: d("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2", "border border-border bg-popover text-popover-foreground min-w-32 rounded-lg p-1 shadow-sm z-50 max-h-(--available-height) w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none data-closed:overflow-hidden", "duration-200 motion-reduce:animate-none", St[s], i),
      ...b
    })
  }) });
}
F.displayName = "DropdownMenu.Popup";
function ue({ align: e = "start", alignOffset: t = -3, side: o = "right", sideOffset: r = 0, className: s, ...i }) {
  return /* @__PURE__ */ n(F, {
    "data-slot": "dropdown-menu-sub-popup",
    className: d("min-w-[96px] w-auto", s),
    align: e,
    alignOffset: t,
    side: o,
    sideOffset: r,
    ...i
  });
}
ue.displayName = "DropdownMenu.SubPopup";
function de({ className: e, avatar: t, title: o, subtitle: r, children: s, ...i }) {
  return s ? /* @__PURE__ */ n("div", {
    "data-slot": "dropdown-menu-header",
    className: d("border-b border-border px-4 py-3", e),
    ...i,
    children: s
  }) : /* @__PURE__ */ n("div", {
    "data-slot": "dropdown-menu-header",
    className: d("border-b border-border px-4 py-3", e),
    ...i,
    children: /* @__PURE__ */ g("div", {
      className: "flex items-center gap-3",
      children: [t, /* @__PURE__ */ g("div", {
        className: "flex flex-col min-w-0",
        children: [o && /* @__PURE__ */ n("span", {
          className: "text-sm font-semibold text-foreground truncate",
          children: o
        }), r && /* @__PURE__ */ n("span", {
          className: "text-sm text-muted-foreground truncate",
          children: r
        })]
      })]
    })
  });
}
de.displayName = "DropdownMenu.Header";
function ce({ className: e, inset: t, ...o }) {
  return /* @__PURE__ */ n(lt, {
    "data-slot": "dropdown-menu-label",
    "data-inset": t,
    className: d("px-4 py-2 text-xs font-medium text-text-quaternary uppercase tracking-wider", "data-[inset]:ps-8", e),
    ...o
  });
}
ce.displayName = "DropdownMenu.Label";
function pe({ className: e, icon: t, shortcut: o, destructive: r = !1, render: s, inset: i, variant: b = "default", children: R, ...I }) {
  const x = r || b === "destructive";
  return /* @__PURE__ */ g(pt, {
    "data-slot": "dropdown-menu-item",
    "data-inset": i,
    "data-variant": x ? "destructive" : b,
    className: d("group/dropdown-menu-item relative flex items-center gap-2 mx-1.5 px-2.5 py-2 rounded-md cursor-pointer outline-none", "text-sm font-semibold text-secondary-foreground", "focus:bg-muted focus:text-secondary-foreground", "data-[disabled]:pointer-events-none data-[disabled]:opacity-50", "data-[inset]:ps-8", "[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0", "transition-[color,background-color,transform] duration-150 active:scale-[0.99]", x && "text-destructive focus:text-destructive focus:bg-destructive/10", e),
    render: s,
    ...I,
    children: [
      t && /* @__PURE__ */ n("span", {
        className: d("size-4 shrink-0 transition-colors duration-150", x ? "text-destructive" : "text-text-quaternary group-focus/dropdown-menu-item:text-secondary-foreground"),
        children: t
      }),
      /* @__PURE__ */ n("span", {
        className: "flex-1",
        children: R
      }),
      o && /* @__PURE__ */ n(z, {
        className: "transition-colors duration-150 group-focus/dropdown-menu-item:bg-primary/10 group-focus/dropdown-menu-item:text-primary",
        children: o
      })
    ]
  });
}
pe.displayName = "DropdownMenu.Item";
function le({ className: e, ...t }) {
  return /* @__PURE__ */ n(at, {
    "data-slot": "dropdown-menu-separator",
    className: d("my-1 h-px bg-surface-2", e),
    ...t
  });
}
le.displayName = "DropdownMenu.Separator";
function me({ className: e, children: t, ...o }) {
  return /* @__PURE__ */ n("div", {
    "data-slot": "dropdown-menu-items",
    className: d("py-1", e),
    ...o,
    children: t
  });
}
me.displayName = "DropdownMenu.Items";
function z({ className: e, children: t, ...o }) {
  return /* @__PURE__ */ n(ut, {
    variant: "outline",
    size: "xs",
    className: e,
    ...o,
    children: t
  });
}
z.displayName = "DropdownMenu.ShortcutBadge";
function fe({ trigger: e, open: t, onOpenChange: o, children: r }) {
  return /* @__PURE__ */ g(T, {
    open: t,
    onOpenChange: o,
    children: [/* @__PURE__ */ n(O, { render: e }), r]
  });
}
fe.displayName = "DropdownMenu.Simple";
var Zt = Object.assign(T, {
  Root: T,
  Portal: ee,
  Trigger: O,
  Popup: F,
  Group: te,
  Label: ce,
  Item: pe,
  CheckboxItem: se,
  RadioGroup: re,
  RadioItem: ae,
  Separator: le,
  Shortcut: ie,
  ShortcutBadge: z,
  Sub: oe,
  SubTrigger: ne,
  SubPopup: ue,
  Header: de,
  Items: me,
  Simple: fe
});
export {
  Zt as t
};

//# sourceMappingURL=DropdownMenu.js.map