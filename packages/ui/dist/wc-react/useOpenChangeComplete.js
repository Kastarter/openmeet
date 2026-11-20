import { n as S, t as m } from "./useIsoLayoutEffect.js";
import { n as h, t as f } from "./useAnimationFrame.js";
import * as d from "react";
import * as v from "react-dom";
function b(t) {
  return t == null ? t : "current" in t ? t.current : t;
}
function F(t, s = !1, a = !1) {
  const [r, i] = d.useState(t && s ? "idle" : void 0), [n, o] = d.useState(t);
  return t && !n && (o(!0), i("starting")), !t && n && r !== "ending" && !a && i("ending"), !t && !n && r === "ending" && i(void 0), m(() => {
    if (!t && n && r !== "ending" && a) {
      const e = f.request(() => {
        i("ending");
      });
      return () => {
        f.cancel(e);
      };
    }
  }, [
    t,
    n,
    r,
    a
  ]), m(() => {
    if (!t || s) return;
    const e = f.request(() => {
      i(void 0);
    });
    return () => {
      f.cancel(e);
    };
  }, [s, t]), m(() => {
    if (!t || !s) return;
    t && n && r !== "idle" && i("starting");
    const e = f.request(() => {
      i("idle");
    });
    return () => {
      f.cancel(e);
    };
  }, [
    s,
    t,
    n,
    r
  ]), {
    mounted: n,
    setMounted: o,
    transitionStatus: r
  };
}
var g = /* @__PURE__ */ (function(t) {
  return t.startingStyle = "data-starting-style", t.endingStyle = "data-ending-style", t;
})({}), O = { [g.startingStyle]: "" }, y = { [g.endingStyle]: "" }, M = { transitionStatus(t) {
  return t === "starting" ? O : t === "ending" ? y : null;
} };
function C(t, s = !1, a = !0) {
  const r = h();
  return S((i, n = null) => {
    r.cancel();
    const o = b(t);
    if (o == null) return;
    const e = o, A = () => {
      v.flushSync(i);
    };
    if (typeof e.getAnimations != "function" || globalThis.BASE_UI_ANIMATIONS_DISABLED) {
      i();
      return;
    }
    function l() {
      Promise.all(e.getAnimations().map((u) => u.finished)).then(() => {
        n?.aborted || A();
      }).catch(() => {
        if (a) {
          n?.aborted || A();
          return;
        }
        const u = e.getAnimations();
        !n?.aborted && u.length > 0 && u.some((c) => c.pending || c.playState !== "finished") && l();
      });
    }
    if (s) {
      const u = g.startingStyle;
      if (!e.hasAttribute(u)) {
        r.request(l);
        return;
      }
      const c = new MutationObserver(() => {
        e.hasAttribute(u) || (c.disconnect(), l());
      });
      c.observe(e, {
        attributes: !0,
        attributeFilter: [u]
      }), n?.addEventListener("abort", () => c.disconnect(), { once: !0 });
      return;
    }
    r.request(l);
  });
}
function N(t) {
  const { enabled: s = !0, open: a, ref: r, onComplete: i } = t, n = S(i), o = C(r, a, !1);
  d.useEffect(() => {
    if (!s) return;
    const e = new AbortController();
    return o(n, e.signal), () => {
      e.abort();
    };
  }, [
    s,
    a,
    n,
    o
  ]);
}
export {
  F as a,
  M as i,
  C as n,
  b as o,
  g as r,
  N as t
};

//# sourceMappingURL=useOpenChangeComplete.js.map