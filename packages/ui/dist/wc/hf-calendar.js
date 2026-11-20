import { a as pt } from "./rolldown-runtime.js";
import { i as ft, n as xt, t as ht } from "./vendor/react.js";
import { t as ke } from "./dist.js";
import { t as De } from "./createLucideIcon.js";
import { a as O, c as gt, i as bt, n as vt, o as yt, r as oe, s as q, t as Nt } from "./date-helpers.js";
import { t as Te } from "./calendar.js";
import { t as _e } from "./chevron-left.js";
import { t as Se } from "./chevron-right.js";
import { t as jt } from "./clock.js";
import { t as wt } from "./copy.js";
import { t as Mt } from "./maximize-2.js";
import { t as Ct } from "./pencil.js";
import { t as kt } from "./plus.js";
import { t as Dt } from "./search.js";
import { t as Tt } from "./trash-2.js";
import { n as _t, t as St } from "./Avatar.js";
import { t as Et } from "./x.js";
import { t as $ } from "./Button.js";
import { n as C } from "./utils.js";
import { c as zt, s as Ne } from "./_shared.js";
import { t as Pt } from "./create-safe-context.js";
import { a as $t, i as Ot, n as It, o as At, r as Yt } from "./Select.js";
import { a as Ee, c as B, d as ze, l as Q, o as Pe, r as je, t as S, u as $e } from "./format.js";
import { t as Ft } from "./Input2.js";
var Lt = [["path", {
  d: "M10.268 21a2 2 0 0 0 3.464 0",
  key: "vwvbt9"
}], ["path", {
  d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",
  key: "11g9vi"
}]], Vt = De("bell", Lt), Ut = [["path", {
  d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0",
  key: "1r0f0z"
}], ["circle", {
  cx: "12",
  cy: "10",
  r: "3",
  key: "ilqhr7"
}]], Rt = De("map-pin", Ut);
function ie(e, t, n) {
  const s = B(e, n?.in);
  if (isNaN(t)) return Q(n?.in || e, NaN);
  if (!t) return s;
  const o = s.getDate(), i = Q(n?.in || e, s.getTime());
  return i.setMonth(s.getMonth() + t + 1, 0), o >= i.getDate() ? i : (s.setFullYear(i.getFullYear(), i.getMonth(), o), s);
}
function we(e, t) {
  const n = B(e, t?.in).getDay();
  return n === 0 || n === 6;
}
function Wt(e, t) {
  const n = B(e, t?.in), s = n.getMonth();
  return n.setFullYear(n.getFullYear(), s + 1, 0), n.setHours(23, 59, 59, 999), n;
}
function Bt(e, t) {
  const [n, s] = Ee(e, t.start, t.end);
  return {
    start: n,
    end: s
  };
}
function Xt(e, t) {
  const { start: n, end: s } = Bt(t?.in, e);
  let o = +n > +s;
  const i = o ? +n : +s, a = o ? s : n;
  a.setHours(0, 0, 0, 0);
  let l = t?.step ?? 1;
  if (!l) return [];
  l < 0 && (l = -l, o = !o);
  const d = [];
  for (; +a <= i; )
    d.push(Q(n, a)), a.setDate(a.getDate() + l), a.setHours(0, 0, 0, 0);
  return o ? d.reverse() : d;
}
function ne(e, t) {
  const n = B(e, t?.in);
  return n.setDate(1), n.setHours(0, 0, 0, 0), n;
}
function Oe(e, t, n) {
  const [s, o] = Ee(n?.in, e, t);
  return s.getFullYear() === o.getFullYear() && s.getMonth() === o.getMonth();
}
function Gt(e, t) {
  const n = () => Q(t?.in, NaN), s = t?.additionalDigits ?? 2, o = Ht(e);
  let i;
  if (o.date) {
    const f = Jt(o.date, s);
    i = Qt(f.restDateString, f.year);
  }
  if (!i || isNaN(+i)) return n();
  const a = +i;
  let l = 0, d;
  if (o.time && (l = er(o.time), isNaN(l)))
    return n();
  if (o.timezone) {
    if (d = tr(o.timezone), isNaN(d)) return n();
  } else {
    const f = new Date(a + l), m = B(0, t?.in);
    return m.setFullYear(f.getUTCFullYear(), f.getUTCMonth(), f.getUTCDate()), m.setHours(f.getUTCHours(), f.getUTCMinutes(), f.getUTCSeconds(), f.getUTCMilliseconds()), m;
  }
  return B(a + l + d, t?.in);
}
var J = {
  dateTimeDelimiter: /[T ]/,
  timeZoneDelimiter: /[Z ]/i,
  timezone: /([Z+-].*)$/
}, Zt = /^-?(?:(\d{3})|(\d{2})(?:-?(\d{2}))?|W(\d{2})(?:-?(\d{1}))?|)$/, qt = /^(\d{2}(?:[.,]\d*)?)(?::?(\d{2}(?:[.,]\d*)?))?(?::?(\d{2}(?:[.,]\d*)?))?$/, Kt = /^([+-])(\d{2})(?::?(\d{2}))?$/;
function Ht(e) {
  const t = {}, n = e.split(J.dateTimeDelimiter);
  let s;
  if (n.length > 2) return t;
  if (/:/.test(n[0]) ? s = n[0] : (t.date = n[0], s = n[1], J.timeZoneDelimiter.test(t.date) && (t.date = e.split(J.timeZoneDelimiter)[0], s = e.substr(t.date.length, e.length))), s) {
    const o = J.timezone.exec(s);
    o ? (t.time = s.replace(o[1], ""), t.timezone = o[1]) : t.time = s;
  }
  return t;
}
function Jt(e, t) {
  const n = new RegExp("^(?:(\\d{4}|[+-]\\d{" + (4 + t) + "})|(\\d{2}|[+-]\\d{" + (2 + t) + "})$)"), s = e.match(n);
  if (!s) return {
    year: NaN,
    restDateString: ""
  };
  const o = s[1] ? parseInt(s[1]) : null, i = s[2] ? parseInt(s[2]) : null;
  return {
    year: i === null ? o : i * 100,
    restDateString: e.slice((s[1] || s[2]).length)
  };
}
function Qt(e, t) {
  if (t === null) return /* @__PURE__ */ new Date(NaN);
  const n = e.match(Zt);
  if (!n) return /* @__PURE__ */ new Date(NaN);
  const s = !!n[4], o = X(n[1]), i = X(n[2]) - 1, a = X(n[3]), l = X(n[4]), d = X(n[5]) - 1;
  if (s)
    return or(t, l, d) ? rr(t, l, d) : /* @__PURE__ */ new Date(NaN);
  {
    const f = /* @__PURE__ */ new Date(0);
    return !ar(t, i, a) || !sr(t, o) ? /* @__PURE__ */ new Date(NaN) : (f.setUTCFullYear(t, i, Math.max(o, a)), f);
  }
}
function X(e) {
  return e ? parseInt(e) : 1;
}
function er(e) {
  const t = e.match(qt);
  if (!t) return NaN;
  const n = te(t[1]), s = te(t[2]), o = te(t[3]);
  return ir(n, s, o) ? n * $e + s * ze + o * 1e3 : NaN;
}
function te(e) {
  return e && parseFloat(e.replace(",", ".")) || 0;
}
function tr(e) {
  if (e === "Z") return 0;
  const t = e.match(Kt);
  if (!t) return 0;
  const n = t[1] === "+" ? -1 : 1, s = parseInt(t[2]), o = t[3] && parseInt(t[3]) || 0;
  return lr(s, o) ? n * (s * $e + o * ze) : NaN;
}
function rr(e, t, n) {
  const s = /* @__PURE__ */ new Date(0);
  s.setUTCFullYear(e, 0, 4);
  const o = s.getUTCDay() || 7, i = (t - 1) * 7 + n + 1 - o;
  return s.setUTCDate(s.getUTCDate() + i), s;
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
function Ie(e) {
  return e % 400 === 0 || e % 4 === 0 && e % 100 !== 0;
}
function ar(e, t, n) {
  return t >= 0 && t <= 11 && n >= 1 && n <= (nr[t] || (Ie(e) ? 29 : 28));
}
function sr(e, t) {
  return t >= 1 && t <= (Ie(e) ? 366 : 365);
}
function or(e, t, n) {
  return t >= 1 && t <= 53 && n >= 0 && n <= 6;
}
function ir(e, t, n) {
  return e === 24 ? t === 0 && n === 0 : n >= 0 && n < 60 && t >= 0 && t < 60 && e >= 0 && e < 25;
}
function lr(e, t) {
  return t >= 0 && t <= 59;
}
function Ae(e, t, n) {
  return ie(e, -t, n);
}
var r = ht();
function ae({ onAddEvent: e, onExpand: t, onClose: n, className: s }) {
  return /* @__PURE__ */ (0, r.jsxs)("div", {
    "data-slot": "calendar-actions",
    className: C("flex items-center gap-2", s),
    children: [
      e && /* @__PURE__ */ (0, r.jsx)($, {
        size: "sm",
        appearance: "solid",
        variant: "primary",
        shape: "rounded",
        className: "h-9 rounded-xl px-4",
        startIcon: /* @__PURE__ */ (0, r.jsx)(kt, { className: "size-4" }),
        onClick: e,
        children: "Add event"
      }),
      t && /* @__PURE__ */ (0, r.jsx)($, {
        size: "icon-sm",
        appearance: "ghost",
        variant: "secondary",
        shape: "rounded",
        className: "size-7 rounded-xl bg-secondary",
        onClick: t,
        "aria-label": "Expand calendar",
        children: /* @__PURE__ */ (0, r.jsx)(Mt, { className: "size-4" })
      }),
      n && /* @__PURE__ */ (0, r.jsx)($, {
        size: "icon-sm",
        appearance: "ghost",
        variant: "secondary",
        shape: "rounded",
        className: "size-7 rounded-xl bg-secondary",
        onClick: n,
        "aria-label": "Close calendar",
        children: /* @__PURE__ */ (0, r.jsx)(Et, { className: "size-4" })
      })
    ]
  });
}
ae.displayName = "CalendarActions";
var [cr, Y] = Pt("Calendar"), dr = [];
function Ye(e) {
  return `${e.getFullYear()}-${e.getMonth()}-${e.getDate()}`;
}
function le(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e) {
    const s = Ye(D(n.start)), o = t.get(s);
    o ? o.push(n) : t.set(s, [n]);
  }
  return t;
}
function ce(e, t) {
  return e.get(Ye(t)) ?? dr;
}
function D(e) {
  return typeof e == "string" ? Gt(e) : e;
}
function W(e) {
  const t = D(e);
  return t.getHours() + t.getMinutes() / 60;
}
function A(e, t) {
  if (!t) return 1;
  const n = D(e);
  return (D(t).getTime() - n.getTime()) / (1e3 * 60 * 60);
}
function R(e) {
  return S(D(e), "h:mm a");
}
function ur(e) {
  return e === 0 || e === 24 ? "12 AM" : e === 12 ? "12 PM" : e > 12 ? `${e - 12} PM` : `${e} AM`;
}
function Fe(e, t) {
  const n = ne(e), s = Wt(e), o = Xt({
    start: Pe(n, { weekStartsOn: t }),
    end: bt(s, { weekStartsOn: t })
  }), i = [];
  for (let a = 0; a < o.length; a += 7) i.push(o.slice(a, a + 7));
  return i;
}
function de({ top: e, now: t, showLabel: n = !0 }) {
  return /* @__PURE__ */ (0, r.jsxs)("div", {
    "data-slot": "current-time-marker",
    className: "pointer-events-none absolute inset-x-0 z-10 flex items-center",
    style: { top: `${e}px` },
    children: [
      n && /* @__PURE__ */ (0, r.jsx)("span", {
        className: "absolute -start-[72px] w-16 text-end text-xs font-medium text-primary",
        children: R(t)
      }),
      /* @__PURE__ */ (0, r.jsx)("div", {
        className: "relative flex items-center justify-center",
        children: /* @__PURE__ */ (0, r.jsx)("div", { className: "size-2 rounded-full bg-primary" })
      }),
      /* @__PURE__ */ (0, r.jsx)("div", { className: "h-px flex-1 bg-primary" })
    ]
  });
}
de.displayName = "CurrentTimeMarker";
var h = /* @__PURE__ */ pt(ft(), 1);
var mr = 8;
function ue({ startHour: e, endHour: t, children: n, className: s, autoScrollToNow: o = !0, initialScrollHour: i }) {
  const a = h.useMemo(() => Array.from({ length: t - e }, (d, f) => e + f), [e, t]), l = h.useRef(null);
  return h.useEffect(() => {
    function d(m) {
      if (!l.current) return;
      const p = (m - e) * 96, u = Math.max(0, l.current.scrollHeight - l.current.clientHeight);
      l.current.scrollTop = Math.max(0, Math.min(p, u));
    }
    if (i !== void 0) {
      d(i);
      return;
    }
    if (!o) return;
    const f = (/* @__PURE__ */ new Date()).getHours();
    if (l.current && f >= e && f < t) {
      const m = (f - e) * 96 - 96;
      l.current.scrollTop = Math.max(0, m);
    }
  }, [
    e,
    t,
    o,
    i
  ]), /* @__PURE__ */ (0, r.jsx)("div", {
    ref: l,
    "data-slot": "time-grid",
    "aria-label": "Time grid",
    role: "region",
    className: C("relative overflow-y-auto focus:outline-none", s),
    style: { maxHeight: `${mr * 96}px` },
    children: /* @__PURE__ */ (0, r.jsxs)("div", {
      className: "relative",
      style: { height: `${a.length * 96}px` },
      children: [
        /* @__PURE__ */ (0, r.jsx)("div", { className: "absolute inset-y-0 start-0 w-[72px] border-e border-border bg-secondary" }),
        a.map((d) => /* @__PURE__ */ (0, r.jsx)("div", {
          className: "absolute start-0 w-[72px] pe-2 text-end",
          style: { top: `${(d - e) * 96}px` },
          children: /* @__PURE__ */ (0, r.jsx)("span", {
            className: "relative -top-2 text-xs font-medium text-muted-foreground",
            children: ur(d)
          })
        }, d)),
        a.map((d) => /* @__PURE__ */ (0, r.jsxs)(h.Fragment, { children: [/* @__PURE__ */ (0, r.jsx)("div", {
          className: "absolute start-[72px] end-0 border-b border-border/50",
          style: { top: `${(d - e) * 96}px` }
        }), /* @__PURE__ */ (0, r.jsx)("div", {
          className: "absolute start-[72px] end-0 border-b border-border/40",
          style: { top: `${(d - e) * 96 + 96 / 2}px` }
        })] }, `grid-${d}`)),
        /* @__PURE__ */ (0, r.jsx)("div", {
          className: "absolute start-[72px] end-0 top-0 bottom-0",
          children: n
        })
      ]
    })
  });
}
ue.displayName = "TimeGrid";
var re = 96 / 4;
function G(e, t, n, s) {
  const o = e / 96 * 60 + t * 60, i = Math.max(0, Math.min(1440, Nt(o, n))), a = new Date(s);
  return a.setHours(Math.floor(i / 60), i % 60, 0, 0), a;
}
function Me(e, t, n) {
  const s = e.elementFromPoint;
  if (typeof s != "function") return null;
  const o = s.call(e, t, n)?.closest("[data-calendar-column-index][data-calendar-column-date]");
  if (!o) return null;
  const i = Number.parseInt(o.dataset.calendarColumnIndex ?? "", 10), a = o.dataset.calendarColumnDate;
  if (!Number.isFinite(i) || !a) return null;
  const l = new Date(a);
  return Number.isNaN(l.getTime()) ? null : {
    column: i,
    date: l
  };
}
function pr({ snapInterval: e, startHour: t, onEventDrag: n, onEventResize: s, onEventCreate: o, events: i }) {
  const [a, l] = h.useState(null), d = h.useCallback((p, u, x, g, c, y, b) => {
    x.target.setPointerCapture?.(x.pointerId), l({
      type: p,
      eventId: u,
      startY: x.clientY,
      startX: x.clientX,
      currentY: x.clientY,
      currentX: x.clientX,
      date: b,
      currentDate: b,
      column: g,
      currentColumn: g,
      originalTop: c,
      originalHeight: y
    });
  }, []), f = h.useCallback((p) => {
    const { clientX: u, clientY: x } = p, g = p.currentTarget.ownerDocument;
    l((c) => {
      if (!c) return null;
      const y = Me(g, u, x);
      return {
        ...c,
        currentX: u,
        currentY: x,
        currentColumn: y?.column ?? c.currentColumn,
        currentDate: y?.date ?? c.currentDate
      };
    });
  }, []), m = h.useCallback((p) => {
    if (!a) return;
    p && p.target?.releasePointerCapture?.(p.pointerId);
    const u = p ? Me(p.currentTarget.ownerDocument, p.clientX, p.clientY) : null, x = u?.date ?? a.currentDate, g = u?.column ?? a.currentColumn, c = a.currentY - a.startY, y = a.currentX - a.startX;
    if (!(g !== a.column || Math.hypot(y, c) >= 2)) {
      l(null);
      return;
    }
    if (a.type === "move" && a.eventId && n) {
      const b = i.find((v) => v.id === a.eventId);
      if (b) {
        const v = G(a.originalTop + c, t, e, x), w = a.originalHeight / 96 * 60 * 60 * 1e3;
        n({
          event: b,
          start: v,
          end: new Date(v.getTime() + w)
        });
      }
    } else if (a.type === "resize" && a.eventId && s) {
      const b = i.find((v) => v.id === a.eventId);
      if (b) {
        const v = Math.max(re, a.originalHeight + c);
        s({
          event: b,
          edge: "end",
          start: G(a.originalTop, t, e, a.date),
          end: G(a.originalTop + v, t, e, a.date)
        });
      }
    } else if (a.type === "create" && o) {
      const b = Math.min(a.originalTop, a.originalTop + c), v = Math.max(a.originalTop, a.originalTop + c), w = G(b, t, e, x), k = G(v, t, e, x);
      k.getTime() > w.getTime() && o({
        start: w,
        end: k
      });
    }
    l(null);
  }, [
    a,
    i,
    n,
    s,
    o,
    t,
    e
  ]);
  return {
    dragState: a,
    ghostPosition: h.useMemo(() => {
      if (!a) return null;
      const p = a.currentY - a.startY;
      return a.type === "move" ? {
        top: a.originalTop + p,
        height: a.originalHeight,
        column: a.currentColumn
      } : a.type === "resize" ? {
        top: a.originalTop,
        height: Math.max(re, a.originalHeight + p),
        column: a.currentColumn
      } : a.type === "create" ? {
        top: Math.min(a.originalTop, a.originalTop + p),
        height: Math.max(re, Math.abs(p)),
        column: a.currentColumn
      } : null;
    }, [a]),
    isDragging: a !== null,
    handlePointerDown: d,
    handlePointerMove: f,
    handlePointerUp: m
  };
}
var Le = h.createContext(null);
function fr() {
  return h.useContext(Le);
}
function me({ events: e, startHour: t, snapInterval: n, onEventDrag: s, onEventResize: o, onEventCreate: i, children: a }) {
  const { dragState: l, ghostPosition: d, isDragging: f, handlePointerDown: m, handlePointerMove: p, handlePointerUp: u } = pr({
    snapInterval: n,
    startHour: t,
    onEventDrag: s,
    onEventResize: o,
    onEventCreate: i,
    events: e
  }), x = h.useMemo(() => ({
    isDragging: f,
    canCreate: !!i,
    canMove: !!s,
    canResize: !!o,
    dragState: l,
    ghostPosition: d,
    onDragStart: m
  }), [
    f,
    l,
    d,
    m,
    i,
    s,
    o
  ]);
  return /* @__PURE__ */ (0, r.jsx)(Le.Provider, {
    value: x,
    children: /* @__PURE__ */ (0, r.jsx)("div", {
      "data-slot": "drag-provider",
      onPointerMove: p,
      onPointerUp: u,
      onPointerCancel: u,
      className: "contents",
      children: a
    })
  });
}
me.displayName = "DragProvider";
var xr = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun"
], hr = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat"
], Ve = [
  "M",
  "T",
  "W",
  "T",
  "F",
  "S",
  "S"
], Ue = [
  "S",
  "M",
  "T",
  "W",
  "T",
  "F",
  "S"
], gr = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
], br = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday"
], Re = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7
}, ee = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1", We = 'before:absolute before:inset-0 before:min-h-[44px] before:min-w-[44px] before:-translate-x-[calc((44px-100%)/2)] before:-translate-y-[calc((44px-100%)/2)] before:content-[""]', vr = 'before:absolute before:inset-x-0 before:top-1/2 before:-translate-y-1/2 before:min-h-[44px] before:content-[""]';
var Be = {
  brand: "bg-primary/10 text-card-foreground",
  gray: "bg-secondary-foreground/10 text-card-foreground",
  error: "bg-destructive/10 text-card-foreground",
  warning: "bg-warning/10 text-card-foreground",
  success: "bg-success/10 text-card-foreground",
  pink: "bg-pink-500/10 text-card-foreground",
  purple: "bg-purple-500/10 text-card-foreground",
  blue: "bg-blue-500/10 text-card-foreground",
  orange: "bg-orange-500/10 text-card-foreground"
}, Xe = {
  brand: "bg-primary",
  gray: "bg-muted-foreground",
  error: "bg-destructive",
  warning: "bg-warning",
  success: "bg-success",
  pink: "bg-pink-500 dark:bg-pink-400",
  purple: "bg-purple-500 dark:bg-purple-400",
  blue: "bg-blue-500 dark:bg-blue-400",
  orange: "bg-orange-500 dark:bg-orange-400"
}, yr = ke(["cursor-pointer overflow-hidden rounded-md px-2 py-1.5 text-xs opacity-80 transition-[opacity,transform,box-shadow] duration-200 ease-smooth hover:opacity-100 hover:-translate-y-px hover:shadow-md active:translate-y-0 active:shadow-sm motion-reduce:transition-none motion-reduce:hover:translate-y-0", ee].join(" "), {
  variants: { color: Be },
  defaultVariants: { color: "brand" }
});
function Ge({ event: e, top: t, height: n, onClick: s, onMoveStart: o, onResizeStart: i, className: a, style: l }) {
  const d = D(e.start), f = e.end ? D(e.end) : null, m = R(d), p = f ? `${m} to ${R(f)}` : m, u = f ? `${m} - ${R(f)}` : m, x = n >= 40, g = h.useRef(null), c = h.useRef(!1);
  function y(N) {
    N.button === 0 && o && (g.current = {
      x: N.clientX,
      y: N.clientY
    }, c.current = !1, N.stopPropagation(), o(N));
  }
  function b(N) {
    g.current && Math.hypot(N.clientX - g.current.x, N.clientY - g.current.y) >= 2 && (c.current = !0);
  }
  function v() {
    g.current = null;
  }
  function w(N) {
    if (N.stopPropagation(), c.current) {
      c.current = !1;
      return;
    }
    s?.(e);
  }
  function k(N) {
    N.button === 0 && (c.current = !0, N.stopPropagation(), i?.(N));
  }
  return /* @__PURE__ */ (0, r.jsxs)("button", {
    type: "button",
    "data-slot": "event-block",
    "aria-label": `${e.title}, ${p}`,
    onPointerDown: y,
    onPointerMove: b,
    onPointerUp: v,
    onClick: w,
    className: C(yr({ color: e.color }), "absolute text-start", a),
    style: {
      top: `${t}px`,
      height: `${Math.max(n, 24)}px`,
      ...l
    },
    children: [
      /* @__PURE__ */ (0, r.jsx)("div", {
        className: "font-semibold",
        children: e.title
      }),
      x && /* @__PURE__ */ (0, r.jsx)("div", {
        className: "mt-0.5 text-xs",
        children: u
      }),
      i && /* @__PURE__ */ (0, r.jsx)("span", {
        "data-slot": "event-resize-handle",
        "aria-hidden": "true",
        className: "absolute inset-x-1 bottom-0 h-2 cursor-ns-resize rounded-b-sm",
        onPointerDown: k
      })
    ]
  });
}
Ge.displayName = "EventBlock";
function Nr(e) {
  if (e.length === 0) return [];
  const t = e.toSorted((a, l) => {
    const d = W(a.start), f = W(l.start);
    return d !== f ? d - f : A(l.start, l.end) - A(a.start, a.end);
  }), n = [];
  let s = [t[0]], o = W(t[0].start) + A(t[0].start, t[0].end);
  for (let a = 1; a < t.length; a++) {
    const l = W(t[a].start);
    if (l < o) {
      s.push(t[a]);
      const d = l + A(t[a].start, t[a].end);
      o = Math.max(o, d);
    } else
      n.push(s), s = [t[a]], o = l + A(t[a].start, t[a].end);
  }
  n.push(s);
  const i = [];
  for (const a of n) {
    const l = [], d = /* @__PURE__ */ new Map();
    for (const m of a) {
      const p = W(m.start);
      let u = !1;
      for (let x = 0; x < l.length; x++) if (p >= l[x].end) {
        l[x].end = p + A(m.start, m.end), d.set(m.id, x), u = !0;
        break;
      }
      u || (d.set(m.id, l.length), l.push({ end: p + A(m.start, m.end) }));
    }
    const f = l.length;
    for (const m of a) i.push({
      event: m,
      column: d.get(m.id) ?? 0,
      totalColumns: f
    });
  }
  return i;
}
function pe({ date: e, events: t, dayEvents: n, startHour: s, endHour: o, onEventClick: i, columnIndex: a = 0, className: l }) {
  const d = h.useMemo(() => n ?? t.filter((u) => O(D(u.start), e)), [
    e,
    n,
    t
  ]), f = h.useMemo(() => Nr(d), [d]), m = fr(), p = h.useCallback((u) => {
    if (!m?.canCreate || u.button !== 0 || u.target !== u.currentTarget) return;
    const x = u.currentTarget.getBoundingClientRect(), g = Math.max(0, u.clientY - x.top);
    m.onDragStart("create", null, u, a, g, 0, e);
  }, [
    a,
    e,
    m
  ]);
  return /* @__PURE__ */ (0, r.jsxs)("div", {
    "data-slot": "day-column",
    "data-calendar-column-index": a,
    "data-calendar-column-date": e.toISOString(),
    onPointerDown: p,
    className: C("relative h-full border-s border-border/50 bg-background transition-colors duration-200 ease-smooth hover:bg-muted/20 motion-reduce:transition-none", l),
    children: [f.map(({ event: u, column: x, totalColumns: g }) => {
      const c = W(u.start), y = A(u.start, u.end);
      if (c >= o || c + y <= s) return null;
      const b = Math.max(0, (c - s) * 96), v = Math.min(y * 96, (o - Math.max(c, s)) * 96), w = `${100 / g}%`, k = `${x / g * 100}%`;
      return /* @__PURE__ */ (0, r.jsx)(Ge, {
        event: u,
        top: b,
        height: v,
        onClick: i,
        onMoveStart: m?.canMove ? (N) => m.onDragStart("move", u.id, N, a, b, v, e) : void 0,
        onResizeStart: m?.canResize ? (N) => m.onDragStart("resize", u.id, N, a, b, v, e) : void 0,
        className: "mx-1",
        style: {
          width: w,
          insetInlineStart: k
        }
      }, u.id);
    }), m?.ghostPosition?.column === a && /* @__PURE__ */ (0, r.jsx)("div", {
      "data-slot": "event-drag-preview",
      className: "pointer-events-none absolute start-1 end-1 z-20 rounded-md border border-primary/40 bg-primary/10 shadow-sm",
      style: {
        top: `${m.ghostPosition.top}px`,
        height: `${m.ghostPosition.height}px`
      }
    })]
  });
}
pe.displayName = "DayColumn";
var Ce = [
  "primary",
  "indigo",
  "purple",
  "success",
  "warning",
  "slate"
];
function jr(e) {
  let t = 0, n = 0, s = 0;
  for (const i of e) i.status === "yes" ? t++ : i.status === "no" ? s++ : n++;
  const o = [];
  return t > 0 && o.push(`${t} yes`), n > 0 && o.push(`${n} awaiting`), s > 0 && o.push(`${s} no`), o.join(" · ");
}
function Ze({ onEventCopy: e, onEventDelete: t, onEventEdit: n, className: s }) {
  const { events: o, selectedEventId: i } = Y(), a = h.useMemo(() => o.find((p) => p.id === i) ?? null, [o, i]);
  if (!a) return null;
  const l = D(a.start), d = a.end ? D(a.end) : null, f = 3, m = a.attendees ?? [];
  return /* @__PURE__ */ (0, r.jsxs)("section", {
    "data-slot": "event-detail-panel",
    "aria-label": "Event details",
    className: C("flex flex-col gap-5 px-6 py-5", "animate-in fade-in slide-in-from-bottom-2 duration-200 motion-reduce:animate-none", s),
    children: [
      /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex items-start justify-between gap-2",
        children: [/* @__PURE__ */ (0, r.jsx)("h3", {
          className: "text-base font-semibold text-card-foreground",
          children: a.title
        }), /* @__PURE__ */ (0, r.jsxs)("div", {
          className: "flex shrink-0 items-center gap-1",
          children: [
            e && /* @__PURE__ */ (0, r.jsx)($, {
              appearance: "outline",
              variant: "secondary",
              size: "icon-sm",
              shape: "rounded",
              className: "size-7 rounded-xl bg-card",
              "aria-label": "Copy event",
              onClick: () => e(a),
              children: /* @__PURE__ */ (0, r.jsx)(wt, { className: "size-3.5" })
            }),
            t && /* @__PURE__ */ (0, r.jsx)($, {
              appearance: "outline",
              variant: "destructive",
              size: "icon-sm",
              shape: "rounded",
              className: "size-7 rounded-xl bg-card",
              "aria-label": "Delete event",
              onClick: () => t(a),
              children: /* @__PURE__ */ (0, r.jsx)(Tt, { className: "size-3.5" })
            }),
            n && /* @__PURE__ */ (0, r.jsx)($, {
              appearance: "outline",
              variant: "secondary",
              size: "icon-sm",
              shape: "rounded",
              className: "size-7 rounded-xl bg-card",
              "aria-label": "Edit event",
              onClick: () => n(a),
              children: /* @__PURE__ */ (0, r.jsx)(Ct, { className: "size-3.5" })
            })
          ]
        })]
      }),
      /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex flex-col gap-1.5",
        children: [
          /* @__PURE__ */ (0, r.jsxs)("div", {
            className: "flex items-center gap-1.5 text-sm text-secondary-foreground",
            children: [/* @__PURE__ */ (0, r.jsx)(Te, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, r.jsx)("span", { children: S(l, "EEEE, MMM d, yyyy") })]
          }),
          /* @__PURE__ */ (0, r.jsxs)("div", {
            className: "flex items-center gap-1.5 text-sm text-secondary-foreground",
            children: [/* @__PURE__ */ (0, r.jsx)(jt, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, r.jsxs)("span", { children: [R(l), d && ` - ${R(d)}`] })]
          }),
          a.location && /* @__PURE__ */ (0, r.jsxs)("div", {
            className: "flex items-center gap-1.5 text-sm text-secondary-foreground",
            children: [/* @__PURE__ */ (0, r.jsx)(Rt, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, r.jsx)("span", { children: a.location })]
          }),
          a.reminder && /* @__PURE__ */ (0, r.jsxs)("div", {
            className: "flex items-center gap-1.5 text-sm text-secondary-foreground",
            children: [/* @__PURE__ */ (0, r.jsx)(Vt, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, r.jsx)("span", { children: a.reminder })]
          })
        ]
      }),
      m.length > 0 && /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex flex-col gap-3",
        children: [/* @__PURE__ */ (0, r.jsx)(_t, {
          size: "lg",
          max: f,
          children: m.map((p, u) => /* @__PURE__ */ (0, r.jsx)(St, {
            size: "lg",
            src: p.avatar,
            fallback: p.name,
            softColor: Ce[u % Ce.length],
            className: "border-2 border-background"
          }, `${p.name}-${u}`))
        }), /* @__PURE__ */ (0, r.jsxs)("div", {
          className: "flex flex-wrap items-center gap-2 text-sm",
          children: [/* @__PURE__ */ (0, r.jsxs)("span", {
            className: "font-semibold text-foreground",
            children: [m.length, " guests"]
          }), jr(m).split(" · ").filter(Boolean).map((p) => /* @__PURE__ */ (0, r.jsxs)(h.Fragment, { children: [/* @__PURE__ */ (0, r.jsx)("span", {
            className: "h-3 w-px bg-border",
            "aria-hidden": "true"
          }), /* @__PURE__ */ (0, r.jsx)("span", {
            className: "text-secondary-foreground",
            children: p
          })] }, p))]
        })]
      }),
      a.description && /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex flex-col gap-2 border-t border-border pt-5",
        children: [/* @__PURE__ */ (0, r.jsx)("span", {
          className: "text-sm font-semibold text-foreground",
          children: "About this event"
        }), /* @__PURE__ */ (0, r.jsx)("p", {
          className: "text-sm leading-5 text-secondary-foreground",
          children: a.description
        })]
      })
    ]
  }, a.id);
}
Ze.displayName = "EventDetailPanel";
function qe({ className: e, showHeader: t = !0 }) {
  const { events: n, selectedDate: s, weekStartsOn: o, onDateSelect: i } = Y(), [a, l] = h.useState(ne(s));
  h.useEffect(() => {
    const x = ne(s);
    l((g) => g.getTime() === x.getTime() ? g : x);
  }, [s]);
  const d = h.useMemo(() => Fe(a, o), [a, o]), f = h.useMemo(() => le(n), [n]), m = o === 0 ? Ue : Ve, p = o === 0 ? br : gr, u = h.useRef(null);
  return /* @__PURE__ */ (0, r.jsxs)("div", {
    "data-slot": "mini-month-calendar",
    className: C("p-4", e),
    children: [t && /* @__PURE__ */ (0, r.jsxs)("div", {
      className: "mb-3 flex items-center justify-between",
      children: [/* @__PURE__ */ (0, r.jsx)("span", {
        className: "text-sm font-semibold text-foreground",
        children: S(a, "MMMM yyyy")
      }), /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex items-center gap-1",
        children: [/* @__PURE__ */ (0, r.jsx)($, {
          appearance: "ghost",
          variant: "secondary",
          size: "icon-xs",
          "aria-label": "Previous month",
          onClick: () => l(Ae(a, 1)),
          children: /* @__PURE__ */ (0, r.jsx)(_e, { className: "size-3.5" })
        }), /* @__PURE__ */ (0, r.jsx)($, {
          appearance: "ghost",
          variant: "secondary",
          size: "icon-xs",
          "aria-label": "Next month",
          onClick: () => l(ie(a, 1)),
          children: /* @__PURE__ */ (0, r.jsx)(Se, { className: "size-3.5" })
        })]
      })]
    }), /* @__PURE__ */ (0, r.jsxs)("div", {
      ref: u,
      role: "grid",
      "aria-label": "Mini month calendar",
      children: [/* @__PURE__ */ (0, r.jsx)("div", {
        role: "row",
        className: "grid grid-cols-7",
        children: m.map((x, g) => /* @__PURE__ */ (0, r.jsx)("div", {
          role: "columnheader",
          "aria-label": p[g],
          className: "flex h-8 items-center justify-center border-b border-e border-border bg-background text-xs font-medium text-muted-foreground last:border-e-0",
          children: x
        }, `${x}-${g}`))
      }), d.map((x, g) => /* @__PURE__ */ (0, r.jsx)("div", {
        role: "row",
        className: "grid grid-cols-7",
        children: x.map((c) => {
          const y = Oe(c, a), b = O(c, s), v = oe(c), w = ce(f, c);
          return /* @__PURE__ */ (0, r.jsx)("div", {
            role: "gridcell",
            "aria-selected": b || void 0,
            tabIndex: -1,
            children: /* @__PURE__ */ (0, r.jsxs)("button", {
              type: "button",
              onClick: () => i(c),
              "aria-label": S(c, "MMMM d, yyyy"),
              "aria-current": v ? "date" : void 0,
              "data-date": c.toISOString(),
              tabIndex: O(c, s) ? 0 : -1,
              onKeyDown: (k) => {
                const N = Re[k.key];
                if (N !== void 0) {
                  k.preventDefault();
                  const M = q(c, N), j = u.current?.querySelector(`[data-date="${M.toISOString()}"]`);
                  j ? j.focus() : i(M);
                }
              },
              className: C("relative flex h-11 w-full flex-col items-center justify-center border-b border-e border-border text-xs transition-colors duration-200 motion-reduce:transition-none last:border-e-0", We, ee, b && "rounded-sm bg-primary text-primary-foreground shadow-sm", !b && v && "rounded-sm bg-primary/10 text-primary font-semibold ring-1 ring-primary/30", !b && !v && y && "text-foreground hover:bg-accent", !y && "text-muted-foreground/50"),
              children: [/* @__PURE__ */ (0, r.jsx)("span", { children: S(c, "d") }), w.length > 0 && /* @__PURE__ */ (0, r.jsx)("span", {
                className: "absolute bottom-0.5 flex max-w-5 gap-0.5 overflow-hidden",
                children: w.slice(0, 3).map((k) => /* @__PURE__ */ (0, r.jsx)("span", { className: C("size-1 rounded-full", Xe[k.color ?? "brand"], !y && "opacity-60") }, k.id))
              })]
            })
          }, c.toISOString());
        })
      }, g))]
    })]
  });
}
qe.displayName = "MiniMonthCalendar";
function Ke(e, t, n, s) {
  const [o, i] = h.useState(() => s ?? /* @__PURE__ */ new Date());
  h.useEffect(() => {
    if (s) {
      i(s);
      return;
    }
    if (!n) return;
    const l = setInterval(() => i(/* @__PURE__ */ new Date()), 6e4);
    return () => clearInterval(l);
  }, [n, s]);
  const a = o.getHours() + o.getMinutes() / 60;
  return {
    now: o,
    top: (a - e) * 96,
    visible: n && a >= e && a < t
  };
}
function He({ startHour: e = 0, endHour: t = 24, onEventClick: n, onEventCopy: s, onEventDelete: o, onEventEdit: i, onEventCreate: a, onEventDrag: l, onEventResize: d, snapInterval: f = 15, autoScrollToNow: m = !0, initialScrollHour: p, currentTime: u, showCurrentTimeMarker: x = !0 }) {
  const { events: g, selectedDate: c, selectedEventId: y, selectEvent: b } = Y(), { now: v, top: w, visible: k } = Ke(e, t, x && O(c, u ?? /* @__PURE__ */ new Date()), u), N = !!(a || l || d), M = h.useMemo(() => g.filter((T) => O(D(T.start), c)), [g, c]), j = h.useMemo(() => {
    if (M.length === 0) return null;
    const T = u ?? /* @__PURE__ */ new Date();
    if (!O(T, c)) return M[0];
    const L = T.getTime(), K = M.find((I) => {
      const V = D(I.start), H = I.end ? D(I.end) : new Date(V.getTime() + A(I.start) * 60 * 60 * 1e3);
      return V.getTime() <= L && H.getTime() >= L;
    });
    return K || ([...M].filter((I) => D(I.start).getTime() <= L).sort((I, V) => D(V.start).getTime() - D(I.start).getTime())[0] ?? M[0]);
  }, [
    u,
    M,
    c
  ]);
  h.useEffect(() => {
    y && M.some((T) => T.id === y) || j && b(j.id);
  }, [
    M,
    j,
    b,
    y
  ]);
  function E(T) {
    b(T.id), n?.(T);
  }
  const z = /* @__PURE__ */ (0, r.jsxs)(ue, {
    startHour: e,
    endHour: t,
    autoScrollToNow: m,
    initialScrollHour: p,
    children: [/* @__PURE__ */ (0, r.jsx)(pe, {
      date: c,
      events: g,
      dayEvents: M,
      startHour: e,
      endHour: t,
      onEventClick: E,
      columnIndex: 0
    }), k && /* @__PURE__ */ (0, r.jsx)(de, {
      top: w,
      now: v
    })]
  });
  return /* @__PURE__ */ (0, r.jsxs)("section", {
    "data-slot": "day-view",
    "aria-label": "Day calendar",
    className: "flex flex-col @[768px]:flex-row",
    children: [/* @__PURE__ */ (0, r.jsx)("div", {
      className: "min-w-0 flex-1",
      children: N ? /* @__PURE__ */ (0, r.jsx)(me, {
        events: g,
        startHour: e,
        snapInterval: f,
        onEventCreate: a,
        onEventDrag: l,
        onEventResize: d,
        children: z
      }) : z
    }), /* @__PURE__ */ (0, r.jsxs)("section", {
      "aria-label": "Day sidebar",
      className: "flex shrink-0 flex-col overflow-y-auto border-t border-border @[768px]:w-80 @[768px]:border-s @[768px]:border-t-0 @[1024px]:w-96",
      children: [/* @__PURE__ */ (0, r.jsx)(qe, { showHeader: !1 }), /* @__PURE__ */ (0, r.jsx)(Ze, {
        onEventCopy: s,
        onEventDelete: o,
        onEventEdit: i
      })]
    })]
  });
}
He.displayName = "DayView";
var wr = ke([
  "relative cursor-pointer rounded-md px-2 py-1 text-xs font-semibold opacity-80 transition-[background-color,opacity,transform] duration-200 ease-smooth hover:opacity-100 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
  vr,
  ee
].join(" "), {
  variants: { color: Be },
  defaultVariants: { color: "brand" }
});
function Je({ event: e, onClick: t, className: n, style: s }) {
  const o = R(e.start), i = e.color ?? "brand";
  function a(l) {
    l.stopPropagation(), t?.(e);
  }
  return /* @__PURE__ */ (0, r.jsxs)("button", {
    type: "button",
    "data-slot": "event-pill",
    "aria-label": `${e.title}, ${o}`,
    onClick: a,
    className: C(wr({ color: i }), "flex w-full items-center gap-1 text-start @max-[640px]:w-[50px]", n),
    style: s,
    children: [
      e.showDot && /* @__PURE__ */ (0, r.jsx)("span", {
        "data-slot": "event-dot",
        className: C("size-1.5 shrink-0 rounded-full", Xe[i])
      }),
      /* @__PURE__ */ (0, r.jsx)("span", {
        className: "truncate",
        children: e.title
      }),
      /* @__PURE__ */ (0, r.jsx)("span", {
        className: "ms-auto shrink-0 text-xs font-normal opacity-70 @max-[640px]:hidden",
        children: o
      })
    ]
  });
}
Je.displayName = "EventPill";
var Qe = 2;
function Mr(e) {
  return Number.isFinite(e) && e >= 0 ? Math.floor(e) : Qe;
}
function et({ onEventClick: e, onMoreEventsClick: t, maxEventsPerCell: n = Qe }) {
  const { events: s, selectedDate: o, weekStartsOn: i, onDateSelect: a } = Y(), l = h.useMemo(() => Fe(o, i), [o, i]), d = i === 0 ? hr : xr, f = i === 0 ? Ue : Ve, m = h.useMemo(() => le(s), [s]), p = Mr(n), u = h.useRef(null);
  return /* @__PURE__ */ (0, r.jsxs)("div", {
    ref: u,
    role: "grid",
    "aria-label": "Calendar",
    "data-slot": "month-view",
    className: "flex min-h-[640px] flex-col @[768px]:min-h-[720px]",
    children: [/* @__PURE__ */ (0, r.jsx)("div", {
      role: "row",
      className: "grid grid-cols-7",
      children: d.map((x, g) => /* @__PURE__ */ (0, r.jsxs)("div", {
        role: "columnheader",
        className: C("border-b border-e border-border bg-background p-2 text-center text-xs font-medium text-muted-foreground last:border-e-0"),
        children: [/* @__PURE__ */ (0, r.jsx)("span", {
          className: "hidden @[640px]:inline",
          children: x
        }), /* @__PURE__ */ (0, r.jsx)("span", {
          className: "@[640px]:hidden",
          children: f[g]
        })]
      }, x))
    }), l.map((x, g) => /* @__PURE__ */ (0, r.jsx)("div", {
      role: "row",
      className: "grid flex-1 grid-cols-7 border-b border-border last:border-b-0",
      children: x.map((c) => {
        const y = ce(m, c), b = Oe(c, o), v = O(c, o), w = oe(c), k = y.slice(0, p), N = Math.max(0, y.length - p);
        return /* @__PURE__ */ (0, r.jsxs)("div", {
          role: "gridcell",
          "aria-selected": v || void 0,
          tabIndex: -1,
          className: C("min-h-[120px] border-e border-border bg-background p-1.5 last:border-e-0 @[640px]:p-2", !b && "bg-secondary"),
          children: [/* @__PURE__ */ (0, r.jsx)("div", {
            className: "mb-1",
            children: /* @__PURE__ */ (0, r.jsx)("button", {
              type: "button",
              onClick: () => a(c),
              "aria-label": `Select ${S(c, "MMMM d, yyyy")}`,
              "aria-current": w ? "date" : void 0,
              "data-date": c.toISOString(),
              tabIndex: O(c, o) ? 0 : -1,
              onKeyDown: (M) => {
                const j = Re[M.key];
                if (j !== void 0) {
                  M.preventDefault();
                  const E = q(c, j), z = u.current?.querySelector(`[data-date="${E.toISOString()}"]`);
                  z ? z.focus() : a(E);
                }
              },
              className: C("relative flex size-6 items-center justify-center rounded-full text-xs font-semibold transition-[background-color,color,transform] duration-200 ease-smooth active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100", We, ee, v && "rounded-md bg-primary text-primary-foreground shadow-[0_0_0_2px_hsl(var(--primary)/0.2)]", w && !v && "rounded-md bg-primary/10 text-primary ring-1 ring-primary/30", !v && b && "text-secondary-foreground hover:bg-accent", !b && "text-muted-foreground"),
              children: S(c, "d")
            })
          }), /* @__PURE__ */ (0, r.jsxs)("div", {
            className: "flex flex-col items-start gap-1 pl-1 @[640px]:pl-0",
            children: [k.map((M) => /* @__PURE__ */ (0, r.jsx)(Je, {
              event: M,
              onClick: e,
              className: C(!b && "opacity-60")
            }, M.id)), N > 0 && /* @__PURE__ */ (0, r.jsxs)("button", {
              type: "button",
              "aria-label": `${N} more events on ${S(c, "MMMM d")}`,
              onClick: (M) => {
                M.stopPropagation(), t?.(c, y);
              },
              className: C("relative min-h-[44px] rounded-md bg-background px-2 py-1 text-start text-xs font-medium text-card-foreground transition-colors hover:bg-accent", "@max-[640px]:w-[50px]", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"),
              children: [N, " more.."]
            })]
          })]
        }, c.toISOString());
      })
    }, g))]
  });
}
et.displayName = "MonthView";
function tt({ startHour: e = 0, endHour: t = 24, onEventClick: n, onEventCreate: s, onEventDrag: o, onEventResize: i, snapInterval: a = 15, autoScrollToNow: l = !0, initialScrollHour: d, currentTime: f, showCurrentTimeMarker: m = !0 }) {
  const { events: p, selectedDate: u, weekStartsOn: x } = Y(), g = Pe(u, { weekStartsOn: x }), c = Array.from({ length: 7 }, (j, E) => q(g, E)), y = h.useMemo(() => le(p), [p]), b = f ?? /* @__PURE__ */ new Date(), { now: v, top: w, visible: k } = Ke(e, t, m && c.some((j) => O(j, b)), f), N = !!(s || o || i), M = /* @__PURE__ */ (0, r.jsxs)(ue, {
    startHour: e,
    endHour: t,
    autoScrollToNow: l,
    initialScrollHour: d,
    children: [/* @__PURE__ */ (0, r.jsx)("div", {
      className: "grid h-full [grid-template-columns:repeat(3,1fr)] @[640px]:[grid-template-columns:repeat(5,1fr)] @[768px]:[grid-template-columns:repeat(7,1fr)]",
      children: c.map((j, E) => {
        const z = we(j), T = O(j, u), L = Math.abs(je(j, u)) <= 1;
        return /* @__PURE__ */ (0, r.jsx)(pe, {
          date: j,
          events: p,
          dayEvents: ce(y, j),
          startHour: e,
          endHour: t,
          onEventClick: n,
          columnIndex: E,
          className: C(T && "bg-surface-1 hover:bg-surface-1", !L && "@max-[640px]:hidden", z && "@[640px]:@max-[768px]:hidden @[768px]:block")
        }, j.toISOString());
      })
    }), k && /* @__PURE__ */ (0, r.jsx)(de, {
      top: w,
      now: v
    })]
  });
  return /* @__PURE__ */ (0, r.jsxs)("section", {
    "data-slot": "week-view",
    "aria-label": "Week calendar",
    children: [/* @__PURE__ */ (0, r.jsxs)("div", {
      className: "grid [grid-template-columns:72px_repeat(3,1fr)] @[640px]:[grid-template-columns:72px_repeat(5,1fr)] @[768px]:[grid-template-columns:72px_repeat(7,1fr)]",
      children: [/* @__PURE__ */ (0, r.jsx)("div", { className: "border-b border-border" }), c.map((j) => {
        const E = oe(j), z = O(j, u), T = we(j);
        return /* @__PURE__ */ (0, r.jsxs)("div", {
          className: C("flex min-h-10 items-center justify-center gap-1 border-b border-s border-border bg-background p-2 @max-[768px]:flex-col @max-[768px]:gap-1.5", !(Math.abs(je(j, u)) <= 1) && "@max-[640px]:hidden", T && "@[640px]:@max-[768px]:hidden @[768px]:flex"),
          children: [/* @__PURE__ */ (0, r.jsx)("span", {
            className: "text-xs font-medium text-muted-foreground",
            children: S(j, "EEE")
          }), /* @__PURE__ */ (0, r.jsx)("span", {
            className: C("flex size-6 items-center justify-center text-xs font-semibold", z && "rounded-md bg-primary text-primary-foreground shadow-[0_0_0_2px_hsl(var(--primary)/0.2)]", !z && E && "rounded-md bg-primary/10 text-primary ring-1 ring-primary/30", !z && !E && "text-secondary-foreground"),
            children: S(j, "d")
          })]
        }, j.toISOString());
      })]
    }), N ? /* @__PURE__ */ (0, r.jsx)(me, {
      events: p,
      startHour: e,
      snapInterval: a,
      onEventCreate: s,
      onEventDrag: o,
      onEventResize: i,
      children: M
    }) : M]
  });
}
tt.displayName = "WeekView";
function rt({ view: e, onEventClick: t, onMoreEventsClick: n, onEventCopy: s, onEventDelete: o, onEventEdit: i, onEventCreate: a, onEventDrag: l, onEventResize: d, startHour: f = 0, endHour: m = 24, maxEventsPerCell: p = 2, snapInterval: u = 15, autoScrollToNow: x = !0, initialScrollHour: g, currentTime: c, showCurrentTimeMarker: y = !0 }) {
  const b = Y(), v = e ?? b.view;
  let w = null;
  switch (v) {
    case "month":
      w = /* @__PURE__ */ (0, r.jsx)(et, {
        onEventClick: t,
        onMoreEventsClick: n,
        maxEventsPerCell: p
      });
      break;
    case "week":
      w = /* @__PURE__ */ (0, r.jsx)(tt, {
        startHour: f,
        endHour: m,
        onEventClick: t,
        onEventCreate: a,
        onEventDrag: l,
        onEventResize: d,
        snapInterval: u,
        autoScrollToNow: x,
        initialScrollHour: g,
        currentTime: c,
        showCurrentTimeMarker: y
      });
      break;
    case "day":
      w = /* @__PURE__ */ (0, r.jsx)(He, {
        startHour: f,
        endHour: m,
        onEventClick: t,
        onEventCopy: s,
        onEventDelete: o,
        onEventEdit: i,
        onEventCreate: a,
        onEventDrag: l,
        onEventResize: d,
        snapInterval: u,
        autoScrollToNow: x,
        initialScrollHour: g,
        currentTime: c,
        showCurrentTimeMarker: y
      });
      break;
  }
  return /* @__PURE__ */ (0, r.jsx)("section", {
    "data-slot": "calendar-content",
    "aria-label": `${v} calendar view`,
    className: "min-h-0",
    children: w
  });
}
rt.displayName = "CalendarContent";
function nt({ children: e, className: t }) {
  return /* @__PURE__ */ (0, r.jsx)("div", {
    "data-slot": "calendar-header",
    role: "toolbar",
    "aria-label": "Calendar controls",
    className: C("flex min-h-[116px] flex-col items-start gap-4 border-b border-border bg-background px-4 py-4 @[768px]:min-h-[120px] @[768px]:px-6 @[768px]:py-5", t),
    children: e
  });
}
nt.displayName = "CalendarHeader";
function Cr(e) {
  switch (e) {
    case "month":
      return "month";
    case "week":
      return "week";
    case "day":
      return "day";
  }
}
function at({ onOpenPicker: e, className: t }) {
  const { navigatePrev: n, navigateNext: s, goToToday: o, view: i } = Y(), a = Cr(i), l = `Previous ${a}`, d = `Next ${a}`;
  return /* @__PURE__ */ (0, r.jsxs)("div", {
    "data-slot": "calendar-navigation",
    className: C("flex items-center gap-2", t),
    children: [/* @__PURE__ */ (0, r.jsxs)("div", {
      className: "flex items-center overflow-hidden rounded-xl bg-secondary/60",
      children: [
        /* @__PURE__ */ (0, r.jsx)($, {
          appearance: "ghost",
          variant: "secondary",
          size: "icon-sm",
          shape: "rounded",
          className: "size-9 rounded-none",
          onClick: n,
          "aria-label": l,
          children: /* @__PURE__ */ (0, r.jsx)(_e, { className: "size-4" })
        }),
        e && /* @__PURE__ */ (0, r.jsx)($, {
          appearance: "ghost",
          variant: "secondary",
          size: "icon-sm",
          shape: "rounded",
          className: "size-9 rounded-none",
          onClick: e,
          "aria-label": "Open calendar picker",
          children: /* @__PURE__ */ (0, r.jsx)(Te, { className: "size-4" })
        }),
        /* @__PURE__ */ (0, r.jsx)($, {
          appearance: "ghost",
          variant: "secondary",
          size: "icon-sm",
          shape: "rounded",
          className: "size-9 rounded-none",
          onClick: s,
          "aria-label": d,
          children: /* @__PURE__ */ (0, r.jsx)(Se, { className: "size-4" })
        })
      ]
    }), /* @__PURE__ */ (0, r.jsx)($, {
      appearance: "soft",
      variant: "primary",
      size: "icon-sm",
      shape: "rounded",
      className: "size-9 rounded-xl border-transparent",
      onClick: o,
      "aria-label": "Go to today",
      children: /* @__PURE__ */ (0, r.jsx)(gt, { className: "size-4" })
    })]
  });
}
at.displayName = "CalendarNavigation";
function st({ value: e, onChange: t, placeholder: n = "Search events", className: s }) {
  function o(i) {
    t?.(i.target.value);
  }
  return /* @__PURE__ */ (0, r.jsx)("div", {
    "data-slot": "calendar-search",
    className: C("min-w-0 flex-1 @[768px]:max-w-80", s),
    children: /* @__PURE__ */ (0, r.jsx)(Ft, {
      size: "md",
      placeholder: n,
      value: e ?? "",
      onChange: o,
      startIcon: /* @__PURE__ */ (0, r.jsx)(Dt, { className: "size-4" }),
      "aria-label": "Search events"
    })
  });
}
st.displayName = "CalendarSearch";
function ot({ className: e }) {
  const { selectedDate: t } = Y(), n = h.useMemo(() => S(t, "MMMM d, yyyy"), [t]);
  return /* @__PURE__ */ (0, r.jsx)("h2", {
    "data-slot": "calendar-title",
    className: C("text-xl font-semibold leading-7 text-foreground", e),
    children: n
  });
}
ot.displayName = "CalendarTitle";
var se = [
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
], kr = Object.fromEntries(se.map((e) => [e.value, e.label]));
function it({ view: e, onViewChange: t, className: n }) {
  const s = Y(), o = e ?? s.view, i = t ?? s.onViewChange, a = se.find((l) => l.value === o)?.label ?? "Month";
  return /* @__PURE__ */ (0, r.jsxs)(Ot, {
    "data-slot": "calendar-view-switcher",
    value: o,
    onValueChange: (l) => i(l),
    items: kr,
    children: [/* @__PURE__ */ (0, r.jsx)($t, {
      "aria-label": "Calendar view",
      size: "sm",
      shape: "rounded",
      className: C("h-9 w-auto min-w-[72px] rounded-xl border-border bg-transparent px-3 text-sm font-medium text-foreground shadow-none backdrop-blur-[2px]", n),
      children: /* @__PURE__ */ (0, r.jsx)(At, { children: a })
    }), /* @__PURE__ */ (0, r.jsx)(Yt, {
      align: "start",
      sideOffset: 4,
      className: "min-w-[100px] rounded-xl border border-border p-1 shadow-sm",
      children: se.map((l) => /* @__PURE__ */ (0, r.jsx)(It, {
        value: l.value,
        className: "rounded-lg text-sm font-medium",
        children: l.label
      }, l.value))
    })]
  });
}
it.displayName = "CalendarViewSwitcher";
function lt({ events: e = [], selectedDate: t, onDateSelect: n, view: s, onViewChange: o, weekStartsOn: i = 1, className: a, children: l, onEventClick: d, onEventCopy: f, onEventDelete: m, onEventEdit: p, onEventCreate: u, onEventDrag: x, onEventResize: g, searchQuery: c, onSearchChange: y, onOpenPicker: b, onAddEvent: v, onExpand: w, onClose: k, snapInterval: N, autoScrollToNow: M, initialScrollHour: j, currentTime: E, showCurrentTimeMarker: z }) {
  const [T, L] = h.useState("month"), [K, I] = h.useState(/* @__PURE__ */ new Date()), [V, H] = h.useState(null), F = s ?? T, _ = t ?? K, P = h.useCallback((U) => {
    I(U), n?.(U);
  }, [n]), fe = h.useCallback((U) => {
    L(U), o?.(U);
  }, [o]), xe = h.useId(), he = h.useCallback((U) => {
    H(U);
  }, []), ge = h.useCallback(() => {
    H(null);
  }, []), be = h.useCallback(() => {
    switch (F) {
      case "month":
        P(ie(_, 1));
        break;
      case "week":
        P(yt(_, 1));
        break;
      case "day":
        P(q(_, 1));
        break;
    }
  }, [
    F,
    _,
    P
  ]), ve = h.useCallback(() => {
    switch (F) {
      case "month":
        P(Ae(_, 1));
        break;
      case "week":
        P(vt(_, 1));
        break;
      case "day":
        P(q(_, -1));
        break;
    }
  }, [
    F,
    _,
    P
  ]), ye = h.useCallback(() => {
    P(/* @__PURE__ */ new Date());
  }, [P]), dt = h.useMemo(() => ({
    events: e,
    selectedDate: _,
    view: F,
    weekStartsOn: i,
    idPrefix: xe,
    selectedEventId: V,
    selectEvent: he,
    clearSelectedEvent: ge,
    onDateSelect: P,
    onViewChange: fe,
    navigateNext: be,
    navigatePrev: ve,
    goToToday: ye
  }), [
    e,
    _,
    F,
    i,
    xe,
    V,
    he,
    ge,
    P,
    fe,
    be,
    ve,
    ye
  ]), ut = h.useMemo(() => {
    switch (F) {
      case "month":
        return S(_, "MMMM yyyy");
      case "week":
        return `Week of ${S(_, "MMMM d, yyyy")}`;
      case "day":
        return S(_, "EEEE, MMMM d, yyyy");
    }
  }, [F, _]), mt = h.Children.count(l) > 0;
  return /* @__PURE__ */ (0, r.jsx)(cr.Provider, {
    value: dt,
    children: /* @__PURE__ */ (0, r.jsxs)("section", {
      "data-slot": "calendar",
      "aria-label": "Calendar",
      className: C("@container w-full overflow-hidden border border-border-subtle bg-background", a),
      children: [/* @__PURE__ */ (0, r.jsx)("div", {
        className: "sr-only",
        "aria-live": "polite",
        role: "status",
        children: ut
      }), mt ? l : /* @__PURE__ */ (0, r.jsx)(Dr, {
        onEventClick: d,
        onEventCopy: f,
        onEventDelete: m,
        onEventEdit: p,
        onEventCreate: u,
        onEventDrag: x,
        onEventResize: g,
        searchQuery: c,
        onSearchChange: y,
        onOpenPicker: b,
        onAddEvent: v,
        onExpand: w,
        onClose: k,
        snapInterval: N,
        autoScrollToNow: M,
        initialScrollHour: j,
        currentTime: E,
        showCurrentTimeMarker: z
      })]
    })
  });
}
lt.displayName = "Calendar";
function Dr({ onEventClick: e, onEventCopy: t, onEventDelete: n, onEventEdit: s, onEventCreate: o, onEventDrag: i, onEventResize: a, searchQuery: l, onSearchChange: d, onOpenPicker: f, onAddEvent: m, onExpand: p, onClose: u, snapInterval: x, autoScrollToNow: g, initialScrollHour: c, currentTime: y, showCurrentTimeMarker: b }) {
  return /* @__PURE__ */ (0, r.jsxs)(r.Fragment, { children: [/* @__PURE__ */ (0, r.jsxs)(nt, { children: [/* @__PURE__ */ (0, r.jsxs)("div", {
    className: "flex w-full items-start justify-between gap-3",
    children: [/* @__PURE__ */ (0, r.jsx)(ot, {}), !!(p || u) && /* @__PURE__ */ (0, r.jsx)(ae, {
      onExpand: p,
      onClose: u,
      className: "shrink-0"
    })]
  }), /* @__PURE__ */ (0, r.jsxs)("div", {
    className: "flex w-full flex-col gap-3 @[768px]:flex-row @[768px]:items-center @[768px]:gap-9",
    children: [/* @__PURE__ */ (0, r.jsxs)("div", {
      className: "flex shrink-0 items-center gap-2.5",
      children: [/* @__PURE__ */ (0, r.jsx)(it, {}), /* @__PURE__ */ (0, r.jsx)(at, { onOpenPicker: f })]
    }), !!(d || m) && /* @__PURE__ */ (0, r.jsxs)("div", {
      className: "flex w-full min-w-0 items-center gap-3 @[768px]:ms-auto @[768px]:justify-end",
      children: [d && /* @__PURE__ */ (0, r.jsx)(st, {
        value: l,
        onChange: d
      }), m && /* @__PURE__ */ (0, r.jsx)(ae, {
        onAddEvent: m,
        className: "shrink-0"
      })]
    })]
  })] }), /* @__PURE__ */ (0, r.jsx)(rt, {
    onEventClick: e,
    onEventCopy: t,
    onEventDelete: n,
    onEventEdit: s,
    onEventCreate: o,
    onEventDrag: i,
    onEventResize: a,
    snapInterval: x,
    autoScrollToNow: g,
    initialScrollHour: c,
    currentTime: y,
    showCurrentTimeMarker: b
  })] });
}
var Tr = xt(), Z = {}, ct = class extends HTMLElement {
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
    for (const n of Array.from(this.childNodes))
      n.nodeType === Node.TEXT_NODE && !n.textContent?.trim() || e.push(n);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((n) => this._childrenContainer.appendChild(n)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = (0, Tr.createRoot)(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, n) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(Z).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const n = Z[e] || "string";
    this._props[e] = zt(t, n), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), n = Z[e] || "string";
    return Ne(this.getAttribute(t), n);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [n, s] of Object.entries(Z)) if (n in this._props) e[n] = this._props[n];
    else {
      const o = n.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[n] = Ne(this.getAttribute(o), s);
    }
    const t = h.createElement(lt, {
      ...e,
      _hostElement: this
    }, h.createElement("span", {
      ref: (n) => {
        n && this._childrenContainer && n.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(t);
  }
};
for (const e of Object.keys(Z)) Object.defineProperty(ct.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-calendar") && customElements.define("hf-calendar", ct);
export {
  ct as CalendarWC,
  ct as default
};

//# sourceMappingURL=hf-calendar.js.map