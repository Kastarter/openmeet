import { a as v } from "./rolldown-runtime.js";
import { i as _, r as h } from "./vendor/react.js";
import { n as S, t as m } from "./useIsoLayoutEffect.js";
import { n as b, t as f } from "./useAnimationFrame.js";
var d = /* @__PURE__ */ v(_(), 1), O = /* @__PURE__ */ v(h(), 1);
function p(t) {
  return t == null ? t : "current" in t ? t.current : t;
}
function T(t, s = !1, a = !1) {
  const [e, i] = d.useState(t && s ? "idle" : void 0), [r, o] = d.useState(t);
  return t && !r && (o(!0), i("starting")), !t && r && e !== "ending" && !a && i("ending"), !t && !r && e === "ending" && i(void 0), m(() => {
    if (!t && r && e !== "ending" && a) {
      const n = f.request(() => {
        i("ending");
      });
      return () => {
        f.cancel(n);
      };
    }
  }, [
    t,
    r,
    e,
    a
  ]), m(() => {
    if (!t || s) return;
    const n = f.request(() => {
      i(void 0);
    });
    return () => {
      f.cancel(n);
    };
  }, [s, t]), m(() => {
    if (!t || !s) return;
    t && r && e !== "idle" && i("starting");
    const n = f.request(() => {
      i("idle");
    });
    return () => {
      f.cancel(n);
    };
  }, [
    s,
    t,
    r,
    e
  ]), {
    mounted: r,
    setMounted: o,
    transitionStatus: e
  };
}
var g = /* @__PURE__ */ (function(t) {
  return t.startingStyle = "data-starting-style", t.endingStyle = "data-ending-style", t;
})({}), y = { [g.startingStyle]: "" }, C = { [g.endingStyle]: "" }, I = { transitionStatus(t) {
  return t === "starting" ? y : t === "ending" ? C : null;
} };
function q(t, s = !1, a = !0) {
  const e = b();
  return S((i, r = null) => {
    e.cancel();
    const o = p(t);
    if (o == null) return;
    const n = o, A = () => {
      O.flushSync(i);
    };
    if (typeof n.getAnimations != "function" || globalThis.BASE_UI_ANIMATIONS_DISABLED) {
      i();
      return;
    }
    function l() {
      Promise.all(n.getAnimations().map((u) => u.finished)).then(() => {
        r?.aborted || A();
      }).catch(() => {
        if (a) {
          r?.aborted || A();
          return;
        }
        const u = n.getAnimations();
        !r?.aborted && u.length > 0 && u.some((c) => c.pending || c.playState !== "finished") && l();
      });
    }
    if (s) {
      const u = g.startingStyle;
      if (!n.hasAttribute(u)) {
        e.request(l);
        return;
      }
      const c = new MutationObserver(() => {
        n.hasAttribute(u) || (c.disconnect(), l());
      });
      c.observe(n, {
        attributes: !0,
        attributeFilter: [u]
      }), r?.addEventListener("abort", () => c.disconnect(), { once: !0 });
      return;
    }
    e.request(l);
  });
}
function L(t) {
  const { enabled: s = !0, open: a, ref: e, onComplete: i } = t, r = S(i), o = q(e, a, !1);
  d.useEffect(() => {
    if (!s) return;
    const n = new AbortController();
    return o(r, n.signal), () => {
      n.abort();
    };
  }, [
    s,
    a,
    r,
    o
  ]);
}
export {
  T as a,
  I as i,
  q as n,
  p as o,
  g as r,
  L as t
};

//# sourceMappingURL=useOpenChangeComplete.js.map