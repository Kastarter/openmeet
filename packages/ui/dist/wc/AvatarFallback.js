import { a as R } from "./rolldown-runtime.js";
import { i as h, t as w } from "./vendor/react.js";
import { n as _, t as c } from "./useIsoLayoutEffect.js";
import { a as I, c as y, t as g } from "./useRenderElement.js";
import { n as E } from "./useTimeout.js";
import { a as N, i as P, t as j } from "./useOpenChangeComplete.js";
var s = /* @__PURE__ */ R(h(), 1), L = /* @__PURE__ */ s.createContext(void 0);
function b() {
  const n = s.useContext(L);
  if (n === void 0) throw new Error(y(13));
  return n;
}
var p = { imageLoadingStatus: () => null }, k = w(), G = /* @__PURE__ */ s.forwardRef(function(e, u) {
  const { className: f, render: m, style: o, ...l } = e, [a, t] = s.useState("idle"), r = { imageLoadingStatus: a }, i = s.useMemo(() => ({
    imageLoadingStatus: a,
    setImageLoadingStatus: t
  }), [a, t]), d = g("span", e, {
    state: r,
    ref: u,
    props: l,
    stateAttributesMapping: p
  });
  return /* @__PURE__ */ (0, k.jsx)(L.Provider, {
    value: i,
    children: d
  });
});
function O(n, { referrerPolicy: e, crossOrigin: u, sizes: f, srcSet: m }) {
  const [o, l] = s.useState("idle");
  return c(() => {
    if (!n && !m)
      return l("error"), I;
    let a = !0;
    const t = new window.Image(), r = (i) => () => {
      a && l(i);
    };
    return l("loading"), t.onload = r("loaded"), t.onerror = r("error"), e && (t.referrerPolicy = e), t.crossOrigin = u ?? null, f && (t.sizes = f), m && (t.srcset = m), n && (t.src = n), t.complete && l(t.naturalWidth > 0 ? "loaded" : "error"), () => {
      a = !1;
    };
  }, [
    n,
    m,
    f,
    u,
    e
  ]), o;
}
var q = {
  ...p,
  ...P
}, H = /* @__PURE__ */ s.forwardRef(function(e, u) {
  const { className: f, render: m, onLoadingStatusChange: o, style: l, ...a } = e, { setImageLoadingStatus: t } = b(), r = O(a.src, a), i = r === "loaded", { mounted: d, transitionStatus: C, setMounted: x } = N(i), v = s.useRef(null), S = _((A) => {
    o?.(A), t(A);
  });
  c(() => {
    r !== "idle" && S(r);
  }, [r, S]), c(() => () => t("idle"), [t]), j({
    open: i,
    ref: v,
    onComplete() {
      i || x(!1);
    }
  });
  const M = g("img", e, {
    state: {
      imageLoadingStatus: r,
      transitionStatus: C
    },
    ref: [u, v],
    props: a,
    stateAttributesMapping: q,
    enabled: d
  });
  return d ? M : null;
}), J = /* @__PURE__ */ s.forwardRef(function(e, u) {
  const { className: f, render: m, delay: o, style: l, ...a } = e, { imageLoadingStatus: t } = b(), [r, i] = s.useState(o === void 0), d = E();
  return s.useEffect(() => (o !== void 0 ? d.start(o, () => i(!0)) : i(!0), d.clear), [d, o]), g("span", e, {
    state: { imageLoadingStatus: t },
    ref: u,
    props: a,
    stateAttributesMapping: p,
    enabled: t !== "loaded" && (o === void 0 || r)
  });
});
export {
  H as n,
  G as r,
  J as t
};

//# sourceMappingURL=AvatarFallback.js.map