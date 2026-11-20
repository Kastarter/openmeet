import { t as ae } from "./chevron-down.js";
import { n as J, t as Q } from "./useIsoLayoutEffect.js";
import { c as X, n as ie, s as se, t as E } from "./useRenderElement.js";
import { t as de } from "./useButton.js";
import { a as le, f as j, i as ce, l as ue, n as z, o as pe, r as me, t as fe, u as ge } from "./_shared.js";
import { t as ve } from "./use-controllable-state.js";
import { t as be } from "./useControlled.js";
import { t as q } from "./useBaseUiId.js";
import { i as he } from "./useOpenChangeComplete.js";
import { n as xe } from "./useCompositeListItem.js";
import { t as Ce } from "./CompositeList.js";
import { n as Ae } from "./DirectionContext.js";
import { a as Y, i as Ie, n as Me, o as ye, r as Pe, t as Re } from "./useCollapsiblePanel.js";
import * as o from "react";
import F from "react";
import { jsx as u, jsxs as Se } from "react/jsx-runtime";
var Z = /* @__PURE__ */ o.createContext(void 0);
function ee() {
  const e = o.useContext(Z);
  if (e === void 0) throw new Error(X(10));
  return e;
}
var Ne = { value: () => null }, we = /* @__PURE__ */ o.forwardRef(function(t, n) {
  const { render: s, className: a, disabled: r = !1, hiddenUntilFound: d, keepMounted: m, loopFocus: T, onValueChange: x, multiple: R = !1, orientation: v = "vertical", value: C, defaultValue: M, style: S, ...y } = t, b = Ae(), A = o.useMemo(() => {
    if (C === void 0) return M ?? [];
  }, [C, M]), f = o.useRef([]), [c, p] = be({
    controlled: C,
    default: A,
    name: "Accordion",
    state: "value"
  }), P = J((h, w, g) => {
    if (R)
      if (w) {
        const l = c.slice();
        if (l.push(h), x?.(l, g), g.isCanceled) return;
        p(l);
      } else {
        const l = c.filter((k) => k !== h);
        if (x?.(l, g), g.isCanceled) return;
        p(l);
      }
    else {
      const l = c[0] === h ? [] : [h];
      if (x?.(l, g), g.isCanceled) return;
      p(l);
    }
  }), i = o.useMemo(() => ({
    value: c,
    disabled: r,
    orientation: v
  }), [
    c,
    r,
    v
  ]), N = o.useMemo(() => ({
    disabled: r,
    handleValueChange: P,
    hiddenUntilFound: d ?? !1,
    keepMounted: m ?? !1,
    state: i,
    value: c
  }), [
    r,
    P,
    d,
    m,
    i,
    c
  ]), V = E("div", t, {
    state: i,
    ref: n,
    props: [{ dir: b }, y],
    stateAttributesMapping: Ne
  });
  return /* @__PURE__ */ u(Z.Provider, {
    value: N,
    children: /* @__PURE__ */ u(Ce, {
      elementsRef: f,
      children: V
    })
  });
}), te = /* @__PURE__ */ o.createContext(void 0);
function D() {
  const e = o.useContext(te);
  if (e === void 0) throw new Error(X(9));
  return e;
}
var Oe = /* @__PURE__ */ (function(e) {
  return e.index = "data-index", e.disabled = "data-disabled", e.open = "data-open", e;
})({}), L = {
  ...Me,
  index: (e) => Number.isInteger(e) ? { [Oe.index]: String(e) } : null,
  ...he,
  value: () => null
}, Ve = /* @__PURE__ */ o.forwardRef(function(t, n) {
  const { className: s, disabled: a = !1, onOpenChange: r, render: d, value: m, style: T, ...x } = t, { ref: R, index: v } = xe(), C = se(n, R), { disabled: M, handleValueChange: S, state: y, value: b } = ee(), A = q(), f = m ?? A, c = a || M, p = o.useMemo(() => {
    if (!b) return !1;
    for (let I = 0; I < b.length; I += 1) if (b[I] === f) return !0;
    return !1;
  }, [b, f]), P = J((I, O) => {
    r?.(I, O), !O.isCanceled && S(f, I, O);
  }), i = ye({
    open: p,
    onOpenChange: P,
    disabled: c
  }), N = o.useMemo(() => ({
    open: i.open,
    disabled: i.disabled,
    transitionStatus: i.transitionStatus
  }), [
    i.open,
    i.disabled,
    i.transitionStatus
  ]), V = o.useMemo(() => ({
    ...i,
    onOpenChange: P,
    state: N
  }), [
    i,
    N,
    P
  ]), h = o.useMemo(() => ({
    ...y,
    hidden: !p && !i.mounted,
    index: v,
    disabled: c,
    open: p
  }), [
    i.mounted,
    c,
    v,
    p,
    y
  ]), w = q(), [g, l] = o.useState(), k = o.useMemo(() => ({
    open: p,
    state: h,
    setTriggerId: l,
    triggerId: g ?? w
  }), [
    w,
    p,
    h,
    l,
    g
  ]), W = E("div", t, {
    state: h,
    ref: C,
    props: x,
    stateAttributesMapping: L
  });
  return /* @__PURE__ */ u(Ie.Provider, {
    value: V,
    children: /* @__PURE__ */ u(te.Provider, {
      value: k,
      children: W
    })
  });
}), ke = /* @__PURE__ */ o.forwardRef(function(t, n) {
  const { render: s, className: a, style: r, ...d } = t, { state: m } = D();
  return E("h3", t, {
    state: m,
    ref: n,
    props: d,
    stateAttributesMapping: L
  });
}), Ee = /* @__PURE__ */ o.forwardRef(function(t, n) {
  const { disabled: s, className: a, id: r, render: d, nativeButton: m = !0, style: T, ...x } = t, { panelId: R, open: v, handleTrigger: C, disabled: M } = Y(), { getButtonProps: S, buttonRef: y } = de({
    disabled: s || M,
    focusableWhenDisabled: !0,
    native: m
  }), { state: b, setTriggerId: A, triggerId: f } = D();
  return Q(() => (r && A(r), () => {
    A(void 0);
  }), [r, A]), E("button", t, {
    state: b,
    ref: [n, y],
    props: [
      {
        "aria-controls": v ? R : void 0,
        "aria-expanded": v,
        id: f,
        onClick: C
      },
      x,
      S
    ],
    stateAttributesMapping: Pe
  });
}), G = /* @__PURE__ */ (function(e) {
  return e.accordionPanelHeight = "--accordion-panel-height", e.accordionPanelWidth = "--accordion-panel-width", e;
})({}), Te = /* @__PURE__ */ o.forwardRef(function(t, n) {
  const { className: s, hiddenUntilFound: a, keepMounted: r, id: d, render: m, style: T, ...x } = t, { hiddenUntilFound: R, keepMounted: v } = ee(), { mounted: C, onOpenChange: M, open: S, panelId: y, setMounted: b, setOpen: A, setPanelIdState: f, transitionStatus: c } = Y(), p = a ?? R, P = r ?? v;
  Q(() => {
    if (d)
      return f(d), () => {
        f(void 0);
      };
  }, [d, f]);
  const { height: i, props: N, ref: V, shouldPreventOpenAnimation: h, shouldRender: w, transitionStatus: g, width: l } = Re({
    externalRef: n,
    hiddenUntilFound: p,
    id: d ?? y,
    keepMounted: P,
    mounted: C,
    onOpenChange: M,
    open: S,
    setMounted: b,
    setOpen: A,
    transitionStatus: c
  }), { state: k, triggerId: W } = D(), I = {
    ...k,
    transitionStatus: g
  }, O = ie(T, I), re = E("div", {
    ...t,
    style: void 0
  }, {
    state: I,
    ref: V,
    props: [
      N,
      {
        "aria-labelledby": W,
        role: "region",
        style: {
          [G.accordionPanelHeight]: i === void 0 ? "auto" : `${i}px`,
          [G.accordionPanelWidth]: l === void 0 ? "auto" : `${l}px`
        }
      },
      x,
      O ? { style: O } : void 0,
      h ? { style: { animationName: "none" } } : void 0
    ],
    stateAttributesMapping: L
  });
  return w ? re : null;
}), K = o.createContext(null);
function oe({ className: e, keepMounted: t = !0, ...n }) {
  return /* @__PURE__ */ u(we, {
    "data-slot": "accordion",
    keepMounted: t,
    className: j("flex w-full flex-col", e),
    ...n
  });
}
function U({ className: e, ...t }) {
  const n = o.useId(), s = o.useMemo(() => ({
    contentId: `${n}-accordion-content`,
    triggerId: `${n}-accordion-trigger`
  }), [n]);
  return /* @__PURE__ */ u(K.Provider, {
    value: s,
    children: /* @__PURE__ */ u(Ve, {
      "data-slot": "accordion-item",
      className: j("not-last:border-b", e),
      ...t
    })
  });
}
function _({ className: e, children: t, id: n, "aria-controls": s, ...a }) {
  const r = o.useContext(K);
  return /* @__PURE__ */ u(ke, {
    className: "flex",
    children: /* @__PURE__ */ Se(Ee, {
      id: n ?? r?.triggerId,
      "aria-controls": s ?? r?.contentId,
      "data-slot": "accordion-trigger",
      className: j("focus-visible:ring-ring/50 focus-visible:border-ring focus-visible:after:border-ring **:data-[slot=accordion-trigger-icon]:text-muted-foreground rounded-md py-4 text-left text-sm font-medium focus-visible:ring-[3px] **:data-[slot=accordion-trigger-icon]:ms-auto **:data-[slot=accordion-trigger-icon]:size-5 group/accordion-trigger relative flex flex-1 items-center gap-3 justify-between border border-transparent transition-[color,border-color,box-shadow] duration-200 ease-smooth motion-reduce:transition-none outline-none disabled:pointer-events-none disabled:opacity-50", e),
      ...a,
      children: [t, /* @__PURE__ */ u(ae, {
        "data-slot": "accordion-trigger-icon",
        className: "pointer-events-none shrink-0 transition-transform duration-200 ease-smooth group-aria-expanded/accordion-trigger:rotate-180 motion-reduce:transition-none"
      })]
    })
  });
}
function $({ className: e, children: t, id: n, "aria-labelledby": s, ...a }) {
  const r = o.useContext(K);
  return /* @__PURE__ */ u(Te, {
    id: n ?? r?.contentId,
    "aria-labelledby": s ?? r?.triggerId,
    "data-slot": "accordion-content",
    className: "grid overflow-hidden text-sm transition-[grid-template-rows] duration-300 ease-decelerate motion-reduce:transition-none data-closed:grid-rows-[0fr] data-open:grid-rows-[1fr] data-starting-style:grid-rows-[0fr] data-ending-style:grid-rows-[0fr]",
    ...a,
    children: /* @__PURE__ */ u("div", {
      className: "min-h-0",
      children: /* @__PURE__ */ u("div", {
        className: j("pt-0 pb-4 [&_a]:hover:text-foreground [&_a]:underline [&_a]:underline-offset-3 [&_p:not(:last-child)]:mb-4", e),
        children: t
      })
    })
  });
}
oe.displayName = "Accordion";
U.displayName = "Accordion.Item";
_.displayName = "Accordion.Trigger";
$.displayName = "Accordion.Content";
var Fe = Object.assign(oe, {
  Item: U,
  Trigger: _,
  Content: $
});
function B({ value: e, defaultValue: t = [], onValueChange: n, multiple: s = !1, children: a, ...r }) {
  const [d, m] = ve({
    value: e,
    defaultValue: t,
    onChange: n
  });
  return /* @__PURE__ */ u(Fe, {
    "data-slot": "accordion",
    value: d,
    onValueChange: m,
    multiple: s,
    ...r,
    children: a
  });
}
B.displayName = "Accordion";
var je = Object.assign(B, {
  Root: B,
  Item: U,
  Trigger: _,
  Content: $
}), H = {
  items: "json",
  value: "json",
  defaultValue: "json",
  multiple: "boolean"
}, ne = class extends fe {
  get propDefs() {
    return H;
  }
  static get observedAttributes() {
    return Object.keys(H).map(ce);
  }
  _renderReact() {
    const e = this._readAllProps(), t = z(e.items), n = e.multiple || !1, s = [];
    for (const a of t) {
      const r = "content-" + a.value, d = this._getSlot(r);
      s.push(F.createElement(U, {
        key: a.value,
        value: a.value
      }, F.createElement(_, null, a.trigger), F.createElement($, null, d ? ue(d) : null)));
    }
    return F.createElement(je, {
      value: me(e.value),
      defaultValue: z(e.defaultValue),
      onValueChange: (a) => le(this, "value-change", a.map(String)),
      multiple: n
    }, ...s);
  }
};
pe(ne, H);
ge("hf-accordion", ne);
export {
  ne as AccordionWC,
  ne as default
};

//# sourceMappingURL=hf-accordion.js.map