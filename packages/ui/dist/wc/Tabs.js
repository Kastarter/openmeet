import { a as _t } from "./rolldown-runtime.js";
import { i as Dt, t as kt } from "./vendor/react.js";
import { t as vt } from "./dist.js";
import { f as Ht, t as At } from "./floating-ui.utils.dom.js";
import { n as F, t as X } from "./useIsoLayoutEffect.js";
import { c as mt, r as Bt, t as Z } from "./useRenderElement.js";
import { t as Wt } from "./useButton.js";
import { n as P } from "./utils.js";
import { t as Ot } from "./Badge.js";
import { t as $t } from "./use-controllable-state.js";
import { t as Vt } from "./useControlled.js";
import { t as lt } from "./owner.js";
import { E as dt } from "./composite.js";
import { n as Ft, t as Ut } from "./shadowDom.js";
import { _ as ut, a as qt, t as et, u as ct, v as bt } from "./createBaseUIEventDetails.js";
import { t as ht } from "./useBaseUiId.js";
import { a as Kt, i as Xt, r as ft, t as Yt } from "./useOpenChangeComplete.js";
import { t as Gt } from "./inertValue.js";
import { n as Jt } from "./useCompositeListItem.js";
import { t as Qt } from "./CompositeList.js";
import { t as Zt } from "./CSPContext.js";
import { t as ta } from "./useCompositeItem.js";
import { n as aa, t as ea } from "./CompositeRoot.js";
import { t as ra } from "./useIsHydrating.js";
var f = kt(), e = /* @__PURE__ */ _t(Dt(), 1);
function ia() {
  const [, t] = e.useState({});
  return e.useCallback(() => {
    t({});
  }, []);
}
function pt(t) {
  const a = At(t);
  let i = parseFloat(a.width) || 0, d = parseFloat(a.height) || 0;
  const r = Ht(t), u = r ? t.offsetWidth : i, o = r ? t.offsetHeight : d;
  return (dt(i) !== u || dt(d) !== o) && (i = u, d = o), {
    width: i,
    height: d
  };
}
var xt = /* @__PURE__ */ e.createContext(void 0);
function tt() {
  const t = e.useContext(xt);
  if (t === void 0) throw new Error(mt(64));
  return t;
}
var oa = /* @__PURE__ */ (function(t) {
  return t.activationDirection = "data-activation-direction", t.orientation = "data-orientation", t;
})({}), G = { tabActivationDirection: (t) => ({ [oa.activationDirection]: t }) }, Tt = /* @__PURE__ */ e.forwardRef(function(a, i) {
  const { className: d, defaultValue: r = 0, onValueChange: u, orientation: o = "horizontal", render: p, value: N, style: j, ...y } = a, H = a.defaultValue !== void 0, _ = e.useRef([]), [g, L] = e.useState(() => /* @__PURE__ */ new Map()), [n, R] = Vt({
    controlled: N,
    default: r,
    name: "Tabs",
    state: "value"
  }), S = N !== void 0, [s, v] = e.useState(() => /* @__PURE__ */ new Map()), M = e.useRef(void 0), h = e.useCallback((l) => {
    if (l === void 0) return null;
    for (const [b, I] of s.entries()) if (I != null && l === (I.value ?? I.index)) return b;
    return null;
  }, [s]), [w, E] = e.useState(() => ({
    previousValue: n,
    tabActivationDirection: "none"
  })), { previousValue: x, tabActivationDirection: T } = w;
  let z = T, c = !1;
  x !== n && (z = gt(x, n, o, s), c = x != null && n != null && h(n) == null);
  const C = c ? x : n, U = x !== C || T !== z;
  X(() => {
    U && E({
      previousValue: C,
      tabActivationDirection: z
    });
  }, [
    C,
    U,
    z
  ]);
  const q = F((l, b) => {
    b.activationDirection = gt(n, l, o, s), u?.(l, b), !b.isCanceled && R(l);
  }), D = F((l, b) => {
    u?.(l, et(b, void 0, void 0, { activationDirection: "none" }));
  }), A = F((l, b) => {
    L((I) => {
      if (I.get(l) === b) return I;
      const W = new Map(I);
      return W.set(l, b), W;
    });
  }), O = F((l, b) => {
    L((I) => {
      if (!I.has(l) || I.get(l) !== b) return I;
      const W = new Map(I);
      return W.delete(l), W;
    });
  }), B = e.useCallback((l) => g.get(l), [g]), $ = e.useCallback((l) => {
    for (const b of s.values()) if (l === b?.value) return b?.id;
  }, [s]), m = e.useMemo(() => ({
    getTabElementBySelectedValue: h,
    getTabIdByPanelValue: $,
    getTabPanelIdByValue: B,
    onValueChange: q,
    orientation: o,
    registerMountedTabPanel: A,
    setTabMap: v,
    unregisterMountedTabPanel: O,
    tabActivationDirection: z,
    value: n
  }), [
    h,
    $,
    B,
    q,
    o,
    A,
    v,
    O,
    z,
    n
  ]), k = e.useMemo(() => {
    for (const l of s.values()) if (l != null && l.value === n) return l;
  }, [s, n]), J = e.useMemo(() => {
    for (const l of s.values()) if (l != null && !l.disabled) return l.value;
  }, [s]), Q = e.useRef(!H), ot = e.useRef(r), nt = e.useRef(H), st = e.useRef(!1);
  X(() => {
    if (S) return;
    function l(V, Y) {
      R(V), E((at) => at.previousValue === V && at.tabActivationDirection === "none" ? at : {
        previousValue: V,
        tabActivationDirection: "none"
      }), D(V, Y), Q.current = !1;
    }
    if (s.size === 0) {
      st.current && n !== null && !M.current?.isConnected && l(null, ut);
      return;
    }
    st.current = !0, M.current = s.keys().next().value;
    const b = k?.disabled, I = k == null && n !== null;
    if (!b && n === ot.current && (nt.current = !1), nt.current && b && n === ot.current) return;
    const W = Q.current;
    if (b || I) {
      const V = J ?? null;
      if (n === V) {
        Q.current = !1;
        return;
      }
      let Y = ut;
      W ? Y = ct : b && (Y = qt), l(V, Y);
      return;
    }
    W && k != null && (D(n, ct), Q.current = !1);
  }, [
    J,
    S,
    D,
    k,
    R,
    s,
    n
  ]);
  const Pt = Z("div", a, {
    state: {
      orientation: o,
      tabActivationDirection: z
    },
    ref: i,
    props: y,
    stateAttributesMapping: G
  });
  return /* @__PURE__ */ (0, f.jsx)(xt.Provider, {
    value: m,
    children: /* @__PURE__ */ (0, f.jsx)(Qt, {
      elementsRef: _,
      children: Pt
    })
  });
});
function gt(t, a, i, d) {
  if (t == null || a == null) return "none";
  let r = null, u = null;
  for (const [N, j] of d.entries()) {
    if (j == null) continue;
    const y = j.value ?? j.index;
    if (t === y && (r = N), a === y && (u = N), r != null && u != null) break;
  }
  if (r == null || u == null)
    return r !== u && (typeof t == "number" || typeof t == "string") && typeof t == typeof a ? i === "horizontal" ? a > t ? "right" : "left" : a > t ? "down" : "up" : "none";
  const o = r.getBoundingClientRect(), p = u.getBoundingClientRect();
  if (i === "horizontal") {
    if (p.left < o.left) return "left";
    if (p.left > o.left) return "right";
  } else {
    if (p.top < o.top) return "up";
    if (p.top > o.top) return "down";
  }
  return "none";
}
var yt = /* @__PURE__ */ e.createContext(void 0);
function Rt() {
  const t = e.useContext(yt);
  if (t === void 0) throw new Error(mt(65));
  return t;
}
var wt = /* @__PURE__ */ e.forwardRef(function(a, i) {
  const { className: d, disabled: r = !1, render: u, value: o, id: p, nativeButton: N = !0, style: j, ...y } = a, { value: H, getTabPanelIdByValue: _, orientation: g, tabActivationDirection: L } = tt(), { activateOnFocus: n, highlightedTabIndex: R, onTabActivation: S, registerTabResizeObserverElement: s, setHighlightedTabIndex: v, tabsListElement: M } = Rt(), h = ht(p), { compositeProps: w, compositeRef: E, index: x } = ta({ metadata: e.useMemo(() => ({
    disabled: r,
    id: h,
    value: o
  }), [
    r,
    h,
    o
  ]) }), T = o === H, z = e.useRef(!1), c = e.useRef(null);
  X(() => {
    const m = c.current;
    if (m)
      return s(m);
  }, [s]), X(() => {
    if (z.current) {
      z.current = !1;
      return;
    }
    if (!(T && x > -1 && R !== x)) return;
    const m = M;
    if (m != null) {
      const k = Ut(lt(m));
      if (k && Ft(m, k)) return;
    }
    r || v(x);
  }, [
    T,
    x,
    R,
    v,
    r,
    M
  ]);
  const { getButtonProps: C, buttonRef: U } = Wt({
    disabled: r,
    native: N,
    focusableWhenDisabled: !0
  }), q = _(o), D = e.useRef(!1), A = e.useRef(!1);
  function O(m) {
    T || r || S(o, et(bt, m.nativeEvent, void 0, { activationDirection: "none" }));
  }
  function B(m) {
    T || (x > -1 && !r && v(x), !r && n && (!D.current || D.current && A.current) && S(o, et(bt, m.nativeEvent, void 0, { activationDirection: "none" })));
  }
  function $(m) {
    if (T || r) return;
    D.current = !0;
    function k() {
      D.current = !1, A.current = !1;
    }
    (!m.button || m.button === 0) && (A.current = !0, lt(m.currentTarget).addEventListener("pointerup", k, { once: !0 }));
  }
  return Z("button", a, {
    state: {
      disabled: r,
      active: T,
      orientation: g,
      tabActivationDirection: L
    },
    ref: [
      i,
      U,
      E,
      c
    ],
    props: [
      w,
      {
        role: "tab",
        "aria-controls": q,
        "aria-selected": T,
        id: h,
        onClick: O,
        onFocus: B,
        onPointerDown: $,
        [aa]: T ? "" : void 0,
        onKeyDownCapture() {
          z.current = !0;
        }
      },
      y,
      C
    ],
    stateAttributesMapping: G
  });
});
var K = /* @__PURE__ */ (function(t) {
  return t.activeTabLeft = "--active-tab-left", t.activeTabRight = "--active-tab-right", t.activeTabTop = "--active-tab-top", t.activeTabBottom = "--active-tab-bottom", t.activeTabWidth = "--active-tab-width", t.activeTabHeight = "--active-tab-height", t;
})({}), na = {
  ...G,
  activeTabPosition: () => null,
  activeTabSize: () => null
}, zt = /* @__PURE__ */ e.forwardRef(function(a, i) {
  const { className: d, render: r, renderBeforeHydration: u = !1, style: o, ...p } = a, { nonce: N } = Zt(), { getTabElementBySelectedValue: j, orientation: y, tabActivationDirection: H, value: _ } = tt(), { tabsListElement: g, registerIndicatorUpdateListener: L } = Rt(), n = ra(), R = ia();
  e.useEffect(() => L(R), [L, R]);
  let S = 0, s = 0, v = 0, M = 0, h = 0, w = 0, E = !1;
  if (_ != null && g != null) {
    const C = j(_);
    if (C != null) {
      E = !0;
      const { width: U, height: q } = pt(C), { width: D, height: A } = pt(g), O = C.getBoundingClientRect(), B = g.getBoundingClientRect(), $ = D > 0 ? B.width / D : 1, m = A > 0 ? B.height / A : 1;
      if (Math.abs($) > Number.EPSILON && Math.abs(m) > Number.EPSILON) {
        const k = O.left - B.left, J = O.top - B.top;
        S = k / $ + g.scrollLeft - g.clientLeft, v = J / m + g.scrollTop - g.clientTop;
      } else
        S = C.offsetLeft, v = C.offsetTop;
      h = U, w = q, s = g.scrollWidth - S - h, M = g.scrollHeight - v - w;
    }
  }
  const x = E ? {
    left: S,
    right: s,
    top: v,
    bottom: M
  } : null, T = E ? {
    width: h,
    height: w
  } : null, z = E ? {
    [K.activeTabLeft]: `${S}px`,
    [K.activeTabRight]: `${s}px`,
    [K.activeTabTop]: `${v}px`,
    [K.activeTabBottom]: `${M}px`,
    [K.activeTabWidth]: `${h}px`,
    [K.activeTabHeight]: `${w}px`
  } : void 0, c = Z("span", a, {
    state: {
      orientation: y,
      activeTabPosition: x,
      activeTabSize: T,
      tabActivationDirection: H
    },
    ref: i,
    props: [
      {
        role: "presentation",
        style: z,
        hidden: !(E && h > 0 && w > 0)
      },
      p,
      { suppressHydrationWarning: !0 }
    ],
    stateAttributesMapping: na
  });
  return _ == null ? null : /* @__PURE__ */ (0, f.jsxs)(e.Fragment, { children: [c, n && u && /* @__PURE__ */ (0, f.jsx)("script", {
    nonce: N,
    dangerouslySetInnerHTML: { __html: '!function(){const t=document.currentScript.previousElementSibling;if(!t)return;const e=t.closest(\'[role="tablist"]\');if(!e)return;const i=e.querySelector("[data-active]");if(!i)return;if(0===i.offsetWidth||0===e.offsetWidth)return;let o=0,n=0,h=0,l=0,r=0,f=0;function s(t){const e=getComputedStyle(t);let i=parseFloat(e.width)||0,o=parseFloat(e.height)||0;return(Math.round(i)!==t.offsetWidth||Math.round(o)!==t.offsetHeight)&&(i=t.offsetWidth,o=t.offsetHeight),{width:i,height:o}}if(null!=i&&null!=e){const{width:t,height:c}=s(i),{width:u,height:d}=s(e),a=i.getBoundingClientRect(),g=e.getBoundingClientRect(),p=u>0?g.width/u:1,b=d>0?g.height/d:1;if(Math.abs(p)>Number.EPSILON&&Math.abs(b)>Number.EPSILON){const t=a.left-g.left,i=a.top-g.top;o=t/p+e.scrollLeft-e.clientLeft,h=i/b+e.scrollTop-e.clientTop}else o=i.offsetLeft,h=i.offsetTop;r=t,f=c,n=e.scrollWidth-o-r,l=e.scrollHeight-h-f}function c(e,i){t.style.setProperty(`--active-tab-${e}`,`${i}px`)}c("left",o),c("right",n),c("top",h),c("bottom",l),c("width",r),c("height",f),r>0&&f>0&&t.removeAttribute("hidden")}();' },
    suppressHydrationWarning: !0
  })] });
}), sa = (function(t) {
  return t.index = "data-index", t.activationDirection = "data-activation-direction", t.orientation = "data-orientation", t.hidden = "data-hidden", t[t.startingStyle = ft.startingStyle] = "startingStyle", t[t.endingStyle = ft.endingStyle] = "endingStyle", t;
})({}), la = {
  ...G,
  ...Xt
}, Ct = /* @__PURE__ */ e.forwardRef(function(a, i) {
  const { className: d, value: r, render: u, keepMounted: o = !1, style: p, ...N } = a, { value: j, getTabIdByPanelValue: y, orientation: H, tabActivationDirection: _, registerMountedTabPanel: g, unregisterMountedTabPanel: L } = tt(), n = ht(), { ref: R, index: S } = Jt({ metadata: e.useMemo(() => ({
    id: n,
    value: r
  }), [n, r]) }), s = r === j, { mounted: v, transitionStatus: M, setMounted: h } = Kt(s), w = !v, E = y(r), x = {
    hidden: w,
    orientation: H,
    tabActivationDirection: _,
    transitionStatus: M
  }, T = e.useRef(null), z = Z("div", a, {
    state: x,
    ref: [
      i,
      R,
      T
    ],
    props: [{
      "aria-labelledby": E,
      hidden: w,
      id: n,
      role: "tabpanel",
      tabIndex: s ? 0 : -1,
      inert: Gt(!s),
      [sa.index]: S
    }, N],
    stateAttributesMapping: la
  });
  return Yt({
    open: s,
    ref: T,
    onComplete() {
      s || h(!1);
    }
  }), X(() => {
    if (!(w && !o) && n != null)
      return g(r, n), () => {
        L(r, n);
      };
  }, [
    w,
    o,
    r,
    n,
    g,
    L
  ]), o || v ? z : null;
}), Nt = /* @__PURE__ */ e.forwardRef(function(a, i) {
  const { activateOnFocus: d = !1, className: r, loopFocus: u = !0, render: o, style: p, ...N } = a, { onValueChange: j, orientation: y, value: H, setTabMap: _, tabActivationDirection: g } = tt(), [L, n] = e.useState(0), [R, S] = e.useState(null), s = e.useRef(/* @__PURE__ */ new Set()), v = e.useRef(/* @__PURE__ */ new Set()), M = e.useRef(null);
  X(() => {
    if (typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => {
      s.current.forEach((C) => {
        C();
      });
    });
    return M.current = c, R && c.observe(R), v.current.forEach((C) => {
      c.observe(C);
    }), () => {
      c.disconnect(), M.current = null;
    };
  }, [R]);
  const h = F((c) => (s.current.add(c), () => {
    s.current.delete(c);
  })), w = F((c) => (v.current.add(c), M.current?.observe(c), () => {
    v.current.delete(c), M.current?.unobserve(c);
  })), E = F((c, C) => {
    c !== H && j(c, C);
  }), x = {
    orientation: y,
    tabActivationDirection: g
  }, T = {
    "aria-orientation": y === "vertical" ? "vertical" : void 0,
    role: "tablist"
  }, z = e.useMemo(() => ({
    activateOnFocus: d,
    highlightedTabIndex: L,
    registerIndicatorUpdateListener: h,
    registerTabResizeObserverElement: w,
    onTabActivation: E,
    setHighlightedTabIndex: n,
    tabsListElement: R
  }), [
    d,
    L,
    h,
    w,
    E,
    n,
    R
  ]);
  return /* @__PURE__ */ (0, f.jsx)(yt.Provider, {
    value: z,
    children: /* @__PURE__ */ (0, f.jsx)(ea, {
      render: o,
      className: r,
      style: p,
      state: x,
      refs: [i, S],
      props: [T, N],
      stateAttributesMapping: G,
      highlightedIndex: L,
      enableHomeAndEndKeys: !0,
      loopFocus: u,
      orientation: y,
      onHighlightedIndexChange: n,
      onMapChange: _,
      disabledIndices: Bt
    })
  });
}), Mt = vt("group/tabs-list inline-flex w-fit items-center justify-center group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col", {
  variants: {
    variant: {
      boxed: "bg-muted rounded-lg p-[3px] overflow-clip group-data-[orientation=vertical]/tabs:gap-1",
      pill: "bg-muted rounded-full p-[3px] overflow-clip group-data-[orientation=vertical]/tabs:gap-1",
      bordered: "gap-3 bg-transparent relative pb-0 w-full rounded-none overflow-x-auto after:absolute after:bottom-0 after:inset-x-0 after:h-px after:bg-border after:z-0 group-data-[orientation=vertical]/tabs:overflow-x-visible group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:inset-x-auto group-data-[orientation=vertical]/tabs:after:left-0 group-data-[orientation=vertical]/tabs:after:w-px group-data-[orientation=vertical]/tabs:after:h-auto group-data-[orientation=vertical]/tabs:w-fit",
      lifted: "gap-0 bg-transparent relative w-full rounded-none overflow-x-auto after:absolute after:bottom-0 after:inset-x-0 after:h-px after:bg-border after:z-0 group-data-[orientation=vertical]/tabs:overflow-x-visible"
    },
    size: {
      sm: "",
      md: "",
      lg: ""
    },
    align: {
      start: "",
      center: "",
      end: "",
      stretch: ""
    },
    borderPosition: {
      bottom: "",
      top: ""
    }
  },
  compoundVariants: [
    {
      variant: "boxed",
      size: "sm",
      className: "group-data-[orientation=horizontal]/tabs:h-[38px]"
    },
    {
      variant: "boxed",
      size: "md",
      className: "group-data-[orientation=horizontal]/tabs:h-[42px]"
    },
    {
      variant: "boxed",
      size: "lg",
      className: "group-data-[orientation=horizontal]/tabs:h-[46px]"
    },
    {
      variant: "pill",
      size: "sm",
      className: "group-data-[orientation=horizontal]/tabs:h-[38px]"
    },
    {
      variant: "pill",
      size: "md",
      className: "group-data-[orientation=horizontal]/tabs:h-[42px]"
    },
    {
      variant: "pill",
      size: "lg",
      className: "group-data-[orientation=horizontal]/tabs:h-[46px]"
    },
    {
      variant: "bordered",
      align: "start",
      className: "justify-start"
    },
    {
      variant: "bordered",
      align: "center",
      className: "justify-center"
    },
    {
      variant: "bordered",
      align: "end",
      className: "justify-end"
    },
    {
      variant: "bordered",
      align: "stretch",
      className: "justify-start"
    },
    {
      variant: "lifted",
      align: "start",
      className: "justify-start"
    },
    {
      variant: "lifted",
      align: "center",
      className: "justify-center"
    },
    {
      variant: "lifted",
      align: "end",
      className: "justify-end"
    },
    {
      variant: "lifted",
      align: "stretch",
      className: "justify-start"
    },
    {
      variant: "bordered",
      borderPosition: "top",
      className: "after:bottom-auto after:top-0"
    },
    {
      variant: "lifted",
      borderPosition: "top",
      className: "after:bottom-auto after:top-0"
    }
  ],
  defaultVariants: {
    variant: "boxed",
    size: "md",
    align: "start",
    borderPosition: "bottom"
  }
}), St = vt([
  "relative inline-flex items-center justify-center whitespace-nowrap",
  "gap-1.5 border border-transparent font-medium",
  "transition-[color,background-color,border-color,box-shadow,opacity] duration-200 ease-smooth motion-reduce:transition-none",
  "group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start",
  "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring focus-visible:ring-[3px] focus-visible:outline-1",
  "disabled:pointer-events-none disabled:text-muted-foreground disabled:opacity-70",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  "text-foreground",
  "group-data-[size=sm]/tabs-list:h-9 group-data-[size=sm]/tabs-list:px-2 group-data-[size=sm]/tabs-list:py-1 group-data-[size=sm]/tabs-list:text-sm",
  "group-data-[size=sm]/tabs-list:[&_svg:not([class*='size-'])]:size-4",
  "group-data-[size=md]/tabs-list:h-10 group-data-[size=md]/tabs-list:px-2.5 group-data-[size=md]/tabs-list:py-[5px] group-data-[size=md]/tabs-list:text-sm",
  "group-data-[size=md]/tabs-list:[&_svg:not([class*='size-'])]:size-4",
  "group-data-[size=lg]/tabs-list:h-11 group-data-[size=lg]/tabs-list:px-3 group-data-[size=lg]/tabs-list:py-2 group-data-[size=lg]/tabs-list:text-base",
  "group-data-[size=lg]/tabs-list:[&_svg:not([class*='size-'])]:size-5",
  "group-data-[variant=boxed]/tabs-list:rounded-[10px] group-data-[variant=boxed]/tabs-list:flex-1 group-data-[variant=boxed]/tabs-list:h-[calc(100%-1px)]",
  "group-data-[variant=boxed]/tabs-list:data-active:bg-secondary group-data-[variant=boxed]/tabs-list:data-active:shadow-sm group-data-[variant=boxed]/tabs-list:data-active:text-foreground",
  "group-data-[variant=boxed]/tabs-list:hover:bg-primary-foreground dark:group-data-[variant=boxed]/tabs-list:hover:bg-input/30",
  "group-data-[orientation=vertical]/tabs:group-data-[variant=boxed]/tabs-list:flex-initial group-data-[orientation=vertical]/tabs:group-data-[variant=boxed]/tabs-list:justify-center",
  "group-data-[variant=pill]/tabs-list:rounded-full group-data-[variant=pill]/tabs-list:flex-1 group-data-[variant=pill]/tabs-list:h-[calc(100%-1px)]",
  "group-data-[variant=pill]/tabs-list:data-active:bg-background group-data-[variant=pill]/tabs-list:data-active:shadow-sm group-data-[variant=pill]/tabs-list:data-active:text-foreground",
  "group-data-[variant=pill]/tabs-list:hover:bg-primary-foreground dark:group-data-[variant=pill]/tabs-list:hover:bg-input/30",
  "dark:group-data-[variant=pill]/tabs-list:data-active:bg-accent dark:group-data-[variant=pill]/tabs-list:data-active:text-accent-foreground dark:group-data-[variant=pill]/tabs-list:data-active:border-input",
  "group-data-[orientation=vertical]/tabs:group-data-[variant=pill]/tabs-list:flex-initial group-data-[orientation=vertical]/tabs:group-data-[variant=pill]/tabs-list:justify-center",
  "group-data-[variant=bordered]/tabs-list:bg-transparent group-data-[variant=bordered]/tabs-list:rounded-none",
  "group-data-[variant=bordered]/tabs-list:pb-2.5 group-data-[variant=bordered]/tabs-list:flex-initial",
  "group-data-[variant=bordered]/tabs-list:data-active:bg-background group-data-[variant=bordered]/tabs-list:data-active:text-primary group-data-[variant=bordered]/tabs-list:data-active:shadow-none",
  "group-data-[variant=bordered]/tabs-list:group-data-[align=stretch]/tabs-list:flex-1",
  "group-data-[variant=bordered]/tabs-list:after:bg-primary/90 group-data-[variant=bordered]/tabs-list:after:absolute group-data-[variant=bordered]/tabs-list:after:bottom-0 group-data-[variant=bordered]/tabs-list:after:inset-x-0 group-data-[variant=bordered]/tabs-list:after:h-0.5 group-data-[variant=bordered]/tabs-list:after:z-10 group-data-[variant=bordered]/tabs-list:after:opacity-0 group-data-[variant=bordered]/tabs-list:after:transition-opacity group-data-[variant=bordered]/tabs-list:after:duration-200 group-data-[variant=bordered]/tabs-list:after:ease-out",
  "group-data-[variant=bordered]/tabs-list:data-active:after:opacity-100",
  "group-data-[variant=bordered]/tabs-list:hover:after:opacity-100 group-data-[variant=bordered]/tabs-list:hover:after:bg-primary/20",
  "group-data-[variant=bordered]/tabs-list:data-active:hover:after:bg-primary/90",
  "group-data-[variant=bordered]/tabs-list:group-data-[border-position=top]/tabs-list:after:bottom-auto group-data-[variant=bordered]/tabs-list:group-data-[border-position=top]/tabs-list:after:top-0",
  "group-data-[variant=bordered]/tabs-list:group-data-[border-position=top]/tabs-list:pb-0 group-data-[variant=bordered]/tabs-list:group-data-[border-position=top]/tabs-list:pt-2.5",
  "group-data-[orientation=vertical]/tabs:group-data-[variant=bordered]/tabs-list:after:inset-x-auto group-data-[orientation=vertical]/tabs:group-data-[variant=bordered]/tabs-list:after:inset-y-0 group-data-[orientation=vertical]/tabs:group-data-[variant=bordered]/tabs-list:after:left-0 group-data-[orientation=vertical]/tabs:group-data-[variant=bordered]/tabs-list:after:w-0.5 group-data-[orientation=vertical]/tabs:group-data-[variant=bordered]/tabs-list:after:h-auto",
  "group-data-[orientation=vertical]/tabs:group-data-[variant=bordered]/tabs-list:pb-0 group-data-[orientation=vertical]/tabs:group-data-[variant=bordered]/tabs-list:pl-2.5",
  "group-data-[variant=lifted]/tabs-list:flex-initial",
  "group-data-[variant=lifted]/tabs-list:rounded-t-md",
  "group-data-[variant=lifted]/tabs-list:border-b group-data-[variant=lifted]/tabs-list:border-b-border",
  "group-data-[variant=lifted]/tabs-list:text-foreground",
  "group-data-[variant=lifted]/tabs-list:data-active:bg-background",
  "group-data-[variant=lifted]/tabs-list:data-active:text-primary",
  "group-data-[variant=lifted]/tabs-list:data-active:border group-data-[variant=lifted]/tabs-list:data-active:border-border",
  "group-data-[variant=lifted]/tabs-list:data-active:border-b-0 group-data-[variant=lifted]/tabs-list:data-active:border-b-background",
  "group-data-[variant=lifted]/tabs-list:data-active:rounded-t-[10px]",
  "group-data-[variant=lifted]/tabs-list:data-active:mb-[-1px] group-data-[variant=lifted]/tabs-list:data-active:z-10",
  "group-data-[variant=lifted]/tabs-list:data-active:before:absolute group-data-[variant=lifted]/tabs-list:data-active:before:bottom-0 group-data-[variant=lifted]/tabs-list:data-active:before:left-[-10px] group-data-[variant=lifted]/tabs-list:data-active:before:size-[10px] group-data-[variant=lifted]/tabs-list:data-active:before:rounded-br-[10px] group-data-[variant=lifted]/tabs-list:data-active:before:border-b group-data-[variant=lifted]/tabs-list:data-active:before:border-r group-data-[variant=lifted]/tabs-list:data-active:before:border-border group-data-[variant=lifted]/tabs-list:data-active:before:bg-background group-data-[variant=lifted]/tabs-list:data-active:before:shadow-[2px_2px_0_0_var(--background)]",
  "group-data-[variant=lifted]/tabs-list:data-active:after:absolute group-data-[variant=lifted]/tabs-list:data-active:after:bottom-0 group-data-[variant=lifted]/tabs-list:data-active:after:right-[-10px] group-data-[variant=lifted]/tabs-list:data-active:after:size-[10px] group-data-[variant=lifted]/tabs-list:data-active:after:rounded-bl-[10px] group-data-[variant=lifted]/tabs-list:data-active:after:border-b group-data-[variant=lifted]/tabs-list:data-active:after:border-l group-data-[variant=lifted]/tabs-list:data-active:after:border-border group-data-[variant=lifted]/tabs-list:data-active:after:bg-background group-data-[variant=lifted]/tabs-list:data-active:after:shadow-[-2px_2px_0_0_var(--background)]",
  "group-data-[variant=lifted]/tabs-list:group-data-[align=stretch]/tabs-list:flex-1",
  "group-data-[variant=boxed]/tabs-list:group-data-[gradient]/tabs-list:data-active:bg-[linear-gradient(100deg,var(--air-100)/0.1,var(--primary)/0.1)] group-data-[variant=boxed]/tabs-list:group-data-[gradient]/tabs-list:data-active:text-primary",
  "group-data-[variant=pill]/tabs-list:group-data-[gradient]/tabs-list:data-active:bg-[linear-gradient(98deg,var(--air-100),var(--primary))] group-data-[variant=pill]/tabs-list:group-data-[gradient]/tabs-list:data-active:text-primary-foreground",
  "group-has-[[data-slot=tabs-indicator]]/tabs-list:after:hidden"
]), da = e.forwardRef(({ className: t, orientation: a = "horizontal", ...i }, d) => /* @__PURE__ */ (0, f.jsx)(Tt, {
  ref: d,
  "data-slot": "tabs",
  "data-orientation": a,
  className: P("gap-2 group/tabs flex data-[orientation=horizontal]:flex-col", t),
  ...i
})), ua = e.forwardRef(({ className: t, variant: a = "boxed", size: i = "md", align: d = "start", borderPosition: r = "bottom", gradient: u, ...o }, p) => /* @__PURE__ */ (0, f.jsx)(Nt, {
  ref: p,
  "data-slot": "tabs-list",
  "data-variant": a,
  "data-align": d,
  "data-size": i,
  "data-border-position": r,
  ...u ? { "data-gradient": "" } : {},
  className: P(Mt({
    variant: a,
    size: i,
    align: d,
    borderPosition: r
  }), t),
  ...o
})), ca = e.forwardRef(({ className: t, ...a }, i) => /* @__PURE__ */ (0, f.jsx)(wt, {
  ref: i,
  "data-slot": "tabs-trigger",
  className: P(St(), t),
  ...a
})), ba = e.forwardRef(({ className: t, ...a }, i) => /* @__PURE__ */ (0, f.jsx)(Ct, {
  ref: i,
  "data-slot": "tabs-content",
  className: P("flex-1 focus-visible:outline-none delight-fade-in", t),
  ...a
})), fa = e.forwardRef(({ className: t, ...a }, i) => /* @__PURE__ */ (0, f.jsx)(zt, {
  ref: i,
  "data-slot": "tabs-indicator",
  className: P("absolute bottom-0 left-0 h-0.5 z-10 bg-primary/90", "w-[var(--active-tab-width)]", "transition-[transform,width] duration-300 ease-smooth motion-reduce:transition-none", t),
  style: { transform: "translateX(var(--active-tab-left, 0px))" },
  ...a
}));
da.displayName = "Tabs";
ua.displayName = "TabsList";
ca.displayName = "TabsTrigger";
ba.displayName = "TabsContent";
fa.displayName = "TabsIndicator";
function rt({ value: t, defaultValue: a, onValueChange: i, orientation: d = "horizontal", children: r, className: u, ...o }) {
  const [p, N] = $t({
    value: t,
    defaultValue: a ?? "",
    onChange: i
  }), j = e.useCallback((y) => {
    y !== null && N(y);
  }, [N]);
  return /* @__PURE__ */ (0, f.jsx)(Tt, {
    "data-slot": "tabs",
    "data-orientation": d,
    value: p,
    onValueChange: j,
    className: P("gap-2 group/tabs flex data-[orientation=horizontal]:flex-col", u),
    ...o,
    children: r
  });
}
function Et({ className: t, variant: a = "boxed", size: i = "md", align: d = "start", borderPosition: r = "bottom", gradient: u, ...o }) {
  return /* @__PURE__ */ (0, f.jsx)(Nt, {
    "data-slot": "tabs-list",
    "data-variant": a,
    "data-size": i,
    "data-align": d,
    "data-border-position": r,
    ...u ? { "data-gradient": "" } : {},
    className: P(Mt({
      variant: a,
      size: i,
      align: d,
      borderPosition: r
    }), t),
    ...o
  });
}
function it({ className: t, icon: a, iconPosition: i = "start", dot: d, badge: r, children: u, ...o }) {
  const p = a && !u;
  return /* @__PURE__ */ (0, f.jsxs)(wt, {
    "data-slot": "tabs-trigger",
    "data-icon-position": i,
    "data-icon-only": p || void 0,
    className: P(St(), i === "top" && "flex-col gap-1 pb-6", p && "px-2", t),
    ...o,
    children: [
      a && /* @__PURE__ */ (0, f.jsx)("span", {
        "data-slot": "tabs-trigger-icon",
        className: P("shrink-0 [&_svg:not([class*='size-'])]:size-4", i === "top" && "[&_svg:not([class*='size-'])]:size-[18px]"),
        children: a
      }),
      u,
      r,
      d && /* @__PURE__ */ (0, f.jsx)("span", {
        "data-slot": "tabs-trigger-dot",
        className: "absolute -top-0.5 -right-0.5 size-2 rounded-full bg-primary delight-status-pulse"
      })
    ]
  });
}
function Lt({ className: t, ...a }) {
  return /* @__PURE__ */ (0, f.jsx)(Ct, {
    "data-slot": "tabs-content",
    className: P("flex-1 focus-visible:outline-none delight-fade-in", t),
    ...a
  });
}
function It({ className: t, ...a }) {
  return /* @__PURE__ */ (0, f.jsx)(zt, {
    "data-slot": "tabs-indicator",
    className: P("absolute bottom-0 left-0 h-0.5 z-10 bg-primary/90", "w-[var(--active-tab-width)]", "transition-[transform,width] duration-300 ease-smooth motion-reduce:transition-none", t),
    style: { transform: "translateX(var(--active-tab-left, 0px))" },
    ...a
  });
}
function jt({ children: t, count: a, isActive: i, className: d, ...r }) {
  return /* @__PURE__ */ (0, f.jsxs)(it, {
    className: P("gap-2", d),
    ...r,
    children: [t, a !== void 0 && /* @__PURE__ */ (0, f.jsx)(Ot, {
      variant: "soft",
      color: i ? "primary" : "secondary",
      size: "xs",
      className: "min-w-[18px]",
      children: a
    })]
  });
}
rt.displayName = "Tabs";
Et.displayName = "TabsList";
it.displayName = "TabsTrigger";
Lt.displayName = "TabsContent";
It.displayName = "TabsIndicator";
jt.displayName = "TabsTriggerWithCount";
var Aa = Object.assign(rt, {
  Root: rt,
  List: Et,
  Trigger: it,
  Content: Lt,
  Indicator: It,
  TriggerWithCount: jt
});
export {
  it as a,
  Et as i,
  Lt as n,
  It as r,
  Aa as t
};

//# sourceMappingURL=Tabs.js.map