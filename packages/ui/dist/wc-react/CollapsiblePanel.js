import { n as $, t as D } from "./useIsoLayoutEffect.js";
import { n as E, t as h } from "./useRenderElement.js";
import { t as H } from "./useButton.js";
import { i as R } from "./useOpenChangeComplete.js";
import { a as x, i as j, n as L, o as q, r as z, t as G } from "./useCollapsiblePanel.js";
import * as u from "react";
import { jsx as J } from "react/jsx-runtime";
var y = {
  ...L,
  ...R
}, ee = /* @__PURE__ */ u.forwardRef(function(t, i) {
  const { render: g, className: r, defaultOpen: p = !1, disabled: c = !1, onOpenChange: n, open: b, style: f, ...m } = t, a = $(n), e = q({
    open: b,
    defaultOpen: p,
    onOpenChange: a,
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
    onOpenChange: a,
    state: o
  }), [
    e,
    a,
    o
  ]), s = h("div", t, {
    state: o,
    ref: i,
    props: m,
    stateAttributesMapping: y
  });
  return /* @__PURE__ */ J(j.Provider, {
    value: d,
    children: s
  });
}), K = {
  ...z,
  ...R
}, te = /* @__PURE__ */ u.forwardRef(function(t, i) {
  const { panelId: g, open: r, handleTrigger: p, state: c, disabled: n } = x(), { className: b, disabled: f = n, render: m, nativeButton: a = !0, style: e, ...o } = t, { getButtonProps: d, buttonRef: s } = H({
    disabled: f,
    focusableWhenDisabled: !0,
    native: a
  });
  return h("button", t, {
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
    stateAttributesMapping: K
  });
}), M = /* @__PURE__ */ (function(l) {
  return l.collapsiblePanelHeight = "--collapsible-panel-height", l.collapsiblePanelWidth = "--collapsible-panel-width", l;
})({}), ne = /* @__PURE__ */ u.forwardRef(function(t, i) {
  const { className: g, hiddenUntilFound: r, keepMounted: p, render: c, id: n, style: b, ...f } = t, { mounted: m, onOpenChange: a, open: e, panelId: o, setMounted: d, setPanelIdState: s, setOpen: O, state: k, transitionStatus: w } = x(), A = r ?? !1, I = p ?? !1;
  D(() => {
    if (n)
      return s(n), () => {
        s(void 0);
      };
  }, [n, s]);
  const { height: v, props: N, ref: T, shouldPreventOpenAnimation: B, shouldRender: F, transitionStatus: U, width: C } = G({
    externalRef: i,
    hiddenUntilFound: A,
    id: o,
    keepMounted: I,
    mounted: m,
    onOpenChange: a,
    open: e,
    setMounted: d,
    setOpen: O,
    transitionStatus: w
  }), S = {
    ...k,
    transitionStatus: U
  }, P = E(b, S), W = h("div", {
    ...t,
    style: void 0
  }, {
    state: S,
    ref: T,
    props: [
      N,
      { style: {
        [M.collapsiblePanelHeight]: v === void 0 ? "auto" : `${v}px`,
        [M.collapsiblePanelWidth]: C === void 0 ? "auto" : `${C}px`
      } },
      f,
      P ? { style: P } : void 0,
      B ? { style: { animationName: "none" } } : void 0
    ],
    stateAttributesMapping: y
  });
  return F ? W : null;
});
export {
  te as n,
  ee as r,
  ne as t
};

//# sourceMappingURL=CollapsiblePanel.js.map