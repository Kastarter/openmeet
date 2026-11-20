import { n as h, t as g } from "./useIsoLayoutEffect.js";
import { a as w, c as x, t as c } from "./useRenderElement.js";
import { n as I } from "./useTimeout.js";
import { a as y, i as E, t as N } from "./useOpenChangeComplete.js";
import * as o from "react";
import { jsx as P } from "react/jsx-runtime";
var L = /* @__PURE__ */ o.createContext(void 0);
function b() {
  const s = o.useContext(L);
  if (s === void 0) throw new Error(x(13));
  return s;
}
var p = { imageLoadingStatus: () => null }, W = /* @__PURE__ */ o.forwardRef(function(e, u) {
  const { className: m, render: f, style: r, ...l } = e, [a, t] = o.useState("idle"), n = { imageLoadingStatus: a }, i = o.useMemo(() => ({
    imageLoadingStatus: a,
    setImageLoadingStatus: t
  }), [a, t]), d = c("span", e, {
    state: n,
    ref: u,
    props: l,
    stateAttributesMapping: p
  });
  return /* @__PURE__ */ P(L.Provider, {
    value: i,
    children: d
  });
});
function k(s, { referrerPolicy: e, crossOrigin: u, sizes: m, srcSet: f }) {
  const [r, l] = o.useState("idle");
  return g(() => {
    if (!s && !f)
      return l("error"), w;
    let a = !0;
    const t = new window.Image(), n = (i) => () => {
      a && l(i);
    };
    return l("loading"), t.onload = n("loaded"), t.onerror = n("error"), e && (t.referrerPolicy = e), t.crossOrigin = u ?? null, m && (t.sizes = m), f && (t.srcset = f), s && (t.src = s), t.complete && l(t.naturalWidth > 0 ? "loaded" : "error"), () => {
      a = !1;
    };
  }, [
    s,
    f,
    m,
    u,
    e
  ]), r;
}
var O = {
  ...p,
  ...E
}, $ = /* @__PURE__ */ o.forwardRef(function(e, u) {
  const { className: m, render: f, onLoadingStatusChange: r, style: l, ...a } = e, { setImageLoadingStatus: t } = b(), n = k(a.src, a), i = n === "loaded", { mounted: d, transitionStatus: C, setMounted: R } = y(i), v = o.useRef(null), S = h((A) => {
    r?.(A), t(A);
  });
  g(() => {
    n !== "idle" && S(n);
  }, [n, S]), g(() => () => t("idle"), [t]), N({
    open: i,
    ref: v,
    onComplete() {
      i || R(!1);
    }
  });
  const M = c("img", e, {
    state: {
      imageLoadingStatus: n,
      transitionStatus: C
    },
    ref: [u, v],
    props: a,
    stateAttributesMapping: O,
    enabled: d
  });
  return d ? M : null;
}), q = /* @__PURE__ */ o.forwardRef(function(e, u) {
  const { className: m, render: f, delay: r, style: l, ...a } = e, { imageLoadingStatus: t } = b(), [n, i] = o.useState(r === void 0), d = I();
  return o.useEffect(() => (r !== void 0 ? d.start(r, () => i(!0)) : i(!0), d.clear), [d, r]), c("span", e, {
    state: { imageLoadingStatus: t },
    ref: u,
    props: a,
    stateAttributesMapping: p,
    enabled: t !== "loaded" && (r === void 0 || n)
  });
});
export {
  $ as n,
  W as r,
  q as t
};

//# sourceMappingURL=AvatarFallback.js.map