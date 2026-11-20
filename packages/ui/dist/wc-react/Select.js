import { t as U } from "./check.js";
import { t as _ } from "./chevron-down.js";
import { t as A } from "./chevron-up.js";
import { f as c } from "./_shared.js";
import { t as q } from "./use-controllable-state.js";
import { a as H, c as J, d as K, f as M, h as O, i as Q, l as W, m as X, n as Y, o as Z, p as ee, r as te, s as ae, t as oe, u as re } from "./SelectGroupLabel.js";
import { t as le } from "./Separator.js";
import { t as se } from "./FieldTooltip.js";
import { n as ie, t as ne } from "./field-props.js";
import { a as de, c as ce, i as pe, l as ue, n as me, o as fe, r as ge, s as ve, t as he } from "./Field.js";
import * as l from "react";
import { jsx as e, jsxs as u } from "react/jsx-runtime";
var j = {
  xs: "h-7 px-3 py-1 text-xs [&_svg]:size-4 [@media(pointer:coarse)]:min-h-11",
  sm: "h-8 px-3 py-1.5 text-xs [&_svg]:size-[18px] [@media(pointer:coarse)]:min-h-11",
  md: "h-9 px-3 py-2 text-xs [&_svg]:size-5",
  lg: "h-10 px-3 py-2.5 text-sm [&_svg]:size-5"
}, B = l.forwardRef(({ className: a, children: o, ...t }, r) => /* @__PURE__ */ e("span", {
  ref: r,
  "data-slot": "select-trigger-icon",
  className: c("shrink-0 text-muted-foreground", a),
  ...t,
  children: o
}));
B.displayName = "SelectTrigger.Icon";
function be(a) {
  const o = {};
  let t = !1;
  function r(n) {
    l.Children.forEach(n, (s) => {
      if (!l.isValidElement(s)) return;
      const i = s.props;
      if (i.value != null) {
        o[String(i.value)] = i.children, t = !0;
        return;
      }
      i.children != null && r(i.children);
    });
  }
  return r(a), t ? o : void 0;
}
function v({ trigger: a, value: o, defaultValue: t, onValueChange: r, items: n, children: s, ...i }) {
  const [m, p] = q({
    value: o,
    defaultValue: t ?? "",
    onChange: r
  }), f = l.useCallback((w) => {
    p(w);
  }, [p]), d = n ?? be(s);
  return /* @__PURE__ */ u(O, {
    value: m,
    onValueChange: f,
    items: d,
    ...i,
    children: [a && /* @__PURE__ */ e(h, { render: a }), s]
  });
}
var G = l.forwardRef(({ className: a, ...o }, t) => /* @__PURE__ */ e(Y, {
  ref: t,
  "data-slot": "select-group",
  className: c("scroll-my-1 p-1", a),
  ...o
}));
G.displayName = "Select.Group";
var x = l.forwardRef(({ placeholder: a, children: o, className: t, ...r }, n) => /* @__PURE__ */ e(ee, {
  ref: n,
  "data-slot": "select-value",
  className: c("flex flex-1 text-left", t),
  placeholder: !o && a ? /* @__PURE__ */ e("span", {
    className: "text-muted-foreground",
    children: a
  }) : void 0,
  ...r,
  children: o
}));
x.displayName = "Select.Value";
var h = l.forwardRef(({ className: a, size: o = "md", shape: t = "rounded", state: r = "default", readOnly: n = !1, children: s, "aria-label": i, ...m }, p) => {
  let f = i;
  return f || l.Children.forEach(s, (d) => {
    l.isValidElement(d) && typeof d.props == "object" && d.props !== null && "placeholder" in d.props && typeof d.props.placeholder == "string" && (f = d.props.placeholder);
  }), n ? /* @__PURE__ */ e("output", {
    ref: p,
    "data-slot": "select-trigger",
    "data-readonly": !0,
    "data-size": o,
    "data-shape": t,
    className: c("flex w-full items-center gap-1.5 bg-transparent", j[o], t === "rounded" && "rounded-xl", t === "round" && "rounded-full", "text-foreground", a),
    children: s
  }) : /* @__PURE__ */ u(X, {
    ref: p,
    "data-slot": "select-trigger",
    "data-size": o,
    "data-shape": t,
    "data-state": r,
    "aria-label": f,
    "aria-invalid": r === "error" || void 0,
    className: c("group/select flex w-full items-center justify-between gap-1.5 outline-none", "bg-background border shadow-xs transition-[color,box-shadow,border-color] duration-200 ease-smooth motion-reduce:transition-none", "disabled:cursor-not-allowed disabled:opacity-50", "*:data-[slot=select-value]:flex *:data-[slot=select-value]:flex-1 *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5", "*:data-[slot=select-value]:overflow-hidden *:data-[slot=select-value]:text-ellipsis *:data-[slot=select-value]:whitespace-nowrap", "data-[placeholder]:text-muted-foreground", j[o], t === "rounded" && "rounded-xl", t === "round" && "rounded-full", r === "default" && "border-input", r === "success" && "border-success", r === "error" && "border-destructive", "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]", r === "error" && "focus-visible:ring-destructive/20", a),
    ...m,
    children: [s, /* @__PURE__ */ e(M, { render: /* @__PURE__ */ e(_, { className: "size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-smooth group-data-[popup-open]/select:rotate-180 motion-reduce:transition-none" }) })]
  });
});
h.displayName = "Select.Trigger";
var S = l.forwardRef(({ className: a, children: o, side: t = "bottom", sideOffset: r = 4, align: n = "center", alignOffset: s = 0, alignItemWithTrigger: i = !0, ...m }, p) => /* @__PURE__ */ e(K, { children: /* @__PURE__ */ e(re, {
  side: t,
  sideOffset: r,
  align: n,
  alignOffset: s,
  alignItemWithTrigger: i,
  className: "isolate z-50",
  children: /* @__PURE__ */ u(W, {
    ref: p,
    "data-slot": "select-popup",
    className: c("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 motion-reduce:animate-none ring-foreground/10 min-w-36 rounded-md shadow-md ring-1 duration-100 relative isolate z-50 max-h-(--available-height) w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto", a),
    ...m,
    children: [
      /* @__PURE__ */ e(F, {}),
      /* @__PURE__ */ e(J, { children: o }),
      /* @__PURE__ */ e(I, {})
    ]
  })
}) }));
S.displayName = "Select.Popup";
var V = l.forwardRef(({ className: a, ...o }, t) => /* @__PURE__ */ e(oe, {
  ref: t,
  "data-slot": "select-group-label",
  className: c("text-muted-foreground px-2 py-1.5 text-xs", a),
  ...o
}));
V.displayName = "Select.GroupLabel";
var $ = l.forwardRef(({ className: a, children: o, ...t }, r) => /* @__PURE__ */ u(ae, {
  ref: r,
  "data-slot": "select-item",
  className: c("focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground gap-2 rounded-sm py-1.5 pe-8 ps-2 text-sm [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2 relative flex w-full cursor-default items-center outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", a),
  ...t,
  children: [/* @__PURE__ */ e(H, {
    className: "flex flex-1 gap-2 shrink-0 whitespace-nowrap",
    children: o
  }), /* @__PURE__ */ e(Z, {
    render: /* @__PURE__ */ e("span", { className: "pointer-events-none absolute end-2 flex size-4 items-center justify-center" }),
    children: /* @__PURE__ */ e(U, { className: "pointer-events-none" })
  })]
}));
$.displayName = "Select.Item";
var k = l.forwardRef(({ className: a, ...o }, t) => /* @__PURE__ */ e(le, {
  ref: t,
  "data-slot": "select-separator",
  className: c("bg-border -mx-1 my-1 h-px pointer-events-none", a),
  ...o
}));
k.displayName = "Select.Separator";
var F = l.forwardRef(({ className: a, ...o }, t) => /* @__PURE__ */ e(te, {
  ref: t,
  "data-slot": "select-scroll-up-button",
  className: c("bg-popover z-10 flex cursor-default items-center justify-center py-1 [&_svg:not([class*='size-'])]:size-4 top-0 w-full", a),
  ...o,
  children: /* @__PURE__ */ e(A, {})
}));
F.displayName = "Select.ScrollUpButton";
var I = l.forwardRef(({ className: a, ...o }, t) => /* @__PURE__ */ e(Q, {
  ref: t,
  "data-slot": "select-scroll-down-button",
  className: c("bg-popover z-10 flex cursor-default items-center justify-center py-1 [&_svg:not([class*='size-'])]:size-4 bottom-0 w-full", a),
  ...o,
  children: /* @__PURE__ */ e(_, {})
}));
I.displayName = "Select.ScrollDownButton";
v.displayName = "SelectRoot";
function xe({ placeholder: a, size: o = "md", shape: t = "rounded", readOnly: r = !1, value: n, defaultValue: s, onValueChange: i, disabled: m, children: p, className: f, name: d, ...w }) {
  const [b, Se] = ie(w);
  if (!ne(b)) return /* @__PURE__ */ u(v, {
    value: n,
    defaultValue: s,
    onValueChange: i,
    disabled: m,
    name: d,
    children: [/* @__PURE__ */ e(h, {
      size: o,
      shape: t,
      readOnly: r,
      state: b.error ? "error" : "default",
      className: f,
      "aria-label": a,
      children: /* @__PURE__ */ e(x, { placeholder: a })
    }), !r && /* @__PURE__ */ e(S, { children: p })]
  });
  const { label: y, error: g, description: N, tooltip: T, labelIcon: L, topRight: R, bottomRight: z, fieldClassName: P } = b, D = y || R, E = N || z || g;
  return /* @__PURE__ */ u(he, {
    state: g ? "destructive" : void 0,
    disabled: m,
    className: P,
    children: [
      D && /* @__PURE__ */ u(ce, { children: [y && /* @__PURE__ */ u(ve, {
        required: b.required,
        labelIcon: L,
        children: [y, T && /* @__PURE__ */ e(se, { content: T })]
      }), R && /* @__PURE__ */ e(ue, { children: R })] }),
      /* @__PURE__ */ e(pe, { children: (C) => /* @__PURE__ */ u(v, {
        value: n,
        defaultValue: s,
        onValueChange: i,
        disabled: m,
        name: d,
        children: [/* @__PURE__ */ e(h, {
          id: C.id,
          "aria-describedby": C["aria-describedby"],
          "aria-invalid": C["aria-invalid"],
          size: o,
          shape: t,
          readOnly: r,
          state: g ? "error" : "default",
          className: f,
          "aria-label": a,
          children: /* @__PURE__ */ e(x, { placeholder: a })
        }), !r && /* @__PURE__ */ e(S, { children: p })]
      }) }),
      E && /* @__PURE__ */ u(me, { children: [
        g && /* @__PURE__ */ e(fe, { children: g }),
        !g && N && /* @__PURE__ */ e(de, { children: N }),
        z && /* @__PURE__ */ e(ge, {
          className: "ms-auto",
          children: z
        })
      ] })
    ]
  });
}
xe.displayName = "Select";
var Be = Object.assign(v, {
  Root: v,
  Group: G,
  Value: x,
  Trigger: Object.assign(h, { Icon: B }),
  Popup: S,
  GroupLabel: V,
  Item: $,
  Separator: k,
  ScrollUpButton: F,
  ScrollDownButton: I
});
export {
  h as a,
  v as i,
  $ as n,
  x as o,
  S as r,
  xe as t
};

//# sourceMappingURL=Select.js.map