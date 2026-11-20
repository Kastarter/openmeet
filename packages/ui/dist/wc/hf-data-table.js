import { a as Sn } from "./rolldown-runtime.js";
import { i as Bn, r as qn, t as Wn } from "./vendor/react.js";
import { t as Me } from "./dist.js";
import { t as Un } from "./createLucideIcon.js";
import { t as Kn } from "./arrow-down.js";
import { t as Xn } from "./arrow-up.js";
import { t as Jn } from "./chevron-right.js";
import { t as Yn } from "./Pagination.js";
import { t as Qn } from "./circle-question-mark.js";
import { t as Zn } from "./Avatar.js";
import { n as b } from "./utils.js";
import { t as eo } from "./Badge.js";
import { a as qe, i as to, o as no, t as oo, u as io } from "./_shared.js";
import { t as so } from "./Tooltip.js";
import { t as en } from "./checkbox.js";
import { a as ro, i as lo, n as _t, o as ge, r as ao, t as tn } from "./table2.js";
var uo = [["path", {
  d: "m7 15 5 5 5-5",
  key: "1hf1tw"
}], ["path", {
  d: "m7 9 5-5 5 5",
  key: "sgt6xg"
}]], go = Un("chevrons-up-down", uo);
function te(e, n) {
  return typeof e == "function" ? e(n) : e;
}
function T(e, n) {
  return (t) => {
    n.setState((o) => ({
      ...o,
      [e]: te(t, o[e])
    }));
  };
}
function Ye(e) {
  return e instanceof Function;
}
function co(e) {
  return Array.isArray(e) && e.every((n) => typeof n == "number");
}
function vn(e, n) {
  const t = [], o = (i) => {
    i.forEach((s) => {
      t.push(s);
      const r = n(s);
      r != null && r.length && o(r);
    });
  };
  return o(e), t;
}
function C(e, n, t) {
  let o = [], i;
  return (s) => {
    let r;
    t.key && t.debug && (r = Date.now());
    const l = e(s);
    if (!(l.length !== o.length || l.some((d, g) => o[g] !== d))) return i;
    o = l;
    let a;
    if (t.key && t.debug && (a = Date.now()), i = n(...l), t == null || t.onChange == null || t.onChange(i), t.key && t.debug && t != null && t.debug()) {
      const d = Math.round((Date.now() - r) * 100) / 100, g = Math.round((Date.now() - a) * 100) / 100, c = g / 16, f = (u, h) => {
        for (u = String(u); u.length < h; ) u = " " + u;
        return u;
      };
      console.info(`%c⏱ ${f(g, 5)} /${f(d, 5)} ms`, `
            font-size: .6rem;
            font-weight: bold;
            color: hsl(${Math.max(0, Math.min(120 - 120 * c, 120))}deg 100% 31%);`, t?.key);
    }
    return i;
  };
}
function w(e, n, t, o) {
  return {
    debug: () => {
      var i;
      return (i = e?.debugAll) != null ? i : e[n];
    },
    key: !1,
    onChange: o
  };
}
function fo(e, n, t, o) {
  const i = () => {
    var r;
    return (r = s.getValue()) != null ? r : e.options.renderFallbackValue;
  }, s = {
    id: `${n.id}_${t.id}`,
    row: n,
    column: t,
    getValue: () => n.getValue(o),
    renderValue: i,
    getContext: C(() => [
      e,
      t,
      n,
      s
    ], (r, l, a, d) => ({
      table: r,
      column: l,
      row: a,
      cell: d,
      getValue: d.getValue,
      renderValue: d.renderValue
    }), w(e.options, "debugCells", "cell.getContext"))
  };
  return e._features.forEach((r) => {
    r.createCell == null || r.createCell(s, t, n, e);
  }, {}), s;
}
function ho(e, n, t, o) {
  var i, s;
  const r = {
    ...e._getDefaultColumnDef(),
    ...n
  }, l = r.accessorKey;
  let a = (i = (s = r.id) != null ? s : l ? typeof String.prototype.replaceAll == "function" ? l.replaceAll(".", "_") : l.replace(/\./g, "_") : void 0) != null ? i : typeof r.header == "string" ? r.header : void 0, d;
  if (r.accessorFn ? d = r.accessorFn : l && (l.includes(".") ? d = (c) => {
    let f = c;
    for (const h of l.split(".")) {
      var u;
      f = (u = f) == null ? void 0 : u[h];
    }
    return f;
  } : d = (c) => c[r.accessorKey]), !a) throw new Error();
  let g = {
    id: `${String(a)}`,
    accessorFn: d,
    parent: o,
    depth: t,
    columnDef: r,
    columns: [],
    getFlatColumns: C(() => [!0], () => {
      var c;
      return [g, ...(c = g.columns) == null ? void 0 : c.flatMap((f) => f.getFlatColumns())];
    }, w(e.options, "debugColumns", "column.getFlatColumns")),
    getLeafColumns: C(() => [e._getOrderColumnsFn()], (c) => {
      var f;
      return (f = g.columns) != null && f.length ? c(g.columns.flatMap((u) => u.getLeafColumns())) : [g];
    }, w(e.options, "debugColumns", "column.getLeafColumns"))
  };
  for (const c of e._features) c.createColumn == null || c.createColumn(g, e);
  return g;
}
var A = "debugHeaders";
function nn(e, n, t) {
  var o;
  let i = {
    id: (o = t.id) != null ? o : n.id,
    column: n,
    index: t.index,
    isPlaceholder: !!t.isPlaceholder,
    placeholderId: t.placeholderId,
    depth: t.depth,
    subHeaders: [],
    colSpan: 0,
    rowSpan: 0,
    headerGroup: null,
    getLeafHeaders: () => {
      const s = [], r = (l) => {
        l.subHeaders && l.subHeaders.length && l.subHeaders.map(r), s.push(l);
      };
      return r(i), s;
    },
    getContext: () => ({
      table: e,
      header: i,
      column: n
    })
  };
  return e._features.forEach((s) => {
    s.createHeader == null || s.createHeader(i, e);
  }), i;
}
var po = { createTable: (e) => {
  e.getHeaderGroups = C(() => [
    e.getAllColumns(),
    e.getVisibleLeafColumns(),
    e.getState().columnPinning.left,
    e.getState().columnPinning.right
  ], (n, t, o, i) => {
    var s, r;
    const l = (s = o?.map((g) => t.find((c) => c.id === g)).filter(Boolean)) != null ? s : [], a = (r = i?.map((g) => t.find((c) => c.id === g)).filter(Boolean)) != null ? r : [], d = t.filter((g) => !(o != null && o.includes(g.id)) && !(i != null && i.includes(g.id)));
    return We(n, [
      ...l,
      ...d,
      ...a
    ], e);
  }, w(e.options, A, "getHeaderGroups")), e.getCenterHeaderGroups = C(() => [
    e.getAllColumns(),
    e.getVisibleLeafColumns(),
    e.getState().columnPinning.left,
    e.getState().columnPinning.right
  ], (n, t, o, i) => (t = t.filter((s) => !(o != null && o.includes(s.id)) && !(i != null && i.includes(s.id))), We(n, t, e, "center")), w(e.options, A, "getCenterHeaderGroups")), e.getLeftHeaderGroups = C(() => [
    e.getAllColumns(),
    e.getVisibleLeafColumns(),
    e.getState().columnPinning.left
  ], (n, t, o) => {
    var i;
    return We(n, (i = o?.map((s) => t.find((r) => r.id === s)).filter(Boolean)) != null ? i : [], e, "left");
  }, w(e.options, A, "getLeftHeaderGroups")), e.getRightHeaderGroups = C(() => [
    e.getAllColumns(),
    e.getVisibleLeafColumns(),
    e.getState().columnPinning.right
  ], (n, t, o) => {
    var i;
    return We(n, (i = o?.map((s) => t.find((r) => r.id === s)).filter(Boolean)) != null ? i : [], e, "right");
  }, w(e.options, A, "getRightHeaderGroups")), e.getFooterGroups = C(() => [e.getHeaderGroups()], (n) => [...n].reverse(), w(e.options, A, "getFooterGroups")), e.getLeftFooterGroups = C(() => [e.getLeftHeaderGroups()], (n) => [...n].reverse(), w(e.options, A, "getLeftFooterGroups")), e.getCenterFooterGroups = C(() => [e.getCenterHeaderGroups()], (n) => [...n].reverse(), w(e.options, A, "getCenterFooterGroups")), e.getRightFooterGroups = C(() => [e.getRightHeaderGroups()], (n) => [...n].reverse(), w(e.options, A, "getRightFooterGroups")), e.getFlatHeaders = C(() => [e.getHeaderGroups()], (n) => n.map((t) => t.headers).flat(), w(e.options, A, "getFlatHeaders")), e.getLeftFlatHeaders = C(() => [e.getLeftHeaderGroups()], (n) => n.map((t) => t.headers).flat(), w(e.options, A, "getLeftFlatHeaders")), e.getCenterFlatHeaders = C(() => [e.getCenterHeaderGroups()], (n) => n.map((t) => t.headers).flat(), w(e.options, A, "getCenterFlatHeaders")), e.getRightFlatHeaders = C(() => [e.getRightHeaderGroups()], (n) => n.map((t) => t.headers).flat(), w(e.options, A, "getRightFlatHeaders")), e.getCenterLeafHeaders = C(() => [e.getCenterFlatHeaders()], (n) => n.filter((t) => {
    var o;
    return !((o = t.subHeaders) != null && o.length);
  }), w(e.options, A, "getCenterLeafHeaders")), e.getLeftLeafHeaders = C(() => [e.getLeftFlatHeaders()], (n) => n.filter((t) => {
    var o;
    return !((o = t.subHeaders) != null && o.length);
  }), w(e.options, A, "getLeftLeafHeaders")), e.getRightLeafHeaders = C(() => [e.getRightFlatHeaders()], (n) => n.filter((t) => {
    var o;
    return !((o = t.subHeaders) != null && o.length);
  }), w(e.options, A, "getRightLeafHeaders")), e.getLeafHeaders = C(() => [
    e.getLeftHeaderGroups(),
    e.getCenterHeaderGroups(),
    e.getRightHeaderGroups()
  ], (n, t, o) => {
    var i, s, r, l, a, d;
    return [
      ...(i = (s = n[0]) == null ? void 0 : s.headers) != null ? i : [],
      ...(r = (l = t[0]) == null ? void 0 : l.headers) != null ? r : [],
      ...(a = (d = o[0]) == null ? void 0 : d.headers) != null ? a : []
    ].map((g) => g.getLeafHeaders()).flat();
  }, w(e.options, A, "getLeafHeaders"));
} };
function We(e, n, t, o) {
  var i, s;
  let r = 0;
  const l = function(c, f) {
    f === void 0 && (f = 1), r = Math.max(r, f), c.filter((u) => u.getIsVisible()).forEach((u) => {
      var h;
      (h = u.columns) != null && h.length && l(u.columns, f + 1);
    }, 0);
  };
  l(e);
  let a = [];
  const d = (c, f) => {
    const u = {
      depth: f,
      id: [o, `${f}`].filter(Boolean).join("_"),
      headers: []
    }, h = [];
    c.forEach((p) => {
      const v = [...h].reverse()[0], m = p.column.depth === u.depth;
      let S, F = !1;
      if (m && p.column.parent ? S = p.column.parent : (S = p.column, F = !0), v && v?.column === S) v.subHeaders.push(p);
      else {
        const M = nn(t, S, {
          id: [
            o,
            f,
            S.id,
            p?.id
          ].filter(Boolean).join("_"),
          isPlaceholder: F,
          placeholderId: F ? `${h.filter((x) => x.column === S).length}` : void 0,
          depth: f,
          index: h.length
        });
        M.subHeaders.push(p), h.push(M);
      }
      u.headers.push(p), p.headerGroup = u;
    }), a.push(u), f > 0 && d(h, f - 1);
  };
  d(n.map((c, f) => nn(t, c, {
    depth: r,
    index: f
  })), r - 1), a.reverse();
  const g = (c) => c.filter((f) => f.column.getIsVisible()).map((f) => {
    let u = 0, h = 0, p = [0];
    f.subHeaders && f.subHeaders.length ? (p = [], g(f.subHeaders).forEach((m) => {
      let { colSpan: S, rowSpan: F } = m;
      u += S, p.push(F);
    })) : u = 1;
    const v = Math.min(...p);
    return h = h + v, f.colSpan = u, f.rowSpan = h, {
      colSpan: u,
      rowSpan: h
    };
  });
  return g((i = (s = a[0]) == null ? void 0 : s.headers) != null ? i : []), a;
}
var Qe = (e, n, t, o, i, s, r) => {
  let l = {
    id: n,
    index: o,
    original: t,
    depth: i,
    parentId: r,
    _valuesCache: {},
    _uniqueValuesCache: {},
    getValue: (a) => {
      if (l._valuesCache.hasOwnProperty(a)) return l._valuesCache[a];
      const d = e.getColumn(a);
      if (d != null && d.accessorFn)
        return l._valuesCache[a] = d.accessorFn(l.original, o), l._valuesCache[a];
    },
    getUniqueValues: (a) => {
      if (l._uniqueValuesCache.hasOwnProperty(a)) return l._uniqueValuesCache[a];
      const d = e.getColumn(a);
      if (d != null && d.accessorFn)
        return d.columnDef.getUniqueValues ? (l._uniqueValuesCache[a] = d.columnDef.getUniqueValues(l.original, o), l._uniqueValuesCache[a]) : (l._uniqueValuesCache[a] = [l.getValue(a)], l._uniqueValuesCache[a]);
    },
    renderValue: (a) => {
      var d;
      return (d = l.getValue(a)) != null ? d : e.options.renderFallbackValue;
    },
    subRows: s ?? [],
    getLeafRows: () => vn(l.subRows, (a) => a.subRows),
    getParentRow: () => l.parentId ? e.getRow(l.parentId, !0) : void 0,
    getParentRows: () => {
      let a = [], d = l;
      for (; ; ) {
        const g = d.getParentRow();
        if (!g) break;
        a.push(g), d = g;
      }
      return a.reverse();
    },
    getAllCells: C(() => [e.getAllLeafColumns()], (a) => a.map((d) => fo(e, l, d, d.id)), w(e.options, "debugRows", "getAllCells")),
    _getAllCellsByColumnId: C(() => [l.getAllCells()], (a) => a.reduce((d, g) => (d[g.column.id] = g, d), {}), w(e.options, "debugRows", "getAllCellsByColumnId"))
  };
  for (let a = 0; a < e._features.length; a++) {
    const d = e._features[a];
    d == null || d.createRow == null || d.createRow(l, e);
  }
  return l;
}, mo = { createColumn: (e, n) => {
  e._getFacetedRowModel = n.options.getFacetedRowModel && n.options.getFacetedRowModel(n, e.id), e.getFacetedRowModel = () => e._getFacetedRowModel ? e._getFacetedRowModel() : n.getPreFilteredRowModel(), e._getFacetedUniqueValues = n.options.getFacetedUniqueValues && n.options.getFacetedUniqueValues(n, e.id), e.getFacetedUniqueValues = () => e._getFacetedUniqueValues ? e._getFacetedUniqueValues() : /* @__PURE__ */ new Map(), e._getFacetedMinMaxValues = n.options.getFacetedMinMaxValues && n.options.getFacetedMinMaxValues(n, e.id), e.getFacetedMinMaxValues = () => {
    if (e._getFacetedMinMaxValues)
      return e._getFacetedMinMaxValues();
  };
} }, Cn = (e, n, t) => {
  var o, i;
  const s = t == null || (o = t.toString()) == null ? void 0 : o.toLowerCase();
  return !!(!((i = e.getValue(n)) == null || (i = i.toString()) == null || (i = i.toLowerCase()) == null) && i.includes(s));
};
Cn.autoRemove = (e) => B(e);
var wn = (e, n, t) => {
  var o;
  return !!(!((o = e.getValue(n)) == null || (o = o.toString()) == null) && o.includes(t));
};
wn.autoRemove = (e) => B(e);
var Rn = (e, n, t) => {
  var o;
  return ((o = e.getValue(n)) == null || (o = o.toString()) == null ? void 0 : o.toLowerCase()) === t?.toLowerCase();
};
Rn.autoRemove = (e) => B(e);
var _n = (e, n, t) => {
  var o;
  return (o = e.getValue(n)) == null ? void 0 : o.includes(t);
};
_n.autoRemove = (e) => B(e);
var xn = (e, n, t) => !t.some((o) => {
  var i;
  return !((i = e.getValue(n)) != null && i.includes(o));
});
xn.autoRemove = (e) => B(e) || !(e != null && e.length);
var yn = (e, n, t) => t.some((o) => {
  var i;
  return (i = e.getValue(n)) == null ? void 0 : i.includes(o);
});
yn.autoRemove = (e) => B(e) || !(e != null && e.length);
var In = (e, n, t) => e.getValue(n) === t;
In.autoRemove = (e) => B(e);
var Fn = (e, n, t) => e.getValue(n) == t;
Fn.autoRemove = (e) => B(e);
var qt = (e, n, t) => {
  let [o, i] = t;
  const s = e.getValue(n);
  return s >= o && s <= i;
};
qt.resolveFilterValue = (e) => {
  let [n, t] = e, o = typeof n != "number" ? parseFloat(n) : n, i = typeof t != "number" ? parseFloat(t) : t, s = n === null || Number.isNaN(o) ? -1 / 0 : o, r = t === null || Number.isNaN(i) ? 1 / 0 : i;
  if (s > r) {
    const l = s;
    s = r, r = l;
  }
  return [s, r];
};
qt.autoRemove = (e) => B(e) || B(e[0]) && B(e[1]);
var Y = {
  includesString: Cn,
  includesStringSensitive: wn,
  equalsString: Rn,
  arrIncludes: _n,
  arrIncludesAll: xn,
  arrIncludesSome: yn,
  equals: In,
  weakEquals: Fn,
  inNumberRange: qt
};
function B(e) {
  return e == null || e === "";
}
var So = {
  getDefaultColumnDef: () => ({ filterFn: "auto" }),
  getInitialState: (e) => ({
    columnFilters: [],
    ...e
  }),
  getDefaultOptions: (e) => ({
    onColumnFiltersChange: T("columnFilters", e),
    filterFromLeafRows: !1,
    maxLeafRowFilterDepth: 100
  }),
  createColumn: (e, n) => {
    e.getAutoFilterFn = () => {
      const t = n.getCoreRowModel().flatRows[0], o = t?.getValue(e.id);
      return typeof o == "string" ? Y.includesString : typeof o == "number" ? Y.inNumberRange : typeof o == "boolean" || o !== null && typeof o == "object" ? Y.equals : Array.isArray(o) ? Y.arrIncludes : Y.weakEquals;
    }, e.getFilterFn = () => {
      var t, o;
      return Ye(e.columnDef.filterFn) ? e.columnDef.filterFn : e.columnDef.filterFn === "auto" ? e.getAutoFilterFn() : (t = (o = n.options.filterFns) == null ? void 0 : o[e.columnDef.filterFn]) != null ? t : Y[e.columnDef.filterFn];
    }, e.getCanFilter = () => {
      var t, o, i;
      return ((t = e.columnDef.enableColumnFilter) != null ? t : !0) && ((o = n.options.enableColumnFilters) != null ? o : !0) && ((i = n.options.enableFilters) != null ? i : !0) && !!e.accessorFn;
    }, e.getIsFiltered = () => e.getFilterIndex() > -1, e.getFilterValue = () => {
      var t;
      return (t = n.getState().columnFilters) == null || (t = t.find((o) => o.id === e.id)) == null ? void 0 : t.value;
    }, e.getFilterIndex = () => {
      var t, o;
      return (t = (o = n.getState().columnFilters) == null ? void 0 : o.findIndex((i) => i.id === e.id)) != null ? t : -1;
    }, e.setFilterValue = (t) => {
      n.setColumnFilters((o) => {
        const i = e.getFilterFn(), s = o?.find((g) => g.id === e.id), r = te(t, s ? s.value : void 0);
        if (on(i, r, e)) {
          var l;
          return (l = o?.filter((g) => g.id !== e.id)) != null ? l : [];
        }
        const a = {
          id: e.id,
          value: r
        };
        if (s) {
          var d;
          return (d = o?.map((g) => g.id === e.id ? a : g)) != null ? d : [];
        }
        return o != null && o.length ? [...o, a] : [a];
      });
    };
  },
  createRow: (e, n) => {
    e.columnFilters = {}, e.columnFiltersMeta = {};
  },
  createTable: (e) => {
    e.setColumnFilters = (n) => {
      const t = e.getAllLeafColumns(), o = (i) => {
        var s;
        return (s = te(n, i)) == null ? void 0 : s.filter((r) => {
          const l = t.find((a) => a.id === r.id);
          return !(l && on(l.getFilterFn(), r.value, l));
        });
      };
      e.options.onColumnFiltersChange == null || e.options.onColumnFiltersChange(o);
    }, e.resetColumnFilters = (n) => {
      var t, o;
      e.setColumnFilters(n ? [] : (t = (o = e.initialState) == null ? void 0 : o.columnFilters) != null ? t : []);
    }, e.getPreFilteredRowModel = () => e.getCoreRowModel(), e.getFilteredRowModel = () => (!e._getFilteredRowModel && e.options.getFilteredRowModel && (e._getFilteredRowModel = e.options.getFilteredRowModel(e)), e.options.manualFiltering || !e._getFilteredRowModel ? e.getPreFilteredRowModel() : e._getFilteredRowModel());
  }
};
function on(e, n, t) {
  return (e && e.autoRemove ? e.autoRemove(n, t) : !1) || typeof n > "u" || typeof n == "string" && !n;
}
var vo = (e, n, t) => t.reduce((o, i) => {
  const s = i.getValue(e);
  return o + (typeof s == "number" ? s : 0);
}, 0), Co = (e, n, t) => {
  let o;
  return t.forEach((i) => {
    const s = i.getValue(e);
    s != null && (o > s || o === void 0 && s >= s) && (o = s);
  }), o;
}, wo = (e, n, t) => {
  let o;
  return t.forEach((i) => {
    const s = i.getValue(e);
    s != null && (o < s || o === void 0 && s >= s) && (o = s);
  }), o;
}, Ro = (e, n, t) => {
  let o, i;
  return t.forEach((s) => {
    const r = s.getValue(e);
    r != null && (o === void 0 ? r >= r && (o = i = r) : (o > r && (o = r), i < r && (i = r)));
  }), [o, i];
}, _o = (e, n) => {
  let t = 0, o = 0;
  if (n.forEach((i) => {
    let s = i.getValue(e);
    s != null && (s = +s) >= s && (++t, o += s);
  }), t) return o / t;
}, xo = (e, n) => {
  if (!n.length) return;
  const t = n.map((s) => s.getValue(e));
  if (!co(t)) return;
  if (t.length === 1) return t[0];
  const o = Math.floor(t.length / 2), i = t.sort((s, r) => s - r);
  return t.length % 2 !== 0 ? i[o] : (i[o - 1] + i[o]) / 2;
}, yo = (e, n) => Array.from(new Set(n.map((t) => t.getValue(e))).values()), Io = (e, n) => new Set(n.map((t) => t.getValue(e))).size, Fo = (e, n) => n.length, xt = {
  sum: vo,
  min: Co,
  max: wo,
  extent: Ro,
  mean: _o,
  median: xo,
  unique: yo,
  uniqueCount: Io,
  count: Fo
}, Mo = {
  getDefaultColumnDef: () => ({
    aggregatedCell: (e) => {
      var n, t;
      return (n = (t = e.getValue()) == null || t.toString == null ? void 0 : t.toString()) != null ? n : null;
    },
    aggregationFn: "auto"
  }),
  getInitialState: (e) => ({
    grouping: [],
    ...e
  }),
  getDefaultOptions: (e) => ({
    onGroupingChange: T("grouping", e),
    groupedColumnMode: "reorder"
  }),
  createColumn: (e, n) => {
    e.toggleGrouping = () => {
      n.setGrouping((t) => t != null && t.includes(e.id) ? t.filter((o) => o !== e.id) : [...t ?? [], e.id]);
    }, e.getCanGroup = () => {
      var t, o;
      return ((t = e.columnDef.enableGrouping) != null ? t : !0) && ((o = n.options.enableGrouping) != null ? o : !0) && (!!e.accessorFn || !!e.columnDef.getGroupingValue);
    }, e.getIsGrouped = () => {
      var t;
      return (t = n.getState().grouping) == null ? void 0 : t.includes(e.id);
    }, e.getGroupedIndex = () => {
      var t;
      return (t = n.getState().grouping) == null ? void 0 : t.indexOf(e.id);
    }, e.getToggleGroupingHandler = () => {
      const t = e.getCanGroup();
      return () => {
        t && e.toggleGrouping();
      };
    }, e.getAutoAggregationFn = () => {
      const t = n.getCoreRowModel().flatRows[0], o = t?.getValue(e.id);
      if (typeof o == "number") return xt.sum;
      if (Object.prototype.toString.call(o) === "[object Date]") return xt.extent;
    }, e.getAggregationFn = () => {
      var t, o;
      if (!e) throw new Error();
      return Ye(e.columnDef.aggregationFn) ? e.columnDef.aggregationFn : e.columnDef.aggregationFn === "auto" ? e.getAutoAggregationFn() : (t = (o = n.options.aggregationFns) == null ? void 0 : o[e.columnDef.aggregationFn]) != null ? t : xt[e.columnDef.aggregationFn];
    };
  },
  createTable: (e) => {
    e.setGrouping = (n) => e.options.onGroupingChange == null ? void 0 : e.options.onGroupingChange(n), e.resetGrouping = (n) => {
      var t, o;
      e.setGrouping(n ? [] : (t = (o = e.initialState) == null ? void 0 : o.grouping) != null ? t : []);
    }, e.getPreGroupedRowModel = () => e.getFilteredRowModel(), e.getGroupedRowModel = () => (!e._getGroupedRowModel && e.options.getGroupedRowModel && (e._getGroupedRowModel = e.options.getGroupedRowModel(e)), e.options.manualGrouping || !e._getGroupedRowModel ? e.getPreGroupedRowModel() : e._getGroupedRowModel());
  },
  createRow: (e, n) => {
    e.getIsGrouped = () => !!e.groupingColumnId, e.getGroupingValue = (t) => {
      if (e._groupingValuesCache.hasOwnProperty(t)) return e._groupingValuesCache[t];
      const o = n.getColumn(t);
      return o != null && o.columnDef.getGroupingValue ? (e._groupingValuesCache[t] = o.columnDef.getGroupingValue(e.original), e._groupingValuesCache[t]) : e.getValue(t);
    }, e._groupingValuesCache = {};
  },
  createCell: (e, n, t, o) => {
    e.getIsGrouped = () => n.getIsGrouped() && n.id === t.groupingColumnId, e.getIsPlaceholder = () => !e.getIsGrouped() && n.getIsGrouped(), e.getIsAggregated = () => {
      var i;
      return !e.getIsGrouped() && !e.getIsPlaceholder() && !!((i = t.subRows) != null && i.length);
    };
  }
};
function Eo(e, n, t) {
  if (!(n != null && n.length) || !t) return e;
  const o = e.filter((i) => !n.includes(i.id));
  return t === "remove" ? o : [...n.map((i) => e.find((s) => s.id === i)).filter(Boolean), ...o];
}
var bo = {
  getInitialState: (e) => ({
    columnOrder: [],
    ...e
  }),
  getDefaultOptions: (e) => ({ onColumnOrderChange: T("columnOrder", e) }),
  createColumn: (e, n) => {
    e.getIndex = C((t) => [Ie(n, t)], (t) => t.findIndex((o) => o.id === e.id), w(n.options, "debugColumns", "getIndex")), e.getIsFirstColumn = (t) => {
      var o;
      return ((o = Ie(n, t)[0]) == null ? void 0 : o.id) === e.id;
    }, e.getIsLastColumn = (t) => {
      var o;
      const i = Ie(n, t);
      return ((o = i[i.length - 1]) == null ? void 0 : o.id) === e.id;
    };
  },
  createTable: (e) => {
    e.setColumnOrder = (n) => e.options.onColumnOrderChange == null ? void 0 : e.options.onColumnOrderChange(n), e.resetColumnOrder = (n) => {
      var t;
      e.setColumnOrder(n ? [] : (t = e.initialState.columnOrder) != null ? t : []);
    }, e._getOrderColumnsFn = C(() => [
      e.getState().columnOrder,
      e.getState().grouping,
      e.options.groupedColumnMode
    ], (n, t, o) => (i) => {
      let s = [];
      if (!(n != null && n.length)) s = i;
      else {
        const r = [...n], l = [...i];
        for (; l.length && r.length; ) {
          const a = r.shift(), d = l.findIndex((g) => g.id === a);
          d > -1 && s.push(l.splice(d, 1)[0]);
        }
        s = [...s, ...l];
      }
      return Eo(s, t, o);
    }, w(e.options, "debugTable", "_getOrderColumnsFn"));
  }
}, yt = () => ({
  left: [],
  right: []
}), Vo = {
  getInitialState: (e) => ({
    columnPinning: yt(),
    ...e
  }),
  getDefaultOptions: (e) => ({ onColumnPinningChange: T("columnPinning", e) }),
  createColumn: (e, n) => {
    e.pin = (t) => {
      const o = e.getLeafColumns().map((i) => i.id).filter(Boolean);
      n.setColumnPinning((i) => {
        var s, r;
        if (t === "right") {
          var l, a;
          return {
            left: ((l = i?.left) != null ? l : []).filter((c) => !(o != null && o.includes(c))),
            right: [...((a = i?.right) != null ? a : []).filter((c) => !(o != null && o.includes(c))), ...o]
          };
        }
        if (t === "left") {
          var d, g;
          return {
            left: [...((d = i?.left) != null ? d : []).filter((c) => !(o != null && o.includes(c))), ...o],
            right: ((g = i?.right) != null ? g : []).filter((c) => !(o != null && o.includes(c)))
          };
        }
        return {
          left: ((s = i?.left) != null ? s : []).filter((c) => !(o != null && o.includes(c))),
          right: ((r = i?.right) != null ? r : []).filter((c) => !(o != null && o.includes(c)))
        };
      });
    }, e.getCanPin = () => e.getLeafColumns().some((t) => {
      var o, i, s;
      return ((o = t.columnDef.enablePinning) != null ? o : !0) && ((i = (s = n.options.enableColumnPinning) != null ? s : n.options.enablePinning) != null ? i : !0);
    }), e.getIsPinned = () => {
      const t = e.getLeafColumns().map((l) => l.id), { left: o, right: i } = n.getState().columnPinning, s = t.some((l) => o?.includes(l)), r = t.some((l) => i?.includes(l));
      return s ? "left" : r ? "right" : !1;
    }, e.getPinnedIndex = () => {
      var t, o;
      const i = e.getIsPinned();
      return i ? (t = (o = n.getState().columnPinning) == null || (o = o[i]) == null ? void 0 : o.indexOf(e.id)) != null ? t : -1 : 0;
    };
  },
  createRow: (e, n) => {
    e.getCenterVisibleCells = C(() => [
      e._getAllVisibleCells(),
      n.getState().columnPinning.left,
      n.getState().columnPinning.right
    ], (t, o, i) => {
      const s = [...o ?? [], ...i ?? []];
      return t.filter((r) => !s.includes(r.column.id));
    }, w(n.options, "debugRows", "getCenterVisibleCells")), e.getLeftVisibleCells = C(() => [e._getAllVisibleCells(), n.getState().columnPinning.left], (t, o) => (o ?? []).map((i) => t.find((s) => s.column.id === i)).filter(Boolean).map((i) => ({
      ...i,
      position: "left"
    })), w(n.options, "debugRows", "getLeftVisibleCells")), e.getRightVisibleCells = C(() => [e._getAllVisibleCells(), n.getState().columnPinning.right], (t, o) => (o ?? []).map((i) => t.find((s) => s.column.id === i)).filter(Boolean).map((i) => ({
      ...i,
      position: "right"
    })), w(n.options, "debugRows", "getRightVisibleCells"));
  },
  createTable: (e) => {
    e.setColumnPinning = (n) => e.options.onColumnPinningChange == null ? void 0 : e.options.onColumnPinningChange(n), e.resetColumnPinning = (n) => {
      var t, o;
      return e.setColumnPinning(n ? yt() : (t = (o = e.initialState) == null ? void 0 : o.columnPinning) != null ? t : yt());
    }, e.getIsSomeColumnsPinned = (n) => {
      var t;
      const o = e.getState().columnPinning;
      if (!n) {
        var i, s;
        return !!((i = o.left) != null && i.length || (s = o.right) != null && s.length);
      }
      return !!((t = o[n]) != null && t.length);
    }, e.getLeftLeafColumns = C(() => [e.getAllLeafColumns(), e.getState().columnPinning.left], (n, t) => (t ?? []).map((o) => n.find((i) => i.id === o)).filter(Boolean), w(e.options, "debugColumns", "getLeftLeafColumns")), e.getRightLeafColumns = C(() => [e.getAllLeafColumns(), e.getState().columnPinning.right], (n, t) => (t ?? []).map((o) => n.find((i) => i.id === o)).filter(Boolean), w(e.options, "debugColumns", "getRightLeafColumns")), e.getCenterLeafColumns = C(() => [
      e.getAllLeafColumns(),
      e.getState().columnPinning.left,
      e.getState().columnPinning.right
    ], (n, t, o) => {
      const i = [...t ?? [], ...o ?? []];
      return n.filter((s) => !i.includes(s.id));
    }, w(e.options, "debugColumns", "getCenterLeafColumns"));
  }
};
function Po(e) {
  return e || (typeof document < "u" ? document : null);
}
var Ue = {
  size: 150,
  minSize: 20,
  maxSize: Number.MAX_SAFE_INTEGER
}, It = () => ({
  startOffset: null,
  startSize: null,
  deltaOffset: null,
  deltaPercentage: null,
  isResizingColumn: !1,
  columnSizingStart: []
}), $o = {
  getDefaultColumnDef: () => Ue,
  getInitialState: (e) => ({
    columnSizing: {},
    columnSizingInfo: It(),
    ...e
  }),
  getDefaultOptions: (e) => ({
    columnResizeMode: "onEnd",
    columnResizeDirection: "ltr",
    onColumnSizingChange: T("columnSizing", e),
    onColumnSizingInfoChange: T("columnSizingInfo", e)
  }),
  createColumn: (e, n) => {
    e.getSize = () => {
      var t, o, i;
      const s = n.getState().columnSizing[e.id];
      return Math.min(Math.max((t = e.columnDef.minSize) != null ? t : Ue.minSize, (o = s ?? e.columnDef.size) != null ? o : Ue.size), (i = e.columnDef.maxSize) != null ? i : Ue.maxSize);
    }, e.getStart = C((t) => [
      t,
      Ie(n, t),
      n.getState().columnSizing
    ], (t, o) => o.slice(0, e.getIndex(t)).reduce((i, s) => i + s.getSize(), 0), w(n.options, "debugColumns", "getStart")), e.getAfter = C((t) => [
      t,
      Ie(n, t),
      n.getState().columnSizing
    ], (t, o) => o.slice(e.getIndex(t) + 1).reduce((i, s) => i + s.getSize(), 0), w(n.options, "debugColumns", "getAfter")), e.resetSize = () => {
      n.setColumnSizing((t) => {
        let { [e.id]: o, ...i } = t;
        return i;
      });
    }, e.getCanResize = () => {
      var t, o;
      return ((t = e.columnDef.enableResizing) != null ? t : !0) && ((o = n.options.enableColumnResizing) != null ? o : !0);
    }, e.getIsResizing = () => n.getState().columnSizingInfo.isResizingColumn === e.id;
  },
  createHeader: (e, n) => {
    e.getSize = () => {
      let t = 0;
      const o = (i) => {
        if (i.subHeaders.length) i.subHeaders.forEach(o);
        else {
          var s;
          t += (s = i.column.getSize()) != null ? s : 0;
        }
      };
      return o(e), t;
    }, e.getStart = () => {
      if (e.index > 0) {
        const t = e.headerGroup.headers[e.index - 1];
        return t.getStart() + t.getSize();
      }
      return 0;
    }, e.getResizeHandler = (t) => {
      const o = n.getColumn(e.column.id), i = o?.getCanResize();
      return (s) => {
        if (!o || !i || (s.persist == null || s.persist(), Ft(s) && s.touches && s.touches.length > 1))
          return;
        const r = e.getSize(), l = e ? e.getLeafHeaders().map((m) => [m.column.id, m.column.getSize()]) : [[o.id, o.getSize()]], a = Ft(s) ? Math.round(s.touches[0].clientX) : s.clientX, d = {}, g = (m, S) => {
          typeof S == "number" && (n.setColumnSizingInfo((F) => {
            var M, x;
            const $ = n.options.columnResizeDirection === "rtl" ? -1 : 1, O = (S - ((M = F?.startOffset) != null ? M : 0)) * $, q = Math.max(O / ((x = F?.startSize) != null ? x : 0), -0.999999);
            return F.columnSizingStart.forEach((he) => {
              let [pe, Z] = he;
              d[pe] = Math.round(Math.max(Z + Z * q, 0) * 100) / 100;
            }), {
              ...F,
              deltaOffset: O,
              deltaPercentage: q
            };
          }), (n.options.columnResizeMode === "onChange" || m === "end") && n.setColumnSizing((F) => ({
            ...F,
            ...d
          })));
        }, c = (m) => g("move", m), f = (m) => {
          g("end", m), n.setColumnSizingInfo((S) => ({
            ...S,
            isResizingColumn: !1,
            startOffset: null,
            startSize: null,
            deltaOffset: null,
            deltaPercentage: null,
            columnSizingStart: []
          }));
        }, u = Po(t), h = {
          moveHandler: (m) => c(m.clientX),
          upHandler: (m) => {
            u?.removeEventListener("mousemove", h.moveHandler), u?.removeEventListener("mouseup", h.upHandler), f(m.clientX);
          }
        }, p = {
          moveHandler: (m) => (m.cancelable && (m.preventDefault(), m.stopPropagation()), c(m.touches[0].clientX), !1),
          upHandler: (m) => {
            var S;
            u?.removeEventListener("touchmove", p.moveHandler), u?.removeEventListener("touchend", p.upHandler), m.cancelable && (m.preventDefault(), m.stopPropagation()), f((S = m.touches[0]) == null ? void 0 : S.clientX);
          }
        }, v = zo() ? { passive: !1 } : !1;
        Ft(s) ? (u?.addEventListener("touchmove", p.moveHandler, v), u?.addEventListener("touchend", p.upHandler, v)) : (u?.addEventListener("mousemove", h.moveHandler, v), u?.addEventListener("mouseup", h.upHandler, v)), n.setColumnSizingInfo((m) => ({
          ...m,
          startOffset: a,
          startSize: r,
          deltaOffset: 0,
          deltaPercentage: 0,
          columnSizingStart: l,
          isResizingColumn: o.id
        }));
      };
    };
  },
  createTable: (e) => {
    e.setColumnSizing = (n) => e.options.onColumnSizingChange == null ? void 0 : e.options.onColumnSizingChange(n), e.setColumnSizingInfo = (n) => e.options.onColumnSizingInfoChange == null ? void 0 : e.options.onColumnSizingInfoChange(n), e.resetColumnSizing = (n) => {
      var t;
      e.setColumnSizing(n ? {} : (t = e.initialState.columnSizing) != null ? t : {});
    }, e.resetHeaderSizeInfo = (n) => {
      var t;
      e.setColumnSizingInfo(n ? It() : (t = e.initialState.columnSizingInfo) != null ? t : It());
    }, e.getTotalSize = () => {
      var n, t;
      return (n = (t = e.getHeaderGroups()[0]) == null ? void 0 : t.headers.reduce((o, i) => o + i.getSize(), 0)) != null ? n : 0;
    }, e.getLeftTotalSize = () => {
      var n, t;
      return (n = (t = e.getLeftHeaderGroups()[0]) == null ? void 0 : t.headers.reduce((o, i) => o + i.getSize(), 0)) != null ? n : 0;
    }, e.getCenterTotalSize = () => {
      var n, t;
      return (n = (t = e.getCenterHeaderGroups()[0]) == null ? void 0 : t.headers.reduce((o, i) => o + i.getSize(), 0)) != null ? n : 0;
    }, e.getRightTotalSize = () => {
      var n, t;
      return (n = (t = e.getRightHeaderGroups()[0]) == null ? void 0 : t.headers.reduce((o, i) => o + i.getSize(), 0)) != null ? n : 0;
    };
  }
}, Ke = null;
function zo() {
  if (typeof Ke == "boolean") return Ke;
  let e = !1;
  try {
    const n = { get passive() {
      return e = !0, !1;
    } }, t = () => {
    };
    window.addEventListener("test", t, n), window.removeEventListener("test", t);
  } catch {
    e = !1;
  }
  return Ke = e, Ke;
}
function Ft(e) {
  return e.type === "touchstart";
}
var Ao = {
  getInitialState: (e) => ({
    columnVisibility: {},
    ...e
  }),
  getDefaultOptions: (e) => ({ onColumnVisibilityChange: T("columnVisibility", e) }),
  createColumn: (e, n) => {
    e.toggleVisibility = (t) => {
      e.getCanHide() && n.setColumnVisibility((o) => ({
        ...o,
        [e.id]: t ?? !e.getIsVisible()
      }));
    }, e.getIsVisible = () => {
      var t, o;
      const i = e.columns;
      return (t = i.length ? i.some((s) => s.getIsVisible()) : (o = n.getState().columnVisibility) == null ? void 0 : o[e.id]) != null ? t : !0;
    }, e.getCanHide = () => {
      var t, o;
      return ((t = e.columnDef.enableHiding) != null ? t : !0) && ((o = n.options.enableHiding) != null ? o : !0);
    }, e.getToggleVisibilityHandler = () => (t) => {
      e.toggleVisibility == null || e.toggleVisibility(t.target.checked);
    };
  },
  createRow: (e, n) => {
    e._getAllVisibleCells = C(() => [e.getAllCells(), n.getState().columnVisibility], (t) => t.filter((o) => o.column.getIsVisible()), w(n.options, "debugRows", "_getAllVisibleCells")), e.getVisibleCells = C(() => [
      e.getLeftVisibleCells(),
      e.getCenterVisibleCells(),
      e.getRightVisibleCells()
    ], (t, o, i) => [
      ...t,
      ...o,
      ...i
    ], w(n.options, "debugRows", "getVisibleCells"));
  },
  createTable: (e) => {
    const n = (t, o) => C(() => [o(), o().filter((i) => i.getIsVisible()).map((i) => i.id).join("_")], (i) => i.filter((s) => s.getIsVisible == null ? void 0 : s.getIsVisible()), w(e.options, "debugColumns", t));
    e.getVisibleFlatColumns = n("getVisibleFlatColumns", () => e.getAllFlatColumns()), e.getVisibleLeafColumns = n("getVisibleLeafColumns", () => e.getAllLeafColumns()), e.getLeftVisibleLeafColumns = n("getLeftVisibleLeafColumns", () => e.getLeftLeafColumns()), e.getRightVisibleLeafColumns = n("getRightVisibleLeafColumns", () => e.getRightLeafColumns()), e.getCenterVisibleLeafColumns = n("getCenterVisibleLeafColumns", () => e.getCenterLeafColumns()), e.setColumnVisibility = (t) => e.options.onColumnVisibilityChange == null ? void 0 : e.options.onColumnVisibilityChange(t), e.resetColumnVisibility = (t) => {
      var o;
      e.setColumnVisibility(t ? {} : (o = e.initialState.columnVisibility) != null ? o : {});
    }, e.toggleAllColumnsVisible = (t) => {
      var o;
      t = (o = t) != null ? o : !e.getIsAllColumnsVisible(), e.setColumnVisibility(e.getAllLeafColumns().reduce((i, s) => ({
        ...i,
        [s.id]: t || !(s.getCanHide != null && s.getCanHide())
      }), {}));
    }, e.getIsAllColumnsVisible = () => !e.getAllLeafColumns().some((t) => !(t.getIsVisible != null && t.getIsVisible())), e.getIsSomeColumnsVisible = () => e.getAllLeafColumns().some((t) => t.getIsVisible == null ? void 0 : t.getIsVisible()), e.getToggleAllColumnsVisibilityHandler = () => (t) => {
      var o;
      e.toggleAllColumnsVisible((o = t.target) == null ? void 0 : o.checked);
    };
  }
};
function Ie(e, n) {
  return n ? n === "center" ? e.getCenterVisibleLeafColumns() : n === "left" ? e.getLeftVisibleLeafColumns() : e.getRightVisibleLeafColumns() : e.getVisibleLeafColumns();
}
var Oo = { createTable: (e) => {
  e._getGlobalFacetedRowModel = e.options.getFacetedRowModel && e.options.getFacetedRowModel(e, "__global__"), e.getGlobalFacetedRowModel = () => e.options.manualFiltering || !e._getGlobalFacetedRowModel ? e.getPreFilteredRowModel() : e._getGlobalFacetedRowModel(), e._getGlobalFacetedUniqueValues = e.options.getFacetedUniqueValues && e.options.getFacetedUniqueValues(e, "__global__"), e.getGlobalFacetedUniqueValues = () => e._getGlobalFacetedUniqueValues ? e._getGlobalFacetedUniqueValues() : /* @__PURE__ */ new Map(), e._getGlobalFacetedMinMaxValues = e.options.getFacetedMinMaxValues && e.options.getFacetedMinMaxValues(e, "__global__"), e.getGlobalFacetedMinMaxValues = () => {
    if (e._getGlobalFacetedMinMaxValues)
      return e._getGlobalFacetedMinMaxValues();
  };
} }, Do = {
  getInitialState: (e) => ({
    globalFilter: void 0,
    ...e
  }),
  getDefaultOptions: (e) => ({
    onGlobalFilterChange: T("globalFilter", e),
    globalFilterFn: "auto",
    getColumnCanGlobalFilter: (n) => {
      var t;
      const o = (t = e.getCoreRowModel().flatRows[0]) == null || (t = t._getAllCellsByColumnId()[n.id]) == null ? void 0 : t.getValue();
      return typeof o == "string" || typeof o == "number";
    }
  }),
  createColumn: (e, n) => {
    e.getCanGlobalFilter = () => {
      var t, o, i, s;
      return ((t = e.columnDef.enableGlobalFilter) != null ? t : !0) && ((o = n.options.enableGlobalFilter) != null ? o : !0) && ((i = n.options.enableFilters) != null ? i : !0) && ((s = n.options.getColumnCanGlobalFilter == null ? void 0 : n.options.getColumnCanGlobalFilter(e)) != null ? s : !0) && !!e.accessorFn;
    };
  },
  createTable: (e) => {
    e.getGlobalAutoFilterFn = () => Y.includesString, e.getGlobalFilterFn = () => {
      var n, t;
      const { globalFilterFn: o } = e.options;
      return Ye(o) ? o : o === "auto" ? e.getGlobalAutoFilterFn() : (n = (t = e.options.filterFns) == null ? void 0 : t[o]) != null ? n : Y[o];
    }, e.setGlobalFilter = (n) => {
      e.options.onGlobalFilterChange == null || e.options.onGlobalFilterChange(n);
    }, e.resetGlobalFilter = (n) => {
      e.setGlobalFilter(n ? void 0 : e.initialState.globalFilter);
    };
  }
}, To = {
  getInitialState: (e) => ({
    expanded: {},
    ...e
  }),
  getDefaultOptions: (e) => ({
    onExpandedChange: T("expanded", e),
    paginateExpandedRows: !0
  }),
  createTable: (e) => {
    let n = !1, t = !1;
    e._autoResetExpanded = () => {
      var o, i;
      if (!n) {
        e._queue(() => {
          n = !0;
        });
        return;
      }
      if ((o = (i = e.options.autoResetAll) != null ? i : e.options.autoResetExpanded) != null ? o : !e.options.manualExpanding) {
        if (t) return;
        t = !0, e._queue(() => {
          e.resetExpanded(), t = !1;
        });
      }
    }, e.setExpanded = (o) => e.options.onExpandedChange == null ? void 0 : e.options.onExpandedChange(o), e.toggleAllRowsExpanded = (o) => {
      o ?? !e.getIsAllRowsExpanded() ? e.setExpanded(!0) : e.setExpanded({});
    }, e.resetExpanded = (o) => {
      var i, s;
      e.setExpanded(o ? {} : (i = (s = e.initialState) == null ? void 0 : s.expanded) != null ? i : {});
    }, e.getCanSomeRowsExpand = () => e.getPrePaginationRowModel().flatRows.some((o) => o.getCanExpand()), e.getToggleAllRowsExpandedHandler = () => (o) => {
      o.persist == null || o.persist(), e.toggleAllRowsExpanded();
    }, e.getIsSomeRowsExpanded = () => {
      const o = e.getState().expanded;
      return o === !0 || Object.values(o).some(Boolean);
    }, e.getIsAllRowsExpanded = () => {
      const o = e.getState().expanded;
      return typeof o == "boolean" ? o === !0 : !(!Object.keys(o).length || e.getRowModel().flatRows.some((i) => !i.getIsExpanded()));
    }, e.getExpandedDepth = () => {
      let o = 0;
      return (e.getState().expanded === !0 ? Object.keys(e.getRowModel().rowsById) : Object.keys(e.getState().expanded)).forEach((i) => {
        const s = i.split(".");
        o = Math.max(o, s.length);
      }), o;
    }, e.getPreExpandedRowModel = () => e.getSortedRowModel(), e.getExpandedRowModel = () => (!e._getExpandedRowModel && e.options.getExpandedRowModel && (e._getExpandedRowModel = e.options.getExpandedRowModel(e)), e.options.manualExpanding || !e._getExpandedRowModel ? e.getPreExpandedRowModel() : e._getExpandedRowModel());
  },
  createRow: (e, n) => {
    e.toggleExpanded = (t) => {
      n.setExpanded((o) => {
        var i;
        const s = o === !0 ? !0 : !!(o != null && o[e.id]);
        let r = {};
        if (o === !0 ? Object.keys(n.getRowModel().rowsById).forEach((l) => {
          r[l] = !0;
        }) : r = o, t = (i = t) != null ? i : !s, !s && t) return {
          ...r,
          [e.id]: !0
        };
        if (s && !t) {
          const { [e.id]: l, ...a } = r;
          return a;
        }
        return o;
      });
    }, e.getIsExpanded = () => {
      var t;
      const o = n.getState().expanded;
      return !!((t = n.options.getIsRowExpanded == null ? void 0 : n.options.getIsRowExpanded(e)) != null ? t : o === !0 || o?.[e.id]);
    }, e.getCanExpand = () => {
      var t, o, i;
      return (t = n.options.getRowCanExpand == null ? void 0 : n.options.getRowCanExpand(e)) != null ? t : ((o = n.options.enableExpanding) != null ? o : !0) && !!((i = e.subRows) != null && i.length);
    }, e.getIsAllParentsExpanded = () => {
      let t = !0, o = e;
      for (; t && o.parentId; )
        o = n.getRow(o.parentId, !0), t = o.getIsExpanded();
      return t;
    }, e.getToggleExpandedHandler = () => {
      const t = e.getCanExpand();
      return () => {
        t && e.toggleExpanded();
      };
    };
  }
}, Lt = 0, Ht = 10, Mt = () => ({
  pageIndex: Lt,
  pageSize: Ht
}), Lo = {
  getInitialState: (e) => ({
    ...e,
    pagination: {
      ...Mt(),
      ...e?.pagination
    }
  }),
  getDefaultOptions: (e) => ({ onPaginationChange: T("pagination", e) }),
  createTable: (e) => {
    let n = !1, t = !1;
    e._autoResetPageIndex = () => {
      var o, i;
      if (!n) {
        e._queue(() => {
          n = !0;
        });
        return;
      }
      if ((o = (i = e.options.autoResetAll) != null ? i : e.options.autoResetPageIndex) != null ? o : !e.options.manualPagination) {
        if (t) return;
        t = !0, e._queue(() => {
          e.resetPageIndex(), t = !1;
        });
      }
    }, e.setPagination = (o) => {
      const i = (s) => te(o, s);
      return e.options.onPaginationChange == null ? void 0 : e.options.onPaginationChange(i);
    }, e.resetPagination = (o) => {
      var i;
      e.setPagination(o ? Mt() : (i = e.initialState.pagination) != null ? i : Mt());
    }, e.setPageIndex = (o) => {
      e.setPagination((i) => {
        let s = te(o, i.pageIndex);
        const r = typeof e.options.pageCount > "u" || e.options.pageCount === -1 ? Number.MAX_SAFE_INTEGER : e.options.pageCount - 1;
        return s = Math.max(0, Math.min(s, r)), {
          ...i,
          pageIndex: s
        };
      });
    }, e.resetPageIndex = (o) => {
      var i, s;
      e.setPageIndex(o ? Lt : (i = (s = e.initialState) == null || (s = s.pagination) == null ? void 0 : s.pageIndex) != null ? i : Lt);
    }, e.resetPageSize = (o) => {
      var i, s;
      e.setPageSize(o ? Ht : (i = (s = e.initialState) == null || (s = s.pagination) == null ? void 0 : s.pageSize) != null ? i : Ht);
    }, e.setPageSize = (o) => {
      e.setPagination((i) => {
        const s = Math.max(1, te(o, i.pageSize)), r = i.pageSize * i.pageIndex, l = Math.floor(r / s);
        return {
          ...i,
          pageIndex: l,
          pageSize: s
        };
      });
    }, e.setPageCount = (o) => e.setPagination((i) => {
      var s;
      let r = te(o, (s = e.options.pageCount) != null ? s : -1);
      return typeof r == "number" && (r = Math.max(-1, r)), {
        ...i,
        pageCount: r
      };
    }), e.getPageOptions = C(() => [e.getPageCount()], (o) => {
      let i = [];
      return o && o > 0 && (i = [...new Array(o)].fill(null).map((s, r) => r)), i;
    }, w(e.options, "debugTable", "getPageOptions")), e.getCanPreviousPage = () => e.getState().pagination.pageIndex > 0, e.getCanNextPage = () => {
      const { pageIndex: o } = e.getState().pagination, i = e.getPageCount();
      return i === -1 ? !0 : i === 0 ? !1 : o < i - 1;
    }, e.previousPage = () => e.setPageIndex((o) => o - 1), e.nextPage = () => e.setPageIndex((o) => o + 1), e.firstPage = () => e.setPageIndex(0), e.lastPage = () => e.setPageIndex(e.getPageCount() - 1), e.getPrePaginationRowModel = () => e.getExpandedRowModel(), e.getPaginationRowModel = () => (!e._getPaginationRowModel && e.options.getPaginationRowModel && (e._getPaginationRowModel = e.options.getPaginationRowModel(e)), e.options.manualPagination || !e._getPaginationRowModel ? e.getPrePaginationRowModel() : e._getPaginationRowModel()), e.getPageCount = () => {
      var o;
      return (o = e.options.pageCount) != null ? o : Math.ceil(e.getRowCount() / e.getState().pagination.pageSize);
    }, e.getRowCount = () => {
      var o;
      return (o = e.options.rowCount) != null ? o : e.getPrePaginationRowModel().rows.length;
    };
  }
}, Et = () => ({
  top: [],
  bottom: []
}), Ho = {
  getInitialState: (e) => ({
    rowPinning: Et(),
    ...e
  }),
  getDefaultOptions: (e) => ({ onRowPinningChange: T("rowPinning", e) }),
  createRow: (e, n) => {
    e.pin = (t, o, i) => {
      const s = o ? e.getLeafRows().map((a) => {
        let { id: d } = a;
        return d;
      }) : [], r = i ? e.getParentRows().map((a) => {
        let { id: d } = a;
        return d;
      }) : [], l = /* @__PURE__ */ new Set([
        ...r,
        e.id,
        ...s
      ]);
      n.setRowPinning((a) => {
        var d, g;
        if (t === "bottom") {
          var c, f;
          return {
            top: ((c = a?.top) != null ? c : []).filter((p) => !(l != null && l.has(p))),
            bottom: [...((f = a?.bottom) != null ? f : []).filter((p) => !(l != null && l.has(p))), ...Array.from(l)]
          };
        }
        if (t === "top") {
          var u, h;
          return {
            top: [...((u = a?.top) != null ? u : []).filter((p) => !(l != null && l.has(p))), ...Array.from(l)],
            bottom: ((h = a?.bottom) != null ? h : []).filter((p) => !(l != null && l.has(p)))
          };
        }
        return {
          top: ((d = a?.top) != null ? d : []).filter((p) => !(l != null && l.has(p))),
          bottom: ((g = a?.bottom) != null ? g : []).filter((p) => !(l != null && l.has(p)))
        };
      });
    }, e.getCanPin = () => {
      var t;
      const { enableRowPinning: o, enablePinning: i } = n.options;
      return typeof o == "function" ? o(e) : (t = o ?? i) != null ? t : !0;
    }, e.getIsPinned = () => {
      const t = [e.id], { top: o, bottom: i } = n.getState().rowPinning, s = t.some((l) => o?.includes(l)), r = t.some((l) => i?.includes(l));
      return s ? "top" : r ? "bottom" : !1;
    }, e.getPinnedIndex = () => {
      var t, o;
      const i = e.getIsPinned();
      if (!i) return -1;
      const s = (t = i === "top" ? n.getTopRows() : n.getBottomRows()) == null ? void 0 : t.map((r) => {
        let { id: l } = r;
        return l;
      });
      return (o = s?.indexOf(e.id)) != null ? o : -1;
    };
  },
  createTable: (e) => {
    e.setRowPinning = (n) => e.options.onRowPinningChange == null ? void 0 : e.options.onRowPinningChange(n), e.resetRowPinning = (n) => {
      var t, o;
      return e.setRowPinning(n ? Et() : (t = (o = e.initialState) == null ? void 0 : o.rowPinning) != null ? t : Et());
    }, e.getIsSomeRowsPinned = (n) => {
      var t;
      const o = e.getState().rowPinning;
      if (!n) {
        var i, s;
        return !!((i = o.top) != null && i.length || (s = o.bottom) != null && s.length);
      }
      return !!((t = o[n]) != null && t.length);
    }, e._getPinnedRows = (n, t, o) => {
      var i;
      return ((i = e.options.keepPinnedRows) == null || i ? (t ?? []).map((s) => {
        const r = e.getRow(s, !0);
        return r.getIsAllParentsExpanded() ? r : null;
      }) : (t ?? []).map((s) => n.find((r) => r.id === s))).filter(Boolean).map((s) => ({
        ...s,
        position: o
      }));
    }, e.getTopRows = C(() => [e.getRowModel().rows, e.getState().rowPinning.top], (n, t) => e._getPinnedRows(n, t, "top"), w(e.options, "debugRows", "getTopRows")), e.getBottomRows = C(() => [e.getRowModel().rows, e.getState().rowPinning.bottom], (n, t) => e._getPinnedRows(n, t, "bottom"), w(e.options, "debugRows", "getBottomRows")), e.getCenterRows = C(() => [
      e.getRowModel().rows,
      e.getState().rowPinning.top,
      e.getState().rowPinning.bottom
    ], (n, t, o) => {
      const i = /* @__PURE__ */ new Set([...t ?? [], ...o ?? []]);
      return n.filter((s) => !i.has(s.id));
    }, w(e.options, "debugRows", "getCenterRows"));
  }
}, Go = {
  getInitialState: (e) => ({
    rowSelection: {},
    ...e
  }),
  getDefaultOptions: (e) => ({
    onRowSelectionChange: T("rowSelection", e),
    enableRowSelection: !0,
    enableMultiRowSelection: !0,
    enableSubRowSelection: !0
  }),
  createTable: (e) => {
    e.setRowSelection = (n) => e.options.onRowSelectionChange == null ? void 0 : e.options.onRowSelectionChange(n), e.resetRowSelection = (n) => {
      var t;
      return e.setRowSelection(n ? {} : (t = e.initialState.rowSelection) != null ? t : {});
    }, e.toggleAllRowsSelected = (n) => {
      e.setRowSelection((t) => {
        n = typeof n < "u" ? n : !e.getIsAllRowsSelected();
        const o = { ...t }, i = e.getPreGroupedRowModel().flatRows;
        return n ? i.forEach((s) => {
          s.getCanSelect() && (o[s.id] = !0);
        }) : i.forEach((s) => {
          delete o[s.id];
        }), o;
      });
    }, e.toggleAllPageRowsSelected = (n) => e.setRowSelection((t) => {
      const o = typeof n < "u" ? n : !e.getIsAllPageRowsSelected(), i = { ...t };
      return e.getRowModel().rows.forEach((s) => {
        Gt(i, s.id, o, !0, e);
      }), i;
    }), e.getPreSelectedRowModel = () => e.getCoreRowModel(), e.getSelectedRowModel = C(() => [e.getState().rowSelection, e.getCoreRowModel()], (n, t) => Object.keys(n).length ? bt(e, t) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, w(e.options, "debugTable", "getSelectedRowModel")), e.getFilteredSelectedRowModel = C(() => [e.getState().rowSelection, e.getFilteredRowModel()], (n, t) => Object.keys(n).length ? bt(e, t) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, w(e.options, "debugTable", "getFilteredSelectedRowModel")), e.getGroupedSelectedRowModel = C(() => [e.getState().rowSelection, e.getSortedRowModel()], (n, t) => Object.keys(n).length ? bt(e, t) : {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, w(e.options, "debugTable", "getGroupedSelectedRowModel")), e.getIsAllRowsSelected = () => {
      const n = e.getFilteredRowModel().flatRows, { rowSelection: t } = e.getState();
      let o = !!(n.length && Object.keys(t).length);
      return o && n.some((i) => i.getCanSelect() && !t[i.id]) && (o = !1), o;
    }, e.getIsAllPageRowsSelected = () => {
      const n = e.getPaginationRowModel().flatRows.filter((i) => i.getCanSelect()), { rowSelection: t } = e.getState();
      let o = !!n.length;
      return o && n.some((i) => !t[i.id]) && (o = !1), o;
    }, e.getIsSomeRowsSelected = () => {
      var n;
      const t = Object.keys((n = e.getState().rowSelection) != null ? n : {}).length;
      return t > 0 && t < e.getFilteredRowModel().flatRows.length;
    }, e.getIsSomePageRowsSelected = () => {
      const n = e.getPaginationRowModel().flatRows;
      return e.getIsAllPageRowsSelected() ? !1 : n.filter((t) => t.getCanSelect()).some((t) => t.getIsSelected() || t.getIsSomeSelected());
    }, e.getToggleAllRowsSelectedHandler = () => (n) => {
      e.toggleAllRowsSelected(n.target.checked);
    }, e.getToggleAllPageRowsSelectedHandler = () => (n) => {
      e.toggleAllPageRowsSelected(n.target.checked);
    };
  },
  createRow: (e, n) => {
    e.toggleSelected = (t, o) => {
      const i = e.getIsSelected();
      n.setRowSelection((s) => {
        var r;
        if (t = typeof t < "u" ? t : !i, e.getCanSelect() && i === t) return s;
        const l = { ...s };
        return Gt(l, e.id, t, (r = o?.selectChildren) != null ? r : !0, n), l;
      });
    }, e.getIsSelected = () => {
      const { rowSelection: t } = n.getState();
      return Wt(e, t);
    }, e.getIsSomeSelected = () => {
      const { rowSelection: t } = n.getState();
      return jt(e, t) === "some";
    }, e.getIsAllSubRowsSelected = () => {
      const { rowSelection: t } = n.getState();
      return jt(e, t) === "all";
    }, e.getCanSelect = () => {
      var t;
      return typeof n.options.enableRowSelection == "function" ? n.options.enableRowSelection(e) : (t = n.options.enableRowSelection) != null ? t : !0;
    }, e.getCanSelectSubRows = () => {
      var t;
      return typeof n.options.enableSubRowSelection == "function" ? n.options.enableSubRowSelection(e) : (t = n.options.enableSubRowSelection) != null ? t : !0;
    }, e.getCanMultiSelect = () => {
      var t;
      return typeof n.options.enableMultiRowSelection == "function" ? n.options.enableMultiRowSelection(e) : (t = n.options.enableMultiRowSelection) != null ? t : !0;
    }, e.getToggleSelectedHandler = () => {
      const t = e.getCanSelect();
      return (o) => {
        var i;
        t && e.toggleSelected((i = o.target) == null ? void 0 : i.checked);
      };
    };
  }
}, Gt = (e, n, t, o, i) => {
  var s;
  const r = i.getRow(n, !0);
  t ? (r.getCanMultiSelect() || Object.keys(e).forEach((l) => delete e[l]), r.getCanSelect() && (e[n] = !0)) : delete e[n], o && (s = r.subRows) != null && s.length && r.getCanSelectSubRows() && r.subRows.forEach((l) => Gt(e, l.id, t, o, i));
};
function bt(e, n) {
  const t = e.getState().rowSelection, o = [], i = {}, s = function(r, l) {
    return r.map((a) => {
      var d;
      const g = Wt(a, t);
      if (g && (o.push(a), i[a.id] = a), (d = a.subRows) != null && d.length && (a = {
        ...a,
        subRows: s(a.subRows)
      }), g) return a;
    }).filter(Boolean);
  };
  return {
    rows: s(n.rows),
    flatRows: o,
    rowsById: i
  };
}
function Wt(e, n) {
  var t;
  return (t = n[e.id]) != null ? t : !1;
}
function jt(e, n, t) {
  var o;
  if (!((o = e.subRows) != null && o.length)) return !1;
  let i = !0, s = !1;
  return e.subRows.forEach((r) => {
    if (!(s && !i) && (r.getCanSelect() && (Wt(r, n) ? s = !0 : i = !1), r.subRows && r.subRows.length)) {
      const l = jt(r, n);
      l === "all" ? s = !0 : (l === "some" && (s = !0), i = !1);
    }
  }), i ? "all" : s ? "some" : !1;
}
var kt = /([0-9]+)/gm, jo = (e, n, t) => Mn(ne(e.getValue(t)).toLowerCase(), ne(n.getValue(t)).toLowerCase()), ko = (e, n, t) => Mn(ne(e.getValue(t)), ne(n.getValue(t))), No = (e, n, t) => Ut(ne(e.getValue(t)).toLowerCase(), ne(n.getValue(t)).toLowerCase()), Bo = (e, n, t) => Ut(ne(e.getValue(t)), ne(n.getValue(t))), qo = (e, n, t) => {
  const o = e.getValue(t), i = n.getValue(t);
  return o > i ? 1 : o < i ? -1 : 0;
}, Wo = (e, n, t) => Ut(e.getValue(t), n.getValue(t));
function Ut(e, n) {
  return e === n ? 0 : e > n ? 1 : -1;
}
function ne(e) {
  return typeof e == "number" ? isNaN(e) || e === 1 / 0 || e === -1 / 0 ? "" : String(e) : typeof e == "string" ? e : "";
}
function Mn(e, n) {
  const t = e.split(kt).filter(Boolean), o = n.split(kt).filter(Boolean);
  for (; t.length && o.length; ) {
    const i = t.shift(), s = o.shift(), r = parseInt(i, 10), l = parseInt(s, 10), a = [r, l].sort();
    if (isNaN(a[0])) {
      if (i > s) return 1;
      if (s > i) return -1;
      continue;
    }
    if (isNaN(a[1])) return isNaN(r) ? -1 : 1;
    if (r > l) return 1;
    if (l > r) return -1;
  }
  return t.length - o.length;
}
var xe = {
  alphanumeric: jo,
  alphanumericCaseSensitive: ko,
  text: No,
  textCaseSensitive: Bo,
  datetime: qo,
  basic: Wo
}, Uo = {
  getInitialState: (e) => ({
    sorting: [],
    ...e
  }),
  getDefaultColumnDef: () => ({
    sortingFn: "auto",
    sortUndefined: 1
  }),
  getDefaultOptions: (e) => ({
    onSortingChange: T("sorting", e),
    isMultiSortEvent: (n) => n.shiftKey
  }),
  createColumn: (e, n) => {
    e.getAutoSortingFn = () => {
      const t = n.getFilteredRowModel().flatRows.slice(10);
      let o = !1;
      for (const i of t) {
        const s = i?.getValue(e.id);
        if (Object.prototype.toString.call(s) === "[object Date]") return xe.datetime;
        if (typeof s == "string" && (o = !0, s.split(kt).length > 1))
          return xe.alphanumeric;
      }
      return o ? xe.text : xe.basic;
    }, e.getAutoSortDir = () => {
      const t = n.getFilteredRowModel().flatRows[0];
      return typeof t?.getValue(e.id) == "string" ? "asc" : "desc";
    }, e.getSortingFn = () => {
      var t, o;
      if (!e) throw new Error();
      return Ye(e.columnDef.sortingFn) ? e.columnDef.sortingFn : e.columnDef.sortingFn === "auto" ? e.getAutoSortingFn() : (t = (o = n.options.sortingFns) == null ? void 0 : o[e.columnDef.sortingFn]) != null ? t : xe[e.columnDef.sortingFn];
    }, e.toggleSorting = (t, o) => {
      const i = e.getNextSortingOrder(), s = typeof t < "u" && t !== null;
      n.setSorting((r) => {
        const l = r?.find((u) => u.id === e.id), a = r?.findIndex((u) => u.id === e.id);
        let d = [], g, c = s ? t : i === "desc";
        if (r != null && r.length && e.getCanMultiSort() && o ? l ? g = "toggle" : g = "add" : r != null && r.length && a !== r.length - 1 ? g = "replace" : l ? g = "toggle" : g = "replace", g === "toggle" && (s || i || (g = "remove")), g === "add") {
          var f;
          d = [...r, {
            id: e.id,
            desc: c
          }], d.splice(0, d.length - ((f = n.options.maxMultiSortColCount) != null ? f : Number.MAX_SAFE_INTEGER));
        } else g === "toggle" ? d = r.map((u) => u.id === e.id ? {
          ...u,
          desc: c
        } : u) : g === "remove" ? d = r.filter((u) => u.id !== e.id) : d = [{
          id: e.id,
          desc: c
        }];
        return d;
      });
    }, e.getFirstSortDir = () => {
      var t, o;
      return ((t = (o = e.columnDef.sortDescFirst) != null ? o : n.options.sortDescFirst) != null ? t : e.getAutoSortDir() === "desc") ? "desc" : "asc";
    }, e.getNextSortingOrder = (t) => {
      var o, i;
      const s = e.getFirstSortDir(), r = e.getIsSorted();
      return r ? r !== s && ((o = n.options.enableSortingRemoval) == null || o) && (!(t && (i = n.options.enableMultiRemove) != null) || i) ? !1 : r === "desc" ? "asc" : "desc" : s;
    }, e.getCanSort = () => {
      var t, o;
      return ((t = e.columnDef.enableSorting) != null ? t : !0) && ((o = n.options.enableSorting) != null ? o : !0) && !!e.accessorFn;
    }, e.getCanMultiSort = () => {
      var t, o;
      return (t = (o = e.columnDef.enableMultiSort) != null ? o : n.options.enableMultiSort) != null ? t : !!e.accessorFn;
    }, e.getIsSorted = () => {
      var t;
      const o = (t = n.getState().sorting) == null ? void 0 : t.find((i) => i.id === e.id);
      return o ? o.desc ? "desc" : "asc" : !1;
    }, e.getSortIndex = () => {
      var t, o;
      return (t = (o = n.getState().sorting) == null ? void 0 : o.findIndex((i) => i.id === e.id)) != null ? t : -1;
    }, e.clearSorting = () => {
      n.setSorting((t) => t != null && t.length ? t.filter((o) => o.id !== e.id) : []);
    }, e.getToggleSortingHandler = () => {
      const t = e.getCanSort();
      return (o) => {
        t && (o.persist == null || o.persist(), e.toggleSorting == null || e.toggleSorting(void 0, e.getCanMultiSort() ? n.options.isMultiSortEvent == null ? void 0 : n.options.isMultiSortEvent(o) : !1));
      };
    };
  },
  createTable: (e) => {
    e.setSorting = (n) => e.options.onSortingChange == null ? void 0 : e.options.onSortingChange(n), e.resetSorting = (n) => {
      var t, o;
      e.setSorting(n ? [] : (t = (o = e.initialState) == null ? void 0 : o.sorting) != null ? t : []);
    }, e.getPreSortedRowModel = () => e.getGroupedRowModel(), e.getSortedRowModel = () => (!e._getSortedRowModel && e.options.getSortedRowModel && (e._getSortedRowModel = e.options.getSortedRowModel(e)), e.options.manualSorting || !e._getSortedRowModel ? e.getPreSortedRowModel() : e._getSortedRowModel());
  }
}, Ko = [
  po,
  Ao,
  bo,
  Vo,
  mo,
  So,
  Oo,
  Do,
  Uo,
  Mo,
  To,
  Lo,
  Ho,
  Go,
  $o
];
function Xo(e) {
  var n, t;
  const o = [...Ko, ...(n = e._features) != null ? n : []];
  let i = { _features: o };
  const s = i._features.reduce((c, f) => Object.assign(c, f.getDefaultOptions == null ? void 0 : f.getDefaultOptions(i)), {}), r = (c) => i.options.mergeOptions ? i.options.mergeOptions(s, c) : {
    ...s,
    ...c
  };
  let l = { ...(t = e.initialState) != null ? t : {} };
  i._features.forEach((c) => {
    var f;
    l = (f = c.getInitialState == null ? void 0 : c.getInitialState(l)) != null ? f : l;
  });
  const a = [];
  let d = !1;
  const g = {
    _features: o,
    options: {
      ...s,
      ...e
    },
    initialState: l,
    _queue: (c) => {
      a.push(c), d || (d = !0, Promise.resolve().then(() => {
        for (; a.length; ) a.shift()();
        d = !1;
      }).catch((f) => setTimeout(() => {
        throw f;
      })));
    },
    reset: () => {
      i.setState(i.initialState);
    },
    setOptions: (c) => {
      i.options = r(te(c, i.options));
    },
    getState: () => i.options.state,
    setState: (c) => {
      i.options.onStateChange == null || i.options.onStateChange(c);
    },
    _getRowId: (c, f, u) => {
      var h;
      return (h = i.options.getRowId == null ? void 0 : i.options.getRowId(c, f, u)) != null ? h : `${u ? [u.id, f].join(".") : f}`;
    },
    getCoreRowModel: () => (i._getCoreRowModel || (i._getCoreRowModel = i.options.getCoreRowModel(i)), i._getCoreRowModel()),
    getRowModel: () => i.getPaginationRowModel(),
    getRow: (c, f) => {
      let u = (f ? i.getPrePaginationRowModel() : i.getRowModel()).rowsById[c];
      if (!u && (u = i.getCoreRowModel().rowsById[c], !u))
        throw new Error();
      return u;
    },
    _getDefaultColumnDef: C(() => [i.options.defaultColumn], (c) => {
      var f;
      return c = (f = c) != null ? f : {}, {
        header: (u) => {
          const h = u.header.column.columnDef;
          return h.accessorKey ? h.accessorKey : h.accessorFn ? h.id : null;
        },
        cell: (u) => {
          var h, p;
          return (h = (p = u.renderValue()) == null || p.toString == null ? void 0 : p.toString()) != null ? h : null;
        },
        ...i._features.reduce((u, h) => Object.assign(u, h.getDefaultColumnDef == null ? void 0 : h.getDefaultColumnDef()), {}),
        ...c
      };
    }, w(e, "debugColumns", "_getDefaultColumnDef")),
    _getColumnDefs: () => i.options.columns,
    getAllColumns: C(() => [i._getColumnDefs()], (c) => {
      const f = function(u, h, p) {
        return p === void 0 && (p = 0), u.map((v) => {
          const m = ho(i, v, p, h), S = v;
          return m.columns = S.columns ? f(S.columns, m, p + 1) : [], m;
        });
      };
      return f(c);
    }, w(e, "debugColumns", "getAllColumns")),
    getAllFlatColumns: C(() => [i.getAllColumns()], (c) => c.flatMap((f) => f.getFlatColumns()), w(e, "debugColumns", "getAllFlatColumns")),
    _getAllFlatColumnsById: C(() => [i.getAllFlatColumns()], (c) => c.reduce((f, u) => (f[u.id] = u, f), {}), w(e, "debugColumns", "getAllFlatColumnsById")),
    getAllLeafColumns: C(() => [i.getAllColumns(), i._getOrderColumnsFn()], (c, f) => f(c.flatMap((u) => u.getLeafColumns())), w(e, "debugColumns", "getAllLeafColumns")),
    getColumn: (c) => i._getAllFlatColumnsById()[c]
  };
  Object.assign(i, g);
  for (let c = 0; c < i._features.length; c++) {
    const f = i._features[c];
    f == null || f.createTable == null || f.createTable(i);
  }
  return i;
}
function Jo() {
  return (e) => C(() => [e.options.data], (n) => {
    const t = {
      rows: [],
      flatRows: [],
      rowsById: {}
    }, o = function(i, s, r) {
      s === void 0 && (s = 0);
      const l = [];
      for (let d = 0; d < i.length; d++) {
        const g = Qe(e, e._getRowId(i[d], d, r), i[d], d, s, void 0, r?.id);
        if (t.flatRows.push(g), t.rowsById[g.id] = g, l.push(g), e.options.getSubRows) {
          var a;
          g.originalSubRows = e.options.getSubRows(i[d], d), (a = g.originalSubRows) != null && a.length && (g.subRows = o(g.originalSubRows, s + 1, g));
        }
      }
      return l;
    };
    return t.rows = o(n), t;
  }, w(e.options, "debugTable", "getRowModel", () => e._autoResetPageIndex()));
}
function Yo() {
  return (e) => C(() => [
    e.getState().expanded,
    e.getPreExpandedRowModel(),
    e.options.paginateExpandedRows
  ], (n, t, o) => !t.rows.length || n !== !0 && !Object.keys(n ?? {}).length || !o ? t : En(t), w(e.options, "debugTable", "getExpandedRowModel"));
}
function En(e) {
  const n = [], t = (o) => {
    var i;
    n.push(o), (i = o.subRows) != null && i.length && o.getIsExpanded() && o.subRows.forEach(t);
  };
  return e.rows.forEach(t), {
    rows: n,
    flatRows: e.flatRows,
    rowsById: e.rowsById
  };
}
function Qo(e, n, t) {
  return t.options.filterFromLeafRows ? Zo(e, n, t) : ei(e, n, t);
}
function Zo(e, n, t) {
  var o;
  const i = [], s = {}, r = (o = t.options.maxLeafRowFilterDepth) != null ? o : 100, l = function(a, d) {
    d === void 0 && (d = 0);
    const g = [];
    for (let f = 0; f < a.length; f++) {
      var c;
      let u = a[f];
      const h = Qe(t, u.id, u.original, u.index, u.depth, void 0, u.parentId);
      if (h.columnFilters = u.columnFilters, (c = u.subRows) != null && c.length && d < r) {
        if (h.subRows = l(u.subRows, d + 1), u = h, n(u) && !h.subRows.length) {
          g.push(u), s[u.id] = u, i.push(u);
          continue;
        }
        if (n(u) || h.subRows.length) {
          g.push(u), s[u.id] = u, i.push(u);
          continue;
        }
      } else
        u = h, n(u) && (g.push(u), s[u.id] = u, i.push(u));
    }
    return g;
  };
  return {
    rows: l(e),
    flatRows: i,
    rowsById: s
  };
}
function ei(e, n, t) {
  var o;
  const i = [], s = {}, r = (o = t.options.maxLeafRowFilterDepth) != null ? o : 100, l = function(a, d) {
    d === void 0 && (d = 0);
    const g = [];
    for (let f = 0; f < a.length; f++) {
      let u = a[f];
      if (n(u)) {
        var c;
        if ((c = u.subRows) != null && c.length && d < r) {
          const h = Qe(t, u.id, u.original, u.index, u.depth, void 0, u.parentId);
          h.subRows = l(u.subRows, d + 1), u = h;
        }
        g.push(u), i.push(u), s[u.id] = u;
      }
    }
    return g;
  };
  return {
    rows: l(e),
    flatRows: i,
    rowsById: s
  };
}
function ti() {
  return (e) => C(() => [
    e.getPreFilteredRowModel(),
    e.getState().columnFilters,
    e.getState().globalFilter
  ], (n, t, o) => {
    if (!n.rows.length || !(t != null && t.length) && !o) {
      for (let f = 0; f < n.flatRows.length; f++)
        n.flatRows[f].columnFilters = {}, n.flatRows[f].columnFiltersMeta = {};
      return n;
    }
    const i = [], s = [];
    (t ?? []).forEach((f) => {
      var u;
      const h = e.getColumn(f.id);
      if (!h) return;
      const p = h.getFilterFn();
      p && i.push({
        id: f.id,
        filterFn: p,
        resolvedValue: (u = p.resolveFilterValue == null ? void 0 : p.resolveFilterValue(f.value)) != null ? u : f.value
      });
    });
    const r = (t ?? []).map((f) => f.id), l = e.getGlobalFilterFn(), a = e.getAllLeafColumns().filter((f) => f.getCanGlobalFilter());
    o && l && a.length && (r.push("__global__"), a.forEach((f) => {
      var u;
      s.push({
        id: f.id,
        filterFn: l,
        resolvedValue: (u = l.resolveFilterValue == null ? void 0 : l.resolveFilterValue(o)) != null ? u : o
      });
    }));
    let d, g;
    for (let f = 0; f < n.flatRows.length; f++) {
      const u = n.flatRows[f];
      if (u.columnFilters = {}, i.length) for (let h = 0; h < i.length; h++) {
        d = i[h];
        const p = d.id;
        u.columnFilters[p] = d.filterFn(u, p, d.resolvedValue, (v) => {
          u.columnFiltersMeta[p] = v;
        });
      }
      if (s.length) {
        for (let h = 0; h < s.length; h++) {
          g = s[h];
          const p = g.id;
          if (g.filterFn(u, p, g.resolvedValue, (v) => {
            u.columnFiltersMeta[p] = v;
          })) {
            u.columnFilters.__global__ = !0;
            break;
          }
        }
        u.columnFilters.__global__ !== !0 && (u.columnFilters.__global__ = !1);
      }
    }
    const c = (f) => {
      for (let u = 0; u < r.length; u++) if (f.columnFilters[r[u]] === !1) return !1;
      return !0;
    };
    return Qo(n.rows, c, e);
  }, w(e.options, "debugTable", "getFilteredRowModel", () => e._autoResetPageIndex()));
}
function ni() {
  return (e) => C(() => [e.getState().grouping, e.getPreGroupedRowModel()], (n, t) => {
    if (!t.rows.length || !n.length)
      return t.rows.forEach((a) => {
        a.depth = 0, a.parentId = void 0;
      }), t;
    const o = n.filter((a) => e.getColumn(a)), i = [], s = {}, r = function(a, d, g) {
      if (d === void 0 && (d = 0), d >= o.length) return a.map((u) => (u.depth = d, i.push(u), s[u.id] = u, u.subRows && (u.subRows = r(u.subRows, d + 1, u.id)), u));
      const c = o[d], f = oi(a, c);
      return Array.from(f.entries()).map((u, h) => {
        let [p, v] = u, m = `${c}:${p}`;
        m = g ? `${g}>${m}` : m;
        const S = r(v, d + 1, m);
        S.forEach((x) => {
          x.parentId = m;
        });
        const F = d ? vn(v, (x) => x.subRows) : v, M = Qe(e, m, F[0].original, h, d, void 0, g);
        return Object.assign(M, {
          groupingColumnId: c,
          groupingValue: p,
          subRows: S,
          leafRows: F,
          getValue: (x) => {
            if (o.includes(x)) {
              if (M._valuesCache.hasOwnProperty(x)) return M._valuesCache[x];
              if (v[0]) {
                var $;
                M._valuesCache[x] = ($ = v[0].getValue(x)) != null ? $ : void 0;
              }
              return M._valuesCache[x];
            }
            if (M._groupingValuesCache.hasOwnProperty(x)) return M._groupingValuesCache[x];
            const O = e.getColumn(x), q = O?.getAggregationFn();
            if (q)
              return M._groupingValuesCache[x] = q(x, F, v), M._groupingValuesCache[x];
          }
        }), S.forEach((x) => {
          i.push(x), s[x.id] = x;
        }), M;
      });
    }, l = r(t.rows, 0);
    return l.forEach((a) => {
      i.push(a), s[a.id] = a;
    }), {
      rows: l,
      flatRows: i,
      rowsById: s
    };
  }, w(e.options, "debugTable", "getGroupedRowModel", () => {
    e._queue(() => {
      e._autoResetExpanded(), e._autoResetPageIndex();
    });
  }));
}
function oi(e, n) {
  const t = /* @__PURE__ */ new Map();
  return e.reduce((o, i) => {
    const s = `${i.getGroupingValue(n)}`, r = o.get(s);
    return r ? r.push(i) : o.set(s, [i]), o;
  }, t);
}
function ii(e) {
  return (n) => C(() => [
    n.getState().pagination,
    n.getPrePaginationRowModel(),
    n.options.paginateExpandedRows ? void 0 : n.getState().expanded
  ], (t, o) => {
    if (!o.rows.length) return o;
    const { pageSize: i, pageIndex: s } = t;
    let { rows: r, flatRows: l, rowsById: a } = o;
    const d = i * s, g = d + i;
    r = r.slice(d, g);
    let c;
    n.options.paginateExpandedRows ? c = {
      rows: r,
      flatRows: l,
      rowsById: a
    } : c = En({
      rows: r,
      flatRows: l,
      rowsById: a
    }), c.flatRows = [];
    const f = (u) => {
      c.flatRows.push(u), u.subRows.length && u.subRows.forEach(f);
    };
    return c.rows.forEach(f), c;
  }, w(n.options, "debugTable", "getPaginationRowModel"));
}
function si() {
  return (e) => C(() => [e.getState().sorting, e.getPreSortedRowModel()], (n, t) => {
    if (!t.rows.length || !(n != null && n.length)) return t;
    const o = e.getState().sorting, i = [], s = o.filter((a) => {
      var d;
      return (d = e.getColumn(a.id)) == null ? void 0 : d.getCanSort();
    }), r = {};
    s.forEach((a) => {
      const d = e.getColumn(a.id);
      d && (r[a.id] = {
        sortUndefined: d.columnDef.sortUndefined,
        invertSorting: d.columnDef.invertSorting,
        sortingFn: d.getSortingFn()
      });
    });
    const l = (a) => {
      const d = a.map((g) => ({ ...g }));
      return d.sort((g, c) => {
        for (let u = 0; u < s.length; u += 1) {
          var f;
          const h = s[u], p = r[h.id], v = p.sortUndefined, m = (f = h?.desc) != null ? f : !1;
          let S = 0;
          if (v) {
            const F = g.getValue(h.id), M = c.getValue(h.id), x = F === void 0, $ = M === void 0;
            if (x || $) {
              if (v === "first") return x ? -1 : 1;
              if (v === "last") return x ? 1 : -1;
              S = x && $ ? 0 : x ? v : -v;
            }
          }
          if (S === 0 && (S = p.sortingFn(g, c, h.id)), S !== 0)
            return m && (S *= -1), p.invertSorting && (S *= -1), S;
        }
        return g.index - c.index;
      }), d.forEach((g) => {
        var c;
        i.push(g), (c = g.subRows) != null && c.length && (g.subRows = l(g.subRows));
      }), d;
    };
    return {
      rows: l(t.rows),
      flatRows: i,
      rowsById: t.rowsById
    };
  }, w(e.options, "debugTable", "getSortedRowModel", () => e._autoResetPageIndex()));
}
var y = /* @__PURE__ */ Sn(Bn(), 1);
function ce(e, n) {
  return e ? ri(e) ? /* @__PURE__ */ y.createElement(e, n) : e : null;
}
function ri(e) {
  return li(e) || typeof e == "function" || ai(e);
}
function li(e) {
  return typeof e == "function" && (() => {
    const n = Object.getPrototypeOf(e);
    return n.prototype && n.prototype.isReactComponent;
  })();
}
function ai(e) {
  return typeof e == "object" && typeof e.$$typeof == "symbol" && ["react.memo", "react.forward_ref"].includes(e.$$typeof.description);
}
function ui(e) {
  const n = {
    state: {},
    onStateChange: () => {
    },
    renderFallbackValue: null,
    ...e
  }, [t] = y.useState(() => ({ current: Xo(n) })), [o, i] = y.useState(() => t.current.initialState);
  return t.current.setOptions((s) => ({
    ...s,
    ...e,
    state: {
      ...o,
      ...e.state
    },
    onStateChange: (r) => {
      i(r), e.onStateChange == null || e.onStateChange(r);
    }
  })), t.current;
}
function di(e, n, t) {
  const o = new Array(e);
  return new Proxy(o, { get(i, s, r) {
    if (typeof s == "string") {
      const l = s.charCodeAt(0);
      if (l >= 48 && l <= 57) {
        const a = +s;
        if (Number.isInteger(a) && a >= 0 && a < e) {
          let d = i[a];
          if (!d) {
            const g = n[a * 2];
            d = i[a] = {
              index: a,
              key: t(a),
              start: g,
              size: n[a * 2 + 1],
              end: g + n[a * 2 + 1],
              lane: 0
            };
          }
          return d;
        }
      }
      if (s === "length") return e;
    }
    return Reflect.get(i, s, r);
  } });
}
function fe(e, n, t) {
  let o = t.initialDeps ?? [], i, s = !0;
  function r() {
    const l = e();
    return (l.length !== o.length || l.some((a, d) => o[d] !== a)) && (o = l, i = n(...l), t?.onChange && !(s && t.skipInitialOnChange) && t.onChange(i), s = !1), i;
  }
  return r.updateDeps = (l) => {
    o = l;
  }, r;
}
function sn(e, n) {
  if (e === void 0) throw new Error(`Unexpected undefined${n ? `: ${n}` : ""}`);
  return e;
}
var gi = (e, n) => Math.abs(e - n) < 1.01, ci = (e, n, t) => {
  let o;
  return function(...i) {
    e.clearTimeout(o), o = e.setTimeout(() => n.apply(this, i), t);
  };
}, ye, Vt = () => {
  if (ye !== void 0) return ye;
  if (typeof navigator > "u") return ye = !1;
  if (/iP(hone|od|ad)/.test(navigator.userAgent)) return ye = !0;
  const e = navigator.maxTouchPoints;
  return ye = navigator.platform === "MacIntel" && e !== void 0 && e > 0;
}, rn = (e) => {
  const { offsetWidth: n, offsetHeight: t } = e;
  return {
    width: n,
    height: t
  };
}, fi = (e) => e, hi = (e) => {
  const n = Math.max(e.startIndex - e.overscan, 0), t = Math.min(e.endIndex + e.overscan, e.count - 1) - n + 1, o = new Array(t);
  for (let i = 0; i < t; i++) o[i] = n + i;
  return o;
}, pi = (e, n) => {
  const t = e.scrollElement;
  if (!t) return;
  const o = e.targetWindow;
  if (!o) return;
  const i = (r) => {
    const { width: l, height: a } = r;
    n({
      width: Math.round(l),
      height: Math.round(a)
    });
  };
  if (i(rn(t)), !o.ResizeObserver) return () => {
  };
  const s = new o.ResizeObserver((r) => {
    const l = () => {
      const a = r[0];
      if (a?.borderBoxSize) {
        const d = a.borderBoxSize[0];
        if (d) {
          i({
            width: d.inlineSize,
            height: d.blockSize
          });
          return;
        }
      }
      i(rn(t));
    };
    e.options.useAnimationFrameWithResizeObserver ? requestAnimationFrame(l) : l();
  });
  return s.observe(t, { box: "border-box" }), () => {
    s.unobserve(t);
  };
}, Je = { passive: !0 }, mi = typeof window > "u" ? !0 : "onscrollend" in window, Si = (e, n, t) => {
  const o = e.scrollElement;
  if (!o) return;
  const i = e.targetWindow;
  if (!i) return;
  const s = e.options.useScrollendEvent && mi;
  let r = 0;
  const l = s ? null : ci(i, () => n(r, !1), e.options.isScrollingResetDelay), a = (c) => () => {
    r = t(o), l?.(), n(r, c);
  }, d = a(!0), g = a(!1);
  return o.addEventListener("scroll", d, Je), s && o.addEventListener("scrollend", g, Je), () => {
    o.removeEventListener("scroll", d), s && o.removeEventListener("scrollend", g);
  };
}, vi = (e, n) => Si(e, n, (t) => {
  const { horizontal: o, isRtl: i } = e.options;
  return o ? t.scrollLeft * (i && -1 || 1) : t.scrollTop;
}), Ci = (e, n, t) => {
  if (t.options.useCachedMeasurements) {
    const o = t.indexFromElement(e), i = t.options.getItemKey(o);
    return t.itemSizeCache.get(i) ?? t.options.estimateSize(o);
  }
  if (n?.borderBoxSize) {
    const o = n.borderBoxSize[0];
    if (o) return Math.round(o[t.options.horizontal ? "inlineSize" : "blockSize"]);
  }
  if (!n) {
    const o = t.indexFromElement(e), i = t.options.getItemKey(o), s = t.itemSizeCache.get(i);
    if (s !== void 0) return s;
  }
  return e[t.options.horizontal ? "offsetWidth" : "offsetHeight"];
}, wi = (e, { adjustments: n = 0, behavior: t }, o) => {
  var i, s;
  (s = (i = o.scrollElement) == null ? void 0 : i.scrollTo) == null || s.call(i, {
    [o.options.horizontal ? "left" : "top"]: e + n,
    behavior: t
  });
}, Ri = wi, _i = class {
  constructor(e) {
    this.unsubs = [], this.scrollElement = null, this.targetWindow = null, this.isScrolling = !1, this.scrollState = null, this.measurementsCache = [], this._flatMeasurements = null, this.itemSizeCache = /* @__PURE__ */ new Map(), this.itemSizeCacheVersion = 0, this.laneAssignments = /* @__PURE__ */ new Map(), this.pendingMin = null, this.prevLanes = void 0, this.lanesChangedFlag = !1, this.lanesSettling = !1, this.pendingScrollAnchor = null, this.scrollRect = null, this.scrollOffset = null, this.scrollDirection = null, this.scrollAdjustments = 0, this._iosDeferredAdjustment = 0, this._iosTouching = !1, this._iosJustTouchEnded = !1, this._iosTouchEndTimerId = null, this._intendedScrollOffset = null, this.elementsCache = /* @__PURE__ */ new Map(), this.now = () => {
      var n, t, o;
      return ((o = (t = (n = this.targetWindow) == null ? void 0 : n.performance) == null ? void 0 : t.now) == null ? void 0 : o.call(t)) ?? Date.now();
    }, this.observer = /* @__PURE__ */ (() => {
      let n = null;
      const t = () => n || (!this.targetWindow || !this.targetWindow.ResizeObserver ? null : n = new this.targetWindow.ResizeObserver((o) => {
        o.forEach((i) => {
          const s = () => {
            const r = i.target, l = this.indexFromElement(r);
            if (!r.isConnected) {
              this.observer.unobserve(r);
              for (const [a, d] of this.elementsCache) if (d === r) {
                this.elementsCache.delete(a);
                break;
              }
              return;
            }
            this.shouldMeasureDuringScroll(l) && this.resizeItem(l, this.options.measureElement(r, i, this));
          };
          this.options.useAnimationFrameWithResizeObserver ? requestAnimationFrame(s) : s();
        });
      }));
      return {
        disconnect: () => {
          var o;
          (o = t()) == null || o.disconnect(), n = null;
        },
        observe: (o) => {
          var i;
          return (i = t()) == null ? void 0 : i.observe(o, { box: "border-box" });
        },
        unobserve: (o) => {
          var i;
          return (i = t()) == null ? void 0 : i.unobserve(o);
        }
      };
    })(), this.range = null, this.setOptions = (n) => {
      var t, o;
      const i = {
        debug: !1,
        initialOffset: 0,
        overscan: 1,
        paddingStart: 0,
        paddingEnd: 0,
        scrollPaddingStart: 0,
        scrollPaddingEnd: 0,
        horizontal: !1,
        getItemKey: fi,
        rangeExtractor: hi,
        onChange: () => {
        },
        measureElement: Ci,
        initialRect: {
          width: 0,
          height: 0
        },
        scrollMargin: 0,
        gap: 0,
        indexAttribute: "data-index",
        initialMeasurementsCache: [],
        lanes: 1,
        anchorTo: "start",
        followOnAppend: !1,
        scrollEndThreshold: 1,
        isScrollingResetDelay: 150,
        enabled: !0,
        isRtl: !1,
        useScrollendEvent: !1,
        useAnimationFrameWithResizeObserver: !1,
        laneAssignmentMode: "estimate",
        useCachedMeasurements: !1
      };
      for (const c in n) {
        const f = n[c];
        f !== void 0 && (i[c] = f);
      }
      const s = this.options;
      let r = null, l = null, a = !1;
      if (s !== void 0 && s.enabled && i.enabled && i.anchorTo === "end" && this.scrollElement !== null) {
        const c = s.count, f = i.count, u = this.getMeasurements(), h = c > 0 ? ((t = u[0]) == null ? void 0 : t.key) ?? s.getItemKey(0) : null, p = c > 0 ? ((o = u[c - 1]) == null ? void 0 : o.key) ?? s.getItemKey(c - 1) : null;
        if (f !== c || c > 0 && f > 0 && (i.getItemKey(0) !== h || i.getItemKey(f - 1) !== p)) {
          a = !0;
          const v = c > 0 ? this.getVirtualItemForOffset(this.getScrollOffset()) ?? u[0] : null;
          v && (r = [v.key, this.getScrollOffset() - v.start]);
          const m = i.followOnAppend === !0 ? "auto" : i.followOnAppend || null;
          m && f > c && this.isAtEnd(s.scrollEndThreshold) && (c === 0 || i.getItemKey(f - 1) !== p) && (l = m);
        }
      }
      this.options = i, a && (this.pendingMin = 0, this.itemSizeCacheVersion++);
      let d = !1, g = 0;
      if (r && this.scrollOffset !== null) {
        const [c, f] = r, u = this.getMeasurements(), { count: h, getItemKey: p } = this.options;
        let v = 0;
        for (; v < h && p(v) !== c; ) v++;
        if (v < h) {
          const m = u[v];
          if (m) {
            const S = m.start + f;
            S !== this.scrollOffset && (g = S - this.scrollOffset, this.scrollOffset = S, d = !0);
          }
        }
      }
      (d || l) && (this.pendingScrollAnchor = [
        d ? r[0] : null,
        d ? r[1] : 0,
        l,
        g
      ]);
    }, this.notify = (n) => {
      var t, o;
      (o = (t = this.options).onChange) == null || o.call(t, this, n);
    }, this.maybeNotify = fe(() => (this.calculateRange(), [
      this.isScrolling,
      this.range ? this.range.startIndex : null,
      this.range ? this.range.endIndex : null
    ]), (n) => {
      this.notify(n);
    }, {
      key: !1,
      debug: () => this.options.debug,
      initialDeps: [
        this.isScrolling,
        this.range ? this.range.startIndex : null,
        this.range ? this.range.endIndex : null
      ]
    }), this.cleanup = () => {
      this.unsubs.filter(Boolean).forEach((n) => n()), this.unsubs = [], this.observer.disconnect(), this.rafId != null && this.targetWindow && (this.targetWindow.cancelAnimationFrame(this.rafId), this.rafId = null), this.scrollState = null, this.scrollElement = null, this.targetWindow = null;
    }, this._didMount = () => () => {
      this.cleanup();
    }, this._willUpdate = () => {
      var n;
      const t = this.options.enabled ? this.options.getScrollElement() : null;
      if (this.scrollElement !== t) {
        if (this.cleanup(), !t) {
          this.maybeNotify();
          return;
        }
        if (this.scrollElement = t, this.scrollElement && "ownerDocument" in this.scrollElement ? this.targetWindow = this.scrollElement.ownerDocument.defaultView : this.targetWindow = ((n = this.scrollElement) == null ? void 0 : n.window) ?? null, this.elementsCache.forEach((i) => {
          this.observer.observe(i);
        }), this.unsubs.push(this.options.observeElementRect(this, (i) => {
          this.scrollRect = i, this.maybeNotify();
        })), this.unsubs.push(this.options.observeElementOffset(this, (i, s) => {
          this._intendedScrollOffset !== null && Math.abs(i - this._intendedScrollOffset) < 1.5 && (i = this._intendedScrollOffset), this._intendedScrollOffset = null, this.scrollAdjustments = 0, this.scrollDirection = s ? this.getScrollOffset() < i ? "forward" : "backward" : null, this.scrollOffset = i, this.isScrolling = s, this._flushIosDeferredIfReady(), this.scrollState && this.scheduleScrollReconcile(), this.maybeNotify();
        })), "addEventListener" in this.scrollElement) {
          const i = this.scrollElement, s = () => {
            this._iosTouching = !0, this._iosJustTouchEnded = !1, this._iosTouchEndTimerId !== null && this.targetWindow != null && (this.targetWindow.clearTimeout(this._iosTouchEndTimerId), this._iosTouchEndTimerId = null);
          }, r = () => {
            this._iosTouching = !1, !(!Vt() || this.targetWindow == null) && (this._iosJustTouchEnded = !0, this._iosTouchEndTimerId = this.targetWindow.setTimeout(() => {
              this._iosJustTouchEnded = !1, this._iosTouchEndTimerId = null, this._flushIosDeferredIfReady();
            }, 150));
          };
          i.addEventListener("touchstart", s, Je), i.addEventListener("touchend", r, Je), this.unsubs.push(() => {
            i.removeEventListener("touchstart", s), i.removeEventListener("touchend", r), this._iosTouchEndTimerId !== null && this.targetWindow != null && (this.targetWindow.clearTimeout(this._iosTouchEndTimerId), this._iosTouchEndTimerId = null);
          });
        }
        this._scrollToOffset(this.getScrollOffset(), {
          adjustments: void 0,
          behavior: void 0
        });
      }
      const o = this.pendingScrollAnchor;
      if (this.pendingScrollAnchor = null, o && this.scrollElement && this.options.enabled) {
        const [i, s, r, l] = o;
        i !== null && !r && (Vt() && (this.isScrolling || this._iosTouching || this._iosJustTouchEnded) ? l !== 0 && (this._iosDeferredAdjustment += l) : this._scrollToOffset(this.getScrollOffset(), {
          adjustments: void 0,
          behavior: void 0
        })), r && this.scrollToEnd({ behavior: r });
      }
    }, this._flushIosDeferredIfReady = () => {
      if (this._iosDeferredAdjustment === 0 || this.isScrolling || this._iosTouching || this._iosJustTouchEnded) return;
      const n = this.getScrollOffset(), t = this.getMaxScrollOffset();
      if (n < 0 || n > t) return;
      const o = this._iosDeferredAdjustment;
      this._iosDeferredAdjustment = 0, this._scrollToOffset(n, {
        adjustments: this.scrollAdjustments += o,
        behavior: void 0
      });
    }, this.rafId = null, this.getSize = () => this.options.enabled ? (this.scrollRect = this.scrollRect ?? this.options.initialRect, this.scrollRect[this.options.horizontal ? "width" : "height"]) : (this.scrollRect = null, 0), this.getScrollOffset = () => this.options.enabled ? (this.scrollOffset = this.scrollOffset ?? (typeof this.options.initialOffset == "function" ? this.options.initialOffset() : this.options.initialOffset), this.scrollOffset) : (this.scrollOffset = null, 0), this.getFurthestMeasurement = (n, t) => {
      const o = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
      for (let s = t - 1; s >= 0; s--) {
        const r = n[s];
        if (o.has(r.lane)) continue;
        const l = i.get(r.lane);
        if (l == null || r.end > l.end ? i.set(r.lane, r) : r.end < l.end && o.set(r.lane, !0), o.size === this.options.lanes) break;
      }
      return i.size === this.options.lanes ? Array.from(i.values()).sort((s, r) => s.end === r.end ? s.index - r.index : s.end - r.end)[0] : void 0;
    }, this.getMeasurementOptions = fe(() => [
      this.options.count,
      this.options.paddingStart,
      this.options.scrollMargin,
      this.options.getItemKey,
      this.options.enabled,
      this.options.lanes,
      this.options.laneAssignmentMode
    ], (n, t, o, i, s, r, l) => (this.prevLanes !== void 0 && this.prevLanes !== r && (this.lanesChangedFlag = !0), this.prevLanes = r, this.pendingMin = null, {
      count: n,
      paddingStart: t,
      scrollMargin: o,
      getItemKey: i,
      enabled: s,
      lanes: r,
      laneAssignmentMode: l
    }), { key: !1 }), this.getMeasurements = fe(() => [this.getMeasurementOptions(), this.itemSizeCacheVersion], ({ count: n, paddingStart: t, scrollMargin: o, getItemKey: i, enabled: s, lanes: r, laneAssignmentMode: l }, a) => {
      const d = this.itemSizeCache;
      if (!s)
        return this.measurementsCache = [], this.itemSizeCache.clear(), this.laneAssignments.clear(), [];
      if (this.laneAssignments.size > n)
        for (const u of this.laneAssignments.keys()) u >= n && this.laneAssignments.delete(u);
      this.lanesChangedFlag && (this.lanesChangedFlag = !1, this.lanesSettling = !0, this.measurementsCache = [], this.itemSizeCache.clear(), this.laneAssignments.clear(), this.pendingMin = null), this.measurementsCache.length === 0 && !this.lanesSettling && (this.measurementsCache = this.options.initialMeasurementsCache, this.measurementsCache.forEach((u) => {
        this.itemSizeCache.set(u.key, u.size);
      }));
      const g = this.lanesSettling ? 0 : this.pendingMin ?? 0;
      if (this.pendingMin = null, this.lanesSettling && this.measurementsCache.length === n && (this.lanesSettling = !1), r === 1) {
        const u = this.options.gap, h = n * 2;
        let p = this._flatMeasurements;
        if (!p || p.length < h) {
          const S = new Float64Array(h);
          p && g > 0 && S.set(p.subarray(0, g * 2)), p = S, this._flatMeasurements = p;
        }
        let v;
        if (g === 0) v = t + o;
        else {
          const S = g - 1;
          v = p[S * 2] + p[S * 2 + 1] + u;
        }
        for (let S = g; S < n; S++) {
          const F = i(S), M = d.get(F), x = typeof M == "number" ? M : this.options.estimateSize(S);
          p[S * 2] = v, p[S * 2 + 1] = x, v += x + u;
        }
        const m = di(n, p, i);
        return this.measurementsCache = m, m;
      }
      const c = this.measurementsCache.slice(0, g), f = new Array(r).fill(void 0);
      for (let u = 0; u < g; u++) {
        const h = c[u];
        h && (f[h.lane] = u);
      }
      for (let u = g; u < n; u++) {
        const h = i(u), p = this.laneAssignments.get(u);
        let v, m;
        const S = l === "estimate" || d.has(h);
        if (p !== void 0 && this.options.lanes > 1) {
          v = p;
          const $ = f[v], O = $ !== void 0 ? c[$] : void 0;
          m = O ? O.end + this.options.gap : t + o;
        } else {
          const $ = this.options.lanes === 1 ? c[u - 1] : this.getFurthestMeasurement(c, u);
          m = $ ? $.end + this.options.gap : t + o, v = $ ? $.lane : u % this.options.lanes, this.options.lanes > 1 && S && this.laneAssignments.set(u, v);
        }
        const F = d.get(h), M = typeof F == "number" ? F : this.options.estimateSize(u), x = m + M;
        c[u] = {
          index: u,
          start: m,
          size: M,
          end: x,
          key: h,
          lane: v
        }, f[v] = u;
      }
      return this.measurementsCache = c, c;
    }, {
      key: !1,
      debug: () => this.options.debug
    }), this.calculateRange = fe(() => [
      this.getMeasurements(),
      this.getSize(),
      this.getScrollOffset(),
      this.options.lanes
    ], (n, t, o, i) => this.range = n.length > 0 && t > 0 ? xi({
      measurements: n,
      outerSize: t,
      scrollOffset: o,
      lanes: i,
      flat: i === 1 && this._flatMeasurements != null ? this._flatMeasurements : null
    }) : null, {
      key: !1,
      debug: () => this.options.debug
    }), this.getVirtualIndexes = fe(() => {
      let n = null, t = null;
      const o = this.calculateRange();
      return o && (n = o.startIndex, t = o.endIndex), this.maybeNotify.updateDeps([
        this.isScrolling,
        n,
        t
      ]), [
        this.options.rangeExtractor,
        this.options.overscan,
        this.options.count,
        n,
        t
      ];
    }, (n, t, o, i, s) => i === null || s === null ? [] : n({
      startIndex: i,
      endIndex: s,
      overscan: t,
      count: o
    }), {
      key: !1,
      debug: () => this.options.debug
    }), this.indexFromElement = (n) => {
      const t = this.options.indexAttribute, o = n.getAttribute(t);
      return o ? parseInt(o, 10) : (console.warn(`Missing attribute name '${t}={index}' on measured element.`), -1);
    }, this.shouldMeasureDuringScroll = (n) => {
      var t;
      if (!this.scrollState || this.scrollState.behavior !== "smooth") return !0;
      const o = this.scrollState.index ?? ((t = this.getVirtualItemForOffset(this.scrollState.lastTargetOffset)) == null ? void 0 : t.index);
      if (o !== void 0 && this.range) {
        const i = Math.max(this.options.overscan, Math.ceil((this.range.endIndex - this.range.startIndex) / 2)), s = Math.max(0, o - i), r = Math.min(this.options.count - 1, o + i);
        return n >= s && n <= r;
      }
      return !0;
    }, this.measureElement = (n) => {
      if (!n) {
        this.elementsCache.forEach((s, r) => {
          s.isConnected || (this.observer.unobserve(s), this.elementsCache.delete(r));
        });
        return;
      }
      const t = this.indexFromElement(n), o = this.options.getItemKey(t), i = this.elementsCache.get(o);
      i !== n && (i && this.observer.unobserve(i), this.observer.observe(n), this.elementsCache.set(o, n)), (!this.isScrolling || this.scrollState) && this.shouldMeasureDuringScroll(t) && this.resizeItem(t, this.options.measureElement(n, void 0, this));
    }, this.resizeItem = (n, t) => {
      var o, i;
      if (n < 0 || n >= this.options.count) return;
      let s, r, l;
      const a = this._flatMeasurements;
      if (this.options.lanes === 1 && a !== null)
        l = this.options.getItemKey(n), r = a[n * 2], s = a[n * 2 + 1];
      else {
        const g = this.measurementsCache[n];
        if (!g) return;
        l = g.key, r = g.start, s = g.size;
      }
      const d = t - (this.itemSizeCache.get(l) ?? s);
      if (d !== 0) {
        const g = this.options.anchorTo === "end" && ((o = this.scrollState) == null ? void 0 : o.behavior) !== "smooth" && this.getVirtualDistanceFromEnd() <= this.options.scrollEndThreshold, c = g ? this.getTotalSize() : 0, f = ((i = this.scrollState) == null ? void 0 : i.behavior) !== "smooth" && (this.shouldAdjustScrollPositionOnItemSizeChange !== void 0 ? this.shouldAdjustScrollPositionOnItemSizeChange(this.measurementsCache[n] ?? {
          index: n,
          key: l,
          start: r,
          size: s,
          end: r + s,
          lane: 0
        }, d, this) : r < this.getScrollOffset() + this.scrollAdjustments && (!this.itemSizeCache.has(l) || this.scrollDirection !== "backward"));
        (this.pendingMin === null || n < this.pendingMin) && (this.pendingMin = n), this.itemSizeCache.set(l, t), this.itemSizeCacheVersion++, g ? this.applyScrollAdjustment(this.getTotalSize() - c) : f && this.applyScrollAdjustment(d), this.notify(!1);
      }
    }, this.getVirtualItems = fe(() => [this.getVirtualIndexes(), this.getMeasurements()], (n, t) => {
      const o = [];
      for (let i = 0, s = n.length; i < s; i++) {
        const r = t[n[i]];
        o.push(r);
      }
      return o;
    }, {
      key: !1,
      debug: () => this.options.debug
    }), this.getVirtualItemForOffset = (n) => {
      const t = this.getMeasurements();
      if (t.length === 0) return;
      const o = this._flatMeasurements, i = this.options.lanes === 1 && o != null;
      return sn(t[bn(0, t.length - 1, i ? (s) => o[s * 2] : (s) => sn(t[s]).start, n)]);
    }, this.getMaxScrollOffset = () => {
      if (!this.scrollElement) return 0;
      if ("scrollHeight" in this.scrollElement) return this.options.horizontal ? this.scrollElement.scrollWidth - this.scrollElement.clientWidth : this.scrollElement.scrollHeight - this.scrollElement.clientHeight;
      {
        const n = this.scrollElement.document.documentElement;
        return this.options.horizontal ? n.scrollWidth - this.scrollElement.innerWidth : n.scrollHeight - this.scrollElement.innerHeight;
      }
    }, this.getVirtualDistanceFromEnd = () => Math.max(this.getTotalSize() - this.getSize() - this.getScrollOffset(), 0), this.getDistanceFromEnd = () => Math.max(this.getMaxScrollOffset() - this.getScrollOffset(), 0), this.isAtEnd = (n = this.options.scrollEndThreshold) => this.getDistanceFromEnd() <= n, this.getOffsetForAlignment = (n, t, o = 0) => {
      if (!this.scrollElement) return 0;
      const i = this.getSize(), s = this.getScrollOffset();
      t === "auto" && (t = n >= s + i ? "end" : "start"), t === "center" ? n += (o - i) / 2 : t === "end" && (n -= i);
      const r = this.getMaxScrollOffset();
      return Math.max(Math.min(r, n), 0);
    }, this.getOffsetForIndex = (n, t = "auto") => {
      n = Math.max(0, Math.min(n, this.options.count - 1));
      const o = this.getSize(), i = this.getScrollOffset(), s = this.measurementsCache[n];
      if (!s) return;
      if (t === "auto") if (s.end >= i + o - this.options.scrollPaddingEnd) t = "end";
      else if (s.start <= i + this.options.scrollPaddingStart) t = "start";
      else return [i, t];
      if (t === "end" && n === this.options.count - 1) return [this.getMaxScrollOffset(), t];
      const r = t === "end" ? s.end + this.options.scrollPaddingEnd : s.start - this.options.scrollPaddingStart;
      return [this.getOffsetForAlignment(r, t, s.size), t];
    }, this.scrollToOffset = (n, { align: t = "start", behavior: o = "auto" } = {}) => {
      const i = this.getOffsetForAlignment(n, t), s = this.now();
      this.scrollState = {
        index: null,
        align: t,
        behavior: o,
        startedAt: s,
        lastTargetOffset: i,
        stableFrames: 0
      }, this._scrollToOffset(i, {
        adjustments: void 0,
        behavior: o
      }), this.scheduleScrollReconcile();
    }, this.scrollToIndex = (n, { align: t = "auto", behavior: o = "auto" } = {}) => {
      n = Math.max(0, Math.min(n, this.options.count - 1));
      const i = this.getOffsetForIndex(n, t);
      if (!i) return;
      const [s, r] = i, l = this.now();
      this.scrollState = {
        index: n,
        align: r,
        behavior: o,
        startedAt: l,
        lastTargetOffset: s,
        stableFrames: 0
      }, this._scrollToOffset(s, {
        adjustments: void 0,
        behavior: o
      }), this.scheduleScrollReconcile();
    }, this.scrollBy = (n, { behavior: t = "auto" } = {}) => {
      const o = this.getScrollOffset() + n, i = this.now();
      this.scrollState = {
        index: null,
        align: "start",
        behavior: t,
        startedAt: i,
        lastTargetOffset: o,
        stableFrames: 0
      }, this._scrollToOffset(o, {
        adjustments: void 0,
        behavior: t
      }), this.scheduleScrollReconcile();
    }, this.scrollToEnd = ({ behavior: n = "auto" } = {}) => {
      if (this.options.count > 0) {
        this.scrollToIndex(this.options.count - 1, {
          align: "end",
          behavior: n
        });
        return;
      }
      this.scrollToOffset(Math.max(this.getTotalSize() - this.getSize(), 0), { behavior: n });
    }, this.getTotalSize = () => {
      var n;
      const t = this.getMeasurements();
      let o;
      if (t.length === 0) o = this.options.paddingStart;
      else if (this.options.lanes === 1) {
        const i = t.length - 1, s = this._flatMeasurements;
        s != null ? o = s[i * 2] + s[i * 2 + 1] : o = ((n = t[i]) == null ? void 0 : n.end) ?? 0;
      } else {
        const i = Array(this.options.lanes).fill(null);
        let s = t.length - 1;
        for (; s >= 0 && i.some((r) => r === null); ) {
          const r = t[s];
          i[r.lane] === null && (i[r.lane] = r.end), s--;
        }
        o = Math.max(...i.filter((r) => r !== null));
      }
      return Math.max(o - this.options.scrollMargin + this.options.paddingEnd, 0);
    }, this.takeSnapshot = () => {
      const n = [];
      if (this.itemSizeCache.size === 0) return n;
      const t = this.getMeasurements();
      for (const o of t) o && this.itemSizeCache.has(o.key) && n.push({
        index: o.index,
        key: o.key,
        start: o.start,
        size: o.size,
        end: o.end,
        lane: o.lane
      });
      return n;
    }, this._scrollToOffset = (n, { adjustments: t, behavior: o }) => {
      this._intendedScrollOffset = n + (t ?? 0), this.options.scrollToFn(n, {
        behavior: o,
        adjustments: t
      }, this);
    }, this.measure = () => {
      this.pendingMin = null, this.itemSizeCache.clear(), this.laneAssignments.clear(), this.itemSizeCacheVersion++, this.notify(!1);
    }, this.setOptions(e);
  }
  applyScrollAdjustment(e, n) {
    e !== 0 && (Vt() && (this.isScrolling || this._iosTouching || this._iosJustTouchEnded) ? this._iosDeferredAdjustment += e : this._scrollToOffset(this.getScrollOffset(), {
      adjustments: this.scrollAdjustments += e,
      behavior: n
    }));
  }
  scheduleScrollReconcile() {
    if (!this.targetWindow) {
      this.scrollState = null;
      return;
    }
    this.rafId == null && (this.rafId = this.targetWindow.requestAnimationFrame(() => {
      this.rafId = null, this.reconcileScroll();
    }));
  }
  reconcileScroll() {
    if (!this.scrollState || !this.scrollElement) return;
    if (this.now() - this.scrollState.startedAt > 5e3) {
      this.scrollState = null;
      return;
    }
    const e = this.scrollState.index != null ? this.getOffsetForIndex(this.scrollState.index, this.scrollState.align) : void 0, n = e ? e[0] : this.scrollState.lastTargetOffset, t = 1, o = n !== this.scrollState.lastTargetOffset;
    if (!o && gi(n, this.getScrollOffset())) {
      if (this.scrollState.stableFrames++, this.scrollState.stableFrames >= t) {
        this.getScrollOffset() !== n && this._scrollToOffset(n, {
          adjustments: void 0,
          behavior: "auto"
        }), this.scrollState = null;
        return;
      }
    } else if (this.scrollState.stableFrames = 0, o) {
      const i = this.getSize() || 600, s = Math.abs(n - this.getScrollOffset()), r = this.scrollState.behavior === "smooth" && s > i;
      this.scrollState.lastTargetOffset = n, r || (this.scrollState.behavior = "auto"), this._scrollToOffset(n, {
        adjustments: void 0,
        behavior: r ? "smooth" : "auto"
      });
    }
    this.scheduleScrollReconcile();
  }
}, bn = (e, n, t, o) => {
  for (; e <= n; ) {
    const i = (e + n) / 2 | 0, s = t(i);
    if (s < o) e = i + 1;
    else if (s > o) n = i - 1;
    else return i;
  }
  return e > 0 ? e - 1 : 0;
};
function xi({ measurements: e, outerSize: n, scrollOffset: t, lanes: o, flat: i }) {
  const s = e.length - 1, r = i ? (g) => i[g * 2] : (g) => e[g].start, l = i ? (g) => i[g * 2] + i[g * 2 + 1] : (g) => e[g].end;
  if (e.length <= o) return {
    startIndex: 0,
    endIndex: s
  };
  let a = bn(0, s, r, t), d = a;
  if (o === 1) for (; d < s && l(d) < t + n; ) d++;
  else if (o > 1) {
    const g = Array(o).fill(0);
    for (; d < s && g.some((f) => f < t + n); ) {
      const f = e[d];
      g[f.lane] = f.end, d++;
    }
    const c = Array(o).fill(t + n);
    for (; a >= 0 && c.some((f) => f >= t); ) {
      const f = e[a];
      c[f.lane] = f.start, a--;
    }
    a = Math.max(0, a - a % o), d = Math.min(s, d + (o - 1 - d % o));
  }
  return {
    startIndex: a,
    endIndex: d
  };
}
var yi = /* @__PURE__ */ Sn(qn(), 1), Pt = typeof document < "u" ? y.useLayoutEffect : y.useEffect;
function Ii({ useFlushSync: e = !0, directDomUpdates: n = !1, directDomUpdatesMode: t = "transform", ...o }) {
  const i = y.useReducer((d) => d + 1, 0)[1], s = y.useRef({
    enabled: n,
    mode: t,
    container: null,
    lastSize: null,
    lastPositions: /* @__PURE__ */ new WeakMap(),
    prevRange: null
  });
  s.current.enabled = n, s.current.mode = t;
  const r = (d) => {
    const g = s.current;
    if (!g.enabled || !g.container) return;
    const c = d.getTotalSize();
    if (c !== g.lastSize) {
      g.lastSize = c;
      const m = d.options.horizontal ? "width" : "height";
      g.container.style[m] = `${c}px`;
    }
    const f = !!d.options.horizontal, u = g.mode === "transform", h = f ? "left" : "top", p = d.options.scrollMargin, v = d.getVirtualItems();
    for (const m of v) {
      const S = m.start - p, F = d.elementsCache.get(m.key);
      F && g.lastPositions.get(F) !== S && (g.lastPositions.set(F, S), u ? F.style.transform = f ? `translate3d(${S}px, 0, 0)` : `translate3d(0, ${S}px, 0)` : F.style[h] = `${S}px`);
    }
  }, l = {
    ...o,
    onChange: (d, g) => {
      var c;
      const f = s.current;
      let u = !0;
      if (f.enabled) {
        r(d);
        const h = d.range, p = f.prevRange;
        u = !p || p.isScrolling !== d.isScrolling || p.startIndex !== h?.startIndex || p.endIndex !== h?.endIndex, u && (f.prevRange = h ? {
          startIndex: h.startIndex,
          endIndex: h.endIndex,
          isScrolling: d.isScrolling
        } : null);
      }
      u && (e && g ? (0, yi.flushSync)(i) : i()), (c = o.onChange) == null || c.call(o, d, g);
    }
  }, [a] = y.useState(() => {
    const d = new _i(l);
    return Object.assign(d, { containerRef: (g) => {
      const c = s.current;
      if (c.container = g, c.lastSize = null, g && c.enabled) {
        const f = d.getTotalSize();
        c.lastSize = f;
        const u = d.options.horizontal ? "width" : "height";
        g.style[u] = `${f}px`;
      }
    } });
  });
  return a.setOptions(l), Pt(() => a._didMount(), []), Pt(() => a._willUpdate()), Pt(() => {
    r(a);
  }), a;
}
function Fi(e) {
  return Ii({
    observeElementRect: pi,
    observeElementOffset: vi,
    scrollToFn: Ri,
    ...e
  });
}
var Vn = 'relative before:absolute before:left-1/2 before:top-1/2 before:h-full before:min-h-11 before:w-full before:min-w-11 before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-[inherit] before:content-[""]', R = Wn(), Mi = {
  sm: "@sm:table-cell",
  md: "@md:table-cell",
  lg: "@lg:table-cell"
}, Pn = [
  "base",
  "sm",
  "md",
  "lg"
], ln = {
  base: 0,
  sm: 1,
  md: 2,
  lg: 3
}, Ei = Me("w-full", {
  variants: {
    dividers: {
      line: "",
      alternating: ""
    },
    density: {
      default: "",
      compact: ""
    }
  },
  defaultVariants: {
    dividers: "line",
    density: "default"
  }
}), an = Me("bg-card", {
  variants: {
    rounded: {
      all: "rounded-xl",
      none: "rounded-none",
      top: "rounded-t-xl rounded-b-none",
      bottom: "rounded-t-none rounded-b-xl"
    },
    bordered: {
      true: "border border-border shadow-xs",
      false: ""
    }
  },
  defaultVariants: {
    rounded: "all",
    bordered: !0
  }
}), Xe = Me("transition-colors duration-150 ease-out motion-reduce:transition-none", {
  variants: {
    dividers: {
      line: "border-b border-border-subtle",
      alternating: "border-0"
    },
    density: {
      default: "",
      compact: ""
    },
    isEven: {
      true: "",
      false: ""
    },
    isSelected: {
      true: "bg-muted dark:bg-accent shadow-[inset_3px_0_0_0_var(--color-primary)] rtl:shadow-[inset_-3px_0_0_0_var(--color-primary)]",
      false: ""
    }
  },
  compoundVariants: [{
    dividers: "alternating",
    isEven: !0,
    isSelected: !1,
    className: "bg-muted"
  }, {
    dividers: "alternating",
    isEven: !1,
    isSelected: !1,
    className: "bg-background dark:bg-card"
  }],
  defaultVariants: {
    dividers: "line",
    density: "default",
    isEven: !1,
    isSelected: !1
  }
}), $t = Me("align-middle", {
  variants: { density: {
    default: "h-[72px] ps-4 pe-4 py-3 @md:ps-6 @md:pe-6 @md:py-3",
    compact: "h-14 ps-4 pe-4 py-2"
  } },
  defaultVariants: { density: "default" }
}), bi = Me("text-sm font-medium text-muted-foreground", {
  variants: { density: {
    default: "h-11 ps-6 pe-6 py-3",
    compact: "h-11 ps-4 pe-4 py-2"
  } },
  defaultVariants: { density: "default" }
});
function un({ stickyFirstColumn: e, stickyLastColumn: n, isFirstColumn: t, isLastColumn: o, isSelected: i }) {
  if (e && t || n && o)
    return b("sticky z-20", e && t && "start-0", n && o && "end-0", i ? "bg-muted dark:bg-accent" : "bg-background dark:bg-card");
}
function $n(e) {
  switch (e) {
    case "always":
    case "desktop":
    case "mobile":
      return e;
    default:
      return;
  }
}
function zn(e) {
  switch (e) {
    case "sm":
    case "md":
    case "lg":
      return e;
    default:
      return;
  }
}
function Vi(e, n, t) {
  if (!n || !e) return !0;
  const o = $n(e.priority);
  if (o === "always") return !0;
  if (o === "mobile") return t === "base" || t === "sm";
  const i = zn(e.hideBelow) ?? "md";
  return ln[t] >= ln[i];
}
function dn(e, n) {
  return e === "base" ? n : n.split(" ").map((t) => `@${e}:${t}`).join(" ");
}
function gn({ backgroundClass: e, side: n, slots: t, zIndexClass: o }) {
  if (!t.length) return;
  const i = new Set(t), s = [];
  let r = !1;
  for (const l of Pn) {
    const a = i.has(l);
    a && !r ? s.push(dn(l, b("sticky", o, `${n}-0`, e))) : !a && r && s.push(dn(l, "static z-auto start-auto end-auto")), r = a;
  }
  return b(s);
}
function cn(e, n, t, o, i) {
  if (!n) return;
  const s = t(n), r = e.get(s) ?? {
    firstSlots: [],
    lastSlots: []
  };
  r[i].push(o), e.set(s, r);
}
function zt({ enabled: e, getId: n, getResponsive: t, items: o, stickyFirstColumn: i, stickyLastColumn: s }) {
  const r = /* @__PURE__ */ new Map();
  if (!e || !(i || s)) return r;
  for (const l of Pn) {
    const a = o.filter((d) => Vi(t(d), e, l));
    i && cn(r, a[0], n, l, "firstSlots"), s && cn(r, a.at(-1), n, l, "lastSlots");
  }
  return r;
}
function At({ backgroundClass: e, firstSlots: n, lastSlots: t, zIndexClass: o = "z-20" }) {
  return b(gn({
    backgroundClass: e,
    side: "start",
    slots: n,
    zIndexClass: o
  }), gn({
    backgroundClass: e,
    side: "end",
    slots: t,
    zIndexClass: o
  }));
}
function Pi(e) {
  if (e !== 150)
    return e;
}
function $i(e) {
  if (e === "asc") return "ascending";
  if (e === "desc") return "descending";
}
function Ot(e, n) {
  if (!n || !e) return;
  const t = $n(e.priority);
  if (t !== "always")
    return t === "mobile" ? "@md:hidden" : `hidden ${Mi[zn(e.hideBelow) ?? "md"]}`;
}
function fn(e, n) {
  return {
    display: "table",
    position: "absolute",
    top: 0,
    insetInlineStart: 0,
    width: "100%",
    transform: `translateY(${e + n}px)`
  };
}
var hn = "translate-y-[2px] before:-inset-[14px] before:rounded-md";
function An() {
  return {
    id: "select",
    header: ({ table: e }) => /* @__PURE__ */ (0, R.jsx)(en, {
      checked: e.getIsAllPageRowsSelected(),
      indeterminate: e.getIsSomePageRowsSelected() && !e.getIsAllPageRowsSelected(),
      onCheckedChange: (n) => e.toggleAllPageRowsSelected(!!n),
      "aria-label": "Select all",
      className: hn
    }),
    cell: ({ row: e }) => /* @__PURE__ */ (0, R.jsx)(en, {
      checked: e.getIsSelected(),
      onCheckedChange: (n) => e.toggleSelected(!!n),
      "aria-label": "Select row",
      className: hn
    }),
    enableSorting: !1,
    enableHiding: !1,
    size: 64,
    meta: {
      headerClassName: "w-16 min-w-16",
      cellClassName: "w-16 min-w-16"
    }
  };
}
function pn({ content: e }) {
  return e ? /* @__PURE__ */ (0, R.jsx)(so, {
    trigger: /* @__PURE__ */ (0, R.jsx)("button", {
      type: "button",
      className: b(Vn, "rounded-sm text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"),
      "aria-label": "Column information",
      children: /* @__PURE__ */ (0, R.jsx)(Qn, { className: "size-3.5 shrink-0" })
    }),
    content: e
  }) : null;
}
function zi({ children: e, column: n, className: t }) {
  const o = n.getIsSorted(), i = n.getCanSort(), s = n.columnDef?.meta?.headerTooltip;
  return i ? /* @__PURE__ */ (0, R.jsxs)("span", {
    className: b("inline-flex items-center gap-1", t),
    children: [/* @__PURE__ */ (0, R.jsxs)("button", {
      type: "button",
      onClick: () => n.toggleSorting(o === "asc"),
      className: b(Vn, "flex items-center gap-1 text-start hover:text-foreground transition-colors duration-150 ease-out motion-reduce:transition-none -ms-1 ps-1 -me-1 pe-1 -my-0.5 py-0.5 rounded focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:scale-[0.97] motion-reduce:active:scale-100"),
      children: [e, /* @__PURE__ */ (0, R.jsxs)("span", {
        className: "relative size-4",
        children: [
          /* @__PURE__ */ (0, R.jsx)(Xn, { className: b("absolute inset-0 size-4 text-text-quaternary transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none", o === "asc" ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1") }),
          /* @__PURE__ */ (0, R.jsx)(Kn, { className: b("absolute inset-0 size-4 text-text-quaternary transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none", o === "desc" ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1") }),
          /* @__PURE__ */ (0, R.jsx)(go, { className: b("absolute inset-0 size-4 transition-opacity duration-200 ease-out motion-reduce:transition-none", o ? "opacity-0" : "opacity-100 text-muted-foreground") })
        ]
      })]
    }), /* @__PURE__ */ (0, R.jsx)(pn, { content: s })]
  }) : s ? /* @__PURE__ */ (0, R.jsxs)("span", {
    className: b("inline-flex items-center gap-1", t),
    children: [/* @__PURE__ */ (0, R.jsx)("span", { children: e }), /* @__PURE__ */ (0, R.jsx)(pn, { content: s })]
  }) : /* @__PURE__ */ (0, R.jsx)("span", {
    className: t,
    children: e
  });
}
function mn({ row: e, visibleColumnCount: n, customHeader: t }) {
  return /* @__PURE__ */ (0, R.jsx)(R.Fragment, { children: t(e, n) });
}
function Ai({ table: e, customControls: n }) {
  return /* @__PURE__ */ (0, R.jsx)(R.Fragment, { children: n(e) });
}
function Oi({ columns: e, data: n, enableRowSelection: t = !1, enableMultiRowSelection: o = !0, rowSelection: i, onRowSelectionChange: s, initialRowSelection: r = {}, showSelectAll: l = !0, enableSorting: a = !0, sortingMode: d = "client", sorting: g, onSortingChange: c, initialSorting: f = [], enablePagination: u = !1, paginationMode: h = "client", pagination: p, onPaginationChange: v, pageCount: m, rowCount: S, pageSize: F = 10, initialPageIndex: M = 0, enableColumnFilters: x = !1, filteringMode: $ = "client", columnFilters: O, onColumnFiltersChange: q, initialColumnFilters: he = [], enableColumnVisibility: pe = !1, columnVisibility: Z, onColumnVisibilityChange: Ee, initialColumnVisibility: tt = {}, enableGrouping: me = !1, groupingMode: oe = "client", grouping: Se, onGroupingChange: be, initialGrouping: nt = [], groupedColumnMode: ot = !1, expanded: ve, onExpandedChange: Ve, initialExpanded: it = {}, getRowId: st, getSubRows: rt }) {
  const lt = y.useMemo(() => ({
    pageIndex: M,
    pageSize: F
  }), [M, F]), [at, ut] = y.useState(r), [dt, gt] = y.useState(f), [D, ct] = y.useState(he), [ft, Pe] = y.useState(tt), [ie, G] = y.useState(lt), [ht, L] = y.useState(nt), [$e, j] = y.useState(it), ze = i ?? at, Ae = g ?? dt, se = O ?? D, re = Z ?? ft, k = p ?? ie, W = Se ?? ht, U = ve ?? $e, Oe = y.useCallback((E) => {
    i === void 0 && ut(E), s?.(E);
  }, [i, s]), pt = y.useCallback((E) => {
    g === void 0 && gt(E), c?.(E);
  }, [g, c]), Ce = y.useCallback((E) => {
    O === void 0 && ct(E), q?.(E);
  }, [O, q]), mt = y.useCallback((E) => {
    Z === void 0 && Pe(E), Ee?.(E);
  }, [Z, Ee]), we = y.useCallback((E) => {
    p === void 0 && G(E), v?.(E);
  }, [p, v]), le = y.useCallback((E) => {
    Se === void 0 && L(E), be?.(E);
  }, [Se, be]), De = y.useCallback((E) => {
    ve === void 0 && j(E), Ve?.(E);
  }, [ve, Ve]), Te = y.useMemo(() => t && l ? [An(), ...e] : e, [
    e,
    t,
    l
  ]), Le = h === "server", K = d === "server", St = $ === "server", vt = oe === "server", He = y.useMemo(() => {
    if (m !== void 0) return m;
    if (S !== void 0 && k.pageSize > 0) return Math.ceil(S / k.pageSize);
  }, [
    m,
    S,
    k.pageSize
  ]), ae = ui({
    data: n,
    columns: Te,
    state: {
      rowSelection: ze,
      sorting: Ae,
      columnFilters: se,
      columnVisibility: re,
      pagination: k,
      grouping: W,
      expanded: U
    },
    enableRowSelection: t,
    enableMultiRowSelection: o,
    onRowSelectionChange: Oe,
    enableSorting: a,
    manualSorting: K,
    onSortingChange: pt,
    manualPagination: Le,
    pageCount: He,
    onPaginationChange: we,
    enableColumnFilters: x,
    manualFiltering: St,
    onColumnFiltersChange: Ce,
    enableHiding: pe,
    onColumnVisibilityChange: mt,
    enableGrouping: me,
    manualGrouping: vt,
    groupedColumnMode: ot || void 0,
    onGroupingChange: le,
    onExpandedChange: De,
    paginateExpandedRows: !1,
    getSubRows: oe === "server" ? rt : void 0,
    getCoreRowModel: Jo(),
    getSortedRowModel: a && d === "client" ? si() : void 0,
    getFilteredRowModel: x && $ === "client" ? ti() : void 0,
    getPaginationRowModel: u && h === "client" ? ii() : void 0,
    getGroupedRowModel: me && oe === "client" ? ni() : void 0,
    getExpandedRowModel: me ? Yo() : void 0,
    getRowId: st
  });
  return {
    table: ae,
    totalPages: ae.getPageCount(),
    currentPage: k.pageIndex + 1,
    showPagination: u && h !== "none" && ae.getPageCount() > 1
  };
}
function On({ columns: e, data: n, children: t, enableRowSelection: o = !1, enableMultiRowSelection: i = !0, rowSelection: s, onRowSelectionChange: r, initialRowSelection: l = {}, enableSorting: a = !0, sortingMode: d = "client", sorting: g, onSortingChange: c, initialSorting: f = [], enablePagination: u = !1, paginationMode: h = "client", pagination: p, onPaginationChange: v, pageCount: m, rowCount: S, pageSize: F = 10, initialPageIndex: M = 0, enableColumnFilters: x = !1, filteringMode: $ = "client", columnFilters: O, onColumnFiltersChange: q, initialColumnFilters: he = [], enableColumnVisibility: pe = !1, columnVisibility: Z, onColumnVisibilityChange: Ee, initialColumnVisibility: tt = {}, enableGrouping: me = !1, groupingMode: oe = "client", grouping: Se, onGroupingChange: be, initialGrouping: nt = [], groupedColumnMode: ot = !1, expanded: ve, onExpandedChange: Ve, initialExpanded: it = {}, getSubRows: st, paginationType: rt = "page-default", paginationShape: lt = "square", paginationSize: at = "md", paginationShowPageNumbers: ut = !0, paginationLabel: dt, getRowId: gt, onRowClick: D, emptyState: ct, className: ft, caption: Pe, dividers: ie = "line", density: G = "default", showSelectAll: ht = !0, responsiveColumns: L = !1, renderControls: $e, classNames: j, renderBody: ze, renderRow: Ae, renderGroupHeader: se, maxHeight: re, stickyHeader: k = !1, stickyFirstColumn: W = !1, stickyLastColumn: U = !1, loading: Oe = !1, loadingState: pt, error: Ce, errorState: mt, i18n: we, virtualization: le, showSelectionCount: De = !1, rounded: Te = "all", bordered: Le = !0 }) {
  const { table: K, totalPages: St, currentPage: vt, showPagination: He } = Oi({
    columns: e,
    data: n,
    enableRowSelection: o,
    enableMultiRowSelection: i,
    rowSelection: s,
    onRowSelectionChange: r,
    initialRowSelection: l,
    showSelectAll: ht,
    enableSorting: a,
    sortingMode: d,
    sorting: g,
    onSortingChange: c,
    initialSorting: f,
    enablePagination: u,
    paginationMode: h,
    pagination: p,
    onPaginationChange: v,
    pageCount: m,
    rowCount: S,
    pageSize: F,
    initialPageIndex: M,
    enableColumnFilters: x,
    filteringMode: $,
    columnFilters: O,
    onColumnFiltersChange: q,
    initialColumnFilters: he,
    enableColumnVisibility: pe,
    columnVisibility: Z,
    onColumnVisibilityChange: Ee,
    initialColumnVisibility: tt,
    enableGrouping: me,
    groupingMode: oe,
    grouping: Se,
    onGroupingChange: be,
    initialGrouping: nt,
    groupedColumnMode: ot,
    expanded: ve,
    onExpandedChange: Ve,
    initialExpanded: it,
    getSubRows: st,
    getRowId: gt
  }), ae = y.useRef(null), E = K.getRowModel().rows, Ge = le?.enabled ?? !1, Ct = k && Ge ? 40 : 0, wt = y.useCallback((I) => !!(I.getIsGrouped() || oe === "server" && I.subRows.length > 0), [oe]), je = Fi({
    enabled: Ge,
    count: Ge ? E.length : 0,
    getScrollElement: () => ae.current,
    estimateSize: (I) => {
      const _ = E[I];
      return _ && wt(_) ? le?.estimatedGroupHeaderHeight ?? 48 : le?.estimatedRowHeight ?? 50;
    },
    overscan: le?.overscan ?? 5
  }), Kt = y.useCallback((I, _) => {
    (_.key === "Enter" || _.key === " ") && (_.preventDefault(), D?.(I));
  }, [D]), Xt = y.useCallback((I, _) => {
    const V = I.getIsGrouped(), H = I.getIsAggregated(), N = I.getIsPlaceholder();
    if (V) {
      const X = _.getIsExpanded() ? "Collapse" : "Expand", P = String(I.getValue() ?? "");
      return /* @__PURE__ */ (0, R.jsxs)("button", {
        type: "button",
        onClick: _.getToggleExpandedHandler(),
        className: "flex items-center gap-1.5 text-start font-medium group/expand rounded -ms-1 ps-1 -me-1 pe-1 -my-0.5 py-0.5 hover:text-foreground transition-colors duration-150 ease-out motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:scale-[0.98] motion-reduce:active:scale-100",
        "aria-label": `${X} ${P} group`,
        "aria-expanded": _.getIsExpanded(),
        children: [
          /* @__PURE__ */ (0, R.jsx)(Jn, { className: b("h-4 w-4 flex-shrink-0 transition-transform duration-200 ease-out motion-reduce:transition-none", _.getIsExpanded() && "rotate-90") }),
          /* @__PURE__ */ (0, R.jsx)("span", { children: ce(I.column.columnDef.cell, I.getContext()) }),
          /* @__PURE__ */ (0, R.jsxs)("span", {
            className: "text-text-quaternary tabular-nums",
            children: [
              "(",
              _.subRows.length,
              ")"
            ]
          })
        ]
      });
    }
    return H ? ce(I.column.columnDef.aggregatedCell ?? I.column.columnDef.cell, I.getContext()) : N ? null : ce(I.column.columnDef.cell, I.getContext());
  }, []), Ln = y.Children.count(t) > 0, Jt = He || De, Rt = Ln || Jt, Yt = K.getFilteredSelectedRowModel().rows.length, Hn = K.getFilteredRowModel().rows.length, Qt = S ?? Hn, ke = De ? we?.selectionCount?.(Yt, Qt) ?? `${Yt} of ${Qt} Row(s) Selected.` : null;
  let Ne;
  Oe ? Ne = pt || we?.loading || "Loading..." : Ce ? Ne = mt || Ce.message : Ne = ct || we?.noResults || "No results.";
  const Gn = Oe || Ce ? "polite" : void 0;
  function jn() {
    return /* @__PURE__ */ (0, R.jsx)(tn, {
      style: {
        display: "block",
        position: "relative",
        height: `${je.getTotalSize() + Ct}px`
      },
      children: je.getVirtualItems().map((I) => {
        const _ = E[I.index], V = wt(_), H = _.getVisibleCells(), N = H.length, X = zt({
          enabled: L,
          getId: (P) => P.column.id,
          getResponsive: (P) => P.column.columnDef.meta?.responsive,
          items: H,
          stickyFirstColumn: W,
          stickyLastColumn: U
        });
        return V && se ? /* @__PURE__ */ (0, R.jsx)(ge, {
          "data-state": _.getIsSelected() && "selected",
          ref: (P) => je.measureElement(P),
          "data-index": I.index,
          className: b(Xe({
            dividers: ie,
            density: G,
            isEven: I.index % 2 === 1,
            isSelected: _.getIsSelected()
          }), "bg-muted", j?.row),
          style: fn(I.start, Ct),
          children: /* @__PURE__ */ (0, R.jsx)(mn, {
            row: _,
            visibleColumnCount: N,
            customHeader: se
          })
        }, _.id) : /* @__PURE__ */ (0, R.jsx)(ge, {
          "data-state": _.getIsSelected() && "selected",
          "aria-selected": _.getIsSelected() ? "true" : void 0,
          tabIndex: D ? 0 : void 0,
          onClick: D ? () => D(_) : void 0,
          onKeyDown: D ? (P) => Kt(_, P) : void 0,
          ref: (P) => je.measureElement(P),
          "data-index": I.index,
          className: b(Xe({
            dividers: ie,
            density: G,
            isEven: I.index % 2 === 1,
            isSelected: _.getIsSelected()
          }), V && "bg-muted", D && "cursor-pointer hover:bg-muted focus-visible:bg-muted focus-visible:outline-none active:bg-accent/50 motion-reduce:active:bg-muted", j?.row),
          style: fn(I.start, Ct),
          children: H.map((P, z) => {
            const ue = z === 0, Re = z === N - 1, ee = X.get(P.column.id), de = L ? At({
              backgroundClass: _.getIsSelected() ? "bg-muted dark:bg-accent" : "bg-background dark:bg-card",
              firstSlots: ee?.firstSlots ?? [],
              lastSlots: ee?.lastSlots ?? []
            }) : un({
              stickyFirstColumn: W,
              stickyLastColumn: U,
              isFirstColumn: ue,
              isLastColumn: Re,
              isSelected: _.getIsSelected()
            });
            return /* @__PURE__ */ (0, R.jsx)(_t, {
              className: b($t({ density: G }), j?.cell, P.column.columnDef.meta?.cellClassName, Ot(P.column.columnDef.meta?.responsive, L), de),
              children: V ? Xt(P, _) : ce(P.column.columnDef.cell, P.getContext())
            }, P.id);
          })
        }, _.id);
      })
    });
  }
  function kn() {
    let I;
    return E.length ? Ae ? I = E.map((_) => Ae(_)) : I = E.map((_, V) => {
      const H = wt(_), N = _.getVisibleCells(), X = N.length, P = zt({
        enabled: L,
        getId: (z) => z.column.id,
        getResponsive: (z) => z.column.columnDef.meta?.responsive,
        items: N,
        stickyFirstColumn: W,
        stickyLastColumn: U
      });
      return H && se ? /* @__PURE__ */ (0, R.jsx)(ge, {
        "data-state": _.getIsSelected() && "selected",
        className: b(Xe({
          dividers: ie,
          density: G,
          isEven: V % 2 === 1,
          isSelected: _.getIsSelected()
        }), "bg-muted", j?.row),
        children: /* @__PURE__ */ (0, R.jsx)(mn, {
          row: _,
          visibleColumnCount: X,
          customHeader: se
        })
      }, _.id) : /* @__PURE__ */ (0, R.jsx)(ge, {
        "data-state": _.getIsSelected() && "selected",
        "aria-selected": _.getIsSelected() ? "true" : void 0,
        tabIndex: D ? 0 : void 0,
        onClick: D ? () => D(_) : void 0,
        onKeyDown: D ? (z) => Kt(_, z) : void 0,
        className: b(Xe({
          dividers: ie,
          density: G,
          isEven: V % 2 === 1,
          isSelected: _.getIsSelected()
        }), H && "bg-muted", D && "cursor-pointer hover:bg-muted focus-visible:bg-muted focus-visible:outline-none active:bg-accent/50 motion-reduce:active:bg-muted", j?.row),
        children: N.map((z, ue) => {
          const Re = ue === 0, ee = ue === X - 1, de = P.get(z.column.id), _e = L ? At({
            backgroundClass: _.getIsSelected() ? "bg-muted dark:bg-accent" : "bg-background dark:bg-card",
            firstSlots: de?.firstSlots ?? [],
            lastSlots: de?.lastSlots ?? []
          }) : un({
            stickyFirstColumn: W,
            stickyLastColumn: U,
            isFirstColumn: Re,
            isLastColumn: ee,
            isSelected: _.getIsSelected()
          });
          return /* @__PURE__ */ (0, R.jsx)(_t, {
            className: b($t({ density: G }), j?.cell, z.column.columnDef.meta?.cellClassName, Ot(z.column.columnDef.meta?.responsive, L), _e),
            children: H ? Xt(z, _) : ce(z.column.columnDef.cell, z.getContext())
          }, z.id);
        })
      }, _.id);
    }) : I = /* @__PURE__ */ (0, R.jsx)(ge, { children: /* @__PURE__ */ (0, R.jsx)(_t, {
      colSpan: K.getAllColumns().length,
      className: b($t({ density: G }), "h-24 text-center text-muted-foreground"),
      "aria-live": Gn,
      children: Ne
    }) }), /* @__PURE__ */ (0, R.jsx)(tn, { children: I });
  }
  let Be;
  ze ? Be = ze(K) : Ge && E.length > 0 ? Be = jn() : Be = kn();
  const Zt = /* @__PURE__ */ (0, R.jsx)("div", {
    ref: ae,
    className: b(an({
      rounded: Rt ? "none" : Te,
      bordered: Rt ? !1 : Le
    }), re ? "overflow-auto" : "overflow-x-auto"),
    style: re ? { maxHeight: re } : void 0,
    children: /* @__PURE__ */ (0, R.jsxs)(ro, {
      disableOverflow: !!(re || k || W || U),
      className: b(Ei({
        dividers: ie,
        density: G
      }), j?.table),
      children: [
        Pe && /* @__PURE__ */ (0, R.jsx)("caption", {
          className: "sr-only",
          children: Pe
        }),
        /* @__PURE__ */ (0, R.jsx)(lo, {
          className: b(k && "sticky top-0 z-10"),
          children: K.getHeaderGroups().map((I) => {
            const _ = zt({
              enabled: L,
              getId: (V) => V.column.id,
              getResponsive: (V) => V.column.columnDef.meta?.responsive,
              items: I.headers,
              stickyFirstColumn: W,
              stickyLastColumn: U
            });
            return /* @__PURE__ */ (0, R.jsx)(ge, {
              className: b("border-b border-border bg-muted hover:bg-muted", j?.headerRow),
              children: I.headers.map((V, H) => {
                const N = H === 0, X = H === I.headers.length - 1, P = W && N || U && X, z = _.get(V.column.id), ue = L ? At({
                  backgroundClass: "bg-muted",
                  firstSlots: z?.firstSlots ?? [],
                  lastSlots: z?.lastSlots ?? [],
                  zIndexClass: k ? "z-30" : "z-20"
                }) : void 0, Re = $i(V.column.getIsSorted()), ee = V.column.columnDef.header, de = typeof ee == "string";
                let _e = null;
                return !V.isPlaceholder && de ? _e = /* @__PURE__ */ (0, R.jsx)(zi, {
                  column: V.column,
                  children: ee
                }) : V.isPlaceholder || (_e = ce(ee, V.getContext())), /* @__PURE__ */ (0, R.jsx)(ao, {
                  scope: "col",
                  style: { width: Pi(V.getSize()) },
                  className: b(bi({ density: G }), "text-start", j?.headerCell, V.column.columnDef.meta?.headerClassName, Ot(V.column.columnDef.meta?.responsive, L), L ? ue : [
                    W && N && "sticky start-0 z-20 bg-muted",
                    U && X && "sticky end-0 z-20 bg-muted",
                    k && P && "z-30"
                  ]),
                  "aria-sort": Re,
                  children: _e
                }, V.id);
              })
            }, I.id);
          })
        }),
        Be
      ]
    })
  }), Nn = Jt ? /* @__PURE__ */ (0, R.jsxs)("div", {
    "data-slot": "data-table-footer",
    className: b("flex min-h-[68px] items-center gap-4 border-t border-border-subtle px-6 py-0", ke ? "justify-between" : "justify-end"),
    children: [ke && /* @__PURE__ */ (0, R.jsx)("span", {
      className: "text-sm text-muted-foreground",
      children: ke
    }), He && /* @__PURE__ */ (0, R.jsx)(Yn, {
      type: rt,
      shape: lt,
      size: at,
      currentPage: vt,
      totalPages: St,
      onPageChange: (I) => K.setPageIndex(I - 1),
      showPageNumbers: ut,
      "aria-label": dt,
      className: ke ? "w-auto justify-end" : void 0
    })]
  }) : null;
  return /* @__PURE__ */ (0, R.jsxs)("div", {
    "data-slot": "data-table",
    className: b("@container", ft),
    children: [$e && /* @__PURE__ */ (0, R.jsx)("div", {
      className: "mb-4",
      children: /* @__PURE__ */ (0, R.jsx)(Ai, {
        table: K,
        customControls: $e
      })
    }), Rt ? /* @__PURE__ */ (0, R.jsxs)("div", {
      "data-slot": "data-table-composite",
      className: b(an({
        rounded: Te,
        bordered: Le
      }), "overflow-hidden"),
      children: [
        t,
        Zt,
        Nn
      ]
    }) : Zt]
  });
}
On.displayName = "DataTable";
var Di = {
  center: !0,
  left: !0,
  right: !0
}, Ti = {
  avatar: !0,
  badge: !0,
  boolean: !0,
  currency: !0,
  date: !0,
  text: !0
}, Li = {
  compact: !0,
  default: !0
}, Hi = {
  alternating: !0,
  line: !0
}, Gi = {
  all: !0,
  bottom: !0,
  none: !0,
  top: !0
}, ji = {
  lg: !0,
  md: !0,
  sm: !0,
  xs: !0
}, ki = {
  circle: !0,
  rounded: !0,
  square: !0
}, Ni = {
  "box-style": !0,
  "card-button-group": !0,
  "card-default": !0,
  "card-minimal": !0,
  "combine-steps": !0,
  "first-last": !0,
  "left-right-chevron": !0,
  "page-default": !0,
  "page-dropdown": !0,
  "page-dropdown-nav": !0,
  "page-minimal": !0,
  "page-number": !0,
  "previous-next": !0,
  "with-buttons": !0,
  "with-underline": !0,
  combine: !0,
  default: !0,
  minimal: !0,
  outline: !0
}, Bi = {
  lg: !0,
  md: !0,
  sm: !0
}, qi = {
  always: !0,
  desktop: !0,
  mobile: !0
};
function Ze(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function Wi(e) {
  return Ze(e) && Object.values(e).every((n) => typeof n == "string");
}
function et(e, n) {
  return typeof e == "string" && e in n;
}
function Ui(e) {
  return et(e, Di);
}
function Ki(e) {
  return et(e, Ti);
}
function Q(e) {
  return typeof e == "string" && e.length > 0 ? e : void 0;
}
function Nt(e) {
  return typeof e == "number" && Number.isFinite(e) ? e : void 0;
}
function Xi(e, n) {
  const t = Nt(e);
  return t && t > 0 ? t : n;
}
function J(e, n) {
  return typeof e == "boolean" ? e : n;
}
function Ji(e) {
  return typeof e == "boolean" ? e : void 0;
}
function Dt(e, n, t) {
  return et(e, n) ? e : t;
}
function Fe(e, n) {
  return et(e, n) ? e : void 0;
}
function Dn(e) {
  if (!Ze(e)) return;
  const n = Fe(e.hideBelow, Bi), t = Fe(e.priority, qi);
  if (!(!n && !t))
    return {
      ...n ? { hideBelow: n } : {},
      ...t ? { priority: t } : {}
    };
}
function Yi(e) {
  if (!Ze(e)) return;
  const n = Q(e.accessorKey), t = Q(e.header);
  if (!(!n || !t))
    return {
      accessorKey: n,
      header: t,
      align: Ui(e.align) ? e.align : void 0,
      badgeColors: Wi(e.badgeColors) ? e.badgeColors : void 0,
      cellType: Ki(e.cellType) ? e.cellType : void 0,
      currencyCode: Q(e.currencyCode),
      dateFormat: Q(e.dateFormat),
      enableSorting: typeof e.enableSorting == "boolean" ? e.enableSorting : void 0,
      headerTooltip: Q(e.headerTooltip),
      maxWidth: Nt(e.maxWidth),
      minWidth: Nt(e.minWidth),
      responsive: Dn(e.responsive),
      width: Q(e.width)
    };
}
function Qi(e) {
  return Array.isArray(e) ? e.flatMap((n) => {
    const t = Yi(n);
    return t ? [t] : [];
  }) : [];
}
function Zi(e) {
  return Array.isArray(e) ? e.filter(Ze) : [];
}
function es(e, n, t) {
  const o = e[n];
  return typeof o == "string" || typeof o == "number" ? String(o) : `wc-row-${t}`;
}
function Tt() {
  return y.createElement("span", { className: "text-muted-foreground" }, "—");
}
function ts({ value: e, currencyCode: n = "USD" }) {
  const t = y.useMemo(() => new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: n
  }), [n]);
  return y.createElement("span", null, t.format(e));
}
function ns(e) {
  switch (e) {
    case "primary":
    case "secondary":
    case "info":
    case "success":
    case "warning":
    case "destructive":
      return e;
    default:
      return "secondary";
  }
}
function os(e) {
  switch (e) {
    case "full":
    case "long":
    case "short":
      return e;
    default:
      return "medium";
  }
}
function is(e, n) {
  if (n == null) return Tt();
  switch (e.cellType) {
    case "badge": {
      const t = String(n), o = ns(e.badgeColors?.[t]);
      return y.createElement(eo, {
        variant: "soft",
        color: o,
        size: "sm"
      }, t);
    }
    case "currency": {
      const t = typeof n == "number" ? n : Number(n);
      return Number.isFinite(t) ? y.createElement(ts, {
        value: t,
        currencyCode: e.currencyCode
      }) : Tt();
    }
    case "date": {
      const t = n instanceof Date ? n : new Date(String(n));
      return Number.isNaN(t.getTime()) ? Tt() : y.createElement("span", null, t.toLocaleDateString("en-US", { dateStyle: os(e.dateFormat) }));
    }
    case "avatar": {
      const t = typeof n == "string" ? n : void 0;
      return y.createElement(Zn, {
        src: t,
        size: "sm"
      });
    }
    case "boolean": {
      const t = !!n;
      return y.createElement("span", { className: t ? "text-success" : "text-muted-foreground" }, t ? "Yes" : "No");
    }
    default:
      return y.createElement("span", null, String(n));
  }
}
function ss(e, n) {
  const t = [];
  n && t.push(An());
  for (const o of e) {
    const i = {
      accessorKey: o.accessorKey,
      header: o.header,
      enableSorting: o.enableSorting ?? !0,
      size: o.width && Number.parseInt(o.width, 10) || void 0,
      minSize: o.minWidth,
      maxSize: o.maxWidth,
      meta: {
        cellClassName: o.align ? `text-${o.align}` : void 0,
        headerClassName: o.align ? `text-${o.align}` : void 0,
        headerTooltip: o.headerTooltip,
        responsive: Dn(o.responsive)
      }
    };
    o.cellType && o.cellType !== "text" && (i.cell = ({ getValue: s }) => is(o, s())), t.push(i);
  }
  return t;
}
var Bt = {
  columns: "json",
  data: "json",
  enableRowSelection: "boolean",
  enableMultiRowSelection: "boolean",
  enableSorting: "boolean",
  enablePagination: "boolean",
  pageSize: "number",
  density: "string",
  dividers: "string",
  rounded: "string",
  bordered: "boolean",
  maxHeight: "string",
  stickyHeader: "boolean",
  caption: "string",
  showSelectAll: "boolean",
  paginationType: "string",
  paginationShape: "string",
  paginationSize: "string",
  paginationShowPageNumbers: "boolean",
  responsiveColumns: "boolean",
  showSelectionCount: "boolean",
  rowIdKey: "string"
}, Tn = class extends oo {
  get propDefs() {
    return Bt;
  }
  static get observedAttributes() {
    return Object.keys(Bt).map(to);
  }
  _renderReact() {
    const e = this._readAllProps(), n = Qi(e.columns), t = Zi(e.data), o = J(e.enableRowSelection, !1), i = Xi(e.pageSize, 10), s = Q(e.rowIdKey) ?? "id", r = ss(n, o);
    return y.createElement(On, {
      columns: r,
      data: t,
      getRowId: (l, a) => es(l, s, a),
      enableRowSelection: o,
      enableMultiRowSelection: J(e.enableMultiRowSelection, !0),
      enableSorting: J(e.enableSorting, !0),
      enablePagination: J(e.enablePagination, !1),
      pageSize: i,
      dividers: Dt(e.dividers, Hi, "line"),
      density: Dt(e.density, Li, "default"),
      rounded: Dt(e.rounded, Gi, "all"),
      bordered: J(e.bordered, !0),
      caption: Q(e.caption),
      showSelectAll: J(e.showSelectAll, !0),
      paginationType: Fe(e.paginationType, Ni),
      paginationShape: Fe(e.paginationShape, ki),
      paginationSize: Fe(e.paginationSize, ji),
      paginationShowPageNumbers: J(e.paginationShowPageNumbers, !0),
      responsiveColumns: J(e.responsiveColumns, !1),
      showSelectionCount: J(e.showSelectionCount, !1),
      maxHeight: Q(e.maxHeight),
      stickyHeader: Ji(e.stickyHeader),
      onRowClick: (l) => qe(this, "row-click", l.original),
      onRowSelectionChange: (l) => {
        const a = typeof l == "function" ? l({}) : l;
        qe(this, "selection-change", a);
      },
      onSortingChange: (l) => {
        const a = typeof l == "function" ? l([]) : l;
        qe(this, "sorting-change", a);
      },
      onPaginationChange: (l) => {
        const a = typeof l == "function" ? l({
          pageIndex: 0,
          pageSize: i
        }) : l;
        qe(this, "page-change", a);
      }
    });
  }
};
no(Tn, Bt);
io("hf-data-table", Tn);
export {
  Tn as DataTableWC,
  Tn as default
};

//# sourceMappingURL=hf-data-table.js.map