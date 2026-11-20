import { t as ne } from "./createLucideIcon.js";
import { t as ge } from "./check.js";
import { t as xe } from "./x.js";
import { l as ke } from "./floating-ui.utils.dom.js";
import { t as be } from "./useIsoLayoutEffect.js";
import { c as ve, i as we, s as ye, t as ie, u as Ce } from "./useRenderElement.js";
import { t as Ne } from "./useButton.js";
import { f as r } from "./_shared.js";
import { n as Te, t as Ie } from "./visuallyHidden.js";
import { t as _e } from "./useControlled.js";
import { t as Fe, v as Re } from "./createBaseUIEventDetails.js";
import { t as Pe } from "./useBaseUiId.js";
import { i as We, r as Ee, s as He, t as Me, u as je } from "./FormContext.js";
import { t as Ve } from "./useLabelableId.js";
import { t as Be } from "./useValueChanged.js";
import { t as Se } from "./FieldTooltip.js";
import { a as Oe, n as ze, o as Ke, s as qe, t as De } from "./Field.js";
import { t as Ge } from "./useAriaLabelledBy.js";
import * as h from "react";
import { createContext as $e, useContext as Je, useEffect as Ue, useState as Xe } from "react";
import { Fragment as Ye, jsx as a, jsxs as s } from "react/jsx-runtime";
var Qe = [["path", {
  d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
  key: "kfwtm"
}]], G = ne("moon", Qe), Ze = [
  ["circle", {
    cx: "12",
    cy: "12",
    r: "4",
    key: "4exip2"
  }],
  ["path", {
    d: "M12 2v2",
    key: "tus03m"
  }],
  ["path", {
    d: "M12 20v2",
    key: "1lh1kg"
  }],
  ["path", {
    d: "m4.93 4.93 1.41 1.41",
    key: "149t6j"
  }],
  ["path", {
    d: "m17.66 17.66 1.41 1.41",
    key: "ptbguv"
  }],
  ["path", {
    d: "M2 12h2",
    key: "1t8f8n"
  }],
  ["path", {
    d: "M20 12h2",
    key: "1q8mjw"
  }],
  ["path", {
    d: "m6.34 17.66-1.41 1.41",
    key: "1m8zz5"
  }],
  ["path", {
    d: "m19.07 4.93-1.41 1.41",
    key: "1shlcs"
  }]
], $ = ne("sun", Ze), oe = /* @__PURE__ */ h.createContext(void 0);
function Le() {
  const e = h.useContext(oe);
  if (e === void 0) throw new Error(ve(63));
  return e;
}
var te = /* @__PURE__ */ (function(e) {
  return e.checked = "data-checked", e.unchecked = "data-unchecked", e.disabled = "data-disabled", e.readonly = "data-readonly", e.required = "data-required", e.valid = "data-valid", e.invalid = "data-invalid", e.touched = "data-touched", e.dirty = "data-dirty", e.filled = "data-filled", e.focused = "data-focused", e;
})({}), de = {
  ...je,
  checked(e) {
    return e ? { [te.checked]: "" } : { [te.unchecked]: "" };
  }
}, Ae = /* @__PURE__ */ h.forwardRef(function(n, t) {
  const { checked: p, className: c, defaultChecked: m, "aria-labelledby": i, form: k, id: f, inputRef: N, name: B, nativeButton: T = !1, onCheckedChange: J, readOnly: w = !1, required: I = !1, disabled: S = !1, render: X, uncheckedValue: _, value: F, style: E, ...q } = n, { clearErrors: O } = Me(), { state: H, setTouched: D, setDirty: y, validityData: g, setFilled: M, setFocused: u, validationMode: R, disabled: b, name: P, validation: l } = He(), { labelId: z } = Ee(), o = b || S, W = P ?? B, C = h.useRef(null), U = ye(C, N, l.inputRef), j = h.useRef(null), Q = Pe(), Z = Ve({
    id: f,
    implicit: !1,
    controlRef: j
  }), L = T ? void 0 : Z, [v, ce] = _e({
    controlled: p,
    default: !!m,
    name: "Switch",
    state: "checked"
  });
  We(j, Q, v, void 0, !o, B), be(() => {
    C.current && M(C.current.checked);
  }, [C, M]), Be(v, () => {
    O(W), y(v !== g.initialValue), M(v), l.change(v);
  });
  const { getButtonProps: le, buttonRef: he } = Ne({
    disabled: o,
    native: T
  }), ue = Ge(i, z, C, !T, L), pe = {
    id: T ? Z : Q,
    role: "switch",
    "aria-checked": v,
    "aria-readonly": w || void 0,
    "aria-required": I || void 0,
    "aria-labelledby": ue,
    onFocus() {
      o || u(!0);
    },
    onBlur() {
      const d = C.current;
      !d || o || (D(!0), u(!1), R === "onBlur" && l.commit(d.checked));
    },
    onClick(d) {
      if (w || o) return;
      d.preventDefault();
      const K = C.current;
      K && K.dispatchEvent(new (ke(K)).PointerEvent("click", {
        bubbles: !0,
        shiftKey: d.shiftKey,
        ctrlKey: d.ctrlKey,
        altKey: d.altKey,
        metaKey: d.metaKey
      }));
    }
  }, me = Ce({
    checked: v,
    disabled: o,
    form: k,
    id: L,
    name: W,
    required: I,
    style: W ? Te : Ie,
    tabIndex: -1,
    type: "checkbox",
    "aria-hidden": !0,
    ref: U,
    onChange(d) {
      if (d.nativeEvent.defaultPrevented) return;
      if (w) {
        d.preventDefault();
        return;
      }
      const K = d.currentTarget.checked, ee = Fe(Re, d.nativeEvent);
      J?.(K, ee), !ee.isCanceled && ce(K);
    },
    onFocus() {
      j.current?.focus();
    }
  }, (d) => l.getValidationProps(o, d), F !== void 0 ? { value: F } : we), A = h.useMemo(() => ({
    ...H,
    checked: v,
    disabled: o,
    readOnly: w,
    required: I
  }), [
    H,
    v,
    o,
    w,
    I
  ]), fe = ie("span", n, {
    state: A,
    ref: [
      t,
      j,
      he
    ],
    props: [
      pe,
      q,
      le,
      (d) => l.getValidationProps(o, d)
    ],
    stateAttributesMapping: de
  });
  return /* @__PURE__ */ s(oe.Provider, {
    value: A,
    children: [
      fe,
      !v && W && _ !== void 0 && /* @__PURE__ */ a("input", {
        type: "hidden",
        form: k,
        name: W,
        value: _,
        disabled: o
      }),
      /* @__PURE__ */ a("input", {
        ...me,
        suppressHydrationWarning: !0
      })
    ]
  });
}), et = /* @__PURE__ */ h.forwardRef(function(n, t) {
  const { render: p, className: c, style: m, ...i } = n;
  return ie("span", n, {
    state: Le(),
    ref: t,
    stateAttributesMapping: de,
    props: i
  });
}), tt = $e(null);
function at() {
  return Je(tt);
}
var ae = {
  sm: "size-2",
  md: "size-2.5",
  lg: "size-3"
}, rt = {
  sm: "h-[18px] w-[32px]",
  md: "h-[22px] w-[40px]",
  lg: "h-[26px] w-[48px]"
}, nt = {
  sm: "size-[14px]",
  md: "size-[18px]",
  lg: "size-[22px]"
}, it = {
  sm: "data-checked:ltr:translate-x-[14px] data-checked:rtl:-translate-x-[14px]",
  md: "data-checked:ltr:translate-x-[18px] data-checked:rtl:-translate-x-[18px]",
  lg: "data-checked:ltr:translate-x-[22px] data-checked:rtl:-translate-x-[22px]"
}, ot = {
  sm: "h-[18px] w-[40px]",
  md: "h-[22px] w-[48px]",
  lg: "h-[26px] w-[56px]"
}, dt = {
  sm: "data-checked:ltr:translate-x-[22px] data-checked:rtl:-translate-x-[22px]",
  md: "data-checked:ltr:translate-x-[26px] data-checked:rtl:-translate-x-[26px]",
  lg: "data-checked:ltr:translate-x-[30px] data-checked:rtl:-translate-x-[30px]"
}, re = {
  sm: "text-[8px]",
  md: "text-[10px]",
  lg: "text-xs"
}, st = {
  primary: "data-checked:bg-primary",
  secondary: "data-checked:bg-secondary",
  warning: "data-checked:bg-warning",
  info: "data-checked:bg-info",
  success: "data-checked:bg-success",
  destructive: "data-checked:bg-destructive"
}, ct = {
  primary: "data-checked:border-primary",
  secondary: "data-checked:border-secondary",
  warning: "data-checked:border-warning",
  info: "data-checked:border-info",
  success: "data-checked:border-success",
  destructive: "data-checked:border-destructive"
}, lt = {
  primary: "group-data-checked/switch:bg-primary",
  secondary: "group-data-checked/switch:bg-secondary",
  warning: "group-data-checked/switch:bg-warning",
  info: "group-data-checked/switch:bg-info",
  success: "group-data-checked/switch:bg-success",
  destructive: "group-data-checked/switch:bg-destructive"
}, ht = {
  sm: {
    gradient: {
      width: "w-[64px]",
      height: "h-6",
      indicator: "size-5",
      icon: "size-3",
      text: "text-xs",
      padding: "p-0.5",
      skeletonWidth: "w-[64px]",
      skeletonHeight: "h-6"
    },
    switch: {
      track: "w-[30px] h-4",
      indicator: "size-3.5",
      icon: "size-3.5",
      gap: "gap-1.5",
      skeletonWidth: "w-[50px]",
      skeletonHeight: "h-4"
    },
    pill: {
      width: "w-[42px]",
      height: "h-6",
      indicator: "size-5",
      icon: "size-3",
      padding: "p-0.5",
      skeletonWidth: "w-[42px]",
      skeletonHeight: "h-6"
    },
    segmented: {
      height: "h-6",
      icon: "size-3",
      text: "text-xs",
      padding: "p-1",
      gap: "gap-0.5",
      skeletonWidth: "w-[100px]",
      skeletonHeight: "h-6"
    }
  },
  md: {
    gradient: {
      width: "w-[76px]",
      height: "h-7",
      indicator: "size-6",
      icon: "size-3.5",
      text: "text-sm",
      padding: "p-0.5",
      skeletonWidth: "w-[76px]",
      skeletonHeight: "h-7"
    },
    switch: {
      track: "w-9 h-[18px]",
      indicator: "size-4",
      icon: "size-4",
      gap: "gap-2",
      skeletonWidth: "w-[58px]",
      skeletonHeight: "h-[18px]"
    },
    pill: {
      width: "w-[50px]",
      height: "h-7",
      indicator: "size-6",
      icon: "size-3.5",
      padding: "p-0.5",
      skeletonWidth: "w-[50px]",
      skeletonHeight: "h-7"
    },
    segmented: {
      height: "h-7",
      icon: "size-3.5",
      text: "text-sm",
      padding: "p-1",
      gap: "gap-1",
      skeletonWidth: "w-[120px]",
      skeletonHeight: "h-7"
    }
  },
  lg: {
    gradient: {
      width: "w-[88px]",
      height: "h-8",
      indicator: "size-7",
      icon: "size-4",
      text: "text-sm",
      padding: "p-0.5",
      skeletonWidth: "w-[88px]",
      skeletonHeight: "h-8"
    },
    switch: {
      track: "w-[42px] h-5",
      indicator: "size-[18px]",
      icon: "size-[18px]",
      gap: "gap-2.5",
      skeletonWidth: "w-[66px]",
      skeletonHeight: "h-5"
    },
    pill: {
      width: "w-[58px]",
      height: "h-8",
      indicator: "size-7",
      icon: "size-4",
      padding: "p-0.5",
      skeletonWidth: "w-[58px]",
      skeletonHeight: "h-8"
    },
    segmented: {
      height: "h-8",
      icon: "size-4",
      text: "text-sm",
      padding: "p-1",
      gap: "gap-1",
      skeletonWidth: "w-[140px]",
      skeletonHeight: "h-8"
    }
  }
}, ut = "linear-gradient(247deg, var(--destructive) 10%, var(--orange-500) 50%, var(--warning) 90%)", pt = "linear-gradient(264deg, var(--blue-200) 3%, var(--indigo-400) 60%, var(--blue-800) 98%)", V = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", x = "duration-300 ease-smooth motion-reduce:duration-0";
function mt({ isLight: e, onThemeChange: n, sizes: t }) {
  return /* @__PURE__ */ s("div", {
    "data-slot": "switch",
    className: r("relative flex items-center rounded-full transition-all overflow-hidden", t.width, t.height, t.padding, x),
    style: { background: e ? ut : pt },
    role: "radiogroup",
    "aria-label": "Theme selector",
    children: [
      /* @__PURE__ */ a("div", {
        className: r("absolute flex items-center justify-center rounded-full bg-card shadow-md hover:shadow-lg active:scale-95 transition-all z-10", t.indicator, x, e ? "left-0.5" : "right-0.5"),
        children: e ? /* @__PURE__ */ a($, { className: r(t.icon, "text-warning") }) : /* @__PURE__ */ a(G, { className: r(t.icon, "text-info") })
      }),
      /* @__PURE__ */ a("button", {
        type: "button",
        role: "radio",
        "aria-checked": e,
        "aria-label": "Light theme",
        onClick: () => n("light"),
        className: r("flex-1 h-full rounded-full z-20", V)
      }),
      /* @__PURE__ */ a("button", {
        type: "button",
        role: "radio",
        "aria-checked": !e,
        "aria-label": "Dark theme",
        onClick: () => n("dark"),
        className: r("flex-1 h-full rounded-full z-20", V)
      }),
      /* @__PURE__ */ a("span", {
        className: r("absolute pointer-events-none font-medium text-white transition-opacity", t.text, x, e ? "right-2 opacity-100" : "right-2 opacity-0"),
        children: "Light"
      }),
      /* @__PURE__ */ a("span", {
        className: r("absolute pointer-events-none font-medium text-white transition-opacity", t.text, x, e ? "left-2 opacity-0" : "left-2 opacity-100"),
        children: "Dark"
      })
    ]
  });
}
function ft({ isLight: e, onThemeChange: n, sizes: t }) {
  return /* @__PURE__ */ s("div", {
    className: r("flex items-center", t.gap),
    role: "radiogroup",
    "aria-label": "Theme selector",
    "data-slot": "switch",
    children: [/* @__PURE__ */ a("button", {
      type: "button",
      role: "radio",
      "aria-checked": e,
      "aria-label": `Switch to ${e ? "dark" : "light"} theme`,
      onClick: () => n(e ? "dark" : "light"),
      className: r("relative rounded-full transition-[colors,box-shadow] hover:shadow-[0_0_0_3px_var(--ring)/0.1] active:scale-[0.97]", t.track, x, V, e ? "bg-input" : "bg-primary"),
      children: /* @__PURE__ */ a("div", { className: r("absolute top-1/2 -translate-y-1/2 rounded-full shadow-md group-active:shadow-sm transition-all", t.indicator, x, e ? "bg-card" : "bg-primary-foreground", e ? "left-0.5" : "right-0.5") })
    }), /* @__PURE__ */ a("div", {
      className: r(t.icon, "text-[var(--muted-foreground)]"),
      children: e ? /* @__PURE__ */ a(G, { className: "size-full" }) : /* @__PURE__ */ a($, { className: "size-full" })
    })]
  });
}
function gt({ isLight: e, onThemeChange: n, sizes: t }) {
  return /* @__PURE__ */ s("div", {
    className: r("relative flex items-center justify-between rounded-full bg-input", t.width, t.height, t.padding),
    role: "radiogroup",
    "aria-label": "Theme selector",
    "data-slot": "switch",
    children: [
      /* @__PURE__ */ a("button", {
        type: "button",
        role: "radio",
        "aria-checked": !e,
        "aria-label": "Dark theme",
        tabIndex: e ? 0 : -1,
        "aria-hidden": e ? void 0 : !0,
        onClick: () => n("dark"),
        className: r("z-10 flex items-center justify-center rounded-full transition-opacity", t.indicator, x, V, e ? "opacity-50" : "opacity-0"),
        children: /* @__PURE__ */ a(G, { className: r(t.icon, "text-[var(--foreground)]") })
      }),
      /* @__PURE__ */ a("button", {
        type: "button",
        role: "radio",
        "aria-checked": e,
        "aria-label": "Light theme",
        tabIndex: e ? -1 : 0,
        "aria-hidden": e ? !0 : void 0,
        onClick: () => n("light"),
        className: r("z-10 flex items-center justify-center rounded-full transition-opacity", t.indicator, x, V, e ? "opacity-0" : "opacity-50"),
        children: /* @__PURE__ */ a($, { className: r(t.icon, "text-[var(--foreground)]") })
      }),
      /* @__PURE__ */ a("div", {
        className: r("absolute top-1/2 -translate-y-1/2 flex items-center justify-center rounded-full bg-card shadow-md hover:shadow-lg active:scale-95 transition-all", t.indicator, x, e ? "right-0.5" : "left-0.5"),
        children: e ? /* @__PURE__ */ a($, { className: r(t.icon, "text-warning") }) : /* @__PURE__ */ a(G, { className: r(t.icon, "text-info") })
      })
    ]
  });
}
function xt({ isLight: e, onThemeChange: n, sizes: t }) {
  return /* @__PURE__ */ s("div", {
    className: r("inline-flex items-center rounded bg-input", t.height, t.padding, t.gap),
    role: "radiogroup",
    "aria-label": "Theme selector",
    "data-slot": "switch",
    children: [/* @__PURE__ */ s("button", {
      type: "button",
      role: "radio",
      "aria-checked": e,
      "aria-label": "Light theme",
      onClick: () => n("light"),
      className: r("flex items-center justify-center gap-1 rounded px-2 whitespace-nowrap transition-all", t.height, t.text, x, V, e ? "bg-card text-foreground shadow-sm" : "text-[var(--foreground)] opacity-50 hover:opacity-70 active:scale-[0.97]"),
      children: [/* @__PURE__ */ a($, { className: t.icon }), /* @__PURE__ */ a("span", { children: "Light" })]
    }), /* @__PURE__ */ s("button", {
      type: "button",
      role: "radio",
      "aria-checked": !e,
      "aria-label": "Dark theme",
      onClick: () => n("dark"),
      className: r("flex items-center justify-center gap-1 rounded px-2 whitespace-nowrap transition-all", t.height, t.text, x, V, e ? "text-[var(--foreground)] opacity-50 hover:opacity-70 active:scale-[0.97]" : "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm"),
      children: [/* @__PURE__ */ a(G, { className: t.icon }), /* @__PURE__ */ a("span", { children: "Dark" })]
    })]
  });
}
var kt = {
  "theme-gradient": "gradient",
  "theme-switch": "switch",
  "theme-pill": "pill",
  "theme-segmented": "segmented"
}, se = h.forwardRef(({ variant: e, size: n = "md", label: t, orientation: p = "vertical", checked: c, onCheckedChange: m, className: i, description: k, labelPosition: f, switchStyle: N, withIcon: B, thumbIconOn: T, thumbIconOff: J, showOnOff: w, onLabel: I, offLabel: S, defaultChecked: X, ..._ }, F) => {
  const E = typeof i == "function" ? void 0 : i, [q, O] = Xe(!1);
  Ue(() => {
    O(!0);
  }, []);
  const H = at(), D = H?.theme, y = H?.setTheme, g = c !== void 0, M = g ? c ? "dark" : "light" : D ?? "light", u = h.useCallback((o) => {
    g ? m?.(o === "dark") : y && y(o);
  }, [
    g,
    m,
    y
  ]), R = kt[e], b = ht[n][R];
  if (!q && !g) return /* @__PURE__ */ a("div", {
    className: r("inline-flex", E),
    children: /* @__PURE__ */ a("div", {
      className: r("rounded-full bg-[var(--surface-1)] animate-pulse", b.skeletonWidth, b.skeletonHeight),
      role: "radiogroup",
      "aria-label": typeof t == "string" ? t : "Theme selector"
    })
  });
  const P = M === "light";
  let l;
  switch (R) {
    case "gradient":
      l = /* @__PURE__ */ a(mt, {
        isLight: P,
        onThemeChange: u,
        sizes: b
      });
      break;
    case "switch":
      l = /* @__PURE__ */ a(ft, {
        isLight: P,
        onThemeChange: u,
        sizes: b
      });
      break;
    case "pill":
      l = /* @__PURE__ */ a(gt, {
        isLight: P,
        onThemeChange: u,
        sizes: b
      });
      break;
    case "segmented":
      l = /* @__PURE__ */ a(xt, {
        isLight: P,
        onThemeChange: u,
        sizes: b
      });
      break;
  }
  const z = _;
  return t ? /* @__PURE__ */ s("div", {
    ref: F,
    className: r("inline-flex", p === "vertical" ? "flex-col items-start gap-2" : "flex-row items-center gap-3", E),
    ...z,
    children: [/* @__PURE__ */ a("span", {
      className: "text-xs font-semibold text-[var(--muted-foreground)]",
      children: t
    }), l]
  }) : /* @__PURE__ */ a("div", {
    ref: F,
    className: E,
    ...z,
    children: l
  });
});
se.displayName = "ThemeVariantRenderer";
function bt(e) {
  return !e.startsWith("theme-");
}
var Y = h.forwardRef(({ label: e, description: n, labelPosition: t = "right", orientation: p, className: c, id: m, size: i = "md", variant: k = "primary", switchStyle: f = "solid", withIcon: N, thumbIconOn: B, thumbIconOff: T, showOnOff: J, onLabel: w, offLabel: I, checked: S, defaultChecked: X = !1, onCheckedChange: _, ...F }, E) => {
  const q = h.useId(), O = m || q, [H, D] = h.useState(X), y = S !== void 0, g = y ? S : H, M = h.useCallback((j) => {
    y || D(j), _?.(j);
  }, [y, _]);
  if (!bt(k)) return /* @__PURE__ */ a(se, {
    ref: E,
    variant: k,
    size: i,
    label: e,
    orientation: p,
    checked: S,
    onCheckedChange: _,
    className: c,
    ...F
  });
  const u = k, R = J || !!w || !!I, b = R ? ot : rt, P = R ? dt : it, l = f === "solid" ? r("data-unchecked:bg-input dark:data-unchecked:bg-input/80 border-transparent", st[u]) : r("data-unchecked:bg-transparent data-checked:bg-transparent border-input", ct[u]), z = f === "solid" ? "bg-background dark:data-unchecked:bg-foreground dark:data-checked:bg-primary-foreground" : r("bg-input dark:bg-foreground", lt[u]), o = N || B || T, W = o ? B || /* @__PURE__ */ a(ge, { className: ae[i] }) : null, C = o ? T || /* @__PURE__ */ a(xe, { className: ae[i] }) : null, U = /* @__PURE__ */ s(Ae, {
    ref: E,
    id: O,
    "data-slot": "switch",
    "data-size": i,
    "data-variant": u,
    "data-style": f,
    className: r("peer group/switch relative inline-flex items-center shrink-0 rounded-full border shadow-xs", "transition-[colors,box-shadow,border-color] duration-200 ease-smooth motion-reduce:transition-none outline-none", "after:absolute after:-inset-x-3 after:-inset-y-[13px]", "data-disabled:cursor-not-allowed data-disabled:opacity-50", "not-data-disabled:hover:shadow-[0_0_0_3px_var(--ring)/0.08] not-data-disabled:active:scale-[0.97]", "motion-reduce:active:scale-100", "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]", "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 aria-invalid:ring-[3px]", b[i], l, c),
    checked: g,
    onCheckedChange: M,
    ...F,
    children: [R && /* @__PURE__ */ s(Ye, { children: [/* @__PURE__ */ a("span", {
      "aria-hidden": "true",
      className: r("absolute font-semibold transition-opacity duration-200 ease-smooth motion-reduce:transition-none", re[i], "start-1.5", g ? "opacity-100" : "opacity-0", f === "solid" ? "text-primary-foreground" : "text-current"),
      children: w || "ON"
    }), /* @__PURE__ */ a("span", {
      "aria-hidden": "true",
      className: r("absolute font-semibold transition-opacity duration-200 ease-smooth motion-reduce:transition-none", re[i], "end-1.5", g ? "opacity-0" : "opacity-100", f === "solid" ? "text-muted-foreground" : "text-current"),
      children: I || "OFF"
    })] }), /* @__PURE__ */ a(et, {
      "data-slot": "switch-thumb",
      className: r("pointer-events-none block rounded-full ring-0", "shadow-sm group-hover/switch:shadow-md group-active/switch:shadow-sm", "transition-[transform,box-shadow,background-color] duration-200 motion-reduce:transition-none", "ease-smooth", "group-active/switch:scale-95", "data-unchecked:translate-x-0", nt[i], P[i], z, o && "flex items-center justify-center"),
      children: o && /* @__PURE__ */ a("span", {
        "aria-hidden": "true",
        className: r("flex items-center justify-center transition-colors duration-200 ease-smooth motion-reduce:transition-none", f === "solid" ? "text-muted-foreground group-data-checked/switch:text-primary" : "text-background group-data-checked/switch:text-primary-foreground"),
        children: g ? W : C
      })
    })]
  });
  return e ? /* @__PURE__ */ s("div", {
    className: r("flex items-center gap-3", t === "left" && "flex-row-reverse justify-end"),
    children: [U, /* @__PURE__ */ s("div", {
      className: "flex flex-col gap-0.5",
      children: [/* @__PURE__ */ a("label", {
        htmlFor: O,
        className: "text-sm font-medium leading-none cursor-pointer peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
        children: e
      }), n && /* @__PURE__ */ a("p", {
        className: "text-sm text-muted-foreground",
        children: n
      })]
    })]
  }) : U;
});
Y.displayName = "SwitchControl";
var vt = h.forwardRef((e, n) => {
  const { label: t, description: p, error: c, tooltip: m, required: i, labelIcon: k, fieldClassName: f, ...N } = e;
  return c || m || i || k ? /* @__PURE__ */ s(De, {
    layout: "inline",
    state: c ? "destructive" : void 0,
    disabled: N.disabled,
    className: f,
    children: [
      /* @__PURE__ */ a(Y, {
        ref: n,
        ...N
      }),
      t && /* @__PURE__ */ s(qe, {
        required: i,
        labelIcon: k,
        children: [t, m && /* @__PURE__ */ a(Se, { content: m })]
      }),
      (c || p) && /* @__PURE__ */ s(ze, { children: [c && /* @__PURE__ */ a(Ke, { children: c }), !c && p && /* @__PURE__ */ a(Oe, { children: p })] })
    ]
  }) : /* @__PURE__ */ a(Y, {
    ref: n,
    label: t,
    description: p,
    ...N
  });
});
vt.displayName = "Switch";
export {
  vt as t
};

//# sourceMappingURL=Switch.js.map