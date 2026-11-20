import { Z as Q, a as J, i as Z, n as q, o as tt, r as et, s as nt, t as st, u as M } from "./vendor/recharts.js";
import { n } from "./chunk-AGHRB4JF.js";
import { H as it, J as rt, K as at, U as ot, a as lt, d as ct, s as ht, v as ut, w as yt, x as Y, y as ft } from "./chunk-CSCIHK7Q.js";
var B = (function() {
  var r = /* @__PURE__ */ n(function(t, i, a, s) {
    for (a = a || {}, s = t.length; s--; a[t[s]] = i) ;
    return a;
  }, "o"), l = [1, 9], g = [1, 10], b = [
    1,
    5,
    10,
    12
  ], _ = {
    trace: /* @__PURE__ */ n(function() {
    }, "trace"),
    yy: {},
    symbols_: {
      error: 2,
      start: 3,
      SANKEY: 4,
      NEWLINE: 5,
      csv: 6,
      opt_eof: 7,
      record: 8,
      csv_tail: 9,
      EOF: 10,
      "field[source]": 11,
      COMMA: 12,
      "field[target]": 13,
      "field[value]": 14,
      field: 15,
      escaped: 16,
      non_escaped: 17,
      DQUOTE: 18,
      ESCAPED_TEXT: 19,
      NON_ESCAPED_TEXT: 20,
      $accept: 0,
      $end: 1
    },
    terminals_: {
      2: "error",
      4: "SANKEY",
      5: "NEWLINE",
      10: "EOF",
      11: "field[source]",
      12: "COMMA",
      13: "field[target]",
      14: "field[value]",
      18: "DQUOTE",
      19: "ESCAPED_TEXT",
      20: "NON_ESCAPED_TEXT"
    },
    productions_: [
      0,
      [3, 4],
      [6, 2],
      [9, 2],
      [9, 0],
      [7, 1],
      [7, 0],
      [8, 5],
      [15, 1],
      [15, 1],
      [16, 3],
      [17, 1]
    ],
    performAction: /* @__PURE__ */ n(function(i, a, s, c, y, o, L) {
      var k = o.length - 1;
      switch (y) {
        case 7:
          const w = c.findOrCreateNode(o[k - 4].trim().replaceAll('""', '"')), A = c.findOrCreateNode(o[k - 2].trim().replaceAll('""', '"')), C = parseFloat(o[k].trim());
          c.addLink(w, A, C);
          break;
        case 8:
        case 9:
        case 11:
          this.$ = o[k];
          break;
        case 10:
          this.$ = o[k - 1];
          break;
      }
    }, "anonymous"),
    table: [
      {
        3: 1,
        4: [1, 2]
      },
      { 1: [3] },
      { 5: [1, 3] },
      {
        6: 4,
        8: 5,
        15: 6,
        16: 7,
        17: 8,
        18: l,
        20: g
      },
      {
        1: [2, 6],
        7: 11,
        10: [1, 12]
      },
      r(g, [2, 4], {
        9: 13,
        5: [1, 14]
      }),
      { 12: [1, 15] },
      r(b, [2, 8]),
      r(b, [2, 9]),
      { 19: [1, 16] },
      r(b, [2, 11]),
      { 1: [2, 1] },
      { 1: [2, 5] },
      r(g, [2, 2]),
      {
        6: 17,
        8: 5,
        15: 6,
        16: 7,
        17: 8,
        18: l,
        20: g
      },
      {
        15: 18,
        16: 7,
        17: 8,
        18: l,
        20: g
      },
      { 18: [1, 19] },
      r(g, [2, 3]),
      { 12: [1, 20] },
      r(b, [2, 10]),
      {
        15: 21,
        16: 7,
        17: 8,
        18: l,
        20: g
      },
      r([
        1,
        5,
        10
      ], [2, 7])
    ],
    defaultActions: {
      11: [2, 1],
      12: [2, 5]
    },
    parseError: /* @__PURE__ */ n(function(i, a) {
      if (a.recoverable) this.trace(i);
      else {
        var s = new Error(i);
        throw s.hash = a, s;
      }
    }, "parseError"),
    parse: /* @__PURE__ */ n(function(i) {
      var a = this, s = [0], c = [], y = [null], o = [], L = this.table, k = "", w = 0, A = 0, C = 0, W = 2, N = 1, V = o.slice.call(arguments, 1), h = Object.create(this.lexer), v = { yy: {} };
      for (var O in this.yy) Object.prototype.hasOwnProperty.call(this.yy, O) && (v.yy[O] = this.yy[O]);
      h.setInput(i, v.yy), v.yy.lexer = h, v.yy.parser = this, typeof h.yylloc > "u" && (h.yylloc = {});
      var I = h.yylloc;
      o.push(I);
      var P = h.options && h.options.ranges;
      typeof v.yy.parseError == "function" ? this.parseError = v.yy.parseError : this.parseError = Object.getPrototypeOf(this).parseError;
      function z(m) {
        s.length = s.length - 2 * m, y.length = y.length - m, o.length = o.length - m;
      }
      n(z, "popStack");
      function $() {
        var m = c.pop() || h.lex() || N;
        return typeof m != "number" && (m instanceof Array && (c = m, m = c.pop()), m = a.symbols_[m] || m), m;
      }
      n($, "lex");
      for (var d, T, x, p, S, e = {}, u, E, K, D; ; ) {
        if (x = s[s.length - 1], this.defaultActions[x] ? p = this.defaultActions[x] : ((d === null || typeof d > "u") && (d = $()), p = L[x] && L[x][d]), typeof p > "u" || !p.length || !p[0]) {
          var G = "";
          D = [];
          for (u in L[x]) this.terminals_[u] && u > W && D.push("'" + this.terminals_[u] + "'");
          h.showPosition ? G = "Parse error on line " + (w + 1) + `:
` + h.showPosition() + `
Expecting ` + D.join(", ") + ", got '" + (this.terminals_[d] || d) + "'" : G = "Parse error on line " + (w + 1) + ": Unexpected " + (d == N ? "end of input" : "'" + (this.terminals_[d] || d) + "'"), this.parseError(G, {
            text: h.match,
            token: this.terminals_[d] || d,
            line: h.yylineno,
            loc: I,
            expected: D
          });
        }
        if (p[0] instanceof Array && p.length > 1) throw new Error("Parse Error: multiple actions possible at state: " + x + ", token: " + d);
        switch (p[0]) {
          case 1:
            s.push(d), y.push(h.yytext), o.push(h.yylloc), s.push(p[1]), d = null, T ? (d = T, T = null) : (A = h.yyleng, k = h.yytext, w = h.yylineno, I = h.yylloc, C > 0 && C--);
            break;
          case 2:
            if (E = this.productions_[p[1]][1], e.$ = y[y.length - E], e._$ = {
              first_line: o[o.length - (E || 1)].first_line,
              last_line: o[o.length - 1].last_line,
              first_column: o[o.length - (E || 1)].first_column,
              last_column: o[o.length - 1].last_column
            }, P && (e._$.range = [o[o.length - (E || 1)].range[0], o[o.length - 1].range[1]]), S = this.performAction.apply(e, [
              k,
              A,
              w,
              v.yy,
              p[1],
              y,
              o
            ].concat(V)), typeof S < "u") return S;
            E && (s = s.slice(0, -1 * E * 2), y = y.slice(0, -1 * E), o = o.slice(0, -1 * E)), s.push(this.productions_[p[1]][0]), y.push(e.$), o.push(e._$), K = L[s[s.length - 2]][s[s.length - 1]], s.push(K);
            break;
          case 3:
            return !0;
        }
      }
      return !0;
    }, "parse")
  };
  _.lexer = /* @__PURE__ */ (function() {
    return {
      EOF: 1,
      parseError: /* @__PURE__ */ n(function(i, a) {
        if (this.yy.parser) this.yy.parser.parseError(i, a);
        else throw new Error(i);
      }, "parseError"),
      setInput: /* @__PURE__ */ n(function(t, i) {
        return this.yy = i || this.yy || {}, this._input = t, this._more = this._backtrack = this.done = !1, this.yylineno = this.yyleng = 0, this.yytext = this.matched = this.match = "", this.conditionStack = ["INITIAL"], this.yylloc = {
          first_line: 1,
          first_column: 0,
          last_line: 1,
          last_column: 0
        }, this.options.ranges && (this.yylloc.range = [0, 0]), this.offset = 0, this;
      }, "setInput"),
      input: /* @__PURE__ */ n(function() {
        var t = this._input[0];
        return this.yytext += t, this.yyleng++, this.offset++, this.match += t, this.matched += t, t.match(/(?:\r\n?|\n).*/g) ? (this.yylineno++, this.yylloc.last_line++) : this.yylloc.last_column++, this.options.ranges && this.yylloc.range[1]++, this._input = this._input.slice(1), t;
      }, "input"),
      unput: /* @__PURE__ */ n(function(t) {
        var i = t.length, a = t.split(/(?:\r\n?|\n)/g);
        this._input = t + this._input, this.yytext = this.yytext.substr(0, this.yytext.length - i), this.offset -= i;
        var s = this.match.split(/(?:\r\n?|\n)/g);
        this.match = this.match.substr(0, this.match.length - 1), this.matched = this.matched.substr(0, this.matched.length - 1), a.length - 1 && (this.yylineno -= a.length - 1);
        var c = this.yylloc.range;
        return this.yylloc = {
          first_line: this.yylloc.first_line,
          last_line: this.yylineno + 1,
          first_column: this.yylloc.first_column,
          last_column: a ? (a.length === s.length ? this.yylloc.first_column : 0) + s[s.length - a.length].length - a[0].length : this.yylloc.first_column - i
        }, this.options.ranges && (this.yylloc.range = [c[0], c[0] + this.yyleng - i]), this.yyleng = this.yytext.length, this;
      }, "unput"),
      more: /* @__PURE__ */ n(function() {
        return this._more = !0, this;
      }, "more"),
      reject: /* @__PURE__ */ n(function() {
        if (this.options.backtrack_lexer) this._backtrack = !0;
        else return this.parseError("Lexical error on line " + (this.yylineno + 1) + `. You can only invoke reject() in the lexer when the lexer is of the backtracking persuasion (options.backtrack_lexer = true).
` + this.showPosition(), {
          text: "",
          token: null,
          line: this.yylineno
        });
        return this;
      }, "reject"),
      less: /* @__PURE__ */ n(function(t) {
        this.unput(this.match.slice(t));
      }, "less"),
      pastInput: /* @__PURE__ */ n(function() {
        var t = this.matched.substr(0, this.matched.length - this.match.length);
        return (t.length > 20 ? "..." : "") + t.substr(-20).replace(/\n/g, "");
      }, "pastInput"),
      upcomingInput: /* @__PURE__ */ n(function() {
        var t = this.match;
        return t.length < 20 && (t += this._input.substr(0, 20 - t.length)), (t.substr(0, 20) + (t.length > 20 ? "..." : "")).replace(/\n/g, "");
      }, "upcomingInput"),
      showPosition: /* @__PURE__ */ n(function() {
        var t = this.pastInput(), i = new Array(t.length + 1).join("-");
        return t + this.upcomingInput() + `
` + i + "^";
      }, "showPosition"),
      test_match: /* @__PURE__ */ n(function(t, i) {
        var a, s, c;
        if (this.options.backtrack_lexer && (c = {
          yylineno: this.yylineno,
          yylloc: {
            first_line: this.yylloc.first_line,
            last_line: this.last_line,
            first_column: this.yylloc.first_column,
            last_column: this.yylloc.last_column
          },
          yytext: this.yytext,
          match: this.match,
          matches: this.matches,
          matched: this.matched,
          yyleng: this.yyleng,
          offset: this.offset,
          _more: this._more,
          _input: this._input,
          yy: this.yy,
          conditionStack: this.conditionStack.slice(0),
          done: this.done
        }, this.options.ranges && (c.yylloc.range = this.yylloc.range.slice(0))), s = t[0].match(/(?:\r\n?|\n).*/g), s && (this.yylineno += s.length), this.yylloc = {
          first_line: this.yylloc.last_line,
          last_line: this.yylineno + 1,
          first_column: this.yylloc.last_column,
          last_column: s ? s[s.length - 1].length - s[s.length - 1].match(/\r?\n?/)[0].length : this.yylloc.last_column + t[0].length
        }, this.yytext += t[0], this.match += t[0], this.matches = t, this.yyleng = this.yytext.length, this.options.ranges && (this.yylloc.range = [this.offset, this.offset += this.yyleng]), this._more = !1, this._backtrack = !1, this._input = this._input.slice(t[0].length), this.matched += t[0], a = this.performAction.call(this, this.yy, this, i, this.conditionStack[this.conditionStack.length - 1]), this.done && this._input && (this.done = !1), a) return a;
        if (this._backtrack) {
          for (var y in c) this[y] = c[y];
          return !1;
        }
        return !1;
      }, "test_match"),
      next: /* @__PURE__ */ n(function() {
        if (this.done) return this.EOF;
        this._input || (this.done = !0);
        var t, i, a, s;
        this._more || (this.yytext = "", this.match = "");
        for (var c = this._currentRules(), y = 0; y < c.length; y++)
          if (a = this._input.match(this.rules[c[y]]), a && (!i || a[0].length > i[0].length)) {
            if (i = a, s = y, this.options.backtrack_lexer) {
              if (t = this.test_match(a, c[y]), t !== !1) return t;
              if (this._backtrack) {
                i = !1;
                continue;
              } else return !1;
            } else if (!this.options.flex) break;
          }
        return i ? (t = this.test_match(i, c[s]), t !== !1 ? t : !1) : this._input === "" ? this.EOF : this.parseError("Lexical error on line " + (this.yylineno + 1) + `. Unrecognized text.
` + this.showPosition(), {
          text: "",
          token: null,
          line: this.yylineno
        });
      }, "next"),
      lex: /* @__PURE__ */ n(function() {
        var i = this.next();
        return i || this.lex();
      }, "lex"),
      begin: /* @__PURE__ */ n(function(i) {
        this.conditionStack.push(i);
      }, "begin"),
      popState: /* @__PURE__ */ n(function() {
        return this.conditionStack.length - 1 > 0 ? this.conditionStack.pop() : this.conditionStack[0];
      }, "popState"),
      _currentRules: /* @__PURE__ */ n(function() {
        return this.conditionStack.length && this.conditionStack[this.conditionStack.length - 1] ? this.conditions[this.conditionStack[this.conditionStack.length - 1]].rules : this.conditions.INITIAL.rules;
      }, "_currentRules"),
      topState: /* @__PURE__ */ n(function(i) {
        return i = this.conditionStack.length - 1 - Math.abs(i || 0), i >= 0 ? this.conditionStack[i] : "INITIAL";
      }, "topState"),
      pushState: /* @__PURE__ */ n(function(i) {
        this.begin(i);
      }, "pushState"),
      stateStackSize: /* @__PURE__ */ n(function() {
        return this.conditionStack.length;
      }, "stateStackSize"),
      options: { "case-insensitive": !0 },
      performAction: /* @__PURE__ */ n(function(i, a, s, c) {
        switch (s) {
          case 0:
            return this.pushState("csv"), 4;
          case 1:
            return this.pushState("csv"), 4;
          case 2:
            return 10;
          case 3:
            return 5;
          case 4:
            return 12;
          case 5:
            return this.pushState("escaped_text"), 18;
          case 6:
            return 20;
          case 7:
            return this.popState("escaped_text"), 18;
          case 8:
            return 19;
        }
      }, "anonymous"),
      rules: [
        /^(?:sankey-beta\b)/i,
        /^(?:sankey\b)/i,
        /^(?:$)/i,
        /^(?:((\u000D\u000A)|(\u000A)))/i,
        /^(?:(\u002C))/i,
        /^(?:(\u0022))/i,
        /^(?:([\u0020-\u0021\u0023-\u002B\u002D-\u007E])*)/i,
        /^(?:(\u0022)(?!(\u0022)))/i,
        /^(?:(([\u0020-\u0021\u0023-\u002B\u002D-\u007E])|(\u002C)|(\u000D)|(\u000A)|(\u0022)(\u0022))*)/i
      ],
      conditions: {
        csv: {
          rules: [
            2,
            3,
            4,
            5,
            6,
            7,
            8
          ],
          inclusive: !1
        },
        escaped_text: {
          rules: [7, 8],
          inclusive: !1
        },
        INITIAL: {
          rules: [
            0,
            1,
            2,
            3,
            4,
            5,
            6,
            7,
            8
          ],
          inclusive: !0
        }
      }
    };
  })();
  function f() {
    this.yy = {};
  }
  return n(f, "Parser"), f.prototype = _, _.Parser = f, new f();
})();
B.parser = B;
var U = B, R = [], j = [], F = /* @__PURE__ */ new Map(), dt = /* @__PURE__ */ n(() => {
  R = [], j = [], F = /* @__PURE__ */ new Map(), lt();
}, "clear"), pt = class {
  constructor(r, l, g = 0) {
    this.source = r, this.target = l, this.value = g;
  }
  static {
    n(this, "SankeyLink");
  }
}, gt = /* @__PURE__ */ n((r, l, g) => {
  R.push(new pt(r, l, g));
}, "addLink"), mt = class {
  constructor(r) {
    this.ID = r;
  }
  static {
    n(this, "SankeyNode");
  }
}, _t = {
  nodesMap: F,
  getConfig: /* @__PURE__ */ n(() => Y().sankey, "getConfig"),
  getNodes: /* @__PURE__ */ n(() => j, "getNodes"),
  getLinks: /* @__PURE__ */ n(() => R, "getLinks"),
  getGraph: /* @__PURE__ */ n(() => ({
    nodes: j.map((r) => ({ id: r.ID })),
    links: R.map((r) => ({
      source: r.source.ID,
      target: r.target.ID,
      value: r.value
    }))
  }), "getGraph"),
  addLink: gt,
  findOrCreateNode: /* @__PURE__ */ n((r) => {
    r = ht.sanitizeText(r, Y());
    let l = F.get(r);
    return l === void 0 && (l = new mt(r), F.set(r, l), j.push(l)), l;
  }, "findOrCreateNode"),
  getAccTitle: ft,
  setAccTitle: ot,
  getAccDescription: ut,
  setAccDescription: it,
  getDiagramTitle: yt,
  setDiagramTitle: at,
  clear: dt
}, H = class X {
  static {
    n(this, "Uid");
  }
  static {
    this.count = 0;
  }
  static next(l) {
    return new X(l + ++X.count);
  }
  constructor(l) {
    this.id = l, this.href = `#${l}`;
  }
  toString() {
    return "url(" + this.href + ")";
  }
}, kt = {
  left: J,
  right: tt,
  center: et,
  justify: Z
}, xt = /* @__PURE__ */ n((r) => {
  let l = 0, g = 0;
  for (const b of r) {
    const _ = b.value ?? 0;
    _ > l && (l = _, g = b.layer ?? 0);
  }
  return g;
}, "findCentralNodeLayer"), bt = { draw: /* @__PURE__ */ n(function(r, l, g, b) {
  const { securityLevel: _, sankey: f } = Y(), t = ct.sankey;
  let i;
  _ === "sandbox" && (i = M("#i" + l));
  const a = _ === "sandbox" ? M(i.nodes()[0].contentDocument.body) : M("body"), s = _ === "sandbox" ? a.select(`[id="${l}"]`) : M(`[id="${l}"]`), c = f?.width ?? t.width, y = f?.height ?? t.width, o = f?.useMaxWidth ?? t.useMaxWidth, L = f?.nodeAlignment ?? t.nodeAlignment, k = f?.prefix ?? t.prefix, w = f?.suffix ?? t.suffix, A = f?.showValues ?? t.showValues, C = f?.nodeWidth ?? t.nodeWidth ?? 10, W = f?.nodePadding ?? t.nodePadding ?? 12, N = f?.labelStyle ?? t.labelStyle ?? "legacy", V = f?.nodeColors ?? {}, h = b.db.getGraph(), v = kt[L];
  q().nodeId((e) => e.id).nodeWidth(C).nodePadding(W + (A ? 15 : 0)).nodeAlign(v).extent([[0, 0], [c, y]])(h);
  const O = xt(h.nodes), I = Q(nt), P = /* @__PURE__ */ n((e) => V[e] ?? I(e), "getNodeColor");
  s.append("g").attr("class", "nodes").selectAll(".node").data(h.nodes).join("g").attr("class", "node").attr("id", (e) => (e.uid = H.next("node-")).id).attr("transform", function(e) {
    return "translate(" + e.x0 + "," + e.y0 + ")";
  }).attr("x", (e) => e.x0).attr("y", (e) => e.y0).append("rect").attr("height", (e) => e.y1 - e.y0).attr("width", (e) => e.x1 - e.x0).attr("fill", (e) => P(e.id));
  const z = /* @__PURE__ */ n(({ id: e, value: u }) => A ? `${e}
${k}${Math.round(u * 100) / 100}${w}` : e, "getText"), $ = /* @__PURE__ */ n((e) => N === "outlined" ? (e.layer ?? 0) < O ? {
    x: e.x0 - 6,
    anchor: "end"
  } : {
    x: e.x1 + 6,
    anchor: "start"
  } : e.x0 < c / 2 ? {
    x: e.x1 + 6,
    anchor: "start"
  } : {
    x: e.x0 - 6,
    anchor: "end"
  }, "getLabelPosition"), d = s.append("g").attr("class", "node-labels").attr("font-size", 14), T = /* @__PURE__ */ n((e) => d.selectAll(e ? `.${e}` : "text").data(h.nodes).join("text").attr("class", e ?? null).attr("x", (u) => $(u).x).attr("y", (u) => (u.y1 + u.y0) / 2).attr("dy", `${A ? "0" : "0.35"}em`).attr("text-anchor", (u) => $(u).anchor).text(z), "appendLabel");
  N === "outlined" ? (T("sankey-label-bg"), T("sankey-label-fg")) : T();
  const x = s.append("g").attr("class", "links").attr("fill", "none").attr("stroke-opacity", 0.5).selectAll(".link").data(h.links).join("g").attr("class", "link").style("mix-blend-mode", "multiply"), p = f?.linkColor ?? "gradient";
  if (p === "gradient") {
    const e = x.append("linearGradient").attr("id", (u) => (u.uid = H.next("linearGradient-")).id).attr("gradientUnits", "userSpaceOnUse").attr("x1", (u) => u.source.x1).attr("x2", (u) => u.target.x0);
    e.append("stop").attr("offset", "0%").attr("stop-color", (u) => P(u.source.id)), e.append("stop").attr("offset", "100%").attr("stop-color", (u) => P(u.target.id));
  }
  let S;
  switch (p) {
    case "gradient":
      S = /* @__PURE__ */ n((e) => e.uid, "coloring");
      break;
    case "source":
      S = /* @__PURE__ */ n((e) => P(e.source.id), "coloring");
      break;
    case "target":
      S = /* @__PURE__ */ n((e) => P(e.target.id), "coloring");
      break;
    default:
      S = p;
  }
  x.append("path").attr("d", st()).attr("stroke", S).attr("stroke-width", (e) => Math.max(1, e.width)), rt(void 0, s, 0, o);
}, "draw") }, vt = /* @__PURE__ */ n((r) => r.replaceAll(/^[^\S\n\r]+|[^\S\n\r]+$/g, "").replaceAll(/([\n\r])+/g, `
`).trim(), "prepareTextForParsing"), St = /* @__PURE__ */ n((r) => `.label {
    font-family: ${r.fontFamily};
  }

  .node-labels {
    font-family: ${r.fontFamily};
  }

  /* Outlined label style - background stroke for better readability */
  .sankey-label-bg {
    stroke: ${r.mainBkg || r.background || "#fff"};
    stroke-width: 4px;
    stroke-linejoin: round;
    paint-order: stroke;
  }

  /* Foreground label text */
  .sankey-label-fg {
    fill: ${r.textColor};
  }

  /* Node styling */
  .node rect {
    shape-rendering: crispEdges;
  }

  /* Link styling */
  .link {
    fill: none;
    stroke-opacity: 0.5;
    mix-blend-mode: multiply;
  }
`, "getStyles"), Et = U.parse.bind(U);
U.parse = (r) => Et(vt(r));
var Pt = {
  styles: St,
  parser: U,
  db: _t,
  renderer: bt
};
export {
  Pt as diagram
};

//# sourceMappingURL=sankeyDiagram-5OEKKPKP.js.map