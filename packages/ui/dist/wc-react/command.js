import { t as te } from "./check.js";
import { t as ae } from "./search.js";
import { t as oe } from "./x.js";
import { t as ne } from "./Button.js";
import { f as d, p as re } from "./_shared.js";
import { t as ie } from "./create-safe-context.js";
import { t as se } from "./close-button.js";
import { a as le, c as O, i as de, l as ce, n as ue, s as me, t as pe } from "./DialogTrigger.js";
import { t as fe } from "./DialogRoot.js";
import * as l from "react";
import { jsx as n, jsxs as y } from "react/jsx-runtime";
function H({ ...e }) {
  return /* @__PURE__ */ n(fe, {
    "data-slot": "dialog",
    ...e
  });
}
function B({ ...e }) {
  return /* @__PURE__ */ n(pe, {
    "data-slot": "dialog-trigger",
    ...e
  });
}
function P({ ...e }) {
  return /* @__PURE__ */ n(de, {
    "data-slot": "dialog-portal",
    ...e
  });
}
function R({ ...e }) {
  return /* @__PURE__ */ n(O, {
    "data-slot": "dialog-close",
    ...e
  });
}
function _({ className: e, disableAnimation: t, disableBackdropBlur: o, ...r }) {
  return /* @__PURE__ */ n(ce, {
    "data-slot": "dialog-overlay",
    className: d("bg-background/80/10 fixed inset-0 isolate z-50", !t && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 duration-100", !o && "supports-backdrop-filter:backdrop-blur-xs", e),
    ...r
  });
}
function $({ className: e, children: t, showCloseButton: o = !0, initialFocus: r, disableAnimation: s, disableBackdropBlur: h, ...p }) {
  return /* @__PURE__ */ y(P, { children: [/* @__PURE__ */ n(_, {
    disableAnimation: s,
    disableBackdropBlur: h
  }), /* @__PURE__ */ y(le, {
    "data-slot": "dialog-content",
    className: d("bg-background ring-foreground/10 grid max-w-[calc(100%-2rem)] gap-6 rounded-xl p-6 text-sm ring-1 sm:max-w-md fixed top-1/2 left-1/2 z-50 w-full -translate-x-1/2 -translate-y-1/2 outline-none", !s && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 duration-100", e),
    ...p,
    children: [t, o && /* @__PURE__ */ n(O, { render: /* @__PURE__ */ n(se, { className: "absolute top-4 end-4" }) })]
  })] });
}
function F({ className: e, ...t }) {
  return /* @__PURE__ */ n("div", {
    "data-slot": "dialog-header",
    className: d("gap-2 flex flex-col", e),
    ...t
  });
}
function G({ className: e, showCloseButton: t = !1, children: o, ...r }) {
  return /* @__PURE__ */ y("div", {
    "data-slot": "dialog-footer",
    className: d("gap-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", e),
    ...r,
    children: [o, t && /* @__PURE__ */ n(O, {
      render: /* @__PURE__ */ n(ne, {
        appearance: "outline",
        variant: "secondary"
      }),
      children: "Close"
    })]
  });
}
function L({ className: e, ...t }) {
  return /* @__PURE__ */ n(ue, {
    "data-slot": "dialog-title",
    className: d("leading-none font-medium", e),
    ...t
  });
}
function A({ className: e, ...t }) {
  return /* @__PURE__ */ n(me, {
    "data-slot": "dialog-description",
    className: d("text-muted-foreground *:[a]:hover:text-foreground text-sm *:[a]:underline *:[a]:underline-offset-3", e),
    ...t
  });
}
B.displayName = "Dialog.Trigger";
P.displayName = "Dialog.Portal";
R.displayName = "Dialog.Close";
_.displayName = "Dialog.Overlay";
$.displayName = "Dialog.Content";
F.displayName = "Dialog.Header";
G.displayName = "Dialog.Footer";
L.displayName = "Dialog.Title";
A.displayName = "Dialog.Description";
H.displayName = "Dialog";
var ge = Object.assign(H, {
  Trigger: B,
  Portal: P,
  Close: R,
  Overlay: _,
  Content: $,
  Header: F,
  Footer: G,
  Title: L,
  Description: A
}), [he, M] = ie("Command");
function xe(e, t) {
  const o = e.toLowerCase(), r = t.toLowerCase().trim();
  return r ? o.includes(r) ? 1 : 0 : 1;
}
function T(e, t) {
  return (o) => {
    e?.(o), !o?.defaultPrevented && t(o);
  };
}
function U({ className: e, filter: t, children: o, ...r }) {
  const [s, h] = l.useState(""), [p, u] = l.useState(null), v = l.useId(), f = l.useRef(/* @__PURE__ */ new Map()), [K, b] = l.useState(0), D = l.useCallback((a) => (f.current.set(a.id, a), b((g) => g + 1), () => {
    f.current.delete(a.id), b((g) => g + 1);
  }), []), k = l.useCallback((a, g) => {
    const m = f.current.get(a);
    if (!m) return;
    const w = {
      ...m,
      ...g
    };
    f.current.set(a, w), (m.value !== w.value || m.disabled !== w.disabled || m.searchValue !== w.searchValue) && b((j) => j + 1);
  }, []), N = t ?? xe, C = l.useCallback((a) => s.trim() ? N(a.searchValue || a.value, s) > 0 : !0, [N, s]), S = l.useMemo(() => {
    const a = [], g = /* @__PURE__ */ new Set();
    let m = 0;
    for (const [w, j] of f.current)
      C(j) && (m += 1, !j.disabled && (a.push(w), g.add(w)));
    return {
      ids: a,
      idSet: g,
      count: m
    };
  }, [C, K]), i = S.ids, V = S.idSet, x = S.count, c = p && V.has(p) ? p : i[0] ?? null, I = l.useCallback(() => {
    if (!c) return;
    const a = f.current.get(c);
    !a || a.disabled || !V.has(c) || a.onSelect?.(a.value);
  }, [c, V]), E = l.useCallback((a) => {
    if (i.length === 0) return;
    const g = c ? i.indexOf(c) : -1;
    if (a.key === "ArrowDown") {
      a.preventDefault();
      const m = i[Math.min(g + 1, i.length - 1)];
      u(m);
      return;
    }
    if (a.key === "ArrowUp") {
      a.preventDefault();
      const m = i[Math.max(g - 1, 0)];
      u(m);
      return;
    }
    if (a.key === "Home") {
      a.preventDefault(), u(i[0]);
      return;
    }
    if (a.key === "End") {
      a.preventDefault(), u(i[i.length - 1]);
      return;
    }
    if (a.key === "Enter") {
      if (a.metaKey || a.ctrlKey || a.altKey || a.shiftKey) return;
      a.preventDefault(), I();
    }
  }, [
    c,
    I,
    i
  ]), z = l.useMemo(() => ({
    search: s,
    setSearch: h,
    filter: t,
    activeId: c,
    setActiveId: u,
    registerItem: D,
    updateItem: k,
    getItemVisibility: C,
    visibleEnabledItemIds: i,
    visibleItemCount: x,
    onKeyDown: E,
    selectActiveItem: I,
    listId: v
  }), [
    c,
    t,
    C,
    E,
    v,
    D,
    s,
    I,
    k,
    i,
    x
  ]);
  return /* @__PURE__ */ n(he.Provider, {
    value: z,
    children: /* @__PURE__ */ y("div", {
      "data-slot": "command",
      "cmdk-root": "",
      className: d("flex size-full flex-col overflow-hidden rounded-xl border border-input bg-background text-foreground shadow-lg", e),
      ...r,
      children: [o, /* @__PURE__ */ n("div", {
        className: "sr-only",
        "aria-live": "polite",
        "aria-atomic": "true",
        role: "status",
        children: s.trim() ? x === 0 ? "No results found" : `${x} result${x === 1 ? "" : "s"} available` : ""
      })]
    })
  });
}
function X({ title: e = "Command Palette", description: t = "Search for a command to run...", children: o, className: r, showCloseButton: s = !1, ...h }) {
  return /* @__PURE__ */ y(ge, {
    ...h,
    children: [/* @__PURE__ */ y(F, {
      className: "sr-only",
      children: [/* @__PURE__ */ n(L, { children: e }), /* @__PURE__ */ n(A, { children: t })]
    }), /* @__PURE__ */ n($, {
      className: d("max-w-[508px] gap-0 overflow-hidden rounded-xl border border-input bg-background p-0 shadow-lg ring-0 sm:max-w-[508px]", r),
      showCloseButton: s,
      children: o
    })]
  });
}
function q({ className: e, render: t, onChange: o, onKeyDown: r, ...s }) {
  const { onKeyDown: h, search: p, setSearch: u, listId: v, activeId: f } = M(), K = l.useCallback((N) => {
    u(N.target.value);
  }, [u]), b = l.useCallback(() => {
    u("");
  }, [u]), D = T(o, K), k = T(r, h);
  return t ? t({
    "data-slot": "command-input",
    "cmdk-input": "",
    role: "combobox",
    "aria-expanded": !0,
    "aria-autocomplete": "list",
    "aria-controls": v,
    "aria-activedescendant": f || void 0,
    value: p,
    onChange: D,
    onKeyDown: k,
    clearSearch: b
  }) : /* @__PURE__ */ y("div", {
    "data-slot": "command-input-wrapper",
    "cmdk-input-wrapper": "",
    className: "flex items-center gap-2 border-b border-input px-3",
    children: [
      /* @__PURE__ */ n(ae, {
        className: "size-4 shrink-0 text-muted-foreground opacity-50",
        "aria-hidden": "true"
      }),
      /* @__PURE__ */ n("input", {
        "data-slot": "command-input",
        "cmdk-input": "",
        role: "combobox",
        "aria-expanded": !0,
        "aria-autocomplete": "list",
        "aria-controls": v,
        "aria-activedescendant": f || void 0,
        className: d("h-11 w-full min-w-0 bg-transparent text-sm leading-5 outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50", e),
        value: p,
        onChange: D,
        onKeyDown: k,
        ...s
      }),
      /* @__PURE__ */ n("button", {
        type: "button",
        "data-slot": "command-input-clear",
        className: "flex size-4 shrink-0 items-center justify-center text-muted-foreground opacity-50 outline-none transition-opacity hover:opacity-80 focus-visible:opacity-100 disabled:pointer-events-none",
        disabled: !p,
        "aria-label": "Clear search",
        onClick: b,
        children: /* @__PURE__ */ n(oe, {
          className: "size-4",
          "aria-hidden": "true"
        })
      })
    ]
  });
}
function J({ className: e, ...t }) {
  const { listId: o } = M();
  return /* @__PURE__ */ n("div", {
    "data-slot": "command-list",
    "cmdk-list": "",
    role: "listbox",
    id: o,
    className: d("no-scrollbar max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto p-2 outline-none", e),
    ...t
  });
}
function Q({ className: e, ...t }) {
  const { visibleItemCount: o } = M();
  return o > 0 ? null : /* @__PURE__ */ n("div", {
    "data-slot": "command-empty",
    "cmdk-empty": "",
    className: d("py-6 text-center text-sm", e),
    ...t
  });
}
function W({ className: e, heading: t, children: o, ...r }) {
  const s = l.useId();
  return /* @__PURE__ */ y("section", {
    "data-slot": "command-group",
    "cmdk-group": "",
    "aria-labelledby": t != null ? s : void 0,
    className: d("overflow-hidden text-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground", e),
    ...r,
    children: [t != null && /* @__PURE__ */ n("div", {
      "cmdk-group-heading": "",
      id: s,
      children: t
    }), o]
  });
}
function Y({ className: e, ...t }) {
  return /* @__PURE__ */ n("hr", {
    "data-slot": "command-separator",
    "cmdk-separator": "",
    className: d("h-px w-auto bg-border -mx-2", e),
    ...t
  });
}
function Z({ className: e, children: t, value: o, disabled: r = !1, onSelect: s, keywords: h, searchValue: p, showCheckIndicator: u = !0, onClick: v, onKeyDown: f, onMouseMove: K, ...b }) {
  const { activeId: D, getItemVisibility: k, registerItem: N, setActiveId: C, updateItem: S } = M(), i = l.useId(), V = l.useMemo(() => [
    o,
    h?.join(" ") ?? "",
    re(t)
  ].filter(Boolean).join(" "), [
    t,
    h,
    o
  ]), x = p ?? V, c = k({
    value: o,
    searchValue: x
  }), I = D === i;
  l.useLayoutEffect(() => N({
    id: i,
    value: "",
    disabled: !1,
    searchValue: ""
  }), [i, N]), l.useEffect(() => {
    S(i, {
      value: o,
      disabled: r,
      onSelect: s,
      searchValue: x
    });
  }, [
    r,
    i,
    s,
    x,
    S,
    o
  ]);
  const E = l.useCallback(() => {
    r || !c || s?.(o);
  }, [
    r,
    s,
    o,
    c
  ]);
  return /* @__PURE__ */ y("div", {
    id: i,
    "data-slot": "command-item",
    "cmdk-item": "",
    "data-disabled": r,
    "data-selected": I,
    role: "option",
    "aria-selected": I,
    "aria-disabled": r,
    hidden: !c,
    tabIndex: -1,
    className: d("relative flex cursor-default items-center gap-2 rounded-lg px-2 py-3 text-sm outline-hidden select-none transition-colors duration-150 data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground data-[selected=true]:**:[svg]:text-accent-foreground group/command-item data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4", e),
    onMouseMove: T(K, () => C(i)),
    onClick: T(v, () => {
      C(i), E();
    }),
    onKeyDown: T(f, (z) => {
      r || !c || z.key !== "Enter" && z.key !== " " || (z.preventDefault(), C(i), E());
    }),
    ...b,
    children: [t, u && /* @__PURE__ */ n(te, { className: "ms-auto opacity-0 group-has-[[data-slot=command-shortcut]]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" })]
  });
}
function ee({ className: e, ...t }) {
  return /* @__PURE__ */ n("span", {
    "data-slot": "command-shortcut",
    className: d("text-muted-foreground group-data-[selected=true]/command-item:text-foreground ms-auto text-xs tracking-widest", e),
    ...t
  });
}
X.displayName = "Command.Dialog";
q.displayName = "Command.Input";
J.displayName = "Command.List";
Q.displayName = "Command.Empty";
W.displayName = "Command.Group";
Y.displayName = "Command.Separator";
Z.displayName = "Command.Item";
ee.displayName = "Command.Shortcut";
U.displayName = "Command";
var Ke = Object.assign(U, {
  Dialog: X,
  Input: q,
  List: J,
  Empty: Q,
  Group: W,
  Separator: Y,
  Item: Z,
  Shortcut: ee
});
export {
  Z as a,
  Y as c,
  q as i,
  Q as n,
  J as o,
  W as r,
  Ke as s,
  X as t
};

//# sourceMappingURL=command.js.map