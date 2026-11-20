import { d as b, f as O, l as x } from "./floating-ui.utils.dom.js";
import { I as A, J as B } from "./popupStateMapping.js";
import { t as k } from "./owner.js";
import { t as v } from "./addEventListener.js";
import { n as S } from "./useTimeout.js";
import { L as I } from "./composite.js";
import { n as K } from "./engine.js";
import { n as M, r as P, t as C } from "./shadowDom.js";
import { a as D, c as V, s as G } from "./element.js";
import { C as y, t as w } from "./createBaseUIEventDetails.js";
import * as a from "react";
var F = I && K;
function Z(m, L = {}) {
  const { enabled: u = !0, delay: l } = L, e = "rootStore" in m ? m.rootStore : m, { events: g, dataRef: h } = e.context, i = a.useRef(!1), d = a.useRef(null), p = a.useRef(!0), E = S();
  a.useEffect(() => {
    const o = e.select("domReferenceElement");
    if (!u) return;
    const t = x(o);
    function r() {
      const n = e.select("domReferenceElement");
      !e.select("open") && O(n) && n === C(k(n)) && (i.current = !0);
    }
    function s() {
      p.current = !0;
    }
    function f() {
      p.current = !1;
    }
    return B(v(t, "blur", r), F && v(t, "keydown", s, !0), F && v(t, "pointerdown", f, !0));
  }, [e, u]), a.useEffect(() => {
    if (!u) return;
    function o(t) {
      if (t.reason === "trigger-press" || t.reason === "escape-key") {
        const r = e.select("domReferenceElement");
        b(r) && (d.current = r, i.current = !0);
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
  const R = a.useMemo(() => {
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
        const s = P(t.nativeEvent);
        if (b(s)) {
          if (F && !t.relatedTarget) {
            if (!p.current && !G(s)) return;
          } else if (!V(s)) return;
        }
        const f = D(t.relatedTarget, e.context.triggerElements), { nativeEvent: n, currentTarget: c } = t, T = typeof l == "function" ? l() : l;
        if (e.select("open") && f || T === 0 || T === void 0) {
          e.setOpen(!0, w(y, n, c));
          return;
        }
        E.start(T, () => {
          i.current || e.setOpen(!0, w(y, n, c));
        });
      },
      onBlur(t) {
        o();
        const r = t.relatedTarget, s = t.nativeEvent, f = b(r) && r.hasAttribute(A("focus-guard")) && r.getAttribute("data-type") === "outside";
        E.start(0, () => {
          const n = e.select("domReferenceElement"), c = C(k(n));
          !r && c === n || M(h.current.floatingContext?.refs.floating.current, c) || M(n, c) || f || D(r ?? c, e.context.triggerElements) || e.setOpen(!1, w(y, s));
        });
      }
    };
  }, [
    h,
    l,
    e,
    E
  ]);
  return a.useMemo(() => u ? {
    reference: R,
    trigger: R
  } : {}, [u, R]);
}
export {
  Z as t
};

//# sourceMappingURL=useFocus.js.map