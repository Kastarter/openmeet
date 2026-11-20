import * as s from "react";
import { createElement as p } from "react";
var h = {};
function I(e, t) {
  const n = s.useRef(h);
  return n.current === h && (n.current = e(t)), n;
}
function d(e, t) {
  if (e && !t) return e;
  if (!e && t) return t;
  if (e || t) return {
    ...e,
    ...t
  };
}
var v = {};
function C(e, t, n, r, u) {
  if (!n && !r && !u && !e) return y(t);
  let o = y(e);
  return t && (o = l(o, t)), n && (o = l(o, n)), r && (o = l(o, r)), u && (o = l(o, u)), o;
}
function T(e) {
  if (e.length === 0) return v;
  if (e.length === 1) return y(e[0]);
  let t = y(e[0]);
  for (let n = 1; n < e.length; n += 1) t = l(t, e[n]);
  return t;
}
function y(e) {
  return E(e) ? { ...k(e, v) } : Y(e);
}
function l(e, t) {
  return E(t) ? k(t, e) : V(e, t);
}
function Y(e) {
  const t = { ...e };
  for (const n in t) {
    const r = t[n];
    N(n, r) && (t[n] = w(r));
  }
  return t;
}
function V(e, t) {
  if (!t) return e;
  for (const n in t) {
    const r = t[n];
    switch (n) {
      case "style":
        e[n] = d(e.style, r);
        break;
      case "className":
        e[n] = R(e.className, r);
        break;
      default:
        N(n, r) ? e[n] = _(e[n], r) : e[n] = r;
    }
  }
  return e;
}
function N(e, t) {
  const n = e.charCodeAt(0), r = e.charCodeAt(1), u = e.charCodeAt(2);
  return n === 111 && r === 110 && u >= 65 && u <= 90 && (typeof t == "function" || typeof t > "u");
}
function E(e) {
  return typeof e == "function";
}
function k(e, t) {
  return E(e) ? e(t) : e ?? v;
}
function _(e, t) {
  return t ? e ? (...n) => {
    const r = n[0];
    if (O(r)) {
      const o = r;
      M(o);
      const c = t(...n);
      return o.baseUIHandlerPrevented || e?.(...n), c;
    }
    const u = t(...n);
    return e?.(...n), u;
  } : w(t) : e;
}
function w(e) {
  return e && ((...t) => {
    const n = t[0];
    return O(n) && M(n), e(...t);
  });
}
function M(e) {
  return e.preventBaseUIHandler = () => {
    e.baseUIHandlerPrevented = !0;
  }, e;
}
function R(e, t) {
  return t ? e ? t + " " + e : t : e;
}
function O(e) {
  return e != null && typeof e == "object" && "nativeEvent" in e;
}
function z(e, t) {
  return function(r, ...u) {
    const o = new URL(e);
    return o.searchParams.set("code", r.toString()), u.forEach((c) => o.searchParams.append("args[]", c)), `${t} error #${r}; visit ${o} for the full message.`;
  };
}
var B = z("https://base-ui.com/production-error", "Base UI");
function P(e, t, n, r) {
  const u = I(j).current;
  return G(u, e, t, n, r) && $(u, [
    e,
    t,
    n,
    r
  ]), u.callback;
}
function F(e) {
  const t = I(j).current;
  return W(t, e) && $(t, e), t.callback;
}
function j() {
  return {
    callback: null,
    cleanup: null,
    refs: []
  };
}
function G(e, t, n, r, u) {
  return e.refs[0] !== t || e.refs[1] !== n || e.refs[2] !== r || e.refs[3] !== u;
}
function W(e, t) {
  return e.refs.length !== t.length || e.refs.some((n, r) => n !== t[r]);
}
function $(e, t) {
  if (e.refs = t, t.every((n) => n == null)) {
    e.callback = null;
    return;
  }
  e.callback = (n) => {
    if (e.cleanup && (e.cleanup(), e.cleanup = null), n != null) {
      const r = Array(t.length).fill(null);
      for (let u = 0; u < t.length; u += 1) {
        const o = t[u];
        if (o != null)
          switch (typeof o) {
            case "function": {
              const c = o(n);
              typeof c == "function" && (r[u] = c);
              break;
            }
            case "object":
              o.current = n;
              break;
            default:
          }
      }
      e.cleanup = () => {
        for (let u = 0; u < t.length; u += 1) {
          const o = t[u];
          if (o != null)
            switch (typeof o) {
              case "function": {
                const c = r[u];
                typeof c == "function" ? c() : o(null);
                break;
              }
              case "object":
                o.current = null;
                break;
              default:
            }
        }
      };
    }
  };
}
var Z = parseInt(s.version, 10);
function D(e) {
  return Z >= e;
}
function A(e) {
  if (!/* @__PURE__ */ s.isValidElement(e)) return null;
  const t = e, n = t.props;
  return (D(19) ? n?.ref : t.ref) ?? null;
}
function ne() {
}
var re = Object.freeze([]), a = Object.freeze({});
function J(e, t) {
  const n = {};
  for (const r in e) {
    const u = e[r];
    if (t?.hasOwnProperty(r)) {
      const o = t[r](u);
      o != null && Object.assign(n, o);
      continue;
    }
    u === !0 ? n[`data-${r.toLowerCase()}`] = "" : u && (n[`data-${r.toLowerCase()}`] = u.toString());
  }
  return n;
}
function q(e, t) {
  return typeof e == "function" ? e(t) : e;
}
function x(e, t) {
  return typeof e == "function" ? e(t) : e;
}
function ue(e, t, n = {}) {
  const r = t.render, u = H(t, n);
  return n.enabled === !1 ? null : X(e, r, u, n.state ?? a);
}
function H(e, t = {}) {
  const { className: n, style: r, render: u } = e, { state: o = a, ref: c, props: b, stateAttributesMapping: S, enabled: f = !0 } = t, m = f ? q(n, o) : void 0, g = f ? x(r, o) : void 0, U = f ? J(o, S) : a, L = f && b ? K(b) : void 0, i = f ? d(U, L) ?? {} : a;
  return typeof document < "u" && (f ? Array.isArray(c) ? i.ref = F([
    i.ref,
    A(u),
    ...c
  ]) : i.ref = P(i.ref, A(u), c) : P(null, null)), f ? (m !== void 0 && (i.className = R(i.className, m)), g !== void 0 && (i.style = d(i.style, g)), i) : a;
}
function K(e) {
  return Array.isArray(e) ? T(e) : C(void 0, e);
}
var Q = /* @__PURE__ */ Symbol.for("react.lazy");
function X(e, t, n, r) {
  if (t) {
    if (typeof t == "function") return t(n, r);
    const u = C(n, t.props);
    u.ref = n.ref;
    let o = t;
    return o?.$$typeof === Q && (o = s.Children.toArray(t)[0]), /* @__PURE__ */ s.cloneElement(o, u);
  }
  if (e && typeof e == "string")
    return ee(e, n);
  throw new Error(B(8));
}
function ee(e, t) {
  return e === "button" ? /* @__PURE__ */ p("button", {
    type: "button",
    ...t,
    key: t.key
  }) : e === "img" ? /* @__PURE__ */ p("img", {
    alt: "",
    ...t,
    key: t.key
  }) : /* @__PURE__ */ s.createElement(e, t);
}
export {
  ne as a,
  B as c,
  I as d,
  a as i,
  M as l,
  x as n,
  D as o,
  re as r,
  P as s,
  ue as t,
  C as u
};

//# sourceMappingURL=useRenderElement.js.map