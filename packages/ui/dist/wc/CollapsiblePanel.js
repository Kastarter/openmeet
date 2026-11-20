import { a as F } from "./rolldown-runtime.js";
import { i as U, t as W } from "./vendor/react.js";
import { n as q, t as D } from "./useIsoLayoutEffect.js";
import { n as H, t as v } from "./useRenderElement.js";
import { t as $ } from "./useButton.js";
import { i as x } from "./useOpenChangeComplete.js";
import { a as R, i as L, n as z, o as G, r as J, t as K } from "./useCollapsiblePanel.js";
var u = /* @__PURE__ */ F(U(), 1), y = {
  ...z,
  ...x
}, Q = W(), oe = /* @__PURE__ */ u.forwardRef(function(t, i) {
  const { render: g, className: r, defaultOpen: p = !1, disabled: c = !1, onOpenChange: a, open: b, style: f, ...m } = t, n = q(a), e = G({
    open: b,
    defaultOpen: p,
    onOpenChange: n,
    disabled: c
  }), o = u.useMemo(() => ({
    open: e.open,
    disabled: e.disabled,
    transitionStatus: e.transitionStatus
  }), [
    e.open,
    e.disabled,
    e.transitionStatus
  ]), d = u.useMemo(() => ({
    ...e,
    onOpenChange: n,
    state: o
  }), [
    e,
    n,
    o
  ]), s = v("div", t, {
    state: o,
    ref: i,
    props: m,
    stateAttributesMapping: y
  });
  return /* @__PURE__ */ (0, Q.jsx)(L.Provider, {
    value: d,
    children: s
  });
}), V = {
  ...J,
  ...x
}, se = /* @__PURE__ */ u.forwardRef(function(t, i) {
  const { panelId: g, open: r, handleTrigger: p, state: c, disabled: a } = R(), { className: b, disabled: f = a, render: m, nativeButton: n = !0, style: e, ...o } = t, { getButtonProps: d, buttonRef: s } = $({
    disabled: f,
    focusableWhenDisabled: !0,
    native: n
  });
  return v("button", t, {
    state: c,
    ref: [i, s],
    props: [
      {
        "aria-controls": r ? g : void 0,
        "aria-expanded": r,
        onClick: p
      },
      o,
      d
    ],
    stateAttributesMapping: V
  });
}), P = /* @__PURE__ */ (function(l) {
  return l.collapsiblePanelHeight = "--collapsible-panel-height", l.collapsiblePanelWidth = "--collapsible-panel-width", l;
})({}), le = /* @__PURE__ */ u.forwardRef(function(t, i) {
  const { className: g, hiddenUntilFound: r, keepMounted: p, render: c, id: a, style: b, ...f } = t, { mounted: m, onOpenChange: n, open: e, panelId: o, setMounted: d, setPanelIdState: s, setOpen: O, state: _, transitionStatus: k } = R(), w = r ?? !1, A = p ?? !1;
  D(() => {
    if (a)
      return s(a), () => {
        s(void 0);
      };
  }, [a, s]);
  const { height: h, props: I, ref: N, shouldPreventOpenAnimation: T, shouldRender: j, transitionStatus: B, width: S } = K({
    externalRef: i,
    hiddenUntilFound: w,
    id: o,
    keepMounted: A,
    mounted: m,
    onOpenChange: n,
    open: e,
    setMounted: d,
    setOpen: O,
    transitionStatus: k
  }), C = {
    ..._,
    transitionStatus: B
  }, M = H(b, C), E = v("div", {
    ...t,
    style: void 0
  }, {
    state: C,
    ref: N,
    props: [
      I,
      { style: {
        [P.collapsiblePanelHeight]: h === void 0 ? "auto" : `${h}px`,
        [P.collapsiblePanelWidth]: S === void 0 ? "auto" : `${S}px`
      } },
      f,
      M ? { style: M } : void 0,
      T ? { style: { animationName: "none" } } : void 0
    ],
    stateAttributesMapping: y
  });
  return j ? E : null;
});
export {
  se as n,
  oe as r,
  le as t
};

//# sourceMappingURL=CollapsiblePanel.js.map