import { a as E } from "./rolldown-runtime.js";
import { i as A, t as B } from "./vendor/react.js";
import { t as h } from "./check.js";
import { t as K } from "./chevron-right.js";
import { n as i } from "./utils.js";
import { a as L, i as W, l as v, o as q, t as F, u as J } from "./_shared.js";
import { t as V } from "./use-controllable-state.js";
import { t as X } from "./Separator.js";
import { t as Y } from "./create-safe-context.js";
import { a as $, c as b, d as H, f as Q, h as U, l as x, m as Z, n as ee, o as te, p as oe, r as ne, s as ae, t as se, u as C } from "./MenuSubmenuTrigger.js";
var c = /* @__PURE__ */ E(A(), 1), t = B(), [re, y] = Y("ContextMenu");
function p({ children: e, open: o, defaultOpen: n = !1, onOpenChange: a }) {
  const [r, u] = c.useState({
    x: 0,
    y: 0
  }), [d, s] = V({
    value: o,
    defaultValue: n,
    onChange: a
  });
  return /* @__PURE__ */ (0, t.jsx)(re.Provider, {
    value: {
      open: d,
      setOpen: s,
      position: r,
      setPosition: u
    },
    children: /* @__PURE__ */ (0, t.jsx)(ne, {
      "data-slot": "context-menu",
      open: d,
      onOpenChange: s,
      children: e
    })
  });
}
p.displayName = "ContextMenu.Root";
function f({ children: e, className: o, disabled: n = !1, onKeyDown: a, ...r }) {
  const { setOpen: u, setPosition: d } = y();
  return /* @__PURE__ */ (0, t.jsx)("button", {
    type: "button",
    "data-slot": "context-menu-trigger",
    onContextMenu: c.useCallback((s) => {
      n || (s.preventDefault(), d({
        x: s.clientX,
        y: s.clientY
      }), u(!0));
    }, [
      n,
      u,
      d
    ]),
    onKeyDown: c.useCallback((s) => {
      if (a?.(s), !s.defaultPrevented && !n && s.key === "F10" && s.shiftKey) {
        s.preventDefault();
        const l = s.currentTarget.getBoundingClientRect();
        d({
          x: l.left + l.width / 2,
          y: l.top + l.height / 2
        }), u(!0);
      }
    }, [
      n,
      a,
      u,
      d
    ]),
    className: o,
    disabled: n,
    ...r,
    children: e
  });
}
f.displayName = "ContextMenu.Trigger";
function M({ ...e }) {
  return /* @__PURE__ */ (0, t.jsx)(x, {
    "data-slot": "context-menu-portal",
    ...e
  });
}
M.displayName = "ContextMenu.Portal";
var N = "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 motion-reduce:animate-none", j = "border border-border bg-popover text-popover-foreground rounded-lg p-1 shadow-sm duration-100 origin-(--transform-origin) outline-none";
function g({ alignOffset: e = 0, sideOffset: o = 0, className: n, ...a }) {
  const { position: r } = y(), u = c.useMemo(() => ({ getBoundingClientRect: () => ({
    x: r.x,
    y: r.y,
    width: 0,
    height: 0,
    top: r.y,
    right: r.x,
    bottom: r.y,
    left: r.x,
    toJSON: () => ({})
  }) }), [r.x, r.y]);
  return /* @__PURE__ */ (0, t.jsx)(x, { children: /* @__PURE__ */ (0, t.jsx)(b, {
    className: "isolate z-50 outline-none",
    anchor: u,
    side: "bottom",
    align: "start",
    sideOffset: o,
    alignOffset: e,
    collisionPadding: 8,
    children: /* @__PURE__ */ (0, t.jsx)(C, {
      "data-slot": "context-menu-popup",
      className: i(N, j, "min-w-32 z-50 max-h-(--available-height) overflow-x-hidden overflow-y-auto data-closed:overflow-hidden", n),
      ...a
    })
  }) });
}
g.displayName = "ContextMenu.Popup";
function _({ ...e }) {
  return /* @__PURE__ */ (0, t.jsx)(oe, {
    "data-slot": "context-menu-group",
    ...e
  });
}
_.displayName = "ContextMenu.Group";
function S({ className: e, inset: o, ...n }) {
  return /* @__PURE__ */ (0, t.jsx)(Q, {
    "data-slot": "context-menu-label",
    "data-inset": o,
    className: i("text-foreground px-2 py-1.5 text-sm leading-5 font-medium data-[inset]:ps-8", e),
    ...n
  });
}
S.displayName = "ContextMenu.Label";
function k({ className: e, inset: o, variant: n = "default", ...a }) {
  return /* @__PURE__ */ (0, t.jsx)(H, {
    "data-slot": "context-menu-item",
    "data-inset": o,
    "data-variant": n,
    className: i("focus:bg-accent focus:text-popover-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 dark:data-[variant=destructive]:focus:bg-destructive/20 data-[variant=destructive]:focus:text-destructive data-[variant=destructive]:*:[svg]:text-destructive not-data-[variant=destructive]:focus:**:text-popover-foreground gap-2 rounded-md px-2 py-1.5 text-base leading-6 [&_svg:not([class*='size-'])]:size-4 group/context-menu-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-[inset]:ps-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 transition-[color,background-color,transform] duration-150 ease-smooth active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100", e),
    ...a
  });
}
k.displayName = "ContextMenu.Item";
function z({ ...e }) {
  return /* @__PURE__ */ (0, t.jsx)(ee, {
    "data-slot": "context-menu-sub",
    ...e
  });
}
z.displayName = "ContextMenu.Sub";
function P({ className: e, inset: o, children: n, ...a }) {
  return /* @__PURE__ */ (0, t.jsxs)(se, {
    "data-slot": "context-menu-sub-trigger",
    "data-inset": o,
    className: i("focus:bg-accent focus:text-popover-foreground data-open:bg-accent data-open:text-popover-foreground not-data-[variant=destructive]:focus:**:text-popover-foreground gap-2 rounded-md px-2 py-1.5 text-base leading-6 [&_svg:not([class*='size-'])]:size-4 group/ctx-sub flex cursor-default items-center outline-hidden select-none data-[inset]:ps-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 transition-[color,background-color,transform] duration-150 ease-smooth active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100", e),
    ...a,
    children: [n, /* @__PURE__ */ (0, t.jsx)(K, { className: "ms-auto rtl:rotate-180 transition-transform duration-150 group-data-open/ctx-sub:translate-x-0.5" })]
  });
}
P.displayName = "ContextMenu.SubTrigger";
function R({ className: e, ...o }) {
  return /* @__PURE__ */ (0, t.jsx)(x, { children: /* @__PURE__ */ (0, t.jsx)(b, {
    className: "isolate z-50 outline-none",
    side: "right",
    align: "start",
    sideOffset: 0,
    alignOffset: -3,
    children: /* @__PURE__ */ (0, t.jsx)(C, {
      "data-slot": "context-menu-sub-popup",
      className: i(N, "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2", j, "min-w-[96px] w-auto", e),
      ...o
    })
  }) });
}
R.displayName = "ContextMenu.SubPopup";
function I({ className: e, children: o, checked: n, ...a }) {
  return /* @__PURE__ */ (0, t.jsxs)(U, {
    "data-slot": "context-menu-checkbox-item",
    className: i("focus:bg-accent focus:text-popover-foreground focus:**:text-popover-foreground gap-2 rounded-md py-1.5 pe-2 ps-8 text-base leading-6 [&_svg:not([class*='size-'])]:size-4 relative flex cursor-default items-center outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 transition-colors duration-150 ease-smooth motion-reduce:transition-none", e),
    checked: n,
    ...a,
    children: [/* @__PURE__ */ (0, t.jsx)("span", {
      className: "pointer-events-none absolute start-2 flex size-4 items-center justify-center",
      "data-slot": "context-menu-checkbox-item-indicator",
      children: /* @__PURE__ */ (0, t.jsx)(Z, {
        className: "animate-in zoom-in-75 duration-150 motion-reduce:animate-none",
        children: /* @__PURE__ */ (0, t.jsx)(h, {})
      })
    }), o]
  });
}
I.displayName = "ContextMenu.CheckboxItem";
function O({ ...e }) {
  return /* @__PURE__ */ (0, t.jsx)(ae, {
    "data-slot": "context-menu-radio-group",
    ...e
  });
}
O.displayName = "ContextMenu.RadioGroup";
function w({ className: e, children: o, ...n }) {
  return /* @__PURE__ */ (0, t.jsxs)(te, {
    "data-slot": "context-menu-radio-item",
    className: i("focus:bg-accent focus:text-popover-foreground focus:**:text-popover-foreground gap-2 rounded-md py-1.5 pe-2 ps-8 text-base leading-6 [&_svg:not([class*='size-'])]:size-4 relative flex cursor-default items-center outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 transition-colors duration-150 ease-smooth motion-reduce:transition-none", e),
    ...n,
    children: [/* @__PURE__ */ (0, t.jsx)("span", {
      className: "pointer-events-none absolute start-2 flex size-4 items-center justify-center",
      "data-slot": "context-menu-radio-item-indicator",
      children: /* @__PURE__ */ (0, t.jsx)($, {
        className: "animate-in zoom-in-75 duration-150 motion-reduce:animate-none",
        children: /* @__PURE__ */ (0, t.jsx)(h, {})
      })
    }), o]
  });
}
w.displayName = "ContextMenu.RadioItem";
function G({ className: e, ...o }) {
  return /* @__PURE__ */ (0, t.jsx)(X, {
    "data-slot": "context-menu-separator",
    className: i("bg-border my-1 h-px", e),
    ...o
  });
}
G.displayName = "ContextMenu.Separator";
function T({ className: e, ...o }) {
  return /* @__PURE__ */ (0, t.jsx)("span", {
    "data-slot": "context-menu-shortcut",
    className: i("text-muted-foreground group-focus/context-menu-item:text-popover-foreground ms-auto text-xs tracking-widest transition-colors duration-150 ease-smooth motion-reduce:transition-none", e),
    ...o
  });
}
T.displayName = "ContextMenu.Shortcut";
var ie = Object.assign(p, {
  Root: p,
  Trigger: f,
  Portal: M,
  Popup: g,
  Group: _,
  Label: S,
  Item: k,
  Sub: z,
  SubTrigger: P,
  SubPopup: R,
  CheckboxItem: I,
  RadioGroup: O,
  RadioItem: w,
  Separator: G,
  Shortcut: T
}), m = {
  open: "boolean",
  defaultOpen: "boolean"
}, D = class extends F {
  get propDefs() {
    return m;
  }
  static get observedAttributes() {
    return Object.keys(m).map(W);
  }
  _renderReact() {
    const e = this._readAllProps(), o = this._getSlot("trigger"), n = this._getDefaultSlot();
    return c.createElement(ie, {
      open: e.open,
      defaultOpen: e.defaultOpen || !1,
      onOpenChange: (a) => L(this, "open-change", a)
    }, o ? c.createElement(f, null, v(o)) : null, n ? c.createElement(g, null, v(n)) : null);
  }
};
q(D, m);
J("hf-context-menu", D);
export {
  D as ContextMenuWC,
  D as default
};

//# sourceMappingURL=hf-context-menu.js.map