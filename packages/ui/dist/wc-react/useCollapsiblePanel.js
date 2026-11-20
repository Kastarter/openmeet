import { l as Q } from "./floating-ui.utils.dom.js";
import { n as I, t as H } from "./useIsoLayoutEffect.js";
import { c as X, s as ee } from "./useRenderElement.js";
import { t as te } from "./useControlled.js";
import { t as ne } from "./useValueAsRef.js";
import { t as re } from "./addEventListener.js";
import { t as L } from "./useAnimationFrame.js";
import { T as se, t as Z, v as oe } from "./createBaseUIEventDetails.js";
import { t as ie } from "./useBaseUiId.js";
import { a as ae, n as ue, r as W, t as ce } from "./useOpenChangeComplete.js";
import * as i from "react";
function Ae(e) {
  const { open: r, defaultOpen: a, onOpenChange: c, disabled: u } = e, [n, h] = te({
    controlled: r,
    default: a,
    name: "Collapsible",
    state: "open"
  }), { mounted: s, setMounted: d, transitionStatus: P } = ae(n, !0, !0), l = ie(), [m, p] = i.useState(), S = m ?? l, w = I((C) => {
    const v = !n, R = Z(se, C.nativeEvent);
    c(v, R), !R.isCanceled && h(v);
  });
  return i.useMemo(() => ({
    disabled: u,
    handleTrigger: w,
    mounted: s,
    open: n,
    panelId: S,
    setMounted: d,
    setOpen: h,
    setPanelIdState: p,
    transitionStatus: P
  }), [
    u,
    w,
    s,
    n,
    S,
    d,
    h,
    p,
    P
  ]);
}
var le = /* @__PURE__ */ i.createContext(void 0);
function Me() {
  const e = i.useContext(le);
  if (e === void 0) throw new Error(X(15));
  return e;
}
var B = (function(e) {
  return e.open = "data-open", e.closed = "data-closed", e[e.startingStyle = W.startingStyle] = "startingStyle", e[e.endingStyle = W.endingStyle] = "endingStyle", e;
})({}), fe = /* @__PURE__ */ (function(e) {
  return e.panelOpen = "data-panel-open", e;
})({}), de = { [B.open]: "" }, me = { [B.closed]: "" }, Ie = { open(e) {
  return e ? { [fe.panelOpen]: "" } : null;
} }, we = { open(e) {
  return e ? de : me;
} }, A = {
  height: void 0,
  width: void 0
};
function Ne(e) {
  const { externalRef: r, hiddenUntilFound: a, id: c, keepMounted: u, mounted: n, onOpenChange: h, open: s, setMounted: d, setOpen: P, transitionStatus: l } = e, m = i.useRef(null), p = i.useRef(null), [S, w] = i.useState(A), C = i.useRef(A), v = i.useRef(!1), R = i.useRef(s), F = i.useRef(!1), [j, N] = i.useState(!1), E = i.useRef(null), $ = ee(r, m), U = ne({
    mounted: n,
    open: s
  }), V = ue(m, !1, !1), b = !s && !n, x = j ? "idle" : l, k = s && (R.current || F.current), q = !s && n && p.current === "css-animation" && S.height === void 0 && S.width === void 0 ? C.current : S, z = a && b && p.current !== "css-animation", f = I((t, o = !0) => {
    o && (C.current = t), w(t);
  }), T = I(() => {
    E.current?.(), E.current = null;
  }), _ = I((t) => {
    T(), E.current = () => {
      E.current = null, t();
    };
  }), K = I(() => {
    s && n && p.current === "css-animation" && (F.current = !0);
  });
  H(() => {
    !j || l === "starting" || N(!1);
  }, [j, l]), i.useEffect(() => () => {
    K(), T();
  }, [K, T]), H(() => {
    const t = m.current;
    if (!t) return;
    !s && E.current && T();
    const o = pe(t, k);
    if (p.current = o, s && l === "idle" && R.current && o === "css-animation") {
      C.current = O(t);
      return;
    }
    if (s && l === "starting") {
      const D = v.current;
      if (v.current = !1, o === "none") {
        f(O(t)), N(!0);
        return;
      }
      if (o === "css-transition") {
        const g = ye(t);
        return f(O(t)), D && (_(M(t, "transition-duration", "0s")), N(!0)), g;
      }
      if (o === "css-animation") {
        if (f(O(t)), !D) {
          M(t, "animation-name", "none")();
          return;
        }
        const g = M(t, "animation-name", "none"), J = M(t, "animation-duration", "0s");
        g(), _(J), N(!0);
        return;
      }
    }
    if (!s && n && (l === "idle" || l === "starting")) {
      if (R.current = !1, F.current = !1, o === "none") {
        f(A, !1), d(!1);
        return;
      }
      f(O(t));
      return;
    }
    if (l !== "ending") return;
    if (o === "none") {
      d(!1);
      return;
    }
    const y = O(t);
    if (!((y.height ?? 0) > 0 || (y.width ?? 0) > 0)) {
      d(!1);
      return;
    }
    f(y), o === "css-animation" && M(t, "animation-name", "none")();
  }, [
    n,
    s,
    T,
    f,
    d,
    _,
    k,
    l
  ]), ce({
    enabled: s && n && x === "idle",
    open: !0,
    ref: m,
    onComplete() {
      s && f(A, !1);
    }
  }), i.useEffect(() => {
    if (s || !n || x !== "ending" || !m.current) return;
    const t = new AbortController();
    let o = -1;
    function y() {
      U.current.open || (d(!1), f(A, !1));
    }
    return o = L.request(() => {
      t.signal.aborted || V(y, t.signal);
    }), () => {
      L.cancel(o), t.abort();
    };
  }, [
    U,
    n,
    s,
    x,
    V,
    f,
    d
  ]), H(() => {
    const t = m.current;
    !t || !a || !b || t.setAttribute("hidden", "until-found");
  }, [b, a]), i.useEffect(function() {
    const o = m.current;
    if (!o) return;
    function y(D) {
      const g = Z(oe, D);
      h(!0, g), !g.isCanceled && (v.current = !0, P(!0));
    }
    return re(o, "beforematch", y);
  }, [h, P]);
  const G = u || a || n || s;
  return {
    height: q.height,
    props: {
      ...z ? { [B.startingStyle]: "" } : void 0,
      hidden: b,
      id: c
    },
    ref: $,
    shouldPreventOpenAnimation: k,
    shouldRender: G,
    transitionStatus: x,
    width: q.width
  };
}
function O(e) {
  return {
    height: e.scrollHeight,
    width: e.scrollWidth
  };
}
function pe(e, r = !1) {
  const a = Q(e).getComputedStyle(e), c = (a.animationName.split(",").map((n) => n.trim()).some((n) => n !== "" && n !== "none") || r) && Y(a.animationDuration), u = Y(a.transitionDuration);
  return c && u || u ? "css-transition" : c ? "css-animation" : "none";
}
function Y(e) {
  return e.split(",").map((r) => r.trim()).some((r) => r !== "" && Number.parseFloat(r) > 0);
}
function M(e, r, a) {
  const c = e.style.getPropertyValue(r), u = e.style.getPropertyPriority(r);
  return e.style.setProperty(r, a), () => {
    if (c === "") {
      e.style.removeProperty(r);
      return;
    }
    e.style.setProperty(r, c, u);
  };
}
function ye(e) {
  const r = {
    "justify-content": e.style.justifyContent,
    "align-items": e.style.alignItems,
    "align-content": e.style.alignContent,
    "justify-items": e.style.justifyItems
  };
  Object.keys(r).forEach((u) => {
    e.style.setProperty(u, "initial", "important");
  });
  function a() {
    Object.entries(r).forEach(([u, n]) => {
      if (n === "") {
        e.style.removeProperty(u);
        return;
      }
      e.style.setProperty(u, n);
    });
  }
  const c = L.request(a);
  return () => {
    L.cancel(c), a();
  };
}
export {
  Me as a,
  le as i,
  we as n,
  Ae as o,
  Ie as r,
  Ne as t
};

//# sourceMappingURL=useCollapsiblePanel.js.map