import * as vt from "react";
import { jsx as W } from "react/jsx-runtime";
var tt = /* @__PURE__ */ new Set([
  "<",
  ">",
  "{",
  "}",
  "[",
  "]"
]), it = /* @__PURE__ */ new Set([
  "for",
  "do",
  "while",
  "if",
  "else",
  "return",
  "function",
  "var",
  "let",
  "const",
  "true",
  "false",
  "undefined",
  "this",
  "new",
  "delete",
  "typeof",
  "in",
  "instanceof",
  "void",
  "break",
  "continue",
  "switch",
  "case",
  "default",
  "throw",
  "try",
  "catch",
  "finally",
  "debugger",
  "with",
  "yield",
  "async",
  "await",
  "class",
  "extends",
  "super",
  "import",
  "export",
  "from",
  "static"
]), Et = /* @__PURE__ */ new Set([
  ...it,
  "type",
  "interface",
  "enum",
  "implements",
  "readonly",
  "abstract",
  "declare",
  "namespace",
  "module",
  "private",
  "protected",
  "public",
  "override",
  "keyof",
  "infer",
  "is",
  "asserts",
  "satisfies",
  "as",
  "unknown",
  "never",
  "any",
  "number",
  "string",
  "boolean",
  "bigint",
  "symbol",
  "object"
]), pt = /* @__PURE__ */ new Set([
  "+",
  "-",
  "*",
  "/",
  "%",
  "=",
  "!",
  "&",
  "|",
  "^",
  "~",
  "!",
  "?",
  ":",
  ".",
  ",",
  ";",
  "'",
  '"',
  ".",
  "(",
  ")",
  "[",
  "]",
  "#",
  "@",
  "\\",
  ...tt
]), kt = {
  keywords: it,
  onCommentStart: gt,
  onCommentEnd: Zt
};
function Lt(t) {
  let e = 0;
  return /\binterface\s+[A-Za-z_$][\w$]*/.test(t) && (e += 2), /\btype\s+[A-Za-z_$][\w$]*\s*=/.test(t) && (e += 2), /\benum\s+[A-Za-z_$][\w$]*/.test(t) && (e += 2), /\b(?:implements|readonly|declare|namespace|satisfies|infer|keyof|asserts)\b/.test(t) && (e += 2), /:\s*[A-Za-z_$][\w$]*(?:<[^>\n]+>)?(?:\[\])?(?=\s*[,)=;{])/m.test(t) && (e += 1), /\b(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*:\s*/.test(t) && (e += 1), /\)\s*:\s*[A-Za-z_$][\w$]*(?:<[^>\n]+>)?(?:\[\])?\s*(?:=>|\{)/.test(t) && (e += 1), e >= 2;
}
function zt(t, e) {
  if (t[e] !== "<") return !1;
  let s = 0, l = !1;
  for (let o = e; o < t.length; o++) {
    const f = t[o];
    if (f === "<") {
      s++;
      continue;
    }
    if (f === ">") {
      if (s--, s === 0) {
        let u = o + 1;
        for (; u < t.length && /\s/.test(t[u]); ) u++;
        if (!(l && t[u] === "(")) return !1;
        const m = t.slice(u, u + 320);
        return /\)\s*(?::[\s\S]{0,120}?)?=>/.test(m);
      }
      continue;
    }
    if (s !== 0) {
      if (/[$A-Za-z_]/.test(f)) {
        l = !0;
        continue;
      }
      if (!/[\s,\.\=\?\:\|\&\[\]]/.test(f))
        return !1;
    }
  }
  return !1;
}
var D = [
  "identifier",
  "keyword",
  "string",
  "class",
  "property",
  "entity",
  "jsxliterals",
  "sign",
  "comment",
  "break",
  "space"
], [I, Rt, $, X, V, jt, It, N, ot, et, ft] = D.map((t, e) => e);
function K(t) {
  return /^[^\S\r\n]+$/g.test(t);
}
function Mt(t) {
  return pt.has(t);
}
function G(t) {
  return /^[\w_]+$/.test(t) || ht(t);
}
function ct(t) {
  const e = t[0];
  return G(e) && e === e.toUpperCase() || t === "null";
}
function ht(t) {
  return /[^\u0000-\u007f]/.test(t);
}
function mt(t) {
  return /^[a-zA-Z]$/.test(t);
}
function yt(t) {
  return mt(t) || ht(t);
}
function M(t) {
  return yt(t[0]) && (t.length === 1 || G(t.slice(1)));
}
function nt(t) {
  return t === "`";
}
function st(t) {
  return t === '"' || t === "'";
}
function Pt(t) {
  return st(t) || nt(t);
}
function gt(t, e) {
  const s = t + e;
  return s === "/*" ? 2 : s === "//" ? 1 : 0;
}
function Zt(t, e) {
  return t + e === "*/" ? 2 : e === `
` ? 1 : 0;
}
function Kt(t) {
  return t[0] === "/" && !gt(t[0], t[1]);
}
function Qt(t, e) {
  const s = {
    ...kt,
    ...e
  }, l = !!(e && e.keywords instanceof Set), o = Lt(t), f = l ? s.keywords : o ? Et : it, { onCommentStart: u, onCommentEnd: m } = s, d = s.typeKeywords instanceof Set ? s.typeKeywords : null;
  let i = "", y = -1, h = [-1, ""], C = [-2, ""];
  const E = [];
  let _ = !1, p = 0, P = !1, Q = 0;
  const H = () => _ && !P && !p, rt = () => p && !H(), k = () => !p && H() && !P && Q > 0;
  let v = null, Y = !1, J = 0, L = 0;
  const O = () => v !== null, Nt = () => Y, A = () => L > J, Ct = () => L > 0 && L === J, B = () => O() || A();
  function At(r) {
    const n = r === `
`;
    if (rt()) {
      if (O()) return $;
      const [, g] = h;
      if (M(r) && (g === "<" || g === "</"))
        return jt;
    }
    if (k()) return It;
    if (O() || A()) return $;
    if (d && d.has(r)) return h[1] === "." ? I : X;
    if (f.has(r)) return h[1] === "." ? I : Rt;
    if (n) return et;
    if (K(r)) return ft;
    if (r.split("").every(Mt)) return N;
    if (ct(r)) return rt() ? I : X;
    if (M(r)) {
      const g = h[1] === "." && M(C[1]);
      if (!B() && !g) return I;
      if (g) return V;
    }
    return $;
  }
  const a = (r, n) => {
    if (n && (i = n), i) {
      y = typeof r == "number" ? r : At(i);
      const g = [y, i];
      y !== ft && y !== et && (C = h, h = g), E.push(g);
    }
    i = "";
  };
  for (let r = 0; r < t.length; r++) {
    const n = t[r], g = t[r - 1], S = t[r + 1], q = g + n, T = n + S;
    if (typeof s.onQuote == "function" && n === "'" && !O() && !k() && !A()) {
      const c = s.onQuote(n, r, t);
      if (typeof c == "number" && c >= 1 && !Number.isNaN(c)) {
        const b = Math.min(c, t.length - r), x = r + b;
        a(), i = t.slice(r, x), a(I), r = x - 1;
        continue;
      }
    }
    if (st(n) && !k() && !A()) {
      a(), g !== "\\" && (v && n === v ? v = null : v || (v = n)), a($, n);
      continue;
    }
    if (!A() && g !== "\\n" && nt(n)) {
      a(), a($, n), L++;
      continue;
    }
    if (A()) {
      if (g !== "\\n" && nt(n) && L > 0) {
        a(), L--, a($, n);
        continue;
      }
      if (T === "${") {
        J++, a($), a(N, T), r++;
        continue;
      }
    }
    if (Ct() && n === "}") {
      a(), J--, a(N, n);
      continue;
    }
    if (H() && n === "{") {
      a(), a(N, n), P = !0;
      continue;
    }
    if (_) {
      if (!p && n === "<") {
        a(), S === "/" ? (p = 2, i = T, r++) : (p = 1, i = n), a(N);
        continue;
      }
      if (p) {
        if (n === ">" && !"/=".includes(g)) {
          a(), p === 1 ? (p = 0, Q++) : (p = 0, _ = !1), a(N, n);
          continue;
        }
        if (T === "/>" || T === "</") {
          i !== "<" && i !== "/" && a(), T === "/>" ? p = 0 : Q--, Q || (_ = !1), i = T, r++, a(N);
          continue;
        }
        if (n === "<") {
          a(), i = n, a(N);
          continue;
        }
        if (S === "-" && !B() && !k() && i) {
          a(V, i + n + S), r++;
          continue;
        }
        if (S === "=" && !B() && !K(n)) {
          K(i) && a();
          const c = i + n;
          if (M(c)) {
            a(V, c);
            continue;
          }
        }
      }
    }
    if (!p && (n === "<" && yt(S) || T === "</")) {
      let c = r - 1;
      for (; c >= 0 && /\s/.test(t[c]); ) c--;
      const b = c >= 0 ? t[c] : "", [x, F] = h;
      let z = !1, Z = !1;
      if (i && !K(i)) {
        const w = i;
        ct(w) || w === "true" || w === "false" ? z = !0 : f.has(w) && M(w) ? Z = !0 : M(w) && (z = !0);
      }
      const R = n === "<" && /[$\w\]\)]/.test(b) && (z || !Z && (x === I || x === X || x === N && (F === ")" || F === "]"))), j = n === "<" && zt(t, r);
      !R && !j && (p = S === "/" ? 2 : 1), n === "<" && (S === "/" || mt(S)) && !R && !j && !B() && !k() && !Nt() && (_ = !0);
    }
    const bt = Pt(n), $t = A(), at = !_ && Kt(T), lt = k();
    if (bt || $t || st(v)) i += n;
    else if (at) {
      a();
      const [c, b] = h;
      if (at && c !== -1 && !(c === N && b !== ")" || c === ot)) {
        i = n, a();
        continue;
      }
      Y = !0;
      const x = r++, F = () => r >= t.length, z = () => F() || t[r] === `
`;
      let Z = !1, R = !1;
      for (; !z(); r++) {
        const j = t[r], w = t[r - 1] === "\\";
        if (!w && j === "[" && (R = !0), !w && j === "]" && (R = !1), j === "/" && !R && !w) {
          for (Z = !0; x !== r && /^[a-z]$/.test(t[r + 1]) && !z(); ) r++;
          break;
        }
      }
      Y = !1, x !== r && Z ? (i = t.slice(x, r + 1), a($)) : (i = n, a(), r = x);
    } else if (u(n, S)) {
      a();
      const c = r, b = u(n, S);
      if (b)
        for (; r < t.length && m(t[r - 1], t[r]) != b; r++) ;
      i = t.slice(c, r + 1), a(ot);
    } else n === " " || n === `
` ? n === " " && (K(i) || !i || lt) ? (i += n, S === "<" && a()) : (a(), i = n, a()) : P && n === "}" ? (a(), i = n, a(), P = !1) : lt && !tt.has(n) || A() || (G(n) === G(i[i.length - 1]) || H()) && !pt.has(n) ? i += n : (q === "</" && (i = q), a(), q !== "</" && (i = n), T === "</" || T === "/>" ? (i = T, a(), r++) : tt.has(n) && a());
  }
  return a(), E;
}
function Ht(t, e) {
  const s = [], l = e && typeof e.lineClassName == "function" ? e.lineClassName : null;
  let o = 0;
  const f = (i, y) => {
    const h = l ? l(y, o) : "";
    return o++, {
      type: "element",
      tagName: "span",
      children: i,
      properties: { className: h ? `sh__line ${h}` : "sh__line" }
    };
  };
  function u(i) {
    const y = i.map(([, C]) => C).join(""), h = i.map(([C, E]) => {
      const _ = D[C];
      return {
        type: "element",
        tagName: "span",
        children: [{
          type: "text",
          value: E
        }],
        properties: {
          className: `sh__token--${_}`,
          style: { color: `var(--sh-${_})` }
        }
      };
    });
    s.push(f(h, y));
  }
  const m = [];
  let d = !1;
  for (let i = 0; i < t.length; i++) {
    const y = t[i], [h, C] = y, E = i === t.length - 1;
    if (h !== et) {
      if (C.includes(`
`)) {
        const _ = C.split(`
`);
        for (let p = 0; p < _.length; p++)
          m.push([h, _[p]]), p < _.length - 1 && (u(m), m.length = 0);
      } else m.push(y);
      d = !1;
    } else
      d ? u([]) : (u(m), m.length = 0), E && u([]), d = !0;
  }
  return m.length && u(m), s;
}
var Ut = {
  TokenTypes: D,
  TokenMap: new Map(D.map((t, e) => [t, e]))
}, Jt = /^[a-zA-Z0-9:_\-\s]+$/, _t = /^var\(--sh-[a-z-]+\)$/;
function ut(t) {
  let e = 0;
  for (let s = 0; s < t.length; s++) e = e * 31 + t.charCodeAt(s) | 0;
  return Math.abs(e).toString(36);
}
function U(t) {
  return t.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|#39);/gi, (e, s) => {
    switch (s.toLowerCase()) {
      case "amp":
        return "&";
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "quot":
        return '"';
      case "apos":
      case "#39":
        return "'";
      default:
        return s.startsWith("#x") ? String.fromCodePoint(Number.parseInt(s.slice(2), 16)) : s.startsWith("#") ? String.fromCodePoint(Number.parseInt(s.slice(1), 10)) : e;
    }
  });
}
function St(t) {
  const e = Array.isArray(t) ? t.join(" ") : t;
  if (!(typeof e != "string" || e.length === 0))
    return Jt.test(e) ? e : void 0;
}
function Ot(t) {
  if (!t || typeof t != "object" || Array.isArray(t)) return;
  const e = t.color;
  if (!(typeof e != "string" || !_t.test(e)))
    return { color: e };
}
function Tt(t) {
  return t.type === "text" ? t.value : t.children.map(Tt).join("");
}
function Bt(t, e) {
  const s = t.type === "text" ? `text-${ut(t.value)}` : `span-${t.className ?? "plain"}-${ut(Tt(t))}`, l = e.get(s) ?? 0;
  return e.set(s, l + 1), `${s}-${l}`;
}
function xt({ nodes: t }) {
  const e = /* @__PURE__ */ new Map();
  return t.map((s) => {
    const l = Bt(s, e);
    return s.type === "text" ? /* @__PURE__ */ W(vt.Fragment, { children: s.value }, l) : /* @__PURE__ */ W("span", {
      className: s.className,
      style: s.style,
      children: /* @__PURE__ */ W(xt, { nodes: s.children })
    }, l);
  });
}
function dt(t) {
  return /* @__PURE__ */ W(xt, { nodes: t });
}
function wt(t) {
  return t.type === "text" ? {
    type: "text",
    value: t.value
  } : t.tagName !== "span" ? null : {
    type: "span",
    className: St(t.properties?.className),
    style: Ot(t.properties?.style),
    children: t.children.map((e) => wt(e)).filter((e) => e !== null)
  };
}
function Ft(t) {
  const e = [];
  for (const o of t.split(";")) {
    const f = o.trim();
    f && e.push(f);
  }
  if (e.length !== 1) return;
  const [s, l] = e[0].split(":").map((o) => o.trim());
  if (!(s !== "color" || !l || !_t.test(l)))
    return { color: l };
}
function Wt(t) {
  const e = t.match(/\sclass=(["'])(.*?)\1/i), s = t.match(/\sstyle=(["'])(.*?)\1/i);
  if (t.match(/\s(?!class=|style=)[a-zA-Z][a-zA-Z0-9:-]*=/)) return null;
  const l = e ? St(U(e[2])) : void 0, o = s ? Ft(U(s[2])) : void 0;
  return e && !l || s && !o ? null : {
    className: l,
    style: o
  };
}
function Dt(t) {
  const e = {
    type: "span",
    children: []
  }, s = [e], l = /<\/?span(?:\s+[^>]*)?>/gi;
  let o = 0, f;
  for (f = l.exec(t); f !== null; ) {
    const m = t.slice(o, f.index);
    m && s.at(-1)?.children.push({
      type: "text",
      value: U(m)
    });
    const d = f[0];
    if (d.startsWith("</")) {
      if (s.length === 1) return null;
      s.pop();
    } else {
      const i = Wt(d);
      if (!i) return null;
      const y = {
        type: "span",
        ...i,
        children: []
      };
      s.at(-1)?.children.push(y), s.push(y);
    }
    o = f.index + d.length, f = l.exec(t);
  }
  const u = t.slice(o);
  return u && s.at(-1)?.children.push({
    type: "text",
    value: U(u)
  }), s.length === 1 ? e.children : null;
}
function Yt(t) {
  return dt(Ht(Qt(t)).map((e) => wt(e)).filter((e) => e !== null));
}
function qt(t) {
  const e = Dt(t);
  return e ? dt(e) : t;
}
export {
  qt as n,
  Yt as t
};

//# sourceMappingURL=syntax-highlight-react.js.map