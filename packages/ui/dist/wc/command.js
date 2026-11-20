import { a as ee } from "./rolldown-runtime.js";
import { i as te, t as ae } from "./vendor/react.js";
import { t as oe } from "./check.js";
import { t as ne } from "./search.js";
import { t as re } from "./x.js";
import { t as se } from "./Button.js";
import { n as d, r as ie } from "./utils.js";
import { t as le } from "./create-safe-context.js";
import { t as de } from "./close-button.js";
import { a as ce, c as M, i as ue, l as me, n as pe, s as ge, t as fe } from "./DialogTrigger.js";
import { t as xe } from "./DialogRoot.js";
var l = /* @__PURE__ */ ee(te(), 1), a = ae();
function A({ ...e }) {
  return /* @__PURE__ */ (0, a.jsx)(xe, {
    "data-slot": "dialog",
    ...e
  });
}
function H({ ...e }) {
  return /* @__PURE__ */ (0, a.jsx)(fe, {
    "data-slot": "dialog-trigger",
    ...e
  });
}
function T({ ...e }) {
  return /* @__PURE__ */ (0, a.jsx)(ue, {
    "data-slot": "dialog-portal",
    ...e
  });
}
function B({ ...e }) {
  return /* @__PURE__ */ (0, a.jsx)(M, {
    "data-slot": "dialog-close",
    ...e
  });
}
function O({ className: e, disableAnimation: t, disableBackdropBlur: n, ...r }) {
  return /* @__PURE__ */ (0, a.jsx)(me, {
    "data-slot": "dialog-overlay",
    className: d("bg-background/80/10 fixed inset-0 isolate z-50", !t && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 duration-100", !n && "supports-backdrop-filter:backdrop-blur-xs", e),
    ...r
  });
}
function P({ className: e, children: t, showCloseButton: n = !0, initialFocus: r, disableAnimation: i, disableBackdropBlur: x, ...p }) {
  return /* @__PURE__ */ (0, a.jsxs)(T, { children: [/* @__PURE__ */ (0, a.jsx)(O, {
    disableAnimation: i,
    disableBackdropBlur: x
  }), /* @__PURE__ */ (0, a.jsxs)(ce, {
    "data-slot": "dialog-content",
    className: d("bg-background ring-foreground/10 grid max-w-[calc(100%-2rem)] gap-6 rounded-xl p-6 text-sm ring-1 sm:max-w-md fixed top-1/2 left-1/2 z-50 w-full -translate-x-1/2 -translate-y-1/2 outline-none", !i && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 duration-100", e),
    ...p,
    children: [t, n && /* @__PURE__ */ (0, a.jsx)(M, { render: /* @__PURE__ */ (0, a.jsx)(de, { className: "absolute top-4 end-4" }) })]
  })] });
}
function $({ className: e, ...t }) {
  return /* @__PURE__ */ (0, a.jsx)("div", {
    "data-slot": "dialog-header",
    className: d("gap-2 flex flex-col", e),
    ...t
  });
}
function G({ className: e, showCloseButton: t = !1, children: n, ...r }) {
  return /* @__PURE__ */ (0, a.jsxs)("div", {
    "data-slot": "dialog-footer",
    className: d("gap-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", e),
    ...r,
    children: [n, t && /* @__PURE__ */ (0, a.jsx)(M, {
      render: /* @__PURE__ */ (0, a.jsx)(se, {
        appearance: "outline",
        variant: "secondary"
      }),
      children: "Close"
    })]
  });
}
function F({ className: e, ...t }) {
  return /* @__PURE__ */ (0, a.jsx)(pe, {
    "data-slot": "dialog-title",
    className: d("leading-none font-medium", e),
    ...t
  });
}
function L({ className: e, ...t }) {
  return /* @__PURE__ */ (0, a.jsx)(ge, {
    "data-slot": "dialog-description",
    className: d("text-muted-foreground *:[a]:hover:text-foreground text-sm *:[a]:underline *:[a]:underline-offset-3", e),
    ...t
  });
}
H.displayName = "Dialog.Trigger";
T.displayName = "Dialog.Portal";
B.displayName = "Dialog.Close";
O.displayName = "Dialog.Overlay";
P.displayName = "Dialog.Content";
$.displayName = "Dialog.Header";
G.displayName = "Dialog.Footer";
F.displayName = "Dialog.Title";
L.displayName = "Dialog.Description";
A.displayName = "Dialog";
var he = Object.assign(A, {
  Trigger: H,
  Portal: T,
  Close: B,
  Overlay: O,
  Content: P,
  Header: $,
  Footer: G,
  Title: F,
  Description: L
}), [ye, z] = le("Command");
function be(e, t) {
  const n = e.toLowerCase(), r = t.toLowerCase().trim();
  return r ? n.includes(r) ? 1 : 0 : 1;
}
function K(e, t) {
  return (n) => {
    e?.(n), !n?.defaultPrevented && t(n);
  };
}
function R({ className: e, filter: t, children: n, ...r }) {
  const [i, x] = l.useState(""), [p, u] = l.useState(null), v = l.useId(), g = l.useRef(/* @__PURE__ */ new Map()), [w, y] = l.useState(0), C = l.useCallback((o) => (g.current.set(o.id, o), y((f) => f + 1), () => {
    g.current.delete(o.id), y((f) => f + 1);
  }), []), D = l.useCallback((o, f) => {
    const m = g.current.get(o);
    if (!m) return;
    const N = {
      ...m,
      ...f
    };
    g.current.set(o, N), (m.value !== N.value || m.disabled !== N.disabled || m.searchValue !== N.searchValue) && y((V) => V + 1);
  }, []), j = t ?? be, b = l.useCallback((o) => i.trim() ? j(o.searchValue || o.value, i) > 0 : !0, [j, i]), I = l.useMemo(() => {
    const o = [], f = /* @__PURE__ */ new Set();
    let m = 0;
    for (const [N, V] of g.current)
      b(V) && (m += 1, !V.disabled && (o.push(N), f.add(N)));
    return {
      ids: o,
      idSet: f,
      count: m
    };
  }, [b, w]), s = I.ids, S = I.idSet, h = I.count, c = p && S.has(p) ? p : s[0] ?? null, k = l.useCallback(() => {
    if (!c) return;
    const o = g.current.get(c);
    !o || o.disabled || !S.has(c) || o.onSelect?.(o.value);
  }, [c, S]), _ = l.useCallback((o) => {
    if (s.length === 0) return;
    const f = c ? s.indexOf(c) : -1;
    if (o.key === "ArrowDown") {
      o.preventDefault();
      const m = s[Math.min(f + 1, s.length - 1)];
      u(m);
      return;
    }
    if (o.key === "ArrowUp") {
      o.preventDefault();
      const m = s[Math.max(f - 1, 0)];
      u(m);
      return;
    }
    if (o.key === "Home") {
      o.preventDefault(), u(s[0]);
      return;
    }
    if (o.key === "End") {
      o.preventDefault(), u(s[s.length - 1]);
      return;
    }
    if (o.key === "Enter") {
      if (o.metaKey || o.ctrlKey || o.altKey || o.shiftKey) return;
      o.preventDefault(), k();
    }
  }, [
    c,
    k,
    s
  ]), E = l.useMemo(() => ({
    search: i,
    setSearch: x,
    filter: t,
    activeId: c,
    setActiveId: u,
    registerItem: C,
    updateItem: D,
    getItemVisibility: b,
    visibleEnabledItemIds: s,
    visibleItemCount: h,
    onKeyDown: _,
    selectActiveItem: k,
    listId: v
  }), [
    c,
    t,
    b,
    _,
    v,
    C,
    i,
    k,
    D,
    s,
    h
  ]);
  return /* @__PURE__ */ (0, a.jsx)(ye.Provider, {
    value: E,
    children: /* @__PURE__ */ (0, a.jsxs)("div", {
      "data-slot": "command",
      "cmdk-root": "",
      className: d("flex size-full flex-col overflow-hidden rounded-xl border border-input bg-background text-foreground shadow-lg", e),
      ...r,
      children: [n, /* @__PURE__ */ (0, a.jsx)("div", {
        className: "sr-only",
        "aria-live": "polite",
        "aria-atomic": "true",
        role: "status",
        children: i.trim() ? h === 0 ? "No results found" : `${h} result${h === 1 ? "" : "s"} available` : ""
      })]
    })
  });
}
function q({ title: e = "Command Palette", description: t = "Search for a command to run...", children: n, className: r, showCloseButton: i = !1, ...x }) {
  return /* @__PURE__ */ (0, a.jsxs)(he, {
    ...x,
    children: [/* @__PURE__ */ (0, a.jsxs)($, {
      className: "sr-only",
      children: [/* @__PURE__ */ (0, a.jsx)(F, { children: e }), /* @__PURE__ */ (0, a.jsx)(L, { children: t })]
    }), /* @__PURE__ */ (0, a.jsx)(P, {
      className: d("max-w-[508px] gap-0 overflow-hidden rounded-xl border border-input bg-background p-0 shadow-lg ring-0 sm:max-w-[508px]", r),
      showCloseButton: i,
      children: n
    })]
  });
}
function U({ className: e, render: t, onChange: n, onKeyDown: r, ...i }) {
  const { onKeyDown: x, search: p, setSearch: u, listId: v, activeId: g } = z(), w = l.useCallback((j) => {
    u(j.target.value);
  }, [u]), y = l.useCallback(() => {
    u("");
  }, [u]), C = K(n, w), D = K(r, x);
  return t ? t({
    "data-slot": "command-input",
    "cmdk-input": "",
    role: "combobox",
    "aria-expanded": !0,
    "aria-autocomplete": "list",
    "aria-controls": v,
    "aria-activedescendant": g || void 0,
    value: p,
    onChange: C,
    onKeyDown: D,
    clearSearch: y
  }) : /* @__PURE__ */ (0, a.jsxs)("div", {
    "data-slot": "command-input-wrapper",
    "cmdk-input-wrapper": "",
    className: "flex items-center gap-2 border-b border-input px-3",
    children: [
      /* @__PURE__ */ (0, a.jsx)(ne, {
        className: "size-4 shrink-0 text-muted-foreground opacity-50",
        "aria-hidden": "true"
      }),
      /* @__PURE__ */ (0, a.jsx)("input", {
        "data-slot": "command-input",
        "cmdk-input": "",
        role: "combobox",
        "aria-expanded": !0,
        "aria-autocomplete": "list",
        "aria-controls": v,
        "aria-activedescendant": g || void 0,
        className: d("h-11 w-full min-w-0 bg-transparent text-sm leading-5 outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50", e),
        value: p,
        onChange: C,
        onKeyDown: D,
        ...i
      }),
      /* @__PURE__ */ (0, a.jsx)("button", {
        type: "button",
        "data-slot": "command-input-clear",
        className: "flex size-4 shrink-0 items-center justify-center text-muted-foreground opacity-50 outline-none transition-opacity hover:opacity-80 focus-visible:opacity-100 disabled:pointer-events-none",
        disabled: !p,
        "aria-label": "Clear search",
        onClick: y,
        children: /* @__PURE__ */ (0, a.jsx)(re, {
          className: "size-4",
          "aria-hidden": "true"
        })
      })
    ]
  });
}
function X({ className: e, ...t }) {
  const { listId: n } = z();
  return /* @__PURE__ */ (0, a.jsx)("div", {
    "data-slot": "command-list",
    "cmdk-list": "",
    role: "listbox",
    id: n,
    className: d("no-scrollbar max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto p-2 outline-none", e),
    ...t
  });
}
function J({ className: e, ...t }) {
  const { visibleItemCount: n } = z();
  return n > 0 ? null : /* @__PURE__ */ (0, a.jsx)("div", {
    "data-slot": "command-empty",
    "cmdk-empty": "",
    className: d("py-6 text-center text-sm", e),
    ...t
  });
}
function Q({ className: e, heading: t, children: n, ...r }) {
  const i = l.useId();
  return /* @__PURE__ */ (0, a.jsxs)("section", {
    "data-slot": "command-group",
    "cmdk-group": "",
    "aria-labelledby": t != null ? i : void 0,
    className: d("overflow-hidden text-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground", e),
    ...r,
    children: [t != null && /* @__PURE__ */ (0, a.jsx)("div", {
      "cmdk-group-heading": "",
      id: i,
      children: t
    }), n]
  });
}
function W({ className: e, ...t }) {
  return /* @__PURE__ */ (0, a.jsx)("hr", {
    "data-slot": "command-separator",
    "cmdk-separator": "",
    className: d("h-px w-auto bg-border -mx-2", e),
    ...t
  });
}
function Y({ className: e, children: t, value: n, disabled: r = !1, onSelect: i, keywords: x, searchValue: p, showCheckIndicator: u = !0, onClick: v, onKeyDown: g, onMouseMove: w, ...y }) {
  const { activeId: C, getItemVisibility: D, registerItem: j, setActiveId: b, updateItem: I } = z(), s = l.useId(), S = l.useMemo(() => [
    n,
    x?.join(" ") ?? "",
    ie(t)
  ].filter(Boolean).join(" "), [
    t,
    x,
    n
  ]), h = p ?? S, c = D({
    value: n,
    searchValue: h
  }), k = C === s;
  l.useLayoutEffect(() => j({
    id: s,
    value: "",
    disabled: !1,
    searchValue: ""
  }), [s, j]), l.useEffect(() => {
    I(s, {
      value: n,
      disabled: r,
      onSelect: i,
      searchValue: h
    });
  }, [
    r,
    s,
    i,
    h,
    I,
    n
  ]);
  const _ = l.useCallback(() => {
    r || !c || i?.(n);
  }, [
    r,
    i,
    n,
    c
  ]);
  return /* @__PURE__ */ (0, a.jsxs)("div", {
    id: s,
    "data-slot": "command-item",
    "cmdk-item": "",
    "data-disabled": r,
    "data-selected": k,
    role: "option",
    "aria-selected": k,
    "aria-disabled": r,
    hidden: !c,
    tabIndex: -1,
    className: d("relative flex cursor-default items-center gap-2 rounded-lg px-2 py-3 text-sm outline-hidden select-none transition-colors duration-150 data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground data-[selected=true]:**:[svg]:text-accent-foreground group/command-item data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4", e),
    onMouseMove: K(w, () => b(s)),
    onClick: K(v, () => {
      b(s), _();
    }),
    onKeyDown: K(g, (E) => {
      r || !c || E.key !== "Enter" && E.key !== " " || (E.preventDefault(), b(s), _());
    }),
    ...y,
    children: [t, u && /* @__PURE__ */ (0, a.jsx)(oe, { className: "ms-auto opacity-0 group-has-[[data-slot=command-shortcut]]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" })]
  });
}
function Z({ className: e, ...t }) {
  return /* @__PURE__ */ (0, a.jsx)("span", {
    "data-slot": "command-shortcut",
    className: d("text-muted-foreground group-data-[selected=true]/command-item:text-foreground ms-auto text-xs tracking-widest", e),
    ...t
  });
}
q.displayName = "Command.Dialog";
U.displayName = "Command.Input";
X.displayName = "Command.List";
J.displayName = "Command.Empty";
Q.displayName = "Command.Group";
W.displayName = "Command.Separator";
Y.displayName = "Command.Item";
Z.displayName = "Command.Shortcut";
R.displayName = "Command";
var Ke = Object.assign(R, {
  Dialog: q,
  Input: U,
  List: X,
  Empty: J,
  Group: Q,
  Separator: W,
  Item: Y,
  Shortcut: Z
});
export {
  Y as a,
  W as c,
  U as i,
  J as n,
  X as o,
  Q as r,
  Ke as s,
  q as t
};

//# sourceMappingURL=command.js.map