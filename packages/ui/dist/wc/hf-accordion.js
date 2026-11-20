import { a as re } from "./rolldown-runtime.js";
import { i as ae, t as se } from "./vendor/react.js";
import { t as ie } from "./chevron-down.js";
import { n as G, t as J } from "./useIsoLayoutEffect.js";
import { c as Q, n as de, s as le, t as V } from "./useRenderElement.js";
import { t as ce } from "./useButton.js";
import { n as E } from "./utils.js";
import { a as ue, i as pe, l as me, n as q, o as fe, r as ge, t as ve, u as be } from "./_shared.js";
import { t as he } from "./use-controllable-state.js";
import { t as xe } from "./useControlled.js";
import { t as K } from "./useBaseUiId.js";
import { i as Ce } from "./useOpenChangeComplete.js";
import { n as Ae } from "./useCompositeListItem.js";
import { t as Ie } from "./CompositeList.js";
import { n as Me } from "./DirectionContext.js";
import { a as X, i as ye, n as Pe, o as Se, r as Re, t as je } from "./useCollapsiblePanel.js";
var t = /* @__PURE__ */ re(ae(), 1), Y = /* @__PURE__ */ t.createContext(void 0);
function Z() {
  const e = t.useContext(Y);
  if (e === void 0) throw new Error(Q(10));
  return e;
}
var c = se(), Ne = { value: () => null }, we = /* @__PURE__ */ t.forwardRef(function(o, n) {
  const { render: i, className: a, disabled: r = !1, hiddenUntilFound: d, keepMounted: m, loopFocus: k, onValueChange: x, multiple: S = !1, orientation: v = "vertical", value: C, defaultValue: M, style: R, ...y } = o, b = Me(), A = t.useMemo(() => {
    if (C === void 0) return M ?? [];
  }, [C, M]), f = t.useRef([]), [u, p] = xe({
    controlled: C,
    default: A,
    name: "Accordion",
    state: "value"
  }), P = G((h, N, g) => {
    if (S)
      if (N) {
        const l = u.slice();
        if (l.push(h), x?.(l, g), g.isCanceled) return;
        p(l);
      } else {
        const l = u.filter((O) => O !== h);
        if (x?.(l, g), g.isCanceled) return;
        p(l);
      }
    else {
      const l = u[0] === h ? [] : [h];
      if (x?.(l, g), g.isCanceled) return;
      p(l);
    }
  }), s = t.useMemo(() => ({
    value: u,
    disabled: r,
    orientation: v
  }), [
    u,
    r,
    v
  ]), j = t.useMemo(() => ({
    disabled: r,
    handleValueChange: P,
    hiddenUntilFound: d ?? !1,
    keepMounted: m ?? !1,
    state: s,
    value: u
  }), [
    r,
    P,
    d,
    m,
    s,
    u
  ]), _ = V("div", o, {
    state: s,
    ref: n,
    props: [{ dir: b }, y],
    stateAttributesMapping: Ne
  });
  return /* @__PURE__ */ (0, c.jsx)(Y.Provider, {
    value: j,
    children: /* @__PURE__ */ (0, c.jsx)(Ie, {
      elementsRef: f,
      children: _
    })
  });
}), ee = /* @__PURE__ */ t.createContext(void 0);
function H() {
  const e = t.useContext(ee);
  if (e === void 0) throw new Error(Q(9));
  return e;
}
var _e = /* @__PURE__ */ (function(e) {
  return e.index = "data-index", e.disabled = "data-disabled", e.open = "data-open", e;
})({}), D = {
  ...Pe,
  index: (e) => Number.isInteger(e) ? { [_e.index]: String(e) } : null,
  ...Ce,
  value: () => null
}, Oe = /* @__PURE__ */ t.forwardRef(function(o, n) {
  const { className: i, disabled: a = !1, onOpenChange: r, render: d, value: m, style: k, ...x } = o, { ref: S, index: v } = Ae(), C = le(n, S), { disabled: M, handleValueChange: R, state: y, value: b } = Z(), A = K(), f = m ?? A, u = a || M, p = t.useMemo(() => {
    if (!b) return !1;
    for (let I = 0; I < b.length; I += 1) if (b[I] === f) return !0;
    return !1;
  }, [b, f]), P = G((I, w) => {
    r?.(I, w), !w.isCanceled && R(f, I, w);
  }), s = Se({
    open: p,
    onOpenChange: P,
    disabled: u
  }), j = t.useMemo(() => ({
    open: s.open,
    disabled: s.disabled,
    transitionStatus: s.transitionStatus
  }), [
    s.open,
    s.disabled,
    s.transitionStatus
  ]), _ = t.useMemo(() => ({
    ...s,
    onOpenChange: P,
    state: j
  }), [
    s,
    j,
    P
  ]), h = t.useMemo(() => ({
    ...y,
    hidden: !p && !s.mounted,
    index: v,
    disabled: u,
    open: p
  }), [
    s.mounted,
    u,
    v,
    p,
    y
  ]), N = K(), [g, l] = t.useState(), O = t.useMemo(() => ({
    open: p,
    state: h,
    setTriggerId: l,
    triggerId: g ?? N
  }), [
    N,
    p,
    h,
    l,
    g
  ]), $ = V("div", o, {
    state: h,
    ref: C,
    props: x,
    stateAttributesMapping: D
  });
  return /* @__PURE__ */ (0, c.jsx)(ye.Provider, {
    value: _,
    children: /* @__PURE__ */ (0, c.jsx)(ee.Provider, {
      value: O,
      children: $
    })
  });
}), Ve = /* @__PURE__ */ t.forwardRef(function(o, n) {
  const { render: i, className: a, style: r, ...d } = o, { state: m } = H();
  return V("h3", o, {
    state: m,
    ref: n,
    props: d,
    stateAttributesMapping: D
  });
}), ke = /* @__PURE__ */ t.forwardRef(function(o, n) {
  const { disabled: i, className: a, id: r, render: d, nativeButton: m = !0, style: k, ...x } = o, { panelId: S, open: v, handleTrigger: C, disabled: M } = X(), { getButtonProps: R, buttonRef: y } = ce({
    disabled: i || M,
    focusableWhenDisabled: !0,
    native: m
  }), { state: b, setTriggerId: A, triggerId: f } = H();
  return J(() => (r && A(r), () => {
    A(void 0);
  }), [r, A]), V("button", o, {
    state: b,
    ref: [n, y],
    props: [
      {
        "aria-controls": v ? S : void 0,
        "aria-expanded": v,
        id: f,
        onClick: C
      },
      x,
      R
    ],
    stateAttributesMapping: Re
  });
}), z = /* @__PURE__ */ (function(e) {
  return e.accordionPanelHeight = "--accordion-panel-height", e.accordionPanelWidth = "--accordion-panel-width", e;
})({}), Ee = /* @__PURE__ */ t.forwardRef(function(o, n) {
  const { className: i, hiddenUntilFound: a, keepMounted: r, id: d, render: m, style: k, ...x } = o, { hiddenUntilFound: S, keepMounted: v } = Z(), { mounted: C, onOpenChange: M, open: R, panelId: y, setMounted: b, setOpen: A, setPanelIdState: f, transitionStatus: u } = X(), p = a ?? S, P = r ?? v;
  J(() => {
    if (d)
      return f(d), () => {
        f(void 0);
      };
  }, [d, f]);
  const { height: s, props: j, ref: _, shouldPreventOpenAnimation: h, shouldRender: N, transitionStatus: g, width: l } = je({
    externalRef: n,
    hiddenUntilFound: p,
    id: d ?? y,
    keepMounted: P,
    mounted: C,
    onOpenChange: M,
    open: R,
    setMounted: b,
    setOpen: A,
    transitionStatus: u
  }), { state: O, triggerId: $ } = H(), I = {
    ...O,
    transitionStatus: g
  }, w = de(k, I), ne = V("div", {
    ...o,
    style: void 0
  }, {
    state: I,
    ref: _,
    props: [
      j,
      {
        "aria-labelledby": $,
        role: "region",
        style: {
          [z.accordionPanelHeight]: s === void 0 ? "auto" : `${s}px`,
          [z.accordionPanelWidth]: l === void 0 ? "auto" : `${l}px`
        }
      },
      x,
      w ? { style: w } : void 0,
      h ? { style: { animationName: "none" } } : void 0
    ],
    stateAttributesMapping: D
  });
  return N ? ne : null;
}), L = t.createContext(null);
function te({ className: e, keepMounted: o = !0, ...n }) {
  return /* @__PURE__ */ (0, c.jsx)(we, {
    "data-slot": "accordion",
    keepMounted: o,
    className: E("flex w-full flex-col", e),
    ...n
  });
}
function T({ className: e, ...o }) {
  const n = t.useId(), i = t.useMemo(() => ({
    contentId: `${n}-accordion-content`,
    triggerId: `${n}-accordion-trigger`
  }), [n]);
  return /* @__PURE__ */ (0, c.jsx)(L.Provider, {
    value: i,
    children: /* @__PURE__ */ (0, c.jsx)(Oe, {
      "data-slot": "accordion-item",
      className: E("not-last:border-b", e),
      ...o
    })
  });
}
function F({ className: e, children: o, id: n, "aria-controls": i, ...a }) {
  const r = t.useContext(L);
  return /* @__PURE__ */ (0, c.jsx)(Ve, {
    className: "flex",
    children: /* @__PURE__ */ (0, c.jsxs)(ke, {
      id: n ?? r?.triggerId,
      "aria-controls": i ?? r?.contentId,
      "data-slot": "accordion-trigger",
      className: E("focus-visible:ring-ring/50 focus-visible:border-ring focus-visible:after:border-ring **:data-[slot=accordion-trigger-icon]:text-muted-foreground rounded-md py-4 text-left text-sm font-medium focus-visible:ring-[3px] **:data-[slot=accordion-trigger-icon]:ms-auto **:data-[slot=accordion-trigger-icon]:size-5 group/accordion-trigger relative flex flex-1 items-center gap-3 justify-between border border-transparent transition-[color,border-color,box-shadow] duration-200 ease-smooth motion-reduce:transition-none outline-none disabled:pointer-events-none disabled:opacity-50", e),
      ...a,
      children: [o, /* @__PURE__ */ (0, c.jsx)(ie, {
        "data-slot": "accordion-trigger-icon",
        className: "pointer-events-none shrink-0 transition-transform duration-200 ease-smooth group-aria-expanded/accordion-trigger:rotate-180 motion-reduce:transition-none"
      })]
    })
  });
}
function U({ className: e, children: o, id: n, "aria-labelledby": i, ...a }) {
  const r = t.useContext(L);
  return /* @__PURE__ */ (0, c.jsx)(Ee, {
    id: n ?? r?.contentId,
    "aria-labelledby": i ?? r?.triggerId,
    "data-slot": "accordion-content",
    className: "grid overflow-hidden text-sm transition-[grid-template-rows] duration-300 ease-decelerate motion-reduce:transition-none data-closed:grid-rows-[0fr] data-open:grid-rows-[1fr] data-starting-style:grid-rows-[0fr] data-ending-style:grid-rows-[0fr]",
    ...a,
    children: /* @__PURE__ */ (0, c.jsx)("div", {
      className: "min-h-0",
      children: /* @__PURE__ */ (0, c.jsx)("div", {
        className: E("pt-0 pb-4 [&_a]:hover:text-foreground [&_a]:underline [&_a]:underline-offset-3 [&_p:not(:last-child)]:mb-4", e),
        children: o
      })
    })
  });
}
te.displayName = "Accordion";
T.displayName = "Accordion.Item";
F.displayName = "Accordion.Trigger";
U.displayName = "Accordion.Content";
var Te = Object.assign(te, {
  Item: T,
  Trigger: F,
  Content: U
});
function W({ value: e, defaultValue: o = [], onValueChange: n, multiple: i = !1, children: a, ...r }) {
  const [d, m] = he({
    value: e,
    defaultValue: o,
    onChange: n
  });
  return /* @__PURE__ */ (0, c.jsx)(Te, {
    "data-slot": "accordion",
    value: d,
    onValueChange: m,
    multiple: i,
    ...r,
    children: a
  });
}
W.displayName = "Accordion";
var Fe = Object.assign(W, {
  Root: W,
  Item: T,
  Trigger: F,
  Content: U
}), B = {
  items: "json",
  value: "json",
  defaultValue: "json",
  multiple: "boolean"
}, oe = class extends ve {
  get propDefs() {
    return B;
  }
  static get observedAttributes() {
    return Object.keys(B).map(pe);
  }
  _renderReact() {
    const e = this._readAllProps(), o = q(e.items), n = e.multiple || !1, i = [];
    for (const a of o) {
      const r = "content-" + a.value, d = this._getSlot(r);
      i.push(t.createElement(T, {
        key: a.value,
        value: a.value
      }, t.createElement(F, null, a.trigger), t.createElement(U, null, d ? me(d) : null)));
    }
    return t.createElement(Fe, {
      value: ge(e.value),
      defaultValue: q(e.defaultValue),
      onValueChange: (a) => ue(this, "value-change", a.map(String)),
      multiple: n
    }, ...i);
  }
};
fe(oe, B);
be("hf-accordion", oe);
export {
  oe as AccordionWC,
  oe as default
};

//# sourceMappingURL=hf-accordion.js.map