import { a as X } from "./rolldown-runtime.js";
import { i as $ } from "./vendor/react.js";
import { l as ee } from "./floating-ui.utils.dom.js";
import { n as I, t as H } from "./useIsoLayoutEffect.js";
import { c as te, s as ne } from "./useRenderElement.js";
import { t as re } from "./useControlled.js";
import { t as se } from "./useValueAsRef.js";
import { t as oe } from "./addEventListener.js";
import { t as L } from "./useAnimationFrame.js";
import { T as ie, t as Z, v as ae } from "./createBaseUIEventDetails.js";
import { t as ue } from "./useBaseUiId.js";
import { a as ce, n as le, r as W, t as fe } from "./useOpenChangeComplete.js";
var i = /* @__PURE__ */ X($(), 1);
function Ne(e) {
  const { open: r, defaultOpen: a, onOpenChange: c, disabled: u } = e, [n, h] = re({
    controlled: r,
    default: a,
    name: "Collapsible",
    state: "open"
  }), { mounted: s, setMounted: d, transitionStatus: P } = ce(n, !0, !0), l = ue(), [m, p] = i.useState(), S = m ?? l, w = I((C) => {
    const v = !n, R = Z(ie, C.nativeEvent);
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
var de = /* @__PURE__ */ i.createContext(void 0);
function be() {
  const e = i.useContext(de);
  if (e === void 0) throw new Error(te(15));
  return e;
}
var q = (function(e) {
  return e.open = "data-open", e.closed = "data-closed", e[e.startingStyle = W.startingStyle] = "startingStyle", e[e.endingStyle = W.endingStyle] = "endingStyle", e;
})({}), me = /* @__PURE__ */ (function(e) {
  return e.panelOpen = "data-panel-open", e;
})({}), pe = { [q.open]: "" }, ye = { [q.closed]: "" }, xe = { open(e) {
  return e ? { [me.panelOpen]: "" } : null;
} }, De = { open(e) {
  return e ? pe : ye;
} }, T = {
  height: void 0,
  width: void 0
};
function Le(e) {
  const { externalRef: r, hiddenUntilFound: a, id: c, keepMounted: u, mounted: n, onOpenChange: h, open: s, setMounted: d, setOpen: P, transitionStatus: l } = e, m = i.useRef(null), p = i.useRef(null), [S, w] = i.useState(T), C = i.useRef(T), v = i.useRef(!1), R = i.useRef(s), _ = i.useRef(!1), [F, N] = i.useState(!1), E = i.useRef(null), z = ne(r, m), B = se({
    mounted: n,
    open: s
  }), U = le(m, !1, !1), b = !s && !n, x = F ? "idle" : l, j = s && (R.current || _.current), V = !s && n && p.current === "css-animation" && S.height === void 0 && S.width === void 0 ? C.current : S, G = a && b && p.current !== "css-animation", f = I((t, o = !0) => {
    o && (C.current = t), w(t);
  }), M = I(() => {
    E.current?.(), E.current = null;
  }), k = I((t) => {
    M(), E.current = () => {
      E.current = null, t();
    };
  }), K = I(() => {
    s && n && p.current === "css-animation" && (_.current = !0);
  });
  H(() => {
    !F || l === "starting" || N(!1);
  }, [F, l]), i.useEffect(() => () => {
    K(), M();
  }, [K, M]), H(() => {
    const t = m.current;
    if (!t) return;
    !s && E.current && M();
    const o = ge(t, j);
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
        const g = he(t);
        return f(O(t)), D && (k(A(t, "transition-duration", "0s")), N(!0)), g;
      }
      if (o === "css-animation") {
        if (f(O(t)), !D) {
          A(t, "animation-name", "none")();
          return;
        }
        const g = A(t, "animation-name", "none"), Q = A(t, "animation-duration", "0s");
        g(), k(Q), N(!0);
        return;
      }
    }
    if (!s && n && (l === "idle" || l === "starting")) {
      if (R.current = !1, _.current = !1, o === "none") {
        f(T, !1), d(!1);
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
    f(y), o === "css-animation" && A(t, "animation-name", "none")();
  }, [
    n,
    s,
    M,
    f,
    d,
    k,
    j,
    l
  ]), fe({
    enabled: s && n && x === "idle",
    open: !0,
    ref: m,
    onComplete() {
      s && f(T, !1);
    }
  }), i.useEffect(() => {
    if (s || !n || x !== "ending" || !m.current) return;
    const t = new AbortController();
    let o = -1;
    function y() {
      B.current.open || (d(!1), f(T, !1));
    }
    return o = L.request(() => {
      t.signal.aborted || U(y, t.signal);
    }), () => {
      L.cancel(o), t.abort();
    };
  }, [
    B,
    n,
    s,
    x,
    U,
    f,
    d
  ]), H(() => {
    const t = m.current;
    !t || !a || !b || t.setAttribute("hidden", "until-found");
  }, [b, a]), i.useEffect(function() {
    const o = m.current;
    if (!o) return;
    function y(D) {
      const g = Z(ae, D);
      h(!0, g), !g.isCanceled && (v.current = !0, P(!0));
    }
    return oe(o, "beforematch", y);
  }, [h, P]);
  const J = u || a || n || s;
  return {
    height: V.height,
    props: {
      ...G ? { [q.startingStyle]: "" } : void 0,
      hidden: b,
      id: c
    },
    ref: z,
    shouldPreventOpenAnimation: j,
    shouldRender: J,
    transitionStatus: x,
    width: V.width
  };
}
function O(e) {
  return {
    height: e.scrollHeight,
    width: e.scrollWidth
  };
}
function ge(e, r = !1) {
  const a = ee(e).getComputedStyle(e), c = (a.animationName.split(",").map((n) => n.trim()).some((n) => n !== "" && n !== "none") || r) && Y(a.animationDuration), u = Y(a.transitionDuration);
  return c && u || u ? "css-transition" : c ? "css-animation" : "none";
}
function Y(e) {
  return e.split(",").map((r) => r.trim()).some((r) => r !== "" && Number.parseFloat(r) > 0);
}
function A(e, r, a) {
  const c = e.style.getPropertyValue(r), u = e.style.getPropertyPriority(r);
  return e.style.setProperty(r, a), () => {
    if (c === "") {
      e.style.removeProperty(r);
      return;
    }
    e.style.setProperty(r, c, u);
  };
}
function he(e) {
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
  be as a,
  de as i,
  De as n,
  Ne as o,
  xe as r,
  Le as t
};

//# sourceMappingURL=useCollapsiblePanel.js.map