import { t as C } from "./check.js";
import { t as B } from "./chevron-right.js";
import { a as K, f as i, i as L, l as b, o as W, t as F, u as $ } from "./_shared.js";
import { t as J } from "./use-controllable-state.js";
import { t as V } from "./Separator.js";
import { t as X } from "./create-safe-context.js";
import { a as Y, c as y, d as q, f as H, h as Q, l as g, m as U, n as Z, o as ee, p as te, r as oe, s as ne, t as ae, u as M } from "./MenuSubmenuTrigger.js";
import * as l from "react";
import p from "react";
import { jsx as o, jsxs as x } from "react/jsx-runtime";
var [re, N] = X("ContextMenu");
function m({ children: e, open: t, defaultOpen: n = !1, onOpenChange: a }) {
  const [s, u] = l.useState({
    x: 0,
    y: 0
  }), [d, r] = J({
    value: t,
    defaultValue: n,
    onChange: a
  });
  return /* @__PURE__ */ o(re.Provider, {
    value: {
      open: d,
      setOpen: r,
      position: s,
      setPosition: u
    },
    children: /* @__PURE__ */ o(oe, {
      "data-slot": "context-menu",
      open: d,
      onOpenChange: r,
      children: e
    })
  });
}
m.displayName = "ContextMenu.Root";
function v({ children: e, className: t, disabled: n = !1, onKeyDown: a, ...s }) {
  const { setOpen: u, setPosition: d } = N();
  return /* @__PURE__ */ o("button", {
    type: "button",
    "data-slot": "context-menu-trigger",
    onContextMenu: l.useCallback((r) => {
      n || (r.preventDefault(), d({
        x: r.clientX,
        y: r.clientY
      }), u(!0));
    }, [
      n,
      u,
      d
    ]),
    onKeyDown: l.useCallback((r) => {
      if (a?.(r), !r.defaultPrevented && !n && r.key === "F10" && r.shiftKey) {
        r.preventDefault();
        const c = r.currentTarget.getBoundingClientRect();
        d({
          x: c.left + c.width / 2,
          y: c.top + c.height / 2
        }), u(!0);
      }
    }, [
      n,
      a,
      u,
      d
    ]),
    className: t,
    disabled: n,
    ...s,
    children: e
  });
}
v.displayName = "ContextMenu.Trigger";
function S({ ...e }) {
  return /* @__PURE__ */ o(g, {
    "data-slot": "context-menu-portal",
    ...e
  });
}
S.displayName = "ContextMenu.Portal";
var k = "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 motion-reduce:animate-none", R = "border border-border bg-popover text-popover-foreground rounded-lg p-1 shadow-sm duration-100 origin-(--transform-origin) outline-none";
function h({ alignOffset: e = 0, sideOffset: t = 0, className: n, ...a }) {
  const { position: s } = N(), u = l.useMemo(() => ({ getBoundingClientRect: () => ({
    x: s.x,
    y: s.y,
    width: 0,
    height: 0,
    top: s.y,
    right: s.x,
    bottom: s.y,
    left: s.x,
    toJSON: () => ({})
  }) }), [s.x, s.y]);
  return /* @__PURE__ */ o(g, { children: /* @__PURE__ */ o(y, {
    className: "isolate z-50 outline-none",
    anchor: u,
    side: "bottom",
    align: "start",
    sideOffset: t,
    alignOffset: e,
    collisionPadding: 8,
    children: /* @__PURE__ */ o(M, {
      "data-slot": "context-menu-popup",
      className: i(k, R, "min-w-32 z-50 max-h-(--available-height) overflow-x-hidden overflow-y-auto data-closed:overflow-hidden", n),
      ...a
    })
  }) });
}
h.displayName = "ContextMenu.Popup";
function z({ ...e }) {
  return /* @__PURE__ */ o(te, {
    "data-slot": "context-menu-group",
    ...e
  });
}
z.displayName = "ContextMenu.Group";
function P({ className: e, inset: t, ...n }) {
  return /* @__PURE__ */ o(H, {
    "data-slot": "context-menu-label",
    "data-inset": t,
    className: i("text-foreground px-2 py-1.5 text-sm leading-5 font-medium data-[inset]:ps-8", e),
    ...n
  });
}
P.displayName = "ContextMenu.Label";
function _({ className: e, inset: t, variant: n = "default", ...a }) {
  return /* @__PURE__ */ o(q, {
    "data-slot": "context-menu-item",
    "data-inset": t,
    "data-variant": n,
    className: i("focus:bg-accent focus:text-popover-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 dark:data-[variant=destructive]:focus:bg-destructive/20 data-[variant=destructive]:focus:text-destructive data-[variant=destructive]:*:[svg]:text-destructive not-data-[variant=destructive]:focus:**:text-popover-foreground gap-2 rounded-md px-2 py-1.5 text-base leading-6 [&_svg:not([class*='size-'])]:size-4 group/context-menu-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-[inset]:ps-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 transition-[color,background-color,transform] duration-150 ease-smooth active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100", e),
    ...a
  });
}
_.displayName = "ContextMenu.Item";
function I({ ...e }) {
  return /* @__PURE__ */ o(Z, {
    "data-slot": "context-menu-sub",
    ...e
  });
}
I.displayName = "ContextMenu.Sub";
function O({ className: e, inset: t, children: n, ...a }) {
  return /* @__PURE__ */ x(ae, {
    "data-slot": "context-menu-sub-trigger",
    "data-inset": t,
    className: i("focus:bg-accent focus:text-popover-foreground data-open:bg-accent data-open:text-popover-foreground not-data-[variant=destructive]:focus:**:text-popover-foreground gap-2 rounded-md px-2 py-1.5 text-base leading-6 [&_svg:not([class*='size-'])]:size-4 group/ctx-sub flex cursor-default items-center outline-hidden select-none data-[inset]:ps-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 transition-[color,background-color,transform] duration-150 ease-smooth active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100", e),
    ...a,
    children: [n, /* @__PURE__ */ o(B, { className: "ms-auto rtl:rotate-180 transition-transform duration-150 group-data-open/ctx-sub:translate-x-0.5" })]
  });
}
O.displayName = "ContextMenu.SubTrigger";
function w({ className: e, ...t }) {
  return /* @__PURE__ */ o(g, { children: /* @__PURE__ */ o(y, {
    className: "isolate z-50 outline-none",
    side: "right",
    align: "start",
    sideOffset: 0,
    alignOffset: -3,
    children: /* @__PURE__ */ o(M, {
      "data-slot": "context-menu-sub-popup",
      className: i(k, "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2", R, "min-w-[96px] w-auto", e),
      ...t
    })
  }) });
}
w.displayName = "ContextMenu.SubPopup";
function G({ className: e, children: t, checked: n, ...a }) {
  return /* @__PURE__ */ x(Q, {
    "data-slot": "context-menu-checkbox-item",
    className: i("focus:bg-accent focus:text-popover-foreground focus:**:text-popover-foreground gap-2 rounded-md py-1.5 pe-2 ps-8 text-base leading-6 [&_svg:not([class*='size-'])]:size-4 relative flex cursor-default items-center outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 transition-colors duration-150 ease-smooth motion-reduce:transition-none", e),
    checked: n,
    ...a,
    children: [/* @__PURE__ */ o("span", {
      className: "pointer-events-none absolute start-2 flex size-4 items-center justify-center",
      "data-slot": "context-menu-checkbox-item-indicator",
      children: /* @__PURE__ */ o(U, {
        className: "animate-in zoom-in-75 duration-150 motion-reduce:animate-none",
        children: /* @__PURE__ */ o(C, {})
      })
    }), t]
  });
}
G.displayName = "ContextMenu.CheckboxItem";
function T({ ...e }) {
  return /* @__PURE__ */ o(ne, {
    "data-slot": "context-menu-radio-group",
    ...e
  });
}
T.displayName = "ContextMenu.RadioGroup";
function j({ className: e, children: t, ...n }) {
  return /* @__PURE__ */ x(ee, {
    "data-slot": "context-menu-radio-item",
    className: i("focus:bg-accent focus:text-popover-foreground focus:**:text-popover-foreground gap-2 rounded-md py-1.5 pe-2 ps-8 text-base leading-6 [&_svg:not([class*='size-'])]:size-4 relative flex cursor-default items-center outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 transition-colors duration-150 ease-smooth motion-reduce:transition-none", e),
    ...n,
    children: [/* @__PURE__ */ o("span", {
      className: "pointer-events-none absolute start-2 flex size-4 items-center justify-center",
      "data-slot": "context-menu-radio-item-indicator",
      children: /* @__PURE__ */ o(Y, {
        className: "animate-in zoom-in-75 duration-150 motion-reduce:animate-none",
        children: /* @__PURE__ */ o(C, {})
      })
    }), t]
  });
}
j.displayName = "ContextMenu.RadioItem";
function D({ className: e, ...t }) {
  return /* @__PURE__ */ o(V, {
    "data-slot": "context-menu-separator",
    className: i("bg-border my-1 h-px", e),
    ...t
  });
}
D.displayName = "ContextMenu.Separator";
function E({ className: e, ...t }) {
  return /* @__PURE__ */ o("span", {
    "data-slot": "context-menu-shortcut",
    className: i("text-muted-foreground group-focus/context-menu-item:text-popover-foreground ms-auto text-xs tracking-widest transition-colors duration-150 ease-smooth motion-reduce:transition-none", e),
    ...t
  });
}
E.displayName = "ContextMenu.Shortcut";
var se = Object.assign(m, {
  Root: m,
  Trigger: v,
  Portal: S,
  Popup: h,
  Group: z,
  Label: P,
  Item: _,
  Sub: I,
  SubTrigger: O,
  SubPopup: w,
  CheckboxItem: G,
  RadioGroup: T,
  RadioItem: j,
  Separator: D,
  Shortcut: E
}), f = {
  open: "boolean",
  defaultOpen: "boolean"
}, A = class extends F {
  get propDefs() {
    return f;
  }
  static get observedAttributes() {
    return Object.keys(f).map(L);
  }
  _renderReact() {
    const e = this._readAllProps(), t = this._getSlot("trigger"), n = this._getDefaultSlot();
    return p.createElement(se, {
      open: e.open,
      defaultOpen: e.defaultOpen || !1,
      onOpenChange: (a) => K(this, "open-change", a)
    }, t ? p.createElement(v, null, b(t)) : null, n ? p.createElement(h, null, b(n)) : null);
  }
};
W(A, f);
$("hf-context-menu", A);
export {
  A as ContextMenuWC,
  A as default
};

//# sourceMappingURL=hf-context-menu.js.map