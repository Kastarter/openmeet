import { a as xe } from "./rolldown-runtime.js";
import { i as fe, t as ge } from "./vendor/react.js";
import { t as re } from "./createLucideIcon.js";
import { t as ke } from "./check.js";
import { t as ve } from "./x.js";
import { l as be } from "./floating-ui.utils.dom.js";
import { t as we } from "./useIsoLayoutEffect.js";
import { c as ye, i as je, s as Ce, t as ie, u as Ne } from "./useRenderElement.js";
import { t as Te } from "./useButton.js";
import { n as r } from "./utils.js";
import { n as _e, t as Ie } from "./visuallyHidden.js";
import { t as Fe } from "./useControlled.js";
import { t as Pe, v as Re } from "./createBaseUIEventDetails.js";
import { t as Ee } from "./useBaseUiId.js";
import { i as We, r as He, s as Me, t as Ve, u as Se } from "./FormContext.js";
import { t as Be } from "./useLabelableId.js";
import { t as Oe } from "./useValueChanged.js";
import { t as ze } from "./FieldTooltip.js";
import { a as Ke, n as qe, o as De, s as Ge, t as $e } from "./Field.js";
import { t as Je } from "./useAriaLabelledBy.js";
var Ue = [["path", {
  d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
  key: "kfwtm"
}]], D = re("moon", Ue), Xe = [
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
], G = re("sun", Xe), o = /* @__PURE__ */ xe(fe(), 1), ne = /* @__PURE__ */ o.createContext(void 0);
function Ye() {
  const t = o.useContext(ne);
  if (t === void 0) throw new Error(ye(63));
  return t;
}
var ee = /* @__PURE__ */ (function(t) {
  return t.checked = "data-checked", t.unchecked = "data-unchecked", t.disabled = "data-disabled", t.readonly = "data-readonly", t.required = "data-required", t.valid = "data-valid", t.invalid = "data-invalid", t.touched = "data-touched", t.dirty = "data-dirty", t.filled = "data-filled", t.focused = "data-focused", t;
})({}), se = {
  ...Se,
  checked(t) {
    return t ? { [ee.checked]: "" } : { [ee.unchecked]: "" };
  }
}, e = ge(), Qe = /* @__PURE__ */ o.forwardRef(function(i, a) {
  const { checked: u, className: c, defaultChecked: p, "aria-labelledby": n, form: g, id: m, inputRef: j, name: V, nativeButton: C = !1, onCheckedChange: $, readOnly: b = !1, required: N = !1, disabled: S = !1, render: U, uncheckedValue: T, value: _, style: R, ...K } = i, { clearErrors: B } = Ve(), { state: E, setTouched: q, setDirty: w, validityData: x, setFilled: W, setFocused: h, validationMode: I, disabled: k, name: F, validation: l } = Me(), { labelId: O } = He(), s = k || S, P = F ?? V, y = o.useRef(null), J = Ce(y, j, l.inputRef), H = o.useRef(null), Y = Ee(), Q = Be({
    id: m,
    implicit: !1,
    controlRef: H
  }), Z = C ? void 0 : Q, [v, de] = Fe({
    controlled: u,
    default: !!p,
    name: "Switch",
    state: "checked"
  });
  We(H, Y, v, void 0, !s, V), we(() => {
    y.current && W(y.current.checked);
  }, [y, W]), Oe(v, () => {
    B(P), w(v !== x.initialValue), W(v), l.change(v);
  });
  const { getButtonProps: ce, buttonRef: le } = Te({
    disabled: s,
    native: C
  }), he = Je(n, O, y, !C, Z), ue = {
    id: C ? Q : Y,
    role: "switch",
    "aria-checked": v,
    "aria-readonly": b || void 0,
    "aria-required": N || void 0,
    "aria-labelledby": he,
    onFocus() {
      s || h(!0);
    },
    onBlur() {
      const d = y.current;
      !d || s || (q(!0), h(!1), I === "onBlur" && l.commit(d.checked));
    },
    onClick(d) {
      if (b || s) return;
      d.preventDefault();
      const z = y.current;
      z && z.dispatchEvent(new (be(z)).PointerEvent("click", {
        bubbles: !0,
        shiftKey: d.shiftKey,
        ctrlKey: d.ctrlKey,
        altKey: d.altKey,
        metaKey: d.metaKey
      }));
    }
  }, pe = Ne({
    checked: v,
    disabled: s,
    form: g,
    id: Z,
    name: P,
    required: N,
    style: P ? _e : Ie,
    tabIndex: -1,
    type: "checkbox",
    "aria-hidden": !0,
    ref: J,
    onChange(d) {
      if (d.nativeEvent.defaultPrevented) return;
      if (b) {
        d.preventDefault();
        return;
      }
      const z = d.currentTarget.checked, A = Pe(Re, d.nativeEvent);
      $?.(z, A), !A.isCanceled && de(z);
    },
    onFocus() {
      H.current?.focus();
    }
  }, (d) => l.getValidationProps(s, d), _ !== void 0 ? { value: _ } : je), L = o.useMemo(() => ({
    ...E,
    checked: v,
    disabled: s,
    readOnly: b,
    required: N
  }), [
    E,
    v,
    s,
    b,
    N
  ]), me = ie("span", i, {
    state: L,
    ref: [
      a,
      H,
      le
    ],
    props: [
      ue,
      K,
      ce,
      (d) => l.getValidationProps(s, d)
    ],
    stateAttributesMapping: se
  });
  return /* @__PURE__ */ (0, e.jsxs)(ne.Provider, {
    value: L,
    children: [
      me,
      !v && P && T !== void 0 && /* @__PURE__ */ (0, e.jsx)("input", {
        type: "hidden",
        form: g,
        name: P,
        value: T,
        disabled: s
      }),
      /* @__PURE__ */ (0, e.jsx)("input", {
        ...pe,
        suppressHydrationWarning: !0
      })
    ]
  });
}), Ze = /* @__PURE__ */ o.forwardRef(function(i, a) {
  const { render: u, className: c, style: p, ...n } = i;
  return ie("span", i, {
    state: Ye(),
    ref: a,
    stateAttributesMapping: se,
    props: n
  });
}), Le = (0, o.createContext)(null);
function Ae() {
  return (0, o.useContext)(Le);
}
var te = {
  sm: "size-2",
  md: "size-2.5",
  lg: "size-3"
}, et = {
  sm: "h-[18px] w-[32px]",
  md: "h-[22px] w-[40px]",
  lg: "h-[26px] w-[48px]"
}, tt = {
  sm: "size-[14px]",
  md: "size-[18px]",
  lg: "size-[22px]"
}, at = {
  sm: "data-checked:ltr:translate-x-[14px] data-checked:rtl:-translate-x-[14px]",
  md: "data-checked:ltr:translate-x-[18px] data-checked:rtl:-translate-x-[18px]",
  lg: "data-checked:ltr:translate-x-[22px] data-checked:rtl:-translate-x-[22px]"
}, rt = {
  sm: "h-[18px] w-[40px]",
  md: "h-[22px] w-[48px]",
  lg: "h-[26px] w-[56px]"
}, it = {
  sm: "data-checked:ltr:translate-x-[22px] data-checked:rtl:-translate-x-[22px]",
  md: "data-checked:ltr:translate-x-[26px] data-checked:rtl:-translate-x-[26px]",
  lg: "data-checked:ltr:translate-x-[30px] data-checked:rtl:-translate-x-[30px]"
}, ae = {
  sm: "text-[8px]",
  md: "text-[10px]",
  lg: "text-xs"
}, nt = {
  primary: "data-checked:bg-primary",
  secondary: "data-checked:bg-secondary",
  warning: "data-checked:bg-warning",
  info: "data-checked:bg-info",
  success: "data-checked:bg-success",
  destructive: "data-checked:bg-destructive"
}, st = {
  primary: "data-checked:border-primary",
  secondary: "data-checked:border-secondary",
  warning: "data-checked:border-warning",
  info: "data-checked:border-info",
  success: "data-checked:border-success",
  destructive: "data-checked:border-destructive"
}, ot = {
  primary: "group-data-checked/switch:bg-primary",
  secondary: "group-data-checked/switch:bg-secondary",
  warning: "group-data-checked/switch:bg-warning",
  info: "group-data-checked/switch:bg-info",
  success: "group-data-checked/switch:bg-success",
  destructive: "group-data-checked/switch:bg-destructive"
}, dt = {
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
}, ct = "linear-gradient(247deg, var(--destructive) 10%, var(--orange-500) 50%, var(--warning) 90%)", lt = "linear-gradient(264deg, var(--blue-200) 3%, var(--indigo-400) 60%, var(--blue-800) 98%)", M = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", f = "duration-300 ease-smooth motion-reduce:duration-0";
function ht({ isLight: t, onThemeChange: i, sizes: a }) {
  return /* @__PURE__ */ (0, e.jsxs)("div", {
    "data-slot": "switch",
    className: r("relative flex items-center rounded-full transition-all overflow-hidden", a.width, a.height, a.padding, f),
    style: { background: t ? ct : lt },
    role: "radiogroup",
    "aria-label": "Theme selector",
    children: [
      /* @__PURE__ */ (0, e.jsx)("div", {
        className: r("absolute flex items-center justify-center rounded-full bg-card shadow-md hover:shadow-lg active:scale-95 transition-all z-10", a.indicator, f, t ? "left-0.5" : "right-0.5"),
        children: t ? /* @__PURE__ */ (0, e.jsx)(G, { className: r(a.icon, "text-warning") }) : /* @__PURE__ */ (0, e.jsx)(D, { className: r(a.icon, "text-info") })
      }),
      /* @__PURE__ */ (0, e.jsx)("button", {
        type: "button",
        role: "radio",
        "aria-checked": t,
        "aria-label": "Light theme",
        onClick: () => i("light"),
        className: r("flex-1 h-full rounded-full z-20", M)
      }),
      /* @__PURE__ */ (0, e.jsx)("button", {
        type: "button",
        role: "radio",
        "aria-checked": !t,
        "aria-label": "Dark theme",
        onClick: () => i("dark"),
        className: r("flex-1 h-full rounded-full z-20", M)
      }),
      /* @__PURE__ */ (0, e.jsx)("span", {
        className: r("absolute pointer-events-none font-medium text-white transition-opacity", a.text, f, t ? "right-2 opacity-100" : "right-2 opacity-0"),
        children: "Light"
      }),
      /* @__PURE__ */ (0, e.jsx)("span", {
        className: r("absolute pointer-events-none font-medium text-white transition-opacity", a.text, f, t ? "left-2 opacity-0" : "left-2 opacity-100"),
        children: "Dark"
      })
    ]
  });
}
function ut({ isLight: t, onThemeChange: i, sizes: a }) {
  return /* @__PURE__ */ (0, e.jsxs)("div", {
    className: r("flex items-center", a.gap),
    role: "radiogroup",
    "aria-label": "Theme selector",
    "data-slot": "switch",
    children: [/* @__PURE__ */ (0, e.jsx)("button", {
      type: "button",
      role: "radio",
      "aria-checked": t,
      "aria-label": `Switch to ${t ? "dark" : "light"} theme`,
      onClick: () => i(t ? "dark" : "light"),
      className: r("relative rounded-full transition-[colors,box-shadow] hover:shadow-[0_0_0_3px_var(--ring)/0.1] active:scale-[0.97]", a.track, f, M, t ? "bg-input" : "bg-primary"),
      children: /* @__PURE__ */ (0, e.jsx)("div", { className: r("absolute top-1/2 -translate-y-1/2 rounded-full shadow-md group-active:shadow-sm transition-all", a.indicator, f, t ? "bg-card" : "bg-primary-foreground", t ? "left-0.5" : "right-0.5") })
    }), /* @__PURE__ */ (0, e.jsx)("div", {
      className: r(a.icon, "text-[var(--muted-foreground)]"),
      children: t ? /* @__PURE__ */ (0, e.jsx)(D, { className: "size-full" }) : /* @__PURE__ */ (0, e.jsx)(G, { className: "size-full" })
    })]
  });
}
function pt({ isLight: t, onThemeChange: i, sizes: a }) {
  return /* @__PURE__ */ (0, e.jsxs)("div", {
    className: r("relative flex items-center justify-between rounded-full bg-input", a.width, a.height, a.padding),
    role: "radiogroup",
    "aria-label": "Theme selector",
    "data-slot": "switch",
    children: [
      /* @__PURE__ */ (0, e.jsx)("button", {
        type: "button",
        role: "radio",
        "aria-checked": !t,
        "aria-label": "Dark theme",
        tabIndex: t ? 0 : -1,
        "aria-hidden": t ? void 0 : !0,
        onClick: () => i("dark"),
        className: r("z-10 flex items-center justify-center rounded-full transition-opacity", a.indicator, f, M, t ? "opacity-50" : "opacity-0"),
        children: /* @__PURE__ */ (0, e.jsx)(D, { className: r(a.icon, "text-[var(--foreground)]") })
      }),
      /* @__PURE__ */ (0, e.jsx)("button", {
        type: "button",
        role: "radio",
        "aria-checked": t,
        "aria-label": "Light theme",
        tabIndex: t ? -1 : 0,
        "aria-hidden": t ? !0 : void 0,
        onClick: () => i("light"),
        className: r("z-10 flex items-center justify-center rounded-full transition-opacity", a.indicator, f, M, t ? "opacity-0" : "opacity-50"),
        children: /* @__PURE__ */ (0, e.jsx)(G, { className: r(a.icon, "text-[var(--foreground)]") })
      }),
      /* @__PURE__ */ (0, e.jsx)("div", {
        className: r("absolute top-1/2 -translate-y-1/2 flex items-center justify-center rounded-full bg-card shadow-md hover:shadow-lg active:scale-95 transition-all", a.indicator, f, t ? "right-0.5" : "left-0.5"),
        children: t ? /* @__PURE__ */ (0, e.jsx)(G, { className: r(a.icon, "text-warning") }) : /* @__PURE__ */ (0, e.jsx)(D, { className: r(a.icon, "text-info") })
      })
    ]
  });
}
function mt({ isLight: t, onThemeChange: i, sizes: a }) {
  return /* @__PURE__ */ (0, e.jsxs)("div", {
    className: r("inline-flex items-center rounded bg-input", a.height, a.padding, a.gap),
    role: "radiogroup",
    "aria-label": "Theme selector",
    "data-slot": "switch",
    children: [/* @__PURE__ */ (0, e.jsxs)("button", {
      type: "button",
      role: "radio",
      "aria-checked": t,
      "aria-label": "Light theme",
      onClick: () => i("light"),
      className: r("flex items-center justify-center gap-1 rounded px-2 whitespace-nowrap transition-all", a.height, a.text, f, M, t ? "bg-card text-foreground shadow-sm" : "text-[var(--foreground)] opacity-50 hover:opacity-70 active:scale-[0.97]"),
      children: [/* @__PURE__ */ (0, e.jsx)(G, { className: a.icon }), /* @__PURE__ */ (0, e.jsx)("span", { children: "Light" })]
    }), /* @__PURE__ */ (0, e.jsxs)("button", {
      type: "button",
      role: "radio",
      "aria-checked": !t,
      "aria-label": "Dark theme",
      onClick: () => i("dark"),
      className: r("flex items-center justify-center gap-1 rounded px-2 whitespace-nowrap transition-all", a.height, a.text, f, M, t ? "text-[var(--foreground)] opacity-50 hover:opacity-70 active:scale-[0.97]" : "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm"),
      children: [/* @__PURE__ */ (0, e.jsx)(D, { className: a.icon }), /* @__PURE__ */ (0, e.jsx)("span", { children: "Dark" })]
    })]
  });
}
var xt = {
  "theme-gradient": "gradient",
  "theme-switch": "switch",
  "theme-pill": "pill",
  "theme-segmented": "segmented"
}, oe = o.forwardRef(({ variant: t, size: i = "md", label: a, orientation: u = "vertical", checked: c, onCheckedChange: p, className: n, description: g, labelPosition: m, switchStyle: j, withIcon: V, thumbIconOn: C, thumbIconOff: $, showOnOff: b, onLabel: N, offLabel: S, defaultChecked: U, ...T }, _) => {
  const R = typeof n == "function" ? void 0 : n, [K, B] = (0, o.useState)(!1);
  (0, o.useEffect)(() => {
    B(!0);
  }, []);
  const E = Ae(), q = E?.theme, w = E?.setTheme, x = c !== void 0, W = x ? c ? "dark" : "light" : q ?? "light", h = o.useCallback((s) => {
    x ? p?.(s === "dark") : w && w(s);
  }, [
    x,
    p,
    w
  ]), I = xt[t], k = dt[i][I];
  if (!K && !x) return /* @__PURE__ */ (0, e.jsx)("div", {
    className: r("inline-flex", R),
    children: /* @__PURE__ */ (0, e.jsx)("div", {
      className: r("rounded-full bg-[var(--surface-1)] animate-pulse", k.skeletonWidth, k.skeletonHeight),
      role: "radiogroup",
      "aria-label": typeof a == "string" ? a : "Theme selector"
    })
  });
  const F = W === "light";
  let l;
  switch (I) {
    case "gradient":
      l = /* @__PURE__ */ (0, e.jsx)(ht, {
        isLight: F,
        onThemeChange: h,
        sizes: k
      });
      break;
    case "switch":
      l = /* @__PURE__ */ (0, e.jsx)(ut, {
        isLight: F,
        onThemeChange: h,
        sizes: k
      });
      break;
    case "pill":
      l = /* @__PURE__ */ (0, e.jsx)(pt, {
        isLight: F,
        onThemeChange: h,
        sizes: k
      });
      break;
    case "segmented":
      l = /* @__PURE__ */ (0, e.jsx)(mt, {
        isLight: F,
        onThemeChange: h,
        sizes: k
      });
      break;
  }
  const O = T;
  return a ? /* @__PURE__ */ (0, e.jsxs)("div", {
    ref: _,
    className: r("inline-flex", u === "vertical" ? "flex-col items-start gap-2" : "flex-row items-center gap-3", R),
    ...O,
    children: [/* @__PURE__ */ (0, e.jsx)("span", {
      className: "text-xs font-semibold text-[var(--muted-foreground)]",
      children: a
    }), l]
  }) : /* @__PURE__ */ (0, e.jsx)("div", {
    ref: _,
    className: R,
    ...O,
    children: l
  });
});
oe.displayName = "ThemeVariantRenderer";
function ft(t) {
  return !t.startsWith("theme-");
}
var X = o.forwardRef(({ label: t, description: i, labelPosition: a = "right", orientation: u, className: c, id: p, size: n = "md", variant: g = "primary", switchStyle: m = "solid", withIcon: j, thumbIconOn: V, thumbIconOff: C, showOnOff: $, onLabel: b, offLabel: N, checked: S, defaultChecked: U = !1, onCheckedChange: T, ..._ }, R) => {
  const K = o.useId(), B = p || K, [E, q] = o.useState(U), w = S !== void 0, x = w ? S : E, W = o.useCallback((H) => {
    w || q(H), T?.(H);
  }, [w, T]);
  if (!ft(g)) return /* @__PURE__ */ (0, e.jsx)(oe, {
    ref: R,
    variant: g,
    size: n,
    label: t,
    orientation: u,
    checked: S,
    onCheckedChange: T,
    className: c,
    ..._
  });
  const h = g, I = $ || !!b || !!N, k = I ? rt : et, F = I ? it : at, l = m === "solid" ? r("data-unchecked:bg-input dark:data-unchecked:bg-input/80 border-transparent", nt[h]) : r("data-unchecked:bg-transparent data-checked:bg-transparent border-input", st[h]), O = m === "solid" ? "bg-background dark:data-unchecked:bg-foreground dark:data-checked:bg-primary-foreground" : r("bg-input dark:bg-foreground", ot[h]), s = j || V || C, P = s ? V || /* @__PURE__ */ (0, e.jsx)(ke, { className: te[n] }) : null, y = s ? C || /* @__PURE__ */ (0, e.jsx)(ve, { className: te[n] }) : null, J = /* @__PURE__ */ (0, e.jsxs)(Qe, {
    ref: R,
    id: B,
    "data-slot": "switch",
    "data-size": n,
    "data-variant": h,
    "data-style": m,
    className: r("peer group/switch relative inline-flex items-center shrink-0 rounded-full border shadow-xs", "transition-[colors,box-shadow,border-color] duration-200 ease-smooth motion-reduce:transition-none outline-none", "after:absolute after:-inset-x-3 after:-inset-y-[13px]", "data-disabled:cursor-not-allowed data-disabled:opacity-50", "not-data-disabled:hover:shadow-[0_0_0_3px_var(--ring)/0.08] not-data-disabled:active:scale-[0.97]", "motion-reduce:active:scale-100", "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]", "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 aria-invalid:ring-[3px]", k[n], l, c),
    checked: x,
    onCheckedChange: W,
    ..._,
    children: [I && /* @__PURE__ */ (0, e.jsxs)(e.Fragment, { children: [/* @__PURE__ */ (0, e.jsx)("span", {
      "aria-hidden": "true",
      className: r("absolute font-semibold transition-opacity duration-200 ease-smooth motion-reduce:transition-none", ae[n], "start-1.5", x ? "opacity-100" : "opacity-0", m === "solid" ? "text-primary-foreground" : "text-current"),
      children: b || "ON"
    }), /* @__PURE__ */ (0, e.jsx)("span", {
      "aria-hidden": "true",
      className: r("absolute font-semibold transition-opacity duration-200 ease-smooth motion-reduce:transition-none", ae[n], "end-1.5", x ? "opacity-0" : "opacity-100", m === "solid" ? "text-muted-foreground" : "text-current"),
      children: N || "OFF"
    })] }), /* @__PURE__ */ (0, e.jsx)(Ze, {
      "data-slot": "switch-thumb",
      className: r("pointer-events-none block rounded-full ring-0", "shadow-sm group-hover/switch:shadow-md group-active/switch:shadow-sm", "transition-[transform,box-shadow,background-color] duration-200 motion-reduce:transition-none", "ease-smooth", "group-active/switch:scale-95", "data-unchecked:translate-x-0", tt[n], F[n], O, s && "flex items-center justify-center"),
      children: s && /* @__PURE__ */ (0, e.jsx)("span", {
        "aria-hidden": "true",
        className: r("flex items-center justify-center transition-colors duration-200 ease-smooth motion-reduce:transition-none", m === "solid" ? "text-muted-foreground group-data-checked/switch:text-primary" : "text-background group-data-checked/switch:text-primary-foreground"),
        children: x ? P : y
      })
    })]
  });
  return t ? /* @__PURE__ */ (0, e.jsxs)("div", {
    className: r("flex items-center gap-3", a === "left" && "flex-row-reverse justify-end"),
    children: [J, /* @__PURE__ */ (0, e.jsxs)("div", {
      className: "flex flex-col gap-0.5",
      children: [/* @__PURE__ */ (0, e.jsx)("label", {
        htmlFor: B,
        className: "text-sm font-medium leading-none cursor-pointer peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
        children: t
      }), i && /* @__PURE__ */ (0, e.jsx)("p", {
        className: "text-sm text-muted-foreground",
        children: i
      })]
    })]
  }) : J;
});
X.displayName = "SwitchControl";
var gt = o.forwardRef((t, i) => {
  const { label: a, description: u, error: c, tooltip: p, required: n, labelIcon: g, fieldClassName: m, ...j } = t;
  return c || p || n || g ? /* @__PURE__ */ (0, e.jsxs)($e, {
    layout: "inline",
    state: c ? "destructive" : void 0,
    disabled: j.disabled,
    className: m,
    children: [
      /* @__PURE__ */ (0, e.jsx)(X, {
        ref: i,
        ...j
      }),
      a && /* @__PURE__ */ (0, e.jsxs)(Ge, {
        required: n,
        labelIcon: g,
        children: [a, p && /* @__PURE__ */ (0, e.jsx)(ze, { content: p })]
      }),
      (c || u) && /* @__PURE__ */ (0, e.jsxs)(qe, { children: [c && /* @__PURE__ */ (0, e.jsx)(De, { children: c }), !c && u && /* @__PURE__ */ (0, e.jsx)(Ke, { children: u })] })
    ]
  }) : /* @__PURE__ */ (0, e.jsx)(X, {
    ref: i,
    label: a,
    description: u,
    ...j
  });
});
gt.displayName = "Switch";
export {
  gt as t
};

//# sourceMappingURL=Switch.js.map