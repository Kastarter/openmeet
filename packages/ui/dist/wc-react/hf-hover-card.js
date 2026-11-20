import { d as ne } from "./floating-ui.utils.dom.js";
import { n as re, t as V } from "./useIsoLayoutEffect.js";
import { c as E, i as U, t as X, u as ie } from "./useRenderElement.js";
import { f as se, i as ae, l as W, o as le, t as ce, u as ue } from "./_shared.js";
import { $ as de, C as pe, F as fe, Q as ge, S as me, T as he, Y as Ce, _ as ve, a as Pe, c as Re, et as j, f as xe, h as Ie, m as Se, o as Te, p as ye, r as we, s as be, v as Oe, w as Ee } from "./popupStateMapping.js";
import { n as Ne, r as Me, t as Ae } from "./safePolygon.js";
import { l as Fe, t as _e } from "./createBaseUIEventDetails.js";
import { t as He } from "./useBaseUiId.js";
import { i as ke, t as De } from "./useOpenChangeComplete.js";
import { i as Ve, n as Be, r as Ye, t as Le } from "./usePositioner.js";
import { n as Ue, r as We, t as je } from "./store.js";
import { t as ze } from "./useFocus.js";
import { t as Ge } from "./FloatingPortalLite.js";
import * as m from "react";
import b from "react";
import { jsx as h, jsxs as Xe } from "react/jsx-runtime";
function O(e, t, n, o) {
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
function $e(e) {
  return {
    left: e.left,
    top: e.top,
    right: e.right,
    bottom: e.bottom,
    width: e.width,
    height: e.height
  };
}
function $(e) {
  const t = [];
  let n, o = Number.POSITIVE_INFINITY, r = Number.POSITIVE_INFINITY, c = Number.NEGATIVE_INFINITY, d = Number.NEGATIVE_INFINITY;
  for (const i of Array.from(e).sort((a, p) => a.top - p.top)) {
    if (o = Math.min(o, i.left), r = Math.min(r, i.top), c = Math.max(c, i.right), d = Math.max(d, i.bottom), !n || i.top - n.top > n.height / 2) t.push($e(i));
    else {
      const a = t[t.length - 1];
      a.left = Math.min(a.left, i.left), a.right = Math.max(a.right, i.right), a.bottom = Math.max(a.bottom, i.bottom), a.width = a.right - a.left, a.height = a.bottom - a.top;
    }
    n = i;
  }
  return {
    lines: t,
    fallback: O(o, r, c, d)
  };
}
function J(e, t, n) {
  return e.findIndex((o) => t > o.left - 2 && t < o.right + 2 && n > o.top - 2 && n < o.bottom + 2);
}
function z(e) {
  return O(e.left, e.top, e.right, e.bottom);
}
function Je(e, t, n) {
  const { lines: o } = $(e.getClientRects());
  if (o.length < 2) return;
  const r = J(o, t, n);
  return {
    x: t,
    y: n,
    lineIndex: r === -1 ? void 0 : r,
    element: e
  };
}
function Ke(e, t, n) {
  const { lines: o, fallback: r } = $(e.getClientRects());
  if (o.length < 2) return null;
  const c = n?.x, d = n?.y, i = t[0];
  if (n?.lineIndex != null && o[n.lineIndex]) return z(o[n.lineIndex]);
  if (c != null && d != null) {
    const l = J(o, c, d);
    if (l !== -1) return z(o[l]);
  }
  if (o.length === 2 && o[0].left > o[1].right && c != null && d != null) return r;
  if (i === "t" || i === "b") {
    const l = o[0], g = o[o.length - 1], P = i === "t" ? l : g;
    return O(P.left, l.top, P.right, g.bottom);
  }
  const a = i === "l";
  let p = o[0].left, s = o[0].right, f = a ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY, C = o[0], u = o[0];
  for (const l of o) {
    p = Math.min(p, l.left), s = Math.max(s, l.right);
    const g = a ? l.left : l.right;
    a && g < f || !a && g > f ? (f = g, C = l, u = l) : g === f && (u = l);
  }
  return O(p, C.top, s, u.bottom);
}
function Qe(e) {
  return "contextElement" in e && e.contextElement ? e.contextElement : ne(e) ? e : void 0;
}
function qe(e, t) {
  function n(r) {
    K(e, r.currentTarget, r.clientX, r.clientY);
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
function K(e, t, n, o) {
  const r = Je(t, n, o);
  return e.current = r, r;
}
function Ze(e) {
  return {
    name: "inline",
    async fn(t) {
      const n = t.elements.reference;
      if (typeof n?.getClientRects != "function") return {};
      const o = Qe(n), r = e.current, c = r?.element === n || r?.element === o ? r : void 0, d = Ke(n, t.placement, c);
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
var Q = /* @__PURE__ */ m.createContext(void 0);
function y(e) {
  const t = m.useContext(Q);
  if (t === void 0 && !e) throw new Error(E(50));
  return t;
}
var et = {
  ...We,
  instantType: j((e) => e.instantType),
  hasViewport: j((e) => e.hasViewport)
}, tt = class q extends Ce {
  constructor(t, n, o = !1) {
    const r = new Te(), c = {
      ...ot(),
      ...t
    };
    c.floatingRootContext = Ue(r, n, o), super(c, {
      popupRef: /* @__PURE__ */ m.createRef(),
      onOpenChange: void 0,
      onOpenChangeComplete: void 0,
      triggerElements: r,
      closeDelayRef: { current: 300 },
      inlineRectCoordsRef: { current: void 0 }
    }, et);
  }
  setOpen = (t, n) => {
    const { inlineRectCoordsRef: o } = this.context;
    Re(this, t, n, { onBeforeDispatch() {
      const r = n.event;
      t && n.reason === "trigger-hover" && n.trigger && "clientX" in r && "clientY" in r && o.current?.element !== n.trigger && K(o, n.trigger, r.clientX, r.clientY);
    } });
  };
  static useStore(t, n) {
    return ve(t, (o, r) => new q(n, o, r)).store;
  }
};
function ot() {
  return {
    ...je(),
    instantType: void 0,
    hasViewport: !1
  };
}
function G(e) {
  const { open: t, defaultOpen: n = !1, onOpenChange: o, onOpenChangeComplete: r, actionsRef: c, handle: d, triggerId: i, defaultTriggerId: a = null, children: p } = e, s = tt.useStore(d?.store, {
    open: n,
    openProp: t,
    activeTriggerId: a,
    triggerIdProp: i
  });
  ye(s, t, n, a), s.useControlledProp("openProp", t), s.useControlledProp("triggerIdProp", i), s.useContextCallback("onOpenChange", o), s.useContextCallback("onOpenChangeComplete", r);
  const f = s.useState("open"), C = s.useState("activeTriggerId"), u = s.useState("mounted"), l = s.useState("payload");
  xe(s, { closeOnActiveTriggerUnmount: !0 });
  const { forceUnmount: g } = Se(f, s, () => {
    s.context.inlineRectCoordsRef.current = void 0;
  });
  V(() => {
    f && C == null && s.set("payload", void 0);
  }, [
    s,
    C,
    f
  ]);
  const P = m.useCallback(() => {
    s.setOpen(!1, _e(Fe));
  }, [s]);
  m.useImperativeHandle(c, () => ({
    unmount: g,
    close: P
  }), [g, P]);
  const T = f || u;
  return /* @__PURE__ */ Xe(Q.Provider, {
    value: s,
    children: [T && /* @__PURE__ */ h(nt, { store: s }), typeof p == "function" ? p({ payload: l }) : p]
  });
}
function nt({ store: e }) {
  const t = me(e.useState("floatingRootContext"));
  return Ie(e, {
    activeTriggerProps: t.reference ?? U,
    inactiveTriggerProps: t.trigger ?? U,
    popupProps: m.useMemo(() => ie(be, t.floating), [t.floating])
  }), null;
}
var rt = ge(function(t) {
  return y(!0) ? /* @__PURE__ */ h(G, { ...t }) : /* @__PURE__ */ h(Ee, { children: /* @__PURE__ */ h(G, { ...t }) });
}), Z = /* @__PURE__ */ m.createContext(void 0);
function it() {
  const e = m.useContext(Z);
  if (e === void 0) throw new Error(E(48));
  return e;
}
var st = /* @__PURE__ */ m.forwardRef(function(t, n) {
  const { keepMounted: o = !1, ...r } = t;
  return y().useState("mounted") || o ? /* @__PURE__ */ h(Z.Provider, {
    value: o,
    children: /* @__PURE__ */ h(Ge, {
      ref: n,
      ...r
    })
  }) : null;
}), at = de(function(t, n) {
  const { render: o, className: r, delay: c, closeDelay: d, id: i, payload: a, handle: p, style: s, ...f } = t, C = y(!0), u = p?.store ?? C;
  if (!u) throw new Error(E(89));
  const l = He(i), g = u.useState("isTriggerActive", l), P = u.useState("isOpenedByTrigger", l), T = u.useState("floatingRootContext"), N = u.context.inlineRectCoordsRef, v = m.useRef(null), w = c ?? 600, x = d ?? 300, { registerTrigger: I, isMountedByThisTrigger: R } = Oe(l, v, u, { payload: a });
  V(() => {
    R && (u.context.closeDelayRef.current = x);
  }, [
    u,
    R,
    x
  ]);
  const M = Ne(T, {
    mouseOnly: !0,
    move: !1,
    handleClose: Ae(),
    delay: () => ({
      open: w,
      close: x
    }),
    triggerElementRef: v,
    isActiveTrigger: g,
    isClosing: () => u.select("transitionStatus") === "ending"
  }), A = ze(T, { delay: w }), F = { open: P }, _ = u.useState("triggerProps", R), H = qe(N, P);
  return X("a", t, {
    state: F,
    ref: [
      n,
      I,
      v
    ],
    props: [
      M,
      A.reference,
      _,
      H,
      { id: l },
      f
    ],
    stateAttributesMapping: Pe
  });
}), ee = /* @__PURE__ */ m.createContext(void 0);
function lt() {
  const e = m.useContext(ee);
  if (e === void 0) throw new Error(E(49));
  return e;
}
var ct = /* @__PURE__ */ m.forwardRef(function(t, n) {
  const { render: o, className: r, anchor: c, positionMethod: d = "absolute", side: i = "bottom", align: a = "center", sideOffset: p = 0, alignOffset: s = 0, collisionBoundary: f = "clipping-ancestors", collisionPadding: C = 5, arrowPadding: u = 5, sticky: l = !1, disableAnchorTracking: g = !1, collisionAvoidance: P = fe, style: T, ...N } = t, v = y(), w = it(), x = he(), I = v.useState("open"), R = v.useState("mounted"), M = v.useState("floatingRootContext"), A = v.useState("instantType"), F = v.useState("transitionStatus"), _ = v.useState("hasViewport"), H = v.context.inlineRectCoordsRef, S = Ye({
    anchor: c,
    floatingRootContext: M,
    positionMethod: d,
    mounted: R,
    side: i,
    sideOffset: p,
    align: a,
    alignOffset: s,
    arrowPadding: u,
    collisionBoundary: f,
    collisionPadding: C,
    sticky: l,
    disableAnchorTracking: g,
    keepMounted: w,
    nodeId: x,
    collisionAvoidance: P,
    adaptiveOrigin: _ ? Ve : void 0,
    inline: Ze(H)
  }), L = S.update;
  V(() => {
    I && R && L();
  }, [
    I,
    R,
    L
  ]);
  const oe = Le(t, {
    open: I,
    side: S.side,
    align: S.align,
    anchorHidden: S.anchorHidden,
    instant: A
  }, {
    styles: S.positionerStyles,
    transitionStatus: F,
    props: N,
    refs: [n, v.useStateSetter("positionerElement")],
    hidden: !R,
    inert: !I
  });
  return /* @__PURE__ */ h(ee.Provider, {
    value: S,
    children: /* @__PURE__ */ h(pe, {
      id: x,
      children: oe
    })
  });
}), ut = {
  ...we,
  ...ke
}, dt = /* @__PURE__ */ m.forwardRef(function(t, n) {
  const { className: o, render: r, style: c, ...d } = t, i = y(), { side: a, align: p } = lt(), s = i.useState("open"), f = i.useState("instantType"), C = i.useState("transitionStatus"), u = i.useState("popupProps"), l = i.useState("floatingRootContext");
  return De({
    open: s,
    ref: i.context.popupRef,
    onComplete() {
      s && i.context.onOpenChangeComplete?.(!0);
    }
  }), Me(l, { closeDelay: re(() => i.context.closeDelayRef.current) }), X("div", t, {
    state: {
      open: s,
      side: a,
      align: p,
      instant: f,
      transitionStatus: C
    },
    ref: [
      n,
      i.context.popupRef,
      i.useStateSetter("popupElement")
    ],
    props: [
      u,
      Be(C),
      d
    ],
    stateAttributesMapping: ut
  });
});
function k({ ...e }) {
  return /* @__PURE__ */ h(rt, {
    "data-slot": "hover-card",
    ...e
  });
}
k.displayName = "HoverCard";
function B({ ...e }) {
  return /* @__PURE__ */ h(at, {
    "data-slot": "hover-card-trigger",
    ...e
  });
}
B.displayName = "HoverCard.Trigger";
function Y({ className: e, side: t = "bottom", sideOffset: n = 4, align: o = "center", alignOffset: r = 4, ...c }) {
  return /* @__PURE__ */ h(st, {
    "data-slot": "hover-card-portal",
    children: /* @__PURE__ */ h(ct, {
      align: o,
      alignOffset: r,
      side: t,
      sideOffset: n,
      className: "isolate z-50",
      children: /* @__PURE__ */ h(dt, {
        "data-slot": "hover-card-popup",
        className: se("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 motion-reduce:animate-none bg-popover text-popover-foreground w-64 rounded-xl border border-border p-4 text-sm shadow-[var(--shadow-hover-card)] supports-backdrop-filter:backdrop-blur-[60px] duration-150 z-50 origin-(--transform-origin) outline-hidden [&>*]:delight-fade-in [&>*]:motion-reduce:!animate-none", e),
        ...c
      })
    })
  });
}
Y.displayName = "HoverCard.Popup";
var pt = Object.assign(k, {
  Root: k,
  Trigger: B,
  Popup: Y
}), D = {
  side: "string",
  align: "string",
  sideOffset: "number",
  alignOffset: "number"
}, te = class extends ce {
  get propDefs() {
    return D;
  }
  static get observedAttributes() {
    return Object.keys(D).map(ae);
  }
  _renderReact() {
    const e = this._readAllProps(), t = this._getSlot("trigger"), n = this._getSlot("content") || this._getDefaultSlot();
    return b.createElement(pt, {}, t ? b.createElement(B, { render: b.createElement("span", { style: { display: "contents" } }, W(t)) }) : null, n ? b.createElement(Y, {
      side: e.side || "bottom",
      align: e.align || "center",
      sideOffset: e.sideOffset || 4,
      alignOffset: e.alignOffset || 4
    }, W(n)) : null);
  }
};
le(te, D);
ue("hf-hover-card", te);
export {
  te as HoverCardWC,
  te as default
};

//# sourceMappingURL=hf-hover-card.js.map