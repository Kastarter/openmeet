import { t as mt } from "./dist.js";
import { f as Ht, t as At } from "./floating-ui.utils.dom.js";
import { n as F, t as Y } from "./useIsoLayoutEffect.js";
import { c as ht, r as Bt, t as Z } from "./useRenderElement.js";
import { t as Wt } from "./useButton.js";
import { f as D } from "./_shared.js";
import { t as Ot } from "./Badge.js";
import { t as _t } from "./use-controllable-state.js";
import { t as $t } from "./useControlled.js";
import { t as dt } from "./owner.js";
import { E as ut } from "./composite.js";
import { n as Vt, t as jt } from "./shadowDom.js";
import { _ as ct, a as Ft, t as et, u as bt, v as ft } from "./createBaseUIEventDetails.js";
import { t as xt } from "./useBaseUiId.js";
import { a as Ut, i as Kt, r as pt, t as Xt } from "./useOpenChangeComplete.js";
import { t as Yt } from "./inertValue.js";
import { n as qt } from "./useCompositeListItem.js";
import { t as Gt } from "./CompositeList.js";
import { t as Jt } from "./CSPContext.js";
import { t as Qt } from "./useCompositeItem.js";
import { n as Zt, t as ta } from "./CompositeRoot.js";
import { t as aa } from "./useIsHydrating.js";
import * as e from "react";
import { jsx as C, jsxs as rt } from "react/jsx-runtime";
function ea() {
  const [, t] = e.useState({});
  return e.useCallback(() => {
    t({});
  }, []);
}
function gt(t) {
  const a = At(t);
  let r = parseFloat(a.width) || 0, d = parseFloat(a.height) || 0;
  const i = Ht(t), u = i ? t.offsetWidth : r, o = i ? t.offsetHeight : d;
  return (ut(r) !== u || ut(d) !== o) && (r = u, d = o), {
    width: r,
    height: d
  };
}
var Tt = /* @__PURE__ */ e.createContext(void 0);
function tt() {
  const t = e.useContext(Tt);
  if (t === void 0) throw new Error(ht(64));
  return t;
}
var ia = /* @__PURE__ */ (function(t) {
  return t.activationDirection = "data-activation-direction", t.orientation = "data-orientation", t;
})({}), G = { tabActivationDirection: (t) => ({ [ia.activationDirection]: t }) }, yt = /* @__PURE__ */ e.forwardRef(function(a, r) {
  const { className: d, defaultValue: i = 0, onValueChange: u, orientation: o = "horizontal", render: f, value: N, style: P, ...T } = a, B = a.defaultValue !== void 0, k = e.useRef([]), [p, L] = e.useState(() => /* @__PURE__ */ new Map()), [n, y] = $t({
    controlled: N,
    default: i,
    name: "Tabs",
    state: "value"
  }), S = N !== void 0, [s, g] = e.useState(() => /* @__PURE__ */ new Map()), M = e.useRef(void 0), m = e.useCallback((l) => {
    if (l === void 0) return null;
    for (const [b, I] of s.entries()) if (I != null && l === (I.value ?? I.index)) return b;
    return null;
  }, [s]), [R, E] = e.useState(() => ({
    previousValue: n,
    tabActivationDirection: "none"
  })), { previousValue: h, tabActivationDirection: x } = R;
  let w = x, c = !1;
  h !== n && (w = vt(h, n, o, s), c = h != null && n != null && m(n) == null);
  const z = c ? h : n, U = h !== z || x !== w;
  Y(() => {
    U && E({
      previousValue: z,
      tabActivationDirection: w
    });
  }, [
    z,
    U,
    w
  ]);
  const K = F((l, b) => {
    b.activationDirection = vt(n, l, o, s), u?.(l, b), !b.isCanceled && y(l);
  }), H = F((l, b) => {
    u?.(l, et(b, void 0, void 0, { activationDirection: "none" }));
  }), W = F((l, b) => {
    L((I) => {
      if (I.get(l) === b) return I;
      const _ = new Map(I);
      return _.set(l, b), _;
    });
  }), $ = F((l, b) => {
    L((I) => {
      if (!I.has(l) || I.get(l) !== b) return I;
      const _ = new Map(I);
      return _.delete(l), _;
    });
  }), O = e.useCallback((l) => p.get(l), [p]), V = e.useCallback((l) => {
    for (const b of s.values()) if (l === b?.value) return b?.id;
  }, [s]), v = e.useMemo(() => ({
    getTabElementBySelectedValue: m,
    getTabIdByPanelValue: V,
    getTabPanelIdByValue: O,
    onValueChange: K,
    orientation: o,
    registerMountedTabPanel: W,
    setTabMap: g,
    unregisterMountedTabPanel: $,
    tabActivationDirection: w,
    value: n
  }), [
    m,
    V,
    O,
    K,
    o,
    W,
    g,
    $,
    w,
    n
  ]), A = e.useMemo(() => {
    for (const l of s.values()) if (l != null && l.value === n) return l;
  }, [s, n]), J = e.useMemo(() => {
    for (const l of s.values()) if (l != null && !l.disabled) return l.value;
  }, [s]), Q = e.useRef(!B), nt = e.useRef(i), st = e.useRef(B), lt = e.useRef(!1);
  Y(() => {
    if (S) return;
    function l(j, q) {
      y(j), E((at) => at.previousValue === j && at.tabActivationDirection === "none" ? at : {
        previousValue: j,
        tabActivationDirection: "none"
      }), H(j, q), Q.current = !1;
    }
    if (s.size === 0) {
      lt.current && n !== null && !M.current?.isConnected && l(null, ct);
      return;
    }
    lt.current = !0, M.current = s.keys().next().value;
    const b = A?.disabled, I = A == null && n !== null;
    if (!b && n === nt.current && (st.current = !1), st.current && b && n === nt.current) return;
    const _ = Q.current;
    if (b || I) {
      const j = J ?? null;
      if (n === j) {
        Q.current = !1;
        return;
      }
      let q = ct;
      _ ? q = bt : b && (q = Ft), l(j, q);
      return;
    }
    _ && A != null && (H(n, bt), Q.current = !1);
  }, [
    J,
    S,
    H,
    A,
    y,
    s,
    n
  ]);
  const kt = Z("div", a, {
    state: {
      orientation: o,
      tabActivationDirection: w
    },
    ref: r,
    props: T,
    stateAttributesMapping: G
  });
  return /* @__PURE__ */ C(Tt.Provider, {
    value: v,
    children: /* @__PURE__ */ C(Gt, {
      elementsRef: k,
      children: kt
    })
  });
});
function vt(t, a, r, d) {
  if (t == null || a == null) return "none";
  let i = null, u = null;
  for (const [N, P] of d.entries()) {
    if (P == null) continue;
    const T = P.value ?? P.index;
    if (t === T && (i = N), a === T && (u = N), i != null && u != null) break;
  }
  if (i == null || u == null)
    return i !== u && (typeof t == "number" || typeof t == "string") && typeof t == typeof a ? r === "horizontal" ? a > t ? "right" : "left" : a > t ? "down" : "up" : "none";
  const o = i.getBoundingClientRect(), f = u.getBoundingClientRect();
  if (r === "horizontal") {
    if (f.left < o.left) return "left";
    if (f.left > o.left) return "right";
  } else {
    if (f.top < o.top) return "up";
    if (f.top > o.top) return "down";
  }
  return "none";
}
var Rt = /* @__PURE__ */ e.createContext(void 0);
function wt() {
  const t = e.useContext(Rt);
  if (t === void 0) throw new Error(ht(65));
  return t;
}
var zt = /* @__PURE__ */ e.forwardRef(function(a, r) {
  const { className: d, disabled: i = !1, render: u, value: o, id: f, nativeButton: N = !0, style: P, ...T } = a, { value: B, getTabPanelIdByValue: k, orientation: p, tabActivationDirection: L } = tt(), { activateOnFocus: n, highlightedTabIndex: y, onTabActivation: S, registerTabResizeObserverElement: s, setHighlightedTabIndex: g, tabsListElement: M } = wt(), m = xt(f), { compositeProps: R, compositeRef: E, index: h } = Qt({ metadata: e.useMemo(() => ({
    disabled: i,
    id: m,
    value: o
  }), [
    i,
    m,
    o
  ]) }), x = o === B, w = e.useRef(!1), c = e.useRef(null);
  Y(() => {
    const v = c.current;
    if (v)
      return s(v);
  }, [s]), Y(() => {
    if (w.current) {
      w.current = !1;
      return;
    }
    if (!(x && h > -1 && y !== h)) return;
    const v = M;
    if (v != null) {
      const A = jt(dt(v));
      if (A && Vt(v, A)) return;
    }
    i || g(h);
  }, [
    x,
    h,
    y,
    g,
    i,
    M
  ]);
  const { getButtonProps: z, buttonRef: U } = Wt({
    disabled: i,
    native: N,
    focusableWhenDisabled: !0
  }), K = k(o), H = e.useRef(!1), W = e.useRef(!1);
  function $(v) {
    x || i || S(o, et(ft, v.nativeEvent, void 0, { activationDirection: "none" }));
  }
  function O(v) {
    x || (h > -1 && !i && g(h), !i && n && (!H.current || H.current && W.current) && S(o, et(ft, v.nativeEvent, void 0, { activationDirection: "none" })));
  }
  function V(v) {
    if (x || i) return;
    H.current = !0;
    function A() {
      H.current = !1, W.current = !1;
    }
    (!v.button || v.button === 0) && (W.current = !0, dt(v.currentTarget).addEventListener("pointerup", A, { once: !0 }));
  }
  return Z("button", a, {
    state: {
      disabled: i,
      active: x,
      orientation: p,
      tabActivationDirection: L
    },
    ref: [
      r,
      U,
      E,
      c
    ],
    props: [
      R,
      {
        role: "tab",
        "aria-controls": K,
        "aria-selected": x,
        id: m,
        onClick: $,
        onFocus: O,
        onPointerDown: V,
        [Zt]: x ? "" : void 0,
        onKeyDownCapture() {
          w.current = !0;
        }
      },
      T,
      z
    ],
    stateAttributesMapping: G
  });
});
var X = /* @__PURE__ */ (function(t) {
  return t.activeTabLeft = "--active-tab-left", t.activeTabRight = "--active-tab-right", t.activeTabTop = "--active-tab-top", t.activeTabBottom = "--active-tab-bottom", t.activeTabWidth = "--active-tab-width", t.activeTabHeight = "--active-tab-height", t;
})({}), ra = {
  ...G,
  activeTabPosition: () => null,
  activeTabSize: () => null
}, Ct = /* @__PURE__ */ e.forwardRef(function(a, r) {
  const { className: d, render: i, renderBeforeHydration: u = !1, style: o, ...f } = a, { nonce: N } = Jt(), { getTabElementBySelectedValue: P, orientation: T, tabActivationDirection: B, value: k } = tt(), { tabsListElement: p, registerIndicatorUpdateListener: L } = wt(), n = aa(), y = ea();
  e.useEffect(() => L(y), [L, y]);
  let S = 0, s = 0, g = 0, M = 0, m = 0, R = 0, E = !1;
  if (k != null && p != null) {
    const z = P(k);
    if (z != null) {
      E = !0;
      const { width: U, height: K } = gt(z), { width: H, height: W } = gt(p), $ = z.getBoundingClientRect(), O = p.getBoundingClientRect(), V = H > 0 ? O.width / H : 1, v = W > 0 ? O.height / W : 1;
      if (Math.abs(V) > Number.EPSILON && Math.abs(v) > Number.EPSILON) {
        const A = $.left - O.left, J = $.top - O.top;
        S = A / V + p.scrollLeft - p.clientLeft, g = J / v + p.scrollTop - p.clientTop;
      } else
        S = z.offsetLeft, g = z.offsetTop;
      m = U, R = K, s = p.scrollWidth - S - m, M = p.scrollHeight - g - R;
    }
  }
  const h = E ? {
    left: S,
    right: s,
    top: g,
    bottom: M
  } : null, x = E ? {
    width: m,
    height: R
  } : null, w = E ? {
    [X.activeTabLeft]: `${S}px`,
    [X.activeTabRight]: `${s}px`,
    [X.activeTabTop]: `${g}px`,
    [X.activeTabBottom]: `${M}px`,
    [X.activeTabWidth]: `${m}px`,
    [X.activeTabHeight]: `${R}px`
  } : void 0, c = Z("span", a, {
    state: {
      orientation: T,
      activeTabPosition: h,
      activeTabSize: x,
      tabActivationDirection: B
    },
    ref: r,
    props: [
      {
        role: "presentation",
        style: w,
        hidden: !(E && m > 0 && R > 0)
      },
      f,
      { suppressHydrationWarning: !0 }
    ],
    stateAttributesMapping: ra
  });
  return k == null ? null : /* @__PURE__ */ rt(e.Fragment, { children: [c, n && u && /* @__PURE__ */ C("script", {
    nonce: N,
    dangerouslySetInnerHTML: { __html: '!function(){const t=document.currentScript.previousElementSibling;if(!t)return;const e=t.closest(\'[role="tablist"]\');if(!e)return;const i=e.querySelector("[data-active]");if(!i)return;if(0===i.offsetWidth||0===e.offsetWidth)return;let o=0,n=0,h=0,l=0,r=0,f=0;function s(t){const e=getComputedStyle(t);let i=parseFloat(e.width)||0,o=parseFloat(e.height)||0;return(Math.round(i)!==t.offsetWidth||Math.round(o)!==t.offsetHeight)&&(i=t.offsetWidth,o=t.offsetHeight),{width:i,height:o}}if(null!=i&&null!=e){const{width:t,height:c}=s(i),{width:u,height:d}=s(e),a=i.getBoundingClientRect(),g=e.getBoundingClientRect(),p=u>0?g.width/u:1,b=d>0?g.height/d:1;if(Math.abs(p)>Number.EPSILON&&Math.abs(b)>Number.EPSILON){const t=a.left-g.left,i=a.top-g.top;o=t/p+e.scrollLeft-e.clientLeft,h=i/b+e.scrollTop-e.clientTop}else o=i.offsetLeft,h=i.offsetTop;r=t,f=c,n=e.scrollWidth-o-r,l=e.scrollHeight-h-f}function c(e,i){t.style.setProperty(`--active-tab-${e}`,`${i}px`)}c("left",o),c("right",n),c("top",h),c("bottom",l),c("width",r),c("height",f),r>0&&f>0&&t.removeAttribute("hidden")}();' },
    suppressHydrationWarning: !0
  })] });
}), oa = (function(t) {
  return t.index = "data-index", t.activationDirection = "data-activation-direction", t.orientation = "data-orientation", t.hidden = "data-hidden", t[t.startingStyle = pt.startingStyle] = "startingStyle", t[t.endingStyle = pt.endingStyle] = "endingStyle", t;
})({}), na = {
  ...G,
  ...Kt
}, Nt = /* @__PURE__ */ e.forwardRef(function(a, r) {
  const { className: d, value: i, render: u, keepMounted: o = !1, style: f, ...N } = a, { value: P, getTabIdByPanelValue: T, orientation: B, tabActivationDirection: k, registerMountedTabPanel: p, unregisterMountedTabPanel: L } = tt(), n = xt(), { ref: y, index: S } = qt({ metadata: e.useMemo(() => ({
    id: n,
    value: i
  }), [n, i]) }), s = i === P, { mounted: g, transitionStatus: M, setMounted: m } = Ut(s), R = !g, E = T(i), h = {
    hidden: R,
    orientation: B,
    tabActivationDirection: k,
    transitionStatus: M
  }, x = e.useRef(null), w = Z("div", a, {
    state: h,
    ref: [
      r,
      y,
      x
    ],
    props: [{
      "aria-labelledby": E,
      hidden: R,
      id: n,
      role: "tabpanel",
      tabIndex: s ? 0 : -1,
      inert: Yt(!s),
      [oa.index]: S
    }, N],
    stateAttributesMapping: na
  });
  return Xt({
    open: s,
    ref: x,
    onComplete() {
      s || m(!1);
    }
  }), Y(() => {
    if (!(R && !o) && n != null)
      return p(i, n), () => {
        L(i, n);
      };
  }, [
    R,
    o,
    i,
    n,
    p,
    L
  ]), o || g ? w : null;
}), Mt = /* @__PURE__ */ e.forwardRef(function(a, r) {
  const { activateOnFocus: d = !1, className: i, loopFocus: u = !0, render: o, style: f, ...N } = a, { onValueChange: P, orientation: T, value: B, setTabMap: k, tabActivationDirection: p } = tt(), [L, n] = e.useState(0), [y, S] = e.useState(null), s = e.useRef(/* @__PURE__ */ new Set()), g = e.useRef(/* @__PURE__ */ new Set()), M = e.useRef(null);
  Y(() => {
    if (typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => {
      s.current.forEach((z) => {
        z();
      });
    });
    return M.current = c, y && c.observe(y), g.current.forEach((z) => {
      c.observe(z);
    }), () => {
      c.disconnect(), M.current = null;
    };
  }, [y]);
  const m = F((c) => (s.current.add(c), () => {
    s.current.delete(c);
  })), R = F((c) => (g.current.add(c), M.current?.observe(c), () => {
    g.current.delete(c), M.current?.unobserve(c);
  })), E = F((c, z) => {
    c !== B && P(c, z);
  }), h = {
    orientation: T,
    tabActivationDirection: p
  }, x = {
    "aria-orientation": T === "vertical" ? "vertical" : void 0,
    role: "tablist"
  }, w = e.useMemo(() => ({
    activateOnFocus: d,
    highlightedTabIndex: L,
    registerIndicatorUpdateListener: m,
    registerTabResizeObserverElement: R,
    onTabActivation: E,
    setHighlightedTabIndex: n,
    tabsListElement: y
  }), [
    d,
    L,
    m,
    R,
    E,
    n,
    y
  ]);
  return /* @__PURE__ */ C(Rt.Provider, {
    value: w,
    children: /* @__PURE__ */ C(ta, {
      render: o,
      className: i,
      style: f,
      state: h,
      refs: [r, S],
      props: [x, N],
      stateAttributesMapping: G,
      highlightedIndex: L,
      enableHomeAndEndKeys: !0,
      loopFocus: u,
      orientation: T,
      onHighlightedIndexChange: n,
      onMapChange: k,
      disabledIndices: Bt
    })
  });
}), St = mt("group/tabs-list inline-flex w-fit items-center justify-center group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col", {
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
}), Et = mt([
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
]), sa = e.forwardRef(({ className: t, orientation: a = "horizontal", ...r }, d) => /* @__PURE__ */ C(yt, {
  ref: d,
  "data-slot": "tabs",
  "data-orientation": a,
  className: D("gap-2 group/tabs flex data-[orientation=horizontal]:flex-col", t),
  ...r
})), la = e.forwardRef(({ className: t, variant: a = "boxed", size: r = "md", align: d = "start", borderPosition: i = "bottom", gradient: u, ...o }, f) => /* @__PURE__ */ C(Mt, {
  ref: f,
  "data-slot": "tabs-list",
  "data-variant": a,
  "data-align": d,
  "data-size": r,
  "data-border-position": i,
  ...u ? { "data-gradient": "" } : {},
  className: D(St({
    variant: a,
    size: r,
    align: d,
    borderPosition: i
  }), t),
  ...o
})), da = e.forwardRef(({ className: t, ...a }, r) => /* @__PURE__ */ C(zt, {
  ref: r,
  "data-slot": "tabs-trigger",
  className: D(Et(), t),
  ...a
})), ua = e.forwardRef(({ className: t, ...a }, r) => /* @__PURE__ */ C(Nt, {
  ref: r,
  "data-slot": "tabs-content",
  className: D("flex-1 focus-visible:outline-none delight-fade-in", t),
  ...a
})), ca = e.forwardRef(({ className: t, ...a }, r) => /* @__PURE__ */ C(Ct, {
  ref: r,
  "data-slot": "tabs-indicator",
  className: D("absolute bottom-0 left-0 h-0.5 z-10 bg-primary/90", "w-[var(--active-tab-width)]", "transition-[transform,width] duration-300 ease-smooth motion-reduce:transition-none", t),
  style: { transform: "translateX(var(--active-tab-left, 0px))" },
  ...a
}));
sa.displayName = "Tabs";
la.displayName = "TabsList";
da.displayName = "TabsTrigger";
ua.displayName = "TabsContent";
ca.displayName = "TabsIndicator";
function it({ value: t, defaultValue: a, onValueChange: r, orientation: d = "horizontal", children: i, className: u, ...o }) {
  const [f, N] = _t({
    value: t,
    defaultValue: a ?? "",
    onChange: r
  }), P = e.useCallback((T) => {
    T !== null && N(T);
  }, [N]);
  return /* @__PURE__ */ C(yt, {
    "data-slot": "tabs",
    "data-orientation": d,
    value: f,
    onValueChange: P,
    className: D("gap-2 group/tabs flex data-[orientation=horizontal]:flex-col", u),
    ...o,
    children: i
  });
}
function Lt({ className: t, variant: a = "boxed", size: r = "md", align: d = "start", borderPosition: i = "bottom", gradient: u, ...o }) {
  return /* @__PURE__ */ C(Mt, {
    "data-slot": "tabs-list",
    "data-variant": a,
    "data-size": r,
    "data-align": d,
    "data-border-position": i,
    ...u ? { "data-gradient": "" } : {},
    className: D(St({
      variant: a,
      size: r,
      align: d,
      borderPosition: i
    }), t),
    ...o
  });
}
function ot({ className: t, icon: a, iconPosition: r = "start", dot: d, badge: i, children: u, ...o }) {
  const f = a && !u;
  return /* @__PURE__ */ rt(zt, {
    "data-slot": "tabs-trigger",
    "data-icon-position": r,
    "data-icon-only": f || void 0,
    className: D(Et(), r === "top" && "flex-col gap-1 pb-6", f && "px-2", t),
    ...o,
    children: [
      a && /* @__PURE__ */ C("span", {
        "data-slot": "tabs-trigger-icon",
        className: D("shrink-0 [&_svg:not([class*='size-'])]:size-4", r === "top" && "[&_svg:not([class*='size-'])]:size-[18px]"),
        children: a
      }),
      u,
      i,
      d && /* @__PURE__ */ C("span", {
        "data-slot": "tabs-trigger-dot",
        className: "absolute -top-0.5 -right-0.5 size-2 rounded-full bg-primary delight-status-pulse"
      })
    ]
  });
}
function It({ className: t, ...a }) {
  return /* @__PURE__ */ C(Nt, {
    "data-slot": "tabs-content",
    className: D("flex-1 focus-visible:outline-none delight-fade-in", t),
    ...a
  });
}
function Pt({ className: t, ...a }) {
  return /* @__PURE__ */ C(Ct, {
    "data-slot": "tabs-indicator",
    className: D("absolute bottom-0 left-0 h-0.5 z-10 bg-primary/90", "w-[var(--active-tab-width)]", "transition-[transform,width] duration-300 ease-smooth motion-reduce:transition-none", t),
    style: { transform: "translateX(var(--active-tab-left, 0px))" },
    ...a
  });
}
function Dt({ children: t, count: a, isActive: r, className: d, ...i }) {
  return /* @__PURE__ */ rt(ot, {
    className: D("gap-2", d),
    ...i,
    children: [t, a !== void 0 && /* @__PURE__ */ C(Ot, {
      variant: "soft",
      color: r ? "primary" : "secondary",
      size: "xs",
      className: "min-w-[18px]",
      children: a
    })]
  });
}
it.displayName = "Tabs";
Lt.displayName = "TabsList";
ot.displayName = "TabsTrigger";
It.displayName = "TabsContent";
Pt.displayName = "TabsIndicator";
Dt.displayName = "TabsTriggerWithCount";
var Ha = Object.assign(it, {
  Root: it,
  List: Lt,
  Trigger: ot,
  Content: It,
  Indicator: Pt,
  TriggerWithCount: Dt
});
export {
  ot as a,
  Lt as i,
  It as n,
  Pt as r,
  Ha as t
};

//# sourceMappingURL=Tabs.js.map