import { t as b } from "./useIsoLayoutEffect.js";
import * as n from "react";
var I = /* @__PURE__ */ n.createContext({
  register: () => {
  },
  unregister: () => {
  },
  subscribeMapChange: () => () => {
  },
  elementsRef: { current: [] },
  nextIndexRef: { current: 0 }
});
function F() {
  return n.useContext(I);
}
var O = /* @__PURE__ */ (function(t) {
  return t[t.None = 0] = "None", t[t.GuessFromOrder = 1] = "GuessFromOrder", t;
})({});
function N(t = {}) {
  const { label: c, metadata: a, textRef: l, indexGuessBehavior: g, index: r } = t, { register: x, unregister: m, subscribeMapChange: C, elementsRef: d, labelsRef: i, nextIndexRef: R } = F(), f = n.useRef(-1), [u, p] = n.useState(r ?? (g === O.GuessFromOrder ? () => {
    if (f.current === -1) {
      const e = R.current;
      R.current += 1, f.current = e;
    }
    return f.current;
  } : -1)), s = n.useRef(null), L = n.useCallback((e) => {
    if (s.current = e, u !== -1 && e !== null && (d.current[u] = e, i)) {
      const o = c !== void 0;
      i.current[u] = o ? c : l?.current?.textContent ?? e.textContent;
    }
  }, [
    u,
    d,
    i,
    c,
    l
  ]);
  return b(() => {
    if (r != null) return;
    const e = s.current;
    if (e)
      return x(e, a), () => {
        m(e);
      };
  }, [
    r,
    x,
    m,
    a
  ]), b(() => {
    if (r == null)
      return C((e) => {
        const o = s.current ? e.get(s.current)?.index : null;
        o != null && p(o);
      });
  }, [
    r,
    C,
    p
  ]), {
    ref: L,
    index: u
  };
}
export {
  N as n,
  I as r,
  O as t
};

//# sourceMappingURL=useCompositeListItem.js.map