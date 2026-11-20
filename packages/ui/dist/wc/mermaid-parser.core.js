import { _ as o, a as c, c as C, d as E, f as M, g as t, h as G, i as v, l, m as P, n as m, o as B, p as R, r as N, s as A, t as u, u as I, v as d, y as i } from "./chunk-NNHCCRGN.js";
var x = class extends u {
  static {
    t(this, "ArchitectureTokenBuilder");
  }
  constructor() {
    super(["architecture"]);
  }
}, _ = class extends m {
  static {
    t(this, "ArchitectureValueConverter");
  }
  runCustomConverter(e, r, a) {
    if (e.name === "ARCH_ICON") return r.replace(/[()]/g, "").trim();
    if (e.name === "ARCH_TEXT_ICON") return r.replace(/["()]/g, "");
    if (e.name === "ARCH_TITLE") {
      let s = r.replace(/^\[|]$/g, "").trim();
      return (s.startsWith('"') && s.endsWith('"') || s.startsWith("'") && s.endsWith("'")) && (s = s.slice(1, -1), s = s.replace(/\\"/g, '"').replace(/\\'/g, "'")), s.trim();
    }
  }
}, L = { parser: {
  TokenBuilder: /* @__PURE__ */ t(() => new x(), "TokenBuilder"),
  ValueConverter: /* @__PURE__ */ t(() => new _(), "ValueConverter")
} };
function $(e = c) {
  const r = i(d(e), l), a = i(o({ shared: r }), N, L);
  return r.ServiceRegistry.register(a), {
    shared: r,
    Architecture: a
  };
}
t($, "createArchitectureServices");
var W = class extends u {
  static {
    t(this, "EventModelingTokenBuilder");
  }
  constructor() {
    super(["eventmodeling"]);
  }
}, T = /* @__PURE__ */ new Set(["cmd", "command"]), g = /* @__PURE__ */ new Set(["evt", "event"]), h = /* @__PURE__ */ new Set(["rmo", "readmodel"]), S = /* @__PURE__ */ new Set(["pcr", "processor"]), w = /* @__PURE__ */ new Set(["ui"]);
function k(e) {
  const r = e.validation.EventModelingValidator, a = e.validation.ValidationRegistry;
  if (a) {
    const s = {
      EmTimeFrame: r.checkSourceFrameTypes.bind(r),
      EmResetFrame: r.checkSourceFrameTypes.bind(r)
    };
    a.register(s, r);
  }
}
t(k, "registerValidationChecks");
var b = class {
  static {
    t(this, "EventModelingValidator");
  }
  checkSourceFrameTypes(e, r) {
    e.sourceFrames.length !== 0 && (T.has(e.modelEntityType) ? this.validateSources(e, /* @__PURE__ */ new Set([...w, ...S]), "command", "ui or processor", r) : g.has(e.modelEntityType) ? this.validateSources(e, T, "event", "command", r) : h.has(e.modelEntityType) ? this.validateSources(e, g, "read model", "event", r) : S.has(e.modelEntityType) ? this.validateSources(e, h, "processor", "read model", r) : w.has(e.modelEntityType) && this.validateSources(e, h, "ui", "read model", r));
  }
  validateSources(e, r, a, s, V) {
    for (const y of e.sourceFrames) {
      const p = y.ref;
      p !== void 0 && !r.has(p.modelEntityType) && V("error", `A ${a} can only receive input from a ${s}, not from '${p.modelEntityType}'.`, {
        node: e,
        property: "sourceFrames"
      });
    }
  }
}, D = {
  parser: {
    TokenBuilder: /* @__PURE__ */ t(() => new W(), "TokenBuilder"),
    ValueConverter: /* @__PURE__ */ t(() => new v(), "ValueConverter")
  },
  validation: { EventModelingValidator: /* @__PURE__ */ t(() => new b(), "EventModelingValidator") }
};
function F(e = c) {
  const r = i(d(e), l), a = i(o({ shared: r }), B, D);
  return r.ServiceRegistry.register(a), k(a), {
    shared: r,
    EventModel: a
  };
}
t(F, "createEventModelingServices");
var O = class extends u {
  static {
    t(this, "GitGraphTokenBuilder");
  }
  constructor() {
    super(["gitGraph"]);
  }
}, Y = { parser: {
  TokenBuilder: /* @__PURE__ */ t(() => new O(), "TokenBuilder"),
  ValueConverter: /* @__PURE__ */ t(() => new v(), "ValueConverter")
} };
function U(e = c) {
  const r = i(d(e), l), a = i(o({ shared: r }), A, Y);
  return r.ServiceRegistry.register(a), {
    shared: r,
    GitGraph: a
  };
}
t(U, "createGitGraphServices");
var j = class extends u {
  static {
    t(this, "InfoTokenBuilder");
  }
  constructor() {
    super(["info", "showInfo"]);
  }
}, z = { parser: {
  TokenBuilder: /* @__PURE__ */ t(() => new j(), "TokenBuilder"),
  ValueConverter: /* @__PURE__ */ t(() => new v(), "ValueConverter")
} };
function H(e = c) {
  const r = i(d(e), l), a = i(o({ shared: r }), C, z);
  return r.ServiceRegistry.register(a), {
    shared: r,
    Info: a
  };
}
t(H, "createInfoServices");
var K = class extends u {
  static {
    t(this, "PacketTokenBuilder");
  }
  constructor() {
    super(["packet"]);
  }
}, X = { parser: {
  TokenBuilder: /* @__PURE__ */ t(() => new K(), "TokenBuilder"),
  ValueConverter: /* @__PURE__ */ t(() => new v(), "ValueConverter")
} };
function Z(e = c) {
  const r = i(d(e), l), a = i(o({ shared: r }), I, X);
  return r.ServiceRegistry.register(a), {
    shared: r,
    Packet: a
  };
}
t(Z, "createPacketServices");
var q = class extends u {
  static {
    t(this, "PieTokenBuilder");
  }
  constructor() {
    super(["pie", "showData"]);
  }
}, J = class extends m {
  static {
    t(this, "PieValueConverter");
  }
  runCustomConverter(e, r, a) {
    if (e.name === "PIE_SECTION_LABEL")
      return r.replace(/"/g, "").trim();
  }
}, Q = { parser: {
  TokenBuilder: /* @__PURE__ */ t(() => new q(), "TokenBuilder"),
  ValueConverter: /* @__PURE__ */ t(() => new J(), "ValueConverter")
} };
function ee(e = c) {
  const r = i(d(e), l), a = i(o({ shared: r }), E, Q);
  return r.ServiceRegistry.register(a), {
    shared: r,
    Pie: a
  };
}
t(ee, "createPieServices");
var re = class extends u {
  static {
    t(this, "RadarTokenBuilder");
  }
  constructor() {
    super(["radar-beta"]);
  }
}, te = { parser: {
  TokenBuilder: /* @__PURE__ */ t(() => new re(), "TokenBuilder"),
  ValueConverter: /* @__PURE__ */ t(() => new v(), "ValueConverter")
} };
function ae(e = c) {
  const r = i(d(e), l), a = i(o({ shared: r }), M, te);
  return r.ServiceRegistry.register(a), {
    shared: r,
    Radar: a
  };
}
t(ae, "createRadarServices");
var se = class extends m {
  static {
    t(this, "TreeViewValueConverter");
  }
  runCustomConverter(e, r, a) {
    if (e.name === "INDENTATION") return r?.length || 0;
    if (e.name === "STRING2") return r.substring(1, r.length - 1);
  }
}, ie = class extends u {
  static {
    t(this, "TreeViewTokenBuilder");
  }
  constructor() {
    super(["treeView-beta"]);
  }
}, ne = { parser: {
  TokenBuilder: /* @__PURE__ */ t(() => new ie(), "TokenBuilder"),
  ValueConverter: /* @__PURE__ */ t(() => new se(), "ValueConverter")
} };
function oe(e = c) {
  const r = i(d(e), l), a = i(o({ shared: r }), R, ne);
  return r.ServiceRegistry.register(a), {
    shared: r,
    TreeView: a
  };
}
t(oe, "createTreeViewServices");
var ce = class extends u {
  static {
    t(this, "TreemapTokenBuilder");
  }
  constructor() {
    super(["treemap"]);
  }
}, le = /classDef\s+([A-Z_a-z]\w+)(?:\s+([^\n\r;]*))?;?/, de = class extends m {
  static {
    t(this, "TreemapValueConverter");
  }
  runCustomConverter(e, r, a) {
    if (e.name === "NUMBER2") return parseFloat(r.replace(/,/g, ""));
    if (e.name === "SEPARATOR") return r.substring(1, r.length - 1);
    if (e.name === "STRING2") return r.substring(1, r.length - 1);
    if (e.name === "INDENTATION") return r.length;
    if (e.name === "ClassDef") {
      if (typeof r != "string") return r;
      const s = le.exec(r);
      if (s) return {
        $type: "ClassDefStatement",
        className: s[1],
        styleText: s[2] || void 0
      };
    }
  }
};
function f(e) {
  const r = e.validation.TreemapValidator, a = e.validation.ValidationRegistry;
  if (a) {
    const s = { Treemap: r.checkSingleRoot.bind(r) };
    a.register(s, r);
  }
}
t(f, "registerValidationChecks");
var ue = class {
  static {
    t(this, "TreemapValidator");
  }
  checkSingleRoot(e, r) {
    let a;
    for (const s of e.TreemapRows)
      s.item && (a === void 0 && s.indent === void 0 ? a = 0 : s.indent === void 0 ? r("error", "Multiple root nodes are not allowed in a treemap.", {
        node: s,
        property: "item"
      }) : a !== void 0 && a >= parseInt(s.indent, 10) && r("error", "Multiple root nodes are not allowed in a treemap.", {
        node: s,
        property: "item"
      }));
  }
}, ve = {
  parser: {
    TokenBuilder: /* @__PURE__ */ t(() => new ce(), "TokenBuilder"),
    ValueConverter: /* @__PURE__ */ t(() => new de(), "ValueConverter")
  },
  validation: { TreemapValidator: /* @__PURE__ */ t(() => new ue(), "TreemapValidator") }
};
function me(e = c) {
  const r = i(d(e), l), a = i(o({ shared: r }), P, ve);
  return r.ServiceRegistry.register(a), f(a), {
    shared: r,
    Treemap: a
  };
}
t(me, "createTreemapServices");
var pe = class extends m {
  static {
    t(this, "WardleyValueConverter");
  }
  runCustomConverter(e, r, a) {
    if (e.name.toUpperCase() === "LINK_LABEL")
      return r.substring(1).trim();
  }
}, he = { parser: { ValueConverter: /* @__PURE__ */ t(() => new pe(), "ValueConverter") } };
function Te(e = c) {
  const r = i(d(e), l), a = i(o({ shared: r }), G, he);
  return r.ServiceRegistry.register(a), {
    shared: r,
    Wardley: a
  };
}
t(Te, "createWardleyServices");
var n = {}, ge = {
  info: /* @__PURE__ */ t(async () => {
    const { createInfoServices: e } = await import("./info-J43DQDTF.js");
    n.info = e().Info.parser.LangiumParser;
  }, "info"),
  packet: /* @__PURE__ */ t(async () => {
    const { createPacketServices: e } = await import("./packet-YPE3B663.js");
    n.packet = e().Packet.parser.LangiumParser;
  }, "packet"),
  pie: /* @__PURE__ */ t(async () => {
    const { createPieServices: e } = await import("./pie-LRSECV5Y.js");
    n.pie = e().Pie.parser.LangiumParser;
  }, "pie"),
  treeView: /* @__PURE__ */ t(async () => {
    const { createTreeViewServices: e } = await import("./treeView-BLDUP644.js");
    n.treeView = e().TreeView.parser.LangiumParser;
  }, "treeView"),
  architecture: /* @__PURE__ */ t(async () => {
    const { createArchitectureServices: e } = await import("./architecture-7EHR7CIX.js");
    n.architecture = e().Architecture.parser.LangiumParser;
  }, "architecture"),
  gitGraph: /* @__PURE__ */ t(async () => {
    const { createGitGraphServices: e } = await import("./gitGraph-WXDBUCRP.js");
    n.gitGraph = e().GitGraph.parser.LangiumParser;
  }, "gitGraph"),
  eventmodeling: /* @__PURE__ */ t(async () => {
    const { createEventModelingServices: e } = await import("./eventmodeling-FCH6USID.js");
    n.eventmodeling = e().EventModel.parser.LangiumParser;
  }, "eventmodeling"),
  radar: /* @__PURE__ */ t(async () => {
    const { createRadarServices: e } = await import("./radar-GUYGQ44K.js");
    n.radar = e().Radar.parser.LangiumParser;
  }, "radar"),
  treemap: /* @__PURE__ */ t(async () => {
    const { createTreemapServices: e } = await import("./treemap-LRROVOQU.js");
    n.treemap = e().Treemap.parser.LangiumParser;
  }, "treemap"),
  wardley: /* @__PURE__ */ t(async () => {
    const { createWardleyServices: e } = await import("./wardley-L42UT6IY.js");
    n.wardley = e().Wardley.parser.LangiumParser;
  }, "wardley")
};
async function Se(e, r) {
  const a = ge[e];
  if (!a) throw new Error(`Unknown diagram type: ${e}`);
  n[e] || await a();
  const s = n[e].parse(r);
  if (s.lexerErrors.length > 0 || s.parserErrors.length > 0) throw new we(s);
  return s.value;
}
t(Se, "parse");
var we = class extends Error {
  constructor(e) {
    const r = e.lexerErrors.map((s) => `Lexer error on line ${s.line !== void 0 && !isNaN(s.line) ? s.line : "?"}, column ${s.column !== void 0 && !isNaN(s.column) ? s.column : "?"}: ${s.message}`).join(`
`), a = e.parserErrors.map((s) => `Parse error on line ${s.token.startLine !== void 0 && !isNaN(s.token.startLine) ? s.token.startLine : "?"}, column ${s.token.startColumn !== void 0 && !isNaN(s.token.startColumn) ? s.token.startColumn : "?"}: ${s.message}`).join(`
`);
    super(`Parsing failed: ${r} ${a}`), this.result = e;
  }
  static {
    t(this, "MermaidParseError");
  }
};
export {
  U as _,
  me as a,
  L as b,
  te as c,
  ee as d,
  X as f,
  Y as g,
  H as h,
  ve as i,
  ae as l,
  z as m,
  he as n,
  ne as o,
  Z as p,
  Te as r,
  oe as s,
  Se as t,
  Q as u,
  D as v,
  $ as x,
  F as y
};

//# sourceMappingURL=mermaid-parser.core.js.map