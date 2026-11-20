import { $ as fn, A as je, B as q, C as Fe, D as $e, E as Hn, F as Tn, G as Pn, H as Be, I as Jn, J as sn, K as Ge, L as W, M as D, N as dn, O as cn, P as Zn, Q as Y, R as ln, S as Qn, T as De, U as Ye, V as zn, W as Ue, X as N, Y as x, Z as $, _ as Ve, a as R, b as qe, c as We, d as ne, et as Ke, f as I, g as hn, h as Nn, i as L, j as Xe, k as He, l as Je, m as Ze, n as K, nt as ee, o as c, p as Qe, q as ze, r as y, s as re, t as O, tt as Ln, u as te, v as nr, w as ie, x as ae, y as oe, z as er } from "./graph.js";
var rr = /\s/;
function tr(n) {
  for (var e = n.length; e-- && rr.test(n.charAt(e)); ) ;
  return e;
}
var ir = /^\s+/;
function ar(n) {
  return n && n.slice(0, tr(n) + 1).replace(ir, "");
}
var _n = NaN, or = /^[-+]0x[0-9a-f]+$/i, ur = /^0b[01]+$/i, fr = /^0o[0-7]+$/i, sr = parseInt;
function dr(n) {
  if (typeof n == "number") return n;
  if (Y(n)) return _n;
  if (x(n)) {
    var e = typeof n.valueOf == "function" ? n.valueOf() : n;
    n = x(e) ? e + "" : e;
  }
  if (typeof n != "string") return n === 0 ? n : +n;
  n = ar(n);
  var r = ur.test(n);
  return r || fr.test(n) ? sr(n.slice(2), r ? 2 : 8) : or.test(n) ? _n : +n;
}
var In = 1 / 0, cr = 17976931348623157e292;
function B(n) {
  return n ? (n = dr(n), n === In || n === -In ? (n < 0 ? -1 : 1) * cr : n === n ? n : 0) : n === 0 ? n : 0;
}
function lr(n) {
  var e = B(n), r = e % 1;
  return e === e ? r ? e - r : e : 0;
}
var Cn = Object.create, hr = /* @__PURE__ */ (function() {
  function n() {
  }
  return function(e) {
    if (!x(e)) return {};
    if (Cn) return Cn(e);
    n.prototype = e;
    var r = new n();
    return n.prototype = void 0, r;
  };
})();
function ue(n, e) {
  var r = -1, t = n.length;
  for (e || (e = Array(t)); ++r < t; ) e[r] = n[r];
  return e;
}
function X(n, e, r) {
  e == "__proto__" && Pn ? Pn(n, e, {
    configurable: !0,
    enumerable: !0,
    value: r,
    writable: !0
  }) : n[e] = r;
}
var vr = Object.prototype.hasOwnProperty;
function H(n, e, r) {
  var t = n[e];
  (!(vr.call(n, e) && q(t, r)) || r === void 0 && !(e in n)) && X(n, e, r);
}
function j(n, e, r, t) {
  var i = !r;
  r || (r = {});
  for (var o = -1, a = e.length; ++o < a; ) {
    var u = e[o], f = t ? t(r[u], n[u], u, r, n) : void 0;
    f === void 0 && (f = n[u]), i ? X(r, u, f) : H(r, u, f);
  }
  return r;
}
function S(n, e, r) {
  if (!x(r)) return !1;
  var t = typeof e;
  return (t == "number" ? W(r) && zn(e, r.length) : t == "string" && e in r) ? q(r[e], n) : !1;
}
function pr(n) {
  return ln(function(e, r) {
    var t = -1, i = r.length, o = i > 1 ? r[i - 1] : void 0, a = i > 2 ? r[2] : void 0;
    for (o = n.length > 3 && typeof o == "function" ? (i--, o) : void 0, a && S(r[0], r[1], a) && (o = i < 3 ? void 0 : o, i = 1), e = Object(e); ++t < i; ) {
      var u = r[t];
      u && n(e, u, t, o);
    }
    return e;
  });
}
function br(n) {
  var e = [];
  if (n != null) for (var r in Object(n)) e.push(r);
  return e;
}
var wr = Object.prototype.hasOwnProperty;
function gr(n) {
  if (!x(n)) return br(n);
  var e = Jn(n), r = [];
  for (var t in n) t == "constructor" && (e || !wr.call(n, t)) || r.push(t);
  return r;
}
function T(n) {
  return W(n) ? je(n, !0) : gr(n);
}
function C(n) {
  return n != null && n.length ? Qn(n, 1) : [];
}
function mr(n) {
  return Ue(er(n, void 0, C), n + "");
}
var vn = He(Object.getPrototypeOf, Object), yr = "[object Object]", xr = Function.prototype, Or = Object.prototype, fe = xr.toString, Er = Or.hasOwnProperty, Tr = fe.call(Object);
function Pr(n) {
  if (!fn(n) || Ke(n) != yr) return !1;
  var e = vn(n);
  if (e === null) return !0;
  var r = Er.call(e, "constructor") && e.constructor;
  return typeof r == "function" && r instanceof r && fe.call(r) == Tr;
}
function Nr(n, e) {
  return n && j(e, cn(e), n);
}
function Lr(n, e) {
  return n && j(e, T(e), n);
}
var se = typeof exports == "object" && exports && !exports.nodeType && exports, An = se && typeof module == "object" && module && !module.nodeType && module, Sn = An && An.exports === se ? ee.Buffer : void 0, Mn = Sn ? Sn.allocUnsafe : void 0;
function de(n, e) {
  if (e) return n.slice();
  var r = n.length, t = Mn ? Mn(r) : new n.constructor(r);
  return n.copy(t), t;
}
function _r(n, e) {
  return j(n, oe(n), e);
}
var ce = Object.getOwnPropertySymbols ? function(n) {
  for (var e = []; n; )
    Fe(e, oe(n)), n = vn(n);
  return e;
} : qe;
function Ir(n, e) {
  return j(n, ce(n), e);
}
function Cr(n) {
  return nr(n, T, ce);
}
var Ar = Object.prototype.hasOwnProperty;
function Sr(n) {
  var e = n.length, r = new n.constructor(e);
  return e && typeof n[0] == "string" && Ar.call(n, "index") && (r.index = n.index, r.input = n.input), r;
}
function pn(n) {
  var e = new n.constructor(n.byteLength);
  return new Nn(e).set(new Nn(n)), e;
}
function Mr(n, e) {
  var r = e ? pn(n.buffer) : n.buffer;
  return new n.constructor(r, n.byteOffset, n.byteLength);
}
var kr = /\w*$/;
function Rr(n) {
  var e = new n.constructor(n.source, kr.exec(n));
  return e.lastIndex = n.lastIndex, e;
}
var kn = Ln ? Ln.prototype : void 0, Rn = kn ? kn.valueOf : void 0;
function jr(n) {
  return Rn ? Object(Rn.call(n)) : {};
}
function le(n, e) {
  var r = e ? pn(n.buffer) : n.buffer;
  return new n.constructor(r, n.byteOffset, n.length);
}
var Fr = "[object Boolean]", $r = "[object Date]", Br = "[object Map]", Gr = "[object Number]", Dr = "[object RegExp]", Yr = "[object Set]", Ur = "[object String]", Vr = "[object Symbol]", qr = "[object ArrayBuffer]", Wr = "[object DataView]", Kr = "[object Float32Array]", Xr = "[object Float64Array]", Hr = "[object Int8Array]", Jr = "[object Int16Array]", Zr = "[object Int32Array]", Qr = "[object Uint8Array]", zr = "[object Uint8ClampedArray]", nt = "[object Uint16Array]", et = "[object Uint32Array]";
function rt(n, e, r) {
  var t = n.constructor;
  switch (e) {
    case qr:
      return pn(n);
    case Fr:
    case $r:
      return new t(+n);
    case Wr:
      return Mr(n, r);
    case Kr:
    case Xr:
    case Hr:
    case Jr:
    case Zr:
    case Qr:
    case zr:
    case nt:
    case et:
      return le(n, r);
    case Br:
      return new t();
    case Gr:
    case Ur:
      return new t(n);
    case Dr:
      return Rr(n);
    case Yr:
      return new t();
    case Vr:
      return jr(n);
  }
}
function he(n) {
  return typeof n.constructor == "function" && !Jn(n) ? hr(vn(n)) : {};
}
var tt = "[object Map]";
function it(n) {
  return fn(n) && hn(n) == tt;
}
var jn = D && D.isMap, at = jn ? dn(jn) : it, ot = "[object Set]";
function ut(n) {
  return fn(n) && hn(n) == ot;
}
var Fn = D && D.isSet, ft = Fn ? dn(Fn) : ut, st = 1, dt = 2, ct = 4, ve = "[object Arguments]", lt = "[object Array]", ht = "[object Boolean]", vt = "[object Date]", pt = "[object Error]", pe = "[object Function]", bt = "[object GeneratorFunction]", wt = "[object Map]", gt = "[object Number]", be = "[object Object]", mt = "[object RegExp]", yt = "[object Set]", xt = "[object String]", Ot = "[object Symbol]", Et = "[object WeakMap]", Tt = "[object ArrayBuffer]", Pt = "[object DataView]", Nt = "[object Float32Array]", Lt = "[object Float64Array]", _t = "[object Int8Array]", It = "[object Int16Array]", Ct = "[object Int32Array]", At = "[object Uint8Array]", St = "[object Uint8ClampedArray]", Mt = "[object Uint16Array]", kt = "[object Uint32Array]", w = {};
w[ve] = w[lt] = w[Tt] = w[Pt] = w[ht] = w[vt] = w[Nt] = w[Lt] = w[_t] = w[It] = w[Ct] = w[wt] = w[gt] = w[be] = w[mt] = w[yt] = w[xt] = w[Ot] = w[At] = w[St] = w[Mt] = w[kt] = !0;
w[pt] = w[pe] = w[Et] = !1;
function G(n, e, r, t, i, o) {
  var a, u = e & st, f = e & dt, s = e & ct;
  if (r && (a = i ? r(n, t, i, o) : r(n)), a !== void 0) return a;
  if (!x(n)) return n;
  var d = N(n);
  if (d) {
    if (a = Sr(n), !u) return ue(n, a);
  } else {
    var l = hn(n), h = l == pe || l == bt;
    if (Zn(n)) return de(n, u);
    if (l == be || l == ve || h && !i) {
      if (a = f || h ? {} : he(n), !u) return f ? Ir(n, Lr(a, n)) : _r(n, Nr(a, n));
    } else {
      if (!w[l]) return i ? n : {};
      a = rt(n, l, u);
    }
  }
  o || (o = new ae());
  var p = o.get(n);
  if (p) return p;
  o.set(n, a), ft(n) ? n.forEach(function(b) {
    a.add(G(b, e, r, b, n, o));
  }) : at(n) && n.forEach(function(b, m) {
    a.set(m, G(b, e, r, m, n, o));
  });
  var v = d ? void 0 : (s ? f ? Cr : Ve : f ? T : cn)(n);
  return Ye(v || n, function(b, m) {
    v && (m = b, b = n[m]), H(a, m, G(b, e, r, m, n, o));
  }), a;
}
var Rt = 1, jt = 4;
function Ft(n) {
  return G(n, Rt | jt);
}
var $n = function() {
  return ee.Date.now();
}, we = Object.prototype, $t = we.hasOwnProperty, Bt = ln(function(n, e) {
  n = Object(n);
  var r = -1, t = e.length, i = t > 2 ? e[2] : void 0;
  for (i && S(e[0], e[1], i) && (t = 1); ++r < t; )
    for (var o = e[r], a = T(o), u = -1, f = a.length; ++u < f; ) {
      var s = a[u], d = n[s];
      (d === void 0 || q(d, we[s]) && !$t.call(n, s)) && (n[s] = o[s]);
    }
  return n;
});
function tn(n, e, r) {
  (r !== void 0 && !q(n[e], r) || r === void 0 && !(e in n)) && X(n, e, r);
}
function an(n, e) {
  if (!(e === "constructor" && typeof n[e] == "function") && e != "__proto__")
    return n[e];
}
function Gt(n) {
  return j(n, T(n));
}
function Dt(n, e, r, t, i, o, a) {
  var u = an(n, r), f = an(e, r), s = a.get(f);
  if (s) {
    tn(n, r, s);
    return;
  }
  var d = o ? o(u, f, r + "", n, e, a) : void 0, l = d === void 0;
  if (l) {
    var h = N(f), p = !h && Zn(f), v = !h && !p && Xe(f);
    d = f, h || p || v ? N(u) ? d = u : We(u) ? d = ue(u) : p ? (l = !1, d = de(f, !0)) : v ? (l = !1, d = le(f, !0)) : d = [] : Pr(f) || Tn(f) ? (d = u, Tn(u) ? d = Gt(u) : (!x(u) || ze(u)) && (d = he(f))) : l = !1;
  }
  l && (a.set(f, d), i(d, f, t, o, a), a.delete(f)), tn(n, r, d);
}
function ge(n, e, r, t, i) {
  n !== e && ne(e, function(o, a) {
    if (i || (i = new ae()), x(o)) Dt(n, e, a, r, ge, t, i);
    else {
      var u = t ? t(an(n, a), o, a + "", n, e, i) : void 0;
      u === void 0 && (u = o), tn(n, a, u);
    }
  }, T);
}
function U(n) {
  var e = n == null ? 0 : n.length;
  return e ? n[e - 1] : void 0;
}
function Yt(n) {
  return function(e, r, t) {
    var i = Object(e);
    if (!W(e)) {
      var o = I(r, 3);
      e = cn(e), r = function(u) {
        return o(i[u], u, i);
      };
    }
    var a = n(e, r, t);
    return a > -1 ? i[o ? e[a] : a] : void 0;
  };
}
var Ut = Math.max;
function Vt(n, e, r) {
  var t = n == null ? 0 : n.length;
  if (!t) return -1;
  var i = r == null ? 0 : lr(r);
  return i < 0 && (i = Ut(t + i, 0)), Be(n, I(e, 3), i);
}
var bn = Yt(Vt);
function me(n, e) {
  var r = -1, t = W(n) ? Array(n.length) : [];
  return Je(n, function(i, o, a) {
    t[++r] = e(i, o, a);
  }), t;
}
function g(n, e) {
  return (N(n) ? $ : me)(n, I(e, 3));
}
function qt(n, e) {
  return n == null ? n : ne(n, re(e), T);
}
function Wt(n, e) {
  return n && te(n, re(e));
}
function Kt(n, e) {
  return n > e;
}
var Xt = Object.prototype.hasOwnProperty;
function Ht(n, e) {
  return n != null && Xt.call(n, e);
}
function ye(n, e) {
  return n != null && Ze(n, e, Ht);
}
function xe(n, e) {
  return n < e;
}
function J(n, e) {
  var r = {};
  return e = I(e, 3), te(n, function(t, i, o) {
    X(r, i, e(t, i, o));
  }), r;
}
function wn(n, e, r) {
  for (var t = -1, i = n.length; ++t < i; ) {
    var o = n[t], a = e(o);
    if (a != null && (u === void 0 ? a === a && !Y(a) : r(a, u))) var u = a, f = o;
  }
  return f;
}
function E(n) {
  return n && n.length ? wn(n, sn, Kt) : void 0;
}
var on = pr(function(n, e, r) {
  ge(n, e, r);
});
function M(n) {
  return n && n.length ? wn(n, sn, xe) : void 0;
}
function gn(n, e) {
  return n && n.length ? wn(n, I(e, 2), xe) : void 0;
}
function Jt(n, e, r, t) {
  if (!x(n)) return n;
  e = Hn(e, n);
  for (var i = -1, o = e.length, a = o - 1, u = n; u != null && ++i < o; ) {
    var f = De(e[i]), s = r;
    if (f === "__proto__" || f === "constructor" || f === "prototype") return n;
    if (i != a) {
      var d = u[f];
      s = t ? t(d, f, u) : void 0, s === void 0 && (s = x(d) ? d : zn(e[i + 1]) ? [] : {});
    }
    H(u, f, s), u = u[f];
  }
  return n;
}
function Zt(n, e, r) {
  for (var t = -1, i = e.length, o = {}; ++t < i; ) {
    var a = e[t], u = ie(n, a);
    r(u, a) && Jt(o, Hn(a, n), u);
  }
  return o;
}
function Qt(n, e) {
  var r = n.length;
  for (n.sort(e); r--; ) n[r] = n[r].value;
  return n;
}
function zt(n, e) {
  if (n !== e) {
    var r = n !== void 0, t = n === null, i = n === n, o = Y(n), a = e !== void 0, u = e === null, f = e === e, s = Y(e);
    if (!u && !s && !o && n > e || o && a && f && !u && !s || t && a && f || !r && f || !i) return 1;
    if (!t && !o && !s && n < e || s && r && i && !t && !o || u && r && i || !a && i || !f) return -1;
  }
  return 0;
}
function ni(n, e, r) {
  for (var t = -1, i = n.criteria, o = e.criteria, a = i.length, u = r.length; ++t < a; ) {
    var f = zt(i[t], o[t]);
    if (f)
      return t >= u ? f : f * (r[t] == "desc" ? -1 : 1);
  }
  return n.index - e.index;
}
function ei(n, e, r) {
  e.length ? e = $(e, function(i) {
    return N(i) ? function(o) {
      return ie(o, i.length === 1 ? i[0] : i);
    } : i;
  }) : e = [sn];
  var t = -1;
  return e = $(e, dn(I)), Qt(me(n, function(i, o, a) {
    return {
      criteria: $(e, function(u) {
        return u(i);
      }),
      index: ++t,
      value: i
    };
  }), function(i, o) {
    return ni(i, o, r);
  });
}
function ri(n, e) {
  return Zt(n, e, function(r, t) {
    return Qe(n, t);
  });
}
var V = mr(function(n, e) {
  return n == null ? {} : ri(n, e);
}), ti = Math.ceil, ii = Math.max;
function ai(n, e, r, t) {
  for (var i = -1, o = ii(ti((e - n) / (r || 1)), 0), a = Array(o); o--; )
    a[t ? o : ++i] = n, n += r;
  return a;
}
function oi(n) {
  return function(e, r, t) {
    return t && typeof t != "number" && S(e, r, t) && (r = t = void 0), e = B(e), r === void 0 ? (r = e, e = 0) : r = B(r), t = t === void 0 ? e < r ? 1 : -1 : B(t), ai(e, r, t, n);
  };
}
var _ = oi(), F = ln(function(n, e) {
  if (n == null) return [];
  var r = e.length;
  return r > 1 && S(n, e[0], e[1]) ? e = [] : r > 2 && S(e[0], e[1], e[2]) && (e = [e[0]]), ei(n, Qn(e, 1), []);
}), ui = 0;
function mn(n) {
  var e = ++ui;
  return $e(n) + e;
}
function fi(n, e, r) {
  for (var t = -1, i = n.length, o = e.length, a = {}; ++t < i; ) {
    var u = t < o ? e[t] : void 0;
    r(a, n[t], u);
  }
  return a;
}
function si(n, e) {
  return fi(n || [], e || [], H);
}
var di = class {
  constructor() {
    var n = {};
    n._next = n._prev = n, this._sentinel = n;
  }
  dequeue() {
    var n = this._sentinel, e = n._prev;
    if (e !== n)
      return Bn(e), e;
  }
  enqueue(n) {
    var e = this._sentinel;
    n._prev && n._next && Bn(n), n._next = e._next, e._next._prev = n, e._next = n, n._prev = e;
  }
  toString() {
    for (var n = [], e = this._sentinel, r = e._prev; r !== e; )
      n.push(JSON.stringify(r, ci)), r = r._prev;
    return "[" + n.join(", ") + "]";
  }
};
function Bn(n) {
  n._prev._next = n._next, n._next._prev = n._prev, delete n._next, delete n._prev;
}
function ci(n, e) {
  if (n !== "_next" && n !== "_prev") return e;
}
var li = Ge(1);
function hi(n, e) {
  if (n.nodeCount() <= 1) return [];
  var r = pi(n, e || li), t = vi(r.graph, r.buckets, r.zeroIdx);
  return C(g(t, function(i) {
    return n.outEdges(i.v, i.w);
  }));
}
function vi(n, e, r) {
  for (var t = [], i = e[e.length - 1], o = e[0], a; n.nodeCount(); ) {
    for (; a = o.dequeue(); ) Q(n, e, r, a);
    for (; a = i.dequeue(); ) Q(n, e, r, a);
    if (n.nodeCount()) {
      for (var u = e.length - 2; u > 0; --u)
        if (a = e[u].dequeue(), a) {
          t = t.concat(Q(n, e, r, a, !0));
          break;
        }
    }
  }
  return t;
}
function Q(n, e, r, t, i) {
  var o = i ? [] : void 0;
  return c(n.inEdges(t.v), function(a) {
    var u = n.edge(a), f = n.node(a.v);
    i && o.push({
      v: a.v,
      w: a.w
    }), f.out -= u, un(e, r, f);
  }), c(n.outEdges(t.v), function(a) {
    var u = n.edge(a), f = a.w, s = n.node(f);
    s.in -= u, un(e, r, s);
  }), n.removeNode(t.v), o;
}
function pi(n, e) {
  var r = new O(), t = 0, i = 0;
  c(n.nodes(), function(u) {
    r.setNode(u, {
      v: u,
      in: 0,
      out: 0
    });
  }), c(n.edges(), function(u) {
    var f = r.edge(u.v, u.w) || 0, s = e(u), d = f + s;
    r.setEdge(u.v, u.w, d), i = Math.max(i, r.node(u.v).out += s), t = Math.max(t, r.node(u.w).in += s);
  });
  var o = _(i + t + 3).map(function() {
    return new di();
  }), a = t + 1;
  return c(r.nodes(), function(u) {
    un(o, a, r.node(u));
  }), {
    graph: r,
    buckets: o,
    zeroIdx: a
  };
}
function un(n, e, r) {
  r.out ? r.in ? n[r.out - r.in + e].enqueue(r) : n[n.length - 1].enqueue(r) : n[0].enqueue(r);
}
function bi(n) {
  var e = n.graph().acyclicer === "greedy" ? hi(n, r(n)) : wi(n);
  c(e, function(t) {
    var i = n.edge(t);
    n.removeEdge(t), i.forwardName = t.name, i.reversed = !0, n.setEdge(t.w, t.v, i, mn("rev"));
  });
  function r(t) {
    return function(i) {
      return t.edge(i).weight;
    };
  }
}
function wi(n) {
  var e = [], r = {}, t = {};
  function i(o) {
    Object.prototype.hasOwnProperty.call(t, o) || (t[o] = !0, r[o] = !0, c(n.outEdges(o), function(a) {
      Object.prototype.hasOwnProperty.call(r, a.w) ? e.push(a) : i(a.w);
    }), delete r[o]);
  }
  return c(n.nodes(), i), e;
}
function gi(n) {
  c(n.edges(), function(e) {
    var r = n.edge(e);
    if (r.reversed) {
      n.removeEdge(e);
      var t = r.forwardName;
      delete r.reversed, delete r.forwardName, n.setEdge(e.w, e.v, r, t);
    }
  });
}
function A(n, e, r, t) {
  var i;
  do
    i = mn(t);
  while (n.hasNode(i));
  return r.dummy = e, n.setNode(i, r), i;
}
function mi(n) {
  var e = new O().setGraph(n.graph());
  return c(n.nodes(), function(r) {
    e.setNode(r, n.node(r));
  }), c(n.edges(), function(r) {
    var t = e.edge(r.v, r.w) || {
      weight: 0,
      minlen: 1
    }, i = n.edge(r);
    e.setEdge(r.v, r.w, {
      weight: t.weight + i.weight,
      minlen: Math.max(t.minlen, i.minlen)
    });
  }), e;
}
function Oe(n) {
  var e = new O({ multigraph: n.isMultigraph() }).setGraph(n.graph());
  return c(n.nodes(), function(r) {
    n.children(r).length || e.setNode(r, n.node(r));
  }), c(n.edges(), function(r) {
    e.setEdge(r, n.edge(r));
  }), e;
}
function Gn(n, e) {
  var r = n.x, t = n.y, i = e.x - r, o = e.y - t, a = n.width / 2, u = n.height / 2;
  if (!i && !o) throw new Error("Not possible to find intersection inside of the rectangle");
  var f, s;
  return Math.abs(o) * a > Math.abs(i) * u ? (o < 0 && (u = -u), f = u * i / o, s = u) : (i < 0 && (a = -a), f = a, s = a * o / i), {
    x: r + f,
    y: t + s
  };
}
function Z(n) {
  var e = g(_(Ee(n) + 1), function() {
    return [];
  });
  return c(n.nodes(), function(r) {
    var t = n.node(r), i = t.rank;
    y(i) || (e[i][t.order] = r);
  }), e;
}
function yi(n) {
  var e = M(g(n.nodes(), function(r) {
    return n.node(r).rank;
  }));
  c(n.nodes(), function(r) {
    var t = n.node(r);
    ye(t, "rank") && (t.rank -= e);
  });
}
function xi(n) {
  var e = M(g(n.nodes(), function(o) {
    return n.node(o).rank;
  })), r = [];
  c(n.nodes(), function(o) {
    var a = n.node(o).rank - e;
    r[a] || (r[a] = []), r[a].push(o);
  });
  var t = 0, i = n.graph().nodeRankFactor;
  c(r, function(o, a) {
    y(o) && a % i !== 0 ? --t : t && c(o, function(u) {
      n.node(u).rank += t;
    });
  });
}
function Dn(n, e, r, t) {
  var i = {
    width: 0,
    height: 0
  };
  return arguments.length >= 4 && (i.rank = r, i.order = t), A(n, "border", i, e);
}
function Ee(n) {
  return E(g(n.nodes(), function(e) {
    var r = n.node(e).rank;
    if (!y(r)) return r;
  }));
}
function Oi(n, e) {
  var r = {
    lhs: [],
    rhs: []
  };
  return c(n, function(t) {
    e(t) ? r.lhs.push(t) : r.rhs.push(t);
  }), r;
}
function Ei(n, e) {
  var r = $n();
  try {
    return e();
  } finally {
    console.log(n + " time: " + ($n() - r) + "ms");
  }
}
function Ti(n, e) {
  return e();
}
function Pi(n) {
  function e(r) {
    var t = n.children(r), i = n.node(r);
    if (t.length && c(t, e), Object.prototype.hasOwnProperty.call(i, "minRank")) {
      i.borderLeft = [], i.borderRight = [];
      for (var o = i.minRank, a = i.maxRank + 1; o < a; ++o)
        Yn(n, "borderLeft", "_bl", r, i, o), Yn(n, "borderRight", "_br", r, i, o);
    }
  }
  c(n.children(), e);
}
function Yn(n, e, r, t, i, o) {
  var a = {
    width: 0,
    height: 0,
    rank: o,
    borderType: e
  }, u = i[e][o - 1], f = A(n, "border", a, r);
  i[e][o] = f, n.setParent(f, t), u && n.setEdge(u, f, { weight: 1 });
}
function Ni(n) {
  var e = n.graph().rankdir.toLowerCase();
  (e === "lr" || e === "rl") && Te(n);
}
function Li(n) {
  var e = n.graph().rankdir.toLowerCase();
  (e === "bt" || e === "rl") && _i(n), (e === "lr" || e === "rl") && (Ii(n), Te(n));
}
function Te(n) {
  c(n.nodes(), function(e) {
    Un(n.node(e));
  }), c(n.edges(), function(e) {
    Un(n.edge(e));
  });
}
function Un(n) {
  var e = n.width;
  n.width = n.height, n.height = e;
}
function _i(n) {
  c(n.nodes(), function(e) {
    z(n.node(e));
  }), c(n.edges(), function(e) {
    var r = n.edge(e);
    c(r.points, z), Object.prototype.hasOwnProperty.call(r, "y") && z(r);
  });
}
function z(n) {
  n.y = -n.y;
}
function Ii(n) {
  c(n.nodes(), function(e) {
    nn(n.node(e));
  }), c(n.edges(), function(e) {
    var r = n.edge(e);
    c(r.points, nn), Object.prototype.hasOwnProperty.call(r, "x") && nn(r);
  });
}
function nn(n) {
  var e = n.x;
  n.x = n.y, n.y = e;
}
function Ci(n) {
  n.graph().dummyChains = [], c(n.edges(), function(e) {
    Ai(n, e);
  });
}
function Ai(n, e) {
  var r = e.v, t = n.node(r).rank, i = e.w, o = n.node(i).rank, a = e.name, u = n.edge(e), f = u.labelRank;
  if (o !== t + 1) {
    n.removeEdge(e);
    var s = void 0, d, l;
    for (l = 0, ++t; t < o; ++l, ++t)
      u.points = [], s = {
        width: 0,
        height: 0,
        edgeLabel: u,
        edgeObj: e,
        rank: t
      }, d = A(n, "edge", s, "_d"), t === f && (s.width = u.width, s.height = u.height, s.dummy = "edge-label", s.labelpos = u.labelpos), n.setEdge(r, d, { weight: u.weight }, a), l === 0 && n.graph().dummyChains.push(d), r = d;
    n.setEdge(r, i, { weight: u.weight }, a);
  }
}
function Si(n) {
  c(n.graph().dummyChains, function(e) {
    var r = n.node(e), t = r.edgeLabel, i;
    for (n.setEdge(r.edgeObj, t); r.dummy; )
      i = n.successors(e)[0], n.removeNode(e), t.points.push({
        x: r.x,
        y: r.y
      }), r.dummy === "edge-label" && (t.x = r.x, t.y = r.y, t.width = r.width, t.height = r.height), e = i, r = n.node(e);
  });
}
function yn(n) {
  var e = {};
  function r(t) {
    var i = n.node(t);
    if (Object.prototype.hasOwnProperty.call(e, t)) return i.rank;
    e[t] = !0;
    var o = M(g(n.outEdges(t), function(a) {
      return r(a.w) - n.edge(a).minlen;
    }));
    return (o === Number.POSITIVE_INFINITY || o === void 0 || o === null) && (o = 0), i.rank = o;
  }
  c(n.sources(), r);
}
function k(n, e) {
  return n.node(e.w).rank - n.node(e.v).rank - n.edge(e).minlen;
}
function Pe(n) {
  var e = new O({ directed: !1 }), r = n.nodes()[0], t = n.nodeCount();
  e.setNode(r, {});
  for (var i, o; Mi(e, n) < t; )
    i = ki(e, n), o = e.hasNode(i.v) ? k(n, i) : -k(n, i), Ri(e, n, o);
  return e;
}
function Mi(n, e) {
  function r(t) {
    c(e.nodeEdges(t), function(i) {
      var o = i.v, a = t === o ? i.w : o;
      !n.hasNode(a) && !k(e, i) && (n.setNode(a, {}), n.setEdge(t, a, {}), r(a));
    });
  }
  return c(n.nodes(), r), n.nodeCount();
}
function ki(n, e) {
  return gn(e.edges(), function(r) {
    if (n.hasNode(r.v) !== n.hasNode(r.w)) return k(e, r);
  });
}
function Ri(n, e, r) {
  c(n.nodes(), function(t) {
    e.node(t).rank += r;
  });
}
function Ne(n, e, r) {
  N(e) || (e = [e]);
  var t = (n.isDirected() ? n.successors : n.neighbors).bind(n), i = [], o = {};
  return c(e, function(a) {
    if (!n.hasNode(a)) throw new Error("Graph does not have node: " + a);
    Le(n, a, r === "post", o, t, i);
  }), i;
}
function Le(n, e, r, t, i, o) {
  Object.prototype.hasOwnProperty.call(t, e) || (t[e] = !0, r || o.push(e), c(i(e), function(a) {
    Le(n, a, r, t, i, o);
  }), r && o.push(e));
}
function ji(n, e) {
  return Ne(n, e, "post");
}
function Fi(n, e) {
  return Ne(n, e, "pre");
}
P.initLowLimValues = On;
P.initCutValues = xn;
P.calcCutValue = _e;
P.leaveEdge = Ce;
P.enterEdge = Ae;
P.exchangeEdges = Se;
function P(n) {
  n = mi(n), yn(n);
  var e = Pe(n);
  On(e), xn(e, n);
  for (var r, t; r = Ce(e); )
    t = Ae(e, n, r), Se(e, n, r, t);
}
function xn(n, e) {
  var r = ji(n, n.nodes());
  r = r.slice(0, r.length - 1), c(r, function(t) {
    $i(n, e, t);
  });
}
function $i(n, e, r) {
  var t = n.node(r).parent;
  n.edge(r, t).cutvalue = _e(n, e, r);
}
function _e(n, e, r) {
  var t = n.node(r).parent, i = !0, o = e.edge(r, t), a = 0;
  return o || (i = !1, o = e.edge(t, r)), a = o.weight, c(e.nodeEdges(r), function(u) {
    var f = u.v === r, s = f ? u.w : u.v;
    if (s !== t) {
      var d = f === i, l = e.edge(u).weight;
      if (a += d ? l : -l, Gi(n, r, s)) {
        var h = n.edge(r, s).cutvalue;
        a += d ? -h : h;
      }
    }
  }), a;
}
function On(n, e) {
  arguments.length < 2 && (e = n.nodes()[0]), Ie(n, {}, 1, e);
}
function Ie(n, e, r, t, i) {
  var o = r, a = n.node(t);
  return e[t] = !0, c(n.neighbors(t), function(u) {
    Object.prototype.hasOwnProperty.call(e, u) || (r = Ie(n, e, r, u, t));
  }), a.low = o, a.lim = r++, i ? a.parent = i : delete a.parent, r;
}
function Ce(n) {
  return bn(n.edges(), function(e) {
    return n.edge(e).cutvalue < 0;
  });
}
function Ae(n, e, r) {
  var t = r.v, i = r.w;
  e.hasEdge(t, i) || (t = r.w, i = r.v);
  var o = n.node(t), a = n.node(i), u = o, f = !1;
  o.lim > a.lim && (u = a, f = !0);
  var s = R(e.edges(), function(d) {
    return f === Vn(n, n.node(d.v), u) && f !== Vn(n, n.node(d.w), u);
  });
  return gn(s, function(d) {
    return k(e, d);
  });
}
function Se(n, e, r, t) {
  var i = r.v, o = r.w;
  n.removeEdge(i, o), n.setEdge(t.v, t.w, {}), On(n), xn(n, e), Bi(n, e);
}
function Bi(n, e) {
  var r = bn(n.nodes(), function(i) {
    return !e.node(i).parent;
  }), t = Fi(n, r);
  t = t.slice(1), c(t, function(i) {
    var o = n.node(i).parent, a = e.edge(i, o), u = !1;
    a || (a = e.edge(o, i), u = !0), e.node(i).rank = e.node(o).rank + (u ? a.minlen : -a.minlen);
  });
}
function Gi(n, e, r) {
  return n.hasEdge(e, r);
}
function Vn(n, e, r) {
  return r.low <= e.lim && e.lim <= r.lim;
}
function Di(n) {
  switch (n.graph().ranker) {
    case "network-simplex":
      qn(n);
      break;
    case "tight-tree":
      Ui(n);
      break;
    case "longest-path":
      Yi(n);
      break;
    default:
      qn(n);
  }
}
var Yi = yn;
function Ui(n) {
  yn(n), Pe(n);
}
function qn(n) {
  P(n);
}
function Vi(n) {
  var e = A(n, "root", {}, "_root"), r = qi(n), t = E(L(r)) - 1, i = 2 * t + 1;
  n.graph().nestingRoot = e, c(n.edges(), function(a) {
    n.edge(a).minlen *= i;
  });
  var o = Wi(n) + 1;
  c(n.children(), function(a) {
    Me(n, e, i, o, t, r, a);
  }), n.graph().nodeRankFactor = i;
}
function Me(n, e, r, t, i, o, a) {
  var u = n.children(a);
  if (!u.length) {
    a !== e && n.setEdge(e, a, {
      weight: 0,
      minlen: r
    });
    return;
  }
  var f = Dn(n, "_bt"), s = Dn(n, "_bb"), d = n.node(a);
  n.setParent(f, a), d.borderTop = f, n.setParent(s, a), d.borderBottom = s, c(u, function(l) {
    Me(n, e, r, t, i, o, l);
    var h = n.node(l), p = h.borderTop ? h.borderTop : l, v = h.borderBottom ? h.borderBottom : l, b = h.borderTop ? t : 2 * t, m = p !== v ? 1 : i - o[a] + 1;
    n.setEdge(f, p, {
      weight: b,
      minlen: m,
      nestingEdge: !0
    }), n.setEdge(v, s, {
      weight: b,
      minlen: m,
      nestingEdge: !0
    });
  }), n.parent(a) || n.setEdge(e, f, {
    weight: 0,
    minlen: i + o[a]
  });
}
function qi(n) {
  var e = {};
  function r(t, i) {
    var o = n.children(t);
    o && o.length && c(o, function(a) {
      r(a, i + 1);
    }), e[t] = i;
  }
  return c(n.children(), function(t) {
    r(t, 1);
  }), e;
}
function Wi(n) {
  return K(n.edges(), function(e, r) {
    return e + n.edge(r).weight;
  }, 0);
}
function Ki(n) {
  var e = n.graph();
  n.removeNode(e.nestingRoot), delete e.nestingRoot, c(n.edges(), function(r) {
    n.edge(r).nestingEdge && n.removeEdge(r);
  });
}
function Xi(n, e, r) {
  var t = {}, i;
  c(r, function(o) {
    for (var a = n.parent(o), u, f; a; ) {
      if (u = n.parent(a), u ? (f = t[u], t[u] = a) : (f = i, i = a), f && f !== a) {
        e.setEdge(f, a);
        return;
      }
      a = u;
    }
  });
}
function Hi(n, e, r) {
  var t = Ji(n), i = new O({ compound: !0 }).setGraph({ root: t }).setDefaultNodeLabel(function(o) {
    return n.node(o);
  });
  return c(n.nodes(), function(o) {
    var a = n.node(o), u = n.parent(o);
    (a.rank === e || a.minRank <= e && e <= a.maxRank) && (i.setNode(o), i.setParent(o, u || t), c(n[r](o), function(f) {
      var s = f.v === o ? f.w : f.v, d = i.edge(s, o), l = y(d) ? 0 : d.weight;
      i.setEdge(s, o, { weight: n.edge(f).weight + l });
    }), Object.prototype.hasOwnProperty.call(a, "minRank") && i.setNode(o, {
      borderLeft: a.borderLeft[e],
      borderRight: a.borderRight[e]
    }));
  }), i;
}
function Ji(n) {
  for (var e; n.hasNode(e = mn("_root")); ) ;
  return e;
}
function Zi(n, e) {
  for (var r = 0, t = 1; t < e.length; ++t) r += Qi(n, e[t - 1], e[t]);
  return r;
}
function Qi(n, e, r) {
  for (var t = si(r, g(r, function(s, d) {
    return d;
  })), i = C(g(e, function(s) {
    return F(g(n.outEdges(s), function(d) {
      return {
        pos: t[d.w],
        weight: n.edge(d).weight
      };
    }), "pos");
  })), o = 1; o < r.length; ) o <<= 1;
  var a = 2 * o - 1;
  o -= 1;
  var u = g(new Array(a), function() {
    return 0;
  }), f = 0;
  return c(i.forEach(function(s) {
    var d = s.pos + o;
    u[d] += s.weight;
    for (var l = 0; d > 0; )
      d % 2 && (l += u[d + 1]), d = d - 1 >> 1, u[d] += s.weight;
    f += s.weight * l;
  })), f;
}
function zi(n) {
  var e = {}, r = R(n.nodes(), function(u) {
    return !n.children(u).length;
  }), t = E(g(r, function(u) {
    return n.node(u).rank;
  })), i = g(_(t + 1), function() {
    return [];
  });
  function o(u) {
    ye(e, u) || (e[u] = !0, i[n.node(u).rank].push(u), c(n.successors(u), o));
  }
  var a = F(r, function(u) {
    return n.node(u).rank;
  });
  return c(a, o), i;
}
function na(n, e) {
  return g(e, function(r) {
    var t = n.inEdges(r);
    if (t.length) {
      var i = K(t, function(o, a) {
        var u = n.edge(a), f = n.node(a.v);
        return {
          sum: o.sum + u.weight * f.order,
          weight: o.weight + u.weight
        };
      }, {
        sum: 0,
        weight: 0
      });
      return {
        v: r,
        barycenter: i.sum / i.weight,
        weight: i.weight
      };
    } else
      return { v: r };
  });
}
function ea(n, e) {
  var r = {};
  return c(n, function(t, i) {
    var o = r[t.v] = {
      indegree: 0,
      in: [],
      out: [],
      vs: [t.v],
      i
    };
    y(t.barycenter) || (o.barycenter = t.barycenter, o.weight = t.weight);
  }), c(e.edges(), function(t) {
    var i = r[t.v], o = r[t.w];
    !y(i) && !y(o) && (o.indegree++, i.out.push(r[t.w]));
  }), ra(R(r, function(t) {
    return !t.indegree;
  }));
}
function ra(n) {
  var e = [];
  function r(o) {
    return function(a) {
      a.merged || (y(a.barycenter) || y(o.barycenter) || a.barycenter >= o.barycenter) && ta(o, a);
    };
  }
  function t(o) {
    return function(a) {
      a.in.push(o), --a.indegree === 0 && n.push(a);
    };
  }
  for (; n.length; ) {
    var i = n.pop();
    e.push(i), c(i.in.reverse(), r(i)), c(i.out, t(i));
  }
  return g(R(e, function(o) {
    return !o.merged;
  }), function(o) {
    return V(o, [
      "vs",
      "i",
      "barycenter",
      "weight"
    ]);
  });
}
function ta(n, e) {
  var r = 0, t = 0;
  n.weight && (r += n.barycenter * n.weight, t += n.weight), e.weight && (r += e.barycenter * e.weight, t += e.weight), n.vs = e.vs.concat(n.vs), n.barycenter = r / t, n.weight = t, n.i = Math.min(e.i, n.i), e.merged = !0;
}
function ia(n, e) {
  var r = Oi(n, function(d) {
    return Object.prototype.hasOwnProperty.call(d, "barycenter");
  }), t = r.lhs, i = F(r.rhs, function(d) {
    return -d.i;
  }), o = [], a = 0, u = 0, f = 0;
  t.sort(aa(!!e)), f = Wn(o, i, f), c(t, function(d) {
    f += d.vs.length, o.push(d.vs), a += d.barycenter * d.weight, u += d.weight, f = Wn(o, i, f);
  });
  var s = { vs: C(o) };
  return u && (s.barycenter = a / u, s.weight = u), s;
}
function Wn(n, e, r) {
  for (var t; e.length && (t = U(e)).i <= r; )
    e.pop(), n.push(t.vs), r++;
  return r;
}
function aa(n) {
  return function(e, r) {
    return e.barycenter < r.barycenter ? -1 : e.barycenter > r.barycenter ? 1 : n ? r.i - e.i : e.i - r.i;
  };
}
function ke(n, e, r, t) {
  var i = n.children(e), o = n.node(e), a = o ? o.borderLeft : void 0, u = o ? o.borderRight : void 0, f = {};
  a && (i = R(i, function(v) {
    return v !== a && v !== u;
  }));
  var s = na(n, i);
  c(s, function(v) {
    if (n.children(v.v).length) {
      var b = ke(n, v.v, r, t);
      f[v.v] = b, Object.prototype.hasOwnProperty.call(b, "barycenter") && ua(v, b);
    }
  });
  var d = ea(s, r);
  oa(d, f);
  var l = ia(d, t);
  if (a && (l.vs = C([
    a,
    l.vs,
    u
  ]), n.predecessors(a).length)) {
    var h = n.node(n.predecessors(a)[0]), p = n.node(n.predecessors(u)[0]);
    Object.prototype.hasOwnProperty.call(l, "barycenter") || (l.barycenter = 0, l.weight = 0), l.barycenter = (l.barycenter * l.weight + h.order + p.order) / (l.weight + 2), l.weight += 2;
  }
  return l;
}
function oa(n, e) {
  c(n, function(r) {
    r.vs = C(r.vs.map(function(t) {
      return e[t] ? e[t].vs : t;
    }));
  });
}
function ua(n, e) {
  y(n.barycenter) ? (n.barycenter = e.barycenter, n.weight = e.weight) : (n.barycenter = (n.barycenter * n.weight + e.barycenter * e.weight) / (n.weight + e.weight), n.weight += e.weight);
}
function fa(n) {
  var e = Ee(n), r = Kn(n, _(1, e + 1), "inEdges"), t = Kn(n, _(e - 1, -1, -1), "outEdges"), i = zi(n);
  Xn(n, i);
  for (var o = Number.POSITIVE_INFINITY, a, u = 0, f = 0; f < 4; ++u, ++f) {
    sa(u % 2 ? r : t, u % 4 >= 2), i = Z(n);
    var s = Zi(n, i);
    s < o && (f = 0, a = Ft(i), o = s);
  }
  Xn(n, a);
}
function Kn(n, e, r) {
  return g(e, function(t) {
    return Hi(n, t, r);
  });
}
function sa(n, e) {
  var r = new O();
  c(n, function(t) {
    var i = t.graph().root, o = ke(t, i, r, e);
    c(o.vs, function(a, u) {
      t.node(a).order = u;
    }), Xi(t, r, o.vs);
  });
}
function Xn(n, e) {
  c(e, function(r) {
    c(r, function(t, i) {
      n.node(t).order = i;
    });
  });
}
function da(n) {
  var e = la(n);
  c(n.graph().dummyChains, function(r) {
    for (var t = n.node(r), i = t.edgeObj, o = ca(n, e, i.v, i.w), a = o.path, u = o.lca, f = 0, s = a[f], d = !0; r !== i.w; ) {
      if (t = n.node(r), d) {
        for (; (s = a[f]) !== u && n.node(s).maxRank < t.rank; ) f++;
        s === u && (d = !1);
      }
      if (!d) {
        for (; f < a.length - 1 && n.node(s = a[f + 1]).minRank <= t.rank; ) f++;
        s = a[f];
      }
      n.setParent(r, s), r = n.successors(r)[0];
    }
  });
}
function ca(n, e, r, t) {
  var i = [], o = [], a = Math.min(e[r].low, e[t].low), u = Math.max(e[r].lim, e[t].lim), f, s;
  f = r;
  do
    f = n.parent(f), i.push(f);
  while (f && (e[f].low > a || u > e[f].lim));
  for (s = f, f = t; (f = n.parent(f)) !== s; ) o.push(f);
  return {
    path: i.concat(o.reverse()),
    lca: s
  };
}
function la(n) {
  var e = {}, r = 0;
  function t(i) {
    var o = r;
    c(n.children(i), t), e[i] = {
      low: o,
      lim: r++
    };
  }
  return c(n.children(), t), e;
}
function ha(n, e) {
  var r = {};
  function t(i, o) {
    var a = 0, u = 0, f = i.length, s = U(o);
    return c(o, function(d, l) {
      var h = pa(n, d), p = h ? n.node(h).order : f;
      (h || d === s) && (c(o.slice(u, l + 1), function(v) {
        c(n.predecessors(v), function(b) {
          var m = n.node(b), En = m.order;
          (En < a || p < En) && !(m.dummy && n.node(v).dummy) && Re(r, b, v);
        });
      }), u = l + 1, a = p);
    }), o;
  }
  return K(e, t), r;
}
function va(n, e) {
  var r = {};
  function t(o, a, u, f, s) {
    var d;
    c(_(a, u), function(l) {
      d = o[l], n.node(d).dummy && c(n.predecessors(d), function(h) {
        var p = n.node(h);
        p.dummy && (p.order < f || p.order > s) && Re(r, h, d);
      });
    });
  }
  function i(o, a) {
    var u = -1, f, s = 0;
    return c(a, function(d, l) {
      if (n.node(d).dummy === "border") {
        var h = n.predecessors(d);
        h.length && (f = n.node(h[0]).order, t(a, s, l, u, f), s = l, u = f);
      }
      t(a, s, a.length, f, o.length);
    }), a;
  }
  return K(e, i), r;
}
function pa(n, e) {
  if (n.node(e).dummy) return bn(n.predecessors(e), function(r) {
    return n.node(r).dummy;
  });
}
function Re(n, e, r) {
  if (e > r) {
    var t = e;
    e = r, r = t;
  }
  Object.prototype.hasOwnProperty.call(n, e) || Object.defineProperty(n, e, {
    enumerable: !0,
    configurable: !0,
    value: {},
    writable: !0
  });
  var i = n[e];
  Object.defineProperty(i, r, {
    enumerable: !0,
    configurable: !0,
    value: !0,
    writable: !0
  });
}
function ba(n, e, r) {
  if (e > r) {
    var t = e;
    e = r, r = t;
  }
  return !!n[e] && Object.prototype.hasOwnProperty.call(n[e], r);
}
function wa(n, e, r, t) {
  var i = {}, o = {}, a = {};
  return c(e, function(u) {
    c(u, function(f, s) {
      i[f] = f, o[f] = f, a[f] = s;
    });
  }), c(e, function(u) {
    var f = -1;
    c(u, function(s) {
      var d = t(s);
      if (d.length) {
        d = F(d, function(b) {
          return a[b];
        });
        for (var l = (d.length - 1) / 2, h = Math.floor(l), p = Math.ceil(l); h <= p; ++h) {
          var v = d[h];
          o[s] === s && f < a[v] && !ba(r, s, v) && (o[v] = s, o[s] = i[s] = i[v], f = a[v]);
        }
      }
    });
  }), {
    root: i,
    align: o
  };
}
function ga(n, e, r, t, i) {
  var o = {}, a = ma(n, e, r, i), u = i ? "borderLeft" : "borderRight";
  function f(l, h) {
    for (var p = a.nodes(), v = p.pop(), b = {}; v; )
      b[v] ? l(v) : (b[v] = !0, p.push(v), p = p.concat(h(v))), v = p.pop();
  }
  function s(l) {
    o[l] = a.inEdges(l).reduce(function(h, p) {
      return Math.max(h, o[p.v] + a.edge(p));
    }, 0);
  }
  function d(l) {
    var h = a.outEdges(l).reduce(function(v, b) {
      return Math.min(v, o[b.w] - a.edge(b));
    }, Number.POSITIVE_INFINITY), p = n.node(l);
    h !== Number.POSITIVE_INFINITY && p.borderType !== u && (o[l] = Math.max(o[l], h));
  }
  return f(s, a.predecessors.bind(a)), f(d, a.successors.bind(a)), c(t, function(l) {
    o[l] = o[r[l]];
  }), o;
}
function ma(n, e, r, t) {
  var i = new O(), o = n.graph(), a = Ta(o.nodesep, o.edgesep, t);
  return c(e, function(u) {
    var f;
    c(u, function(s) {
      var d = r[s];
      if (i.setNode(d), f) {
        var l = r[f], h = i.edge(l, d);
        i.setEdge(l, d, Math.max(a(n, s, f), h || 0));
      }
      f = s;
    });
  }), i;
}
function ya(n, e) {
  return gn(L(e), function(r) {
    var t = Number.NEGATIVE_INFINITY, i = Number.POSITIVE_INFINITY;
    return qt(r, function(o, a) {
      var u = Pa(n, a) / 2;
      t = Math.max(o + u, t), i = Math.min(o - u, i);
    }), t - i;
  });
}
function xa(n, e) {
  var r = L(e), t = M(r), i = E(r);
  c(["u", "d"], function(o) {
    c(["l", "r"], function(a) {
      var u = o + a, f = n[u], s;
      if (f !== e) {
        var d = L(f);
        s = a === "l" ? t - M(d) : i - E(d), s && (n[u] = J(f, function(l) {
          return l + s;
        }));
      }
    });
  });
}
function Oa(n, e) {
  return J(n.ul, function(r, t) {
    if (e) return n[e.toLowerCase()][t];
    var i = F(g(n, t));
    return (i[1] + i[2]) / 2;
  });
}
function Ea(n) {
  var e = Z(n), r = on(ha(n, e), va(n, e)), t = {}, i;
  return c(["u", "d"], function(o) {
    i = o === "u" ? e : L(e).reverse(), c(["l", "r"], function(a) {
      a === "r" && (i = g(i, function(d) {
        return L(d).reverse();
      }));
      var u = (o === "u" ? n.predecessors : n.successors).bind(n), f = wa(n, i, r, u), s = ga(n, i, f.root, f.align, a === "r");
      a === "r" && (s = J(s, function(d) {
        return -d;
      })), t[o + a] = s;
    });
  }), xa(t, ya(n, t)), Oa(t, n.graph().align);
}
function Ta(n, e, r) {
  return function(t, i, o) {
    var a = t.node(i), u = t.node(o), f = 0, s;
    if (f += a.width / 2, Object.prototype.hasOwnProperty.call(a, "labelpos")) switch (a.labelpos.toLowerCase()) {
      case "l":
        s = -a.width / 2;
        break;
      case "r":
        s = a.width / 2;
        break;
    }
    if (s && (f += r ? s : -s), s = 0, f += (a.dummy ? e : n) / 2, f += (u.dummy ? e : n) / 2, f += u.width / 2, Object.prototype.hasOwnProperty.call(u, "labelpos")) switch (u.labelpos.toLowerCase()) {
      case "l":
        s = u.width / 2;
        break;
      case "r":
        s = -u.width / 2;
        break;
    }
    return s && (f += r ? s : -s), s = 0, f;
  };
}
function Pa(n, e) {
  return n.node(e).width;
}
function Na(n) {
  n = Oe(n), La(n), Wt(Ea(n), function(e, r) {
    n.node(r).x = e;
  });
}
function La(n) {
  var e = Z(n), r = n.graph().ranksep, t = 0;
  c(e, function(i) {
    var o = E(g(i, function(a) {
      return n.node(a).height;
    }));
    c(i, function(a) {
      n.node(a).y = t + o / 2;
    }), t += o + r;
  });
}
function Qa(n, e) {
  var r = e && e.debugTiming ? Ei : Ti;
  r("layout", () => {
    var t = r("  buildLayoutGraph", () => $a(n));
    r("  runLayout", () => _a(t, r)), r("  updateInputGraph", () => Ia(n, t));
  });
}
function _a(n, e) {
  e("    makeSpaceForEdgeLabels", () => Ba(n)), e("    removeSelfEdges", () => Xa(n)), e("    acyclic", () => bi(n)), e("    nestingGraph.run", () => Vi(n)), e("    rank", () => Di(Oe(n))), e("    injectEdgeLabelProxies", () => Ga(n)), e("    removeEmptyRanks", () => xi(n)), e("    nestingGraph.cleanup", () => Ki(n)), e("    normalizeRanks", () => yi(n)), e("    assignRankMinMax", () => Da(n)), e("    removeEdgeLabelProxies", () => Ya(n)), e("    normalize.run", () => Ci(n)), e("    parentDummyChains", () => da(n)), e("    addBorderSegments", () => Pi(n)), e("    order", () => fa(n)), e("    insertSelfEdges", () => Ha(n)), e("    adjustCoordinateSystem", () => Ni(n)), e("    position", () => Na(n)), e("    positionSelfEdges", () => Ja(n)), e("    removeBorderNodes", () => Ka(n)), e("    normalize.undo", () => Si(n)), e("    fixupEdgeLabelCoords", () => qa(n)), e("    undoCoordinateSystem", () => Li(n)), e("    translateGraph", () => Ua(n)), e("    assignNodeIntersects", () => Va(n)), e("    reversePoints", () => Wa(n)), e("    acyclic.undo", () => gi(n));
}
function Ia(n, e) {
  c(n.nodes(), function(r) {
    var t = n.node(r), i = e.node(r);
    t && (t.x = i.x, t.y = i.y, e.children(r).length && (t.width = i.width, t.height = i.height));
  }), c(n.edges(), function(r) {
    var t = n.edge(r), i = e.edge(r);
    t.points = i.points, Object.prototype.hasOwnProperty.call(i, "x") && (t.x = i.x, t.y = i.y);
  }), n.graph().width = e.graph().width, n.graph().height = e.graph().height;
}
var Ca = [
  "nodesep",
  "edgesep",
  "ranksep",
  "marginx",
  "marginy"
], Aa = {
  ranksep: 50,
  edgesep: 20,
  nodesep: 50,
  rankdir: "tb"
}, Sa = [
  "acyclicer",
  "ranker",
  "rankdir",
  "align"
], Ma = ["width", "height"], ka = {
  width: 0,
  height: 0
}, Ra = [
  "minlen",
  "weight",
  "width",
  "height",
  "labeloffset"
], ja = {
  minlen: 1,
  weight: 1,
  width: 0,
  height: 0,
  labeloffset: 10,
  labelpos: "r"
}, Fa = ["labelpos"];
function $a(n) {
  var e = new O({
    multigraph: !0,
    compound: !0
  }), r = rn(n.graph());
  return e.setGraph(on({}, Aa, en(r, Ca), V(r, Sa))), c(n.nodes(), function(t) {
    var i = rn(n.node(t));
    e.setNode(t, Bt(en(i, Ma), ka)), e.setParent(t, n.parent(t));
  }), c(n.edges(), function(t) {
    var i = rn(n.edge(t));
    e.setEdge(t, on({}, ja, en(i, Ra), V(i, Fa)));
  }), e;
}
function Ba(n) {
  var e = n.graph();
  e.ranksep /= 2, c(n.edges(), function(r) {
    var t = n.edge(r);
    t.minlen *= 2, t.labelpos.toLowerCase() !== "c" && (e.rankdir === "TB" || e.rankdir === "BT" ? t.width += t.labeloffset : t.height += t.labeloffset);
  });
}
function Ga(n) {
  c(n.edges(), function(e) {
    var r = n.edge(e);
    if (r.width && r.height) {
      var t = n.node(e.v), i = {
        rank: (n.node(e.w).rank - t.rank) / 2 + t.rank,
        e
      };
      A(n, "edge-proxy", i, "_ep");
    }
  });
}
function Da(n) {
  var e = 0;
  c(n.nodes(), function(r) {
    var t = n.node(r);
    t.borderTop && (t.minRank = n.node(t.borderTop).rank, t.maxRank = n.node(t.borderBottom).rank, e = E(e, t.maxRank));
  }), n.graph().maxRank = e;
}
function Ya(n) {
  c(n.nodes(), function(e) {
    var r = n.node(e);
    r.dummy === "edge-proxy" && (n.edge(r.e).labelRank = r.rank, n.removeNode(e));
  });
}
function Ua(n) {
  var e = Number.POSITIVE_INFINITY, r = 0, t = Number.POSITIVE_INFINITY, i = 0, o = n.graph(), a = o.marginx || 0, u = o.marginy || 0;
  function f(s) {
    var d = s.x, l = s.y, h = s.width, p = s.height;
    e = Math.min(e, d - h / 2), r = Math.max(r, d + h / 2), t = Math.min(t, l - p / 2), i = Math.max(i, l + p / 2);
  }
  c(n.nodes(), function(s) {
    f(n.node(s));
  }), c(n.edges(), function(s) {
    var d = n.edge(s);
    Object.prototype.hasOwnProperty.call(d, "x") && f(d);
  }), e -= a, t -= u, c(n.nodes(), function(s) {
    var d = n.node(s);
    d.x -= e, d.y -= t;
  }), c(n.edges(), function(s) {
    var d = n.edge(s);
    c(d.points, function(l) {
      l.x -= e, l.y -= t;
    }), Object.prototype.hasOwnProperty.call(d, "x") && (d.x -= e), Object.prototype.hasOwnProperty.call(d, "y") && (d.y -= t);
  }), o.width = r - e + a, o.height = i - t + u;
}
function Va(n) {
  c(n.edges(), function(e) {
    var r = n.edge(e), t = n.node(e.v), i = n.node(e.w), o, a;
    r.points ? (o = r.points[0], a = r.points[r.points.length - 1]) : (r.points = [], o = i, a = t), r.points.unshift(Gn(t, o)), r.points.push(Gn(i, a));
  });
}
function qa(n) {
  c(n.edges(), function(e) {
    var r = n.edge(e);
    if (Object.prototype.hasOwnProperty.call(r, "x"))
      switch ((r.labelpos === "l" || r.labelpos === "r") && (r.width -= r.labeloffset), r.labelpos) {
        case "l":
          r.x -= r.width / 2 + r.labeloffset;
          break;
        case "r":
          r.x += r.width / 2 + r.labeloffset;
          break;
      }
  });
}
function Wa(n) {
  c(n.edges(), function(e) {
    var r = n.edge(e);
    r.reversed && r.points.reverse();
  });
}
function Ka(n) {
  c(n.nodes(), function(e) {
    if (n.children(e).length) {
      var r = n.node(e), t = n.node(r.borderTop), i = n.node(r.borderBottom), o = n.node(U(r.borderLeft)), a = n.node(U(r.borderRight));
      r.width = Math.abs(a.x - o.x), r.height = Math.abs(i.y - t.y), r.x = o.x + r.width / 2, r.y = t.y + r.height / 2;
    }
  }), c(n.nodes(), function(e) {
    n.node(e).dummy === "border" && n.removeNode(e);
  });
}
function Xa(n) {
  c(n.edges(), function(e) {
    if (e.v === e.w) {
      var r = n.node(e.v);
      r.selfEdges || (r.selfEdges = []), r.selfEdges.push({
        e,
        label: n.edge(e)
      }), n.removeEdge(e);
    }
  });
}
function Ha(n) {
  var e = Z(n);
  c(e, function(r) {
    var t = 0;
    c(r, function(i, o) {
      var a = n.node(i);
      a.order = o + t, c(a.selfEdges, function(u) {
        A(n, "selfedge", {
          width: u.label.width,
          height: u.label.height,
          rank: a.rank,
          order: o + ++t,
          e: u.e,
          label: u.label
        }, "_se");
      }), delete a.selfEdges;
    });
  });
}
function Ja(n) {
  c(n.nodes(), function(e) {
    var r = n.node(e);
    if (r.dummy === "selfedge") {
      var t = n.node(r.e.v), i = t.x + t.width / 2, o = t.y, a = r.x - i, u = t.height / 2;
      n.setEdge(r.e, r.label), n.removeNode(e), r.label.points = [
        {
          x: i + 2 * a / 3,
          y: o - u
        },
        {
          x: i + 5 * a / 6,
          y: o - u
        },
        {
          x: i + a,
          y: o
        },
        {
          x: i + 5 * a / 6,
          y: o + u
        },
        {
          x: i + 2 * a / 3,
          y: o + u
        }
      ], r.label.x = r.x, r.label.y = r.y;
    }
  });
}
function en(n, e) {
  return J(V(n, e), Number);
}
function rn(n) {
  var e = {};
  return c(n, function(r, t) {
    e[t.toLowerCase()] = r;
  }), e;
}
export {
  g as n,
  G as r,
  Qa as t
};

//# sourceMappingURL=layout.js.map