import { n as l, t as u } from "./useIsoLayoutEffect.js";
import { d as g } from "./useRenderElement.js";
import { r as D } from "./useCompositeListItem.js";
import * as f from "react";
import { jsx as P } from "react/jsx-runtime";
function k(N) {
  const { children: O, elementsRef: t, labelsRef: n, onMapChange: _ } = N, C = l(_), h = f.useRef(0), p = g(S).current, a = g(R).current, [m, M] = f.useState(0), c = f.useRef(m), E = l((e, o) => {
    a.set(e, o ?? null), c.current += 1, M(c.current);
  }), I = l((e) => {
    a.delete(e), c.current += 1, M(c.current);
  }), r = f.useMemo(() => {
    const e = /* @__PURE__ */ new Map();
    return Array.from(a.keys()).filter((o) => o.isConnected).sort(v).forEach((o, s) => {
      const d = a.get(o) ?? {};
      e.set(o, {
        ...d,
        index: s
      });
    }), e;
  }, [a, m]);
  u(() => {
    if (typeof MutationObserver != "function" || r.size === 0) return;
    const e = new MutationObserver((o) => {
      const s = /* @__PURE__ */ new Set(), d = (i) => s.has(i) ? s.delete(i) : s.add(i);
      o.forEach((i) => {
        i.removedNodes.forEach(d), i.addedNodes.forEach(d);
      }), s.size === 0 && (c.current += 1, M(c.current));
    });
    return r.forEach((o, s) => {
      s.parentElement && e.observe(s.parentElement, { childList: !0 });
    }), () => {
      e.disconnect();
    };
  }, [r]), u(() => {
    c.current === m && (t.current.length !== r.size && (t.current.length = r.size), n && n.current.length !== r.size && (n.current.length = r.size), h.current = r.size), C(r);
  }, [
    C,
    r,
    t,
    n,
    m
  ]), u(() => () => {
    t.current = [];
  }, [t]), u(() => () => {
    n && (n.current = []);
  }, [n]);
  const T = l((e) => (p.add(e), () => {
    p.delete(e);
  }));
  u(() => {
    p.forEach((e) => e(r));
  }, [p, r]);
  const b = f.useMemo(() => ({
    register: E,
    unregister: I,
    subscribeMapChange: T,
    elementsRef: t,
    labelsRef: n,
    nextIndexRef: h
  }), [
    E,
    I,
    T,
    t,
    n,
    h
  ]);
  return /* @__PURE__ */ P(D.Provider, {
    value: b,
    children: O
  });
}
function R() {
  return /* @__PURE__ */ new Map();
}
function S() {
  return /* @__PURE__ */ new Set();
}
function v(N, O) {
  const t = N.compareDocumentPosition(O);
  return t & Node.DOCUMENT_POSITION_FOLLOWING || t & Node.DOCUMENT_POSITION_CONTAINED_BY ? -1 : t & Node.DOCUMENT_POSITION_PRECEDING || t & Node.DOCUMENT_POSITION_CONTAINS ? 1 : 0;
}
export {
  k as t
};

//# sourceMappingURL=CompositeList.js.map