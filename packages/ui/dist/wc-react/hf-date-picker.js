import { r as ht } from "./rolldown-runtime.js";
import { t as mt } from "./calendar.js";
import { t as ct } from "./chevron-left.js";
import { t as lt } from "./chevron-right.js";
import { t as cr } from "./clock.js";
import { t as we } from "./Button.js";
import { c as lr, f as B, s as Yt } from "./_shared.js";
import { t as K } from "./format.js";
import { n as $e, r as je, t as qe } from "./popover.js";
import * as I from "react";
import h, { createContext as ur, useCallback as L, useContext as dr, useEffect as fr, useLayoutEffect as hr, useMemo as Ae, useRef as He, useState as ut } from "react";
import { createRoot as mr } from "react-dom/client";
import { jsx as k, jsxs as q } from "react/jsx-runtime";
function yr(e, t, n = "long") {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    timeZone: e,
    timeZoneName: n
  }).format(t).split(/\s/g).slice(2).join(" ");
}
var gr = {}, Ne = {};
function ge(e, t) {
  try {
    const n = (gr[e] ||= new Intl.DateTimeFormat("en-US", {
      timeZone: e,
      timeZoneName: "longOffset"
    }).format)(t).split("GMT")[1];
    return n in Ne ? Ne[n] : Et(n, n.split(":"));
  } catch {
    if (e in Ne) return Ne[e];
    const n = e?.match(pr);
    return n ? Et(e, n.slice(1)) : NaN;
  }
}
var pr = /([+-]\d\d):?(\d\d)?/;
function Et(e, t) {
  const n = +(t[0] || 0), r = +(t[1] || 0), o = +(t[2] || 0) / 60;
  return Ne[e] = n * 60 + r > 0 ? n * 60 + r + o : n * 60 - r - o;
}
var xe = class Se extends Date {
  constructor(...t) {
    super(), t.length > 1 && typeof t[t.length - 1] == "string" && (this.timeZone = t.pop()), this.internal = /* @__PURE__ */ new Date(), isNaN(ge(this.timeZone, this)) ? this.setTime(NaN) : t.length ? typeof t[0] == "number" && (t.length === 1 || t.length === 2 && typeof t[1] != "number") ? this.setTime(t[0]) : typeof t[0] == "string" ? this.setTime(+new Date(t[0])) : t[0] instanceof Date ? this.setTime(+t[0]) : (this.setTime(+new Date(...t)), Ut(this, NaN), dt(this)) : this.setTime(Date.now());
  }
  static tz(t, ...n) {
    return n.length ? new Se(...n, t) : new Se(Date.now(), t);
  }
  withTimeZone(t) {
    return new Se(+this, t);
  }
  getTimezoneOffset() {
    const t = -ge(this.timeZone, this);
    return t > 0 ? Math.floor(t) : Math.ceil(t);
  }
  setTime(t) {
    return Date.prototype.setTime.apply(this, arguments), dt(this), +this;
  }
  [/* @__PURE__ */ Symbol.for("constructDateFrom")](t) {
    return new Se(+new Date(t), this.timeZone);
  }
}, Pt = /^(get|set)(?!UTC)/;
Object.getOwnPropertyNames(Date.prototype).forEach((e) => {
  if (!Pt.test(e)) return;
  const t = e.replace(Pt, "$1UTC");
  xe.prototype[t] && (e.startsWith("get") ? xe.prototype[e] = function() {
    return this.internal[t]();
  } : (xe.prototype[e] = function() {
    return Date.prototype[t].apply(this.internal, arguments), br(this), +this;
  }, xe.prototype[t] = function() {
    return Date.prototype[t].apply(this, arguments), dt(this), +this;
  }));
});
function dt(e) {
  e.internal.setTime(+e), e.internal.setUTCSeconds(e.internal.getUTCSeconds() - Math.round(-ge(e.timeZone, e) * 60));
}
function br(e) {
  Date.prototype.setFullYear.call(e, e.internal.getUTCFullYear(), e.internal.getUTCMonth(), e.internal.getUTCDate()), Date.prototype.setHours.call(e, e.internal.getUTCHours(), e.internal.getUTCMinutes(), e.internal.getUTCSeconds(), e.internal.getUTCMilliseconds()), Ut(e);
}
function Ut(e) {
  const t = ge(e.timeZone, e), n = t > 0 ? Math.floor(t) : Math.ceil(t), r = /* @__PURE__ */ new Date(+e);
  r.setUTCHours(r.getUTCHours() - 1);
  const o = -(/* @__PURE__ */ new Date(+e)).getTimezoneOffset(), a = o - -(/* @__PURE__ */ new Date(+r)).getTimezoneOffset(), s = Date.prototype.getHours.apply(e) !== e.internal.getUTCHours();
  a && s && e.internal.setUTCMinutes(e.internal.getUTCMinutes() + a);
  const i = o - n;
  i && Date.prototype.setUTCMinutes.call(e, Date.prototype.getUTCMinutes.call(e) + i);
  const c = /* @__PURE__ */ new Date(+e);
  c.setUTCSeconds(0);
  const l = o > 0 ? c.getSeconds() : (c.getSeconds() - 60) % 60, d = Math.round(-(ge(e.timeZone, e) * 60)) % 60;
  (d || l) && (e.internal.setUTCSeconds(e.internal.getUTCSeconds() + d), Date.prototype.setUTCSeconds.call(e, Date.prototype.getUTCSeconds.call(e) + d + l));
  const u = ge(e.timeZone, e), b = u > 0 ? Math.floor(u) : Math.ceil(u), m = -(/* @__PURE__ */ new Date(+e)).getTimezoneOffset() - b, g = b !== n, v = m - i;
  if (g && v) {
    Date.prototype.setUTCMinutes.call(e, Date.prototype.getUTCMinutes.call(e) + v);
    const p = ge(e.timeZone, e), x = b - (p > 0 ? Math.floor(p) : Math.ceil(p));
    x && (e.internal.setUTCMinutes(e.internal.getUTCMinutes() + x), Date.prototype.setUTCMinutes.call(e, Date.prototype.getUTCMinutes.call(e) + x));
  }
}
var ee = class We extends xe {
  static tz(t, ...n) {
    return n.length ? new We(...n, t) : new We(Date.now(), t);
  }
  toISOString() {
    const [t, n, r] = this.tzComponents(), o = `${t}${n}:${r}`;
    return this.internal.toISOString().slice(0, -1) + o;
  }
  toString() {
    return `${this.toDateString()} ${this.toTimeString()}`;
  }
  toDateString() {
    const [t, n, r, o] = this.internal.toUTCString().split(" ");
    return `${t?.slice(0, -1)} ${r} ${n} ${o}`;
  }
  toTimeString() {
    const t = this.internal.toUTCString().split(" ")[4], [n, r, o] = this.tzComponents();
    return `${t} GMT${n}${r}${o} (${yr(this.timeZone, this)})`;
  }
  toLocaleString(t, n) {
    return Date.prototype.toLocaleString.call(this, t, {
      ...n,
      timeZone: n?.timeZone || this.timeZone
    });
  }
  toLocaleDateString(t, n) {
    return Date.prototype.toLocaleDateString.call(this, t, {
      ...n,
      timeZone: n?.timeZone || this.timeZone
    });
  }
  toLocaleTimeString(t, n) {
    return Date.prototype.toLocaleTimeString.call(this, t, {
      ...n,
      timeZone: n?.timeZone || this.timeZone
    });
  }
  tzComponents() {
    const t = this.getTimezoneOffset();
    return [
      t > 0 ? "-" : "+",
      String(Math.floor(Math.abs(t) / 60)).padStart(2, "0"),
      String(Math.abs(t) % 60).padStart(2, "0")
    ];
  }
  withTimeZone(t) {
    return new We(+this, t);
  }
  [/* @__PURE__ */ Symbol.for("constructDateFrom")](t) {
    return new We(+new Date(t), this.timeZone);
  }
}, vr = 365.2425, wr = Math.pow(10, 8) * 24 * 60 * 60 * 1e3, Ys = -wr, Qt = 6048e5, Mr = 864e5, Dr = 3600, Kt = Dr * 24, Es = Kt * 7, kr = Kt * vr, Or = kr / 12, Ps = Or * 3, Ft = /* @__PURE__ */ Symbol.for("constructDateFrom");
function R(e, t) {
  return typeof e == "function" ? e(t) : e && typeof e == "object" && Ft in e ? e[Ft](t) : e instanceof Date ? new e.constructor(t) : new Date(t);
}
function E(e, t) {
  return R(t || e, e);
}
function Xt(e, t, n) {
  const r = E(e, n?.in);
  return isNaN(t) ? R(n?.in || e, NaN) : (t && r.setDate(r.getDate() + t), r);
}
function Jt(e, t, n) {
  const r = E(e, n?.in);
  if (isNaN(t)) return R(n?.in || e, NaN);
  if (!t) return r;
  const o = r.getDate(), a = R(n?.in || e, r.getTime());
  return a.setMonth(r.getMonth() + t + 1, 0), o >= a.getDate() ? a : (r.setFullYear(a.getFullYear(), a.getMonth(), o), r);
}
var Nr = {};
function Pe() {
  return Nr;
}
function Me(e, t) {
  const n = Pe(), r = t?.weekStartsOn ?? t?.locale?.options?.weekStartsOn ?? n.weekStartsOn ?? n.locale?.options?.weekStartsOn ?? 0, o = E(e, t?.in), a = o.getDay(), s = (a < r ? 7 : 0) + a - r;
  return o.setDate(o.getDate() - s), o.setHours(0, 0, 0, 0), o;
}
function Ye(e, t) {
  return Me(e, {
    ...t,
    weekStartsOn: 1
  });
}
function Lt(e, t) {
  const n = E(e, t?.in), r = n.getFullYear(), o = R(n, 0);
  o.setFullYear(r + 1, 0, 4), o.setHours(0, 0, 0, 0);
  const a = Ye(o), s = R(n, 0);
  s.setFullYear(r, 0, 4), s.setHours(0, 0, 0, 0);
  const i = Ye(s);
  return n.getTime() >= a.getTime() ? r + 1 : n.getTime() >= i.getTime() ? r : r - 1;
}
function Bt(e) {
  const t = E(e), n = new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate(), t.getHours(), t.getMinutes(), t.getSeconds(), t.getMilliseconds()));
  return n.setUTCFullYear(t.getFullYear()), +e - +n;
}
function De(e, ...t) {
  const n = R.bind(null, e || t.find((r) => typeof r == "object"));
  return t.map(n);
}
function Ee(e, t) {
  const n = E(e, t?.in);
  return n.setHours(0, 0, 0, 0), n;
}
function yt(e, t, n) {
  const [r, o] = De(n?.in, e, t), a = Ee(r), s = Ee(o), i = +a - Bt(a), c = +s - Bt(s);
  return Math.round((i - c) / Mr);
}
function xr(e, t) {
  const n = Lt(e, t), r = R(t?.in || e, 0);
  return r.setFullYear(n, 0, 4), r.setHours(0, 0, 0, 0), Ye(r);
}
function Sr(e, t, n) {
  return Xt(e, t * 7, n);
}
function Wr(e, t, n) {
  return Jt(e, t * 12, n);
}
function Cr(e, t) {
  let n, r = t?.in;
  return e.forEach((o) => {
    !r && typeof o == "object" && (r = R.bind(null, o));
    const a = E(o, r);
    (!n || n < a || isNaN(+a)) && (n = a);
  }), R(r, n || NaN);
}
function Tr(e, t) {
  let n, r = t?.in;
  return e.forEach((o) => {
    !r && typeof o == "object" && (r = R.bind(null, o));
    const a = E(o, r);
    (!n || n > a || isNaN(+a)) && (n = a);
  }), R(r, n || NaN);
}
function _r(e, t, n) {
  const [r, o] = De(n?.in, e, t);
  return +Ee(r) == +Ee(o);
}
function en(e) {
  return e instanceof Date || typeof e == "object" && Object.prototype.toString.call(e) === "[object Date]";
}
function Yr(e) {
  return !(!en(e) && typeof e != "number" || isNaN(+E(e)));
}
function tn(e, t, n) {
  const [r, o] = De(n?.in, e, t), a = r.getFullYear() - o.getFullYear(), s = r.getMonth() - o.getMonth();
  return a * 12 + s;
}
function Er(e, t) {
  const n = E(e, t?.in), r = n.getMonth();
  return n.setFullYear(n.getFullYear(), r + 1, 0), n.setHours(23, 59, 59, 999), n;
}
function nn(e, t) {
  const [n, r] = De(e, t.start, t.end);
  return {
    start: n,
    end: r
  };
}
function Pr(e, t) {
  const { start: n, end: r } = nn(t?.in, e);
  let o = +n > +r;
  const a = o ? +n : +r, s = o ? r : n;
  s.setHours(0, 0, 0, 0), s.setDate(1);
  let i = t?.step ?? 1;
  if (!i) return [];
  i < 0 && (i = -i, o = !o);
  const c = [];
  for (; +s <= a; )
    c.push(R(n, s)), s.setMonth(s.getMonth() + i);
  return o ? c.reverse() : c;
}
function Fr(e, t) {
  const n = E(e, t?.in);
  return n.setDate(1), n.setHours(0, 0, 0, 0), n;
}
function Br(e, t) {
  const n = E(e, t?.in), r = n.getFullYear();
  return n.setFullYear(r + 1, 0, 0), n.setHours(23, 59, 59, 999), n;
}
function rn(e, t) {
  const n = E(e, t?.in);
  return n.setFullYear(n.getFullYear(), 0, 1), n.setHours(0, 0, 0, 0), n;
}
function Ir(e, t) {
  const { start: n, end: r } = nn(t?.in, e);
  let o = +n > +r;
  const a = o ? +n : +r, s = o ? r : n;
  s.setHours(0, 0, 0, 0), s.setMonth(0, 1);
  let i = t?.step ?? 1;
  if (!i) return [];
  i < 0 && (i = -i, o = !o);
  const c = [];
  for (; +s <= a; )
    c.push(R(n, s)), s.setFullYear(s.getFullYear() + i);
  return o ? c.reverse() : c;
}
function on(e, t) {
  const n = Pe(), r = t?.weekStartsOn ?? t?.locale?.options?.weekStartsOn ?? n.weekStartsOn ?? n.locale?.options?.weekStartsOn ?? 0, o = E(e, t?.in), a = o.getDay(), s = (a < r ? -7 : 0) + 6 - (a - r);
  return o.setDate(o.getDate() + s), o.setHours(23, 59, 59, 999), o;
}
function Ar(e, t) {
  return on(e, {
    ...t,
    weekStartsOn: 1
  });
}
var Hr = {
  lessThanXSeconds: {
    one: "less than a second",
    other: "less than {{count}} seconds"
  },
  xSeconds: {
    one: "1 second",
    other: "{{count}} seconds"
  },
  halfAMinute: "half a minute",
  lessThanXMinutes: {
    one: "less than a minute",
    other: "less than {{count}} minutes"
  },
  xMinutes: {
    one: "1 minute",
    other: "{{count}} minutes"
  },
  aboutXHours: {
    one: "about 1 hour",
    other: "about {{count}} hours"
  },
  xHours: {
    one: "1 hour",
    other: "{{count}} hours"
  },
  xDays: {
    one: "1 day",
    other: "{{count}} days"
  },
  aboutXWeeks: {
    one: "about 1 week",
    other: "about {{count}} weeks"
  },
  xWeeks: {
    one: "1 week",
    other: "{{count}} weeks"
  },
  aboutXMonths: {
    one: "about 1 month",
    other: "about {{count}} months"
  },
  xMonths: {
    one: "1 month",
    other: "{{count}} months"
  },
  aboutXYears: {
    one: "about 1 year",
    other: "about {{count}} years"
  },
  xYears: {
    one: "1 year",
    other: "{{count}} years"
  },
  overXYears: {
    one: "over 1 year",
    other: "over {{count}} years"
  },
  almostXYears: {
    one: "almost 1 year",
    other: "almost {{count}} years"
  }
}, $r = (e, t, n) => {
  let r;
  const o = Hr[e];
  return typeof o == "string" ? r = o : t === 1 ? r = o.one : r = o.other.replace("{{count}}", t.toString()), n?.addSuffix ? n.comparison && n.comparison > 0 ? "in " + r : r + " ago" : r;
};
function nt(e) {
  return (t = {}) => {
    const n = t.width ? String(t.width) : e.defaultWidth;
    return e.formats[n] || e.formats[e.defaultWidth];
  };
}
var jr = {
  full: "EEEE, MMMM do, y",
  long: "MMMM do, y",
  medium: "MMM d, y",
  short: "MM/dd/yyyy"
}, qr = {
  full: "h:mm:ss a zzzz",
  long: "h:mm:ss a z",
  medium: "h:mm:ss a",
  short: "h:mm a"
}, Rr = {
  full: "{{date}} 'at' {{time}}",
  long: "{{date}} 'at' {{time}}",
  medium: "{{date}}, {{time}}",
  short: "{{date}}, {{time}}"
}, zr = {
  date: nt({
    formats: jr,
    defaultWidth: "full"
  }),
  time: nt({
    formats: qr,
    defaultWidth: "full"
  }),
  dateTime: nt({
    formats: Rr,
    defaultWidth: "full"
  })
}, Gr = {
  lastWeek: "'last' eeee 'at' p",
  yesterday: "'yesterday at' p",
  today: "'today at' p",
  tomorrow: "'tomorrow at' p",
  nextWeek: "eeee 'at' p",
  other: "P"
}, Zr = (e, t, n, r) => Gr[e];
function ke(e) {
  return (t, n) => {
    const r = n?.context ? String(n.context) : "standalone";
    let o;
    if (r === "formatting" && e.formattingValues) {
      const s = e.defaultFormattingWidth || e.defaultWidth, i = n?.width ? String(n.width) : s;
      o = e.formattingValues[i] || e.formattingValues[s];
    } else {
      const s = e.defaultWidth, i = n?.width ? String(n.width) : e.defaultWidth;
      o = e.values[i] || e.values[s];
    }
    const a = e.argumentCallback ? e.argumentCallback(t) : t;
    return o[a];
  };
}
var Vr = {
  narrow: ["B", "A"],
  abbreviated: ["BC", "AD"],
  wide: ["Before Christ", "Anno Domini"]
}, Ur = {
  narrow: [
    "1",
    "2",
    "3",
    "4"
  ],
  abbreviated: [
    "Q1",
    "Q2",
    "Q3",
    "Q4"
  ],
  wide: [
    "1st quarter",
    "2nd quarter",
    "3rd quarter",
    "4th quarter"
  ]
}, Qr = {
  narrow: [
    "J",
    "F",
    "M",
    "A",
    "M",
    "J",
    "J",
    "A",
    "S",
    "O",
    "N",
    "D"
  ],
  abbreviated: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec"
  ],
  wide: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ]
}, Kr = {
  narrow: [
    "S",
    "M",
    "T",
    "W",
    "T",
    "F",
    "S"
  ],
  short: [
    "Su",
    "Mo",
    "Tu",
    "We",
    "Th",
    "Fr",
    "Sa"
  ],
  abbreviated: [
    "Sun",
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat"
  ],
  wide: [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
  ]
}, Xr = {
  narrow: {
    am: "a",
    pm: "p",
    midnight: "mi",
    noon: "n",
    morning: "morning",
    afternoon: "afternoon",
    evening: "evening",
    night: "night"
  },
  abbreviated: {
    am: "AM",
    pm: "PM",
    midnight: "midnight",
    noon: "noon",
    morning: "morning",
    afternoon: "afternoon",
    evening: "evening",
    night: "night"
  },
  wide: {
    am: "a.m.",
    pm: "p.m.",
    midnight: "midnight",
    noon: "noon",
    morning: "morning",
    afternoon: "afternoon",
    evening: "evening",
    night: "night"
  }
}, Jr = {
  narrow: {
    am: "a",
    pm: "p",
    midnight: "mi",
    noon: "n",
    morning: "in the morning",
    afternoon: "in the afternoon",
    evening: "in the evening",
    night: "at night"
  },
  abbreviated: {
    am: "AM",
    pm: "PM",
    midnight: "midnight",
    noon: "noon",
    morning: "in the morning",
    afternoon: "in the afternoon",
    evening: "in the evening",
    night: "at night"
  },
  wide: {
    am: "a.m.",
    pm: "p.m.",
    midnight: "midnight",
    noon: "noon",
    morning: "in the morning",
    afternoon: "in the afternoon",
    evening: "in the evening",
    night: "at night"
  }
}, Lr = (e, t) => {
  const n = Number(e), r = n % 100;
  if (r > 20 || r < 10) switch (r % 10) {
    case 1:
      return n + "st";
    case 2:
      return n + "nd";
    case 3:
      return n + "rd";
  }
  return n + "th";
}, eo = {
  ordinalNumber: Lr,
  era: ke({
    values: Vr,
    defaultWidth: "wide"
  }),
  quarter: ke({
    values: Ur,
    defaultWidth: "wide",
    argumentCallback: (e) => e - 1
  }),
  month: ke({
    values: Qr,
    defaultWidth: "wide"
  }),
  day: ke({
    values: Kr,
    defaultWidth: "wide"
  }),
  dayPeriod: ke({
    values: Xr,
    defaultWidth: "wide",
    formattingValues: Jr,
    defaultFormattingWidth: "wide"
  })
};
function Oe(e) {
  return (t, n = {}) => {
    const r = n.width, o = r && e.matchPatterns[r] || e.matchPatterns[e.defaultMatchWidth], a = t.match(o);
    if (!a) return null;
    const s = a[0], i = r && e.parsePatterns[r] || e.parsePatterns[e.defaultParseWidth], c = Array.isArray(i) ? no(i, (u) => u.test(s)) : to(i, (u) => u.test(s));
    let l;
    l = e.valueCallback ? e.valueCallback(c) : c, l = n.valueCallback ? n.valueCallback(l) : l;
    const d = t.slice(s.length);
    return {
      value: l,
      rest: d
    };
  };
}
function to(e, t) {
  for (const n in e) if (Object.prototype.hasOwnProperty.call(e, n) && t(e[n])) return n;
}
function no(e, t) {
  for (let n = 0; n < e.length; n++) if (t(e[n])) return n;
}
function ro(e) {
  return (t, n = {}) => {
    const r = t.match(e.matchPattern);
    if (!r) return null;
    const o = r[0], a = t.match(e.parsePattern);
    if (!a) return null;
    let s = e.valueCallback ? e.valueCallback(a[0]) : a[0];
    s = n.valueCallback ? n.valueCallback(s) : s;
    const i = t.slice(o.length);
    return {
      value: s,
      rest: i
    };
  };
}
var oo = /^(\d+)(th|st|nd|rd)?/i, ao = /\d+/i, so = {
  narrow: /^(b|a)/i,
  abbreviated: /^(b\.?\s?c\.?|b\.?\s?c\.?\s?e\.?|a\.?\s?d\.?|c\.?\s?e\.?)/i,
  wide: /^(before christ|before common era|anno domini|common era)/i
}, io = { any: [/^b/i, /^(a|c)/i] }, co = {
  narrow: /^[1234]/i,
  abbreviated: /^q[1234]/i,
  wide: /^[1234](th|st|nd|rd)? quarter/i
}, lo = { any: [
  /1/i,
  /2/i,
  /3/i,
  /4/i
] }, uo = {
  narrow: /^[jfmasond]/i,
  abbreviated: /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i,
  wide: /^(january|february|march|april|may|june|july|august|september|october|november|december)/i
}, fo = {
  narrow: [
    /^j/i,
    /^f/i,
    /^m/i,
    /^a/i,
    /^m/i,
    /^j/i,
    /^j/i,
    /^a/i,
    /^s/i,
    /^o/i,
    /^n/i,
    /^d/i
  ],
  any: [
    /^ja/i,
    /^f/i,
    /^mar/i,
    /^ap/i,
    /^may/i,
    /^jun/i,
    /^jul/i,
    /^au/i,
    /^s/i,
    /^o/i,
    /^n/i,
    /^d/i
  ]
}, ho = {
  narrow: /^[smtwf]/i,
  short: /^(su|mo|tu|we|th|fr|sa)/i,
  abbreviated: /^(sun|mon|tue|wed|thu|fri|sat)/i,
  wide: /^(sunday|monday|tuesday|wednesday|thursday|friday|saturday)/i
}, mo = {
  narrow: [
    /^s/i,
    /^m/i,
    /^t/i,
    /^w/i,
    /^t/i,
    /^f/i,
    /^s/i
  ],
  any: [
    /^su/i,
    /^m/i,
    /^tu/i,
    /^w/i,
    /^th/i,
    /^f/i,
    /^sa/i
  ]
}, yo = {
  narrow: /^(a|p|mi|n|(in the|at) (morning|afternoon|evening|night))/i,
  any: /^([ap]\.?\s?m\.?|midnight|noon|(in the|at) (morning|afternoon|evening|night))/i
}, go = { any: {
  am: /^a/i,
  pm: /^p/i,
  midnight: /^mi/i,
  noon: /^no/i,
  morning: /morning/i,
  afternoon: /afternoon/i,
  evening: /evening/i,
  night: /night/i
} }, po = {
  ordinalNumber: ro({
    matchPattern: oo,
    parsePattern: ao,
    valueCallback: (e) => parseInt(e, 10)
  }),
  era: Oe({
    matchPatterns: so,
    defaultMatchWidth: "wide",
    parsePatterns: io,
    defaultParseWidth: "any"
  }),
  quarter: Oe({
    matchPatterns: co,
    defaultMatchWidth: "wide",
    parsePatterns: lo,
    defaultParseWidth: "any",
    valueCallback: (e) => e + 1
  }),
  month: Oe({
    matchPatterns: uo,
    defaultMatchWidth: "wide",
    parsePatterns: fo,
    defaultParseWidth: "any"
  }),
  day: Oe({
    matchPatterns: ho,
    defaultMatchWidth: "wide",
    parsePatterns: mo,
    defaultParseWidth: "any"
  }),
  dayPeriod: Oe({
    matchPatterns: yo,
    defaultMatchWidth: "any",
    parsePatterns: go,
    defaultParseWidth: "any"
  })
}, ve = {
  code: "en-US",
  formatDistance: $r,
  formatLong: zr,
  formatRelative: Zr,
  localize: eo,
  match: po,
  options: {
    weekStartsOn: 0,
    firstWeekContainsDate: 1
  }
};
function bo(e, t) {
  const n = E(e, t?.in);
  return yt(n, rn(n)) + 1;
}
function gt(e, t) {
  const n = E(e, t?.in), r = +Ye(n) - +xr(n);
  return Math.round(r / Qt) + 1;
}
function an(e, t) {
  const n = E(e, t?.in), r = n.getFullYear(), o = Pe(), a = t?.firstWeekContainsDate ?? t?.locale?.options?.firstWeekContainsDate ?? o.firstWeekContainsDate ?? o.locale?.options?.firstWeekContainsDate ?? 1, s = R(t?.in || e, 0);
  s.setFullYear(r + 1, 0, a), s.setHours(0, 0, 0, 0);
  const i = Me(s, t), c = R(t?.in || e, 0);
  c.setFullYear(r, 0, a), c.setHours(0, 0, 0, 0);
  const l = Me(c, t);
  return +n >= +i ? r + 1 : +n >= +l ? r : r - 1;
}
function vo(e, t) {
  const n = Pe(), r = t?.firstWeekContainsDate ?? t?.locale?.options?.firstWeekContainsDate ?? n.firstWeekContainsDate ?? n.locale?.options?.firstWeekContainsDate ?? 1, o = an(e, t), a = R(t?.in || e, 0);
  return a.setFullYear(o, 0, r), a.setHours(0, 0, 0, 0), Me(a, t);
}
function pt(e, t) {
  const n = E(e, t?.in), r = +Me(n, t) - +vo(n, t);
  return Math.round(r / Qt) + 1;
}
function Y(e, t) {
  return (e < 0 ? "-" : "") + Math.abs(e).toString().padStart(t, "0");
}
var me = {
  y(e, t) {
    const n = e.getFullYear(), r = n > 0 ? n : 1 - n;
    return Y(t === "yy" ? r % 100 : r, t.length);
  },
  M(e, t) {
    const n = e.getMonth();
    return t === "M" ? String(n + 1) : Y(n + 1, 2);
  },
  d(e, t) {
    return Y(e.getDate(), t.length);
  },
  a(e, t) {
    const n = e.getHours() / 12 >= 1 ? "pm" : "am";
    switch (t) {
      case "a":
      case "aa":
        return n.toUpperCase();
      case "aaa":
        return n;
      case "aaaaa":
        return n[0];
      default:
        return n === "am" ? "a.m." : "p.m.";
    }
  },
  h(e, t) {
    return Y(e.getHours() % 12 || 12, t.length);
  },
  H(e, t) {
    return Y(e.getHours(), t.length);
  },
  m(e, t) {
    return Y(e.getMinutes(), t.length);
  },
  s(e, t) {
    return Y(e.getSeconds(), t.length);
  },
  S(e, t) {
    const n = t.length, r = e.getMilliseconds();
    return Y(Math.trunc(r * Math.pow(10, n - 3)), t.length);
  }
}, pe = {
  am: "am",
  pm: "pm",
  midnight: "midnight",
  noon: "noon",
  morning: "morning",
  afternoon: "afternoon",
  evening: "evening",
  night: "night"
}, It = {
  G: function(e, t, n) {
    const r = e.getFullYear() > 0 ? 1 : 0;
    switch (t) {
      case "G":
      case "GG":
      case "GGG":
        return n.era(r, { width: "abbreviated" });
      case "GGGGG":
        return n.era(r, { width: "narrow" });
      default:
        return n.era(r, { width: "wide" });
    }
  },
  y: function(e, t, n) {
    if (t === "yo") {
      const r = e.getFullYear(), o = r > 0 ? r : 1 - r;
      return n.ordinalNumber(o, { unit: "year" });
    }
    return me.y(e, t);
  },
  Y: function(e, t, n, r) {
    const o = an(e, r), a = o > 0 ? o : 1 - o;
    return t === "YY" ? Y(a % 100, 2) : t === "Yo" ? n.ordinalNumber(a, { unit: "year" }) : Y(a, t.length);
  },
  R: function(e, t) {
    return Y(Lt(e), t.length);
  },
  u: function(e, t) {
    return Y(e.getFullYear(), t.length);
  },
  Q: function(e, t, n) {
    const r = Math.ceil((e.getMonth() + 1) / 3);
    switch (t) {
      case "Q":
        return String(r);
      case "QQ":
        return Y(r, 2);
      case "Qo":
        return n.ordinalNumber(r, { unit: "quarter" });
      case "QQQ":
        return n.quarter(r, {
          width: "abbreviated",
          context: "formatting"
        });
      case "QQQQQ":
        return n.quarter(r, {
          width: "narrow",
          context: "formatting"
        });
      default:
        return n.quarter(r, {
          width: "wide",
          context: "formatting"
        });
    }
  },
  q: function(e, t, n) {
    const r = Math.ceil((e.getMonth() + 1) / 3);
    switch (t) {
      case "q":
        return String(r);
      case "qq":
        return Y(r, 2);
      case "qo":
        return n.ordinalNumber(r, { unit: "quarter" });
      case "qqq":
        return n.quarter(r, {
          width: "abbreviated",
          context: "standalone"
        });
      case "qqqqq":
        return n.quarter(r, {
          width: "narrow",
          context: "standalone"
        });
      default:
        return n.quarter(r, {
          width: "wide",
          context: "standalone"
        });
    }
  },
  M: function(e, t, n) {
    const r = e.getMonth();
    switch (t) {
      case "M":
      case "MM":
        return me.M(e, t);
      case "Mo":
        return n.ordinalNumber(r + 1, { unit: "month" });
      case "MMM":
        return n.month(r, {
          width: "abbreviated",
          context: "formatting"
        });
      case "MMMMM":
        return n.month(r, {
          width: "narrow",
          context: "formatting"
        });
      default:
        return n.month(r, {
          width: "wide",
          context: "formatting"
        });
    }
  },
  L: function(e, t, n) {
    const r = e.getMonth();
    switch (t) {
      case "L":
        return String(r + 1);
      case "LL":
        return Y(r + 1, 2);
      case "Lo":
        return n.ordinalNumber(r + 1, { unit: "month" });
      case "LLL":
        return n.month(r, {
          width: "abbreviated",
          context: "standalone"
        });
      case "LLLLL":
        return n.month(r, {
          width: "narrow",
          context: "standalone"
        });
      default:
        return n.month(r, {
          width: "wide",
          context: "standalone"
        });
    }
  },
  w: function(e, t, n, r) {
    const o = pt(e, r);
    return t === "wo" ? n.ordinalNumber(o, { unit: "week" }) : Y(o, t.length);
  },
  I: function(e, t, n) {
    const r = gt(e);
    return t === "Io" ? n.ordinalNumber(r, { unit: "week" }) : Y(r, t.length);
  },
  d: function(e, t, n) {
    return t === "do" ? n.ordinalNumber(e.getDate(), { unit: "date" }) : me.d(e, t);
  },
  D: function(e, t, n) {
    const r = bo(e);
    return t === "Do" ? n.ordinalNumber(r, { unit: "dayOfYear" }) : Y(r, t.length);
  },
  E: function(e, t, n) {
    const r = e.getDay();
    switch (t) {
      case "E":
      case "EE":
      case "EEE":
        return n.day(r, {
          width: "abbreviated",
          context: "formatting"
        });
      case "EEEEE":
        return n.day(r, {
          width: "narrow",
          context: "formatting"
        });
      case "EEEEEE":
        return n.day(r, {
          width: "short",
          context: "formatting"
        });
      default:
        return n.day(r, {
          width: "wide",
          context: "formatting"
        });
    }
  },
  e: function(e, t, n, r) {
    const o = e.getDay(), a = (o - r.weekStartsOn + 8) % 7 || 7;
    switch (t) {
      case "e":
        return String(a);
      case "ee":
        return Y(a, 2);
      case "eo":
        return n.ordinalNumber(a, { unit: "day" });
      case "eee":
        return n.day(o, {
          width: "abbreviated",
          context: "formatting"
        });
      case "eeeee":
        return n.day(o, {
          width: "narrow",
          context: "formatting"
        });
      case "eeeeee":
        return n.day(o, {
          width: "short",
          context: "formatting"
        });
      default:
        return n.day(o, {
          width: "wide",
          context: "formatting"
        });
    }
  },
  c: function(e, t, n, r) {
    const o = e.getDay(), a = (o - r.weekStartsOn + 8) % 7 || 7;
    switch (t) {
      case "c":
        return String(a);
      case "cc":
        return Y(a, t.length);
      case "co":
        return n.ordinalNumber(a, { unit: "day" });
      case "ccc":
        return n.day(o, {
          width: "abbreviated",
          context: "standalone"
        });
      case "ccccc":
        return n.day(o, {
          width: "narrow",
          context: "standalone"
        });
      case "cccccc":
        return n.day(o, {
          width: "short",
          context: "standalone"
        });
      default:
        return n.day(o, {
          width: "wide",
          context: "standalone"
        });
    }
  },
  i: function(e, t, n) {
    const r = e.getDay(), o = r === 0 ? 7 : r;
    switch (t) {
      case "i":
        return String(o);
      case "ii":
        return Y(o, t.length);
      case "io":
        return n.ordinalNumber(o, { unit: "day" });
      case "iii":
        return n.day(r, {
          width: "abbreviated",
          context: "formatting"
        });
      case "iiiii":
        return n.day(r, {
          width: "narrow",
          context: "formatting"
        });
      case "iiiiii":
        return n.day(r, {
          width: "short",
          context: "formatting"
        });
      default:
        return n.day(r, {
          width: "wide",
          context: "formatting"
        });
    }
  },
  a: function(e, t, n) {
    const r = e.getHours() / 12 >= 1 ? "pm" : "am";
    switch (t) {
      case "a":
      case "aa":
        return n.dayPeriod(r, {
          width: "abbreviated",
          context: "formatting"
        });
      case "aaa":
        return n.dayPeriod(r, {
          width: "abbreviated",
          context: "formatting"
        }).toLowerCase();
      case "aaaaa":
        return n.dayPeriod(r, {
          width: "narrow",
          context: "formatting"
        });
      default:
        return n.dayPeriod(r, {
          width: "wide",
          context: "formatting"
        });
    }
  },
  b: function(e, t, n) {
    const r = e.getHours();
    let o;
    switch (r === 12 ? o = pe.noon : r === 0 ? o = pe.midnight : o = r / 12 >= 1 ? "pm" : "am", t) {
      case "b":
      case "bb":
        return n.dayPeriod(o, {
          width: "abbreviated",
          context: "formatting"
        });
      case "bbb":
        return n.dayPeriod(o, {
          width: "abbreviated",
          context: "formatting"
        }).toLowerCase();
      case "bbbbb":
        return n.dayPeriod(o, {
          width: "narrow",
          context: "formatting"
        });
      default:
        return n.dayPeriod(o, {
          width: "wide",
          context: "formatting"
        });
    }
  },
  B: function(e, t, n) {
    const r = e.getHours();
    let o;
    switch (r >= 17 ? o = pe.evening : r >= 12 ? o = pe.afternoon : r >= 4 ? o = pe.morning : o = pe.night, t) {
      case "B":
      case "BB":
      case "BBB":
        return n.dayPeriod(o, {
          width: "abbreviated",
          context: "formatting"
        });
      case "BBBBB":
        return n.dayPeriod(o, {
          width: "narrow",
          context: "formatting"
        });
      default:
        return n.dayPeriod(o, {
          width: "wide",
          context: "formatting"
        });
    }
  },
  h: function(e, t, n) {
    if (t === "ho") {
      let r = e.getHours() % 12;
      return r === 0 && (r = 12), n.ordinalNumber(r, { unit: "hour" });
    }
    return me.h(e, t);
  },
  H: function(e, t, n) {
    return t === "Ho" ? n.ordinalNumber(e.getHours(), { unit: "hour" }) : me.H(e, t);
  },
  K: function(e, t, n) {
    const r = e.getHours() % 12;
    return t === "Ko" ? n.ordinalNumber(r, { unit: "hour" }) : Y(r, t.length);
  },
  k: function(e, t, n) {
    let r = e.getHours();
    return r === 0 && (r = 24), t === "ko" ? n.ordinalNumber(r, { unit: "hour" }) : Y(r, t.length);
  },
  m: function(e, t, n) {
    return t === "mo" ? n.ordinalNumber(e.getMinutes(), { unit: "minute" }) : me.m(e, t);
  },
  s: function(e, t, n) {
    return t === "so" ? n.ordinalNumber(e.getSeconds(), { unit: "second" }) : me.s(e, t);
  },
  S: function(e, t) {
    return me.S(e, t);
  },
  X: function(e, t, n) {
    const r = e.getTimezoneOffset();
    if (r === 0) return "Z";
    switch (t) {
      case "X":
        return Ht(r);
      case "XXXX":
      case "XX":
        return ye(r);
      default:
        return ye(r, ":");
    }
  },
  x: function(e, t, n) {
    const r = e.getTimezoneOffset();
    switch (t) {
      case "x":
        return Ht(r);
      case "xxxx":
      case "xx":
        return ye(r);
      default:
        return ye(r, ":");
    }
  },
  O: function(e, t, n) {
    const r = e.getTimezoneOffset();
    switch (t) {
      case "O":
      case "OO":
      case "OOO":
        return "GMT" + At(r, ":");
      default:
        return "GMT" + ye(r, ":");
    }
  },
  z: function(e, t, n) {
    const r = e.getTimezoneOffset();
    switch (t) {
      case "z":
      case "zz":
      case "zzz":
        return "GMT" + At(r, ":");
      default:
        return "GMT" + ye(r, ":");
    }
  },
  t: function(e, t, n) {
    return Y(Math.trunc(+e / 1e3), t.length);
  },
  T: function(e, t, n) {
    return Y(+e, t.length);
  }
};
function At(e, t = "") {
  const n = e > 0 ? "-" : "+", r = Math.abs(e), o = Math.trunc(r / 60), a = r % 60;
  return a === 0 ? n + String(o) : n + String(o) + t + Y(a, 2);
}
function Ht(e, t) {
  return e % 60 === 0 ? (e > 0 ? "-" : "+") + Y(Math.abs(e) / 60, 2) : ye(e, t);
}
function ye(e, t = "") {
  const n = e > 0 ? "-" : "+", r = Math.abs(e), o = Y(Math.trunc(r / 60), 2), a = Y(r % 60, 2);
  return n + o + t + a;
}
var $t = (e, t) => {
  switch (e) {
    case "P":
      return t.date({ width: "short" });
    case "PP":
      return t.date({ width: "medium" });
    case "PPP":
      return t.date({ width: "long" });
    default:
      return t.date({ width: "full" });
  }
}, sn = (e, t) => {
  switch (e) {
    case "p":
      return t.time({ width: "short" });
    case "pp":
      return t.time({ width: "medium" });
    case "ppp":
      return t.time({ width: "long" });
    default:
      return t.time({ width: "full" });
  }
}, wo = (e, t) => {
  const n = e.match(/(P+)(p+)?/) || [], r = n[1], o = n[2];
  if (!o) return $t(e, t);
  let a;
  switch (r) {
    case "P":
      a = t.dateTime({ width: "short" });
      break;
    case "PP":
      a = t.dateTime({ width: "medium" });
      break;
    case "PPP":
      a = t.dateTime({ width: "long" });
      break;
    default:
      a = t.dateTime({ width: "full" });
      break;
  }
  return a.replace("{{date}}", $t(r, t)).replace("{{time}}", sn(o, t));
}, Mo = {
  p: sn,
  P: wo
}, Do = /^D+$/, ko = /^Y+$/, Oo = [
  "D",
  "DD",
  "YY",
  "YYYY"
];
function No(e) {
  return Do.test(e);
}
function xo(e) {
  return ko.test(e);
}
function So(e, t, n) {
  const r = Wo(e, t, n);
  if (console.warn(r), Oo.includes(e)) throw new RangeError(r);
}
function Wo(e, t, n) {
  const r = e[0] === "Y" ? "years" : "days of the month";
  return `Use \`${e.toLowerCase()}\` instead of \`${e}\` (in \`${t}\`) for formatting ${r} to the input \`${n}\`; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md`;
}
var Co = /[yYQqMLwIdDecihHKkms]o|(\w)\1*|''|'(''|[^'])+('|$)|./g, To = /P+p+|P+|p+|''|'(''|[^'])+('|$)|./g, _o = /^'([^]*?)'?$/, Yo = /''/g, Eo = /[a-zA-Z]/;
function Ce(e, t, n) {
  const r = Pe(), o = n?.locale ?? r.locale ?? ve, a = n?.firstWeekContainsDate ?? n?.locale?.options?.firstWeekContainsDate ?? r.firstWeekContainsDate ?? r.locale?.options?.firstWeekContainsDate ?? 1, s = n?.weekStartsOn ?? n?.locale?.options?.weekStartsOn ?? r.weekStartsOn ?? r.locale?.options?.weekStartsOn ?? 0, i = E(e, n?.in);
  if (!Yr(i)) throw new RangeError("Invalid time value");
  let c = t.match(To).map((d) => {
    const u = d[0];
    if (u === "p" || u === "P") {
      const b = Mo[u];
      return b(d, o.formatLong);
    }
    return d;
  }).join("").match(Co).map((d) => {
    if (d === "''") return {
      isToken: !1,
      value: "'"
    };
    const u = d[0];
    if (u === "'") return {
      isToken: !1,
      value: Po(d)
    };
    if (It[u]) return {
      isToken: !0,
      value: d
    };
    if (u.match(Eo)) throw new RangeError("Format string contains an unescaped latin alphabet character `" + u + "`");
    return {
      isToken: !1,
      value: d
    };
  });
  o.localize.preprocessor && (c = o.localize.preprocessor(i, c));
  const l = {
    firstWeekContainsDate: a,
    weekStartsOn: s,
    locale: o
  };
  return c.map((d) => {
    if (!d.isToken) return d.value;
    const u = d.value;
    (!n?.useAdditionalWeekYearTokens && xo(u) || !n?.useAdditionalDayOfYearTokens && No(u)) && So(u, t, String(e));
    const b = It[u[0]];
    return b(i, u, o.localize, l);
  }).join("");
}
function Po(e) {
  const t = e.match(_o);
  return t ? t[1].replace(Yo, "'") : e;
}
function Fo(e, t) {
  const n = E(e, t?.in), r = n.getFullYear(), o = n.getMonth(), a = R(n, 0);
  return a.setFullYear(r, o + 1, 0), a.setHours(0, 0, 0, 0), a.getDate();
}
function Bo(e, t) {
  return E(e, t?.in).getMonth();
}
function Io(e, t) {
  return E(e, t?.in).getFullYear();
}
function Ao(e, t) {
  return +E(e) > +E(t);
}
function Ho(e, t) {
  return +E(e) < +E(t);
}
function $o(e, t, n) {
  const [r, o] = De(n?.in, e, t);
  return r.getFullYear() === o.getFullYear() && r.getMonth() === o.getMonth();
}
function jo(e, t, n) {
  const [r, o] = De(n?.in, e, t);
  return r.getFullYear() === o.getFullYear();
}
function qo(e, t, n) {
  const r = E(e, n?.in), o = r.getFullYear(), a = r.getDate(), s = R(n?.in || e, 0);
  s.setFullYear(o, t, 15), s.setHours(0, 0, 0, 0);
  const i = Fo(s);
  return r.setMonth(t, Math.min(a, i)), r;
}
function Ro(e, t, n) {
  const r = E(e, n?.in);
  return isNaN(+r) ? R(n?.in || e, NaN) : (r.setFullYear(t), r);
}
var jt = 5, zo = 4;
function Go(e, t) {
  const n = t.startOfMonth(e), r = n.getDay() > 0 ? n.getDay() : 7, o = t.addDays(e, -r + 1), a = t.addDays(o, jt * 7 - 1);
  return t.getMonth(e) === t.getMonth(a) ? jt : zo;
}
function cn(e, t) {
  const n = t.startOfMonth(e), r = n.getDay();
  return r === 1 ? n : r === 0 ? t.addDays(n, -6) : t.addDays(n, -1 * (r - 1));
}
function Zo(e, t) {
  const n = cn(e, t), r = Go(e, t);
  return t.addDays(n, r * 7 - 1);
}
var ln = {
  ...ve,
  labels: {
    labelDayButton: (e, t, n, r) => {
      let o;
      r && typeof r.format == "function" ? o = r.format.bind(r) : o = (s, i) => Ce(s, i, {
        locale: ve,
        ...n
      });
      let a = o(e, "PPPP");
      return t.today && (a = `Today, ${a}`), t.selected && (a = `${a}, selected`), a;
    },
    labelMonthDropdown: "Choose the Month",
    labelNext: "Go to the Next Month",
    labelPrevious: "Go to the Previous Month",
    labelWeekNumber: (e) => `Week ${e}`,
    labelYearDropdown: "Choose the Year",
    labelGrid: (e, t, n) => {
      let r;
      return n && typeof n.format == "function" ? r = n.format.bind(n) : r = (o, a) => Ce(o, a, {
        locale: ve,
        ...t
      }), r(e, "LLLL yyyy");
    },
    labelGridcell: (e, t, n, r) => {
      let o;
      r && typeof r.format == "function" ? o = r.format.bind(r) : o = (s, i) => Ce(s, i, {
        locale: ve,
        ...n
      });
      let a = o(e, "PPPP");
      return t?.today && (a = `Today, ${a}`), a;
    },
    labelNav: "Navigation bar",
    labelWeekNumberHeader: "Week Number",
    labelWeekday: (e, t, n) => {
      let r;
      return n && typeof n.format == "function" ? r = n.format.bind(n) : r = (o, a) => Ce(o, a, {
        locale: ve,
        ...t
      }), r(e, "cccc");
    }
  }
}, ie = class ft {
  constructor(t, n) {
    this.today = () => this.overrides?.today ? this.overrides.today() : this.options.timeZone ? ee.tz(this.options.timeZone) : new (this.options.Date ?? Date)(), this.newDate = (r, o, a) => this.overrides?.newDate ? this.overrides.newDate(r, o, a) : this.options.timeZone ? new ee(r, o, a, this.options.timeZone) : new Date(r, o, a), this.addDays = (r, o) => this.overrides?.addDays ? this.overrides.addDays(r, o) : Xt(r, o), this.addMonths = (r, o) => this.overrides?.addMonths ? this.overrides.addMonths(r, o) : Jt(r, o), this.addWeeks = (r, o) => this.overrides?.addWeeks ? this.overrides.addWeeks(r, o) : Sr(r, o), this.addYears = (r, o) => this.overrides?.addYears ? this.overrides.addYears(r, o) : Wr(r, o), this.differenceInCalendarDays = (r, o) => this.overrides?.differenceInCalendarDays ? this.overrides.differenceInCalendarDays(r, o) : yt(r, o), this.differenceInCalendarMonths = (r, o) => this.overrides?.differenceInCalendarMonths ? this.overrides.differenceInCalendarMonths(r, o) : tn(r, o), this.eachMonthOfInterval = (r) => this.overrides?.eachMonthOfInterval ? this.overrides.eachMonthOfInterval(r) : Pr(r), this.eachYearOfInterval = (r) => {
      const o = this.overrides?.eachYearOfInterval ? this.overrides.eachYearOfInterval(r) : Ir(r), a = new Set(o.map((i) => this.getYear(i)));
      if (a.size === o.length) return o;
      const s = [];
      return a.forEach((i) => {
        s.push(new Date(i, 0, 1));
      }), s;
    }, this.endOfBroadcastWeek = (r) => this.overrides?.endOfBroadcastWeek ? this.overrides.endOfBroadcastWeek(r) : Zo(r, this), this.endOfISOWeek = (r) => this.overrides?.endOfISOWeek ? this.overrides.endOfISOWeek(r) : Ar(r), this.endOfMonth = (r) => this.overrides?.endOfMonth ? this.overrides.endOfMonth(r) : Er(r), this.endOfWeek = (r, o) => this.overrides?.endOfWeek ? this.overrides.endOfWeek(r, o) : on(r, this.options), this.endOfYear = (r) => this.overrides?.endOfYear ? this.overrides.endOfYear(r) : Br(r), this.format = (r, o, a) => {
      const s = this.overrides?.format ? this.overrides.format(r, o, this.options) : Ce(r, o, this.options);
      return this.options.numerals && this.options.numerals !== "latn" ? this.replaceDigits(s) : s;
    }, this.getISOWeek = (r) => this.overrides?.getISOWeek ? this.overrides.getISOWeek(r) : gt(r), this.getMonth = (r, o) => this.overrides?.getMonth ? this.overrides.getMonth(r, this.options) : Bo(r, this.options), this.getYear = (r, o) => this.overrides?.getYear ? this.overrides.getYear(r, this.options) : Io(r, this.options), this.getWeek = (r, o) => this.overrides?.getWeek ? this.overrides.getWeek(r, this.options) : pt(r, this.options), this.isAfter = (r, o) => this.overrides?.isAfter ? this.overrides.isAfter(r, o) : Ao(r, o), this.isBefore = (r, o) => this.overrides?.isBefore ? this.overrides.isBefore(r, o) : Ho(r, o), this.isDate = (r) => this.overrides?.isDate ? this.overrides.isDate(r) : en(r), this.isSameDay = (r, o) => this.overrides?.isSameDay ? this.overrides.isSameDay(r, o) : _r(r, o), this.isSameMonth = (r, o) => this.overrides?.isSameMonth ? this.overrides.isSameMonth(r, o) : $o(r, o), this.isSameYear = (r, o) => this.overrides?.isSameYear ? this.overrides.isSameYear(r, o) : jo(r, o), this.max = (r) => this.overrides?.max ? this.overrides.max(r) : Cr(r), this.min = (r) => this.overrides?.min ? this.overrides.min(r) : Tr(r), this.setMonth = (r, o) => this.overrides?.setMonth ? this.overrides.setMonth(r, o) : qo(r, o), this.setYear = (r, o) => this.overrides?.setYear ? this.overrides.setYear(r, o) : Ro(r, o), this.startOfBroadcastWeek = (r, o) => this.overrides?.startOfBroadcastWeek ? this.overrides.startOfBroadcastWeek(r, this) : cn(r, this), this.startOfDay = (r) => this.overrides?.startOfDay ? this.overrides.startOfDay(r) : Ee(r), this.startOfISOWeek = (r) => this.overrides?.startOfISOWeek ? this.overrides.startOfISOWeek(r) : Ye(r), this.startOfMonth = (r) => this.overrides?.startOfMonth ? this.overrides.startOfMonth(r) : Fr(r), this.startOfWeek = (r, o) => this.overrides?.startOfWeek ? this.overrides.startOfWeek(r, this.options) : Me(r, this.options), this.startOfYear = (r) => this.overrides?.startOfYear ? this.overrides.startOfYear(r) : rn(r), this.options = {
      locale: ln,
      ...t
    }, this.overrides = n;
  }
  getDigitMap() {
    const { numerals: t = "latn" } = this.options, n = new Intl.NumberFormat("en-US", { numberingSystem: t }), r = {};
    for (let o = 0; o < 10; o++) r[o.toString()] = n.format(o);
    return r;
  }
  replaceDigits(t) {
    const n = this.getDigitMap();
    return t.replace(/\d/g, (r) => n[r] || r);
  }
  formatNumber(t) {
    return this.replaceDigits(t.toString());
  }
  getMonthYearOrder() {
    const t = this.options.locale?.code;
    return t && ft.yearFirstLocales.has(t) ? "year-first" : "month-first";
  }
  formatMonthYear(t) {
    const { locale: n, timeZone: r, numerals: o } = this.options, a = n?.code;
    if (a && ft.yearFirstLocales.has(a)) try {
      return new Intl.DateTimeFormat(a, {
        month: "long",
        year: "numeric",
        timeZone: r,
        numberingSystem: o
      }).format(t);
    } catch {
    }
    const s = this.getMonthYearOrder() === "year-first" ? "y LLLL" : "LLLL y";
    return this.format(t, s);
  }
};
ie.yearFirstLocales = /* @__PURE__ */ new Set([
  "eu",
  "hu",
  "ja",
  "ja-Hira",
  "ja-JP",
  "ko",
  "ko-KR",
  "lt",
  "lt-LT",
  "lv",
  "lv-LV",
  "mn",
  "mn-MN",
  "zh",
  "zh-CN",
  "zh-HK",
  "zh-TW"
]);
var ce = new ie(), un = class {
  constructor(e, t, n = ce) {
    this.date = e, this.displayMonth = t, this.outside = !!(t && !n.isSameMonth(e, t)), this.dateLib = n, this.isoDate = n.format(e, "yyyy-MM-dd"), this.displayMonthId = n.format(t, "yyyy-MM"), this.dateMonthId = n.format(e, "yyyy-MM");
  }
  isEqualTo(e) {
    return this.dateLib.isSameDay(e.date, this.date) && this.dateLib.isSameMonth(e.displayMonth, this.displayMonth);
  }
}, Vo = class {
  constructor(e, t) {
    this.date = e, this.weeks = t;
  }
}, Uo = class {
  constructor(e, t) {
    this.days = t, this.weekNumber = e;
  }
};
function Qo(e) {
  return h.createElement("span", { ...e });
}
function Ko(e) {
  const { size: t = 24, orientation: n = "left", className: r, style: o } = e;
  return h.createElement("svg", {
    className: r,
    style: o,
    width: t,
    height: t,
    viewBox: "0 0 24 24"
  }, n === "up" && h.createElement("polygon", { points: "6.77 17 12.5 11.43 18.24 17 20 15.28 12.5 8 5 15.28" }), n === "down" && h.createElement("polygon", { points: "6.77 8 12.5 13.57 18.24 8 20 9.72 12.5 17 5 9.72" }), n === "left" && h.createElement("polygon", { points: "16 18.112 9.81111111 12 16 5.87733333 14.0888889 4 6 12 14.0888889 20" }), n === "right" && h.createElement("polygon", { points: "8 18.112 14.18888889 12 8 5.87733333 9.91111111 4 18 12 9.91111111 20" }));
}
function Xo(e) {
  const { day: t, modifiers: n, ...r } = e;
  return h.createElement("td", { ...r });
}
function Jo(e) {
  const { day: t, modifiers: n, ...r } = e, o = h.useRef(null);
  return h.useEffect(() => {
    n.focused && o.current?.focus();
  }, [n.focused]), h.createElement("button", {
    ref: o,
    ...r
  });
}
var y;
(function(e) {
  e.Root = "root", e.Chevron = "chevron", e.Day = "day", e.DayButton = "day_button", e.CaptionLabel = "caption_label", e.Dropdowns = "dropdowns", e.Dropdown = "dropdown", e.DropdownRoot = "dropdown_root", e.Footer = "footer", e.MonthGrid = "month_grid", e.MonthCaption = "month_caption", e.MonthsDropdown = "months_dropdown", e.Month = "month", e.Months = "months", e.Nav = "nav", e.NextMonthButton = "button_next", e.PreviousMonthButton = "button_previous", e.Week = "week", e.Weeks = "weeks", e.Weekday = "weekday", e.Weekdays = "weekdays", e.WeekNumber = "week_number", e.WeekNumberHeader = "week_number_header", e.YearsDropdown = "years_dropdown";
})(y || (y = {}));
var $;
(function(e) {
  e.disabled = "disabled", e.hidden = "hidden", e.outside = "outside", e.focused = "focused", e.today = "today";
})($ || ($ = {}));
var ae;
(function(e) {
  e.range_end = "range_end", e.range_middle = "range_middle", e.range_start = "range_start", e.selected = "selected";
})(ae || (ae = {}));
var J;
(function(e) {
  e.weeks_before_enter = "weeks_before_enter", e.weeks_before_exit = "weeks_before_exit", e.weeks_after_enter = "weeks_after_enter", e.weeks_after_exit = "weeks_after_exit", e.caption_after_enter = "caption_after_enter", e.caption_after_exit = "caption_after_exit", e.caption_before_enter = "caption_before_enter", e.caption_before_exit = "caption_before_exit";
})(J || (J = {}));
var dn = ur(void 0);
function Re() {
  const e = dr(dn);
  if (e === void 0) throw new Error("useDayPicker() must be used within a custom component.");
  return e;
}
function Lo(e) {
  const { options: t, className: n, ...r } = e, { classNames: o, components: a, styles: s } = Re(), i = [o[y.Dropdown], n].join(" "), c = t?.find(({ value: l }) => l === r.value);
  return h.createElement("span", {
    "data-disabled": r.disabled,
    className: o[y.DropdownRoot],
    style: s?.[y.DropdownRoot]
  }, h.createElement(a.Select, {
    className: i,
    ...r
  }, t?.map(({ value: l, label: d, disabled: u }) => h.createElement(a.Option, {
    key: l,
    value: l,
    disabled: u
  }, d))), h.createElement("span", {
    className: o[y.CaptionLabel],
    style: s?.[y.CaptionLabel],
    "aria-hidden": !0
  }, c?.label, h.createElement(a.Chevron, {
    orientation: "down",
    size: 18,
    className: o[y.Chevron],
    style: s?.[y.Chevron]
  })));
}
function ea(e) {
  return h.createElement("div", { ...e });
}
function ta(e) {
  return h.createElement("div", { ...e });
}
function na(e) {
  const { calendarMonth: t, displayIndex: n, ...r } = e;
  return h.createElement("div", { ...r }, e.children);
}
function ra(e) {
  const { calendarMonth: t, displayIndex: n, ...r } = e;
  return h.createElement("div", { ...r });
}
function oa(e) {
  return h.createElement("table", { ...e });
}
function aa(e) {
  return h.createElement("div", { ...e });
}
function sa(e) {
  const { components: t } = Re();
  return h.createElement(t.Dropdown, { ...e });
}
function ia(e) {
  const { onPreviousClick: t, onNextClick: n, previousMonth: r, nextMonth: o, ...a } = e, { components: s, classNames: i, styles: c, labels: { labelPrevious: l, labelNext: d } } = Re(), u = L((m) => {
    o && n?.(m);
  }, [o, n]), b = L((m) => {
    r && t?.(m);
  }, [r, t]);
  return h.createElement("nav", { ...a }, h.createElement(s.PreviousMonthButton, {
    type: "button",
    className: i[y.PreviousMonthButton],
    style: c?.[y.PreviousMonthButton],
    tabIndex: r ? void 0 : -1,
    "aria-disabled": r ? void 0 : !0,
    "aria-label": l(r),
    onClick: b
  }, h.createElement(s.Chevron, {
    disabled: r ? void 0 : !0,
    className: i[y.Chevron],
    style: c?.[y.Chevron],
    orientation: "left"
  })), h.createElement(s.NextMonthButton, {
    type: "button",
    className: i[y.NextMonthButton],
    style: c?.[y.NextMonthButton],
    tabIndex: o ? void 0 : -1,
    "aria-disabled": o ? void 0 : !0,
    "aria-label": d(o),
    onClick: u
  }, h.createElement(s.Chevron, {
    disabled: o ? void 0 : !0,
    orientation: "right",
    className: i[y.Chevron],
    style: c?.[y.Chevron]
  })));
}
function ca(e) {
  return h.createElement("button", { ...e });
}
function la(e) {
  return h.createElement("option", { ...e });
}
function ua(e) {
  return h.createElement("button", { ...e });
}
function da(e) {
  const { rootRef: t, ...n } = e;
  return h.createElement("div", {
    ...n,
    ref: t
  });
}
function fa(e) {
  return h.createElement("select", { ...e });
}
function ha(e) {
  const { week: t, ...n } = e;
  return h.createElement("tr", { ...n });
}
function ma(e) {
  return h.createElement("th", { ...e });
}
function ya(e) {
  return h.createElement("thead", { "aria-hidden": !0 }, h.createElement("tr", { ...e }));
}
function ga(e) {
  const { week: t, ...n } = e;
  return h.createElement("th", { ...n });
}
function pa(e) {
  return h.createElement("th", { ...e });
}
function ba(e) {
  return h.createElement("tbody", { ...e });
}
function va(e) {
  const { components: t } = Re();
  return h.createElement(t.Dropdown, { ...e });
}
var wa = /* @__PURE__ */ ht({
  CaptionLabel: () => Qo,
  Chevron: () => Ko,
  Day: () => Xo,
  DayButton: () => Jo,
  Dropdown: () => Lo,
  DropdownNav: () => ea,
  Footer: () => ta,
  Month: () => na,
  MonthCaption: () => ra,
  MonthGrid: () => oa,
  Months: () => aa,
  MonthsDropdown: () => sa,
  Nav: () => ia,
  NextMonthButton: () => ca,
  Option: () => la,
  PreviousMonthButton: () => ua,
  Root: () => da,
  Select: () => fa,
  Week: () => ha,
  WeekNumber: () => ga,
  WeekNumberHeader: () => pa,
  Weekday: () => ma,
  Weekdays: () => ya,
  Weeks: () => ba,
  YearsDropdown: () => va
});
function fe(e, t, n = !1, r = ce) {
  let { from: o, to: a } = e;
  const { differenceInCalendarDays: s, isSameDay: i } = r;
  return o && a ? (s(a, o) < 0 && ([o, a] = [a, o]), s(t, o) >= (n ? 1 : 0) && s(a, t) >= (n ? 1 : 0)) : !n && a ? i(a, t) : !n && o ? i(o, t) : !1;
}
function bt(e) {
  return !!(e && typeof e == "object" && "before" in e && "after" in e);
}
function ze(e) {
  return !!(e && typeof e == "object" && "from" in e);
}
function vt(e) {
  return !!(e && typeof e == "object" && "after" in e);
}
function wt(e) {
  return !!(e && typeof e == "object" && "before" in e);
}
function fn(e) {
  return !!(e && typeof e == "object" && "dayOfWeek" in e);
}
function hn(e, t) {
  return Array.isArray(e) && e.every(t.isDate);
}
function he(e, t, n = ce) {
  const r = Array.isArray(t) ? t : [t], { isSameDay: o, differenceInCalendarDays: a, isAfter: s } = n;
  return r.some((i) => {
    if (typeof i == "boolean") return i;
    if (n.isDate(i)) return o(e, i);
    if (hn(i, n)) return i.some((c) => o(e, c));
    if (ze(i)) return fe(i, e, !1, n);
    if (fn(i))
      return Array.isArray(i.dayOfWeek) ? i.dayOfWeek.includes(e.getDay()) : i.dayOfWeek === e.getDay();
    if (bt(i)) {
      const c = a(i.before, e), l = a(i.after, e), d = c > 0, u = l < 0;
      return s(i.before, i.after) ? u && d : d || u;
    }
    return vt(i) ? a(e, i.after) > 0 : wt(i) ? a(i.before, e) > 0 : typeof i == "function" ? i(e) : !1;
  });
}
function Ma(e, t, n, r, o) {
  const { disabled: a, hidden: s, modifiers: i, showOutsideDays: c, broadcastCalendar: l, today: d = o.today() } = t, { isSameDay: u, isSameMonth: b, startOfMonth: m, isBefore: g, endOfMonth: v, isAfter: p } = o, x = n && m(n), M = r && v(r), D = {
    [$.focused]: [],
    [$.outside]: [],
    [$.disabled]: [],
    [$.hidden]: [],
    [$.today]: []
  }, w = {};
  for (const W of e) {
    const { date: f, displayMonth: A } = W, P = !!(A && !b(f, A)), H = !!(x && g(f, x)), U = !!(M && p(f, M)), Z = !!(a && he(f, a, o)), Q = !!(s && he(f, s, o)) || H || U || !l && !c && P || l && c === !1 && P, le = u(f, d);
    P && D.outside.push(W), Z && D.disabled.push(W), Q && D.hidden.push(W), le && D.today.push(W), i && Object.keys(i).forEach((N) => {
      const F = i?.[N];
      F && he(f, F, o) && (w[N] ? w[N].push(W) : w[N] = [W]);
    });
  }
  return (W) => {
    const f = {
      [$.focused]: !1,
      [$.disabled]: !1,
      [$.hidden]: !1,
      [$.outside]: !1,
      [$.today]: !1
    }, A = {};
    for (const P in D) f[P] = D[P].some((H) => H === W);
    for (const P in w) A[P] = w[P].some((H) => H === W);
    return {
      ...f,
      ...A
    };
  };
}
function Da(e, t, n = {}) {
  return Object.entries(e).filter(([, r]) => r === !0).reduce((r, [o]) => (n[o] ? r.push(n[o]) : t[$[o]] ? r.push(t[$[o]]) : t[ae[o]] && r.push(t[ae[o]]), r), [t[y.Day]]);
}
function ka(e) {
  return {
    ...wa,
    ...e
  };
}
function Oa(e) {
  const t = {
    "data-mode": e.mode ?? void 0,
    "data-required": "required" in e ? e.required : void 0,
    "data-multiple-months": e.numberOfMonths && e.numberOfMonths > 1 || void 0,
    "data-week-numbers": e.showWeekNumber || void 0,
    "data-broadcast-calendar": e.broadcastCalendar || void 0,
    "data-nav-layout": e.navLayout || void 0
  };
  return Object.entries(e).forEach(([n, r]) => {
    n.startsWith("data-") && (t[n] = r);
  }), t;
}
function mn() {
  const e = {};
  for (const t in y) e[y[t]] = `rdp-${y[t]}`;
  for (const t in $) e[$[t]] = `rdp-${$[t]}`;
  for (const t in ae) e[ae[t]] = `rdp-${ae[t]}`;
  for (const t in J) e[J[t]] = `rdp-${J[t]}`;
  return e;
}
function Na(e, t, n) {
  return (n ?? new ie(t)).formatMonthYear(e);
}
function xa(e, t, n) {
  return (n ?? new ie(t)).format(e, "d");
}
function Sa(e, t = ce) {
  return t.format(e, "LLLL");
}
function Wa(e, t, n) {
  return (n ?? new ie(t)).format(e, "cccccc");
}
function Ca(e, t = ce) {
  return e < 10 ? t.formatNumber(`0${e.toLocaleString()}`) : t.formatNumber(`${e.toLocaleString()}`);
}
function Ta() {
  return "";
}
function _a(e, t = ce) {
  return t.format(e, "yyyy");
}
var Ya = /* @__PURE__ */ ht({
  formatCaption: () => Na,
  formatDay: () => xa,
  formatMonthDropdown: () => Sa,
  formatWeekNumber: () => Ca,
  formatWeekNumberHeader: () => Ta,
  formatWeekdayName: () => Wa,
  formatYearDropdown: () => _a
});
function Ea(e) {
  return {
    ...Ya,
    ...e
  };
}
function yn(e, t, n, r) {
  let o = (r ?? new ie(n)).format(e, "PPPP");
  return t.today && (o = `Today, ${o}`), t.selected && (o = `${o}, selected`), o;
}
function gn(e, t, n) {
  return (n ?? new ie(t)).formatMonthYear(e);
}
function pn(e, t, n, r) {
  let o = (r ?? new ie(n)).format(e, "PPPP");
  return t?.today && (o = `Today, ${o}`), o;
}
function bn(e) {
  return "Choose the Month";
}
function vn() {
  return "";
}
var Pa = "Go to the Next Month";
function wn(e, t) {
  return Pa;
}
function Mn(e) {
  return "Go to the Previous Month";
}
function Dn(e, t, n) {
  return (n ?? new ie(t)).format(e, "cccc");
}
function kn(e, t) {
  return `Week ${e}`;
}
function On(e) {
  return "Week Number";
}
function Nn(e) {
  return "Choose the Year";
}
var Fa = /* @__PURE__ */ ht({
  labelDayButton: () => yn,
  labelGrid: () => gn,
  labelGridcell: () => pn,
  labelMonthDropdown: () => bn,
  labelNav: () => vn,
  labelNext: () => wn,
  labelPrevious: () => Mn,
  labelWeekNumber: () => kn,
  labelWeekNumberHeader: () => On,
  labelWeekday: () => Dn,
  labelYearDropdown: () => Nn
}), oe = (e, t, n) => t || (n ? typeof n == "function" ? n : (...r) => n : e);
function Ba(e, t) {
  const n = t.locale?.labels ?? {};
  return {
    ...Fa,
    ...e ?? {},
    labelDayButton: oe(yn, e?.labelDayButton, n.labelDayButton),
    labelMonthDropdown: oe(bn, e?.labelMonthDropdown, n.labelMonthDropdown),
    labelNext: oe(wn, e?.labelNext, n.labelNext),
    labelPrevious: oe(Mn, e?.labelPrevious, n.labelPrevious),
    labelWeekNumber: oe(kn, e?.labelWeekNumber, n.labelWeekNumber),
    labelYearDropdown: oe(Nn, e?.labelYearDropdown, n.labelYearDropdown),
    labelGrid: oe(gn, e?.labelGrid, n.labelGrid),
    labelGridcell: oe(pn, e?.labelGridcell, n.labelGridcell),
    labelNav: oe(vn, e?.labelNav, n.labelNav),
    labelWeekNumberHeader: oe(On, e?.labelWeekNumberHeader, n.labelWeekNumberHeader),
    labelWeekday: oe(Dn, e?.labelWeekday, n.labelWeekday)
  };
}
function Ia(e, t, n, r, o) {
  const { startOfMonth: a, startOfYear: s, endOfYear: i, eachMonthOfInterval: c, getMonth: l } = o;
  return c({
    start: s(e),
    end: i(e)
  }).map((d) => {
    const u = r.formatMonthDropdown(d, o);
    return {
      value: l(d),
      label: u,
      disabled: t && d < a(t) || n && d > a(n) || !1
    };
  });
}
function Aa(e, t = {}, n = {}) {
  let r = { ...t?.[y.Day] };
  return Object.entries(e).filter(([, o]) => o === !0).forEach(([o]) => {
    r = {
      ...r,
      ...n?.[o]
    };
  }), r;
}
function Ha(e, t, n, r) {
  const o = r ?? e.today(), a = n ? e.startOfBroadcastWeek(o, e) : t ? e.startOfISOWeek(o) : e.startOfWeek(o), s = [];
  for (let i = 0; i < 7; i++) {
    const c = e.addDays(a, i);
    s.push(c);
  }
  return s;
}
function $a(e, t, n, r, o = !1) {
  if (!e || !t) return;
  const { startOfYear: a, endOfYear: s, eachYearOfInterval: i, getYear: c } = r, l = i({
    start: a(e),
    end: s(t)
  });
  return o && l.reverse(), l.map((d) => {
    const u = n.formatYearDropdown(d, r);
    return {
      value: c(d),
      label: u,
      disabled: !1
    };
  });
}
function ja(e, t = {}) {
  const { weekStartsOn: n, locale: r } = t, o = n ?? r?.options?.weekStartsOn ?? 0, a = (i) => {
    const c = typeof i == "number" || typeof i == "string" ? new Date(i) : i;
    return new ee(c.getFullYear(), c.getMonth(), c.getDate(), 12, 0, 0, e);
  }, s = (i) => {
    const c = a(i);
    return new Date(c.getFullYear(), c.getMonth(), c.getDate(), 0, 0, 0, 0);
  };
  return {
    today: () => a(ee.tz(e)),
    newDate: (i, c, l) => new ee(i, c, l, 12, 0, 0, e),
    startOfDay: (i) => a(i),
    startOfWeek: (i, c) => {
      const l = a(i), d = c?.weekStartsOn ?? o, u = (l.getDay() - d + 7) % 7;
      return l.setDate(l.getDate() - u), l;
    },
    startOfISOWeek: (i) => {
      const c = a(i), l = (c.getDay() - 1 + 7) % 7;
      return c.setDate(c.getDate() - l), c;
    },
    startOfMonth: (i) => {
      const c = a(i);
      return c.setDate(1), c;
    },
    startOfYear: (i) => {
      const c = a(i);
      return c.setMonth(0, 1), c;
    },
    endOfWeek: (i, c) => {
      const l = a(i), d = (((c?.weekStartsOn ?? o) + 6) % 7 - l.getDay() + 7) % 7;
      return l.setDate(l.getDate() + d), l;
    },
    endOfISOWeek: (i) => {
      const c = a(i), l = (7 - c.getDay()) % 7;
      return c.setDate(c.getDate() + l), c;
    },
    endOfMonth: (i) => {
      const c = a(i);
      return c.setMonth(c.getMonth() + 1, 0), c;
    },
    endOfYear: (i) => {
      const c = a(i);
      return c.setMonth(11, 31), c;
    },
    eachMonthOfInterval: (i) => {
      const c = a(i.start), l = a(i.end), d = [], u = new ee(c.getFullYear(), c.getMonth(), 1, 12, 0, 0, e), b = l.getFullYear() * 12 + l.getMonth();
      for (; u.getFullYear() * 12 + u.getMonth() <= b; )
        d.push(new ee(u, e)), u.setMonth(u.getMonth() + 1, 1);
      return d;
    },
    addDays: (i, c) => {
      const l = a(i);
      return l.setDate(l.getDate() + c), l;
    },
    addWeeks: (i, c) => {
      const l = a(i);
      return l.setDate(l.getDate() + c * 7), l;
    },
    addMonths: (i, c) => {
      const l = a(i);
      return l.setMonth(l.getMonth() + c), l;
    },
    addYears: (i, c) => {
      const l = a(i);
      return l.setFullYear(l.getFullYear() + c), l;
    },
    eachYearOfInterval: (i) => {
      const c = a(i.start), l = a(i.end), d = [], u = new ee(c.getFullYear(), 0, 1, 12, 0, 0, e);
      for (; u.getFullYear() <= l.getFullYear(); )
        d.push(new ee(u, e)), u.setFullYear(u.getFullYear() + 1, 0, 1);
      return d;
    },
    getWeek: (i, c) => pt(s(i), {
      weekStartsOn: c?.weekStartsOn ?? o,
      firstWeekContainsDate: c?.firstWeekContainsDate ?? r?.options?.firstWeekContainsDate ?? 1
    }),
    getISOWeek: (i) => gt(s(i)),
    differenceInCalendarDays: (i, c) => yt(s(i), s(c)),
    differenceInCalendarMonths: (i, c) => tn(s(i), s(c))
  };
}
var Fe = (e) => e instanceof HTMLElement ? e : null, rt = (e) => [...e.querySelectorAll("[data-animated-month]") ?? []], qa = (e) => Fe(e.querySelector("[data-animated-month]")), ot = (e) => Fe(e.querySelector("[data-animated-caption]")), at = (e) => Fe(e.querySelector("[data-animated-weeks]")), Ra = (e) => Fe(e.querySelector("[data-animated-nav]")), za = (e) => Fe(e.querySelector("[data-animated-weekdays]"));
function Ga(e, t, { classNames: n, months: r, focused: o, dateLib: a }) {
  const s = He(null), i = He(r), c = He(!1);
  hr(() => {
    const l = i.current;
    if (i.current = r, !t || !e.current || !(e.current instanceof HTMLElement) || r.length === 0 || l.length === 0 || r.length !== l.length) return;
    const d = a.isSameMonth(r[0].date, l[0].date), u = a.isAfter(r[0].date, l[0].date), b = u ? n[J.caption_after_enter] : n[J.caption_before_enter], m = u ? n[J.weeks_after_enter] : n[J.weeks_before_enter], g = s.current, v = e.current.cloneNode(!0);
    if (v instanceof HTMLElement ? (rt(v).forEach((M) => {
      if (!(M instanceof HTMLElement)) return;
      const D = qa(M);
      D && M.contains(D) && M.removeChild(D);
      const w = ot(M);
      w && w.classList.remove(b);
      const W = at(M);
      W && W.classList.remove(m);
    }), s.current = v) : s.current = null, c.current || d || o) return;
    const p = g instanceof HTMLElement ? rt(g) : [], x = rt(e.current);
    if (x?.every((M) => M instanceof HTMLElement) && p?.every((M) => M instanceof HTMLElement)) {
      c.current = !0;
      const M = [];
      e.current.style.isolation = "isolate";
      const D = Ra(e.current);
      D && (D.style.zIndex = "1"), x.forEach((w, W) => {
        const f = p[W];
        if (!f) return;
        w.style.position = "relative", w.style.overflow = "hidden";
        const A = ot(w);
        A && A.classList.add(b);
        const P = at(w);
        P && P.classList.add(m);
        const H = () => {
          c.current = !1, e.current && (e.current.style.isolation = ""), D && (D.style.zIndex = ""), A && A.classList.remove(b), P && P.classList.remove(m), w.style.position = "", w.style.overflow = "", w.contains(f) && w.removeChild(f);
        };
        M.push(H), f.style.pointerEvents = "none", f.style.position = "absolute", f.style.overflow = "hidden", f.setAttribute("aria-hidden", "true");
        const U = za(f);
        U && (U.style.opacity = "0");
        const Z = ot(f);
        Z && (Z.classList.add(u ? n[J.caption_before_exit] : n[J.caption_after_exit]), Z.addEventListener("animationend", H));
        const Q = at(f);
        Q && Q.classList.add(u ? n[J.weeks_before_exit] : n[J.weeks_after_exit]), w.insertBefore(f, w.firstChild);
      });
    }
  });
}
function Za(e, t, n, r) {
  const o = e[0], a = e[e.length - 1], { ISOWeek: s, fixedWeeks: i, broadcastCalendar: c } = n ?? {}, { addDays: l, differenceInCalendarDays: d, differenceInCalendarMonths: u, endOfBroadcastWeek: b, endOfISOWeek: m, endOfMonth: g, endOfWeek: v, isAfter: p, startOfBroadcastWeek: x, startOfISOWeek: M, startOfWeek: D } = r, w = c ? x(o, r) : s ? M(o) : D(o), W = c ? b(a) : s ? m(g(a)) : v(g(a)), f = t && (c ? b(t) : s ? m(t) : v(t)), A = d(f && p(W, f) ? f : W, w), P = u(a, o) + 1, H = [];
  for (let Z = 0; Z <= A; Z++) {
    const Q = l(w, Z);
    H.push(Q);
  }
  const U = (c ? 35 : 42) * P;
  if (i && H.length < U) {
    const Z = U - H.length;
    for (let Q = 0; Q < Z; Q++) {
      const le = l(H[H.length - 1], 1);
      H.push(le);
    }
  }
  return H;
}
function Va(e) {
  const t = [];
  return e.reduce((n, r) => {
    const o = r.weeks.reduce((a, s) => a.concat(s.days.slice()), t.slice());
    return n.concat(o.slice());
  }, t.slice());
}
function Ua(e, t, n, r) {
  const { numberOfMonths: o = 1 } = n, a = [];
  for (let s = 0; s < o; s++) {
    const i = r.addMonths(e, s);
    if (t && i > t) break;
    a.push(i);
  }
  return a;
}
function qt(e, t, n, r) {
  const { month: o, defaultMonth: a, today: s = r.today(), numberOfMonths: i = 1 } = e;
  let c = o || a || s;
  const { differenceInCalendarMonths: l, addMonths: d, startOfMonth: u } = r;
  return n && l(n, c) < i - 1 && (c = d(n, -1 * (i - 1))), t && l(c, t) < 0 && (c = t), u(c);
}
function Qa(e, t, n, r) {
  const { addDays: o, endOfBroadcastWeek: a, endOfISOWeek: s, endOfMonth: i, endOfWeek: c, getISOWeek: l, getWeek: d, startOfBroadcastWeek: u, startOfISOWeek: b, startOfWeek: m } = r, g = e.reduce((v, p) => {
    const x = n.broadcastCalendar ? u(p, r) : n.ISOWeek ? b(p) : m(p), M = n.broadcastCalendar ? a(p) : n.ISOWeek ? s(i(p)) : c(i(p)), D = t.filter((f) => f >= x && f <= M), w = n.broadcastCalendar ? 35 : 42;
    if (n.fixedWeeks && D.length < w) {
      const f = t.filter((A) => {
        const P = w - D.length;
        return A > M && A <= o(M, P);
      });
      D.push(...f);
    }
    const W = new Vo(p, D.reduce((f, A) => {
      const P = n.ISOWeek ? l(A) : d(A), H = f.find((Z) => Z.weekNumber === P), U = new un(A, p, r);
      return H ? H.days.push(U) : f.push(new Uo(P, [U])), f;
    }, []));
    return v.push(W), v;
  }, []);
  return n.reverseMonths ? g.reverse() : g;
}
function Ka(e, t) {
  let { startMonth: n, endMonth: r } = e;
  const { startOfYear: o, startOfDay: a, startOfMonth: s, endOfMonth: i, addYears: c, endOfYear: l, today: d } = t, u = e.captionLayout === "dropdown" || e.captionLayout === "dropdown-years";
  return n ? n = s(n) : !n && u && (n = o(c(e.today ?? d(), -100))), r ? r = i(r) : !r && u && (r = l(e.today ?? d())), [n && a(n), r && a(r)];
}
function Xa(e, t, n, r) {
  if (n.disableNavigation) return;
  const { pagedNavigation: o, numberOfMonths: a = 1 } = n, { startOfMonth: s, addMonths: i, differenceInCalendarMonths: c } = r, l = o ? a : 1, d = s(e);
  if (!t) return i(d, l);
  if (!(c(t, e) < a))
    return i(d, l);
}
function Ja(e, t, n, r) {
  if (n.disableNavigation) return;
  const { pagedNavigation: o, numberOfMonths: a } = n, { startOfMonth: s, addMonths: i, differenceInCalendarMonths: c } = r, l = o ? a ?? 1 : 1, d = s(e);
  if (!t) return i(d, -l);
  if (!(c(d, t) <= 0))
    return i(d, -l);
}
function La(e) {
  return e.reduce((t, n) => t.concat(n.weeks.slice()), [].slice());
}
function Ge(e, t) {
  const [n, r] = ut(e);
  return [t === void 0 ? n : t, r];
}
function es(e, t) {
  const [n, r] = Ka(e, t), { startOfMonth: o, endOfMonth: a } = t, s = qt(e, n, r, t), [i, c] = Ge(s, e.month ? s : void 0);
  fr(() => {
    c(qt(e, n, r, t));
  }, [e.timeZone]);
  const { months: l, weeks: d, days: u, previousMonth: b, nextMonth: m } = Ae(() => {
    const D = Ua(i, r, { numberOfMonths: e.numberOfMonths }, t), w = Qa(D, Za(D, e.endMonth ? a(e.endMonth) : void 0, {
      ISOWeek: e.ISOWeek,
      fixedWeeks: e.fixedWeeks,
      broadcastCalendar: e.broadcastCalendar
    }, t), {
      broadcastCalendar: e.broadcastCalendar,
      fixedWeeks: e.fixedWeeks,
      ISOWeek: e.ISOWeek,
      reverseMonths: e.reverseMonths
    }, t);
    return {
      months: w,
      weeks: La(w),
      days: Va(w),
      previousMonth: Ja(i, n, e, t),
      nextMonth: Xa(i, r, e, t)
    };
  }, [
    t,
    i.getTime(),
    r?.getTime(),
    n?.getTime(),
    e.disableNavigation,
    e.broadcastCalendar,
    e.endMonth?.getTime(),
    e.fixedWeeks,
    e.ISOWeek,
    e.numberOfMonths,
    e.pagedNavigation,
    e.reverseMonths
  ]), { disableNavigation: g, onMonthChange: v } = e, p = (D) => d.some((w) => w.days.some((W) => W.isEqualTo(D))), x = (D) => {
    if (g) return;
    let w = o(D);
    n && w < o(n) && (w = o(n)), r && w > o(r) && (w = o(r)), c(w), v?.(w);
  };
  return {
    months: l,
    weeks: d,
    days: u,
    navStart: n,
    navEnd: r,
    previousMonth: b,
    nextMonth: m,
    goToMonth: x,
    goToDay: (D) => {
      p(D) || x(D.date);
    }
  };
}
var se;
(function(e) {
  e[e.Today = 0] = "Today", e[e.Selected = 1] = "Selected", e[e.LastFocused = 2] = "LastFocused", e[e.FocusedModifier = 3] = "FocusedModifier";
})(se || (se = {}));
function Rt(e) {
  return !e[$.disabled] && !e[$.hidden] && !e[$.outside];
}
function ts(e, t, n, r) {
  let o, a = -1;
  for (const s of e) {
    const i = t(s);
    Rt(i) && (i[$.focused] && a < se.FocusedModifier ? (o = s, a = se.FocusedModifier) : r?.isEqualTo(s) && a < se.LastFocused ? (o = s, a = se.LastFocused) : n(s.date) && a < se.Selected ? (o = s, a = se.Selected) : i[$.today] && a < se.Today && (o = s, a = se.Today));
  }
  return o || (o = e.find((s) => Rt(t(s)))), o;
}
function ns(e, t, n, r, o, a, s) {
  const { ISOWeek: i, broadcastCalendar: c } = a, { addDays: l, addMonths: d, addWeeks: u, addYears: b, endOfBroadcastWeek: m, endOfISOWeek: g, endOfWeek: v, max: p, min: x, startOfBroadcastWeek: M, startOfISOWeek: D, startOfWeek: w } = s;
  let W = {
    day: l,
    week: u,
    month: d,
    year: b,
    startOfWeek: (f) => c ? M(f, s) : i ? D(f) : w(f),
    endOfWeek: (f) => c ? m(f) : i ? g(f) : v(f)
  }[e](n, t === "after" ? 1 : -1);
  return t === "before" && r ? W = p([r, W]) : t === "after" && o && (W = x([o, W])), W;
}
function xn(e, t, n, r, o, a, s, i = 0) {
  if (i > 365) return;
  const c = ns(e, t, n.date, r, o, a, s), l = !!(a.disabled && he(c, a.disabled, s)), d = !!(a.hidden && he(c, a.hidden, s)), u = new un(c, c, s);
  return !l && !d ? u : xn(e, t, u, r, o, a, s, i + 1);
}
function rs(e, t, n, r, o) {
  const { autoFocus: a } = e, [s, i] = ut(), c = ts(t.days, n, r || (() => !1), s), [l, d] = ut(a ? c : void 0);
  return {
    isFocusTarget: (g) => !!c?.isEqualTo(g),
    setFocused: d,
    focused: l,
    blur: () => {
      i(l), d(void 0);
    },
    moveFocus: (g, v) => {
      if (!l) return;
      const p = xn(g, v, l, t.navStart, t.navEnd, e, o);
      p && (e.disableNavigation && !t.days.some((x) => x.isEqualTo(p)) || (t.goToDay(p), d(p)));
    }
  };
}
function os(e, t) {
  const { selected: n, required: r, onSelect: o } = e, [a, s] = Ge(n, o ? n : void 0), i = o ? n : a, { isSameDay: c } = t, l = (m) => i?.some((g) => c(g, m)) ?? !1, { min: d, max: u } = e;
  return {
    selected: i,
    select: (m, g, v) => {
      let p = [...i ?? []];
      if (l(m)) {
        if (i?.length === d || r && i?.length === 1) return;
        p = i?.filter((x) => !c(x, m));
      } else i?.length === u ? p = [m] : p = [...p, m];
      return o || s(p), o?.(p, m, g, v), p;
    },
    isSelected: l
  };
}
function as(e, t, n = 0, r = 0, o = !1, a = ce) {
  const { from: s, to: i } = t || {}, { isSameDay: c, isAfter: l, isBefore: d } = a;
  let u;
  if (!s && !i) u = {
    from: e,
    to: n > 0 ? void 0 : e
  };
  else if (s && !i) c(s, e) ? n === 0 ? u = {
    from: s,
    to: e
  } : o ? u = {
    from: s,
    to: void 0
  } : u = void 0 : d(e, s) ? u = {
    from: e,
    to: s
  } : u = {
    from: s,
    to: e
  };
  else if (s && i) if (c(s, e) && c(i, e)) o ? u = {
    from: s,
    to: i
  } : u = void 0;
  else if (c(s, e)) u = {
    from: s,
    to: n > 0 ? void 0 : e
  };
  else if (c(i, e)) u = {
    from: e,
    to: n > 0 ? void 0 : e
  };
  else if (d(e, s)) u = {
    from: e,
    to: i
  };
  else if (l(e, s)) u = {
    from: s,
    to: e
  };
  else if (l(e, i)) u = {
    from: s,
    to: e
  };
  else throw new Error("Invalid range");
  if (u?.from && u?.to) {
    const b = a.differenceInCalendarDays(u.to, u.from);
    r > 0 && b > r ? u = {
      from: e,
      to: void 0
    } : n > 1 && b < n && (u = {
      from: e,
      to: void 0
    });
  }
  return u;
}
function ss(e, t, n = ce) {
  const r = Array.isArray(t) ? t : [t];
  let o = e.from;
  const a = n.differenceInCalendarDays(e.to, e.from), s = Math.min(a, 6);
  for (let i = 0; i <= s; i++) {
    if (r.includes(o.getDay())) return !0;
    o = n.addDays(o, 1);
  }
  return !1;
}
function zt(e, t, n = ce) {
  return fe(e, t.from, !1, n) || fe(e, t.to, !1, n) || fe(t, e.from, !1, n) || fe(t, e.to, !1, n);
}
function is(e, t, n = ce) {
  const r = Array.isArray(t) ? t : [t];
  if (r.filter((a) => typeof a != "function").some((a) => typeof a == "boolean" ? a : n.isDate(a) ? fe(e, a, !1, n) : hn(a, n) ? a.some((s) => fe(e, s, !1, n)) : ze(a) ? a.from && a.to ? zt(e, {
    from: a.from,
    to: a.to
  }, n) : !1 : fn(a) ? ss(e, a.dayOfWeek, n) : bt(a) ? n.isAfter(a.before, a.after) ? zt(e, {
    from: n.addDays(a.after, 1),
    to: n.addDays(a.before, -1)
  }, n) : he(e.from, a, n) || he(e.to, a, n) : vt(a) || wt(a) ? he(e.from, a, n) || he(e.to, a, n) : !1)) return !0;
  const o = r.filter((a) => typeof a == "function");
  if (o.length) {
    let a = e.from;
    const s = n.differenceInCalendarDays(e.to, e.from);
    for (let i = 0; i <= s; i++) {
      if (o.some((c) => c(a))) return !0;
      a = n.addDays(a, 1);
    }
  }
  return !1;
}
function cs(e, t) {
  const { disabled: n, excludeDisabled: r, resetOnSelect: o, selected: a, required: s, onSelect: i } = e, [c, l] = Ge(a, i ? a : void 0), d = i ? a : c;
  return {
    selected: d,
    select: (m, g, v) => {
      const { min: p, max: x } = e;
      let M;
      if (m) {
        const D = d?.from, w = d?.to, W = !!D && !!w, f = !!D && !!w && t.isSameDay(D, w) && t.isSameDay(m, D);
        o && (W || !d?.from) ? !s && f ? M = void 0 : M = {
          from: m,
          to: void 0
        } : M = as(m, d, p, x, s, t);
      }
      return r && n && M?.from && M.to && is({
        from: M.from,
        to: M.to
      }, n, t) && (M.from = m, M.to = void 0), i || l(M), i?.(M, m, g, v), M;
    },
    isSelected: (m) => d && fe(d, m, !1, t)
  };
}
function ls(e, t) {
  const { selected: n, required: r, onSelect: o } = e, [a, s] = Ge(n, o ? n : void 0), i = o ? n : a, { isSameDay: c } = t;
  return {
    selected: i,
    select: (u, b, m) => {
      let g = u;
      return !r && i && i && c(u, i) && (g = void 0), o || s(g), o?.(g, u, b, m), g;
    },
    isSelected: (u) => i ? c(i, u) : !1
  };
}
function us(e, t) {
  const n = ls(e, t), r = os(e, t), o = cs(e, t);
  switch (e.mode) {
    case "single":
      return n;
    case "multiple":
      return r;
    case "range":
      return o;
    default:
      return;
  }
}
function X(e, t) {
  return e instanceof ee && e.timeZone === t ? e : new ee(e, t);
}
function be(e, t, n) {
  if (!n) return X(e, t);
  const r = X(e, t), o = new ee(r.getFullYear(), r.getMonth(), r.getDate(), 12, 0, 0, t);
  return new Date(o.getTime());
}
function Gt(e, t, n) {
  return typeof e == "boolean" || typeof e == "function" ? e : e instanceof Date ? be(e, t, n) : Array.isArray(e) ? e.map((r) => r instanceof Date ? be(r, t, n) : r) : ze(e) ? {
    ...e,
    from: e.from ? X(e.from, t) : e.from,
    to: e.to ? X(e.to, t) : e.to
  } : bt(e) ? {
    before: be(e.before, t, n),
    after: be(e.after, t, n)
  } : vt(e) ? { after: be(e.after, t, n) } : wt(e) ? { before: be(e.before, t, n) } : e;
}
function st(e, t, n) {
  return e && (Array.isArray(e) ? e.map((r) => Gt(r, t, n)) : Gt(e, t, n));
}
function Ze(e) {
  let t = e;
  const n = t.timeZone;
  if (n && (t = {
    ...e,
    timeZone: n
  }, t.today && (t.today = X(t.today, n)), t.month && (t.month = X(t.month, n)), t.defaultMonth && (t.defaultMonth = X(t.defaultMonth, n)), t.startMonth && (t.startMonth = X(t.startMonth, n)), t.endMonth && (t.endMonth = X(t.endMonth, n)), t.mode === "single" && t.selected ? t.selected = X(t.selected, n) : t.mode === "multiple" && t.selected ? t.selected = t.selected?.map((O) => X(O, n)) : t.mode === "range" && t.selected && (t.selected = {
    from: t.selected.from ? X(t.selected.from, n) : t.selected.from,
    to: t.selected.to ? X(t.selected.to, n) : t.selected.to
  }), t.disabled !== void 0 && (t.disabled = st(t.disabled, n)), t.hidden !== void 0 && (t.hidden = st(t.hidden, n)), t.modifiers)) {
    const O = {};
    Object.keys(t.modifiers).forEach((C) => {
      O[C] = st(t.modifiers?.[C], n);
    }), t.modifiers = O;
  }
  const { components: r, formatters: o, labels: a, dateLib: s, locale: i, classNames: c } = Ae(() => {
    const O = {
      ...ln,
      ...t.locale
    }, C = t.broadcastCalendar ? 1 : t.weekStartsOn, S = t.noonSafe && t.timeZone ? ja(t.timeZone, {
      weekStartsOn: C,
      locale: O
    }) : void 0, j = t.dateLib && S ? {
      ...S,
      ...t.dateLib
    } : t.dateLib ?? S, _ = new ie({
      locale: O,
      weekStartsOn: C,
      firstWeekContainsDate: t.firstWeekContainsDate,
      useAdditionalWeekYearTokens: t.useAdditionalWeekYearTokens,
      useAdditionalDayOfYearTokens: t.useAdditionalDayOfYearTokens,
      timeZone: t.timeZone,
      numerals: t.numerals
    }, j);
    return {
      dateLib: _,
      components: ka(t.components),
      formatters: Ea(t.formatters),
      labels: Ba(t.labels, _.options),
      locale: O,
      classNames: {
        ...mn(),
        ...t.classNames
      }
    };
  }, [
    t.locale,
    t.broadcastCalendar,
    t.weekStartsOn,
    t.firstWeekContainsDate,
    t.useAdditionalWeekYearTokens,
    t.useAdditionalDayOfYearTokens,
    t.timeZone,
    t.numerals,
    t.dateLib,
    t.noonSafe,
    t.components,
    t.formatters,
    t.labels,
    t.classNames
  ]);
  t.today || (t = {
    ...t,
    today: s.today()
  });
  const { captionLayout: l, mode: d, navLayout: u, numberOfMonths: b = 1, onDayBlur: m, onDayClick: g, onDayFocus: v, onDayKeyDown: p, onDayMouseEnter: x, onDayMouseLeave: M, onNextClick: D, onPrevClick: w, showWeekNumber: W, styles: f } = t, { formatCaption: A, formatDay: P, formatMonthDropdown: H, formatWeekNumber: U, formatWeekNumberHeader: Z, formatWeekdayName: Q, formatYearDropdown: le } = o, N = es(t, s), { days: F, months: z, navStart: te, navEnd: ne, previousMonth: V, nextMonth: re, goToMonth: ue } = N, Qe = Ma(F, t, te, ne, s), { isSelected: Ke, select: Xe, selected: Be } = us(t, s) ?? {}, { blur: Nt, focused: xt, isFocusTarget: Fn, moveFocus: St, setFocused: Ie } = rs(t, N, Qe, Ke ?? (() => !1), s), { labelDayButton: Bn, labelGridcell: In, labelGrid: An, labelMonthDropdown: Hn, labelNav: Wt, labelPrevious: $n, labelNext: jn, labelWeekday: qn, labelWeekNumber: Rn, labelWeekNumberHeader: zn, labelYearDropdown: Gn } = a, Zn = Ae(() => Ha(s, t.ISOWeek, t.broadcastCalendar, t.today), [
    s,
    t.ISOWeek,
    t.broadcastCalendar,
    t.today
  ]), Ct = d !== void 0 || g !== void 0, Je = L(() => {
    V && (ue(V), w?.(V));
  }, [
    V,
    ue,
    w
  ]), Le = L(() => {
    re && (ue(re), D?.(re));
  }, [
    ue,
    re,
    D
  ]), Vn = L((O, C) => (S) => {
    S.preventDefault(), S.stopPropagation(), Ie(O), !C.disabled && (Xe?.(O.date, C, S), g?.(O.date, C, S));
  }, [
    Xe,
    g,
    Ie
  ]), Un = L((O, C) => (S) => {
    Ie(O), v?.(O.date, C, S);
  }, [v, Ie]), Qn = L((O, C) => (S) => {
    Nt(), m?.(O.date, C, S);
  }, [Nt, m]), Kn = L((O, C) => (S) => {
    const j = {
      ArrowLeft: [S.shiftKey ? "month" : "day", t.dir === "rtl" ? "after" : "before"],
      ArrowRight: [S.shiftKey ? "month" : "day", t.dir === "rtl" ? "before" : "after"],
      ArrowDown: [S.shiftKey ? "year" : "week", "after"],
      ArrowUp: [S.shiftKey ? "year" : "week", "before"],
      PageUp: [S.shiftKey ? "year" : "month", "before"],
      PageDown: [S.shiftKey ? "year" : "month", "after"],
      Home: ["startOfWeek", "before"],
      End: ["endOfWeek", "after"]
    };
    if (j[S.key]) {
      S.preventDefault(), S.stopPropagation();
      const [_, de] = j[S.key];
      St(_, de);
    }
    p?.(O.date, C, S);
  }, [
    St,
    p,
    t.dir
  ]), Xn = L((O, C) => (S) => {
    x?.(O.date, C, S);
  }, [x]), Jn = L((O, C) => (S) => {
    M?.(O.date, C, S);
  }, [M]), Ln = L((O, C) => (S) => {
    const j = Number(S.target.value), _ = s.setMonth(s.startOfMonth(O), j);
    ue(s.addMonths(_, -C));
  }, [s, ue]), er = L((O, C) => (S) => {
    const j = Number(S.target.value), _ = s.setYear(s.startOfMonth(O), j);
    ue(s.addMonths(_, -C));
  }, [s, ue]), { className: tr, style: nr } = Ae(() => ({
    className: [c[y.Root], t.className].filter(Boolean).join(" "),
    style: {
      ...f?.[y.Root],
      ...t.style
    }
  }), [
    c,
    t.className,
    t.style,
    f
  ]), rr = Oa(t), Tt = (O) => {
    const C = f?.[y.Dropdown], S = f?.[O];
    if (!(!C && !S))
      return {
        ...C,
        ...S
      };
  }, _t = He(null);
  Ga(_t, !!t.animate, {
    classNames: c,
    months: z,
    focused: xt,
    dateLib: s
  });
  const or = {
    dayPickerProps: t,
    selected: Be,
    select: Xe,
    isSelected: Ke,
    months: z,
    nextMonth: re,
    previousMonth: V,
    goToMonth: ue,
    getModifiers: Qe,
    components: r,
    classNames: c,
    styles: f,
    labels: a,
    formatters: o
  };
  return h.createElement(dn.Provider, { value: or }, h.createElement(r.Root, {
    rootRef: t.animate ? _t : void 0,
    className: tr,
    style: nr,
    dir: t.dir,
    id: t.id,
    lang: t.lang ?? i.code,
    nonce: t.nonce,
    title: t.title,
    role: t.role,
    "aria-label": t["aria-label"],
    "aria-labelledby": t["aria-labelledby"],
    ...rr
  }, h.createElement(r.Months, {
    className: c[y.Months],
    style: f?.[y.Months]
  }, !t.hideNavigation && !u && h.createElement(r.Nav, {
    "data-animated-nav": t.animate ? "true" : void 0,
    className: c[y.Nav],
    style: f?.[y.Nav],
    "aria-label": Wt(),
    onPreviousClick: Je,
    onNextClick: Le,
    previousMonth: V,
    nextMonth: re
  }), z.map((O, C) => {
    const S = t.reverseMonths ? z.length - 1 - C : C;
    return h.createElement(r.Month, {
      "data-animated-month": t.animate ? "true" : void 0,
      className: c[y.Month],
      style: f?.[y.Month],
      key: C,
      displayIndex: C,
      calendarMonth: O
    }, u === "around" && !t.hideNavigation && C === 0 && h.createElement(r.PreviousMonthButton, {
      type: "button",
      className: c[y.PreviousMonthButton],
      style: f?.[y.PreviousMonthButton],
      tabIndex: V ? void 0 : -1,
      "aria-disabled": V ? void 0 : !0,
      "aria-label": $n(V),
      onClick: Je,
      "data-animated-button": t.animate ? "true" : void 0
    }, h.createElement(r.Chevron, {
      disabled: V ? void 0 : !0,
      className: c[y.Chevron],
      style: f?.[y.Chevron],
      orientation: t.dir === "rtl" ? "right" : "left"
    })), h.createElement(r.MonthCaption, {
      "data-animated-caption": t.animate ? "true" : void 0,
      className: c[y.MonthCaption],
      style: f?.[y.MonthCaption],
      calendarMonth: O,
      displayIndex: C
    }, l?.startsWith("dropdown") ? h.createElement(r.DropdownNav, {
      className: c[y.Dropdowns],
      style: f?.[y.Dropdowns]
    }, (() => {
      const j = l === "dropdown" || l === "dropdown-months" ? h.createElement(r.MonthsDropdown, {
        key: "month",
        className: c[y.MonthsDropdown],
        "aria-label": Hn(),
        disabled: !!t.disableNavigation,
        onChange: Ln(O.date, S),
        options: Ia(O.date, te, ne, o, s),
        style: Tt(y.MonthsDropdown),
        value: s.getMonth(O.date)
      }) : h.createElement("span", { key: "month" }, H(O.date, s)), _ = l === "dropdown" || l === "dropdown-years" ? h.createElement(r.YearsDropdown, {
        key: "year",
        className: c[y.YearsDropdown],
        "aria-label": Gn(s.options),
        disabled: !!t.disableNavigation,
        onChange: er(O.date, S),
        options: $a(te, ne, o, s, !!t.reverseYears),
        style: Tt(y.YearsDropdown),
        value: s.getYear(O.date)
      }) : h.createElement("span", { key: "year" }, le(O.date, s));
      return s.getMonthYearOrder() === "year-first" ? [_, j] : [j, _];
    })(), h.createElement("span", {
      role: "status",
      "aria-live": "polite",
      style: {
        border: 0,
        clip: "rect(0 0 0 0)",
        height: "1px",
        margin: "-1px",
        overflow: "hidden",
        padding: 0,
        position: "absolute",
        width: "1px",
        whiteSpace: "nowrap",
        wordWrap: "normal"
      }
    }, A(O.date, s.options, s))) : h.createElement(r.CaptionLabel, {
      className: c[y.CaptionLabel],
      style: f?.[y.CaptionLabel],
      role: "status",
      "aria-live": "polite"
    }, A(O.date, s.options, s))), u === "around" && !t.hideNavigation && C === b - 1 && h.createElement(r.NextMonthButton, {
      type: "button",
      className: c[y.NextMonthButton],
      style: f?.[y.NextMonthButton],
      tabIndex: re ? void 0 : -1,
      "aria-disabled": re ? void 0 : !0,
      "aria-label": jn(re),
      onClick: Le,
      "data-animated-button": t.animate ? "true" : void 0
    }, h.createElement(r.Chevron, {
      disabled: re ? void 0 : !0,
      className: c[y.Chevron],
      style: f?.[y.Chevron],
      orientation: t.dir === "rtl" ? "left" : "right"
    })), C === b - 1 && u === "after" && !t.hideNavigation && h.createElement(r.Nav, {
      "data-animated-nav": t.animate ? "true" : void 0,
      className: c[y.Nav],
      style: f?.[y.Nav],
      "aria-label": Wt(),
      onPreviousClick: Je,
      onNextClick: Le,
      previousMonth: V,
      nextMonth: re
    }), h.createElement(r.MonthGrid, {
      role: "grid",
      "aria-multiselectable": d === "multiple" || d === "range",
      "aria-label": An(O.date, s.options, s) || void 0,
      className: c[y.MonthGrid],
      style: f?.[y.MonthGrid]
    }, !t.hideWeekdays && h.createElement(r.Weekdays, {
      "data-animated-weekdays": t.animate ? "true" : void 0,
      className: c[y.Weekdays],
      style: f?.[y.Weekdays]
    }, W && h.createElement(r.WeekNumberHeader, {
      "aria-label": zn(s.options),
      className: c[y.WeekNumberHeader],
      style: f?.[y.WeekNumberHeader],
      scope: "col"
    }, Z()), Zn.map((j) => h.createElement(r.Weekday, {
      "aria-label": qn(j, s.options, s),
      className: c[y.Weekday],
      key: String(j),
      style: f?.[y.Weekday],
      scope: "col"
    }, Q(j, s.options, s)))), h.createElement(r.Weeks, {
      "data-animated-weeks": t.animate ? "true" : void 0,
      className: c[y.Weeks],
      style: f?.[y.Weeks]
    }, O.weeks.map((j) => h.createElement(r.Week, {
      className: c[y.Week],
      key: j.weekNumber,
      style: f?.[y.Week],
      week: j
    }, W && h.createElement(r.WeekNumber, {
      week: j,
      style: f?.[y.WeekNumber],
      "aria-label": Rn(j.weekNumber, { locale: i }),
      className: c[y.WeekNumber],
      scope: "row",
      role: "rowheader"
    }, U(j.weekNumber, s)), j.days.map((_) => {
      const { date: de } = _, T = Qe(_);
      if (T[$.focused] = !T.hidden && !!xt?.isEqualTo(_), T[ae.selected] = Ke?.(de) || T.selected, ze(Be)) {
        const { from: et, to: tt } = Be;
        T[ae.range_start] = !!(et && tt && s.isSameDay(de, et)), T[ae.range_end] = !!(et && tt && s.isSameDay(de, tt)), T[ae.range_middle] = fe(Be, de, !0, s);
      }
      const ar = Aa(T, f, t.modifiersStyles), sr = Da(T, c, t.modifiersClassNames), ir = !Ct && !T.hidden ? In(de, T, s.options, s) : void 0;
      return h.createElement(r.Day, {
        key: `${_.isoDate}_${_.displayMonthId}`,
        day: _,
        modifiers: T,
        className: sr.join(" "),
        style: ar,
        role: "gridcell",
        "aria-selected": T.selected || void 0,
        "aria-label": ir,
        "data-day": _.isoDate,
        "data-month": _.outside ? _.dateMonthId : void 0,
        "data-selected": T.selected || void 0,
        "data-disabled": T.disabled || void 0,
        "data-hidden": T.hidden || void 0,
        "data-outside": _.outside || void 0,
        "data-focused": T.focused || void 0,
        "data-today": T.today || void 0
      }, !T.hidden && Ct ? h.createElement(r.DayButton, {
        className: c[y.DayButton],
        style: f?.[y.DayButton],
        type: "button",
        day: _,
        modifiers: T,
        disabled: !T.focused && T.disabled || void 0,
        "aria-disabled": T.focused && T.disabled || void 0,
        tabIndex: Fn(_) ? 0 : -1,
        "aria-label": Bn(de, T, s.options, s),
        onClick: Vn(_, T),
        onBlur: Qn(_, T),
        onFocus: Un(_, T),
        onKeyDown: Kn(_, T),
        onMouseEnter: Xn(_, T),
        onMouseLeave: Jn(_, T)
      }, P(de, s.options, s)) : !T.hidden && P(_.date, s.options, s));
    }))))));
  })), t.footer && h.createElement(r.Footer, {
    className: c[y.Footer],
    style: f?.[y.Footer],
    role: "status",
    "aria-live": "polite"
  }, t.footer)));
}
var G = mn(), _e = "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground", Zt = "size-[26px] flex items-center justify-center rounded-[10px] shadow-sm hover:bg-accent p-0 select-none transition-[color,background-color,transform] duration-200 ease-smooth motion-reduce:transition-none active:scale-[0.90] motion-reduce:active:scale-100", Mt = "inline-flex items-center gap-2 h-9 rounded-xl border border-input bg-background text-sm font-normal shadow-xs transition-[color,background-color,border-color,box-shadow,transform] duration-200 ease-smooth motion-reduce:transition-none active:scale-[0.98] motion-reduce:active:scale-100", Dt = "hover:bg-accent focus-visible:outline-none focus-visible:bg-background focus-visible:border-ring focus-visible:shadow-[var(--shadow-focus-ring-muted)]", Vt = "w-full min-h-[44px] py-2.5 px-3 text-sm font-normal rounded-md transition-[color,background-color,transform] duration-200 ease-smooth motion-reduce:transition-none active:scale-[0.97] motion-reduce:active:scale-100", Sn = 5;
function ds(e) {
  return Number.isFinite(e) && e > 0 ? Math.floor(e) : Sn;
}
function Wn({ orientation: e }) {
  return e === "left" ? /* @__PURE__ */ k(ct, { className: "size-4" }) : /* @__PURE__ */ k(lt, { className: "size-4" });
}
Wn.displayName = "DatePickerChevron";
var Ve = { formatWeekdayName: (e) => K(e, "EEEEEE") };
function Ue(e, t, n) {
  return I.useMemo(() => {
    const r = [];
    if (e && r.push((o) => o < e), t && r.push((o) => o > t), n && (typeof n == "function" ? r.push(n) : r.push((o) => n.some((a) => a.toDateString() === o.toDateString()))), r.length !== 0)
      return (o) => r.some((a) => a(o));
  }, [
    e,
    t,
    n
  ]);
}
function it(e) {
  if (!e) return {
    hours: 12,
    minutes: 0
  };
  const [t, n] = e.split(":").map(Number);
  return {
    hours: t,
    minutes: n
  };
}
function Cn({ className: e, day: t, modifiers: n, ...r }) {
  const o = I.useRef(null);
  I.useEffect(() => {
    n.focused && o.current?.focus();
  }, [n.focused]);
  const a = n.selected && !n.range_start && !n.range_end && !n.range_middle, s = n.range_start, i = n.range_end, c = n.range_middle, l = n.today, d = n.outside, u = n.disabled;
  return /* @__PURE__ */ k("span", {
    className: B("relative flex items-center justify-center size-8", c && "bg-accent", s && !i && "bg-linear-to-l from-accent to-transparent", i && !s && "bg-linear-to-r from-accent to-transparent", s && i && "bg-transparent"),
    children: /* @__PURE__ */ k("button", {
      ref: o,
      type: "button",
      "data-day": t.date.toLocaleDateString(),
      "data-selected": a,
      "data-range-start": s,
      "data-range-end": i,
      "data-range-middle": c,
      disabled: u,
      className: B("relative flex items-center justify-center size-8 rounded-md text-sm font-normal transition-[color,background-color,transform] duration-200 ease-smooth motion-reduce:transition-none select-none active:scale-[0.92] motion-reduce:active:scale-100", "text-card-foreground hover:bg-accent hover:text-accent-foreground", d && "text-muted-foreground", l && !a && !s && !i && !c && _e, a && _e, (s || i) && _e, c && "bg-transparent text-accent-foreground rounded-none hover:bg-accent/80", u && "text-muted-foreground cursor-not-allowed hover:bg-transparent", G.day, e),
      ...r
    })
  });
}
function kt({ showNav: e = !1, isRange: t = !1 } = {}) {
  return {
    root: B("w-fit", G.root),
    months: B(t ? "flex gap-2 flex-row relative" : "flex flex-col relative", G.months),
    month: B("flex flex-col w-full gap-4", G.month),
    nav: e ? B("flex items-center gap-1 w-full absolute top-0 inset-x-0 justify-between", G.nav) : B("hidden", G.nav),
    button_previous: e ? B(Zt, G.button_previous) : void 0,
    button_next: e ? B(Zt, G.button_next) : void 0,
    month_caption: e ? B("flex items-center justify-center h-[26px] pt-1", G.month_caption) : B("hidden", G.month_caption),
    caption_label: e ? B("text-sm font-medium select-none text-foreground", G.caption_label) : void 0,
    month_grid: B("w-full border-collapse", G.month_grid),
    weekdays: B("flex", G.weekdays),
    weekday: B("text-muted-foreground font-normal text-xs w-8 flex items-center justify-center py-0.5", G.weekday),
    week: B("flex w-full mt-2", G.week),
    day: B("relative p-0 text-center select-none", G.day),
    outside: B("text-muted-foreground", G.outside),
    disabled: B("text-muted-foreground cursor-not-allowed", G.disabled),
    hidden: B("invisible", G.hidden),
    range_start: "rounded-l-md",
    range_middle: "rounded-none",
    range_end: "rounded-r-md"
  };
}
var Tn = kt(), fs = kt({ showNav: !0 }), hs = kt({
  showNav: !0,
  isRange: !0
}), _n = {
  DayButton: Cn,
  Chevron: Wn
}, Yn = { DayButton: Cn };
function En({ value: e, onChange: t, placeholder: n = "Pick a date", disabled: r = !1, className: o, dateFormat: a = "MMM d, yyyy", minDate: s, maxDate: i, disabledDates: c, dir: l = "ltr" }) {
  const [d, u] = I.useState(!1), [b, m] = I.useState(e || /* @__PURE__ */ new Date());
  I.useEffect(() => {
    d && m(e || /* @__PURE__ */ new Date());
  }, [d, e]);
  const g = (p) => {
    t?.(p), u(!1);
  }, v = Ue(s, i, c);
  return /* @__PURE__ */ q(qe, {
    open: d,
    onOpenChange: u,
    children: [/* @__PURE__ */ q(je, {
      "data-slot": "date-picker-trigger",
      disabled: r,
      className: B(Mt, "px-3", Dt, e ? "text-foreground" : "text-muted-foreground", r && "opacity-50 cursor-not-allowed", o),
      children: [/* @__PURE__ */ k(mt, { className: "size-4 shrink-0" }), /* @__PURE__ */ k("span", {
        className: "truncate leading-5",
        children: e ? K(e, a) : n
      })]
    }), /* @__PURE__ */ k($e, {
      align: l === "rtl" ? "end" : "start",
      sideOffset: 4,
      className: "w-auto p-0 rounded-xl border-0 shadow-sm",
      children: /* @__PURE__ */ k(Ze, {
        mode: "single",
        selected: e,
        onSelect: g,
        month: b,
        onMonthChange: m,
        disabled: v,
        showOutsideDays: !0,
        weekStartsOn: 0,
        dir: l,
        className: "p-3",
        classNames: fs,
        formatters: Ve,
        components: _n
      })
    })]
  });
}
function ms({ value: e, onChange: t, placeholder: n = "Pick a date", disabled: r = !1, className: o, dateFormat: a = "MMM d, yyyy", minDate: s, maxDate: i, disabledDates: c, dir: l = "ltr" }) {
  const [d, u] = I.useState(!1), [b, m] = I.useState(e?.from || /* @__PURE__ */ new Date());
  I.useEffect(() => {
    d && m(e?.from || /* @__PURE__ */ new Date());
  }, [d, e]);
  const g = (M) => {
    t?.(M), M?.from && M?.to && u(!1);
  }, v = Ue(s, i, c), p = e?.from || e?.to, x = () => e?.from ? e?.to ? `${K(e.from, a)} - ${K(e.to, a)}` : K(e.from, a) : n;
  return /* @__PURE__ */ q(qe, {
    open: d,
    onOpenChange: u,
    children: [/* @__PURE__ */ q(je, {
      "data-slot": "date-range-picker-trigger",
      disabled: r,
      className: B(Mt, "px-4", Dt, p ? "text-foreground" : "text-muted-foreground", r && "opacity-50 cursor-not-allowed", o),
      children: [/* @__PURE__ */ k(mt, { className: "size-4 shrink-0" }), /* @__PURE__ */ k("span", {
        className: "truncate leading-5",
        children: x()
      })]
    }), /* @__PURE__ */ k($e, {
      align: l === "rtl" ? "end" : "start",
      sideOffset: 4,
      className: "w-auto p-0 rounded-xl border-0 shadow-sm",
      children: /* @__PURE__ */ k(Ze, {
        mode: "range",
        selected: e,
        onSelect: g,
        month: b,
        onMonthChange: m,
        numberOfMonths: 2,
        disabled: v,
        showOutsideDays: !0,
        weekStartsOn: 0,
        dir: l,
        className: "p-3",
        classNames: hs,
        formatters: Ve,
        components: _n
      })
    })]
  });
}
function ys({ value: e, onChange: t, placeholder: n = "Select time", disabled: r = !1, className: o, minTime: a, maxTime: s, minuteStep: i = Sn, dir: c = "ltr", use24Hour: l = !0 }) {
  const [d, u] = I.useState(!1), [b, m] = I.useState(e), g = c === "rtl", v = ds(i), { hours: p, minutes: x } = it(b);
  I.useEffect(() => {
    d && m(e);
  }, [d, e]);
  const M = I.useMemo(() => l ? Array.from({ length: 24 }, (N, F) => F) : Array.from({ length: 12 }, (N, F) => F + 1), [l]), D = I.useMemo(() => Array.from({ length: Math.ceil(60 / v) }, (N, F) => F * v), [v]), w = I.useCallback((N, F) => {
    const z = N * 60 + F;
    if (a) {
      const [te, ne] = a.split(":").map(Number);
      if (z < te * 60 + ne) return !0;
    }
    if (s) {
      const [te, ne] = s.split(":").map(Number);
      if (z > te * 60 + ne) return !0;
    }
    return !1;
  }, [a, s]), W = (N) => {
    m(`${N.toString().padStart(2, "0")}:${x.toString().padStart(2, "0")}`);
  }, f = (N) => {
    m(`${p.toString().padStart(2, "0")}:${N.toString().padStart(2, "0")}`);
  }, A = () => {
    t?.(b), u(!1);
  }, P = () => {
    m(e), u(!1);
  }, H = () => {
    const N = /* @__PURE__ */ new Date(), F = N.getHours(), z = Math.floor(N.getMinutes() / v) * v;
    m(`${F.toString().padStart(2, "0")}:${z.toString().padStart(2, "0")}`);
  }, U = (N) => {
    if (!N) return n;
    if (l) return N;
    const { hours: F, minutes: z } = it(N), te = F >= 12 ? "PM" : "AM";
    return `${F % 12 || 12}:${z.toString().padStart(2, "0")} ${te}`;
  }, Z = !!e, Q = I.useRef(null), le = I.useRef(null);
  return I.useEffect(() => {
    if (!d) return;
    const N = b || e, { hours: F, minutes: z } = N ? it(N) : {
      hours: 12,
      minutes: 0
    }, te = setTimeout(() => {
      if (Q.current) {
        const ne = l ? F : (F % 12 || 12) - 1, V = Q.current.children[ne];
        V && V.scrollIntoView({
          block: "center",
          behavior: "instant"
        });
      }
      if (le.current) {
        const ne = Math.floor(z / v), V = le.current.children[ne];
        V && V.scrollIntoView({
          block: "center",
          behavior: "instant"
        });
      }
    }, 0);
    return () => clearTimeout(te);
  }, [
    d,
    b,
    e,
    l,
    v
  ]), /* @__PURE__ */ q(qe, {
    open: d,
    onOpenChange: u,
    children: [/* @__PURE__ */ q(je, {
      "data-slot": "time-picker-trigger",
      disabled: r,
      className: B(Mt, "px-3", Dt, Z ? "text-foreground" : "text-muted-foreground", r && "opacity-50 cursor-not-allowed", o),
      children: [/* @__PURE__ */ k(cr, { className: "size-4 shrink-0" }), /* @__PURE__ */ k("span", {
        className: "truncate leading-5",
        children: U(e)
      })]
    }), /* @__PURE__ */ k($e, {
      align: g ? "end" : "start",
      sideOffset: 4,
      className: "w-[280px] max-w-[calc(100vw-2rem)] p-0 rounded-xl border-0 shadow-sm",
      children: /* @__PURE__ */ q("div", {
        className: "flex flex-col",
        dir: c,
        children: [/* @__PURE__ */ q("div", {
          className: "px-4 py-4 flex flex-col gap-3",
          children: [/* @__PURE__ */ q("div", {
            className: "flex items-start gap-3",
            children: [/* @__PURE__ */ k("div", {
              className: "flex-1",
              children: /* @__PURE__ */ k("div", {
                role: "status",
                "aria-live": "polite",
                className: "flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs items-center justify-center font-medium",
                children: b ? U(b) : "Select time"
              })
            }), /* @__PURE__ */ k(we, {
              variant: "secondary",
              className: "shrink-0",
              onClick: H,
              children: "Now"
            })]
          }), /* @__PURE__ */ q("div", {
            className: "flex gap-2",
            children: [
              /* @__PURE__ */ q("div", {
                className: "flex-1 flex flex-col",
                children: [/* @__PURE__ */ k("div", {
                  className: "text-xs font-normal text-muted-foreground text-center mb-2",
                  children: g ? "ساعة" : "Hour"
                }), /* @__PURE__ */ k("div", {
                  ref: Q,
                  role: "listbox",
                  "aria-label": g ? "ساعة" : "Hour",
                  className: "h-[200px] overflow-y-auto scrollbar-thin scrollbar-thumb-border-tertiary scrollbar-track-transparent",
                  children: M.map((N) => {
                    const F = l ? N === p : N === (p % 12 || 12), z = w(N, x);
                    return /* @__PURE__ */ k("button", {
                      type: "button",
                      role: "option",
                      "aria-selected": F,
                      disabled: z,
                      onClick: () => W(N),
                      className: B(Vt, "hover:bg-accent hover:text-accent-foreground", F && _e, z && "text-muted-foreground cursor-not-allowed hover:bg-transparent"),
                      children: N.toString().padStart(2, "0")
                    }, N);
                  })
                })]
              }),
              /* @__PURE__ */ k("div", {
                className: "flex items-center justify-center text-2xl font-bold text-muted-foreground pt-6",
                children: ":"
              }),
              /* @__PURE__ */ q("div", {
                className: "flex-1 flex flex-col",
                children: [/* @__PURE__ */ k("div", {
                  className: "text-xs font-normal text-muted-foreground text-center mb-2",
                  children: g ? "دقيقة" : "Min"
                }), /* @__PURE__ */ k("div", {
                  ref: le,
                  role: "listbox",
                  "aria-label": g ? "دقيقة" : "Minutes",
                  className: "h-[200px] overflow-y-auto scrollbar-thin scrollbar-thumb-border-tertiary scrollbar-track-transparent",
                  children: D.map((N) => {
                    const F = N === x, z = w(p, N);
                    return /* @__PURE__ */ k("button", {
                      type: "button",
                      role: "option",
                      "aria-selected": F,
                      disabled: z,
                      onClick: () => f(N),
                      className: B(Vt, "hover:bg-accent hover:text-accent-foreground", F && _e, z && "text-muted-foreground cursor-not-allowed hover:bg-transparent"),
                      children: N.toString().padStart(2, "0")
                    }, N);
                  })
                })]
              })
            ]
          })]
        }), /* @__PURE__ */ q("div", {
          className: "flex gap-3 p-4 border-t border-border",
          children: [/* @__PURE__ */ k(we, {
            variant: "secondary",
            className: "flex-1",
            onClick: P,
            children: g ? "إلغاء" : "Cancel"
          }), /* @__PURE__ */ k(we, {
            variant: "primary",
            className: "flex-1",
            onClick: A,
            children: g ? "تطبيق" : "Apply"
          })]
        })]
      })
    })]
  });
}
function Ot({ open: e, onOpenChange: t, disabled: n = !1, className: r, dir: o = "ltr", triggerLabel: a, month: s, onMonthChange: i, displayContent: c, onToday: l, onApply: d, onCancel: u, children: b }) {
  const m = o === "rtl", g = () => i((p) => new Date(p.getFullYear(), p.getMonth() - 1, 1)), v = () => i((p) => new Date(p.getFullYear(), p.getMonth() + 1, 1));
  return /* @__PURE__ */ q(qe, {
    open: e,
    onOpenChange: t,
    children: [/* @__PURE__ */ q(je, {
      "data-slot": "month-year-filter-trigger",
      disabled: n,
      className: B("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted text-sm font-medium transition-colors duration-200 ease-smooth motion-reduce:transition-none", "hover:bg-surface-1 focus-visible:outline-none", "focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-border", "text-foreground", n && "opacity-50 cursor-not-allowed", e && "ring-2 ring-offset-2 ring-border", r),
      children: [/* @__PURE__ */ k("span", {
        className: "px-0.5",
        children: a
      }), /* @__PURE__ */ k(mt, { className: "size-3.5 text-foreground" })]
    }), /* @__PURE__ */ k($e, {
      align: m ? "end" : "start",
      sideOffset: 8,
      className: "w-[328px] max-w-[calc(100vw-2rem)] p-0 rounded-xl border border-border shadow-xl",
      children: /* @__PURE__ */ q("div", {
        className: "flex flex-col",
        dir: o,
        children: [/* @__PURE__ */ q("div", {
          className: "px-6 py-5 flex flex-col gap-3",
          children: [
            /* @__PURE__ */ q("div", {
              className: "flex items-center justify-between pb-1",
              children: [
                /* @__PURE__ */ k("button", {
                  type: "button",
                  onClick: g,
                  "aria-label": "Previous month",
                  className: "p-1.5 rounded-md hover:bg-muted text-muted-foreground transition-colors duration-200 ease-smooth motion-reduce:transition-none",
                  children: m ? /* @__PURE__ */ k(lt, { className: "size-5" }) : /* @__PURE__ */ k(ct, { className: "size-5" })
                }),
                /* @__PURE__ */ q("div", {
                  className: "flex items-center gap-2",
                  children: [/* @__PURE__ */ k("span", {
                    className: "text-base font-semibold text-secondary-foreground",
                    children: K(s, "MMMM")
                  }), /* @__PURE__ */ k("span", {
                    className: "text-base font-semibold text-secondary-foreground",
                    children: K(s, "yyyy")
                  })]
                }),
                /* @__PURE__ */ k("button", {
                  type: "button",
                  onClick: v,
                  "aria-label": "Next month",
                  className: "p-1.5 rounded-md hover:bg-muted text-muted-foreground transition-colors duration-200 ease-smooth motion-reduce:transition-none",
                  children: m ? /* @__PURE__ */ k(ct, { className: "size-5" }) : /* @__PURE__ */ k(lt, { className: "size-5" })
                })
              ]
            }),
            /* @__PURE__ */ q("div", {
              className: "flex items-start gap-3",
              children: [/* @__PURE__ */ k("div", {
                className: "flex h-10 w-full flex-1 rounded-lg border border-border bg-background px-3 py-2 text-base text-foreground shadow-sm",
                children: c
              }), /* @__PURE__ */ k(we, {
                variant: "secondary",
                className: "shrink-0",
                onClick: l,
                children: "Today"
              })]
            }),
            b
          ]
        }), /* @__PURE__ */ q("div", {
          className: "flex gap-3 p-4 border-t border-border",
          children: [/* @__PURE__ */ k(we, {
            variant: "secondary",
            className: "flex-1",
            onClick: u,
            children: "Cancel"
          }), /* @__PURE__ */ k(we, {
            appearance: "gradient",
            variant: "primary",
            className: "flex-1",
            onClick: d,
            children: "Apply"
          })]
        })]
      })
    })]
  });
}
Ot.displayName = "DateFilterPopoverBase";
function gs({ value: e, onChange: t, placeholder: n = "Select date", disabled: r = !1, className: o, dateFormat: a = "d/M/yyyy", minDate: s, maxDate: i, disabledDates: c, dir: l = "ltr" }) {
  const [d, u] = I.useState(!1), [b, m] = I.useState(e || /* @__PURE__ */ new Date()), [g, v] = I.useState(e);
  I.useEffect(() => {
    d && (v(e), m(e || /* @__PURE__ */ new Date()));
  }, [d, e]);
  const p = Ue(s, i, c);
  return /* @__PURE__ */ k(Ot, {
    open: d,
    onOpenChange: u,
    disabled: r,
    className: o,
    dir: l,
    triggerLabel: e ? K(e, a) : n,
    month: b,
    onMonthChange: m,
    displayContent: g ? K(g, a) : /* @__PURE__ */ k("span", {
      className: "text-muted-foreground",
      children: "Select date"
    }),
    onToday: () => {
      const x = /* @__PURE__ */ new Date();
      v(x), m(x);
    },
    onApply: () => {
      t?.(g), u(!1);
    },
    onCancel: () => {
      v(e), u(!1);
    },
    children: /* @__PURE__ */ k(Ze, {
      mode: "single",
      selected: g,
      onSelect: v,
      month: b,
      onMonthChange: m,
      disabled: p,
      showOutsideDays: !0,
      weekStartsOn: 1,
      dir: l,
      className: "p-0",
      classNames: Tn,
      formatters: Ve,
      components: Yn
    })
  });
}
function ps({ value: e, onChange: t, placeholder: n = "Select dates", disabled: r = !1, className: o, dateFormat: a = "d/M/yyyy", minDate: s, maxDate: i, disabledDates: c, dir: l = "ltr" }) {
  const [d, u] = I.useState(!1), [b, m] = I.useState(e?.from || /* @__PURE__ */ new Date()), [g, v] = I.useState(e);
  I.useEffect(() => {
    d && (v(e), m(e?.from || /* @__PURE__ */ new Date()));
  }, [d, e]);
  const p = Ue(s, i, c), x = () => e?.from ? e?.to ? `${K(e.from, a)} - ${K(e.to, a)}` : K(e.from, a) : n, M = () => g?.from ? g?.to ? `${K(g.from, a)} - ${K(g.to, a)}` : K(g.from, a) : "Select dates";
  return /* @__PURE__ */ k(Ot, {
    open: d,
    onOpenChange: u,
    disabled: r,
    className: o,
    dir: l,
    triggerLabel: x(),
    month: b,
    onMonthChange: m,
    displayContent: g?.from ? M() : /* @__PURE__ */ k("span", {
      className: "text-muted-foreground",
      children: "Select dates"
    }),
    onToday: () => {
      const D = /* @__PURE__ */ new Date();
      v({
        from: D,
        to: D
      }), m(D);
    },
    onApply: () => {
      t?.(g), u(!1);
    },
    onCancel: () => {
      v(e), u(!1);
    },
    children: /* @__PURE__ */ k(Ze, {
      mode: "range",
      selected: g,
      onSelect: v,
      month: b,
      onMonthChange: m,
      disabled: p,
      showOutsideDays: !0,
      weekStartsOn: 1,
      dir: l,
      className: "p-0",
      classNames: Tn,
      formatters: Ve,
      components: Yn
    })
  });
}
En.displayName = "DatePicker";
ms.displayName = "DateRangePicker";
ys.displayName = "TimePicker";
gs.displayName = "DateFilterButton";
ps.displayName = "DateRangeFilterButton";
function bs(e) {
  return { onChange: (t) => {
    e.dispatchEvent(new CustomEvent("change", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function vs(e) {
  const { _hostElement: t, ...n } = e, r = h.useMemo(() => t ? bs(t) : {}, [t]);
  return h.createElement(En, {
    ...n,
    ...r
  });
}
var Te = {
  value: "string",
  placeholder: "string",
  disabled: "boolean",
  className: "string",
  dateFormat: "string",
  minDate: "string",
  maxDate: "string",
  disabledDates: "json",
  dir: "string"
}, Pn = class extends HTMLElement {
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
    this.appendChild(t), this._root = mr(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, n) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(Te).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const n = Te[e] || "string";
    this._props[e] = lr(t, n), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), n = Te[e] || "string";
    return Yt(this.getAttribute(t), n);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [n, r] of Object.entries(Te)) if (n in this._props) e[n] = this._props[n];
    else {
      const o = n.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[n] = Yt(this.getAttribute(o), r);
    }
    const t = h.createElement(vs, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(Te)) Object.defineProperty(Pn.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-date-picker") && customElements.define("hf-date-picker", Pn);
export {
  Pn as DatePickerWC,
  Pn as default
};

//# sourceMappingURL=hf-date-picker.js.map