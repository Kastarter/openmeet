import { i as r } from "./useRenderElement.js";
import { et as n, o as a, x as l } from "./popupStateMapping.js";
function s() {
  return new l({
    open: !1,
    transitionStatus: void 0,
    floatingElement: null,
    referenceElement: null,
    triggerElements: new a(),
    floatingId: void 0,
    syncOnly: !1,
    nested: !1,
    onOpenChange: void 0
  });
}
function m() {
  return {
    open: !1,
    openProp: void 0,
    mounted: !1,
    transitionStatus: void 0,
    floatingRootContext: s(),
    floatingId: void 0,
    triggerCount: 0,
    preventUnmountingOnClose: !1,
    payload: void 0,
    activeTriggerId: null,
    activeTriggerElement: null,
    triggerIdProp: void 0,
    popupElement: null,
    positionerElement: null,
    activeTriggerProps: r,
    inactiveTriggerProps: r,
    popupProps: r
  };
}
function f(e, o, u = !1) {
  return new l({
    open: !1,
    transitionStatus: void 0,
    floatingElement: null,
    referenceElement: null,
    triggerElements: e,
    floatingId: o,
    syncOnly: !0,
    nested: u,
    onOpenChange: void 0
  });
}
var t = n((e) => e.triggerIdProp ?? e.activeTriggerId), i = n((e) => e.openProp ?? e.open), p = n((e) => (e.popupElement?.id ?? e.floatingId) || void 0);
function g(e, o) {
  return o !== void 0 && i(e) && t(e) === o;
}
function d(e, o) {
  return g(e, o) ? !0 : o !== void 0 && i(e) && t(e) == null && e.triggerCount === 1;
}
var P = {
  open: i,
  mounted: n((e) => e.mounted),
  transitionStatus: n((e) => e.transitionStatus),
  floatingRootContext: n((e) => e.floatingRootContext),
  triggerCount: n((e) => e.triggerCount),
  preventUnmountingOnClose: n((e) => e.preventUnmountingOnClose),
  payload: n((e) => e.payload),
  activeTriggerId: t,
  activeTriggerElement: n((e) => e.mounted ? e.activeTriggerElement : null),
  popupId: p,
  isTriggerActive: n((e, o) => o !== void 0 && t(e) === o),
  isOpenedByTrigger: n((e, o) => g(e, o)),
  isMountedByTrigger: n((e, o) => o !== void 0 && t(e) === o && e.mounted),
  triggerProps: n((e, o) => o ? e.activeTriggerProps : e.inactiveTriggerProps),
  triggerPopupId: n((e, o) => d(e, o) ? p(e) : void 0),
  popupProps: n((e) => e.popupProps),
  popupElement: n((e) => e.popupElement),
  positionerElement: n((e) => e.positionerElement)
};
export {
  f as n,
  P as r,
  m as t
};

//# sourceMappingURL=store.js.map