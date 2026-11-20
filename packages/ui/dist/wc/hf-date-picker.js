import { a as nr, r as it } from "./rolldown-runtime.js";
import { i as rr, n as or, t as ar } from "./vendor/react.js";
import { t as lt } from "./calendar.js";
import { t as rt } from "./chevron-left.js";
import { t as ot } from "./chevron-right.js";
import { t as sr } from "./clock.js";
import { t as pe } from "./Button.js";
import { n as j } from "./utils.js";
import { c as ir, s as Nt } from "./_shared.js";
import { t as U } from "./format.js";
import { n as Fe, r as je, t as Be } from "./popover.js";
function lr(e, t, n = "long") {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    timeZone: e,
    timeZoneName: n
  }).format(t).split(/\s/g).slice(2).join(" ");
}
var cr = {}, ke = {};
function he(e, t) {
  try {
    const n = (cr[e] ||= new Intl.DateTimeFormat("en-US", {
      timeZone: e,
      timeZoneName: "longOffset"
    }).format)(t).split("GMT")[1];
    return n in ke ? ke[n] : Ct(n, n.split(":"));
  } catch {
    if (e in ke) return ke[e];
    const n = e?.match(ur);
    return n ? Ct(e, n.slice(1)) : NaN;
  }
}
var ur = /([+-]\d\d):?(\d\d)?/;
function Ct(e, t) {
  const n = +(t[0] || 0), r = +(t[1] || 0), o = +(t[2] || 0) / 60;
  return ke[e] = n * 60 + r > 0 ? n * 60 + r + o : n * 60 - r - o;
}
var De = class xe extends Date {
  constructor(...t) {
    super(), t.length > 1 && typeof t[t.length - 1] == "string" && (this.timeZone = t.pop()), this.internal = /* @__PURE__ */ new Date(), isNaN(he(this.timeZone, this)) ? this.setTime(NaN) : t.length ? typeof t[0] == "number" && (t.length === 1 || t.length === 2 && typeof t[1] != "number") ? this.setTime(t[0]) : typeof t[0] == "string" ? this.setTime(+new Date(t[0])) : t[0] instanceof Date ? this.setTime(+t[0]) : (this.setTime(+new Date(...t)), qt(this, NaN), at(this)) : this.setTime(Date.now());
  }
  static tz(t, ...n) {
    return n.length ? new xe(...n, t) : new xe(Date.now(), t);
  }
  withTimeZone(t) {
    return new xe(+this, t);
  }
  getTimezoneOffset() {
    const t = -he(this.timeZone, this);
    return t > 0 ? Math.floor(t) : Math.ceil(t);
  }
  setTime(t) {
    return Date.prototype.setTime.apply(this, arguments), at(this), +this;
  }
  [/* @__PURE__ */ Symbol.for("constructDateFrom")](t) {
    return new xe(+new Date(t), this.timeZone);
  }
}, St = /^(get|set)(?!UTC)/;
Object.getOwnPropertyNames(Date.prototype).forEach((e) => {
  if (!St.test(e)) return;
  const t = e.replace(St, "$1UTC");
  De.prototype[t] && (e.startsWith("get") ? De.prototype[e] = function() {
    return this.internal[t]();
  } : (De.prototype[e] = function() {
    return Date.prototype[t].apply(this.internal, arguments), dr(this), +this;
  }, De.prototype[t] = function() {
    return Date.prototype[t].apply(this, arguments), at(this), +this;
  }));
});
function at(e) {
  e.internal.setTime(+e), e.internal.setUTCSeconds(e.internal.getUTCSeconds() - Math.round(-he(e.timeZone, e) * 60));
}
function dr(e) {
  Date.prototype.setFullYear.call(e, e.internal.getUTCFullYear(), e.internal.getUTCMonth(), e.internal.getUTCDate()), Date.prototype.setHours.call(e, e.internal.getUTCHours(), e.internal.getUTCMinutes(), e.internal.getUTCSeconds(), e.internal.getUTCMilliseconds()), qt(e);
}
function qt(e) {
  const t = he(e.timeZone, e), n = t > 0 ? Math.floor(t) : Math.ceil(t), r = /* @__PURE__ */ new Date(+e);
  r.setUTCHours(r.getUTCHours() - 1);
  const o = -(/* @__PURE__ */ new Date(+e)).getTimezoneOffset(), a = o - -(/* @__PURE__ */ new Date(+r)).getTimezoneOffset(), s = Date.prototype.getHours.apply(e) !== e.internal.getUTCHours();
  a && s && e.internal.setUTCMinutes(e.internal.getUTCMinutes() + a);
  const i = o - n;
  i && Date.prototype.setUTCMinutes.call(e, Date.prototype.getUTCMinutes.call(e) + i);
  const l = /* @__PURE__ */ new Date(+e);
  l.setUTCSeconds(0);
  const c = o > 0 ? l.getSeconds() : (l.getSeconds() - 60) % 60, f = Math.round(-(he(e.timeZone, e) * 60)) % 60;
  (f || c) && (e.internal.setUTCSeconds(e.internal.getUTCSeconds() + f), Date.prototype.setUTCSeconds.call(e, Date.prototype.getUTCSeconds.call(e) + f + c));
  const u = he(e.timeZone, e), v = u > 0 ? Math.floor(u) : Math.ceil(u), m = -(/* @__PURE__ */ new Date(+e)).getTimezoneOffset() - v, p = v !== n, w = m - i;
  if (p && w) {
    Date.prototype.setUTCMinutes.call(e, Date.prototype.getUTCMinutes.call(e) + w);
    const b = he(e.timeZone, e), N = v - (b > 0 ? Math.floor(b) : Math.ceil(b));
    N && (e.internal.setUTCMinutes(e.internal.getUTCMinutes() + N), Date.prototype.setUTCMinutes.call(e, Date.prototype.getUTCMinutes.call(e) + N));
  }
}
var X = class Oe extends De {
  static tz(t, ...n) {
    return n.length ? new Oe(...n, t) : new Oe(Date.now(), t);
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
    return `${t} GMT${n}${r}${o} (${lr(this.timeZone, this)})`;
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
    return new Oe(+this, t);
  }
  [/* @__PURE__ */ Symbol.for("constructDateFrom")](t) {
    return new Oe(+new Date(t), this.timeZone);
  }
}, fr = 365.2425, hr = Math.pow(10, 8) * 24 * 60 * 60 * 1e3, Os = -hr, Rt = 6048e5, mr = 864e5, yr = 3600, zt = yr * 24, Ns = zt * 7, gr = zt * fr, pr = gr / 12, Cs = pr * 3, Wt = /* @__PURE__ */ Symbol.for("constructDateFrom");
function $(e, t) {
  return typeof e == "function" ? e(t) : e && typeof e == "object" && Wt in e ? e[Wt](t) : e instanceof Date ? new e.constructor(t) : new Date(t);
}
function E(e, t) {
  return $(t || e, e);
}
function Gt(e, t, n) {
  const r = E(e, n?.in);
  return isNaN(t) ? $(n?.in || e, NaN) : (t && r.setDate(r.getDate() + t), r);
}
function Zt(e, t, n) {
  const r = E(e, n?.in);
  if (isNaN(t)) return $(n?.in || e, NaN);
  if (!t) return r;
  const o = r.getDate(), a = $(n?.in || e, r.getTime());
  return a.setMonth(r.getMonth() + t + 1, 0), o >= a.getDate() ? a : (r.setFullYear(a.getFullYear(), a.getMonth(), o), r);
}
var br = {};
function _e() {
  return br;
}
function be(e, t) {
  const n = _e(), r = t?.weekStartsOn ?? t?.locale?.options?.weekStartsOn ?? n.weekStartsOn ?? n.locale?.options?.weekStartsOn ?? 0, o = E(e, t?.in), a = o.getDay(), s = (a < r ? 7 : 0) + a - r;
  return o.setDate(o.getDate() - s), o.setHours(0, 0, 0, 0), o;
}
function We(e, t) {
  return be(e, {
    ...t,
    weekStartsOn: 1
  });
}
function Vt(e, t) {
  const n = E(e, t?.in), r = n.getFullYear(), o = $(n, 0);
  o.setFullYear(r + 1, 0, 4), o.setHours(0, 0, 0, 0);
  const a = We(o), s = $(n, 0);
  s.setFullYear(r, 0, 4), s.setHours(0, 0, 0, 0);
  const i = We(s);
  return n.getTime() >= a.getTime() ? r + 1 : n.getTime() >= i.getTime() ? r : r - 1;
}
function Tt(e) {
  const t = E(e), n = new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate(), t.getHours(), t.getMinutes(), t.getSeconds(), t.getMilliseconds()));
  return n.setUTCFullYear(t.getFullYear()), +e - +n;
}
function ve(e, ...t) {
  const n = $.bind(null, e || t.find((r) => typeof r == "object"));
  return t.map(n);
}
function Te(e, t) {
  const n = E(e, t?.in);
  return n.setHours(0, 0, 0, 0), n;
}
function ct(e, t, n) {
  const [r, o] = ve(n?.in, e, t), a = Te(r), s = Te(o), i = +a - Tt(a), l = +s - Tt(s);
  return Math.round((i - l) / mr);
}
function vr(e, t) {
  const n = Vt(e, t), r = $(t?.in || e, 0);
  return r.setFullYear(n, 0, 4), r.setHours(0, 0, 0, 0), We(r);
}
function wr(e, t, n) {
  return Gt(e, t * 7, n);
}
function Mr(e, t, n) {
  return Zt(e, t * 12, n);
}
function kr(e, t) {
  let n, r = t?.in;
  return e.forEach((o) => {
    !r && typeof o == "object" && (r = $.bind(null, o));
    const a = E(o, r);
    (!n || n < a || isNaN(+a)) && (n = a);
  }), $(r, n || NaN);
}
function Dr(e, t) {
  let n, r = t?.in;
  return e.forEach((o) => {
    !r && typeof o == "object" && (r = $.bind(null, o));
    const a = E(o, r);
    (!n || n > a || isNaN(+a)) && (n = a);
  }), $(r, n || NaN);
}
function xr(e, t, n) {
  const [r, o] = ve(n?.in, e, t);
  return +Te(r) == +Te(o);
}
function Ut(e) {
  return e instanceof Date || typeof e == "object" && Object.prototype.toString.call(e) === "[object Date]";
}
function Or(e) {
  return !(!Ut(e) && typeof e != "number" || isNaN(+E(e)));
}
function Qt(e, t, n) {
  const [r, o] = ve(n?.in, e, t), a = r.getFullYear() - o.getFullYear(), s = r.getMonth() - o.getMonth();
  return a * 12 + s;
}
function Nr(e, t) {
  const n = E(e, t?.in), r = n.getMonth();
  return n.setFullYear(n.getFullYear(), r + 1, 0), n.setHours(23, 59, 59, 999), n;
}
function Kt(e, t) {
  const [n, r] = ve(e, t.start, t.end);
  return {
    start: n,
    end: r
  };
}
function Cr(e, t) {
  const { start: n, end: r } = Kt(t?.in, e);
  let o = +n > +r;
  const a = o ? +n : +r, s = o ? r : n;
  s.setHours(0, 0, 0, 0), s.setDate(1);
  let i = t?.step ?? 1;
  if (!i) return [];
  i < 0 && (i = -i, o = !o);
  const l = [];
  for (; +s <= a; )
    l.push($(n, s)), s.setMonth(s.getMonth() + i);
  return o ? l.reverse() : l;
}
function Sr(e, t) {
  const n = E(e, t?.in);
  return n.setDate(1), n.setHours(0, 0, 0, 0), n;
}
function Wr(e, t) {
  const n = E(e, t?.in), r = n.getFullYear();
  return n.setFullYear(r + 1, 0, 0), n.setHours(23, 59, 59, 999), n;
}
function Xt(e, t) {
  const n = E(e, t?.in);
  return n.setFullYear(n.getFullYear(), 0, 1), n.setHours(0, 0, 0, 0), n;
}
function Tr(e, t) {
  const { start: n, end: r } = Kt(t?.in, e);
  let o = +n > +r;
  const a = o ? +n : +r, s = o ? r : n;
  s.setHours(0, 0, 0, 0), s.setMonth(0, 1);
  let i = t?.step ?? 1;
  if (!i) return [];
  i < 0 && (i = -i, o = !o);
  const l = [];
  for (; +s <= a; )
    l.push($(n, s)), s.setFullYear(s.getFullYear() + i);
  return o ? l.reverse() : l;
}
function Jt(e, t) {
  const n = _e(), r = t?.weekStartsOn ?? t?.locale?.options?.weekStartsOn ?? n.weekStartsOn ?? n.locale?.options?.weekStartsOn ?? 0, o = E(e, t?.in), a = o.getDay(), s = (a < r ? -7 : 0) + 6 - (a - r);
  return o.setDate(o.getDate() + s), o.setHours(23, 59, 59, 999), o;
}
function _r(e, t) {
  return Jt(e, {
    ...t,
    weekStartsOn: 1
  });
}
var Yr = {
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
}, Er = (e, t, n) => {
  let r;
  const o = Yr[e];
  return typeof o == "string" ? r = o : t === 1 ? r = o.one : r = o.other.replace("{{count}}", t.toString()), n?.addSuffix ? n.comparison && n.comparison > 0 ? "in " + r : r + " ago" : r;
};
function Xe(e) {
  return (t = {}) => {
    const n = t.width ? String(t.width) : e.defaultWidth;
    return e.formats[n] || e.formats[e.defaultWidth];
  };
}
var Pr = {
  full: "EEEE, MMMM do, y",
  long: "MMMM do, y",
  medium: "MMM d, y",
  short: "MM/dd/yyyy"
}, Fr = {
  full: "h:mm:ss a zzzz",
  long: "h:mm:ss a z",
  medium: "h:mm:ss a",
  short: "h:mm a"
}, jr = {
  full: "{{date}} 'at' {{time}}",
  long: "{{date}} 'at' {{time}}",
  medium: "{{date}}, {{time}}",
  short: "{{date}}, {{time}}"
}, Br = {
  date: Xe({
    formats: Pr,
    defaultWidth: "full"
  }),
  time: Xe({
    formats: Fr,
    defaultWidth: "full"
  }),
  dateTime: Xe({
    formats: jr,
    defaultWidth: "full"
  })
}, Ir = {
  lastWeek: "'last' eeee 'at' p",
  yesterday: "'yesterday at' p",
  today: "'today at' p",
  tomorrow: "'tomorrow at' p",
  nextWeek: "eeee 'at' p",
  other: "P"
}, Ar = (e, t, n, r) => Ir[e];
function we(e) {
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
var Hr = {
  narrow: ["B", "A"],
  abbreviated: ["BC", "AD"],
  wide: ["Before Christ", "Anno Domini"]
}, $r = {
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
}, qr = {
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
}, Rr = {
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
}, zr = {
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
}, Gr = {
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
}, Zr = (e, t) => {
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
}, Vr = {
  ordinalNumber: Zr,
  era: we({
    values: Hr,
    defaultWidth: "wide"
  }),
  quarter: we({
    values: $r,
    defaultWidth: "wide",
    argumentCallback: (e) => e - 1
  }),
  month: we({
    values: qr,
    defaultWidth: "wide"
  }),
  day: we({
    values: Rr,
    defaultWidth: "wide"
  }),
  dayPeriod: we({
    values: zr,
    defaultWidth: "wide",
    formattingValues: Gr,
    defaultFormattingWidth: "wide"
  })
};
function Me(e) {
  return (t, n = {}) => {
    const r = n.width, o = r && e.matchPatterns[r] || e.matchPatterns[e.defaultMatchWidth], a = t.match(o);
    if (!a) return null;
    const s = a[0], i = r && e.parsePatterns[r] || e.parsePatterns[e.defaultParseWidth], l = Array.isArray(i) ? Qr(i, (u) => u.test(s)) : Ur(i, (u) => u.test(s));
    let c;
    c = e.valueCallback ? e.valueCallback(l) : l, c = n.valueCallback ? n.valueCallback(c) : c;
    const f = t.slice(s.length);
    return {
      value: c,
      rest: f
    };
  };
}
function Ur(e, t) {
  for (const n in e) if (Object.prototype.hasOwnProperty.call(e, n) && t(e[n])) return n;
}
function Qr(e, t) {
  for (let n = 0; n < e.length; n++) if (t(e[n])) return n;
}
function Kr(e) {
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
var Xr = /^(\d+)(th|st|nd|rd)?/i, Jr = /\d+/i, Lr = {
  narrow: /^(b|a)/i,
  abbreviated: /^(b\.?\s?c\.?|b\.?\s?c\.?\s?e\.?|a\.?\s?d\.?|c\.?\s?e\.?)/i,
  wide: /^(before christ|before common era|anno domini|common era)/i
}, eo = { any: [/^b/i, /^(a|c)/i] }, to = {
  narrow: /^[1234]/i,
  abbreviated: /^q[1234]/i,
  wide: /^[1234](th|st|nd|rd)? quarter/i
}, no = { any: [
  /1/i,
  /2/i,
  /3/i,
  /4/i
] }, ro = {
  narrow: /^[jfmasond]/i,
  abbreviated: /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i,
  wide: /^(january|february|march|april|may|june|july|august|september|october|november|december)/i
}, oo = {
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
}, ao = {
  narrow: /^[smtwf]/i,
  short: /^(su|mo|tu|we|th|fr|sa)/i,
  abbreviated: /^(sun|mon|tue|wed|thu|fri|sat)/i,
  wide: /^(sunday|monday|tuesday|wednesday|thursday|friday|saturday)/i
}, so = {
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
}, io = {
  narrow: /^(a|p|mi|n|(in the|at) (morning|afternoon|evening|night))/i,
  any: /^([ap]\.?\s?m\.?|midnight|noon|(in the|at) (morning|afternoon|evening|night))/i
}, lo = { any: {
  am: /^a/i,
  pm: /^p/i,
  midnight: /^mi/i,
  noon: /^no/i,
  morning: /morning/i,
  afternoon: /afternoon/i,
  evening: /evening/i,
  night: /night/i
} }, co = {
  ordinalNumber: Kr({
    matchPattern: Xr,
    parsePattern: Jr,
    valueCallback: (e) => parseInt(e, 10)
  }),
  era: Me({
    matchPatterns: Lr,
    defaultMatchWidth: "wide",
    parsePatterns: eo,
    defaultParseWidth: "any"
  }),
  quarter: Me({
    matchPatterns: to,
    defaultMatchWidth: "wide",
    parsePatterns: no,
    defaultParseWidth: "any",
    valueCallback: (e) => e + 1
  }),
  month: Me({
    matchPatterns: ro,
    defaultMatchWidth: "wide",
    parsePatterns: oo,
    defaultParseWidth: "any"
  }),
  day: Me({
    matchPatterns: ao,
    defaultMatchWidth: "wide",
    parsePatterns: so,
    defaultParseWidth: "any"
  }),
  dayPeriod: Me({
    matchPatterns: io,
    defaultMatchWidth: "any",
    parsePatterns: lo,
    defaultParseWidth: "any"
  })
}, ge = {
  code: "en-US",
  formatDistance: Er,
  formatLong: Br,
  formatRelative: Ar,
  localize: Vr,
  match: co,
  options: {
    weekStartsOn: 0,
    firstWeekContainsDate: 1
  }
};
function uo(e, t) {
  const n = E(e, t?.in);
  return ct(n, Xt(n)) + 1;
}
function ut(e, t) {
  const n = E(e, t?.in), r = +We(n) - +vr(n);
  return Math.round(r / Rt) + 1;
}
function Lt(e, t) {
  const n = E(e, t?.in), r = n.getFullYear(), o = _e(), a = t?.firstWeekContainsDate ?? t?.locale?.options?.firstWeekContainsDate ?? o.firstWeekContainsDate ?? o.locale?.options?.firstWeekContainsDate ?? 1, s = $(t?.in || e, 0);
  s.setFullYear(r + 1, 0, a), s.setHours(0, 0, 0, 0);
  const i = be(s, t), l = $(t?.in || e, 0);
  l.setFullYear(r, 0, a), l.setHours(0, 0, 0, 0);
  const c = be(l, t);
  return +n >= +i ? r + 1 : +n >= +c ? r : r - 1;
}
function fo(e, t) {
  const n = _e(), r = t?.firstWeekContainsDate ?? t?.locale?.options?.firstWeekContainsDate ?? n.firstWeekContainsDate ?? n.locale?.options?.firstWeekContainsDate ?? 1, o = Lt(e, t), a = $(t?.in || e, 0);
  return a.setFullYear(o, 0, r), a.setHours(0, 0, 0, 0), be(a, t);
}
function dt(e, t) {
  const n = E(e, t?.in), r = +be(n, t) - +fo(n, t);
  return Math.round(r / Rt) + 1;
}
function Y(e, t) {
  return (e < 0 ? "-" : "") + Math.abs(e).toString().padStart(t, "0");
}
var de = {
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
}, me = {
  am: "am",
  pm: "pm",
  midnight: "midnight",
  noon: "noon",
  morning: "morning",
  afternoon: "afternoon",
  evening: "evening",
  night: "night"
}, _t = {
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
    return de.y(e, t);
  },
  Y: function(e, t, n, r) {
    const o = Lt(e, r), a = o > 0 ? o : 1 - o;
    return t === "YY" ? Y(a % 100, 2) : t === "Yo" ? n.ordinalNumber(a, { unit: "year" }) : Y(a, t.length);
  },
  R: function(e, t) {
    return Y(Vt(e), t.length);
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
        return de.M(e, t);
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
    const o = dt(e, r);
    return t === "wo" ? n.ordinalNumber(o, { unit: "week" }) : Y(o, t.length);
  },
  I: function(e, t, n) {
    const r = ut(e);
    return t === "Io" ? n.ordinalNumber(r, { unit: "week" }) : Y(r, t.length);
  },
  d: function(e, t, n) {
    return t === "do" ? n.ordinalNumber(e.getDate(), { unit: "date" }) : de.d(e, t);
  },
  D: function(e, t, n) {
    const r = uo(e);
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
    switch (r === 12 ? o = me.noon : r === 0 ? o = me.midnight : o = r / 12 >= 1 ? "pm" : "am", t) {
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
    switch (r >= 17 ? o = me.evening : r >= 12 ? o = me.afternoon : r >= 4 ? o = me.morning : o = me.night, t) {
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
    return de.h(e, t);
  },
  H: function(e, t, n) {
    return t === "Ho" ? n.ordinalNumber(e.getHours(), { unit: "hour" }) : de.H(e, t);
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
    return t === "mo" ? n.ordinalNumber(e.getMinutes(), { unit: "minute" }) : de.m(e, t);
  },
  s: function(e, t, n) {
    return t === "so" ? n.ordinalNumber(e.getSeconds(), { unit: "second" }) : de.s(e, t);
  },
  S: function(e, t) {
    return de.S(e, t);
  },
  X: function(e, t, n) {
    const r = e.getTimezoneOffset();
    if (r === 0) return "Z";
    switch (t) {
      case "X":
        return Et(r);
      case "XXXX":
      case "XX":
        return fe(r);
      default:
        return fe(r, ":");
    }
  },
  x: function(e, t, n) {
    const r = e.getTimezoneOffset();
    switch (t) {
      case "x":
        return Et(r);
      case "xxxx":
      case "xx":
        return fe(r);
      default:
        return fe(r, ":");
    }
  },
  O: function(e, t, n) {
    const r = e.getTimezoneOffset();
    switch (t) {
      case "O":
      case "OO":
      case "OOO":
        return "GMT" + Yt(r, ":");
      default:
        return "GMT" + fe(r, ":");
    }
  },
  z: function(e, t, n) {
    const r = e.getTimezoneOffset();
    switch (t) {
      case "z":
      case "zz":
      case "zzz":
        return "GMT" + Yt(r, ":");
      default:
        return "GMT" + fe(r, ":");
    }
  },
  t: function(e, t, n) {
    return Y(Math.trunc(+e / 1e3), t.length);
  },
  T: function(e, t, n) {
    return Y(+e, t.length);
  }
};
function Yt(e, t = "") {
  const n = e > 0 ? "-" : "+", r = Math.abs(e), o = Math.trunc(r / 60), a = r % 60;
  return a === 0 ? n + String(o) : n + String(o) + t + Y(a, 2);
}
function Et(e, t) {
  return e % 60 === 0 ? (e > 0 ? "-" : "+") + Y(Math.abs(e) / 60, 2) : fe(e, t);
}
function fe(e, t = "") {
  const n = e > 0 ? "-" : "+", r = Math.abs(e), o = Y(Math.trunc(r / 60), 2), a = Y(r % 60, 2);
  return n + o + t + a;
}
var Pt = (e, t) => {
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
}, en = (e, t) => {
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
}, ho = (e, t) => {
  const n = e.match(/(P+)(p+)?/) || [], r = n[1], o = n[2];
  if (!o) return Pt(e, t);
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
  return a.replace("{{date}}", Pt(r, t)).replace("{{time}}", en(o, t));
}, mo = {
  p: en,
  P: ho
}, yo = /^D+$/, go = /^Y+$/, po = [
  "D",
  "DD",
  "YY",
  "YYYY"
];
function bo(e) {
  return yo.test(e);
}
function vo(e) {
  return go.test(e);
}
function wo(e, t, n) {
  const r = Mo(e, t, n);
  if (console.warn(r), po.includes(e)) throw new RangeError(r);
}
function Mo(e, t, n) {
  const r = e[0] === "Y" ? "years" : "days of the month";
  return `Use \`${e.toLowerCase()}\` instead of \`${e}\` (in \`${t}\`) for formatting ${r} to the input \`${n}\`; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md`;
}
var ko = /[yYQqMLwIdDecihHKkms]o|(\w)\1*|''|'(''|[^'])+('|$)|./g, Do = /P+p+|P+|p+|''|'(''|[^'])+('|$)|./g, xo = /^'([^]*?)'?$/, Oo = /''/g, No = /[a-zA-Z]/;
function Ne(e, t, n) {
  const r = _e(), o = n?.locale ?? r.locale ?? ge, a = n?.firstWeekContainsDate ?? n?.locale?.options?.firstWeekContainsDate ?? r.firstWeekContainsDate ?? r.locale?.options?.firstWeekContainsDate ?? 1, s = n?.weekStartsOn ?? n?.locale?.options?.weekStartsOn ?? r.weekStartsOn ?? r.locale?.options?.weekStartsOn ?? 0, i = E(e, n?.in);
  if (!Or(i)) throw new RangeError("Invalid time value");
  let l = t.match(Do).map((f) => {
    const u = f[0];
    if (u === "p" || u === "P") {
      const v = mo[u];
      return v(f, o.formatLong);
    }
    return f;
  }).join("").match(ko).map((f) => {
    if (f === "''") return {
      isToken: !1,
      value: "'"
    };
    const u = f[0];
    if (u === "'") return {
      isToken: !1,
      value: Co(f)
    };
    if (_t[u]) return {
      isToken: !0,
      value: f
    };
    if (u.match(No)) throw new RangeError("Format string contains an unescaped latin alphabet character `" + u + "`");
    return {
      isToken: !1,
      value: f
    };
  });
  o.localize.preprocessor && (l = o.localize.preprocessor(i, l));
  const c = {
    firstWeekContainsDate: a,
    weekStartsOn: s,
    locale: o
  };
  return l.map((f) => {
    if (!f.isToken) return f.value;
    const u = f.value;
    (!n?.useAdditionalWeekYearTokens && vo(u) || !n?.useAdditionalDayOfYearTokens && bo(u)) && wo(u, t, String(e));
    const v = _t[u[0]];
    return v(i, u, o.localize, c);
  }).join("");
}
function Co(e) {
  const t = e.match(xo);
  return t ? t[1].replace(Oo, "'") : e;
}
function So(e, t) {
  const n = E(e, t?.in), r = n.getFullYear(), o = n.getMonth(), a = $(n, 0);
  return a.setFullYear(r, o + 1, 0), a.setHours(0, 0, 0, 0), a.getDate();
}
function Wo(e, t) {
  return E(e, t?.in).getMonth();
}
function To(e, t) {
  return E(e, t?.in).getFullYear();
}
function _o(e, t) {
  return +E(e) > +E(t);
}
function Yo(e, t) {
  return +E(e) < +E(t);
}
function Eo(e, t, n) {
  const [r, o] = ve(n?.in, e, t);
  return r.getFullYear() === o.getFullYear() && r.getMonth() === o.getMonth();
}
function Po(e, t, n) {
  const [r, o] = ve(n?.in, e, t);
  return r.getFullYear() === o.getFullYear();
}
function Fo(e, t, n) {
  const r = E(e, n?.in), o = r.getFullYear(), a = r.getDate(), s = $(n?.in || e, 0);
  s.setFullYear(o, t, 15), s.setHours(0, 0, 0, 0);
  const i = So(s);
  return r.setMonth(t, Math.min(a, i)), r;
}
function jo(e, t, n) {
  const r = E(e, n?.in);
  return isNaN(+r) ? $(n?.in || e, NaN) : (r.setFullYear(t), r);
}
var Ft = 5, Bo = 4;
function Io(e, t) {
  const n = t.startOfMonth(e), r = n.getDay() > 0 ? n.getDay() : 7, o = t.addDays(e, -r + 1), a = t.addDays(o, Ft * 7 - 1);
  return t.getMonth(e) === t.getMonth(a) ? Ft : Bo;
}
function tn(e, t) {
  const n = t.startOfMonth(e), r = n.getDay();
  return r === 1 ? n : r === 0 ? t.addDays(n, -6) : t.addDays(n, -1 * (r - 1));
}
function Ao(e, t) {
  const n = tn(e, t), r = Io(e, t);
  return t.addDays(n, r * 7 - 1);
}
var nn = {
  ...ge,
  labels: {
    labelDayButton: (e, t, n, r) => {
      let o;
      r && typeof r.format == "function" ? o = r.format.bind(r) : o = (s, i) => Ne(s, i, {
        locale: ge,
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
      return n && typeof n.format == "function" ? r = n.format.bind(n) : r = (o, a) => Ne(o, a, {
        locale: ge,
        ...t
      }), r(e, "LLLL yyyy");
    },
    labelGridcell: (e, t, n, r) => {
      let o;
      r && typeof r.format == "function" ? o = r.format.bind(r) : o = (s, i) => Ne(s, i, {
        locale: ge,
        ...n
      });
      let a = o(e, "PPPP");
      return t?.today && (a = `Today, ${a}`), a;
    },
    labelNav: "Navigation bar",
    labelWeekNumberHeader: "Week Number",
    labelWeekday: (e, t, n) => {
      let r;
      return n && typeof n.format == "function" ? r = n.format.bind(n) : r = (o, a) => Ne(o, a, {
        locale: ge,
        ...t
      }), r(e, "cccc");
    }
  }
}, oe = class st {
  constructor(t, n) {
    this.today = () => this.overrides?.today ? this.overrides.today() : this.options.timeZone ? X.tz(this.options.timeZone) : new (this.options.Date ?? Date)(), this.newDate = (r, o, a) => this.overrides?.newDate ? this.overrides.newDate(r, o, a) : this.options.timeZone ? new X(r, o, a, this.options.timeZone) : new Date(r, o, a), this.addDays = (r, o) => this.overrides?.addDays ? this.overrides.addDays(r, o) : Gt(r, o), this.addMonths = (r, o) => this.overrides?.addMonths ? this.overrides.addMonths(r, o) : Zt(r, o), this.addWeeks = (r, o) => this.overrides?.addWeeks ? this.overrides.addWeeks(r, o) : wr(r, o), this.addYears = (r, o) => this.overrides?.addYears ? this.overrides.addYears(r, o) : Mr(r, o), this.differenceInCalendarDays = (r, o) => this.overrides?.differenceInCalendarDays ? this.overrides.differenceInCalendarDays(r, o) : ct(r, o), this.differenceInCalendarMonths = (r, o) => this.overrides?.differenceInCalendarMonths ? this.overrides.differenceInCalendarMonths(r, o) : Qt(r, o), this.eachMonthOfInterval = (r) => this.overrides?.eachMonthOfInterval ? this.overrides.eachMonthOfInterval(r) : Cr(r), this.eachYearOfInterval = (r) => {
      const o = this.overrides?.eachYearOfInterval ? this.overrides.eachYearOfInterval(r) : Tr(r), a = new Set(o.map((i) => this.getYear(i)));
      if (a.size === o.length) return o;
      const s = [];
      return a.forEach((i) => {
        s.push(new Date(i, 0, 1));
      }), s;
    }, this.endOfBroadcastWeek = (r) => this.overrides?.endOfBroadcastWeek ? this.overrides.endOfBroadcastWeek(r) : Ao(r, this), this.endOfISOWeek = (r) => this.overrides?.endOfISOWeek ? this.overrides.endOfISOWeek(r) : _r(r), this.endOfMonth = (r) => this.overrides?.endOfMonth ? this.overrides.endOfMonth(r) : Nr(r), this.endOfWeek = (r, o) => this.overrides?.endOfWeek ? this.overrides.endOfWeek(r, o) : Jt(r, this.options), this.endOfYear = (r) => this.overrides?.endOfYear ? this.overrides.endOfYear(r) : Wr(r), this.format = (r, o, a) => {
      const s = this.overrides?.format ? this.overrides.format(r, o, this.options) : Ne(r, o, this.options);
      return this.options.numerals && this.options.numerals !== "latn" ? this.replaceDigits(s) : s;
    }, this.getISOWeek = (r) => this.overrides?.getISOWeek ? this.overrides.getISOWeek(r) : ut(r), this.getMonth = (r, o) => this.overrides?.getMonth ? this.overrides.getMonth(r, this.options) : Wo(r, this.options), this.getYear = (r, o) => this.overrides?.getYear ? this.overrides.getYear(r, this.options) : To(r, this.options), this.getWeek = (r, o) => this.overrides?.getWeek ? this.overrides.getWeek(r, this.options) : dt(r, this.options), this.isAfter = (r, o) => this.overrides?.isAfter ? this.overrides.isAfter(r, o) : _o(r, o), this.isBefore = (r, o) => this.overrides?.isBefore ? this.overrides.isBefore(r, o) : Yo(r, o), this.isDate = (r) => this.overrides?.isDate ? this.overrides.isDate(r) : Ut(r), this.isSameDay = (r, o) => this.overrides?.isSameDay ? this.overrides.isSameDay(r, o) : xr(r, o), this.isSameMonth = (r, o) => this.overrides?.isSameMonth ? this.overrides.isSameMonth(r, o) : Eo(r, o), this.isSameYear = (r, o) => this.overrides?.isSameYear ? this.overrides.isSameYear(r, o) : Po(r, o), this.max = (r) => this.overrides?.max ? this.overrides.max(r) : kr(r), this.min = (r) => this.overrides?.min ? this.overrides.min(r) : Dr(r), this.setMonth = (r, o) => this.overrides?.setMonth ? this.overrides.setMonth(r, o) : Fo(r, o), this.setYear = (r, o) => this.overrides?.setYear ? this.overrides.setYear(r, o) : jo(r, o), this.startOfBroadcastWeek = (r, o) => this.overrides?.startOfBroadcastWeek ? this.overrides.startOfBroadcastWeek(r, this) : tn(r, this), this.startOfDay = (r) => this.overrides?.startOfDay ? this.overrides.startOfDay(r) : Te(r), this.startOfISOWeek = (r) => this.overrides?.startOfISOWeek ? this.overrides.startOfISOWeek(r) : We(r), this.startOfMonth = (r) => this.overrides?.startOfMonth ? this.overrides.startOfMonth(r) : Sr(r), this.startOfWeek = (r, o) => this.overrides?.startOfWeek ? this.overrides.startOfWeek(r, this.options) : be(r, this.options), this.startOfYear = (r) => this.overrides?.startOfYear ? this.overrides.startOfYear(r) : Xt(r), this.options = {
      locale: nn,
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
    return t && st.yearFirstLocales.has(t) ? "year-first" : "month-first";
  }
  formatMonthYear(t) {
    const { locale: n, timeZone: r, numerals: o } = this.options, a = n?.code;
    if (a && st.yearFirstLocales.has(a)) try {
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
oe.yearFirstLocales = /* @__PURE__ */ new Set([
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
var ae = new oe(), rn = class {
  constructor(e, t, n = ae) {
    this.date = e, this.displayMonth = t, this.outside = !!(t && !n.isSameMonth(e, t)), this.dateLib = n, this.isoDate = n.format(e, "yyyy-MM-dd"), this.displayMonthId = n.format(t, "yyyy-MM"), this.dateMonthId = n.format(e, "yyyy-MM");
  }
  isEqualTo(e) {
    return this.dateLib.isSameDay(e.date, this.date) && this.dateLib.isSameMonth(e.displayMonth, this.displayMonth);
  }
}, Ho = class {
  constructor(e, t) {
    this.date = e, this.weeks = t;
  }
}, $o = class {
  constructor(e, t) {
    this.days = t, this.weekNumber = e;
  }
}, d = /* @__PURE__ */ nr(rr(), 1);
function qo(e) {
  return d.createElement("span", { ...e });
}
function Ro(e) {
  const { size: t = 24, orientation: n = "left", className: r, style: o } = e;
  return d.createElement("svg", {
    className: r,
    style: o,
    width: t,
    height: t,
    viewBox: "0 0 24 24"
  }, n === "up" && d.createElement("polygon", { points: "6.77 17 12.5 11.43 18.24 17 20 15.28 12.5 8 5 15.28" }), n === "down" && d.createElement("polygon", { points: "6.77 8 12.5 13.57 18.24 8 20 9.72 12.5 17 5 9.72" }), n === "left" && d.createElement("polygon", { points: "16 18.112 9.81111111 12 16 5.87733333 14.0888889 4 6 12 14.0888889 20" }), n === "right" && d.createElement("polygon", { points: "8 18.112 14.18888889 12 8 5.87733333 9.91111111 4 18 12 9.91111111 20" }));
}
function zo(e) {
  const { day: t, modifiers: n, ...r } = e;
  return d.createElement("td", { ...r });
}
function Go(e) {
  const { day: t, modifiers: n, ...r } = e, o = d.useRef(null);
  return d.useEffect(() => {
    n.focused && o.current?.focus();
  }, [n.focused]), d.createElement("button", {
    ref: o,
    ...r
  });
}
var y;
(function(e) {
  e.Root = "root", e.Chevron = "chevron", e.Day = "day", e.DayButton = "day_button", e.CaptionLabel = "caption_label", e.Dropdowns = "dropdowns", e.Dropdown = "dropdown", e.DropdownRoot = "dropdown_root", e.Footer = "footer", e.MonthGrid = "month_grid", e.MonthCaption = "month_caption", e.MonthsDropdown = "months_dropdown", e.Month = "month", e.Months = "months", e.Nav = "nav", e.NextMonthButton = "button_next", e.PreviousMonthButton = "button_previous", e.Week = "week", e.Weeks = "weeks", e.Weekday = "weekday", e.Weekdays = "weekdays", e.WeekNumber = "week_number", e.WeekNumberHeader = "week_number_header", e.YearsDropdown = "years_dropdown";
})(y || (y = {}));
var A;
(function(e) {
  e.disabled = "disabled", e.hidden = "hidden", e.outside = "outside", e.focused = "focused", e.today = "today";
})(A || (A = {}));
var ne;
(function(e) {
  e.range_end = "range_end", e.range_middle = "range_middle", e.range_start = "range_start", e.selected = "selected";
})(ne || (ne = {}));
var K;
(function(e) {
  e.weeks_before_enter = "weeks_before_enter", e.weeks_before_exit = "weeks_before_exit", e.weeks_after_enter = "weeks_after_enter", e.weeks_after_exit = "weeks_after_exit", e.caption_after_enter = "caption_after_enter", e.caption_after_exit = "caption_after_exit", e.caption_before_enter = "caption_before_enter", e.caption_before_exit = "caption_before_exit";
})(K || (K = {}));
var on = (0, d.createContext)(void 0);
function Ie() {
  const e = (0, d.useContext)(on);
  if (e === void 0) throw new Error("useDayPicker() must be used within a custom component.");
  return e;
}
function Zo(e) {
  const { options: t, className: n, ...r } = e, { classNames: o, components: a, styles: s } = Ie(), i = [o[y.Dropdown], n].join(" "), l = t?.find(({ value: c }) => c === r.value);
  return d.createElement("span", {
    "data-disabled": r.disabled,
    className: o[y.DropdownRoot],
    style: s?.[y.DropdownRoot]
  }, d.createElement(a.Select, {
    className: i,
    ...r
  }, t?.map(({ value: c, label: f, disabled: u }) => d.createElement(a.Option, {
    key: c,
    value: c,
    disabled: u
  }, f))), d.createElement("span", {
    className: o[y.CaptionLabel],
    style: s?.[y.CaptionLabel],
    "aria-hidden": !0
  }, l?.label, d.createElement(a.Chevron, {
    orientation: "down",
    size: 18,
    className: o[y.Chevron],
    style: s?.[y.Chevron]
  })));
}
function Vo(e) {
  return d.createElement("div", { ...e });
}
function Uo(e) {
  return d.createElement("div", { ...e });
}
function Qo(e) {
  const { calendarMonth: t, displayIndex: n, ...r } = e;
  return d.createElement("div", { ...r }, e.children);
}
function Ko(e) {
  const { calendarMonth: t, displayIndex: n, ...r } = e;
  return d.createElement("div", { ...r });
}
function Xo(e) {
  return d.createElement("table", { ...e });
}
function Jo(e) {
  return d.createElement("div", { ...e });
}
function Lo(e) {
  const { components: t } = Ie();
  return d.createElement(t.Dropdown, { ...e });
}
function ea(e) {
  const { onPreviousClick: t, onNextClick: n, previousMonth: r, nextMonth: o, ...a } = e, { components: s, classNames: i, styles: l, labels: { labelPrevious: c, labelNext: f } } = Ie(), u = (0, d.useCallback)((m) => {
    o && n?.(m);
  }, [o, n]), v = (0, d.useCallback)((m) => {
    r && t?.(m);
  }, [r, t]);
  return d.createElement("nav", { ...a }, d.createElement(s.PreviousMonthButton, {
    type: "button",
    className: i[y.PreviousMonthButton],
    style: l?.[y.PreviousMonthButton],
    tabIndex: r ? void 0 : -1,
    "aria-disabled": r ? void 0 : !0,
    "aria-label": c(r),
    onClick: v
  }, d.createElement(s.Chevron, {
    disabled: r ? void 0 : !0,
    className: i[y.Chevron],
    style: l?.[y.Chevron],
    orientation: "left"
  })), d.createElement(s.NextMonthButton, {
    type: "button",
    className: i[y.NextMonthButton],
    style: l?.[y.NextMonthButton],
    tabIndex: o ? void 0 : -1,
    "aria-disabled": o ? void 0 : !0,
    "aria-label": f(o),
    onClick: u
  }, d.createElement(s.Chevron, {
    disabled: o ? void 0 : !0,
    orientation: "right",
    className: i[y.Chevron],
    style: l?.[y.Chevron]
  })));
}
function ta(e) {
  return d.createElement("button", { ...e });
}
function na(e) {
  return d.createElement("option", { ...e });
}
function ra(e) {
  return d.createElement("button", { ...e });
}
function oa(e) {
  const { rootRef: t, ...n } = e;
  return d.createElement("div", {
    ...n,
    ref: t
  });
}
function aa(e) {
  return d.createElement("select", { ...e });
}
function sa(e) {
  const { week: t, ...n } = e;
  return d.createElement("tr", { ...n });
}
function ia(e) {
  return d.createElement("th", { ...e });
}
function la(e) {
  return d.createElement("thead", { "aria-hidden": !0 }, d.createElement("tr", { ...e }));
}
function ca(e) {
  const { week: t, ...n } = e;
  return d.createElement("th", { ...n });
}
function ua(e) {
  return d.createElement("th", { ...e });
}
function da(e) {
  return d.createElement("tbody", { ...e });
}
function fa(e) {
  const { components: t } = Ie();
  return d.createElement(t.Dropdown, { ...e });
}
var ha = /* @__PURE__ */ it({
  CaptionLabel: () => qo,
  Chevron: () => Ro,
  Day: () => zo,
  DayButton: () => Go,
  Dropdown: () => Zo,
  DropdownNav: () => Vo,
  Footer: () => Uo,
  Month: () => Qo,
  MonthCaption: () => Ko,
  MonthGrid: () => Xo,
  Months: () => Jo,
  MonthsDropdown: () => Lo,
  Nav: () => ea,
  NextMonthButton: () => ta,
  Option: () => na,
  PreviousMonthButton: () => ra,
  Root: () => oa,
  Select: () => aa,
  Week: () => sa,
  WeekNumber: () => ca,
  WeekNumberHeader: () => ua,
  Weekday: () => ia,
  Weekdays: () => la,
  Weeks: () => da,
  YearsDropdown: () => fa
});
function ce(e, t, n = !1, r = ae) {
  let { from: o, to: a } = e;
  const { differenceInCalendarDays: s, isSameDay: i } = r;
  return o && a ? (s(a, o) < 0 && ([o, a] = [a, o]), s(t, o) >= (n ? 1 : 0) && s(a, t) >= (n ? 1 : 0)) : !n && a ? i(a, t) : !n && o ? i(o, t) : !1;
}
function ft(e) {
  return !!(e && typeof e == "object" && "before" in e && "after" in e);
}
function Ae(e) {
  return !!(e && typeof e == "object" && "from" in e);
}
function ht(e) {
  return !!(e && typeof e == "object" && "after" in e);
}
function mt(e) {
  return !!(e && typeof e == "object" && "before" in e);
}
function an(e) {
  return !!(e && typeof e == "object" && "dayOfWeek" in e);
}
function sn(e, t) {
  return Array.isArray(e) && e.every(t.isDate);
}
function ue(e, t, n = ae) {
  const r = Array.isArray(t) ? t : [t], { isSameDay: o, differenceInCalendarDays: a, isAfter: s } = n;
  return r.some((i) => {
    if (typeof i == "boolean") return i;
    if (n.isDate(i)) return o(e, i);
    if (sn(i, n)) return i.some((l) => o(e, l));
    if (Ae(i)) return ce(i, e, !1, n);
    if (an(i))
      return Array.isArray(i.dayOfWeek) ? i.dayOfWeek.includes(e.getDay()) : i.dayOfWeek === e.getDay();
    if (ft(i)) {
      const l = a(i.before, e), c = a(i.after, e), f = l > 0, u = c < 0;
      return s(i.before, i.after) ? u && f : f || u;
    }
    return ht(i) ? a(e, i.after) > 0 : mt(i) ? a(i.before, e) > 0 : typeof i == "function" ? i(e) : !1;
  });
}
function ma(e, t, n, r, o) {
  const { disabled: a, hidden: s, modifiers: i, showOutsideDays: l, broadcastCalendar: c, today: f = o.today() } = t, { isSameDay: u, isSameMonth: v, startOfMonth: m, isBefore: p, endOfMonth: w, isAfter: b } = o, N = n && m(n), k = r && w(r), D = {
    [A.focused]: [],
    [A.outside]: [],
    [A.disabled]: [],
    [A.hidden]: [],
    [A.today]: []
  }, M = {};
  for (const S of e) {
    const { date: h, displayMonth: B } = S, P = !!(B && !v(h, B)), I = !!(N && p(h, N)), Z = !!(k && b(h, k)), z = !!(a && ue(h, a, o)), V = !!(s && ue(h, s, o)) || I || Z || !c && !l && P || c && l === !1 && P, se = u(h, f);
    P && D.outside.push(S), z && D.disabled.push(S), V && D.hidden.push(S), se && D.today.push(S), i && Object.keys(i).forEach((O) => {
      const F = i?.[O];
      F && ue(h, F, o) && (M[O] ? M[O].push(S) : M[O] = [S]);
    });
  }
  return (S) => {
    const h = {
      [A.focused]: !1,
      [A.disabled]: !1,
      [A.hidden]: !1,
      [A.outside]: !1,
      [A.today]: !1
    }, B = {};
    for (const P in D) h[P] = D[P].some((I) => I === S);
    for (const P in M) B[P] = M[P].some((I) => I === S);
    return {
      ...h,
      ...B
    };
  };
}
function ya(e, t, n = {}) {
  return Object.entries(e).filter(([, r]) => r === !0).reduce((r, [o]) => (n[o] ? r.push(n[o]) : t[A[o]] ? r.push(t[A[o]]) : t[ne[o]] && r.push(t[ne[o]]), r), [t[y.Day]]);
}
function ga(e) {
  return {
    ...ha,
    ...e
  };
}
function pa(e) {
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
function ln() {
  const e = {};
  for (const t in y) e[y[t]] = `rdp-${y[t]}`;
  for (const t in A) e[A[t]] = `rdp-${A[t]}`;
  for (const t in ne) e[ne[t]] = `rdp-${ne[t]}`;
  for (const t in K) e[K[t]] = `rdp-${K[t]}`;
  return e;
}
function ba(e, t, n) {
  return (n ?? new oe(t)).formatMonthYear(e);
}
function va(e, t, n) {
  return (n ?? new oe(t)).format(e, "d");
}
function wa(e, t = ae) {
  return t.format(e, "LLLL");
}
function Ma(e, t, n) {
  return (n ?? new oe(t)).format(e, "cccccc");
}
function ka(e, t = ae) {
  return e < 10 ? t.formatNumber(`0${e.toLocaleString()}`) : t.formatNumber(`${e.toLocaleString()}`);
}
function Da() {
  return "";
}
function xa(e, t = ae) {
  return t.format(e, "yyyy");
}
var Oa = /* @__PURE__ */ it({
  formatCaption: () => ba,
  formatDay: () => va,
  formatMonthDropdown: () => wa,
  formatWeekNumber: () => ka,
  formatWeekNumberHeader: () => Da,
  formatWeekdayName: () => Ma,
  formatYearDropdown: () => xa
});
function Na(e) {
  return {
    ...Oa,
    ...e
  };
}
function cn(e, t, n, r) {
  let o = (r ?? new oe(n)).format(e, "PPPP");
  return t.today && (o = `Today, ${o}`), t.selected && (o = `${o}, selected`), o;
}
function un(e, t, n) {
  return (n ?? new oe(t)).formatMonthYear(e);
}
function dn(e, t, n, r) {
  let o = (r ?? new oe(n)).format(e, "PPPP");
  return t?.today && (o = `Today, ${o}`), o;
}
function fn(e) {
  return "Choose the Month";
}
function hn() {
  return "";
}
var Ca = "Go to the Next Month";
function mn(e, t) {
  return Ca;
}
function yn(e) {
  return "Go to the Previous Month";
}
function gn(e, t, n) {
  return (n ?? new oe(t)).format(e, "cccc");
}
function pn(e, t) {
  return `Week ${e}`;
}
function bn(e) {
  return "Week Number";
}
function vn(e) {
  return "Choose the Year";
}
var Sa = /* @__PURE__ */ it({
  labelDayButton: () => cn,
  labelGrid: () => un,
  labelGridcell: () => dn,
  labelMonthDropdown: () => fn,
  labelNav: () => hn,
  labelNext: () => mn,
  labelPrevious: () => yn,
  labelWeekNumber: () => pn,
  labelWeekNumberHeader: () => bn,
  labelWeekday: () => gn,
  labelYearDropdown: () => vn
}), te = (e, t, n) => t || (n ? typeof n == "function" ? n : (...r) => n : e);
function Wa(e, t) {
  const n = t.locale?.labels ?? {};
  return {
    ...Sa,
    ...e ?? {},
    labelDayButton: te(cn, e?.labelDayButton, n.labelDayButton),
    labelMonthDropdown: te(fn, e?.labelMonthDropdown, n.labelMonthDropdown),
    labelNext: te(mn, e?.labelNext, n.labelNext),
    labelPrevious: te(yn, e?.labelPrevious, n.labelPrevious),
    labelWeekNumber: te(pn, e?.labelWeekNumber, n.labelWeekNumber),
    labelYearDropdown: te(vn, e?.labelYearDropdown, n.labelYearDropdown),
    labelGrid: te(un, e?.labelGrid, n.labelGrid),
    labelGridcell: te(dn, e?.labelGridcell, n.labelGridcell),
    labelNav: te(hn, e?.labelNav, n.labelNav),
    labelWeekNumberHeader: te(bn, e?.labelWeekNumberHeader, n.labelWeekNumberHeader),
    labelWeekday: te(gn, e?.labelWeekday, n.labelWeekday)
  };
}
function Ta(e, t, n, r, o) {
  const { startOfMonth: a, startOfYear: s, endOfYear: i, eachMonthOfInterval: l, getMonth: c } = o;
  return l({
    start: s(e),
    end: i(e)
  }).map((f) => {
    const u = r.formatMonthDropdown(f, o);
    return {
      value: c(f),
      label: u,
      disabled: t && f < a(t) || n && f > a(n) || !1
    };
  });
}
function _a(e, t = {}, n = {}) {
  let r = { ...t?.[y.Day] };
  return Object.entries(e).filter(([, o]) => o === !0).forEach(([o]) => {
    r = {
      ...r,
      ...n?.[o]
    };
  }), r;
}
function Ya(e, t, n, r) {
  const o = r ?? e.today(), a = n ? e.startOfBroadcastWeek(o, e) : t ? e.startOfISOWeek(o) : e.startOfWeek(o), s = [];
  for (let i = 0; i < 7; i++) {
    const l = e.addDays(a, i);
    s.push(l);
  }
  return s;
}
function Ea(e, t, n, r, o = !1) {
  if (!e || !t) return;
  const { startOfYear: a, endOfYear: s, eachYearOfInterval: i, getYear: l } = r, c = i({
    start: a(e),
    end: s(t)
  });
  return o && c.reverse(), c.map((f) => {
    const u = n.formatYearDropdown(f, r);
    return {
      value: l(f),
      label: u,
      disabled: !1
    };
  });
}
function Pa(e, t = {}) {
  const { weekStartsOn: n, locale: r } = t, o = n ?? r?.options?.weekStartsOn ?? 0, a = (i) => {
    const l = typeof i == "number" || typeof i == "string" ? new Date(i) : i;
    return new X(l.getFullYear(), l.getMonth(), l.getDate(), 12, 0, 0, e);
  }, s = (i) => {
    const l = a(i);
    return new Date(l.getFullYear(), l.getMonth(), l.getDate(), 0, 0, 0, 0);
  };
  return {
    today: () => a(X.tz(e)),
    newDate: (i, l, c) => new X(i, l, c, 12, 0, 0, e),
    startOfDay: (i) => a(i),
    startOfWeek: (i, l) => {
      const c = a(i), f = l?.weekStartsOn ?? o, u = (c.getDay() - f + 7) % 7;
      return c.setDate(c.getDate() - u), c;
    },
    startOfISOWeek: (i) => {
      const l = a(i), c = (l.getDay() - 1 + 7) % 7;
      return l.setDate(l.getDate() - c), l;
    },
    startOfMonth: (i) => {
      const l = a(i);
      return l.setDate(1), l;
    },
    startOfYear: (i) => {
      const l = a(i);
      return l.setMonth(0, 1), l;
    },
    endOfWeek: (i, l) => {
      const c = a(i), f = (((l?.weekStartsOn ?? o) + 6) % 7 - c.getDay() + 7) % 7;
      return c.setDate(c.getDate() + f), c;
    },
    endOfISOWeek: (i) => {
      const l = a(i), c = (7 - l.getDay()) % 7;
      return l.setDate(l.getDate() + c), l;
    },
    endOfMonth: (i) => {
      const l = a(i);
      return l.setMonth(l.getMonth() + 1, 0), l;
    },
    endOfYear: (i) => {
      const l = a(i);
      return l.setMonth(11, 31), l;
    },
    eachMonthOfInterval: (i) => {
      const l = a(i.start), c = a(i.end), f = [], u = new X(l.getFullYear(), l.getMonth(), 1, 12, 0, 0, e), v = c.getFullYear() * 12 + c.getMonth();
      for (; u.getFullYear() * 12 + u.getMonth() <= v; )
        f.push(new X(u, e)), u.setMonth(u.getMonth() + 1, 1);
      return f;
    },
    addDays: (i, l) => {
      const c = a(i);
      return c.setDate(c.getDate() + l), c;
    },
    addWeeks: (i, l) => {
      const c = a(i);
      return c.setDate(c.getDate() + l * 7), c;
    },
    addMonths: (i, l) => {
      const c = a(i);
      return c.setMonth(c.getMonth() + l), c;
    },
    addYears: (i, l) => {
      const c = a(i);
      return c.setFullYear(c.getFullYear() + l), c;
    },
    eachYearOfInterval: (i) => {
      const l = a(i.start), c = a(i.end), f = [], u = new X(l.getFullYear(), 0, 1, 12, 0, 0, e);
      for (; u.getFullYear() <= c.getFullYear(); )
        f.push(new X(u, e)), u.setFullYear(u.getFullYear() + 1, 0, 1);
      return f;
    },
    getWeek: (i, l) => dt(s(i), {
      weekStartsOn: l?.weekStartsOn ?? o,
      firstWeekContainsDate: l?.firstWeekContainsDate ?? r?.options?.firstWeekContainsDate ?? 1
    }),
    getISOWeek: (i) => ut(s(i)),
    differenceInCalendarDays: (i, l) => ct(s(i), s(l)),
    differenceInCalendarMonths: (i, l) => Qt(s(i), s(l))
  };
}
var Ye = (e) => e instanceof HTMLElement ? e : null, Je = (e) => [...e.querySelectorAll("[data-animated-month]") ?? []], Fa = (e) => Ye(e.querySelector("[data-animated-month]")), Le = (e) => Ye(e.querySelector("[data-animated-caption]")), et = (e) => Ye(e.querySelector("[data-animated-weeks]")), ja = (e) => Ye(e.querySelector("[data-animated-nav]")), Ba = (e) => Ye(e.querySelector("[data-animated-weekdays]"));
function Ia(e, t, { classNames: n, months: r, focused: o, dateLib: a }) {
  const s = (0, d.useRef)(null), i = (0, d.useRef)(r), l = (0, d.useRef)(!1);
  (0, d.useLayoutEffect)(() => {
    const c = i.current;
    if (i.current = r, !t || !e.current || !(e.current instanceof HTMLElement) || r.length === 0 || c.length === 0 || r.length !== c.length) return;
    const f = a.isSameMonth(r[0].date, c[0].date), u = a.isAfter(r[0].date, c[0].date), v = u ? n[K.caption_after_enter] : n[K.caption_before_enter], m = u ? n[K.weeks_after_enter] : n[K.weeks_before_enter], p = s.current, w = e.current.cloneNode(!0);
    if (w instanceof HTMLElement ? (Je(w).forEach((k) => {
      if (!(k instanceof HTMLElement)) return;
      const D = Fa(k);
      D && k.contains(D) && k.removeChild(D);
      const M = Le(k);
      M && M.classList.remove(v);
      const S = et(k);
      S && S.classList.remove(m);
    }), s.current = w) : s.current = null, l.current || f || o) return;
    const b = p instanceof HTMLElement ? Je(p) : [], N = Je(e.current);
    if (N?.every((k) => k instanceof HTMLElement) && b?.every((k) => k instanceof HTMLElement)) {
      l.current = !0;
      const k = [];
      e.current.style.isolation = "isolate";
      const D = ja(e.current);
      D && (D.style.zIndex = "1"), N.forEach((M, S) => {
        const h = b[S];
        if (!h) return;
        M.style.position = "relative", M.style.overflow = "hidden";
        const B = Le(M);
        B && B.classList.add(v);
        const P = et(M);
        P && P.classList.add(m);
        const I = () => {
          l.current = !1, e.current && (e.current.style.isolation = ""), D && (D.style.zIndex = ""), B && B.classList.remove(v), P && P.classList.remove(m), M.style.position = "", M.style.overflow = "", M.contains(h) && M.removeChild(h);
        };
        k.push(I), h.style.pointerEvents = "none", h.style.position = "absolute", h.style.overflow = "hidden", h.setAttribute("aria-hidden", "true");
        const Z = Ba(h);
        Z && (Z.style.opacity = "0");
        const z = Le(h);
        z && (z.classList.add(u ? n[K.caption_before_exit] : n[K.caption_after_exit]), z.addEventListener("animationend", I));
        const V = et(h);
        V && V.classList.add(u ? n[K.weeks_before_exit] : n[K.weeks_after_exit]), M.insertBefore(h, M.firstChild);
      });
    }
  });
}
function Aa(e, t, n, r) {
  const o = e[0], a = e[e.length - 1], { ISOWeek: s, fixedWeeks: i, broadcastCalendar: l } = n ?? {}, { addDays: c, differenceInCalendarDays: f, differenceInCalendarMonths: u, endOfBroadcastWeek: v, endOfISOWeek: m, endOfMonth: p, endOfWeek: w, isAfter: b, startOfBroadcastWeek: N, startOfISOWeek: k, startOfWeek: D } = r, M = l ? N(o, r) : s ? k(o) : D(o), S = l ? v(a) : s ? m(p(a)) : w(p(a)), h = t && (l ? v(t) : s ? m(t) : w(t)), B = f(h && b(S, h) ? h : S, M), P = u(a, o) + 1, I = [];
  for (let z = 0; z <= B; z++) {
    const V = c(M, z);
    I.push(V);
  }
  const Z = (l ? 35 : 42) * P;
  if (i && I.length < Z) {
    const z = Z - I.length;
    for (let V = 0; V < z; V++) {
      const se = c(I[I.length - 1], 1);
      I.push(se);
    }
  }
  return I;
}
function Ha(e) {
  const t = [];
  return e.reduce((n, r) => {
    const o = r.weeks.reduce((a, s) => a.concat(s.days.slice()), t.slice());
    return n.concat(o.slice());
  }, t.slice());
}
function $a(e, t, n, r) {
  const { numberOfMonths: o = 1 } = n, a = [];
  for (let s = 0; s < o; s++) {
    const i = r.addMonths(e, s);
    if (t && i > t) break;
    a.push(i);
  }
  return a;
}
function jt(e, t, n, r) {
  const { month: o, defaultMonth: a, today: s = r.today(), numberOfMonths: i = 1 } = e;
  let l = o || a || s;
  const { differenceInCalendarMonths: c, addMonths: f, startOfMonth: u } = r;
  return n && c(n, l) < i - 1 && (l = f(n, -1 * (i - 1))), t && c(l, t) < 0 && (l = t), u(l);
}
function qa(e, t, n, r) {
  const { addDays: o, endOfBroadcastWeek: a, endOfISOWeek: s, endOfMonth: i, endOfWeek: l, getISOWeek: c, getWeek: f, startOfBroadcastWeek: u, startOfISOWeek: v, startOfWeek: m } = r, p = e.reduce((w, b) => {
    const N = n.broadcastCalendar ? u(b, r) : n.ISOWeek ? v(b) : m(b), k = n.broadcastCalendar ? a(b) : n.ISOWeek ? s(i(b)) : l(i(b)), D = t.filter((h) => h >= N && h <= k), M = n.broadcastCalendar ? 35 : 42;
    if (n.fixedWeeks && D.length < M) {
      const h = t.filter((B) => {
        const P = M - D.length;
        return B > k && B <= o(k, P);
      });
      D.push(...h);
    }
    const S = new Ho(b, D.reduce((h, B) => {
      const P = n.ISOWeek ? c(B) : f(B), I = h.find((z) => z.weekNumber === P), Z = new rn(B, b, r);
      return I ? I.days.push(Z) : h.push(new $o(P, [Z])), h;
    }, []));
    return w.push(S), w;
  }, []);
  return n.reverseMonths ? p.reverse() : p;
}
function Ra(e, t) {
  let { startMonth: n, endMonth: r } = e;
  const { startOfYear: o, startOfDay: a, startOfMonth: s, endOfMonth: i, addYears: l, endOfYear: c, today: f } = t, u = e.captionLayout === "dropdown" || e.captionLayout === "dropdown-years";
  return n ? n = s(n) : !n && u && (n = o(l(e.today ?? f(), -100))), r ? r = i(r) : !r && u && (r = c(e.today ?? f())), [n && a(n), r && a(r)];
}
function za(e, t, n, r) {
  if (n.disableNavigation) return;
  const { pagedNavigation: o, numberOfMonths: a = 1 } = n, { startOfMonth: s, addMonths: i, differenceInCalendarMonths: l } = r, c = o ? a : 1, f = s(e);
  if (!t) return i(f, c);
  if (!(l(t, e) < a))
    return i(f, c);
}
function Ga(e, t, n, r) {
  if (n.disableNavigation) return;
  const { pagedNavigation: o, numberOfMonths: a } = n, { startOfMonth: s, addMonths: i, differenceInCalendarMonths: l } = r, c = o ? a ?? 1 : 1, f = s(e);
  if (!t) return i(f, -c);
  if (!(l(f, t) <= 0))
    return i(f, -c);
}
function Za(e) {
  return e.reduce((t, n) => t.concat(n.weeks.slice()), [].slice());
}
function He(e, t) {
  const [n, r] = (0, d.useState)(e);
  return [t === void 0 ? n : t, r];
}
function Va(e, t) {
  const [n, r] = Ra(e, t), { startOfMonth: o, endOfMonth: a } = t, s = jt(e, n, r, t), [i, l] = He(s, e.month ? s : void 0);
  (0, d.useEffect)(() => {
    l(jt(e, n, r, t));
  }, [e.timeZone]);
  const { months: c, weeks: f, days: u, previousMonth: v, nextMonth: m } = (0, d.useMemo)(() => {
    const D = $a(i, r, { numberOfMonths: e.numberOfMonths }, t), M = qa(D, Aa(D, e.endMonth ? a(e.endMonth) : void 0, {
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
      months: M,
      weeks: Za(M),
      days: Ha(M),
      previousMonth: Ga(i, n, e, t),
      nextMonth: za(i, r, e, t)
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
  ]), { disableNavigation: p, onMonthChange: w } = e, b = (D) => f.some((M) => M.days.some((S) => S.isEqualTo(D))), N = (D) => {
    if (p) return;
    let M = o(D);
    n && M < o(n) && (M = o(n)), r && M > o(r) && (M = o(r)), l(M), w?.(M);
  };
  return {
    months: c,
    weeks: f,
    days: u,
    navStart: n,
    navEnd: r,
    previousMonth: v,
    nextMonth: m,
    goToMonth: N,
    goToDay: (D) => {
      b(D) || N(D.date);
    }
  };
}
var re;
(function(e) {
  e[e.Today = 0] = "Today", e[e.Selected = 1] = "Selected", e[e.LastFocused = 2] = "LastFocused", e[e.FocusedModifier = 3] = "FocusedModifier";
})(re || (re = {}));
function Bt(e) {
  return !e[A.disabled] && !e[A.hidden] && !e[A.outside];
}
function Ua(e, t, n, r) {
  let o, a = -1;
  for (const s of e) {
    const i = t(s);
    Bt(i) && (i[A.focused] && a < re.FocusedModifier ? (o = s, a = re.FocusedModifier) : r?.isEqualTo(s) && a < re.LastFocused ? (o = s, a = re.LastFocused) : n(s.date) && a < re.Selected ? (o = s, a = re.Selected) : i[A.today] && a < re.Today && (o = s, a = re.Today));
  }
  return o || (o = e.find((s) => Bt(t(s)))), o;
}
function Qa(e, t, n, r, o, a, s) {
  const { ISOWeek: i, broadcastCalendar: l } = a, { addDays: c, addMonths: f, addWeeks: u, addYears: v, endOfBroadcastWeek: m, endOfISOWeek: p, endOfWeek: w, max: b, min: N, startOfBroadcastWeek: k, startOfISOWeek: D, startOfWeek: M } = s;
  let S = {
    day: c,
    week: u,
    month: f,
    year: v,
    startOfWeek: (h) => l ? k(h, s) : i ? D(h) : M(h),
    endOfWeek: (h) => l ? m(h) : i ? p(h) : w(h)
  }[e](n, t === "after" ? 1 : -1);
  return t === "before" && r ? S = b([r, S]) : t === "after" && o && (S = N([o, S])), S;
}
function wn(e, t, n, r, o, a, s, i = 0) {
  if (i > 365) return;
  const l = Qa(e, t, n.date, r, o, a, s), c = !!(a.disabled && ue(l, a.disabled, s)), f = !!(a.hidden && ue(l, a.hidden, s)), u = new rn(l, l, s);
  return !c && !f ? u : wn(e, t, u, r, o, a, s, i + 1);
}
function Ka(e, t, n, r, o) {
  const { autoFocus: a } = e, [s, i] = (0, d.useState)(), l = Ua(t.days, n, r || (() => !1), s), [c, f] = (0, d.useState)(a ? l : void 0);
  return {
    isFocusTarget: (p) => !!l?.isEqualTo(p),
    setFocused: f,
    focused: c,
    blur: () => {
      i(c), f(void 0);
    },
    moveFocus: (p, w) => {
      if (!c) return;
      const b = wn(p, w, c, t.navStart, t.navEnd, e, o);
      b && (e.disableNavigation && !t.days.some((N) => N.isEqualTo(b)) || (t.goToDay(b), f(b)));
    }
  };
}
function Xa(e, t) {
  const { selected: n, required: r, onSelect: o } = e, [a, s] = He(n, o ? n : void 0), i = o ? n : a, { isSameDay: l } = t, c = (m) => i?.some((p) => l(p, m)) ?? !1, { min: f, max: u } = e;
  return {
    selected: i,
    select: (m, p, w) => {
      let b = [...i ?? []];
      if (c(m)) {
        if (i?.length === f || r && i?.length === 1) return;
        b = i?.filter((N) => !l(N, m));
      } else i?.length === u ? b = [m] : b = [...b, m];
      return o || s(b), o?.(b, m, p, w), b;
    },
    isSelected: c
  };
}
function Ja(e, t, n = 0, r = 0, o = !1, a = ae) {
  const { from: s, to: i } = t || {}, { isSameDay: l, isAfter: c, isBefore: f } = a;
  let u;
  if (!s && !i) u = {
    from: e,
    to: n > 0 ? void 0 : e
  };
  else if (s && !i) l(s, e) ? n === 0 ? u = {
    from: s,
    to: e
  } : o ? u = {
    from: s,
    to: void 0
  } : u = void 0 : f(e, s) ? u = {
    from: e,
    to: s
  } : u = {
    from: s,
    to: e
  };
  else if (s && i) if (l(s, e) && l(i, e)) o ? u = {
    from: s,
    to: i
  } : u = void 0;
  else if (l(s, e)) u = {
    from: s,
    to: n > 0 ? void 0 : e
  };
  else if (l(i, e)) u = {
    from: e,
    to: n > 0 ? void 0 : e
  };
  else if (f(e, s)) u = {
    from: e,
    to: i
  };
  else if (c(e, s)) u = {
    from: s,
    to: e
  };
  else if (c(e, i)) u = {
    from: s,
    to: e
  };
  else throw new Error("Invalid range");
  if (u?.from && u?.to) {
    const v = a.differenceInCalendarDays(u.to, u.from);
    r > 0 && v > r ? u = {
      from: e,
      to: void 0
    } : n > 1 && v < n && (u = {
      from: e,
      to: void 0
    });
  }
  return u;
}
function La(e, t, n = ae) {
  const r = Array.isArray(t) ? t : [t];
  let o = e.from;
  const a = n.differenceInCalendarDays(e.to, e.from), s = Math.min(a, 6);
  for (let i = 0; i <= s; i++) {
    if (r.includes(o.getDay())) return !0;
    o = n.addDays(o, 1);
  }
  return !1;
}
function It(e, t, n = ae) {
  return ce(e, t.from, !1, n) || ce(e, t.to, !1, n) || ce(t, e.from, !1, n) || ce(t, e.to, !1, n);
}
function es(e, t, n = ae) {
  const r = Array.isArray(t) ? t : [t];
  if (r.filter((a) => typeof a != "function").some((a) => typeof a == "boolean" ? a : n.isDate(a) ? ce(e, a, !1, n) : sn(a, n) ? a.some((s) => ce(e, s, !1, n)) : Ae(a) ? a.from && a.to ? It(e, {
    from: a.from,
    to: a.to
  }, n) : !1 : an(a) ? La(e, a.dayOfWeek, n) : ft(a) ? n.isAfter(a.before, a.after) ? It(e, {
    from: n.addDays(a.after, 1),
    to: n.addDays(a.before, -1)
  }, n) : ue(e.from, a, n) || ue(e.to, a, n) : ht(a) || mt(a) ? ue(e.from, a, n) || ue(e.to, a, n) : !1)) return !0;
  const o = r.filter((a) => typeof a == "function");
  if (o.length) {
    let a = e.from;
    const s = n.differenceInCalendarDays(e.to, e.from);
    for (let i = 0; i <= s; i++) {
      if (o.some((l) => l(a))) return !0;
      a = n.addDays(a, 1);
    }
  }
  return !1;
}
function ts(e, t) {
  const { disabled: n, excludeDisabled: r, resetOnSelect: o, selected: a, required: s, onSelect: i } = e, [l, c] = He(a, i ? a : void 0), f = i ? a : l;
  return {
    selected: f,
    select: (m, p, w) => {
      const { min: b, max: N } = e;
      let k;
      if (m) {
        const D = f?.from, M = f?.to, S = !!D && !!M, h = !!D && !!M && t.isSameDay(D, M) && t.isSameDay(m, D);
        o && (S || !f?.from) ? !s && h ? k = void 0 : k = {
          from: m,
          to: void 0
        } : k = Ja(m, f, b, N, s, t);
      }
      return r && n && k?.from && k.to && es({
        from: k.from,
        to: k.to
      }, n, t) && (k.from = m, k.to = void 0), i || c(k), i?.(k, m, p, w), k;
    },
    isSelected: (m) => f && ce(f, m, !1, t)
  };
}
function ns(e, t) {
  const { selected: n, required: r, onSelect: o } = e, [a, s] = He(n, o ? n : void 0), i = o ? n : a, { isSameDay: l } = t;
  return {
    selected: i,
    select: (u, v, m) => {
      let p = u;
      return !r && i && i && l(u, i) && (p = void 0), o || s(p), o?.(p, u, v, m), p;
    },
    isSelected: (u) => i ? l(i, u) : !1
  };
}
function rs(e, t) {
  const n = ns(e, t), r = Xa(e, t), o = ts(e, t);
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
function Q(e, t) {
  return e instanceof X && e.timeZone === t ? e : new X(e, t);
}
function ye(e, t, n) {
  if (!n) return Q(e, t);
  const r = Q(e, t), o = new X(r.getFullYear(), r.getMonth(), r.getDate(), 12, 0, 0, t);
  return new Date(o.getTime());
}
function At(e, t, n) {
  return typeof e == "boolean" || typeof e == "function" ? e : e instanceof Date ? ye(e, t, n) : Array.isArray(e) ? e.map((r) => r instanceof Date ? ye(r, t, n) : r) : Ae(e) ? {
    ...e,
    from: e.from ? Q(e.from, t) : e.from,
    to: e.to ? Q(e.to, t) : e.to
  } : ft(e) ? {
    before: ye(e.before, t, n),
    after: ye(e.after, t, n)
  } : ht(e) ? { after: ye(e.after, t, n) } : mt(e) ? { before: ye(e.before, t, n) } : e;
}
function tt(e, t, n) {
  return e && (Array.isArray(e) ? e.map((r) => At(r, t, n)) : At(e, t, n));
}
function $e(e) {
  let t = e;
  const n = t.timeZone;
  if (n && (t = {
    ...e,
    timeZone: n
  }, t.today && (t.today = Q(t.today, n)), t.month && (t.month = Q(t.month, n)), t.defaultMonth && (t.defaultMonth = Q(t.defaultMonth, n)), t.startMonth && (t.startMonth = Q(t.startMonth, n)), t.endMonth && (t.endMonth = Q(t.endMonth, n)), t.mode === "single" && t.selected ? t.selected = Q(t.selected, n) : t.mode === "multiple" && t.selected ? t.selected = t.selected?.map((x) => Q(x, n)) : t.mode === "range" && t.selected && (t.selected = {
    from: t.selected.from ? Q(t.selected.from, n) : t.selected.from,
    to: t.selected.to ? Q(t.selected.to, n) : t.selected.to
  }), t.disabled !== void 0 && (t.disabled = tt(t.disabled, n)), t.hidden !== void 0 && (t.hidden = tt(t.hidden, n)), t.modifiers)) {
    const x = {};
    Object.keys(t.modifiers).forEach((W) => {
      x[W] = tt(t.modifiers?.[W], n);
    }), t.modifiers = x;
  }
  const { components: r, formatters: o, labels: a, dateLib: s, locale: i, classNames: l } = (0, d.useMemo)(() => {
    const x = {
      ...nn,
      ...t.locale
    }, W = t.broadcastCalendar ? 1 : t.weekStartsOn, C = t.noonSafe && t.timeZone ? Pa(t.timeZone, {
      weekStartsOn: W,
      locale: x
    }) : void 0, H = t.dateLib && C ? {
      ...C,
      ...t.dateLib
    } : t.dateLib ?? C, _ = new oe({
      locale: x,
      weekStartsOn: W,
      firstWeekContainsDate: t.firstWeekContainsDate,
      useAdditionalWeekYearTokens: t.useAdditionalWeekYearTokens,
      useAdditionalDayOfYearTokens: t.useAdditionalDayOfYearTokens,
      timeZone: t.timeZone,
      numerals: t.numerals
    }, H);
    return {
      dateLib: _,
      components: ga(t.components),
      formatters: Na(t.formatters),
      labels: Wa(t.labels, _.options),
      locale: x,
      classNames: {
        ...ln(),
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
  const { captionLayout: c, mode: f, navLayout: u, numberOfMonths: v = 1, onDayBlur: m, onDayClick: p, onDayFocus: w, onDayKeyDown: b, onDayMouseEnter: N, onDayMouseLeave: k, onNextClick: D, onPrevClick: M, showWeekNumber: S, styles: h } = t, { formatCaption: B, formatDay: P, formatMonthDropdown: I, formatWeekNumber: Z, formatWeekNumberHeader: z, formatWeekdayName: V, formatYearDropdown: se } = o, O = Va(t, s), { days: F, months: q, navStart: J, navEnd: L, previousMonth: G, nextMonth: ee, goToMonth: ie } = O, ze = ma(F, t, J, L, s), { isSelected: Ge, select: Ze, selected: Ee } = rs(t, s) ?? {}, { blur: vt, focused: wt, isFocusTarget: Wn, moveFocus: Mt, setFocused: Pe } = Ka(t, O, ze, Ge ?? (() => !1), s), { labelDayButton: Tn, labelGridcell: _n, labelGrid: Yn, labelMonthDropdown: En, labelNav: kt, labelPrevious: Pn, labelNext: Fn, labelWeekday: jn, labelWeekNumber: Bn, labelWeekNumberHeader: In, labelYearDropdown: An } = a, Hn = (0, d.useMemo)(() => Ya(s, t.ISOWeek, t.broadcastCalendar, t.today), [
    s,
    t.ISOWeek,
    t.broadcastCalendar,
    t.today
  ]), Dt = f !== void 0 || p !== void 0, Ve = (0, d.useCallback)(() => {
    G && (ie(G), M?.(G));
  }, [
    G,
    ie,
    M
  ]), Ue = (0, d.useCallback)(() => {
    ee && (ie(ee), D?.(ee));
  }, [
    ie,
    ee,
    D
  ]), $n = (0, d.useCallback)((x, W) => (C) => {
    C.preventDefault(), C.stopPropagation(), Pe(x), !W.disabled && (Ze?.(x.date, W, C), p?.(x.date, W, C));
  }, [
    Ze,
    p,
    Pe
  ]), qn = (0, d.useCallback)((x, W) => (C) => {
    Pe(x), w?.(x.date, W, C);
  }, [w, Pe]), Rn = (0, d.useCallback)((x, W) => (C) => {
    vt(), m?.(x.date, W, C);
  }, [vt, m]), zn = (0, d.useCallback)((x, W) => (C) => {
    const H = {
      ArrowLeft: [C.shiftKey ? "month" : "day", t.dir === "rtl" ? "after" : "before"],
      ArrowRight: [C.shiftKey ? "month" : "day", t.dir === "rtl" ? "before" : "after"],
      ArrowDown: [C.shiftKey ? "year" : "week", "after"],
      ArrowUp: [C.shiftKey ? "year" : "week", "before"],
      PageUp: [C.shiftKey ? "year" : "month", "before"],
      PageDown: [C.shiftKey ? "year" : "month", "after"],
      Home: ["startOfWeek", "before"],
      End: ["endOfWeek", "after"]
    };
    if (H[C.key]) {
      C.preventDefault(), C.stopPropagation();
      const [_, le] = H[C.key];
      Mt(_, le);
    }
    b?.(x.date, W, C);
  }, [
    Mt,
    b,
    t.dir
  ]), Gn = (0, d.useCallback)((x, W) => (C) => {
    N?.(x.date, W, C);
  }, [N]), Zn = (0, d.useCallback)((x, W) => (C) => {
    k?.(x.date, W, C);
  }, [k]), Vn = (0, d.useCallback)((x, W) => (C) => {
    const H = Number(C.target.value), _ = s.setMonth(s.startOfMonth(x), H);
    ie(s.addMonths(_, -W));
  }, [s, ie]), Un = (0, d.useCallback)((x, W) => (C) => {
    const H = Number(C.target.value), _ = s.setYear(s.startOfMonth(x), H);
    ie(s.addMonths(_, -W));
  }, [s, ie]), { className: Qn, style: Kn } = (0, d.useMemo)(() => ({
    className: [l[y.Root], t.className].filter(Boolean).join(" "),
    style: {
      ...h?.[y.Root],
      ...t.style
    }
  }), [
    l,
    t.className,
    t.style,
    h
  ]), Xn = pa(t), xt = (x) => {
    const W = h?.[y.Dropdown], C = h?.[x];
    if (!(!W && !C))
      return {
        ...W,
        ...C
      };
  }, Ot = (0, d.useRef)(null);
  Ia(Ot, !!t.animate, {
    classNames: l,
    months: q,
    focused: wt,
    dateLib: s
  });
  const Jn = {
    dayPickerProps: t,
    selected: Ee,
    select: Ze,
    isSelected: Ge,
    months: q,
    nextMonth: ee,
    previousMonth: G,
    goToMonth: ie,
    getModifiers: ze,
    components: r,
    classNames: l,
    styles: h,
    labels: a,
    formatters: o
  };
  return d.createElement(on.Provider, { value: Jn }, d.createElement(r.Root, {
    rootRef: t.animate ? Ot : void 0,
    className: Qn,
    style: Kn,
    dir: t.dir,
    id: t.id,
    lang: t.lang ?? i.code,
    nonce: t.nonce,
    title: t.title,
    role: t.role,
    "aria-label": t["aria-label"],
    "aria-labelledby": t["aria-labelledby"],
    ...Xn
  }, d.createElement(r.Months, {
    className: l[y.Months],
    style: h?.[y.Months]
  }, !t.hideNavigation && !u && d.createElement(r.Nav, {
    "data-animated-nav": t.animate ? "true" : void 0,
    className: l[y.Nav],
    style: h?.[y.Nav],
    "aria-label": kt(),
    onPreviousClick: Ve,
    onNextClick: Ue,
    previousMonth: G,
    nextMonth: ee
  }), q.map((x, W) => {
    const C = t.reverseMonths ? q.length - 1 - W : W;
    return d.createElement(r.Month, {
      "data-animated-month": t.animate ? "true" : void 0,
      className: l[y.Month],
      style: h?.[y.Month],
      key: W,
      displayIndex: W,
      calendarMonth: x
    }, u === "around" && !t.hideNavigation && W === 0 && d.createElement(r.PreviousMonthButton, {
      type: "button",
      className: l[y.PreviousMonthButton],
      style: h?.[y.PreviousMonthButton],
      tabIndex: G ? void 0 : -1,
      "aria-disabled": G ? void 0 : !0,
      "aria-label": Pn(G),
      onClick: Ve,
      "data-animated-button": t.animate ? "true" : void 0
    }, d.createElement(r.Chevron, {
      disabled: G ? void 0 : !0,
      className: l[y.Chevron],
      style: h?.[y.Chevron],
      orientation: t.dir === "rtl" ? "right" : "left"
    })), d.createElement(r.MonthCaption, {
      "data-animated-caption": t.animate ? "true" : void 0,
      className: l[y.MonthCaption],
      style: h?.[y.MonthCaption],
      calendarMonth: x,
      displayIndex: W
    }, c?.startsWith("dropdown") ? d.createElement(r.DropdownNav, {
      className: l[y.Dropdowns],
      style: h?.[y.Dropdowns]
    }, (() => {
      const H = c === "dropdown" || c === "dropdown-months" ? d.createElement(r.MonthsDropdown, {
        key: "month",
        className: l[y.MonthsDropdown],
        "aria-label": En(),
        disabled: !!t.disableNavigation,
        onChange: Vn(x.date, C),
        options: Ta(x.date, J, L, o, s),
        style: xt(y.MonthsDropdown),
        value: s.getMonth(x.date)
      }) : d.createElement("span", { key: "month" }, I(x.date, s)), _ = c === "dropdown" || c === "dropdown-years" ? d.createElement(r.YearsDropdown, {
        key: "year",
        className: l[y.YearsDropdown],
        "aria-label": An(s.options),
        disabled: !!t.disableNavigation,
        onChange: Un(x.date, C),
        options: Ea(J, L, o, s, !!t.reverseYears),
        style: xt(y.YearsDropdown),
        value: s.getYear(x.date)
      }) : d.createElement("span", { key: "year" }, se(x.date, s));
      return s.getMonthYearOrder() === "year-first" ? [_, H] : [H, _];
    })(), d.createElement("span", {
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
    }, B(x.date, s.options, s))) : d.createElement(r.CaptionLabel, {
      className: l[y.CaptionLabel],
      style: h?.[y.CaptionLabel],
      role: "status",
      "aria-live": "polite"
    }, B(x.date, s.options, s))), u === "around" && !t.hideNavigation && W === v - 1 && d.createElement(r.NextMonthButton, {
      type: "button",
      className: l[y.NextMonthButton],
      style: h?.[y.NextMonthButton],
      tabIndex: ee ? void 0 : -1,
      "aria-disabled": ee ? void 0 : !0,
      "aria-label": Fn(ee),
      onClick: Ue,
      "data-animated-button": t.animate ? "true" : void 0
    }, d.createElement(r.Chevron, {
      disabled: ee ? void 0 : !0,
      className: l[y.Chevron],
      style: h?.[y.Chevron],
      orientation: t.dir === "rtl" ? "left" : "right"
    })), W === v - 1 && u === "after" && !t.hideNavigation && d.createElement(r.Nav, {
      "data-animated-nav": t.animate ? "true" : void 0,
      className: l[y.Nav],
      style: h?.[y.Nav],
      "aria-label": kt(),
      onPreviousClick: Ve,
      onNextClick: Ue,
      previousMonth: G,
      nextMonth: ee
    }), d.createElement(r.MonthGrid, {
      role: "grid",
      "aria-multiselectable": f === "multiple" || f === "range",
      "aria-label": Yn(x.date, s.options, s) || void 0,
      className: l[y.MonthGrid],
      style: h?.[y.MonthGrid]
    }, !t.hideWeekdays && d.createElement(r.Weekdays, {
      "data-animated-weekdays": t.animate ? "true" : void 0,
      className: l[y.Weekdays],
      style: h?.[y.Weekdays]
    }, S && d.createElement(r.WeekNumberHeader, {
      "aria-label": In(s.options),
      className: l[y.WeekNumberHeader],
      style: h?.[y.WeekNumberHeader],
      scope: "col"
    }, z()), Hn.map((H) => d.createElement(r.Weekday, {
      "aria-label": jn(H, s.options, s),
      className: l[y.Weekday],
      key: String(H),
      style: h?.[y.Weekday],
      scope: "col"
    }, V(H, s.options, s)))), d.createElement(r.Weeks, {
      "data-animated-weeks": t.animate ? "true" : void 0,
      className: l[y.Weeks],
      style: h?.[y.Weeks]
    }, x.weeks.map((H) => d.createElement(r.Week, {
      className: l[y.Week],
      key: H.weekNumber,
      style: h?.[y.Week],
      week: H
    }, S && d.createElement(r.WeekNumber, {
      week: H,
      style: h?.[y.WeekNumber],
      "aria-label": Bn(H.weekNumber, { locale: i }),
      className: l[y.WeekNumber],
      scope: "row",
      role: "rowheader"
    }, Z(H.weekNumber, s)), H.days.map((_) => {
      const { date: le } = _, T = ze(_);
      if (T[A.focused] = !T.hidden && !!wt?.isEqualTo(_), T[ne.selected] = Ge?.(le) || T.selected, Ae(Ee)) {
        const { from: Qe, to: Ke } = Ee;
        T[ne.range_start] = !!(Qe && Ke && s.isSameDay(le, Qe)), T[ne.range_end] = !!(Qe && Ke && s.isSameDay(le, Ke)), T[ne.range_middle] = ce(Ee, le, !0, s);
      }
      const Ln = _a(T, h, t.modifiersStyles), er = ya(T, l, t.modifiersClassNames), tr = !Dt && !T.hidden ? _n(le, T, s.options, s) : void 0;
      return d.createElement(r.Day, {
        key: `${_.isoDate}_${_.displayMonthId}`,
        day: _,
        modifiers: T,
        className: er.join(" "),
        style: Ln,
        role: "gridcell",
        "aria-selected": T.selected || void 0,
        "aria-label": tr,
        "data-day": _.isoDate,
        "data-month": _.outside ? _.dateMonthId : void 0,
        "data-selected": T.selected || void 0,
        "data-disabled": T.disabled || void 0,
        "data-hidden": T.hidden || void 0,
        "data-outside": _.outside || void 0,
        "data-focused": T.focused || void 0,
        "data-today": T.today || void 0
      }, !T.hidden && Dt ? d.createElement(r.DayButton, {
        className: l[y.DayButton],
        style: h?.[y.DayButton],
        type: "button",
        day: _,
        modifiers: T,
        disabled: !T.focused && T.disabled || void 0,
        "aria-disabled": T.focused && T.disabled || void 0,
        tabIndex: Wn(_) ? 0 : -1,
        "aria-label": Tn(le, T, s.options, s),
        onClick: $n(_, T),
        onBlur: Rn(_, T),
        onFocus: qn(_, T),
        onKeyDown: zn(_, T),
        onMouseEnter: Gn(_, T),
        onMouseLeave: Zn(_, T)
      }, P(le, s.options, s)) : !T.hidden && P(_.date, s.options, s));
    }))))));
  })), t.footer && d.createElement(r.Footer, {
    className: l[y.Footer],
    style: h?.[y.Footer],
    role: "status",
    "aria-live": "polite"
  }, t.footer)));
}
var g = ar(), R = ln(), Se = "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground", Ht = "size-[26px] flex items-center justify-center rounded-[10px] shadow-sm hover:bg-accent p-0 select-none transition-[color,background-color,transform] duration-200 ease-smooth motion-reduce:transition-none active:scale-[0.90] motion-reduce:active:scale-100", yt = "inline-flex items-center gap-2 h-9 rounded-xl border border-input bg-background text-sm font-normal shadow-xs transition-[color,background-color,border-color,box-shadow,transform] duration-200 ease-smooth motion-reduce:transition-none active:scale-[0.98] motion-reduce:active:scale-100", gt = "hover:bg-accent focus-visible:outline-none focus-visible:bg-background focus-visible:border-ring focus-visible:shadow-[var(--shadow-focus-ring-muted)]", $t = "w-full min-h-[44px] py-2.5 px-3 text-sm font-normal rounded-md transition-[color,background-color,transform] duration-200 ease-smooth motion-reduce:transition-none active:scale-[0.97] motion-reduce:active:scale-100", Mn = 5;
function os(e) {
  return Number.isFinite(e) && e > 0 ? Math.floor(e) : Mn;
}
function kn({ orientation: e }) {
  return e === "left" ? /* @__PURE__ */ (0, g.jsx)(rt, { className: "size-4" }) : /* @__PURE__ */ (0, g.jsx)(ot, { className: "size-4" });
}
kn.displayName = "DatePickerChevron";
var qe = { formatWeekdayName: (e) => U(e, "EEEEEE") };
function Re(e, t, n) {
  return d.useMemo(() => {
    const r = [];
    if (e && r.push((o) => o < e), t && r.push((o) => o > t), n && (typeof n == "function" ? r.push(n) : r.push((o) => n.some((a) => a.toDateString() === o.toDateString()))), r.length !== 0)
      return (o) => r.some((a) => a(o));
  }, [
    e,
    t,
    n
  ]);
}
function nt(e) {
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
function Dn({ className: e, day: t, modifiers: n, ...r }) {
  const o = d.useRef(null);
  d.useEffect(() => {
    n.focused && o.current?.focus();
  }, [n.focused]);
  const a = n.selected && !n.range_start && !n.range_end && !n.range_middle, s = n.range_start, i = n.range_end, l = n.range_middle, c = n.today, f = n.outside, u = n.disabled;
  return /* @__PURE__ */ (0, g.jsx)("span", {
    className: j("relative flex items-center justify-center size-8", l && "bg-accent", s && !i && "bg-linear-to-l from-accent to-transparent", i && !s && "bg-linear-to-r from-accent to-transparent", s && i && "bg-transparent"),
    children: /* @__PURE__ */ (0, g.jsx)("button", {
      ref: o,
      type: "button",
      "data-day": t.date.toLocaleDateString(),
      "data-selected": a,
      "data-range-start": s,
      "data-range-end": i,
      "data-range-middle": l,
      disabled: u,
      className: j("relative flex items-center justify-center size-8 rounded-md text-sm font-normal transition-[color,background-color,transform] duration-200 ease-smooth motion-reduce:transition-none select-none active:scale-[0.92] motion-reduce:active:scale-100", "text-card-foreground hover:bg-accent hover:text-accent-foreground", f && "text-muted-foreground", c && !a && !s && !i && !l && Se, a && Se, (s || i) && Se, l && "bg-transparent text-accent-foreground rounded-none hover:bg-accent/80", u && "text-muted-foreground cursor-not-allowed hover:bg-transparent", R.day, e),
      ...r
    })
  });
}
function pt({ showNav: e = !1, isRange: t = !1 } = {}) {
  return {
    root: j("w-fit", R.root),
    months: j(t ? "flex gap-2 flex-row relative" : "flex flex-col relative", R.months),
    month: j("flex flex-col w-full gap-4", R.month),
    nav: e ? j("flex items-center gap-1 w-full absolute top-0 inset-x-0 justify-between", R.nav) : j("hidden", R.nav),
    button_previous: e ? j(Ht, R.button_previous) : void 0,
    button_next: e ? j(Ht, R.button_next) : void 0,
    month_caption: e ? j("flex items-center justify-center h-[26px] pt-1", R.month_caption) : j("hidden", R.month_caption),
    caption_label: e ? j("text-sm font-medium select-none text-foreground", R.caption_label) : void 0,
    month_grid: j("w-full border-collapse", R.month_grid),
    weekdays: j("flex", R.weekdays),
    weekday: j("text-muted-foreground font-normal text-xs w-8 flex items-center justify-center py-0.5", R.weekday),
    week: j("flex w-full mt-2", R.week),
    day: j("relative p-0 text-center select-none", R.day),
    outside: j("text-muted-foreground", R.outside),
    disabled: j("text-muted-foreground cursor-not-allowed", R.disabled),
    hidden: j("invisible", R.hidden),
    range_start: "rounded-l-md",
    range_middle: "rounded-none",
    range_end: "rounded-r-md"
  };
}
var xn = pt(), as = pt({ showNav: !0 }), ss = pt({
  showNav: !0,
  isRange: !0
}), On = {
  DayButton: Dn,
  Chevron: kn
}, Nn = { DayButton: Dn };
function Cn({ value: e, onChange: t, placeholder: n = "Pick a date", disabled: r = !1, className: o, dateFormat: a = "MMM d, yyyy", minDate: s, maxDate: i, disabledDates: l, dir: c = "ltr" }) {
  const [f, u] = d.useState(!1), [v, m] = d.useState(e || /* @__PURE__ */ new Date());
  d.useEffect(() => {
    f && m(e || /* @__PURE__ */ new Date());
  }, [f, e]);
  const p = (b) => {
    t?.(b), u(!1);
  }, w = Re(s, i, l);
  return /* @__PURE__ */ (0, g.jsxs)(Be, {
    open: f,
    onOpenChange: u,
    children: [/* @__PURE__ */ (0, g.jsxs)(je, {
      "data-slot": "date-picker-trigger",
      disabled: r,
      className: j(yt, "px-3", gt, e ? "text-foreground" : "text-muted-foreground", r && "opacity-50 cursor-not-allowed", o),
      children: [/* @__PURE__ */ (0, g.jsx)(lt, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, g.jsx)("span", {
        className: "truncate leading-5",
        children: e ? U(e, a) : n
      })]
    }), /* @__PURE__ */ (0, g.jsx)(Fe, {
      align: c === "rtl" ? "end" : "start",
      sideOffset: 4,
      className: "w-auto p-0 rounded-xl border-0 shadow-sm",
      children: /* @__PURE__ */ (0, g.jsx)($e, {
        mode: "single",
        selected: e,
        onSelect: p,
        month: v,
        onMonthChange: m,
        disabled: w,
        showOutsideDays: !0,
        weekStartsOn: 0,
        dir: c,
        className: "p-3",
        classNames: as,
        formatters: qe,
        components: On
      })
    })]
  });
}
function is({ value: e, onChange: t, placeholder: n = "Pick a date", disabled: r = !1, className: o, dateFormat: a = "MMM d, yyyy", minDate: s, maxDate: i, disabledDates: l, dir: c = "ltr" }) {
  const [f, u] = d.useState(!1), [v, m] = d.useState(e?.from || /* @__PURE__ */ new Date());
  d.useEffect(() => {
    f && m(e?.from || /* @__PURE__ */ new Date());
  }, [f, e]);
  const p = (k) => {
    t?.(k), k?.from && k?.to && u(!1);
  }, w = Re(s, i, l), b = e?.from || e?.to, N = () => e?.from ? e?.to ? `${U(e.from, a)} - ${U(e.to, a)}` : U(e.from, a) : n;
  return /* @__PURE__ */ (0, g.jsxs)(Be, {
    open: f,
    onOpenChange: u,
    children: [/* @__PURE__ */ (0, g.jsxs)(je, {
      "data-slot": "date-range-picker-trigger",
      disabled: r,
      className: j(yt, "px-4", gt, b ? "text-foreground" : "text-muted-foreground", r && "opacity-50 cursor-not-allowed", o),
      children: [/* @__PURE__ */ (0, g.jsx)(lt, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, g.jsx)("span", {
        className: "truncate leading-5",
        children: N()
      })]
    }), /* @__PURE__ */ (0, g.jsx)(Fe, {
      align: c === "rtl" ? "end" : "start",
      sideOffset: 4,
      className: "w-auto p-0 rounded-xl border-0 shadow-sm",
      children: /* @__PURE__ */ (0, g.jsx)($e, {
        mode: "range",
        selected: e,
        onSelect: p,
        month: v,
        onMonthChange: m,
        numberOfMonths: 2,
        disabled: w,
        showOutsideDays: !0,
        weekStartsOn: 0,
        dir: c,
        className: "p-3",
        classNames: ss,
        formatters: qe,
        components: On
      })
    })]
  });
}
function ls({ value: e, onChange: t, placeholder: n = "Select time", disabled: r = !1, className: o, minTime: a, maxTime: s, minuteStep: i = Mn, dir: l = "ltr", use24Hour: c = !0 }) {
  const [f, u] = d.useState(!1), [v, m] = d.useState(e), p = l === "rtl", w = os(i), { hours: b, minutes: N } = nt(v);
  d.useEffect(() => {
    f && m(e);
  }, [f, e]);
  const k = d.useMemo(() => c ? Array.from({ length: 24 }, (O, F) => F) : Array.from({ length: 12 }, (O, F) => F + 1), [c]), D = d.useMemo(() => Array.from({ length: Math.ceil(60 / w) }, (O, F) => F * w), [w]), M = d.useCallback((O, F) => {
    const q = O * 60 + F;
    if (a) {
      const [J, L] = a.split(":").map(Number);
      if (q < J * 60 + L) return !0;
    }
    if (s) {
      const [J, L] = s.split(":").map(Number);
      if (q > J * 60 + L) return !0;
    }
    return !1;
  }, [a, s]), S = (O) => {
    m(`${O.toString().padStart(2, "0")}:${N.toString().padStart(2, "0")}`);
  }, h = (O) => {
    m(`${b.toString().padStart(2, "0")}:${O.toString().padStart(2, "0")}`);
  }, B = () => {
    t?.(v), u(!1);
  }, P = () => {
    m(e), u(!1);
  }, I = () => {
    const O = /* @__PURE__ */ new Date(), F = O.getHours(), q = Math.floor(O.getMinutes() / w) * w;
    m(`${F.toString().padStart(2, "0")}:${q.toString().padStart(2, "0")}`);
  }, Z = (O) => {
    if (!O) return n;
    if (c) return O;
    const { hours: F, minutes: q } = nt(O), J = F >= 12 ? "PM" : "AM";
    return `${F % 12 || 12}:${q.toString().padStart(2, "0")} ${J}`;
  }, z = !!e, V = d.useRef(null), se = d.useRef(null);
  return d.useEffect(() => {
    if (!f) return;
    const O = v || e, { hours: F, minutes: q } = O ? nt(O) : {
      hours: 12,
      minutes: 0
    }, J = setTimeout(() => {
      if (V.current) {
        const L = c ? F : (F % 12 || 12) - 1, G = V.current.children[L];
        G && G.scrollIntoView({
          block: "center",
          behavior: "instant"
        });
      }
      if (se.current) {
        const L = Math.floor(q / w), G = se.current.children[L];
        G && G.scrollIntoView({
          block: "center",
          behavior: "instant"
        });
      }
    }, 0);
    return () => clearTimeout(J);
  }, [
    f,
    v,
    e,
    c,
    w
  ]), /* @__PURE__ */ (0, g.jsxs)(Be, {
    open: f,
    onOpenChange: u,
    children: [/* @__PURE__ */ (0, g.jsxs)(je, {
      "data-slot": "time-picker-trigger",
      disabled: r,
      className: j(yt, "px-3", gt, z ? "text-foreground" : "text-muted-foreground", r && "opacity-50 cursor-not-allowed", o),
      children: [/* @__PURE__ */ (0, g.jsx)(sr, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, g.jsx)("span", {
        className: "truncate leading-5",
        children: Z(e)
      })]
    }), /* @__PURE__ */ (0, g.jsx)(Fe, {
      align: p ? "end" : "start",
      sideOffset: 4,
      className: "w-[280px] max-w-[calc(100vw-2rem)] p-0 rounded-xl border-0 shadow-sm",
      children: /* @__PURE__ */ (0, g.jsxs)("div", {
        className: "flex flex-col",
        dir: l,
        children: [/* @__PURE__ */ (0, g.jsxs)("div", {
          className: "px-4 py-4 flex flex-col gap-3",
          children: [/* @__PURE__ */ (0, g.jsxs)("div", {
            className: "flex items-start gap-3",
            children: [/* @__PURE__ */ (0, g.jsx)("div", {
              className: "flex-1",
              children: /* @__PURE__ */ (0, g.jsx)("div", {
                role: "status",
                "aria-live": "polite",
                className: "flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs items-center justify-center font-medium",
                children: v ? Z(v) : "Select time"
              })
            }), /* @__PURE__ */ (0, g.jsx)(pe, {
              variant: "secondary",
              className: "shrink-0",
              onClick: I,
              children: "Now"
            })]
          }), /* @__PURE__ */ (0, g.jsxs)("div", {
            className: "flex gap-2",
            children: [
              /* @__PURE__ */ (0, g.jsxs)("div", {
                className: "flex-1 flex flex-col",
                children: [/* @__PURE__ */ (0, g.jsx)("div", {
                  className: "text-xs font-normal text-muted-foreground text-center mb-2",
                  children: p ? "ساعة" : "Hour"
                }), /* @__PURE__ */ (0, g.jsx)("div", {
                  ref: V,
                  role: "listbox",
                  "aria-label": p ? "ساعة" : "Hour",
                  className: "h-[200px] overflow-y-auto scrollbar-thin scrollbar-thumb-border-tertiary scrollbar-track-transparent",
                  children: k.map((O) => {
                    const F = c ? O === b : O === (b % 12 || 12), q = M(O, N);
                    return /* @__PURE__ */ (0, g.jsx)("button", {
                      type: "button",
                      role: "option",
                      "aria-selected": F,
                      disabled: q,
                      onClick: () => S(O),
                      className: j($t, "hover:bg-accent hover:text-accent-foreground", F && Se, q && "text-muted-foreground cursor-not-allowed hover:bg-transparent"),
                      children: O.toString().padStart(2, "0")
                    }, O);
                  })
                })]
              }),
              /* @__PURE__ */ (0, g.jsx)("div", {
                className: "flex items-center justify-center text-2xl font-bold text-muted-foreground pt-6",
                children: ":"
              }),
              /* @__PURE__ */ (0, g.jsxs)("div", {
                className: "flex-1 flex flex-col",
                children: [/* @__PURE__ */ (0, g.jsx)("div", {
                  className: "text-xs font-normal text-muted-foreground text-center mb-2",
                  children: p ? "دقيقة" : "Min"
                }), /* @__PURE__ */ (0, g.jsx)("div", {
                  ref: se,
                  role: "listbox",
                  "aria-label": p ? "دقيقة" : "Minutes",
                  className: "h-[200px] overflow-y-auto scrollbar-thin scrollbar-thumb-border-tertiary scrollbar-track-transparent",
                  children: D.map((O) => {
                    const F = O === N, q = M(b, O);
                    return /* @__PURE__ */ (0, g.jsx)("button", {
                      type: "button",
                      role: "option",
                      "aria-selected": F,
                      disabled: q,
                      onClick: () => h(O),
                      className: j($t, "hover:bg-accent hover:text-accent-foreground", F && Se, q && "text-muted-foreground cursor-not-allowed hover:bg-transparent"),
                      children: O.toString().padStart(2, "0")
                    }, O);
                  })
                })]
              })
            ]
          })]
        }), /* @__PURE__ */ (0, g.jsxs)("div", {
          className: "flex gap-3 p-4 border-t border-border",
          children: [/* @__PURE__ */ (0, g.jsx)(pe, {
            variant: "secondary",
            className: "flex-1",
            onClick: P,
            children: p ? "إلغاء" : "Cancel"
          }), /* @__PURE__ */ (0, g.jsx)(pe, {
            variant: "primary",
            className: "flex-1",
            onClick: B,
            children: p ? "تطبيق" : "Apply"
          })]
        })]
      })
    })]
  });
}
function bt({ open: e, onOpenChange: t, disabled: n = !1, className: r, dir: o = "ltr", triggerLabel: a, month: s, onMonthChange: i, displayContent: l, onToday: c, onApply: f, onCancel: u, children: v }) {
  const m = o === "rtl", p = () => i((b) => new Date(b.getFullYear(), b.getMonth() - 1, 1)), w = () => i((b) => new Date(b.getFullYear(), b.getMonth() + 1, 1));
  return /* @__PURE__ */ (0, g.jsxs)(Be, {
    open: e,
    onOpenChange: t,
    children: [/* @__PURE__ */ (0, g.jsxs)(je, {
      "data-slot": "month-year-filter-trigger",
      disabled: n,
      className: j("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted text-sm font-medium transition-colors duration-200 ease-smooth motion-reduce:transition-none", "hover:bg-surface-1 focus-visible:outline-none", "focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-border", "text-foreground", n && "opacity-50 cursor-not-allowed", e && "ring-2 ring-offset-2 ring-border", r),
      children: [/* @__PURE__ */ (0, g.jsx)("span", {
        className: "px-0.5",
        children: a
      }), /* @__PURE__ */ (0, g.jsx)(lt, { className: "size-3.5 text-foreground" })]
    }), /* @__PURE__ */ (0, g.jsx)(Fe, {
      align: m ? "end" : "start",
      sideOffset: 8,
      className: "w-[328px] max-w-[calc(100vw-2rem)] p-0 rounded-xl border border-border shadow-xl",
      children: /* @__PURE__ */ (0, g.jsxs)("div", {
        className: "flex flex-col",
        dir: o,
        children: [/* @__PURE__ */ (0, g.jsxs)("div", {
          className: "px-6 py-5 flex flex-col gap-3",
          children: [
            /* @__PURE__ */ (0, g.jsxs)("div", {
              className: "flex items-center justify-between pb-1",
              children: [
                /* @__PURE__ */ (0, g.jsx)("button", {
                  type: "button",
                  onClick: p,
                  "aria-label": "Previous month",
                  className: "p-1.5 rounded-md hover:bg-muted text-muted-foreground transition-colors duration-200 ease-smooth motion-reduce:transition-none",
                  children: m ? /* @__PURE__ */ (0, g.jsx)(ot, { className: "size-5" }) : /* @__PURE__ */ (0, g.jsx)(rt, { className: "size-5" })
                }),
                /* @__PURE__ */ (0, g.jsxs)("div", {
                  className: "flex items-center gap-2",
                  children: [/* @__PURE__ */ (0, g.jsx)("span", {
                    className: "text-base font-semibold text-secondary-foreground",
                    children: U(s, "MMMM")
                  }), /* @__PURE__ */ (0, g.jsx)("span", {
                    className: "text-base font-semibold text-secondary-foreground",
                    children: U(s, "yyyy")
                  })]
                }),
                /* @__PURE__ */ (0, g.jsx)("button", {
                  type: "button",
                  onClick: w,
                  "aria-label": "Next month",
                  className: "p-1.5 rounded-md hover:bg-muted text-muted-foreground transition-colors duration-200 ease-smooth motion-reduce:transition-none",
                  children: m ? /* @__PURE__ */ (0, g.jsx)(rt, { className: "size-5" }) : /* @__PURE__ */ (0, g.jsx)(ot, { className: "size-5" })
                })
              ]
            }),
            /* @__PURE__ */ (0, g.jsxs)("div", {
              className: "flex items-start gap-3",
              children: [/* @__PURE__ */ (0, g.jsx)("div", {
                className: "flex h-10 w-full flex-1 rounded-lg border border-border bg-background px-3 py-2 text-base text-foreground shadow-sm",
                children: l
              }), /* @__PURE__ */ (0, g.jsx)(pe, {
                variant: "secondary",
                className: "shrink-0",
                onClick: c,
                children: "Today"
              })]
            }),
            v
          ]
        }), /* @__PURE__ */ (0, g.jsxs)("div", {
          className: "flex gap-3 p-4 border-t border-border",
          children: [/* @__PURE__ */ (0, g.jsx)(pe, {
            variant: "secondary",
            className: "flex-1",
            onClick: u,
            children: "Cancel"
          }), /* @__PURE__ */ (0, g.jsx)(pe, {
            appearance: "gradient",
            variant: "primary",
            className: "flex-1",
            onClick: f,
            children: "Apply"
          })]
        })]
      })
    })]
  });
}
bt.displayName = "DateFilterPopoverBase";
function cs({ value: e, onChange: t, placeholder: n = "Select date", disabled: r = !1, className: o, dateFormat: a = "d/M/yyyy", minDate: s, maxDate: i, disabledDates: l, dir: c = "ltr" }) {
  const [f, u] = d.useState(!1), [v, m] = d.useState(e || /* @__PURE__ */ new Date()), [p, w] = d.useState(e);
  d.useEffect(() => {
    f && (w(e), m(e || /* @__PURE__ */ new Date()));
  }, [f, e]);
  const b = Re(s, i, l);
  return /* @__PURE__ */ (0, g.jsx)(bt, {
    open: f,
    onOpenChange: u,
    disabled: r,
    className: o,
    dir: c,
    triggerLabel: e ? U(e, a) : n,
    month: v,
    onMonthChange: m,
    displayContent: p ? U(p, a) : /* @__PURE__ */ (0, g.jsx)("span", {
      className: "text-muted-foreground",
      children: "Select date"
    }),
    onToday: () => {
      const N = /* @__PURE__ */ new Date();
      w(N), m(N);
    },
    onApply: () => {
      t?.(p), u(!1);
    },
    onCancel: () => {
      w(e), u(!1);
    },
    children: /* @__PURE__ */ (0, g.jsx)($e, {
      mode: "single",
      selected: p,
      onSelect: w,
      month: v,
      onMonthChange: m,
      disabled: b,
      showOutsideDays: !0,
      weekStartsOn: 1,
      dir: c,
      className: "p-0",
      classNames: xn,
      formatters: qe,
      components: Nn
    })
  });
}
function us({ value: e, onChange: t, placeholder: n = "Select dates", disabled: r = !1, className: o, dateFormat: a = "d/M/yyyy", minDate: s, maxDate: i, disabledDates: l, dir: c = "ltr" }) {
  const [f, u] = d.useState(!1), [v, m] = d.useState(e?.from || /* @__PURE__ */ new Date()), [p, w] = d.useState(e);
  d.useEffect(() => {
    f && (w(e), m(e?.from || /* @__PURE__ */ new Date()));
  }, [f, e]);
  const b = Re(s, i, l), N = () => e?.from ? e?.to ? `${U(e.from, a)} - ${U(e.to, a)}` : U(e.from, a) : n, k = () => p?.from ? p?.to ? `${U(p.from, a)} - ${U(p.to, a)}` : U(p.from, a) : "Select dates";
  return /* @__PURE__ */ (0, g.jsx)(bt, {
    open: f,
    onOpenChange: u,
    disabled: r,
    className: o,
    dir: c,
    triggerLabel: N(),
    month: v,
    onMonthChange: m,
    displayContent: p?.from ? k() : /* @__PURE__ */ (0, g.jsx)("span", {
      className: "text-muted-foreground",
      children: "Select dates"
    }),
    onToday: () => {
      const D = /* @__PURE__ */ new Date();
      w({
        from: D,
        to: D
      }), m(D);
    },
    onApply: () => {
      t?.(p), u(!1);
    },
    onCancel: () => {
      w(e), u(!1);
    },
    children: /* @__PURE__ */ (0, g.jsx)($e, {
      mode: "range",
      selected: p,
      onSelect: w,
      month: v,
      onMonthChange: m,
      disabled: b,
      showOutsideDays: !0,
      weekStartsOn: 1,
      dir: c,
      className: "p-0",
      classNames: xn,
      formatters: qe,
      components: Nn
    })
  });
}
Cn.displayName = "DatePicker";
is.displayName = "DateRangePicker";
ls.displayName = "TimePicker";
cs.displayName = "DateFilterButton";
us.displayName = "DateRangeFilterButton";
var ds = or();
function fs(e) {
  return { onChange: (t) => {
    e.dispatchEvent(new CustomEvent("change", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function hs(e) {
  const { _hostElement: t, ...n } = e, r = d.useMemo(() => t ? fs(t) : {}, [t]);
  return d.createElement(Cn, {
    ...n,
    ...r
  });
}
var Ce = {
  value: "string",
  placeholder: "string",
  disabled: "boolean",
  className: "string",
  dateFormat: "string",
  minDate: "string",
  maxDate: "string",
  disabledDates: "json",
  dir: "string"
}, Sn = class extends HTMLElement {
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
    this.appendChild(t), this._root = (0, ds.createRoot)(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, n) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(Ce).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const n = Ce[e] || "string";
    this._props[e] = ir(t, n), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), n = Ce[e] || "string";
    return Nt(this.getAttribute(t), n);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [n, r] of Object.entries(Ce)) if (n in this._props) e[n] = this._props[n];
    else {
      const o = n.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[n] = Nt(this.getAttribute(o), r);
    }
    const t = d.createElement(hs, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(Ce)) Object.defineProperty(Sn.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-date-picker") && customElements.define("hf-date-picker", Sn);
export {
  Sn as DatePickerWC,
  Sn as default
};

//# sourceMappingURL=hf-date-picker.js.map