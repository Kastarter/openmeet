import { a as I } from "./rolldown-runtime.js";
import { i as _ } from "./vendor/react.js";
import { t as b } from "./useIsoLayoutEffect.js";
var r = /* @__PURE__ */ I(_(), 1), F = /* @__PURE__ */ r.createContext({
  register: () => {
  },
  unregister: () => {
  },
  subscribeMapChange: () => () => {
  },
  elementsRef: { current: [] },
  nextIndexRef: { current: 0 }
});
function M() {
  return r.useContext(F);
}
var O = /* @__PURE__ */ (function(t) {
  return t[t.None = 0] = "None", t[t.GuessFromOrder = 1] = "GuessFromOrder", t;
})({});
function S(t = {}) {
  const { label: c, metadata: a, textRef: l, indexGuessBehavior: g, index: n } = t, { register: m, unregister: x, subscribeMapChange: C, elementsRef: d, labelsRef: i, nextIndexRef: p } = M(), f = r.useRef(-1), [u, R] = r.useState(n ?? (g === O.GuessFromOrder ? () => {
    if (f.current === -1) {
      const e = p.current;
      p.current += 1, f.current = e;
    }
    return f.current;
  } : -1)), s = r.useRef(null), L = r.useCallback((e) => {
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
    if (n != null) return;
    const e = s.current;
    if (e)
      return m(e, a), () => {
        x(e);
      };
  }, [
    n,
    m,
    x,
    a
  ]), b(() => {
    if (n == null)
      return C((e) => {
        const o = s.current ? e.get(s.current)?.index : null;
        o != null && R(o);
      });
  }, [
    n,
    C,
    R
  ]), {
    ref: L,
    index: u
  };
}
export {
  S as n,
  F as r,
  O as t
};

//# sourceMappingURL=useCompositeListItem.js.map