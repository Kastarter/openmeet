import { a as oe } from "./rolldown-runtime.js";
import { i as ne, t as re } from "./vendor/react.js";
import { d as ie } from "./floating-ui.utils.dom.js";
import { n as se, t as k } from "./useIsoLayoutEffect.js";
import { c as O, i as Y, t as G, u as ae } from "./useRenderElement.js";
import { n as le } from "./utils.js";
import { i as ce, l as L, o as ue, t as de, u as pe } from "./_shared.js";
import { $ as fe, C as ge, F as me, Q as he, S as Ce, T as ve, Y as Pe, _ as xe, a as Ie, c as Re, et as U, f as Se, h as Te, m as ye, o as we, p as be, r as Oe, s as Ee, v as Ne, w as Me } from "./popupStateMapping.js";
import { n as _e, r as Ae, t as Fe } from "./safePolygon.js";
import { l as je, t as He } from "./createBaseUIEventDetails.js";
import { t as ke } from "./useBaseUiId.js";
import { i as De, t as Ve } from "./useOpenChangeComplete.js";
import { i as Be, n as Ye, r as Le, t as Ue } from "./usePositioner.js";
import { n as We, r as ze, t as Ge } from "./store.js";
import { t as qe } from "./useFocus.js";
import { t as Xe } from "./FloatingPortalLite.js";
function b(e, t, n, o) {
  return {
    left: e,
    top: t,
    right: n,
    bottom: o,
    x: e,
    y: t,
    width: n - e,
    height: o - t
  };
}
function Je(e) {
  return {
    left: e.left,
    top: e.top,
    right: e.right,
    bottom: e.bottom,
    width: e.width,
    height: e.height
  };
}
function q(e) {
  const t = [];
  let n, o = Number.POSITIVE_INFINITY, r = Number.POSITIVE_INFINITY, c = Number.NEGATIVE_INFINITY, d = Number.NEGATIVE_INFINITY;
  for (const i of Array.from(e).sort((a, f) => a.top - f.top)) {
    if (o = Math.min(o, i.left), r = Math.min(r, i.top), c = Math.max(c, i.right), d = Math.max(d, i.bottom), !n || i.top - n.top > n.height / 2) t.push(Je(i));
    else {
      const a = t[t.length - 1];
      a.left = Math.min(a.left, i.left), a.right = Math.max(a.right, i.right), a.bottom = Math.max(a.bottom, i.bottom), a.width = a.right - a.left, a.height = a.bottom - a.top;
    }
    n = i;
  }
  return {
    lines: t,
    fallback: b(o, r, c, d)
  };
}
function X(e, t, n) {
  return e.findIndex((o) => t > o.left - 2 && t < o.right + 2 && n > o.top - 2 && n < o.bottom + 2);
}
function W(e) {
  return b(e.left, e.top, e.right, e.bottom);
}
function Ke(e, t, n) {
  const { lines: o } = q(e.getClientRects());
  if (o.length < 2) return;
  const r = X(o, t, n);
  return {
    x: t,
    y: n,
    lineIndex: r === -1 ? void 0 : r,
    element: e
  };
}
function Qe(e, t, n) {
  const { lines: o, fallback: r } = q(e.getClientRects());
  if (o.length < 2) return null;
  const c = n?.x, d = n?.y, i = t[0];
  if (n?.lineIndex != null && o[n.lineIndex]) return W(o[n.lineIndex]);
  if (c != null && d != null) {
    const l = X(o, c, d);
    if (l !== -1) return W(o[l]);
  }
  if (o.length === 2 && o[0].left > o[1].right && c != null && d != null) return r;
  if (i === "t" || i === "b") {
    const l = o[0], m = o[o.length - 1], P = i === "t" ? l : m;
    return b(P.left, l.top, P.right, m.bottom);
  }
  const a = i === "l";
  let f = o[0].left, s = o[0].right, g = a ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY, C = o[0], u = o[0];
  for (const l of o) {
    f = Math.min(f, l.left), s = Math.max(s, l.right);
    const m = a ? l.left : l.right;
    a && m < g || !a && m > g ? (g = m, C = l, u = l) : m === g && (u = l);
  }
  return b(f, C.top, s, u.bottom);
}
function $e(e) {
  return "contextElement" in e && e.contextElement ? e.contextElement : ie(e) ? e : void 0;
}
function Ze(e, t) {
  function n(r) {
    J(e, r.currentTarget, r.clientX, r.clientY);
  }
  function o(r) {
    t || n(r);
  }
  return {
    onFocus() {
      e.current = void 0;
    },
    onMouseEnter: o,
    onMouseMove: o
  };
}
function J(e, t, n, o) {
  const r = Ke(t, n, o);
  return e.current = r, r;
}
function et(e) {
  return {
    name: "inline",
    async fn(t) {
      const n = t.elements.reference;
      if (typeof n?.getClientRects != "function") return {};
      const o = $e(n), r = e.current, c = r?.element === n || r?.element === o ? r : void 0, d = Qe(n, t.placement, c);
      if (!d || typeof t.platform.getElementRects != "function") return {};
      const i = await t.platform.getElementRects({
        reference: {
          contextElement: o,
          getBoundingClientRect() {
            return d;
          }
        },
        floating: t.elements.floating,
        strategy: t.strategy
      });
      return t.rects.reference.x === i.reference.x && t.rects.reference.y === i.reference.y && t.rects.reference.width === i.reference.width && t.rects.reference.height === i.reference.height ? {} : { reset: { rects: i } };
    }
  };
}
var p = /* @__PURE__ */ oe(ne(), 1), K = /* @__PURE__ */ p.createContext(void 0);
function y(e) {
  const t = p.useContext(K);
  if (t === void 0 && !e) throw new Error(O(50));
  return t;
}
var tt = {
  ...ze,
  instantType: U((e) => e.instantType),
  hasViewport: U((e) => e.hasViewport)
}, ot = class Q extends Pe {
  constructor(t, n, o = !1) {
    const r = new we(), c = {
      ...nt(),
      ...t
    };
    c.floatingRootContext = We(r, n, o), super(c, {
      popupRef: /* @__PURE__ */ p.createRef(),
      onOpenChange: void 0,
      onOpenChangeComplete: void 0,
      triggerElements: r,
      closeDelayRef: { current: 300 },
      inlineRectCoordsRef: { current: void 0 }
    }, tt);
  }
  setOpen = (t, n) => {
    const { inlineRectCoordsRef: o } = this.context;
    Re(this, t, n, { onBeforeDispatch() {
      const r = n.event;
      t && n.reason === "trigger-hover" && n.trigger && "clientX" in r && "clientY" in r && o.current?.element !== n.trigger && J(o, n.trigger, r.clientX, r.clientY);
    } });
  };
  static useStore(t, n) {
    return xe(t, (o, r) => new Q(n, o, r)).store;
  }
};
function nt() {
  return {
    ...Ge(),
    instantType: void 0,
    hasViewport: !1
  };
}
var h = re();
function z(e) {
  const { open: t, defaultOpen: n = !1, onOpenChange: o, onOpenChangeComplete: r, actionsRef: c, handle: d, triggerId: i, defaultTriggerId: a = null, children: f } = e, s = ot.useStore(d?.store, {
    open: n,
    openProp: t,
    activeTriggerId: a,
    triggerIdProp: i
  });
  be(s, t, n, a), s.useControlledProp("openProp", t), s.useControlledProp("triggerIdProp", i), s.useContextCallback("onOpenChange", o), s.useContextCallback("onOpenChangeComplete", r);
  const g = s.useState("open"), C = s.useState("activeTriggerId"), u = s.useState("mounted"), l = s.useState("payload");
  Se(s, { closeOnActiveTriggerUnmount: !0 });
  const { forceUnmount: m } = ye(g, s, () => {
    s.context.inlineRectCoordsRef.current = void 0;
  });
  k(() => {
    g && C == null && s.set("payload", void 0);
  }, [
    s,
    C,
    g
  ]);
  const P = p.useCallback(() => {
    s.setOpen(!1, He(je));
  }, [s]);
  p.useImperativeHandle(c, () => ({
    unmount: m,
    close: P
  }), [m, P]);
  const T = g || u;
  return /* @__PURE__ */ (0, h.jsxs)(K.Provider, {
    value: s,
    children: [T && /* @__PURE__ */ (0, h.jsx)(rt, { store: s }), typeof f == "function" ? f({ payload: l }) : f]
  });
}
function rt({ store: e }) {
  const t = Ce(e.useState("floatingRootContext"));
  return Te(e, {
    activeTriggerProps: t.reference ?? Y,
    inactiveTriggerProps: t.trigger ?? Y,
    popupProps: p.useMemo(() => ae(Ee, t.floating), [t.floating])
  }), null;
}
var it = he(function(t) {
  return y(!0) ? /* @__PURE__ */ (0, h.jsx)(z, { ...t }) : /* @__PURE__ */ (0, h.jsx)(Me, { children: /* @__PURE__ */ (0, h.jsx)(z, { ...t }) });
}), $ = /* @__PURE__ */ p.createContext(void 0);
function st() {
  const e = p.useContext($);
  if (e === void 0) throw new Error(O(48));
  return e;
}
var at = /* @__PURE__ */ p.forwardRef(function(t, n) {
  const { keepMounted: o = !1, ...r } = t;
  return y().useState("mounted") || o ? /* @__PURE__ */ (0, h.jsx)($.Provider, {
    value: o,
    children: /* @__PURE__ */ (0, h.jsx)(Xe, {
      ref: n,
      ...r
    })
  }) : null;
}), lt = fe(function(t, n) {
  const { render: o, className: r, delay: c, closeDelay: d, id: i, payload: a, handle: f, style: s, ...g } = t, C = y(!0), u = f?.store ?? C;
  if (!u) throw new Error(O(89));
  const l = ke(i), m = u.useState("isTriggerActive", l), P = u.useState("isOpenedByTrigger", l), T = u.useState("floatingRootContext"), E = u.context.inlineRectCoordsRef, v = p.useRef(null), w = c ?? 600, I = d ?? 300, { registerTrigger: R, isMountedByThisTrigger: x } = Ne(l, v, u, { payload: a });
  k(() => {
    x && (u.context.closeDelayRef.current = I);
  }, [
    u,
    x,
    I
  ]);
  const N = _e(T, {
    mouseOnly: !0,
    move: !1,
    handleClose: Fe(),
    delay: () => ({
      open: w,
      close: I
    }),
    triggerElementRef: v,
    isActiveTrigger: m,
    isClosing: () => u.select("transitionStatus") === "ending"
  }), M = qe(T, { delay: w }), _ = { open: P }, A = u.useState("triggerProps", x), F = Ze(E, P);
  return G("a", t, {
    state: _,
    ref: [
      n,
      R,
      v
    ],
    props: [
      N,
      M.reference,
      A,
      F,
      { id: l },
      g
    ],
    stateAttributesMapping: Ie
  });
}), Z = /* @__PURE__ */ p.createContext(void 0);
function ct() {
  const e = p.useContext(Z);
  if (e === void 0) throw new Error(O(49));
  return e;
}
var ut = /* @__PURE__ */ p.forwardRef(function(t, n) {
  const { render: o, className: r, anchor: c, positionMethod: d = "absolute", side: i = "bottom", align: a = "center", sideOffset: f = 0, alignOffset: s = 0, collisionBoundary: g = "clipping-ancestors", collisionPadding: C = 5, arrowPadding: u = 5, sticky: l = !1, disableAnchorTracking: m = !1, collisionAvoidance: P = me, style: T, ...E } = t, v = y(), w = st(), I = ve(), R = v.useState("open"), x = v.useState("mounted"), N = v.useState("floatingRootContext"), M = v.useState("instantType"), _ = v.useState("transitionStatus"), A = v.useState("hasViewport"), F = v.context.inlineRectCoordsRef, S = Le({
    anchor: c,
    floatingRootContext: N,
    positionMethod: d,
    mounted: x,
    side: i,
    sideOffset: f,
    align: a,
    alignOffset: s,
    arrowPadding: u,
    collisionBoundary: g,
    collisionPadding: C,
    sticky: l,
    disableAnchorTracking: m,
    keepMounted: w,
    nodeId: I,
    collisionAvoidance: P,
    adaptiveOrigin: A ? Be : void 0,
    inline: et(F)
  }), B = S.update;
  k(() => {
    R && x && B();
  }, [
    R,
    x,
    B
  ]);
  const te = Ue(t, {
    open: R,
    side: S.side,
    align: S.align,
    anchorHidden: S.anchorHidden,
    instant: M
  }, {
    styles: S.positionerStyles,
    transitionStatus: _,
    props: E,
    refs: [n, v.useStateSetter("positionerElement")],
    hidden: !x,
    inert: !R
  });
  return /* @__PURE__ */ (0, h.jsx)(Z.Provider, {
    value: S,
    children: /* @__PURE__ */ (0, h.jsx)(ge, {
      id: I,
      children: te
    })
  });
}), dt = {
  ...Oe,
  ...De
}, pt = /* @__PURE__ */ p.forwardRef(function(t, n) {
  const { className: o, render: r, style: c, ...d } = t, i = y(), { side: a, align: f } = ct(), s = i.useState("open"), g = i.useState("instantType"), C = i.useState("transitionStatus"), u = i.useState("popupProps"), l = i.useState("floatingRootContext");
  return Ve({
    open: s,
    ref: i.context.popupRef,
    onComplete() {
      s && i.context.onOpenChangeComplete?.(!0);
    }
  }), Ae(l, { closeDelay: se(() => i.context.closeDelayRef.current) }), G("div", t, {
    state: {
      open: s,
      side: a,
      align: f,
      instant: g,
      transitionStatus: C
    },
    ref: [
      n,
      i.context.popupRef,
      i.useStateSetter("popupElement")
    ],
    props: [
      u,
      Ye(C),
      d
    ],
    stateAttributesMapping: dt
  });
});
function j({ ...e }) {
  return /* @__PURE__ */ (0, h.jsx)(it, {
    "data-slot": "hover-card",
    ...e
  });
}
j.displayName = "HoverCard";
function D({ ...e }) {
  return /* @__PURE__ */ (0, h.jsx)(lt, {
    "data-slot": "hover-card-trigger",
    ...e
  });
}
D.displayName = "HoverCard.Trigger";
function V({ className: e, side: t = "bottom", sideOffset: n = 4, align: o = "center", alignOffset: r = 4, ...c }) {
  return /* @__PURE__ */ (0, h.jsx)(at, {
    "data-slot": "hover-card-portal",
    children: /* @__PURE__ */ (0, h.jsx)(ut, {
      align: o,
      alignOffset: r,
      side: t,
      sideOffset: n,
      className: "isolate z-50",
      children: /* @__PURE__ */ (0, h.jsx)(pt, {
        "data-slot": "hover-card-popup",
        className: le("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 motion-reduce:animate-none bg-popover text-popover-foreground w-64 rounded-xl border border-border p-4 text-sm shadow-[var(--shadow-hover-card)] supports-backdrop-filter:backdrop-blur-[60px] duration-150 z-50 origin-(--transform-origin) outline-hidden [&>*]:delight-fade-in [&>*]:motion-reduce:!animate-none", e),
        ...c
      })
    })
  });
}
V.displayName = "HoverCard.Popup";
var ft = Object.assign(j, {
  Root: j,
  Trigger: D,
  Popup: V
}), H = {
  side: "string",
  align: "string",
  sideOffset: "number",
  alignOffset: "number"
}, ee = class extends de {
  get propDefs() {
    return H;
  }
  static get observedAttributes() {
    return Object.keys(H).map(ce);
  }
  _renderReact() {
    const e = this._readAllProps(), t = this._getSlot("trigger"), n = this._getSlot("content") || this._getDefaultSlot();
    return p.createElement(ft, {}, t ? p.createElement(D, { render: p.createElement("span", { style: { display: "contents" } }, L(t)) }) : null, n ? p.createElement(V, {
      side: e.side || "bottom",
      align: e.align || "center",
      sideOffset: e.sideOffset || 4,
      alignOffset: e.alignOffset || 4
    }, L(n)) : null);
  }
};
ue(ee, H);
pe("hf-hover-card", ee);
export {
  ee as HoverCardWC,
  ee as default
};

//# sourceMappingURL=hf-hover-card.js.map