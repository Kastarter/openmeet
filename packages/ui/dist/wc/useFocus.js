import { a as O } from "./rolldown-runtime.js";
import { i as S } from "./vendor/react.js";
import { d as v, f as _, l as x } from "./floating-ui.utils.dom.js";
import { I as A, J as B } from "./popupStateMapping.js";
import { t as k } from "./owner.js";
import { t as b } from "./addEventListener.js";
import { n as I } from "./useTimeout.js";
import { L as K } from "./composite.js";
import { n as P } from "./engine.js";
import { n as M, r as V, t as C } from "./shadowDom.js";
import { a as D, c as q, s as G } from "./element.js";
import { C as y, t as w } from "./createBaseUIEventDetails.js";
var c = /* @__PURE__ */ O(S(), 1), F = K && P;
function re(l, L = {}) {
  const { enabled: u = !0, delay: m } = L, e = "rootStore" in l ? l.rootStore : l, { events: g, dataRef: h } = e.context, i = c.useRef(!1), d = c.useRef(null), p = c.useRef(!0), E = I();
  c.useEffect(() => {
    const o = e.select("domReferenceElement");
    if (!u) return;
    const t = x(o);
    function r() {
      const n = e.select("domReferenceElement");
      !e.select("open") && _(n) && n === C(k(n)) && (i.current = !0);
    }
    function s() {
      p.current = !0;
    }
    function f() {
      p.current = !1;
    }
    return B(b(t, "blur", r), F && b(t, "keydown", s, !0), F && b(t, "pointerdown", f, !0));
  }, [e, u]), c.useEffect(() => {
    if (!u) return;
    function o(t) {
      if (t.reason === "trigger-press" || t.reason === "escape-key") {
        const r = e.select("domReferenceElement");
        v(r) && (d.current = r, i.current = !0);
      }
    }
    return g.on("openchange", o), () => {
      g.off("openchange", o);
    };
  }, [
    g,
    u,
    e
  ]);
  const T = c.useMemo(() => {
    function o() {
      i.current = !1, d.current = null;
    }
    return {
      onMouseLeave() {
        o();
      },
      onFocus(t) {
        const r = t.currentTarget;
        if (i.current) {
          if (d.current === r) return;
          o();
        }
        const s = V(t.nativeEvent);
        if (v(s)) {
          if (F && !t.relatedTarget) {
            if (!p.current && !G(s)) return;
          } else if (!q(s)) return;
        }
        const f = D(t.relatedTarget, e.context.triggerElements), { nativeEvent: n, currentTarget: a } = t, R = typeof m == "function" ? m() : m;
        if (e.select("open") && f || R === 0 || R === void 0) {
          e.setOpen(!0, w(y, n, a));
          return;
        }
        E.start(R, () => {
          i.current || e.setOpen(!0, w(y, n, a));
        });
      },
      onBlur(t) {
        o();
        const r = t.relatedTarget, s = t.nativeEvent, f = v(r) && r.hasAttribute(A("focus-guard")) && r.getAttribute("data-type") === "outside";
        E.start(0, () => {
          const n = e.select("domReferenceElement"), a = C(k(n));
          !r && a === n || M(h.current.floatingContext?.refs.floating.current, a) || M(n, a) || f || D(r ?? a, e.context.triggerElements) || e.setOpen(!1, w(y, s));
        });
      }
    };
  }, [
    h,
    m,
    e,
    E
  ]);
  return c.useMemo(() => u ? {
    reference: T,
    trigger: T
  } : {}, [u, T]);
}
export {
  re as t
};

//# sourceMappingURL=useFocus.js.map