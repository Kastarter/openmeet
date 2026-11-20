import { a as $t } from "./rolldown-runtime.js";
import { i as Et, t as kt } from "./vendor/react.js";
var jt = /* @__PURE__ */ $t(Et(), 1), tt = /* @__PURE__ */ new Set([
  "<",
  ">",
  "{",
  "}",
  "[",
  "]"
]), rt = /* @__PURE__ */ new Set([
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
]), Lt = /* @__PURE__ */ new Set([
  ...rt,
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
]), zt = {
  keywords: rt,
  onCommentStart: gt,
  onCommentEnd: Ht
};
function Rt(t) {
  let e = 0;
  return /\binterface\s+[A-Za-z_$][\w$]*/.test(t) && (e += 2), /\btype\s+[A-Za-z_$][\w$]*\s*=/.test(t) && (e += 2), /\benum\s+[A-Za-z_$][\w$]*/.test(t) && (e += 2), /\b(?:implements|readonly|declare|namespace|satisfies|infer|keyof|asserts)\b/.test(t) && (e += 2), /:\s*[A-Za-z_$][\w$]*(?:<[^>\n]+>)?(?:\[\])?(?=\s*[,)=;{])/m.test(t) && (e += 1), /\b(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*:\s*/.test(t) && (e += 1), /\)\s*:\s*[A-Za-z_$][\w$]*(?:<[^>\n]+>)?(?:\[\])?\s*(?:=>|\{)/.test(t) && (e += 1), e >= 2;
}
function Mt(t, e) {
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
], [M, It, b, X, V, Pt, Zt, N, ot, et, ft] = D.map((t, e) => e);
function K(t) {
  return /^[^\S\r\n]+$/g.test(t);
}
function Kt(t) {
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
function I(t) {
  return yt(t[0]) && (t.length === 1 || G(t.slice(1)));
}
function nt(t) {
  return t === "`";
}
function st(t) {
  return t === '"' || t === "'";
}
function Qt(t) {
  return st(t) || nt(t);
}
function gt(t, e) {
  const s = t + e;
  return s === "/*" ? 2 : s === "//" ? 1 : 0;
}
function Ht(t, e) {
  return t + e === "*/" ? 2 : e === `
` ? 1 : 0;
}
function Jt(t) {
  return t[0] === "/" && !gt(t[0], t[1]);
}
function Ot(t, e) {
  const s = {
    ...zt,
    ...e
  }, l = !!(e && e.keywords instanceof Set), o = Rt(t), f = l ? s.keywords : o ? Lt : rt, { onCommentStart: u, onCommentEnd: m } = s, d = s.typeKeywords instanceof Set ? s.typeKeywords : null;
  let r = "", y = -1, h = [-1, ""], C = [-2, ""];
  const E = [];
  let _ = !1, p = 0, P = !1, Q = 0;
  const H = () => _ && !P && !p, it = () => p && !H(), k = () => !p && H() && !P && Q > 0;
  let $ = null, U = !1, J = 0, j = 0;
  const O = () => $ !== null, Nt = () => U, v = () => j > J, Ct = () => j > 0 && j === J, B = () => O() || v();
  function vt(i) {
    const n = i === `
`;
    if (it()) {
      if (O()) return b;
      const [, g] = h;
      if (I(i) && (g === "<" || g === "</"))
        return Pt;
    }
    if (k()) return Zt;
    if (O() || v()) return b;
    if (d && d.has(i)) return h[1] === "." ? M : X;
    if (f.has(i)) return h[1] === "." ? M : It;
    if (n) return et;
    if (K(i)) return ft;
    if (i.split("").every(Kt)) return N;
    if (ct(i)) return it() ? M : X;
    if (I(i)) {
      const g = h[1] === "." && I(C[1]);
      if (!B() && !g) return M;
      if (g) return V;
    }
    return b;
  }
  const a = (i, n) => {
    if (n && (r = n), r) {
      y = typeof i == "number" ? i : vt(r);
      const g = [y, r];
      y !== ft && y !== et && (C = h, h = g), E.push(g);
    }
    r = "";
  };
  for (let i = 0; i < t.length; i++) {
    const n = t[i], g = t[i - 1], S = t[i + 1], Y = g + n, T = n + S;
    if (typeof s.onQuote == "function" && n === "'" && !O() && !k() && !v()) {
      const c = s.onQuote(n, i, t);
      if (typeof c == "number" && c >= 1 && !Number.isNaN(c)) {
        const A = Math.min(c, t.length - i), x = i + A;
        a(), r = t.slice(i, x), a(M), i = x - 1;
        continue;
      }
    }
    if (st(n) && !k() && !v()) {
      a(), g !== "\\" && ($ && n === $ ? $ = null : $ || ($ = n)), a(b, n);
      continue;
    }
    if (!v() && g !== "\\n" && nt(n)) {
      a(), a(b, n), j++;
      continue;
    }
    if (v()) {
      if (g !== "\\n" && nt(n) && j > 0) {
        a(), j--, a(b, n);
        continue;
      }
      if (T === "${") {
        J++, a(b), a(N, T), i++;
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
        a(), S === "/" ? (p = 2, r = T, i++) : (p = 1, r = n), a(N);
        continue;
      }
      if (p) {
        if (n === ">" && !"/=".includes(g)) {
          a(), p === 1 ? (p = 0, Q++) : (p = 0, _ = !1), a(N, n);
          continue;
        }
        if (T === "/>" || T === "</") {
          r !== "<" && r !== "/" && a(), T === "/>" ? p = 0 : Q--, Q || (_ = !1), r = T, i++, a(N);
          continue;
        }
        if (n === "<") {
          a(), r = n, a(N);
          continue;
        }
        if (S === "-" && !B() && !k() && r) {
          a(V, r + n + S), i++;
          continue;
        }
        if (S === "=" && !B() && !K(n)) {
          K(r) && a();
          const c = r + n;
          if (I(c)) {
            a(V, c);
            continue;
          }
        }
      }
    }
    if (!p && (n === "<" && yt(S) || T === "</")) {
      let c = i - 1;
      for (; c >= 0 && /\s/.test(t[c]); ) c--;
      const A = c >= 0 ? t[c] : "", [x, F] = h;
      let L = !1, Z = !1;
      if (r && !K(r)) {
        const w = r;
        ct(w) || w === "true" || w === "false" ? L = !0 : f.has(w) && I(w) ? Z = !0 : I(w) && (L = !0);
      }
      const z = n === "<" && /[$\w\]\)]/.test(A) && (L || !Z && (x === M || x === X || x === N && (F === ")" || F === "]"))), R = n === "<" && Mt(t, i);
      !z && !R && (p = S === "/" ? 2 : 1), n === "<" && (S === "/" || mt(S)) && !z && !R && !B() && !k() && !Nt() && (_ = !0);
    }
    const At = Qt(n), bt = v(), at = !_ && Jt(T), lt = k();
    if (At || bt || st($)) r += n;
    else if (at) {
      a();
      const [c, A] = h;
      if (at && c !== -1 && !(c === N && A !== ")" || c === ot)) {
        r = n, a();
        continue;
      }
      U = !0;
      const x = i++, F = () => i >= t.length, L = () => F() || t[i] === `
`;
      let Z = !1, z = !1;
      for (; !L(); i++) {
        const R = t[i], w = t[i - 1] === "\\";
        if (!w && R === "[" && (z = !0), !w && R === "]" && (z = !1), R === "/" && !z && !w) {
          for (Z = !0; x !== i && /^[a-z]$/.test(t[i + 1]) && !L(); ) i++;
          break;
        }
      }
      U = !1, x !== i && Z ? (r = t.slice(x, i + 1), a(b)) : (r = n, a(), i = x);
    } else if (u(n, S)) {
      a();
      const c = i, A = u(n, S);
      if (A)
        for (; i < t.length && m(t[i - 1], t[i]) != A; i++) ;
      r = t.slice(c, i + 1), a(ot);
    } else n === " " || n === `
` ? n === " " && (K(r) || !r || lt) ? (r += n, S === "<" && a()) : (a(), r = n, a()) : P && n === "}" ? (a(), r = n, a(), P = !1) : lt && !tt.has(n) || v() || (G(n) === G(r[r.length - 1]) || H()) && !pt.has(n) ? r += n : (Y === "</" && (r = Y), a(), Y !== "</" && (r = n), T === "</" || T === "/>" ? (r = T, a(), i++) : tt.has(n) && a());
  }
  return a(), E;
}
function Bt(t, e) {
  const s = [], l = e && typeof e.lineClassName == "function" ? e.lineClassName : null;
  let o = 0;
  const f = (r, y) => {
    const h = l ? l(y, o) : "";
    return o++, {
      type: "element",
      tagName: "span",
      children: r,
      properties: { className: h ? `sh__line ${h}` : "sh__line" }
    };
  };
  function u(r) {
    const y = r.map(([, C]) => C).join(""), h = r.map(([C, E]) => {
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
  for (let r = 0; r < t.length; r++) {
    const y = t[r], [h, C] = y, E = r === t.length - 1;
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
var Vt = {
  TokenTypes: D,
  TokenMap: new Map(D.map((t, e) => [t, e]))
}, W = kt(), Ft = /^[a-zA-Z0-9:_\-\s]+$/, _t = /^var\(--sh-[a-z-]+\)$/;
function ut(t) {
  let e = 0;
  for (let s = 0; s < t.length; s++) e = e * 31 + t.charCodeAt(s) | 0;
  return Math.abs(e).toString(36);
}
function q(t) {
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
    return Ft.test(e) ? e : void 0;
}
function Wt(t) {
  if (!t || typeof t != "object" || Array.isArray(t)) return;
  const e = t.color;
  if (!(typeof e != "string" || !_t.test(e)))
    return { color: e };
}
function Tt(t) {
  return t.type === "text" ? t.value : t.children.map(Tt).join("");
}
function Dt(t, e) {
  const s = t.type === "text" ? `text-${ut(t.value)}` : `span-${t.className ?? "plain"}-${ut(Tt(t))}`, l = e.get(s) ?? 0;
  return e.set(s, l + 1), `${s}-${l}`;
}
function xt({ nodes: t }) {
  const e = /* @__PURE__ */ new Map();
  return t.map((s) => {
    const l = Dt(s, e);
    return s.type === "text" ? /* @__PURE__ */ (0, W.jsx)(jt.Fragment, { children: s.value }, l) : /* @__PURE__ */ (0, W.jsx)("span", {
      className: s.className,
      style: s.style,
      children: /* @__PURE__ */ (0, W.jsx)(xt, { nodes: s.children })
    }, l);
  });
}
function dt(t) {
  return /* @__PURE__ */ (0, W.jsx)(xt, { nodes: t });
}
function wt(t) {
  return t.type === "text" ? {
    type: "text",
    value: t.value
  } : t.tagName !== "span" ? null : {
    type: "span",
    className: St(t.properties?.className),
    style: Wt(t.properties?.style),
    children: t.children.map((e) => wt(e)).filter((e) => e !== null)
  };
}
function Gt(t) {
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
function qt(t) {
  const e = t.match(/\sclass=(["'])(.*?)\1/i), s = t.match(/\sstyle=(["'])(.*?)\1/i);
  if (t.match(/\s(?!class=|style=)[a-zA-Z][a-zA-Z0-9:-]*=/)) return null;
  const l = e ? St(q(e[2])) : void 0, o = s ? Gt(q(s[2])) : void 0;
  return e && !l || s && !o ? null : {
    className: l,
    style: o
  };
}
function Ut(t) {
  const e = {
    type: "span",
    children: []
  }, s = [e], l = /<\/?span(?:\s+[^>]*)?>/gi;
  let o = 0, f;
  for (f = l.exec(t); f !== null; ) {
    const m = t.slice(o, f.index);
    m && s.at(-1)?.children.push({
      type: "text",
      value: q(m)
    });
    const d = f[0];
    if (d.startsWith("</")) {
      if (s.length === 1) return null;
      s.pop();
    } else {
      const r = qt(d);
      if (!r) return null;
      const y = {
        type: "span",
        ...r,
        children: []
      };
      s.at(-1)?.children.push(y), s.push(y);
    }
    o = f.index + d.length, f = l.exec(t);
  }
  const u = t.slice(o);
  return u && s.at(-1)?.children.push({
    type: "text",
    value: q(u)
  }), s.length === 1 ? e.children : null;
}
function te(t) {
  return dt(Bt(Ot(t)).map((e) => wt(e)).filter((e) => e !== null));
}
function ee(t) {
  const e = Ut(t);
  return e ? dt(e) : t;
}
export {
  ee as n,
  te as t
};

//# sourceMappingURL=syntax-highlight-react.js.map