import { a as b } from "./rolldown-runtime.js";
import { i as v, t as D } from "./vendor/react.js";
import { n as l, t as u } from "./useIsoLayoutEffect.js";
import { d as T } from "./useRenderElement.js";
import { r as P } from "./useCompositeListItem.js";
var f = /* @__PURE__ */ b(v(), 1), x = D();
function A(N) {
  const { children: M, elementsRef: t, labelsRef: n, onMapChange: g } = N, _ = l(g), O = f.useRef(0), m = T(z).current, a = T(R).current, [p, h] = f.useState(0), i = f.useRef(p), E = l((e, o) => {
    a.set(e, o ?? null), i.current += 1, h(i.current);
  }), C = l((e) => {
    a.delete(e), i.current += 1, h(i.current);
  }), r = f.useMemo(() => {
    const e = /* @__PURE__ */ new Map();
    return Array.from(a.keys()).filter((o) => o.isConnected).sort(L).forEach((o, s) => {
      const d = a.get(o) ?? {};
      e.set(o, {
        ...d,
        index: s
      });
    }), e;
  }, [a, p]);
  u(() => {
    if (typeof MutationObserver != "function" || r.size === 0) return;
    const e = new MutationObserver((o) => {
      const s = /* @__PURE__ */ new Set(), d = (c) => s.has(c) ? s.delete(c) : s.add(c);
      o.forEach((c) => {
        c.removedNodes.forEach(d), c.addedNodes.forEach(d);
      }), s.size === 0 && (i.current += 1, h(i.current));
    });
    return r.forEach((o, s) => {
      s.parentElement && e.observe(s.parentElement, { childList: !0 });
    }), () => {
      e.disconnect();
    };
  }, [r]), u(() => {
    i.current === p && (t.current.length !== r.size && (t.current.length = r.size), n && n.current.length !== r.size && (n.current.length = r.size), O.current = r.size), _(r);
  }, [
    _,
    r,
    t,
    n,
    p
  ]), u(() => () => {
    t.current = [];
  }, [t]), u(() => () => {
    n && (n.current = []);
  }, [n]);
  const I = l((e) => (m.add(e), () => {
    m.delete(e);
  }));
  u(() => {
    m.forEach((e) => e(r));
  }, [m, r]);
  const S = f.useMemo(() => ({
    register: E,
    unregister: C,
    subscribeMapChange: I,
    elementsRef: t,
    labelsRef: n,
    nextIndexRef: O
  }), [
    E,
    C,
    I,
    t,
    n,
    O
  ]);
  return /* @__PURE__ */ (0, x.jsx)(P.Provider, {
    value: S,
    children: M
  });
}
function R() {
  return /* @__PURE__ */ new Map();
}
function z() {
  return /* @__PURE__ */ new Set();
}
function L(N, M) {
  const t = N.compareDocumentPosition(M);
  return t & Node.DOCUMENT_POSITION_FOLLOWING || t & Node.DOCUMENT_POSITION_CONTAINED_BY ? -1 : t & Node.DOCUMENT_POSITION_PRECEDING || t & Node.DOCUMENT_POSITION_CONTAINS ? 1 : 0;
}
export {
  A as t
};

//# sourceMappingURL=CompositeList.js.map