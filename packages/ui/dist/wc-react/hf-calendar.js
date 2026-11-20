import { t as Se } from "./dist.js";
import { t as _e } from "./createLucideIcon.js";
import { a as A, c as ht, i as gt, n as bt, o as xt, r as ie, s as K, t as vt } from "./date-helpers.js";
import { t as Ee } from "./calendar.js";
import { t as ze } from "./chevron-left.js";
import { t as Pe } from "./chevron-right.js";
import { t as yt } from "./clock.js";
import { t as Nt } from "./copy.js";
import { t as wt } from "./maximize-2.js";
import { t as Mt } from "./pencil.js";
import { t as Ct } from "./plus.js";
import { t as kt } from "./search.js";
import { t as Dt } from "./trash-2.js";
import { n as Tt, t as St } from "./Avatar.js";
import { t as _t } from "./x.js";
import { t as I } from "./Button.js";
import { c as Et, f as D, s as we } from "./_shared.js";
import { t as zt } from "./create-safe-context.js";
import { a as Pt, i as $t, n as Ot, o as It, r as At } from "./Select.js";
import { a as $e, c as X, d as Oe, l as ee, o as Ie, r as Me, t as z, u as Ae } from "./format.js";
import { t as Yt } from "./Input2.js";
import * as g from "react";
import Ce from "react";
import { createRoot as Ft } from "react-dom/client";
import { Fragment as Lt, jsx as o, jsxs as b } from "react/jsx-runtime";
var Vt = [["path", {
  d: "M10.268 21a2 2 0 0 0 3.464 0",
  key: "vwvbt9"
}], ["path", {
  d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",
  key: "11g9vi"
}]], Ut = _e("bell", Vt), Rt = [["path", {
  d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0",
  key: "1r0f0z"
}], ["circle", {
  cx: "12",
  cy: "10",
  r: "3",
  key: "ilqhr7"
}]], Wt = _e("map-pin", Rt);
function le(e, t, r) {
  const a = X(e, r?.in);
  if (isNaN(t)) return ee(r?.in || e, NaN);
  if (!t) return a;
  const s = a.getDate(), i = ee(r?.in || e, a.getTime());
  return i.setMonth(a.getMonth() + t + 1, 0), s >= i.getDate() ? i : (a.setFullYear(i.getFullYear(), i.getMonth(), s), a);
}
function ke(e, t) {
  const r = X(e, t?.in).getDay();
  return r === 0 || r === 6;
}
function jt(e, t) {
  const r = X(e, t?.in), a = r.getMonth();
  return r.setFullYear(r.getFullYear(), a + 1, 0), r.setHours(23, 59, 59, 999), r;
}
function Bt(e, t) {
  const [r, a] = $e(e, t.start, t.end);
  return {
    start: r,
    end: a
  };
}
function Xt(e, t) {
  const { start: r, end: a } = Bt(t?.in, e);
  let s = +r > +a;
  const i = s ? +r : +a, n = s ? a : r;
  n.setHours(0, 0, 0, 0);
  let l = t?.step ?? 1;
  if (!l) return [];
  l < 0 && (l = -l, s = !s);
  const d = [];
  for (; +n <= i; )
    d.push(ee(r, n)), n.setDate(n.getDate() + l), n.setHours(0, 0, 0, 0);
  return s ? d.reverse() : d;
}
function ae(e, t) {
  const r = X(e, t?.in);
  return r.setDate(1), r.setHours(0, 0, 0, 0), r;
}
function Ye(e, t, r) {
  const [a, s] = $e(r?.in, e, t);
  return a.getFullYear() === s.getFullYear() && a.getMonth() === s.getMonth();
}
function Gt(e, t) {
  const r = () => ee(t?.in, NaN), a = t?.additionalDigits ?? 2, s = Ht(e);
  let i;
  if (s.date) {
    const f = Jt(s.date, a);
    i = Qt(f.restDateString, f.year);
  }
  if (!i || isNaN(+i)) return r();
  const n = +i;
  let l = 0, d;
  if (s.time && (l = er(s.time), isNaN(l)))
    return r();
  if (s.timezone) {
    if (d = tr(s.timezone), isNaN(d)) return r();
  } else {
    const f = new Date(n + l), m = X(0, t?.in);
    return m.setFullYear(f.getUTCFullYear(), f.getUTCMonth(), f.getUTCDate()), m.setHours(f.getUTCHours(), f.getUTCMinutes(), f.getUTCSeconds(), f.getUTCMilliseconds()), m;
  }
  return X(n + l + d, t?.in);
}
var Q = {
  dateTimeDelimiter: /[T ]/,
  timeZoneDelimiter: /[Z ]/i,
  timezone: /([Z+-].*)$/
}, Zt = /^-?(?:(\d{3})|(\d{2})(?:-?(\d{2}))?|W(\d{2})(?:-?(\d{1}))?|)$/, qt = /^(\d{2}(?:[.,]\d*)?)(?::?(\d{2}(?:[.,]\d*)?))?(?::?(\d{2}(?:[.,]\d*)?))?$/, Kt = /^([+-])(\d{2})(?::?(\d{2}))?$/;
function Ht(e) {
  const t = {}, r = e.split(Q.dateTimeDelimiter);
  let a;
  if (r.length > 2) return t;
  if (/:/.test(r[0]) ? a = r[0] : (t.date = r[0], a = r[1], Q.timeZoneDelimiter.test(t.date) && (t.date = e.split(Q.timeZoneDelimiter)[0], a = e.substr(t.date.length, e.length))), a) {
    const s = Q.timezone.exec(a);
    s ? (t.time = a.replace(s[1], ""), t.timezone = s[1]) : t.time = a;
  }
  return t;
}
function Jt(e, t) {
  const r = new RegExp("^(?:(\\d{4}|[+-]\\d{" + (4 + t) + "})|(\\d{2}|[+-]\\d{" + (2 + t) + "})$)"), a = e.match(r);
  if (!a) return {
    year: NaN,
    restDateString: ""
  };
  const s = a[1] ? parseInt(a[1]) : null, i = a[2] ? parseInt(a[2]) : null;
  return {
    year: i === null ? s : i * 100,
    restDateString: e.slice((a[1] || a[2]).length)
  };
}
function Qt(e, t) {
  if (t === null) return /* @__PURE__ */ new Date(NaN);
  const r = e.match(Zt);
  if (!r) return /* @__PURE__ */ new Date(NaN);
  const a = !!r[4], s = G(r[1]), i = G(r[2]) - 1, n = G(r[3]), l = G(r[4]), d = G(r[5]) - 1;
  if (a)
    return or(t, l, d) ? rr(t, l, d) : /* @__PURE__ */ new Date(NaN);
  {
    const f = /* @__PURE__ */ new Date(0);
    return !ar(t, i, n) || !sr(t, s) ? /* @__PURE__ */ new Date(NaN) : (f.setUTCFullYear(t, i, Math.max(s, n)), f);
  }
}
function G(e) {
  return e ? parseInt(e) : 1;
}
function er(e) {
  const t = e.match(qt);
  if (!t) return NaN;
  const r = re(t[1]), a = re(t[2]), s = re(t[3]);
  return ir(r, a, s) ? r * Ae + a * Oe + s * 1e3 : NaN;
}
function re(e) {
  return e && parseFloat(e.replace(",", ".")) || 0;
}
function tr(e) {
  if (e === "Z") return 0;
  const t = e.match(Kt);
  if (!t) return 0;
  const r = t[1] === "+" ? -1 : 1, a = parseInt(t[2]), s = t[3] && parseInt(t[3]) || 0;
  return lr(a, s) ? r * (a * Ae + s * Oe) : NaN;
}
function rr(e, t, r) {
  const a = /* @__PURE__ */ new Date(0);
  a.setUTCFullYear(e, 0, 4);
  const s = a.getUTCDay() || 7, i = (t - 1) * 7 + r + 1 - s;
  return a.setUTCDate(a.getUTCDate() + i), a;
}
var nr = [
  31,
  null,
  31,
  30,
  31,
  30,
  31,
  31,
  30,
  31,
  30,
  31
];
function Fe(e) {
  return e % 400 === 0 || e % 4 === 0 && e % 100 !== 0;
}
function ar(e, t, r) {
  return t >= 0 && t <= 11 && r >= 1 && r <= (nr[t] || (Fe(e) ? 29 : 28));
}
function sr(e, t) {
  return t >= 1 && t <= (Fe(e) ? 366 : 365);
}
function or(e, t, r) {
  return t >= 1 && t <= 53 && r >= 0 && r <= 6;
}
function ir(e, t, r) {
  return e === 24 ? t === 0 && r === 0 : r >= 0 && r < 60 && t >= 0 && t < 60 && e >= 0 && e < 25;
}
function lr(e, t) {
  return t >= 0 && t <= 59;
}
function Le(e, t, r) {
  return le(e, -t, r);
}
function se({ onAddEvent: e, onExpand: t, onClose: r, className: a }) {
  return /* @__PURE__ */ b("div", {
    "data-slot": "calendar-actions",
    className: D("flex items-center gap-2", a),
    children: [
      e && /* @__PURE__ */ o(I, {
        size: "sm",
        appearance: "solid",
        variant: "primary",
        shape: "rounded",
        className: "h-9 rounded-xl px-4",
        startIcon: /* @__PURE__ */ o(Ct, { className: "size-4" }),
        onClick: e,
        children: "Add event"
      }),
      t && /* @__PURE__ */ o(I, {
        size: "icon-sm",
        appearance: "ghost",
        variant: "secondary",
        shape: "rounded",
        className: "size-7 rounded-xl bg-secondary",
        onClick: t,
        "aria-label": "Expand calendar",
        children: /* @__PURE__ */ o(wt, { className: "size-4" })
      }),
      r && /* @__PURE__ */ o(I, {
        size: "icon-sm",
        appearance: "ghost",
        variant: "secondary",
        shape: "rounded",
        className: "size-7 rounded-xl bg-secondary",
        onClick: r,
        "aria-label": "Close calendar",
        children: /* @__PURE__ */ o(_t, { className: "size-4" })
      })
    ]
  });
}
se.displayName = "CalendarActions";
var [cr, L] = zt("Calendar"), dr = [];
function Ve(e) {
  return `${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`;
}
function ce(e) {
  const t = /* @__PURE__ */ new Map();
  for (const r of e) {
    const a = Ve(S(r.start)), s = t.get(a);
    s ? s.push(r) : t.set(a, [r]);
  }
  return t;
}
function de(e, t) {
  return e.get(Ve(t)) ?? dr;
}
function S(e) {
  return typeof e == "string" ? Gt(e) : e;
}
function B(e) {
  const t = S(e);
  return t.getHours() + t.getMinutes() / 60;
}
function F(e, t) {
  if (!t) return 1;
  const r = S(e);
  return (S(t).getTime() - r.getTime()) / (1e3 * 60 * 60);
}
function j(e) {
  return z(S(e), "h:mm a");
}
function ur(e) {
  return e === 0 || e === 24 ? "12 AM" : e === 12 ? "12 PM" : e > 12 ? `${e - 12} PM` : `${e} AM`;
}
function Ue(e, t) {
  const r = ae(e), a = jt(e), s = Xt({
    start: Ie(r, { weekStartsOn: t }),
    end: gt(a, { weekStartsOn: t })
  }), i = [];
  for (let n = 0; n < s.length; n += 7) i.push(s.slice(n, n + 7));
  return i;
}
function ue({ top: e, now: t, showLabel: r = !0 }) {
  return /* @__PURE__ */ b("div", {
    "data-slot": "current-time-marker",
    className: "pointer-events-none absolute inset-x-0 z-10 flex items-center",
    style: { top: `${e}px` },
    children: [
      r && /* @__PURE__ */ o("span", {
        className: "absolute -start-[72px] w-16 text-end text-xs font-medium text-primary",
        children: j(t)
      }),
      /* @__PURE__ */ o("div", {
        className: "relative flex items-center justify-center",
        children: /* @__PURE__ */ o("div", { className: "size-2 rounded-full bg-primary" })
      }),
      /* @__PURE__ */ o("div", { className: "h-px flex-1 bg-primary" })
    ]
  });
}
ue.displayName = "CurrentTimeMarker";
var mr = 8;
function me({ startHour: e, endHour: t, children: r, className: a, autoScrollToNow: s = !0, initialScrollHour: i }) {
  const n = g.useMemo(() => Array.from({ length: t - e }, (d, f) => e + f), [e, t]), l = g.useRef(null);
  return g.useEffect(() => {
    function d(m) {
      if (!l.current) return;
      const p = (m - e) * 96, u = Math.max(0, l.current.scrollHeight - l.current.clientHeight);
      l.current.scrollTop = Math.max(0, Math.min(p, u));
    }
    if (i !== void 0) {
      d(i);
      return;
    }
    if (!s) return;
    const f = (/* @__PURE__ */ new Date()).getHours();
    if (l.current && f >= e && f < t) {
      const m = (f - e) * 96 - 96;
      l.current.scrollTop = Math.max(0, m);
    }
  }, [
    e,
    t,
    s,
    i
  ]), /* @__PURE__ */ o("div", {
    ref: l,
    "data-slot": "time-grid",
    "aria-label": "Time grid",
    role: "region",
    className: D("relative overflow-y-auto focus:outline-none", a),
    style: { maxHeight: `${mr * 96}px` },
    children: /* @__PURE__ */ b("div", {
      className: "relative",
      style: { height: `${n.length * 96}px` },
      children: [
        /* @__PURE__ */ o("div", { className: "absolute inset-y-0 start-0 w-[72px] border-e border-border bg-secondary" }),
        n.map((d) => /* @__PURE__ */ o("div", {
          className: "absolute start-0 w-[72px] pe-2 text-end",
          style: { top: `${(d - e) * 96}px` },
          children: /* @__PURE__ */ o("span", {
            className: "relative -top-2 text-xs font-medium text-muted-foreground",
            children: ur(d)
          })
        }, d)),
        n.map((d) => /* @__PURE__ */ b(g.Fragment, { children: [/* @__PURE__ */ o("div", {
          className: "absolute start-[72px] end-0 border-b border-border/50",
          style: { top: `${(d - e) * 96}px` }
        }), /* @__PURE__ */ o("div", {
          className: "absolute start-[72px] end-0 border-b border-border/40",
          style: { top: `${(d - e) * 96 + 96 / 2}px` }
        })] }, `grid-${d}`)),
        /* @__PURE__ */ o("div", {
          className: "absolute start-[72px] end-0 top-0 bottom-0",
          children: r
        })
      ]
    })
  });
}
me.displayName = "TimeGrid";
var ne = 96 / 4;
function Z(e, t, r, a) {
  const s = e / 96 * 60 + t * 60, i = Math.max(0, Math.min(1440, vt(s, r))), n = new Date(a);
  return n.setHours(Math.floor(i / 60), i % 60, 0, 0), n;
}
function De(e, t, r) {
  const a = e.elementFromPoint;
  if (typeof a != "function") return null;
  const s = a.call(e, t, r)?.closest("[data-calendar-column-index][data-calendar-column-date]");
  if (!s) return null;
  const i = Number.parseInt(s.dataset.calendarColumnIndex ?? "", 10), n = s.dataset.calendarColumnDate;
  if (!Number.isFinite(i) || !n) return null;
  const l = new Date(n);
  return Number.isNaN(l.getTime()) ? null : {
    column: i,
    date: l
  };
}
function pr({ snapInterval: e, startHour: t, onEventDrag: r, onEventResize: a, onEventCreate: s, events: i }) {
  const [n, l] = g.useState(null), d = g.useCallback((p, u, h, x, c, N, v) => {
    h.target.setPointerCapture?.(h.pointerId), l({
      type: p,
      eventId: u,
      startY: h.clientY,
      startX: h.clientX,
      currentY: h.clientY,
      currentX: h.clientX,
      date: v,
      currentDate: v,
      column: x,
      currentColumn: x,
      originalTop: c,
      originalHeight: N
    });
  }, []), f = g.useCallback((p) => {
    const { clientX: u, clientY: h } = p, x = p.currentTarget.ownerDocument;
    l((c) => {
      if (!c) return null;
      const N = De(x, u, h);
      return {
        ...c,
        currentX: u,
        currentY: h,
        currentColumn: N?.column ?? c.currentColumn,
        currentDate: N?.date ?? c.currentDate
      };
    });
  }, []), m = g.useCallback((p) => {
    if (!n) return;
    p && p.target?.releasePointerCapture?.(p.pointerId);
    const u = p ? De(p.currentTarget.ownerDocument, p.clientX, p.clientY) : null, h = u?.date ?? n.currentDate, x = u?.column ?? n.currentColumn, c = n.currentY - n.startY, N = n.currentX - n.startX;
    if (!(x !== n.column || Math.hypot(N, c) >= 2)) {
      l(null);
      return;
    }
    if (n.type === "move" && n.eventId && r) {
      const v = i.find((y) => y.id === n.eventId);
      if (v) {
        const y = Z(n.originalTop + c, t, e, h), C = n.originalHeight / 96 * 60 * 60 * 1e3;
        r({
          event: v,
          start: y,
          end: new Date(y.getTime() + C)
        });
      }
    } else if (n.type === "resize" && n.eventId && a) {
      const v = i.find((y) => y.id === n.eventId);
      if (v) {
        const y = Math.max(ne, n.originalHeight + c);
        a({
          event: v,
          edge: "end",
          start: Z(n.originalTop, t, e, n.date),
          end: Z(n.originalTop + y, t, e, n.date)
        });
      }
    } else if (n.type === "create" && s) {
      const v = Math.min(n.originalTop, n.originalTop + c), y = Math.max(n.originalTop, n.originalTop + c), C = Z(v, t, e, h), T = Z(y, t, e, h);
      T.getTime() > C.getTime() && s({
        start: C,
        end: T
      });
    }
    l(null);
  }, [
    n,
    i,
    r,
    a,
    s,
    t,
    e
  ]);
  return {
    dragState: n,
    ghostPosition: g.useMemo(() => {
      if (!n) return null;
      const p = n.currentY - n.startY;
      return n.type === "move" ? {
        top: n.originalTop + p,
        height: n.originalHeight,
        column: n.currentColumn
      } : n.type === "resize" ? {
        top: n.originalTop,
        height: Math.max(ne, n.originalHeight + p),
        column: n.currentColumn
      } : n.type === "create" ? {
        top: Math.min(n.originalTop, n.originalTop + p),
        height: Math.max(ne, Math.abs(p)),
        column: n.currentColumn
      } : null;
    }, [n]),
    isDragging: n !== null,
    handlePointerDown: d,
    handlePointerMove: f,
    handlePointerUp: m
  };
}
var Re = g.createContext(null);
function fr() {
  return g.useContext(Re);
}
function pe({ events: e, startHour: t, snapInterval: r, onEventDrag: a, onEventResize: s, onEventCreate: i, children: n }) {
  const { dragState: l, ghostPosition: d, isDragging: f, handlePointerDown: m, handlePointerMove: p, handlePointerUp: u } = pr({
    snapInterval: r,
    startHour: t,
    onEventDrag: a,
    onEventResize: s,
    onEventCreate: i,
    events: e
  }), h = g.useMemo(() => ({
    isDragging: f,
    canCreate: !!i,
    canMove: !!a,
    canResize: !!s,
    dragState: l,
    ghostPosition: d,
    onDragStart: m
  }), [
    f,
    l,
    d,
    m,
    i,
    a,
    s
  ]);
  return /* @__PURE__ */ o(Re.Provider, {
    value: h,
    children: /* @__PURE__ */ o("div", {
      "data-slot": "drag-provider",
      onPointerMove: p,
      onPointerUp: u,
      onPointerCancel: u,
      className: "contents",
      children: n
    })
  });
}
pe.displayName = "DragProvider";
var hr = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun"
], gr = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat"
], We = [
  "M",
  "T",
  "W",
  "T",
  "F",
  "S",
  "S"
], je = [
  "S",
  "M",
  "T",
  "W",
  "T",
  "F",
  "S"
], br = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
], xr = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday"
], Be = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7
}, te = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1", Xe = 'before:absolute before:inset-0 before:min-h-[44px] before:min-w-[44px] before:-translate-x-[calc((44px-100%)/2)] before:-translate-y-[calc((44px-100%)/2)] before:content-[""]', vr = 'before:absolute before:inset-x-0 before:top-1/2 before:-translate-y-1/2 before:min-h-[44px] before:content-[""]';
var Ge = {
  brand: "bg-primary/10 text-card-foreground",
  gray: "bg-secondary-foreground/10 text-card-foreground",
  error: "bg-destructive/10 text-card-foreground",
  warning: "bg-warning/10 text-card-foreground",
  success: "bg-success/10 text-card-foreground",
  pink: "bg-pink-500/10 text-card-foreground",
  purple: "bg-purple-500/10 text-card-foreground",
  blue: "bg-blue-500/10 text-card-foreground",
  orange: "bg-orange-500/10 text-card-foreground"
}, Ze = {
  brand: "bg-primary",
  gray: "bg-muted-foreground",
  error: "bg-destructive",
  warning: "bg-warning",
  success: "bg-success",
  pink: "bg-pink-500 dark:bg-pink-400",
  purple: "bg-purple-500 dark:bg-purple-400",
  blue: "bg-blue-500 dark:bg-blue-400",
  orange: "bg-orange-500 dark:bg-orange-400"
}, yr = Se(["cursor-pointer overflow-hidden rounded-md px-2 py-1.5 text-xs opacity-80 transition-[opacity,transform,box-shadow] duration-200 ease-smooth hover:opacity-100 hover:-translate-y-px hover:shadow-md active:translate-y-0 active:shadow-sm motion-reduce:transition-none motion-reduce:hover:translate-y-0", te].join(" "), {
  variants: { color: Ge },
  defaultVariants: { color: "brand" }
});
function qe({ event: e, top: t, height: r, onClick: a, onMoveStart: s, onResizeStart: i, className: n, style: l }) {
  const d = S(e.start), f = e.end ? S(e.end) : null, m = j(d), p = f ? `${m} to ${j(f)}` : m, u = f ? `${m} - ${j(f)}` : m, h = r >= 40, x = g.useRef(null), c = g.useRef(!1);
  function N(w) {
    w.button === 0 && s && (x.current = {
      x: w.clientX,
      y: w.clientY
    }, c.current = !1, w.stopPropagation(), s(w));
  }
  function v(w) {
    x.current && Math.hypot(w.clientX - x.current.x, w.clientY - x.current.y) >= 2 && (c.current = !0);
  }
  function y() {
    x.current = null;
  }
  function C(w) {
    if (w.stopPropagation(), c.current) {
      c.current = !1;
      return;
    }
    a?.(e);
  }
  function T(w) {
    w.button === 0 && (c.current = !0, w.stopPropagation(), i?.(w));
  }
  return /* @__PURE__ */ b("button", {
    type: "button",
    "data-slot": "event-block",
    "aria-label": `${e.title}, ${p}`,
    onPointerDown: N,
    onPointerMove: v,
    onPointerUp: y,
    onClick: C,
    className: D(yr({ color: e.color }), "absolute text-start", n),
    style: {
      top: `${t}px`,
      height: `${Math.max(r, 24)}px`,
      ...l
    },
    children: [
      /* @__PURE__ */ o("div", {
        className: "font-semibold",
        children: e.title
      }),
      h && /* @__PURE__ */ o("div", {
        className: "mt-0.5 text-xs",
        children: u
      }),
      i && /* @__PURE__ */ o("span", {
        "data-slot": "event-resize-handle",
        "aria-hidden": "true",
        className: "absolute inset-x-1 bottom-0 h-2 cursor-ns-resize rounded-b-sm",
        onPointerDown: T
      })
    ]
  });
}
qe.displayName = "EventBlock";
function Nr(e) {
  if (e.length === 0) return [];
  const t = e.toSorted((n, l) => {
    const d = B(n.start), f = B(l.start);
    return d !== f ? d - f : F(l.start, l.end) - F(n.start, n.end);
  }), r = [];
  let a = [t[0]], s = B(t[0].start) + F(t[0].start, t[0].end);
  for (let n = 1; n < t.length; n++) {
    const l = B(t[n].start);
    if (l < s) {
      a.push(t[n]);
      const d = l + F(t[n].start, t[n].end);
      s = Math.max(s, d);
    } else
      r.push(a), a = [t[n]], s = l + F(t[n].start, t[n].end);
  }
  r.push(a);
  const i = [];
  for (const n of r) {
    const l = [], d = /* @__PURE__ */ new Map();
    for (const m of n) {
      const p = B(m.start);
      let u = !1;
      for (let h = 0; h < l.length; h++) if (p >= l[h].end) {
        l[h].end = p + F(m.start, m.end), d.set(m.id, h), u = !0;
        break;
      }
      u || (d.set(m.id, l.length), l.push({ end: p + F(m.start, m.end) }));
    }
    const f = l.length;
    for (const m of n) i.push({
      event: m,
      column: d.get(m.id) ?? 0,
      totalColumns: f
    });
  }
  return i;
}
function fe({ date: e, events: t, dayEvents: r, startHour: a, endHour: s, onEventClick: i, columnIndex: n = 0, className: l }) {
  const d = g.useMemo(() => r ?? t.filter((u) => A(S(u.start), e)), [
    e,
    r,
    t
  ]), f = g.useMemo(() => Nr(d), [d]), m = fr(), p = g.useCallback((u) => {
    if (!m?.canCreate || u.button !== 0 || u.target !== u.currentTarget) return;
    const h = u.currentTarget.getBoundingClientRect(), x = Math.max(0, u.clientY - h.top);
    m.onDragStart("create", null, u, n, x, 0, e);
  }, [
    n,
    e,
    m
  ]);
  return /* @__PURE__ */ b("div", {
    "data-slot": "day-column",
    "data-calendar-column-index": n,
    "data-calendar-column-date": e.toISOString(),
    onPointerDown: p,
    className: D("relative h-full border-s border-border/50 bg-background transition-colors duration-200 ease-smooth hover:bg-muted/20 motion-reduce:transition-none", l),
    children: [f.map(({ event: u, column: h, totalColumns: x }) => {
      const c = B(u.start), N = F(u.start, u.end);
      if (c >= s || c + N <= a) return null;
      const v = Math.max(0, (c - a) * 96), y = Math.min(N * 96, (s - Math.max(c, a)) * 96), C = `${100 / x}%`, T = `${h / x * 100}%`;
      return /* @__PURE__ */ o(qe, {
        event: u,
        top: v,
        height: y,
        onClick: i,
        onMoveStart: m?.canMove ? (w) => m.onDragStart("move", u.id, w, n, v, y, e) : void 0,
        onResizeStart: m?.canResize ? (w) => m.onDragStart("resize", u.id, w, n, v, y, e) : void 0,
        className: "mx-1",
        style: {
          width: C,
          insetInlineStart: T
        }
      }, u.id);
    }), m?.ghostPosition?.column === n && /* @__PURE__ */ o("div", {
      "data-slot": "event-drag-preview",
      className: "pointer-events-none absolute start-1 end-1 z-20 rounded-md border border-primary/40 bg-primary/10 shadow-sm",
      style: {
        top: `${m.ghostPosition.top}px`,
        height: `${m.ghostPosition.height}px`
      }
    })]
  });
}
fe.displayName = "DayColumn";
var Te = [
  "primary",
  "indigo",
  "purple",
  "success",
  "warning",
  "slate"
];
function wr(e) {
  let t = 0, r = 0, a = 0;
  for (const i of e) i.status === "yes" ? t++ : i.status === "no" ? a++ : r++;
  const s = [];
  return t > 0 && s.push(`${t} yes`), r > 0 && s.push(`${r} awaiting`), a > 0 && s.push(`${a} no`), s.join(" · ");
}
function Ke({ onEventCopy: e, onEventDelete: t, onEventEdit: r, className: a }) {
  const { events: s, selectedEventId: i } = L(), n = g.useMemo(() => s.find((p) => p.id === i) ?? null, [s, i]);
  if (!n) return null;
  const l = S(n.start), d = n.end ? S(n.end) : null, f = 3, m = n.attendees ?? [];
  return /* @__PURE__ */ b("section", {
    "data-slot": "event-detail-panel",
    "aria-label": "Event details",
    className: D("flex flex-col gap-5 px-6 py-5", "animate-in fade-in slide-in-from-bottom-2 duration-200 motion-reduce:animate-none", a),
    children: [
      /* @__PURE__ */ b("div", {
        className: "flex items-start justify-between gap-2",
        children: [/* @__PURE__ */ o("h3", {
          className: "text-base font-semibold text-card-foreground",
          children: n.title
        }), /* @__PURE__ */ b("div", {
          className: "flex shrink-0 items-center gap-1",
          children: [
            e && /* @__PURE__ */ o(I, {
              appearance: "outline",
              variant: "secondary",
              size: "icon-sm",
              shape: "rounded",
              className: "size-7 rounded-xl bg-card",
              "aria-label": "Copy event",
              onClick: () => e(n),
              children: /* @__PURE__ */ o(Nt, { className: "size-3.5" })
            }),
            t && /* @__PURE__ */ o(I, {
              appearance: "outline",
              variant: "destructive",
              size: "icon-sm",
              shape: "rounded",
              className: "size-7 rounded-xl bg-card",
              "aria-label": "Delete event",
              onClick: () => t(n),
              children: /* @__PURE__ */ o(Dt, { className: "size-3.5" })
            }),
            r && /* @__PURE__ */ o(I, {
              appearance: "outline",
              variant: "secondary",
              size: "icon-sm",
              shape: "rounded",
              className: "size-7 rounded-xl bg-card",
              "aria-label": "Edit event",
              onClick: () => r(n),
              children: /* @__PURE__ */ o(Mt, { className: "size-3.5" })
            })
          ]
        })]
      }),
      /* @__PURE__ */ b("div", {
        className: "flex flex-col gap-1.5",
        children: [
          /* @__PURE__ */ b("div", {
            className: "flex items-center gap-1.5 text-sm text-secondary-foreground",
            children: [/* @__PURE__ */ o(Ee, { className: "size-4 shrink-0" }), /* @__PURE__ */ o("span", { children: z(l, "EEEE, MMM d, yyyy") })]
          }),
          /* @__PURE__ */ b("div", {
            className: "flex items-center gap-1.5 text-sm text-secondary-foreground",
            children: [/* @__PURE__ */ o(yt, { className: "size-4 shrink-0" }), /* @__PURE__ */ b("span", { children: [j(l), d && ` - ${j(d)}`] })]
          }),
          n.location && /* @__PURE__ */ b("div", {
            className: "flex items-center gap-1.5 text-sm text-secondary-foreground",
            children: [/* @__PURE__ */ o(Wt, { className: "size-4 shrink-0" }), /* @__PURE__ */ o("span", { children: n.location })]
          }),
          n.reminder && /* @__PURE__ */ b("div", {
            className: "flex items-center gap-1.5 text-sm text-secondary-foreground",
            children: [/* @__PURE__ */ o(Ut, { className: "size-4 shrink-0" }), /* @__PURE__ */ o("span", { children: n.reminder })]
          })
        ]
      }),
      m.length > 0 && /* @__PURE__ */ b("div", {
        className: "flex flex-col gap-3",
        children: [/* @__PURE__ */ o(Tt, {
          size: "lg",
          max: f,
          children: m.map((p, u) => /* @__PURE__ */ o(St, {
            size: "lg",
            src: p.avatar,
            fallback: p.name,
            softColor: Te[u % Te.length],
            className: "border-2 border-background"
          }, `${p.name}-${u}`))
        }), /* @__PURE__ */ b("div", {
          className: "flex flex-wrap items-center gap-2 text-sm",
          children: [/* @__PURE__ */ b("span", {
            className: "font-semibold text-foreground",
            children: [m.length, " guests"]
          }), wr(m).split(" · ").filter(Boolean).map((p) => /* @__PURE__ */ b(g.Fragment, { children: [/* @__PURE__ */ o("span", {
            className: "h-3 w-px bg-border",
            "aria-hidden": "true"
          }), /* @__PURE__ */ o("span", {
            className: "text-secondary-foreground",
            children: p
          })] }, p))]
        })]
      }),
      n.description && /* @__PURE__ */ b("div", {
        className: "flex flex-col gap-2 border-t border-border pt-5",
        children: [/* @__PURE__ */ o("span", {
          className: "text-sm font-semibold text-foreground",
          children: "About this event"
        }), /* @__PURE__ */ o("p", {
          className: "text-sm leading-5 text-secondary-foreground",
          children: n.description
        })]
      })
    ]
  }, n.id);
}
Ke.displayName = "EventDetailPanel";
function He({ className: e, showHeader: t = !0 }) {
  const { events: r, selectedDate: a, weekStartsOn: s, onDateSelect: i } = L(), [n, l] = g.useState(ae(a));
  g.useEffect(() => {
    const h = ae(a);
    l((x) => x.getTime() === h.getTime() ? x : h);
  }, [a]);
  const d = g.useMemo(() => Ue(n, s), [n, s]), f = g.useMemo(() => ce(r), [r]), m = s === 0 ? je : We, p = s === 0 ? xr : br, u = g.useRef(null);
  return /* @__PURE__ */ b("div", {
    "data-slot": "mini-month-calendar",
    className: D("p-4", e),
    children: [t && /* @__PURE__ */ b("div", {
      className: "mb-3 flex items-center justify-between",
      children: [/* @__PURE__ */ o("span", {
        className: "text-sm font-semibold text-foreground",
        children: z(n, "MMMM yyyy")
      }), /* @__PURE__ */ b("div", {
        className: "flex items-center gap-1",
        children: [/* @__PURE__ */ o(I, {
          appearance: "ghost",
          variant: "secondary",
          size: "icon-xs",
          "aria-label": "Previous month",
          onClick: () => l(Le(n, 1)),
          children: /* @__PURE__ */ o(ze, { className: "size-3.5" })
        }), /* @__PURE__ */ o(I, {
          appearance: "ghost",
          variant: "secondary",
          size: "icon-xs",
          "aria-label": "Next month",
          onClick: () => l(le(n, 1)),
          children: /* @__PURE__ */ o(Pe, { className: "size-3.5" })
        })]
      })]
    }), /* @__PURE__ */ b("div", {
      ref: u,
      role: "grid",
      "aria-label": "Mini month calendar",
      children: [/* @__PURE__ */ o("div", {
        role: "row",
        className: "grid grid-cols-7",
        children: m.map((h, x) => /* @__PURE__ */ o("div", {
          role: "columnheader",
          "aria-label": p[x],
          className: "flex h-8 items-center justify-center border-b border-e border-border bg-background text-xs font-medium text-muted-foreground last:border-e-0",
          children: h
        }, `${h}-${x}`))
      }), d.map((h, x) => /* @__PURE__ */ o("div", {
        role: "row",
        className: "grid grid-cols-7",
        children: h.map((c) => {
          const N = Ye(c, n), v = A(c, a), y = ie(c), C = de(f, c);
          return /* @__PURE__ */ o("div", {
            role: "gridcell",
            "aria-selected": v || void 0,
            tabIndex: -1,
            children: /* @__PURE__ */ b("button", {
              type: "button",
              onClick: () => i(c),
              "aria-label": z(c, "MMMM d, yyyy"),
              "aria-current": y ? "date" : void 0,
              "data-date": c.toISOString(),
              tabIndex: A(c, a) ? 0 : -1,
              onKeyDown: (T) => {
                const w = Be[T.key];
                if (w !== void 0) {
                  T.preventDefault();
                  const k = K(c, w), M = u.current?.querySelector(`[data-date="${k.toISOString()}"]`);
                  M ? M.focus() : i(k);
                }
              },
              className: D("relative flex h-11 w-full flex-col items-center justify-center border-b border-e border-border text-xs transition-colors duration-200 motion-reduce:transition-none last:border-e-0", Xe, te, v && "rounded-sm bg-primary text-primary-foreground shadow-sm", !v && y && "rounded-sm bg-primary/10 text-primary font-semibold ring-1 ring-primary/30", !v && !y && N && "text-foreground hover:bg-accent", !N && "text-muted-foreground/50"),
              children: [/* @__PURE__ */ o("span", { children: z(c, "d") }), C.length > 0 && /* @__PURE__ */ o("span", {
                className: "absolute bottom-0.5 flex max-w-5 gap-0.5 overflow-hidden",
                children: C.slice(0, 3).map((T) => /* @__PURE__ */ o("span", { className: D("size-1 rounded-full", Ze[T.color ?? "brand"], !N && "opacity-60") }, T.id))
              })]
            })
          }, c.toISOString());
        })
      }, x))]
    })]
  });
}
He.displayName = "MiniMonthCalendar";
function Je(e, t, r, a) {
  const [s, i] = g.useState(() => a ?? /* @__PURE__ */ new Date());
  g.useEffect(() => {
    if (a) {
      i(a);
      return;
    }
    if (!r) return;
    const l = setInterval(() => i(/* @__PURE__ */ new Date()), 6e4);
    return () => clearInterval(l);
  }, [r, a]);
  const n = s.getHours() + s.getMinutes() / 60;
  return {
    now: s,
    top: (n - e) * 96,
    visible: r && n >= e && n < t
  };
}
function Qe({ startHour: e = 0, endHour: t = 24, onEventClick: r, onEventCopy: a, onEventDelete: s, onEventEdit: i, onEventCreate: n, onEventDrag: l, onEventResize: d, snapInterval: f = 15, autoScrollToNow: m = !0, initialScrollHour: p, currentTime: u, showCurrentTimeMarker: h = !0 }) {
  const { events: x, selectedDate: c, selectedEventId: N, selectEvent: v } = L(), { now: y, top: C, visible: T } = Je(e, t, h && A(c, u ?? /* @__PURE__ */ new Date()), u), w = !!(n || l || d), k = g.useMemo(() => x.filter((_) => A(S(_.start), c)), [x, c]), M = g.useMemo(() => {
    if (k.length === 0) return null;
    const _ = u ?? /* @__PURE__ */ new Date();
    if (!A(_, c)) return k[0];
    const U = _.getTime(), H = k.find((Y) => {
      const R = S(Y.start), J = Y.end ? S(Y.end) : new Date(R.getTime() + F(Y.start) * 60 * 60 * 1e3);
      return R.getTime() <= U && J.getTime() >= U;
    });
    return H || ([...k].filter((Y) => S(Y.start).getTime() <= U).sort((Y, R) => S(R.start).getTime() - S(Y.start).getTime())[0] ?? k[0]);
  }, [
    u,
    k,
    c
  ]);
  g.useEffect(() => {
    N && k.some((_) => _.id === N) || M && v(M.id);
  }, [
    k,
    M,
    v,
    N
  ]);
  function P(_) {
    v(_.id), r?.(_);
  }
  const $ = /* @__PURE__ */ b(me, {
    startHour: e,
    endHour: t,
    autoScrollToNow: m,
    initialScrollHour: p,
    children: [/* @__PURE__ */ o(fe, {
      date: c,
      events: x,
      dayEvents: k,
      startHour: e,
      endHour: t,
      onEventClick: P,
      columnIndex: 0
    }), T && /* @__PURE__ */ o(ue, {
      top: C,
      now: y
    })]
  });
  return /* @__PURE__ */ b("section", {
    "data-slot": "day-view",
    "aria-label": "Day calendar",
    className: "flex flex-col @[768px]:flex-row",
    children: [/* @__PURE__ */ o("div", {
      className: "min-w-0 flex-1",
      children: w ? /* @__PURE__ */ o(pe, {
        events: x,
        startHour: e,
        snapInterval: f,
        onEventCreate: n,
        onEventDrag: l,
        onEventResize: d,
        children: $
      }) : $
    }), /* @__PURE__ */ b("section", {
      "aria-label": "Day sidebar",
      className: "flex shrink-0 flex-col overflow-y-auto border-t border-border @[768px]:w-80 @[768px]:border-s @[768px]:border-t-0 @[1024px]:w-96",
      children: [/* @__PURE__ */ o(He, { showHeader: !1 }), /* @__PURE__ */ o(Ke, {
        onEventCopy: a,
        onEventDelete: s,
        onEventEdit: i
      })]
    })]
  });
}
Qe.displayName = "DayView";
var Mr = Se([
  "relative cursor-pointer rounded-md px-2 py-1 text-xs font-semibold opacity-80 transition-[background-color,opacity,transform] duration-200 ease-smooth hover:opacity-100 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
  vr,
  te
].join(" "), {
  variants: { color: Ge },
  defaultVariants: { color: "brand" }
});
function et({ event: e, onClick: t, className: r, style: a }) {
  const s = j(e.start), i = e.color ?? "brand";
  function n(l) {
    l.stopPropagation(), t?.(e);
  }
  return /* @__PURE__ */ b("button", {
    type: "button",
    "data-slot": "event-pill",
    "aria-label": `${e.title}, ${s}`,
    onClick: n,
    className: D(Mr({ color: i }), "flex w-full items-center gap-1 text-start @max-[640px]:w-[50px]", r),
    style: a,
    children: [
      e.showDot && /* @__PURE__ */ o("span", {
        "data-slot": "event-dot",
        className: D("size-1.5 shrink-0 rounded-full", Ze[i])
      }),
      /* @__PURE__ */ o("span", {
        className: "truncate",
        children: e.title
      }),
      /* @__PURE__ */ o("span", {
        className: "ms-auto shrink-0 text-xs font-normal opacity-70 @max-[640px]:hidden",
        children: s
      })
    ]
  });
}
et.displayName = "EventPill";
var tt = 2;
function Cr(e) {
  return Number.isFinite(e) && e >= 0 ? Math.floor(e) : tt;
}
function rt({ onEventClick: e, onMoreEventsClick: t, maxEventsPerCell: r = tt }) {
  const { events: a, selectedDate: s, weekStartsOn: i, onDateSelect: n } = L(), l = g.useMemo(() => Ue(s, i), [s, i]), d = i === 0 ? gr : hr, f = i === 0 ? je : We, m = g.useMemo(() => ce(a), [a]), p = Cr(r), u = g.useRef(null);
  return /* @__PURE__ */ b("div", {
    ref: u,
    role: "grid",
    "aria-label": "Calendar",
    "data-slot": "month-view",
    className: "flex min-h-[640px] flex-col @[768px]:min-h-[720px]",
    children: [/* @__PURE__ */ o("div", {
      role: "row",
      className: "grid grid-cols-7",
      children: d.map((h, x) => /* @__PURE__ */ b("div", {
        role: "columnheader",
        className: D("border-b border-e border-border bg-background p-2 text-center text-xs font-medium text-muted-foreground last:border-e-0"),
        children: [/* @__PURE__ */ o("span", {
          className: "hidden @[640px]:inline",
          children: h
        }), /* @__PURE__ */ o("span", {
          className: "@[640px]:hidden",
          children: f[x]
        })]
      }, h))
    }), l.map((h, x) => /* @__PURE__ */ o("div", {
      role: "row",
      className: "grid flex-1 grid-cols-7 border-b border-border last:border-b-0",
      children: h.map((c) => {
        const N = de(m, c), v = Ye(c, s), y = A(c, s), C = ie(c), T = N.slice(0, p), w = Math.max(0, N.length - p);
        return /* @__PURE__ */ b("div", {
          role: "gridcell",
          "aria-selected": y || void 0,
          tabIndex: -1,
          className: D("min-h-[120px] border-e border-border bg-background p-1.5 last:border-e-0 @[640px]:p-2", !v && "bg-secondary"),
          children: [/* @__PURE__ */ o("div", {
            className: "mb-1",
            children: /* @__PURE__ */ o("button", {
              type: "button",
              onClick: () => n(c),
              "aria-label": `Select ${z(c, "MMMM d, yyyy")}`,
              "aria-current": C ? "date" : void 0,
              "data-date": c.toISOString(),
              tabIndex: A(c, s) ? 0 : -1,
              onKeyDown: (k) => {
                const M = Be[k.key];
                if (M !== void 0) {
                  k.preventDefault();
                  const P = K(c, M), $ = u.current?.querySelector(`[data-date="${P.toISOString()}"]`);
                  $ ? $.focus() : n(P);
                }
              },
              className: D("relative flex size-6 items-center justify-center rounded-full text-xs font-semibold transition-[background-color,color,transform] duration-200 ease-smooth active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100", Xe, te, y && "rounded-md bg-primary text-primary-foreground shadow-[0_0_0_2px_hsl(var(--primary)/0.2)]", C && !y && "rounded-md bg-primary/10 text-primary ring-1 ring-primary/30", !y && v && "text-secondary-foreground hover:bg-accent", !v && "text-muted-foreground"),
              children: z(c, "d")
            })
          }), /* @__PURE__ */ b("div", {
            className: "flex flex-col items-start gap-1 pl-1 @[640px]:pl-0",
            children: [T.map((k) => /* @__PURE__ */ o(et, {
              event: k,
              onClick: e,
              className: D(!v && "opacity-60")
            }, k.id)), w > 0 && /* @__PURE__ */ b("button", {
              type: "button",
              "aria-label": `${w} more events on ${z(c, "MMMM d")}`,
              onClick: (k) => {
                k.stopPropagation(), t?.(c, N);
              },
              className: D("relative min-h-[44px] rounded-md bg-background px-2 py-1 text-start text-xs font-medium text-card-foreground transition-colors hover:bg-accent", "@max-[640px]:w-[50px]", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"),
              children: [w, " more.."]
            })]
          })]
        }, c.toISOString());
      })
    }, x))]
  });
}
rt.displayName = "MonthView";
function nt({ startHour: e = 0, endHour: t = 24, onEventClick: r, onEventCreate: a, onEventDrag: s, onEventResize: i, snapInterval: n = 15, autoScrollToNow: l = !0, initialScrollHour: d, currentTime: f, showCurrentTimeMarker: m = !0 }) {
  const { events: p, selectedDate: u, weekStartsOn: h } = L(), x = Ie(u, { weekStartsOn: h }), c = Array.from({ length: 7 }, (M, P) => K(x, P)), N = g.useMemo(() => ce(p), [p]), v = f ?? /* @__PURE__ */ new Date(), { now: y, top: C, visible: T } = Je(e, t, m && c.some((M) => A(M, v)), f), w = !!(a || s || i), k = /* @__PURE__ */ b(me, {
    startHour: e,
    endHour: t,
    autoScrollToNow: l,
    initialScrollHour: d,
    children: [/* @__PURE__ */ o("div", {
      className: "grid h-full [grid-template-columns:repeat(3,1fr)] @[640px]:[grid-template-columns:repeat(5,1fr)] @[768px]:[grid-template-columns:repeat(7,1fr)]",
      children: c.map((M, P) => {
        const $ = ke(M), _ = A(M, u), U = Math.abs(Me(M, u)) <= 1;
        return /* @__PURE__ */ o(fe, {
          date: M,
          events: p,
          dayEvents: de(N, M),
          startHour: e,
          endHour: t,
          onEventClick: r,
          columnIndex: P,
          className: D(_ && "bg-surface-1 hover:bg-surface-1", !U && "@max-[640px]:hidden", $ && "@[640px]:@max-[768px]:hidden @[768px]:block")
        }, M.toISOString());
      })
    }), T && /* @__PURE__ */ o(ue, {
      top: C,
      now: y
    })]
  });
  return /* @__PURE__ */ b("section", {
    "data-slot": "week-view",
    "aria-label": "Week calendar",
    children: [/* @__PURE__ */ b("div", {
      className: "grid [grid-template-columns:72px_repeat(3,1fr)] @[640px]:[grid-template-columns:72px_repeat(5,1fr)] @[768px]:[grid-template-columns:72px_repeat(7,1fr)]",
      children: [/* @__PURE__ */ o("div", { className: "border-b border-border" }), c.map((M) => {
        const P = ie(M), $ = A(M, u), _ = ke(M);
        return /* @__PURE__ */ b("div", {
          className: D("flex min-h-10 items-center justify-center gap-1 border-b border-s border-border bg-background p-2 @max-[768px]:flex-col @max-[768px]:gap-1.5", !(Math.abs(Me(M, u)) <= 1) && "@max-[640px]:hidden", _ && "@[640px]:@max-[768px]:hidden @[768px]:flex"),
          children: [/* @__PURE__ */ o("span", {
            className: "text-xs font-medium text-muted-foreground",
            children: z(M, "EEE")
          }), /* @__PURE__ */ o("span", {
            className: D("flex size-6 items-center justify-center text-xs font-semibold", $ && "rounded-md bg-primary text-primary-foreground shadow-[0_0_0_2px_hsl(var(--primary)/0.2)]", !$ && P && "rounded-md bg-primary/10 text-primary ring-1 ring-primary/30", !$ && !P && "text-secondary-foreground"),
            children: z(M, "d")
          })]
        }, M.toISOString());
      })]
    }), w ? /* @__PURE__ */ o(pe, {
      events: p,
      startHour: e,
      snapInterval: n,
      onEventCreate: a,
      onEventDrag: s,
      onEventResize: i,
      children: k
    }) : k]
  });
}
nt.displayName = "WeekView";
function at({ view: e, onEventClick: t, onMoreEventsClick: r, onEventCopy: a, onEventDelete: s, onEventEdit: i, onEventCreate: n, onEventDrag: l, onEventResize: d, startHour: f = 0, endHour: m = 24, maxEventsPerCell: p = 2, snapInterval: u = 15, autoScrollToNow: h = !0, initialScrollHour: x, currentTime: c, showCurrentTimeMarker: N = !0 }) {
  const v = L(), y = e ?? v.view;
  let C = null;
  switch (y) {
    case "month":
      C = /* @__PURE__ */ o(rt, {
        onEventClick: t,
        onMoreEventsClick: r,
        maxEventsPerCell: p
      });
      break;
    case "week":
      C = /* @__PURE__ */ o(nt, {
        startHour: f,
        endHour: m,
        onEventClick: t,
        onEventCreate: n,
        onEventDrag: l,
        onEventResize: d,
        snapInterval: u,
        autoScrollToNow: h,
        initialScrollHour: x,
        currentTime: c,
        showCurrentTimeMarker: N
      });
      break;
    case "day":
      C = /* @__PURE__ */ o(Qe, {
        startHour: f,
        endHour: m,
        onEventClick: t,
        onEventCopy: a,
        onEventDelete: s,
        onEventEdit: i,
        onEventCreate: n,
        onEventDrag: l,
        onEventResize: d,
        snapInterval: u,
        autoScrollToNow: h,
        initialScrollHour: x,
        currentTime: c,
        showCurrentTimeMarker: N
      });
      break;
  }
  return /* @__PURE__ */ o("section", {
    "data-slot": "calendar-content",
    "aria-label": `${y} calendar view`,
    className: "min-h-0",
    children: C
  });
}
at.displayName = "CalendarContent";
function st({ children: e, className: t }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "calendar-header",
    role: "toolbar",
    "aria-label": "Calendar controls",
    className: D("flex min-h-[116px] flex-col items-start gap-4 border-b border-border bg-background px-4 py-4 @[768px]:min-h-[120px] @[768px]:px-6 @[768px]:py-5", t),
    children: e
  });
}
st.displayName = "CalendarHeader";
function kr(e) {
  switch (e) {
    case "month":
      return "month";
    case "week":
      return "week";
    case "day":
      return "day";
  }
}
function ot({ onOpenPicker: e, className: t }) {
  const { navigatePrev: r, navigateNext: a, goToToday: s, view: i } = L(), n = kr(i), l = `Previous ${n}`, d = `Next ${n}`;
  return /* @__PURE__ */ b("div", {
    "data-slot": "calendar-navigation",
    className: D("flex items-center gap-2", t),
    children: [/* @__PURE__ */ b("div", {
      className: "flex items-center overflow-hidden rounded-xl bg-secondary/60",
      children: [
        /* @__PURE__ */ o(I, {
          appearance: "ghost",
          variant: "secondary",
          size: "icon-sm",
          shape: "rounded",
          className: "size-9 rounded-none",
          onClick: r,
          "aria-label": l,
          children: /* @__PURE__ */ o(ze, { className: "size-4" })
        }),
        e && /* @__PURE__ */ o(I, {
          appearance: "ghost",
          variant: "secondary",
          size: "icon-sm",
          shape: "rounded",
          className: "size-9 rounded-none",
          onClick: e,
          "aria-label": "Open calendar picker",
          children: /* @__PURE__ */ o(Ee, { className: "size-4" })
        }),
        /* @__PURE__ */ o(I, {
          appearance: "ghost",
          variant: "secondary",
          size: "icon-sm",
          shape: "rounded",
          className: "size-9 rounded-none",
          onClick: a,
          "aria-label": d,
          children: /* @__PURE__ */ o(Pe, { className: "size-4" })
        })
      ]
    }), /* @__PURE__ */ o(I, {
      appearance: "soft",
      variant: "primary",
      size: "icon-sm",
      shape: "rounded",
      className: "size-9 rounded-xl border-transparent",
      onClick: s,
      "aria-label": "Go to today",
      children: /* @__PURE__ */ o(ht, { className: "size-4" })
    })]
  });
}
ot.displayName = "CalendarNavigation";
function it({ value: e, onChange: t, placeholder: r = "Search events", className: a }) {
  function s(i) {
    t?.(i.target.value);
  }
  return /* @__PURE__ */ o("div", {
    "data-slot": "calendar-search",
    className: D("min-w-0 flex-1 @[768px]:max-w-80", a),
    children: /* @__PURE__ */ o(Yt, {
      size: "md",
      placeholder: r,
      value: e ?? "",
      onChange: s,
      startIcon: /* @__PURE__ */ o(kt, { className: "size-4" }),
      "aria-label": "Search events"
    })
  });
}
it.displayName = "CalendarSearch";
function lt({ className: e }) {
  const { selectedDate: t } = L(), r = g.useMemo(() => z(t, "MMMM d, yyyy"), [t]);
  return /* @__PURE__ */ o("h2", {
    "data-slot": "calendar-title",
    className: D("text-xl font-semibold leading-7 text-foreground", e),
    children: r
  });
}
lt.displayName = "CalendarTitle";
var oe = [
  {
    value: "month",
    label: "Month"
  },
  {
    value: "week",
    label: "Week"
  },
  {
    value: "day",
    label: "Day"
  }
], Dr = Object.fromEntries(oe.map((e) => [e.value, e.label]));
function ct({ view: e, onViewChange: t, className: r }) {
  const a = L(), s = e ?? a.view, i = t ?? a.onViewChange, n = oe.find((l) => l.value === s)?.label ?? "Month";
  return /* @__PURE__ */ b($t, {
    "data-slot": "calendar-view-switcher",
    value: s,
    onValueChange: (l) => i(l),
    items: Dr,
    children: [/* @__PURE__ */ o(Pt, {
      "aria-label": "Calendar view",
      size: "sm",
      shape: "rounded",
      className: D("h-9 w-auto min-w-[72px] rounded-xl border-border bg-transparent px-3 text-sm font-medium text-foreground shadow-none backdrop-blur-[2px]", r),
      children: /* @__PURE__ */ o(It, { children: n })
    }), /* @__PURE__ */ o(At, {
      align: "start",
      sideOffset: 4,
      className: "min-w-[100px] rounded-xl border border-border p-1 shadow-sm",
      children: oe.map((l) => /* @__PURE__ */ o(Ot, {
        value: l.value,
        className: "rounded-lg text-sm font-medium",
        children: l.label
      }, l.value))
    })]
  });
}
ct.displayName = "CalendarViewSwitcher";
function dt({ events: e = [], selectedDate: t, onDateSelect: r, view: a, onViewChange: s, weekStartsOn: i = 1, className: n, children: l, onEventClick: d, onEventCopy: f, onEventDelete: m, onEventEdit: p, onEventCreate: u, onEventDrag: h, onEventResize: x, searchQuery: c, onSearchChange: N, onOpenPicker: v, onAddEvent: y, onExpand: C, onClose: T, snapInterval: w, autoScrollToNow: k, initialScrollHour: M, currentTime: P, showCurrentTimeMarker: $ }) {
  const [_, U] = g.useState("month"), [H, Y] = g.useState(/* @__PURE__ */ new Date()), [R, J] = g.useState(null), V = a ?? _, E = t ?? H, O = g.useCallback((W) => {
    Y(W), r?.(W);
  }, [r]), he = g.useCallback((W) => {
    U(W), s?.(W);
  }, [s]), ge = g.useId(), be = g.useCallback((W) => {
    J(W);
  }, []), xe = g.useCallback(() => {
    J(null);
  }, []), ve = g.useCallback(() => {
    switch (V) {
      case "month":
        O(le(E, 1));
        break;
      case "week":
        O(xt(E, 1));
        break;
      case "day":
        O(K(E, 1));
        break;
    }
  }, [
    V,
    E,
    O
  ]), ye = g.useCallback(() => {
    switch (V) {
      case "month":
        O(Le(E, 1));
        break;
      case "week":
        O(bt(E, 1));
        break;
      case "day":
        O(K(E, -1));
        break;
    }
  }, [
    V,
    E,
    O
  ]), Ne = g.useCallback(() => {
    O(/* @__PURE__ */ new Date());
  }, [O]), mt = g.useMemo(() => ({
    events: e,
    selectedDate: E,
    view: V,
    weekStartsOn: i,
    idPrefix: ge,
    selectedEventId: R,
    selectEvent: be,
    clearSelectedEvent: xe,
    onDateSelect: O,
    onViewChange: he,
    navigateNext: ve,
    navigatePrev: ye,
    goToToday: Ne
  }), [
    e,
    E,
    V,
    i,
    ge,
    R,
    be,
    xe,
    O,
    he,
    ve,
    ye,
    Ne
  ]), pt = g.useMemo(() => {
    switch (V) {
      case "month":
        return z(E, "MMMM yyyy");
      case "week":
        return `Week of ${z(E, "MMMM d, yyyy")}`;
      case "day":
        return z(E, "EEEE, MMMM d, yyyy");
    }
  }, [V, E]), ft = g.Children.count(l) > 0;
  return /* @__PURE__ */ o(cr.Provider, {
    value: mt,
    children: /* @__PURE__ */ b("section", {
      "data-slot": "calendar",
      "aria-label": "Calendar",
      className: D("@container w-full overflow-hidden border border-border-subtle bg-background", n),
      children: [/* @__PURE__ */ o("div", {
        className: "sr-only",
        "aria-live": "polite",
        role: "status",
        children: pt
      }), ft ? l : /* @__PURE__ */ o(Tr, {
        onEventClick: d,
        onEventCopy: f,
        onEventDelete: m,
        onEventEdit: p,
        onEventCreate: u,
        onEventDrag: h,
        onEventResize: x,
        searchQuery: c,
        onSearchChange: N,
        onOpenPicker: v,
        onAddEvent: y,
        onExpand: C,
        onClose: T,
        snapInterval: w,
        autoScrollToNow: k,
        initialScrollHour: M,
        currentTime: P,
        showCurrentTimeMarker: $
      })]
    })
  });
}
dt.displayName = "Calendar";
function Tr({ onEventClick: e, onEventCopy: t, onEventDelete: r, onEventEdit: a, onEventCreate: s, onEventDrag: i, onEventResize: n, searchQuery: l, onSearchChange: d, onOpenPicker: f, onAddEvent: m, onExpand: p, onClose: u, snapInterval: h, autoScrollToNow: x, initialScrollHour: c, currentTime: N, showCurrentTimeMarker: v }) {
  return /* @__PURE__ */ b(Lt, { children: [/* @__PURE__ */ b(st, { children: [/* @__PURE__ */ b("div", {
    className: "flex w-full items-start justify-between gap-3",
    children: [/* @__PURE__ */ o(lt, {}), !!(p || u) && /* @__PURE__ */ o(se, {
      onExpand: p,
      onClose: u,
      className: "shrink-0"
    })]
  }), /* @__PURE__ */ b("div", {
    className: "flex w-full flex-col gap-3 @[768px]:flex-row @[768px]:items-center @[768px]:gap-9",
    children: [/* @__PURE__ */ b("div", {
      className: "flex shrink-0 items-center gap-2.5",
      children: [/* @__PURE__ */ o(ct, {}), /* @__PURE__ */ o(ot, { onOpenPicker: f })]
    }), !!(d || m) && /* @__PURE__ */ b("div", {
      className: "flex w-full min-w-0 items-center gap-3 @[768px]:ms-auto @[768px]:justify-end",
      children: [d && /* @__PURE__ */ o(it, {
        value: l,
        onChange: d
      }), m && /* @__PURE__ */ o(se, {
        onAddEvent: m,
        className: "shrink-0"
      })]
    })]
  })] }), /* @__PURE__ */ o(at, {
    onEventClick: e,
    onEventCopy: t,
    onEventDelete: r,
    onEventEdit: a,
    onEventCreate: s,
    onEventDrag: i,
    onEventResize: n,
    snapInterval: h,
    autoScrollToNow: x,
    initialScrollHour: c,
    currentTime: N,
    showCurrentTimeMarker: v
  })] });
}
var q = {}, ut = class extends HTMLElement {
  _root = null;
  _childrenContainer = null;
  _props = {};
  _initialized = !1;
  connectedCallback() {
    setTimeout(() => this._initialize(), 0);
  }
  _initialize() {
    if (this._initialized) return;
    this._initialized = !0;
    const e = [];
    for (const r of Array.from(this.childNodes))
      r.nodeType === Node.TEXT_NODE && !r.textContent?.trim() || e.push(r);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((r) => this._childrenContainer.appendChild(r)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = Ft(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(q).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = q[e] || "string";
    this._props[e] = Et(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = q[e] || "string";
    return we(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [r, a] of Object.entries(q)) if (r in this._props) e[r] = this._props[r];
    else {
      const s = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = we(this.getAttribute(s), a);
    }
    const t = Ce.createElement(dt, {
      ...e,
      _hostElement: this
    }, Ce.createElement("span", {
      ref: (r) => {
        r && this._childrenContainer && r.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(t);
  }
};
for (const e of Object.keys(q)) Object.defineProperty(ut.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-calendar") && customElements.define("hf-calendar", ut);
export {
  ut as CalendarWC,
  ut as default
};

//# sourceMappingURL=hf-calendar.js.map