import { u as R } from "./vendor/recharts.js";
import { i as rr, n as a, r as f } from "./chunk-AGHRB4JF.js";
import { $ as Ar, C as Cr, E as tr, I as X, L as Mr, N as Y, P as te, Q as Rr, S as ae, T as Ir, V as Fr, W as $r, X as Or, Z as J, _ as zr, b as H, c as Pr, g as Vr, l as ge, m as ie, n as Nr, p as ar, q as Gr, r as Hr, t as qr, u as pe } from "./chunk-CSCIHK7Q.js";
import { t as jr } from "./chunk-WU5MYG2G.js";
import { G as Br, a as Ur, b as Xr, f as ir, g as N, h as Yr, i as Wr, o as Qr, v as Kr, y as Zr } from "./chunk-5ZQYHXKU.js";
import { i as Jr, o as et } from "./chunk-O5CBEL6O.js";
import { n as rt } from "./chunk-LZXEDZCA.js";
import { n as tt, t as at } from "./chunk-XPW4576I.js";
function it(e) {
  const r = e?.constructor;
  return e === (typeof r == "function" ? r.prototype : Object.prototype);
}
function ve(e) {
  if (e == null) return !0;
  if (Br(e))
    return typeof e.splice != "function" && typeof e != "string" && !Xr(e) && !Kr(e) && !Zr(e) ? !1 : e.length === 0;
  if (typeof e == "object") {
    if (e instanceof Map || e instanceof Set) return e.size === 0;
    const r = Object.keys(e);
    return it(e) ? r.filter((t) => t !== "constructor").length === 0 : r.length === 0;
  }
  return !0;
}
var ce = "comm", nr = "rule", sr = "decl";
var nt = "@import";
var st = "@namespace", ot = "@keyframes", dt = "@layer";
var or = Math.abs, le = String.fromCharCode;
function dr(e) {
  return e.trim();
}
function j(e, r, t) {
  return e.replace(r, t);
}
function ct(e, r, t) {
  return e.indexOf(r, t);
}
function O(e, r) {
  return e.charCodeAt(r) | 0;
}
function z(e, r, t) {
  return e.slice(r, t);
}
function L(e) {
  return e.length;
}
function cr(e) {
  return e.length;
}
function q(e, r) {
  return r.push(e), e;
}
var Q = 1, P = 1, lr = 0, b = 0, v = 0, V = "";
function ue(e, r, t, i, n, s, d, o) {
  return {
    value: e,
    root: r,
    parent: t,
    type: i,
    props: n,
    children: s,
    line: Q,
    column: P,
    length: d,
    return: "",
    siblings: o
  };
}
function lt() {
  return v;
}
function ut() {
  return v = b > 0 ? O(V, --b) : 0, P--, v === 10 && (P = 1, Q--), v;
}
function _() {
  return v = b < lr ? O(V, b++) : 0, P++, v === 10 && (P = 1, Q++), v;
}
function I() {
  return O(V, b);
}
function B() {
  return b;
}
function K(e, r) {
  return z(V, e, r);
}
function G(e) {
  switch (e) {
    case 0:
    case 9:
    case 10:
    case 13:
    case 32:
      return 5;
    case 33:
    case 43:
    case 44:
    case 47:
    case 62:
    case 64:
    case 126:
    case 59:
    case 123:
    case 125:
      return 4;
    case 58:
      return 3;
    case 34:
    case 39:
    case 40:
    case 91:
      return 2;
    case 41:
    case 93:
      return 1;
  }
  return 0;
}
function mt(e) {
  return Q = P = 1, lr = L(V = e), b = 0, [];
}
function ft(e) {
  return V = "", e;
}
function ee(e) {
  return dr(K(b - 1, ne(e === 91 ? e + 2 : e === 40 ? e + 1 : e)));
}
function gt(e) {
  for (; (v = I()) && v < 33; ) _();
  return G(e) > 2 || G(v) > 3 ? "" : " ";
}
function pt(e, r) {
  for (; --r && _() && !(v < 48 || v > 102 || v > 57 && v < 65 || v > 70 && v < 97); ) ;
  return K(e, B() + (r < 6 && I() == 32 && _() == 32));
}
function ne(e) {
  for (; _(); ) switch (v) {
    case e:
      return b;
    case 34:
    case 39:
      e !== 34 && e !== 39 && ne(v);
      break;
    case 40:
      e === 41 && ne(e);
      break;
    case 92:
      _();
      break;
  }
  return b;
}
function vt(e, r) {
  for (; _() && e + v !== 57; ) if (e + v === 84 && I() === 47) break;
  return "/*" + K(r, b - 1) + "*" + le(e === 47 ? e : _());
}
function ht(e) {
  for (; !G(I()); ) _();
  return K(e, b);
}
function yt(e) {
  return ft(U("", null, null, null, [""], e = mt(e), 0, [0], e));
}
function U(e, r, t, i, n, s, d, o, u) {
  for (var g = 0, h = 0, c = d, y = 0, T = 0, S = 0, m = 1, A = 1, D = 1, p = 0, E = "", C = n, x = s, w = i, l = E; A; ) switch (S = p, p = _()) {
    case 40:
      if (S != 108 && O(l, c - 1) == 58) {
        ct(l += j(ee(p), "&", "&\f"), "&\f", or(g ? o[g - 1] : 0)) != -1 && (D = -1);
        break;
      }
    case 34:
    case 39:
    case 91:
      l += ee(p);
      break;
    case 9:
    case 10:
    case 13:
    case 32:
      l += gt(S);
      break;
    case 92:
      l += pt(B() - 1, 7);
      continue;
    case 47:
      switch (I()) {
        case 42:
        case 47:
          q(wt(vt(_(), B()), r, t, u), u), (G(S || 1) == 5 || G(I() || 1) == 5) && L(l) && z(l, -1, void 0) !== " " && (l += " ");
          break;
        default:
          l += "/";
      }
      break;
    case 123 * m:
      o[g++] = L(l) * D;
    case 125 * m:
    case 59:
    case 0:
      switch (p) {
        case 0:
        case 125:
          A = 0;
        case 59 + h:
          D == -1 && (l = j(l, /\f/g, "")), T > 0 && (L(l) - c || m === 0 && S === 47) && q(T > 32 ? ye(l + ";", i, t, c - 1, u) : ye(j(l, " ", "") + ";", i, t, c - 2, u), u);
          break;
        case 59:
          l += ";";
        default:
          if (q(w = he(l, r, t, g, h, n, o, E, C = [], x = [], c, s), s), p === 123) if (h === 0) U(l, r, w, w, C, s, c, o, x);
          else {
            switch (y) {
              case 99:
                if (O(l, 3) === 110) break;
              case 108:
                if (O(l, 2) === 97) break;
              default:
                h = 0;
              case 100:
              case 109:
              case 115:
            }
            h ? U(e, w, w, i && q(he(e, w, w, 0, 0, n, o, E, n, C = [], c, x), x), n, x, c, o, i ? C : x) : U(l, w, w, w, [""], x, 0, o, x);
          }
      }
      g = h = T = 0, m = D = 1, E = l = "", c = d;
      break;
    case 58:
      c = 1 + L(l), T = S;
    default:
      if (m < 1) {
        if (p == 123) --m;
        else if (p == 125 && m++ == 0 && ut() == 125) continue;
      }
      switch (l += le(p), p * m) {
        case 38:
          D = h > 0 ? 1 : (l += "\f", -1);
          break;
        case 44:
          o[g++] = (L(l) - 1) * D, D = 1;
          break;
        case 64:
          I() === 45 && (l += ee(_())), y = I(), h = c = L(E = l += ht(B())), p++;
          break;
        case 45:
          S === 45 && L(l) == 2 && (m = 0);
      }
  }
  return s;
}
function he(e, r, t, i, n, s, d, o, u, g, h, c) {
  for (var y = n - 1, T = n === 0 ? s : [""], S = cr(T), m = 0, A = 0, D = 0; m < i; ++m) for (var p = 0, E = z(e, y + 1, y = or(A = d[m])), C = e; p < S; ++p) (C = dr(A > 0 ? T[p] + " " + E : j(E, /&\f/g, T[p]))) && (u[D++] = C);
  return ue(e, r, t, n === 0 ? nr : o, u, g, h, c);
}
function wt(e, r, t, i) {
  return ue(e, r, t, ce, le(lt()), z(e, 2, -2), 0, i);
}
function ye(e, r, t, i, n) {
  return ue(e, r, t, sr, z(e, 0, i), z(e, i + 1, -1), i, n);
}
function se(e, r) {
  for (var t = "", i = 0; i < e.length; i++) t += r(e[i], i, e, r) || "";
  return t;
}
function bt(e, r, t, i) {
  switch (e.type) {
    case dt:
      if (e.children.length) break;
    case nt:
    case st:
    case sr:
      return e.return = e.return || e.value;
    case ce:
      return "";
    case ot:
      return e.return = e.value + "{" + se(e.children, i) + "}";
    case nr:
      if (!L(e.value = e.props.join(","))) return "";
  }
  return L(t = se(e.children, i)) ? e.return = e.value + "{" + t + "}" : "";
}
function St(e) {
  var r = cr(e);
  return function(t, i, n, s) {
    for (var d = "", o = 0; o < r; o++) d += e[o](t, i, n, s) || "";
    return d;
  };
}
var we = "c4", Dt = {
  id: we,
  detector: /* @__PURE__ */ a((e) => /^\s*C4Context|C4Container|C4Component|C4Dynamic|C4Deployment/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./c4Diagram-AAUBKEIU.js");
    return {
      id: we,
      diagram: e
    };
  }, "loader")
}, be = "flowchart", Et = {
  id: be,
  detector: /* @__PURE__ */ a((e, r) => r?.flowchart?.defaultRenderer === "dagre-wrapper" || r?.flowchart?.defaultRenderer === "elk" ? !1 : /^\s*graph/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./flowDiagram-I6XJVG4X.js");
    return {
      id: be,
      diagram: e
    };
  }, "loader")
}, Se = "flowchart-v2", _t = {
  id: Se,
  detector: /* @__PURE__ */ a((e, r) => r?.flowchart?.defaultRenderer === "dagre-d3" ? !1 : (r?.flowchart?.defaultRenderer === "elk" && (r.layout = "elk"), /^\s*graph/.test(e) && r?.flowchart?.defaultRenderer === "dagre-wrapper" ? !0 : /^\s*flowchart/.test(e)), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./flowDiagram-I6XJVG4X.js");
    return {
      id: Se,
      diagram: e
    };
  }, "loader")
}, De = "er", Tt = {
  id: De,
  detector: /* @__PURE__ */ a((e) => /^\s*erDiagram/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./erDiagram-TEJ5UH35.js");
    return {
      id: De,
      diagram: e
    };
  }, "loader")
}, Ee = "gitGraph", xt = {
  id: Ee,
  detector: /* @__PURE__ */ a((e) => /^\s*gitGraph/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./gitGraphDiagram-PVQCEYII.js");
    return {
      id: Ee,
      diagram: e
    };
  }, "loader")
}, _e = "gantt", kt = {
  id: _e,
  detector: /* @__PURE__ */ a((e) => /^\s*gantt/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./ganttDiagram-6RSMTGT7.js");
    return {
      id: _e,
      diagram: e
    };
  }, "loader")
}, Te = "info", Lt = {
  id: Te,
  detector: /* @__PURE__ */ a((e) => /^\s*info/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./infoDiagram-5YYISTIA.js");
    return {
      id: Te,
      diagram: e
    };
  }, "loader")
}, xe = "pie", At = {
  id: xe,
  detector: /* @__PURE__ */ a((e) => /^\s*pie/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./pieDiagram-4H26LBE5.js");
    return {
      id: xe,
      diagram: e
    };
  }, "loader")
}, ke = "quadrantChart", Ct = {
  id: ke,
  detector: /* @__PURE__ */ a((e) => /^\s*quadrantChart/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./quadrantDiagram-W4KKPZXB.js");
    return {
      id: ke,
      diagram: e
    };
  }, "loader")
}, Le = "xychart", Mt = {
  id: Le,
  detector: /* @__PURE__ */ a((e) => /^\s*xychart(-beta)?/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./xychartDiagram-2RQKCTM6.js");
    return {
      id: Le,
      diagram: e
    };
  }, "loader")
}, Ae = "requirement", Rt = {
  id: Ae,
  detector: /* @__PURE__ */ a((e) => /^\s*requirement(Diagram)?/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./requirementDiagram-4Y6WPE33.js");
    return {
      id: Ae,
      diagram: e
    };
  }, "loader")
}, Ce = "sequence", It = {
  id: Ce,
  detector: /* @__PURE__ */ a((e) => /^\s*sequenceDiagram/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./sequenceDiagram-3UESZ5HK.js");
    return {
      id: Ce,
      diagram: e
    };
  }, "loader")
}, Me = "class", Ft = {
  id: Me,
  detector: /* @__PURE__ */ a((e, r) => r?.class?.defaultRenderer === "dagre-wrapper" ? !1 : /^\s*classDiagram/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./classDiagram-4FO5ZUOK.js");
    return {
      id: Me,
      diagram: e
    };
  }, "loader")
}, Re = "classDiagram", $t = {
  id: Re,
  detector: /* @__PURE__ */ a((e, r) => /^\s*classDiagram/.test(e) && r?.class?.defaultRenderer === "dagre-wrapper" ? !0 : /^\s*classDiagram-v2/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./classDiagram-v2-Q7XG4LA2.js");
    return {
      id: Re,
      diagram: e
    };
  }, "loader")
}, Ie = "state", Ot = {
  id: Ie,
  detector: /* @__PURE__ */ a((e, r) => r?.state?.defaultRenderer === "dagre-wrapper" ? !1 : /^\s*stateDiagram/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./stateDiagram-AJRCARHV.js");
    return {
      id: Ie,
      diagram: e
    };
  }, "loader")
}, Fe = "stateDiagram", zt = {
  id: Fe,
  detector: /* @__PURE__ */ a((e, r) => !!(/^\s*stateDiagram-v2/.test(e) || /^\s*stateDiagram/.test(e) && r?.state?.defaultRenderer === "dagre-wrapper"), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./stateDiagram-v2-BHNVJYJU.js");
    return {
      id: Fe,
      diagram: e
    };
  }, "loader")
}, $e = "journey", Pt = {
  id: $e,
  detector: /* @__PURE__ */ a((e) => /^\s*journey/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./journeyDiagram-JHISSGLW.js");
    return {
      id: $e,
      diagram: e
    };
  }, "loader")
}, ur = { draw: /* @__PURE__ */ a((e, r, t) => {
  f.debug(`rendering svg for syntax error
`);
  const i = jr(r), n = i.append("g");
  i.attr("viewBox", "0 0 2412 512"), Pr(i, 100, 512, !0), n.append("path").attr("class", "error-icon").attr("d", "m411.313,123.313c6.25-6.25 6.25-16.375 0-22.625s-16.375-6.25-22.625,0l-32,32-9.375,9.375-20.688-20.688c-12.484-12.5-32.766-12.5-45.25,0l-16,16c-1.261,1.261-2.304,2.648-3.31,4.051-21.739-8.561-45.324-13.426-70.065-13.426-105.867,0-192,86.133-192,192s86.133,192 192,192 192-86.133 192-192c0-24.741-4.864-48.327-13.426-70.065 1.402-1.007 2.79-2.049 4.051-3.31l16-16c12.5-12.492 12.5-32.758 0-45.25l-20.688-20.688 9.375-9.375 32.001-31.999zm-219.313,100.687c-52.938,0-96,43.063-96,96 0,8.836-7.164,16-16,16s-16-7.164-16-16c0-70.578 57.422-128 128-128 8.836,0 16,7.164 16,16s-7.164,16-16,16z"), n.append("path").attr("class", "error-icon").attr("d", "m459.02,148.98c-6.25-6.25-16.375-6.25-22.625,0s-6.25,16.375 0,22.625l16,16c3.125,3.125 7.219,4.688 11.313,4.688 4.094,0 8.188-1.563 11.313-4.688 6.25-6.25 6.25-16.375 0-22.625l-16.001-16z"), n.append("path").attr("class", "error-icon").attr("d", "m340.395,75.605c3.125,3.125 7.219,4.688 11.313,4.688 4.094,0 8.188-1.563 11.313-4.688 6.25-6.25 6.25-16.375 0-22.625l-16-16c-6.25-6.25-16.375-6.25-22.625,0s-6.25,16.375 0,22.625l15.999,16z"), n.append("path").attr("class", "error-icon").attr("d", "m400,64c8.844,0 16-7.164 16-16v-32c0-8.836-7.156-16-16-16-8.844,0-16,7.164-16,16v32c0,8.836 7.156,16 16,16z"), n.append("path").attr("class", "error-icon").attr("d", "m496,96.586h-32c-8.844,0-16,7.164-16,16 0,8.836 7.156,16 16,16h32c8.844,0 16-7.164 16-16 0-8.836-7.156-16-16-16z"), n.append("path").attr("class", "error-icon").attr("d", "m436.98,75.605c3.125,3.125 7.219,4.688 11.313,4.688 4.094,0 8.188-1.563 11.313-4.688l32-32c6.25-6.25 6.25-16.375 0-22.625s-16.375-6.25-22.625,0l-32,32c-6.251,6.25-6.251,16.375-0.001,22.625z"), n.append("text").attr("class", "error-text").attr("x", 1440).attr("y", 250).attr("font-size", "150px").style("text-anchor", "middle").text("Syntax error in text"), n.append("text").attr("class", "error-text").attr("x", 1250).attr("y", 400).attr("font-size", "100px").style("text-anchor", "middle").text(`mermaid version ${t}`);
}, "draw") }, Vt = ur, Nt = {
  db: {},
  renderer: ur,
  parser: { parse: /* @__PURE__ */ a(() => {
  }, "parse") }
}, Oe = "flowchart-elk", Gt = {
  id: Oe,
  detector: /* @__PURE__ */ a((e, r = {}) => /^\s*flowchart-elk/.test(e) || /^\s*(flowchart|graph)/.test(e) && r?.flowchart?.defaultRenderer === "elk" ? (r.layout = "elk", !0) : !1, "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./flowDiagram-I6XJVG4X.js");
    return {
      id: Oe,
      diagram: e
    };
  }, "loader")
}, ze = "timeline", Ht = {
  id: ze,
  detector: /* @__PURE__ */ a((e) => /^\s*timeline/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./timeline-definition-PNZ67QCA.js");
    return {
      id: ze,
      diagram: e
    };
  }, "loader")
}, Pe = "mindmap", qt = {
  id: Pe,
  detector: /* @__PURE__ */ a((e) => /^\s*mindmap/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./mindmap-definition-RKZ34NQL.js");
    return {
      id: Pe,
      diagram: e
    };
  }, "loader")
}, Ve = "kanban", jt = {
  id: Ve,
  detector: /* @__PURE__ */ a((e) => /^\s*kanban/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./kanban-definition-UN3LZRKU.js");
    return {
      id: Ve,
      diagram: e
    };
  }, "loader")
}, Ne = "sankey", Bt = {
  id: Ne,
  detector: /* @__PURE__ */ a((e) => /^\s*sankey(-beta)?/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./sankeyDiagram-5OEKKPKP.js");
    return {
      id: Ne,
      diagram: e
    };
  }, "loader")
}, Ge = "packet", Ut = {
  id: Ge,
  detector: /* @__PURE__ */ a((e) => /^\s*packet(-beta)?/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./diagram-LMA3HP47.js");
    return {
      id: Ge,
      diagram: e
    };
  }, "loader")
}, He = "radar", Xt = {
  id: He,
  detector: /* @__PURE__ */ a((e) => /^\s*radar-beta/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./diagram-2AECGRRQ.js");
    return {
      id: He,
      diagram: e
    };
  }, "loader")
}, qe = "block", Yt = {
  id: qe,
  detector: /* @__PURE__ */ a((e) => /^\s*block(-beta)?/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./blockDiagram-GPEHLZMM.js");
    return {
      id: qe,
      diagram: e
    };
  }, "loader")
}, je = "treeView", Wt = {
  id: je,
  detector: /* @__PURE__ */ a((e) => /^\s*treeView-beta/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./diagram-5GNKFQAL.js");
    return {
      id: je,
      diagram: e
    };
  }, "loader")
}, Be = "architecture", Qt = {
  id: Be,
  detector: /* @__PURE__ */ a((e) => /^\s*architecture/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./architectureDiagram-3BPJPVTR.js");
    return {
      id: Be,
      diagram: e
    };
  }, "loader")
}, Ue = "eventmodeling", Kt = {
  id: Ue,
  detector: /* @__PURE__ */ a((e) => /^\s*eventmodeling/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./diagram-KO2AKTUF.js");
    return {
      id: Ue,
      diagram: e
    };
  }, "loader")
}, Xe = "ishikawa", Zt = {
  id: Xe,
  detector: /* @__PURE__ */ a((e) => /^\s*ishikawa(-beta)?\b/i.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./ishikawaDiagram-YF4QCWOH.js");
    return {
      id: Xe,
      diagram: e
    };
  }, "loader")
}, Ye = "venn", Jt = {
  id: Ye,
  detector: /* @__PURE__ */ a((e) => /^\s*venn-beta/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./vennDiagram-CIIHVFJN.js");
    return {
      id: Ye,
      diagram: e
    };
  }, "loader")
}, We = "treemap", ea = {
  id: We,
  detector: /* @__PURE__ */ a((e) => /^\s*treemap/.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./diagram-OG6HWLK6.js");
    return {
      id: We,
      diagram: e
    };
  }, "loader")
}, Qe = "wardley-beta", ra = {
  id: Qe,
  detector: /* @__PURE__ */ a((e) => /^\s*wardley-beta/i.test(e), "detector"),
  loader: /* @__PURE__ */ a(async () => {
    const { diagram: e } = await import("./wardleyDiagram-YWT4CUSO.js");
    return {
      id: Qe,
      diagram: e
    };
  }, "loader")
}, Ke = !1, Z = /* @__PURE__ */ a(() => {
  Ke || (Ke = !0, Y("error", Nt, (e) => e.toLowerCase().trim() === "error"), Y("---", {
    db: { clear: /* @__PURE__ */ a(() => {
    }, "clear") },
    styles: {},
    renderer: { draw: /* @__PURE__ */ a(() => {
    }, "draw") },
    parser: { parse: /* @__PURE__ */ a(() => {
      throw new Error("Diagrams beginning with --- are not valid. If you were trying to use a YAML front-matter, please ensure that you've correctly opened and closed the YAML front-matter with un-indented `---` blocks");
    }, "parse") },
    init: /* @__PURE__ */ a(() => null, "init")
  }, (e) => e.toLowerCase().trimStart().startsWith("---")), te(Gt, qt, Qt), te(Dt, jt, $t, Ft, Tt, kt, Lt, At, Rt, It, _t, Et, Ht, xt, zt, Ot, Pt, Ct, Bt, Ut, Mt, Yt, Kt, Wt, Xt, Zt, ea, Jt, ra));
}, "addDiagrams"), ta = /* @__PURE__ */ a(async () => {
  f.debug("Loading registered diagrams");
  const e = (await Promise.allSettled(Object.entries(ie).map(async ([r, { detector: t, loader: i }]) => {
    if (i)
      try {
        ae(r);
      } catch {
        try {
          const { diagram: n, id: s } = await i();
          Y(s, n, t);
        } catch (n) {
          throw f.error(`Failed to load external diagram with key ${r}. Removing from detectors.`), delete ie[r], n;
        }
      }
  }))).filter((r) => r.status === "rejected");
  if (e.length > 0) {
    f.error(`Failed to load ${e.length} external diagrams`);
    for (const r of e) f.error(r);
    throw new Error(`Failed to load ${e.length} external diagrams`);
  }
}, "loadRegisteredDiagrams"), aa = "graphics-document document";
function mr(e, r) {
  e.attr("role", aa), r !== "" && e.attr("aria-roledescription", r);
}
a(mr, "setA11yDiagramInfo");
function fr(e, r, t, i) {
  if (e.insert !== void 0) {
    if (t) {
      const n = `chart-desc-${i}`;
      e.attr("aria-describedby", n), e.insert("desc", ":first-child").attr("id", n).text(t);
    }
    if (r) {
      const n = `chart-title-${i}`;
      e.attr("aria-labelledby", n), e.insert("title", ":first-child").attr("id", n).text(r);
    }
  }
}
a(fr, "addSVGa11yTitleDescription");
var oe = class gr {
  constructor(r, t, i, n, s) {
    this.type = r, this.text = t, this.db = i, this.parser = n, this.renderer = s;
  }
  static {
    a(this, "Diagram");
  }
  static async fromText(r, t = {}) {
    const i = H(), n = ar(r, i);
    r = Qr(r) + `
`;
    try {
      ae(n);
    } catch {
      const g = Cr(n);
      if (!g) throw new qr(`Diagram ${n} not found.`);
      const { id: h, diagram: c } = await g();
      Y(h, c);
    }
    const { db: s, parser: d, renderer: o, init: u } = ae(n);
    return d.parser && (d.parser.yy = s), s.clear?.(), u?.(i), t.title && s.setDiagramTitle?.(t.title), await d.parse(r), new gr(n, r, s, d, o);
  }
  async render(r, t) {
    await this.renderer.draw(this.text, r, t, this);
  }
  getParser() {
    return this.parser;
  }
  getType() {
    return this.type;
  }
}, Ze = [], ia = /* @__PURE__ */ a(() => {
  Ze.forEach((e) => {
    e();
  }), Ze = [];
}, "attachFunctions"), na = /* @__PURE__ */ a((e) => e.replace(/^\s*%%(?!{)[^\n]+\n?/gm, "").trimStart(), "cleanupComments");
function pr(e) {
  const r = e.match(zr);
  if (!r) return {
    text: e,
    metadata: {}
  };
  let t = tt(r[1], { schema: at }) ?? {};
  t = typeof t == "object" && !Array.isArray(t) ? t : {};
  const i = {};
  return t.displayMode && (i.displayMode = t.displayMode.toString()), t.title && (i.title = t.title.toString()), t.config && (i.config = t.config), {
    text: e.slice(r[0].length),
    metadata: i
  };
}
a(pr, "extractFrontMatter");
var sa = /* @__PURE__ */ a((e) => e.replace(/\r\n?/g, `
`).replace(/<(\w+)([^>]*)>/g, (r, t, i) => "<" + t + i.replace(/="([^"]*)"/g, "='$1'") + ">"), "cleanupText"), oa = /* @__PURE__ */ a((e) => {
  const { text: r, metadata: t } = pr(e), { displayMode: i, title: n, config: s = {} } = t;
  return i && (s.gantt || (s.gantt = {}), s.gantt.displayMode = i), {
    title: n,
    config: s,
    text: r
  };
}, "processFrontmatter"), da = /* @__PURE__ */ a((e) => {
  const r = N.detectInit(e) ?? {}, t = N.detectDirective(e, "wrap");
  return Array.isArray(t) ? r.wrap = t.some(({ type: i }) => i === "wrap") : t?.type === "wrap" && (r.wrap = !0), {
    text: Yr(e),
    directive: r
  };
}, "processDirectives");
function me(e) {
  const r = oa(sa(e)), t = da(r.text), i = Wr(r.config, t.directive);
  return e = na(t.text), {
    code: e,
    title: r.title,
    config: i
  };
}
a(me, "preprocessDiagram");
function vr(e) {
  const r = new TextEncoder().encode(e), t = Array.from(r, (i) => String.fromCodePoint(i)).join("");
  return btoa(t);
}
a(vr, "toBase64");
var ca = 5e4, la = "graph TB;a[Maximum text size in diagram exceeded];style a fill:#faa", ua = "sandbox", ma = "loose", fa = "http://www.w3.org/2000/svg", ga = "http://www.w3.org/1999/xlink", pa = "http://www.w3.org/1999/xhtml", va = "100%", ha = "100%", ya = "border:0;margin:0;", wa = "margin:0", ba = "allow-top-navigation-by-user-activation allow-popups", Sa = 'The "iframe" tag is not supported by your browser.', Da = ["foreignobject"], Ea = ["dominant-baseline"];
function fe(e) {
  const r = me(e);
  return X(), Nr(r.config ?? {}), r;
}
a(fe, "processAndSetConfigs");
async function hr(e, r) {
  Z();
  try {
    const { code: t, config: i } = fe(e);
    return {
      diagramType: (await wr(t)).type,
      config: i
    };
  } catch (t) {
    if (r?.suppressErrors) return !1;
    throw t;
  }
}
a(hr, "parse");
var Je = /* @__PURE__ */ a((e, r, t = []) => `.${e} ${r} ${Mr(`{ ${t.join(" !important; ")} !important; }`)}`, "cssImportantStyles"), _a = /* @__PURE__ */ a((e, r = /* @__PURE__ */ new Map()) => {
  const t = new CSSStyleSheet();
  if (e.fontFamily !== void 0 && t.insertRule(`:root { --mermaid-font-family: ${e.fontFamily}}`, t.cssRules.length), e.altFontFamily !== void 0 && t.insertRule(`:root { --mermaid-alt-font-family: ${e.altFontFamily}}`, t.cssRules.length), r instanceof Map) {
    const n = Ir(e) ? ["> *", "span"] : [
      "rect",
      "polygon",
      "ellipse",
      "circle",
      "path"
    ];
    r.forEach((s) => {
      ve(s.styles) || n.forEach((d) => {
        t.insertRule(Je(s.id, d, s.styles), t.cssRules.length);
      }), ve(s.textStyles) || t.insertRule(Je(s.id, "tspan", (s?.textStyles || []).map((d) => d.replace("color", "fill"))), t.cssRules.length);
    });
  }
  let i = "";
  if (e.themeCSS !== void 0) if (typeof t.replaceSync == "function") {
    const n = new CSSStyleSheet();
    n.replaceSync(e.themeCSS), i = ge(n) + `
`;
  } else i += `${e.themeCSS}
`;
  return i + ge(t);
}, "createCssStyles"), Ta = /* @__PURE__ */ a((e, r) => se(yt(`${e}{${r}}`), St([/* @__PURE__ */ a(function(i, n, s, d) {
  if (i.type === "rule" && Array.isArray(i.props)) {
    if (i.parent && i.parent.type === "@keyframes") return;
    i.props = i.props.map((o) => o.startsWith(e) ? o : `${e} ${o}`);
  } else i.type.startsWith("@") && (["@media", "@supports", "@layer", "@scope", "@container", "@starting-style", "@keyframes"].includes(i.type) || (f.warn(`Removing unsupported at-rule ${i.type} from CSS`), i.type = ce));
}, "addNamespace"), bt])), "compileCSS"), xa = /* @__PURE__ */ a((e, r, t, i) => Ta(i, Or(r, _a(e, t), {
  ...e.themeVariables,
  theme: e.theme,
  look: e.look
}, i)), "createUserStyles"), ka = /* @__PURE__ */ a((e = "", r, t) => {
  let i = e;
  return !t && !r && (i = i.replace(/marker-end="url\([\d+./:=?A-Za-z-]*?#/g, 'marker-end="url(#')), i = Ur(i), i = i.replace(/<br>/g, "<br/>"), i;
}, "cleanUpSvgCode"), La = /* @__PURE__ */ a((e = "", r) => `<iframe style="width:${va};height:${r?.viewBox?.baseVal?.height ? r.viewBox.baseVal.height + "px" : ha};${ya}" src="data:text/html;charset=UTF-8;base64,${vr(`<body style="${wa}">${e}</body>`)}" sandbox="${ba}">
  ${Sa}
</iframe>`, "putIntoIFrame"), er = /* @__PURE__ */ a((e, r, t, i, n) => {
  const s = e.append("div");
  s.attr("id", t), i && s.attr("style", i);
  const d = s.append("svg").attr("id", r).attr("width", "100%").attr("xmlns", fa);
  return n && d.attr("xmlns:xlink", n), d.append("g"), e;
}, "appendDivSvgG");
function de(e, r) {
  return e.append("iframe").attr("id", r).attr("style", "width: 100%; height: 100%;").attr("sandbox", "");
}
a(de, "sandboxedIframe");
var Aa = /* @__PURE__ */ a((e, r, t, i) => {
  e.getElementById(r)?.remove(), e.getElementById(t)?.remove(), e.getElementById(i)?.remove();
}, "removeExistingElements"), Ca = /* @__PURE__ */ a(async function(e, r, t) {
  Z();
  const i = fe(r);
  r = i.code;
  const n = H();
  f.debug(n), r.length > (n?.maxTextSize ?? ca) && (r = la);
  const s = `#${e}`, d = "i" + e, o = "#" + d, u = "d" + e, g = "#" + u, h = /* @__PURE__ */ a(() => {
    const k = R(y ? o : g).node();
    k && "remove" in k && k.remove();
  }, "removeTempElements");
  let c = R(document.body);
  const y = n.securityLevel === ua, T = n.securityLevel === ma, S = n.fontFamily;
  t !== void 0 ? (t && (t.innerHTML = ""), y ? (c = R(de(R(t), d).nodes()[0].contentDocument.body), c.node().style.margin = "0") : c = R(t), er(c, e, u, `font-family: ${S}`, ga)) : (Aa(document, e, u, d), y ? (c = R(de(R(document.body), d).nodes()[0].contentDocument.body), c.node().style.margin = "0") : c = R("body"), er(c, e, u));
  let m, A;
  try {
    m = await oe.fromText(r, { title: i.title });
  } catch (k) {
    if (n.suppressErrorRendering)
      throw h(), k;
    m = await oe.fromText("error"), A = k;
  }
  const D = c.select(g).node(), p = m.type, E = D.firstChild, C = E.firstChild, x = m.renderer.getClasses?.(r, m), w = xa(n, p, x, s), l = document.createElement("style");
  l.innerHTML = w, E.insertBefore(l, C);
  try {
    await m.renderer.draw(r, e, "11.15.0", m);
  } catch (k) {
    throw n.suppressErrorRendering ? h() : Vt.draw(r, e, "11.15.0"), k;
  }
  const xr = c.select(`${g} svg`), kr = m.db.getAccTitle?.(), Lr = m.db.getAccDescription?.();
  br(p, xr, kr, Lr), c.select(`[id="${e}"]`).selectAll("foreignobject > *").attr("xmlns", pa);
  let F = c.select(g).node().innerHTML;
  if (f.debug("config.arrowMarkerAbsolute", n.arrowMarkerAbsolute), F = ka(F, y, Vr(n.arrowMarkerAbsolute)), y) {
    const k = c.select(g + " svg").node();
    F = La(F, k);
  } else T || (F = Ar.sanitize(F, {
    ADD_TAGS: Da,
    ADD_ATTR: Ea,
    HTML_INTEGRATION_POINTS: { foreignobject: !0 }
  }));
  if (ia(), A) throw A;
  return h(), {
    diagramType: p,
    svg: F,
    bindFunctions: m.db.bindFunctions
  };
}, "render");
function yr(e = {}) {
  const r = Hr({}, e);
  r?.fontFamily && !r.themeVariables?.fontFamily && (r.themeVariables || (r.themeVariables = {}), r.themeVariables.fontFamily = r.fontFamily), Fr(r), r?.theme && r.theme in J ? r.themeVariables = J[r.theme].getThemeVariables(r.themeVariables) : r && (r.themeVariables = J.default.getThemeVariables(r.themeVariables)), rr((typeof r == "object" ? Gr(r) : tr()).logLevel), Z();
}
a(yr, "initialize");
var wr = /* @__PURE__ */ a((e, r = {}) => {
  const { code: t } = me(e);
  return oe.fromText(t, r);
}, "getDiagramFromText");
function br(e, r, t, i) {
  mr(r, e), fr(r, t, i, r.attr("id"));
}
a(br, "addA11yInfo");
var $ = Object.freeze({
  render: Ca,
  parse: hr,
  getDiagramFromText: wr,
  initialize: yr,
  getConfig: H,
  setConfig: $r,
  getSiteConfig: tr,
  updateSiteConfig: Rr,
  reset: /* @__PURE__ */ a(() => {
    X();
  }, "reset"),
  globalReset: /* @__PURE__ */ a(() => {
    X(pe);
  }, "globalReset"),
  defaultConfig: pe
});
rr(H().logLevel);
X(H());
var Ma = /* @__PURE__ */ a((e, r, t) => {
  f.warn(e), ir(e) ? (t && t(e.str, e.hash), r.push({
    ...e,
    message: e.str,
    error: e
  })) : (t && t(e), e instanceof Error && r.push({
    str: e.message,
    message: e.message,
    hash: e.name,
    error: e
  }));
}, "handleError"), Sr = /* @__PURE__ */ a(async function(e = { querySelector: ".mermaid" }) {
  try {
    await Ra(e);
  } catch (r) {
    if (ir(r) && f.error(r.str), M.parseError && M.parseError(r), !e.suppressErrors)
      throw f.error("Use the suppressErrors option to suppress these errors"), r;
  }
}, "run"), Ra = /* @__PURE__ */ a(async function({ postRenderCallback: e, querySelector: r, nodes: t } = { querySelector: ".mermaid" }) {
  const i = $.getConfig();
  f.debug(`${e ? "" : "No "}Callback function found`);
  let n;
  if (t) n = t;
  else if (r) n = document.querySelectorAll(r);
  else throw new Error("Nodes and querySelector are both undefined");
  f.debug(`Found ${n.length} diagrams`), i?.startOnLoad !== void 0 && (f.debug("Start On Load: " + i?.startOnLoad), $.updateSiteConfig({ startOnLoad: i?.startOnLoad }));
  const s = new N.InitIDGenerator(i.deterministicIds, i.deterministicIDSeed);
  let d;
  const o = [];
  for (const u of Array.from(n)) {
    if (f.info("Rendering diagram: " + u.id), u.getAttribute("data-processed")) continue;
    u.setAttribute("data-processed", "true");
    const g = `mermaid-${s.next()}`;
    d = u.innerHTML, d = et(N.entityDecode(d)).trim().replace(/<br\s*\/?>/gi, "<br/>");
    const h = N.detectInit(d);
    h && f.debug("Detected early reinit: ", h);
    try {
      const { svg: c, bindFunctions: y } = await Tr(g, d, u);
      u.innerHTML = c, e && await e(g), y && y(u);
    } catch (c) {
      Ma(c, o, M.parseError);
    }
  }
  if (o.length > 0) throw o[0];
}, "runThrowsErrors"), Dr = /* @__PURE__ */ a(function(e) {
  $.initialize(e);
}, "initialize"), Ia = /* @__PURE__ */ a(async function(e, r, t) {
  f.warn("mermaid.init is deprecated. Please use run instead."), e && Dr(e);
  const i = {
    postRenderCallback: t,
    querySelector: ".mermaid"
  };
  typeof r == "string" ? i.querySelector = r : r && (r instanceof HTMLElement ? i.nodes = [r] : i.nodes = r), await Sr(i);
}, "init"), Fa = /* @__PURE__ */ a(async (e, { lazyLoad: r = !0 } = {}) => {
  Z(), te(...e), r === !1 && await ta();
}, "registerExternalDiagrams"), Er = /* @__PURE__ */ a(function() {
  if (M.startOnLoad) {
    const { startOnLoad: e } = $.getConfig();
    e && M.run().catch((r) => f.error("Mermaid failed to initialize", r));
  }
}, "contentLoaded");
typeof document < "u" && window.addEventListener("load", Er, !1);
var $a = /* @__PURE__ */ a(function(e) {
  M.parseError = e;
}, "setParseErrorHandler"), W = [], re = !1, _r = /* @__PURE__ */ a(async () => {
  if (!re) {
    for (re = !0; W.length > 0; ) {
      const e = W.shift();
      if (e) try {
        await e();
      } catch (r) {
        f.error("Error executing queue", r);
      }
    }
    re = !1;
  }
}, "executeQueue"), Oa = /* @__PURE__ */ a(async (e, r) => new Promise((t, i) => {
  const n = /* @__PURE__ */ a(() => new Promise((s, d) => {
    $.parse(e, r).then((o) => {
      s(o), t(o);
    }, (o) => {
      f.error("Error parsing", o), M.parseError?.(o), d(o), i(o);
    });
  }), "performCall");
  W.push(n), _r().catch(i);
}), "parse"), Tr = /* @__PURE__ */ a((e, r, t) => new Promise((i, n) => {
  const s = /* @__PURE__ */ a(() => new Promise((d, o) => {
    $.render(e, r, t).then((u) => {
      d(u), i(u);
    }, (u) => {
      f.error("Error parsing", u), M.parseError?.(u), o(u), n(u);
    });
  }), "performCall");
  W.push(s), _r().catch(n);
}), "render"), M = {
  startOnLoad: !0,
  mermaidAPI: $,
  parse: Oa,
  render: Tr,
  init: Ia,
  run: Sr,
  registerExternalDiagrams: Fa,
  registerLayoutLoaders: rt,
  initialize: Dr,
  parseError: void 0,
  contentLoaded: Er,
  setParseErrorHandler: $a,
  detectType: ar,
  registerIconPacks: Jr,
  getRegisteredDiagramsMetadata: /* @__PURE__ */ a(() => Object.keys(ie).map((e) => ({ id: e })), "getRegisteredDiagramsMetadata")
}, Ba = M;
export {
  Ba as default
};

//# sourceMappingURL=mermaid.core.js.map