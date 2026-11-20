var I = 365.2425, Q = Math.pow(10, 8) * 24 * 60 * 60 * 1e3, Jt = -Q, C = 6048e5, _ = 864e5, $t = 6e4, Ut = 36e5, j = 3600, E = j * 24, Kt = E * 7, A = E * I, R = A / 12, Zt = R * 3, W = /* @__PURE__ */ Symbol.for("constructDateFrom");
function g(t, e) {
  return typeof t == "function" ? t(e) : t && typeof t == "object" && W in t ? t[W](e) : t instanceof Date ? new t.constructor(e) : new Date(e);
}
function f(t, e) {
  return g(e || t, t);
}
var G = {};
function P() {
  return G;
}
function p(t, e) {
  const n = P(), r = e?.weekStartsOn ?? e?.locale?.options?.weekStartsOn ?? n.weekStartsOn ?? n.locale?.options?.weekStartsOn ?? 0, a = f(t, e?.in), i = a.getDay(), s = (i < r ? 7 : 0) + i - r;
  return a.setDate(a.getDate() - s), a.setHours(0, 0, 0, 0), a;
}
function M(t, e) {
  return p(t, {
    ...e,
    weekStartsOn: 1
  });
}
function q(t, e) {
  const n = f(t, e?.in), r = n.getFullYear(), a = g(n, 0);
  a.setFullYear(r + 1, 0, 4), a.setHours(0, 0, 0, 0);
  const i = M(a), s = g(n, 0);
  s.setFullYear(r, 0, 4), s.setHours(0, 0, 0, 0);
  const u = M(s);
  return n.getTime() >= i.getTime() ? r + 1 : n.getTime() >= u.getTime() ? r : r - 1;
}
function D(t) {
  const e = f(t), n = new Date(Date.UTC(e.getFullYear(), e.getMonth(), e.getDate(), e.getHours(), e.getMinutes(), e.getSeconds(), e.getMilliseconds()));
  return n.setUTCFullYear(e.getFullYear()), +t - +n;
}
function L(t, ...e) {
  const n = g.bind(null, t || e.find((r) => typeof r == "object"));
  return e.map(n);
}
function x(t, e) {
  const n = f(t, e?.in);
  return n.setHours(0, 0, 0, 0), n;
}
function V(t, e, n) {
  const [r, a] = L(n?.in, t, e), i = x(r), s = x(a), u = +i - D(i), h = +s - D(s);
  return Math.round((u - h) / _);
}
function X(t, e) {
  const n = q(t, e), r = g(e?.in || t, 0);
  return r.setFullYear(n, 0, 4), r.setHours(0, 0, 0, 0), M(r);
}
function B(t) {
  return t instanceof Date || typeof t == "object" && Object.prototype.toString.call(t) === "[object Date]";
}
function J(t) {
  return !(!B(t) && typeof t != "number" || isNaN(+f(t)));
}
function $(t, e) {
  const n = f(t, e?.in);
  return n.setFullYear(n.getFullYear(), 0, 1), n.setHours(0, 0, 0, 0), n;
}
var U = {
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
}, K = (t, e, n) => {
  let r;
  const a = U[t];
  return typeof a == "string" ? r = a : e === 1 ? r = a.one : r = a.other.replace("{{count}}", e.toString()), n?.addSuffix ? n.comparison && n.comparison > 0 ? "in " + r : r + " ago" : r;
};
function O(t) {
  return (e = {}) => {
    const n = e.width ? String(e.width) : t.defaultWidth;
    return t.formats[n] || t.formats[t.defaultWidth];
  };
}
var Z = {
  full: "EEEE, MMMM do, y",
  long: "MMMM do, y",
  medium: "MMM d, y",
  short: "MM/dd/yyyy"
}, z = {
  full: "h:mm:ss a zzzz",
  long: "h:mm:ss a z",
  medium: "h:mm:ss a",
  short: "h:mm a"
}, tt = {
  full: "{{date}} 'at' {{time}}",
  long: "{{date}} 'at' {{time}}",
  medium: "{{date}}, {{time}}",
  short: "{{date}}, {{time}}"
}, et = {
  date: O({
    formats: Z,
    defaultWidth: "full"
  }),
  time: O({
    formats: z,
    defaultWidth: "full"
  }),
  dateTime: O({
    formats: tt,
    defaultWidth: "full"
  })
}, nt = {
  lastWeek: "'last' eeee 'at' p",
  yesterday: "'yesterday at' p",
  today: "'today at' p",
  tomorrow: "'tomorrow at' p",
  nextWeek: "eeee 'at' p",
  other: "P"
}, rt = (t, e, n, r) => nt[t];
function b(t) {
  return (e, n) => {
    const r = n?.context ? String(n.context) : "standalone";
    let a;
    if (r === "formatting" && t.formattingValues) {
      const s = t.defaultFormattingWidth || t.defaultWidth, u = n?.width ? String(n.width) : s;
      a = t.formattingValues[u] || t.formattingValues[s];
    } else {
      const s = t.defaultWidth, u = n?.width ? String(n.width) : t.defaultWidth;
      a = t.values[u] || t.values[s];
    }
    const i = t.argumentCallback ? t.argumentCallback(e) : e;
    return a[i];
  };
}
var at = {
  narrow: ["B", "A"],
  abbreviated: ["BC", "AD"],
  wide: ["Before Christ", "Anno Domini"]
}, it = {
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
}, ot = {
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
}, st = {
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
}, ut = {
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
}, ct = {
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
}, dt = (t, e) => {
  const n = Number(t), r = n % 100;
  if (r > 20 || r < 10) switch (r % 10) {
    case 1:
      return n + "st";
    case 2:
      return n + "nd";
    case 3:
      return n + "rd";
  }
  return n + "th";
}, ht = {
  ordinalNumber: dt,
  era: b({
    values: at,
    defaultWidth: "wide"
  }),
  quarter: b({
    values: it,
    defaultWidth: "wide",
    argumentCallback: (t) => t - 1
  }),
  month: b({
    values: ot,
    defaultWidth: "wide"
  }),
  day: b({
    values: st,
    defaultWidth: "wide"
  }),
  dayPeriod: b({
    values: ut,
    defaultWidth: "wide",
    formattingValues: ct,
    defaultFormattingWidth: "wide"
  })
};
function v(t) {
  return (e, n = {}) => {
    const r = n.width, a = r && t.matchPatterns[r] || t.matchPatterns[t.defaultMatchWidth], i = e.match(a);
    if (!i) return null;
    const s = i[0], u = r && t.parsePatterns[r] || t.parsePatterns[t.defaultParseWidth], h = Array.isArray(u) ? mt(u, (c) => c.test(s)) : ft(u, (c) => c.test(s));
    let m;
    m = t.valueCallback ? t.valueCallback(h) : h, m = n.valueCallback ? n.valueCallback(m) : m;
    const d = e.slice(s.length);
    return {
      value: m,
      rest: d
    };
  };
}
function ft(t, e) {
  for (const n in t) if (Object.prototype.hasOwnProperty.call(t, n) && e(t[n])) return n;
}
function mt(t, e) {
  for (let n = 0; n < t.length; n++) if (e(t[n])) return n;
}
function lt(t) {
  return (e, n = {}) => {
    const r = e.match(t.matchPattern);
    if (!r) return null;
    const a = r[0], i = e.match(t.parsePattern);
    if (!i) return null;
    let s = t.valueCallback ? t.valueCallback(i[0]) : i[0];
    s = n.valueCallback ? n.valueCallback(s) : s;
    const u = e.slice(a.length);
    return {
      value: s,
      rest: u
    };
  };
}
var gt = /^(\d+)(th|st|nd|rd)?/i, wt = /\d+/i, yt = {
  narrow: /^(b|a)/i,
  abbreviated: /^(b\.?\s?c\.?|b\.?\s?c\.?\s?e\.?|a\.?\s?d\.?|c\.?\s?e\.?)/i,
  wide: /^(before christ|before common era|anno domini|common era)/i
}, bt = { any: [/^b/i, /^(a|c)/i] }, vt = {
  narrow: /^[1234]/i,
  abbreviated: /^q[1234]/i,
  wide: /^[1234](th|st|nd|rd)? quarter/i
}, pt = { any: [
  /1/i,
  /2/i,
  /3/i,
  /4/i
] }, Mt = {
  narrow: /^[jfmasond]/i,
  abbreviated: /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i,
  wide: /^(january|february|march|april|may|june|july|august|september|october|november|december)/i
}, Pt = {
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
}, kt = {
  narrow: /^[smtwf]/i,
  short: /^(su|mo|tu|we|th|fr|sa)/i,
  abbreviated: /^(sun|mon|tue|wed|thu|fri|sat)/i,
  wide: /^(sunday|monday|tuesday|wednesday|thursday|friday|saturday)/i
}, Ot = {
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
}, Wt = {
  narrow: /^(a|p|mi|n|(in the|at) (morning|afternoon|evening|night))/i,
  any: /^([ap]\.?\s?m\.?|midnight|noon|(in the|at) (morning|afternoon|evening|night))/i
}, Dt = { any: {
  am: /^a/i,
  pm: /^p/i,
  midnight: /^mi/i,
  noon: /^no/i,
  morning: /morning/i,
  afternoon: /afternoon/i,
  evening: /evening/i,
  night: /night/i
} }, xt = {
  ordinalNumber: lt({
    matchPattern: gt,
    parsePattern: wt,
    valueCallback: (t) => parseInt(t, 10)
  }),
  era: v({
    matchPatterns: yt,
    defaultMatchWidth: "wide",
    parsePatterns: bt,
    defaultParseWidth: "any"
  }),
  quarter: v({
    matchPatterns: vt,
    defaultMatchWidth: "wide",
    parsePatterns: pt,
    defaultParseWidth: "any",
    valueCallback: (t) => t + 1
  }),
  month: v({
    matchPatterns: Mt,
    defaultMatchWidth: "wide",
    parsePatterns: Pt,
    defaultParseWidth: "any"
  }),
  day: v({
    matchPatterns: kt,
    defaultMatchWidth: "wide",
    parsePatterns: Ot,
    defaultParseWidth: "any"
  }),
  dayPeriod: v({
    matchPatterns: Wt,
    defaultMatchWidth: "any",
    parsePatterns: Dt,
    defaultParseWidth: "any"
  })
}, St = {
  code: "en-US",
  formatDistance: K,
  formatLong: et,
  formatRelative: rt,
  localize: ht,
  match: xt,
  options: {
    weekStartsOn: 0,
    firstWeekContainsDate: 1
  }
};
function Yt(t, e) {
  const n = f(t, e?.in);
  return V(n, $(n)) + 1;
}
function Tt(t, e) {
  const n = f(t, e?.in), r = +M(n) - +X(n);
  return Math.round(r / C) + 1;
}
function N(t, e) {
  const n = f(t, e?.in), r = n.getFullYear(), a = P(), i = e?.firstWeekContainsDate ?? e?.locale?.options?.firstWeekContainsDate ?? a.firstWeekContainsDate ?? a.locale?.options?.firstWeekContainsDate ?? 1, s = g(e?.in || t, 0);
  s.setFullYear(r + 1, 0, i), s.setHours(0, 0, 0, 0);
  const u = p(s, e), h = g(e?.in || t, 0);
  h.setFullYear(r, 0, i), h.setHours(0, 0, 0, 0);
  const m = p(h, e);
  return +n >= +u ? r + 1 : +n >= +m ? r : r - 1;
}
function Ft(t, e) {
  const n = P(), r = e?.firstWeekContainsDate ?? e?.locale?.options?.firstWeekContainsDate ?? n.firstWeekContainsDate ?? n.locale?.options?.firstWeekContainsDate ?? 1, a = N(t, e), i = g(e?.in || t, 0);
  return i.setFullYear(a, 0, r), i.setHours(0, 0, 0, 0), p(i, e);
}
function Ct(t, e) {
  const n = f(t, e?.in), r = +p(n, e) - +Ft(n, e);
  return Math.round(r / C) + 1;
}
function o(t, e) {
  return (t < 0 ? "-" : "") + Math.abs(t).toString().padStart(e, "0");
}
var l = {
  y(t, e) {
    const n = t.getFullYear(), r = n > 0 ? n : 1 - n;
    return o(e === "yy" ? r % 100 : r, e.length);
  },
  M(t, e) {
    const n = t.getMonth();
    return e === "M" ? String(n + 1) : o(n + 1, 2);
  },
  d(t, e) {
    return o(t.getDate(), e.length);
  },
  a(t, e) {
    const n = t.getHours() / 12 >= 1 ? "pm" : "am";
    switch (e) {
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
  h(t, e) {
    return o(t.getHours() % 12 || 12, e.length);
  },
  H(t, e) {
    return o(t.getHours(), e.length);
  },
  m(t, e) {
    return o(t.getMinutes(), e.length);
  },
  s(t, e) {
    return o(t.getSeconds(), e.length);
  },
  S(t, e) {
    const n = e.length, r = t.getMilliseconds();
    return o(Math.trunc(r * Math.pow(10, n - 3)), e.length);
  }
}, y = {
  am: "am",
  pm: "pm",
  midnight: "midnight",
  noon: "noon",
  morning: "morning",
  afternoon: "afternoon",
  evening: "evening",
  night: "night"
}, S = {
  G: function(t, e, n) {
    const r = t.getFullYear() > 0 ? 1 : 0;
    switch (e) {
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
  y: function(t, e, n) {
    if (e === "yo") {
      const r = t.getFullYear(), a = r > 0 ? r : 1 - r;
      return n.ordinalNumber(a, { unit: "year" });
    }
    return l.y(t, e);
  },
  Y: function(t, e, n, r) {
    const a = N(t, r), i = a > 0 ? a : 1 - a;
    return e === "YY" ? o(i % 100, 2) : e === "Yo" ? n.ordinalNumber(i, { unit: "year" }) : o(i, e.length);
  },
  R: function(t, e) {
    return o(q(t), e.length);
  },
  u: function(t, e) {
    return o(t.getFullYear(), e.length);
  },
  Q: function(t, e, n) {
    const r = Math.ceil((t.getMonth() + 1) / 3);
    switch (e) {
      case "Q":
        return String(r);
      case "QQ":
        return o(r, 2);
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
  q: function(t, e, n) {
    const r = Math.ceil((t.getMonth() + 1) / 3);
    switch (e) {
      case "q":
        return String(r);
      case "qq":
        return o(r, 2);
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
  M: function(t, e, n) {
    const r = t.getMonth();
    switch (e) {
      case "M":
      case "MM":
        return l.M(t, e);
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
  L: function(t, e, n) {
    const r = t.getMonth();
    switch (e) {
      case "L":
        return String(r + 1);
      case "LL":
        return o(r + 1, 2);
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
  w: function(t, e, n, r) {
    const a = Ct(t, r);
    return e === "wo" ? n.ordinalNumber(a, { unit: "week" }) : o(a, e.length);
  },
  I: function(t, e, n) {
    const r = Tt(t);
    return e === "Io" ? n.ordinalNumber(r, { unit: "week" }) : o(r, e.length);
  },
  d: function(t, e, n) {
    return e === "do" ? n.ordinalNumber(t.getDate(), { unit: "date" }) : l.d(t, e);
  },
  D: function(t, e, n) {
    const r = Yt(t);
    return e === "Do" ? n.ordinalNumber(r, { unit: "dayOfYear" }) : o(r, e.length);
  },
  E: function(t, e, n) {
    const r = t.getDay();
    switch (e) {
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
  e: function(t, e, n, r) {
    const a = t.getDay(), i = (a - r.weekStartsOn + 8) % 7 || 7;
    switch (e) {
      case "e":
        return String(i);
      case "ee":
        return o(i, 2);
      case "eo":
        return n.ordinalNumber(i, { unit: "day" });
      case "eee":
        return n.day(a, {
          width: "abbreviated",
          context: "formatting"
        });
      case "eeeee":
        return n.day(a, {
          width: "narrow",
          context: "formatting"
        });
      case "eeeeee":
        return n.day(a, {
          width: "short",
          context: "formatting"
        });
      default:
        return n.day(a, {
          width: "wide",
          context: "formatting"
        });
    }
  },
  c: function(t, e, n, r) {
    const a = t.getDay(), i = (a - r.weekStartsOn + 8) % 7 || 7;
    switch (e) {
      case "c":
        return String(i);
      case "cc":
        return o(i, e.length);
      case "co":
        return n.ordinalNumber(i, { unit: "day" });
      case "ccc":
        return n.day(a, {
          width: "abbreviated",
          context: "standalone"
        });
      case "ccccc":
        return n.day(a, {
          width: "narrow",
          context: "standalone"
        });
      case "cccccc":
        return n.day(a, {
          width: "short",
          context: "standalone"
        });
      default:
        return n.day(a, {
          width: "wide",
          context: "standalone"
        });
    }
  },
  i: function(t, e, n) {
    const r = t.getDay(), a = r === 0 ? 7 : r;
    switch (e) {
      case "i":
        return String(a);
      case "ii":
        return o(a, e.length);
      case "io":
        return n.ordinalNumber(a, { unit: "day" });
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
  a: function(t, e, n) {
    const r = t.getHours() / 12 >= 1 ? "pm" : "am";
    switch (e) {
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
  b: function(t, e, n) {
    const r = t.getHours();
    let a;
    switch (r === 12 ? a = y.noon : r === 0 ? a = y.midnight : a = r / 12 >= 1 ? "pm" : "am", e) {
      case "b":
      case "bb":
        return n.dayPeriod(a, {
          width: "abbreviated",
          context: "formatting"
        });
      case "bbb":
        return n.dayPeriod(a, {
          width: "abbreviated",
          context: "formatting"
        }).toLowerCase();
      case "bbbbb":
        return n.dayPeriod(a, {
          width: "narrow",
          context: "formatting"
        });
      default:
        return n.dayPeriod(a, {
          width: "wide",
          context: "formatting"
        });
    }
  },
  B: function(t, e, n) {
    const r = t.getHours();
    let a;
    switch (r >= 17 ? a = y.evening : r >= 12 ? a = y.afternoon : r >= 4 ? a = y.morning : a = y.night, e) {
      case "B":
      case "BB":
      case "BBB":
        return n.dayPeriod(a, {
          width: "abbreviated",
          context: "formatting"
        });
      case "BBBBB":
        return n.dayPeriod(a, {
          width: "narrow",
          context: "formatting"
        });
      default:
        return n.dayPeriod(a, {
          width: "wide",
          context: "formatting"
        });
    }
  },
  h: function(t, e, n) {
    if (e === "ho") {
      let r = t.getHours() % 12;
      return r === 0 && (r = 12), n.ordinalNumber(r, { unit: "hour" });
    }
    return l.h(t, e);
  },
  H: function(t, e, n) {
    return e === "Ho" ? n.ordinalNumber(t.getHours(), { unit: "hour" }) : l.H(t, e);
  },
  K: function(t, e, n) {
    const r = t.getHours() % 12;
    return e === "Ko" ? n.ordinalNumber(r, { unit: "hour" }) : o(r, e.length);
  },
  k: function(t, e, n) {
    let r = t.getHours();
    return r === 0 && (r = 24), e === "ko" ? n.ordinalNumber(r, { unit: "hour" }) : o(r, e.length);
  },
  m: function(t, e, n) {
    return e === "mo" ? n.ordinalNumber(t.getMinutes(), { unit: "minute" }) : l.m(t, e);
  },
  s: function(t, e, n) {
    return e === "so" ? n.ordinalNumber(t.getSeconds(), { unit: "second" }) : l.s(t, e);
  },
  S: function(t, e) {
    return l.S(t, e);
  },
  X: function(t, e, n) {
    const r = t.getTimezoneOffset();
    if (r === 0) return "Z";
    switch (e) {
      case "X":
        return T(r);
      case "XXXX":
      case "XX":
        return w(r);
      default:
        return w(r, ":");
    }
  },
  x: function(t, e, n) {
    const r = t.getTimezoneOffset();
    switch (e) {
      case "x":
        return T(r);
      case "xxxx":
      case "xx":
        return w(r);
      default:
        return w(r, ":");
    }
  },
  O: function(t, e, n) {
    const r = t.getTimezoneOffset();
    switch (e) {
      case "O":
      case "OO":
      case "OOO":
        return "GMT" + Y(r, ":");
      default:
        return "GMT" + w(r, ":");
    }
  },
  z: function(t, e, n) {
    const r = t.getTimezoneOffset();
    switch (e) {
      case "z":
      case "zz":
      case "zzz":
        return "GMT" + Y(r, ":");
      default:
        return "GMT" + w(r, ":");
    }
  },
  t: function(t, e, n) {
    return o(Math.trunc(+t / 1e3), e.length);
  },
  T: function(t, e, n) {
    return o(+t, e.length);
  }
};
function Y(t, e = "") {
  const n = t > 0 ? "-" : "+", r = Math.abs(t), a = Math.trunc(r / 60), i = r % 60;
  return i === 0 ? n + String(a) : n + String(a) + e + o(i, 2);
}
function T(t, e) {
  return t % 60 === 0 ? (t > 0 ? "-" : "+") + o(Math.abs(t) / 60, 2) : w(t, e);
}
function w(t, e = "") {
  const n = t > 0 ? "-" : "+", r = Math.abs(t), a = o(Math.trunc(r / 60), 2), i = o(r % 60, 2);
  return n + a + e + i;
}
var F = (t, e) => {
  switch (t) {
    case "P":
      return e.date({ width: "short" });
    case "PP":
      return e.date({ width: "medium" });
    case "PPP":
      return e.date({ width: "long" });
    default:
      return e.date({ width: "full" });
  }
}, H = (t, e) => {
  switch (t) {
    case "p":
      return e.time({ width: "short" });
    case "pp":
      return e.time({ width: "medium" });
    case "ppp":
      return e.time({ width: "long" });
    default:
      return e.time({ width: "full" });
  }
}, Et = (t, e) => {
  const n = t.match(/(P+)(p+)?/) || [], r = n[1], a = n[2];
  if (!a) return F(t, e);
  let i;
  switch (r) {
    case "P":
      i = e.dateTime({ width: "short" });
      break;
    case "PP":
      i = e.dateTime({ width: "medium" });
      break;
    case "PPP":
      i = e.dateTime({ width: "long" });
      break;
    default:
      i = e.dateTime({ width: "full" });
      break;
  }
  return i.replace("{{date}}", F(r, e)).replace("{{time}}", H(a, e));
}, qt = {
  p: H,
  P: Et
}, Nt = /^D+$/, Ht = /^Y+$/, It = [
  "D",
  "DD",
  "YY",
  "YYYY"
];
function Qt(t) {
  return Nt.test(t);
}
function _t(t) {
  return Ht.test(t);
}
function jt(t, e, n) {
  const r = At(t, e, n);
  if (console.warn(r), It.includes(t)) throw new RangeError(r);
}
function At(t, e, n) {
  const r = t[0] === "Y" ? "years" : "days of the month";
  return `Use \`${t.toLowerCase()}\` instead of \`${t}\` (in \`${e}\`) for formatting ${r} to the input \`${n}\`; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md`;
}
var Rt = /[yYQqMLwIdDecihHKkms]o|(\w)\1*|''|'(''|[^'])+('|$)|./g, Gt = /P+p+|P+|p+|''|'(''|[^'])+('|$)|./g, Lt = /^'([^]*?)'?$/, Vt = /''/g, Xt = /[a-zA-Z]/;
function zt(t, e, n) {
  const r = P(), a = n?.locale ?? r.locale ?? St, i = n?.firstWeekContainsDate ?? n?.locale?.options?.firstWeekContainsDate ?? r.firstWeekContainsDate ?? r.locale?.options?.firstWeekContainsDate ?? 1, s = n?.weekStartsOn ?? n?.locale?.options?.weekStartsOn ?? r.weekStartsOn ?? r.locale?.options?.weekStartsOn ?? 0, u = f(t, n?.in);
  if (!J(u)) throw new RangeError("Invalid time value");
  let h = e.match(Gt).map((d) => {
    const c = d[0];
    if (c === "p" || c === "P") {
      const k = qt[c];
      return k(d, a.formatLong);
    }
    return d;
  }).join("").match(Rt).map((d) => {
    if (d === "''") return {
      isToken: !1,
      value: "'"
    };
    const c = d[0];
    if (c === "'") return {
      isToken: !1,
      value: Bt(d)
    };
    if (S[c]) return {
      isToken: !0,
      value: d
    };
    if (c.match(Xt)) throw new RangeError("Format string contains an unescaped latin alphabet character `" + c + "`");
    return {
      isToken: !1,
      value: d
    };
  });
  a.localize.preprocessor && (h = a.localize.preprocessor(u, h));
  const m = {
    firstWeekContainsDate: i,
    weekStartsOn: s,
    locale: a
  };
  return h.map((d) => {
    if (!d.isToken) return d.value;
    const c = d.value;
    (!n?.useAdditionalWeekYearTokens && _t(c) || !n?.useAdditionalDayOfYearTokens && Qt(c)) && jt(c, e, String(t));
    const k = S[c[0]];
    return k(u, c, a.localize, m);
  }).join("");
}
function Bt(t) {
  const e = t.match(Lt);
  return e ? e[1].replace(Vt, "'") : t;
}
export {
  L as a,
  f as c,
  $t as d,
  x as i,
  g as l,
  Ct as n,
  p as o,
  V as r,
  P as s,
  zt as t,
  Ut as u
};

//# sourceMappingURL=format.js.map