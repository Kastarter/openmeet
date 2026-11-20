import { t as ze } from "./arrow-left.js";
import { t as Ee } from "./arrow-right.js";
import { a as tt, c as rt, i as at, n as st, o as nt, r as it, s as Ae, t as ot } from "./date-helpers.js";
import { t as Ie } from "./Button.js";
import { c as lt, f as N, s as Se } from "./_shared.js";
import { t as dt } from "./Badge.js";
import { c as Q, i as U, n as ct, o as ut, t as C } from "./format.js";
import { n as mt, r as ft, t as pt } from "./AvatarFallback.js";
import { t as Me } from "./scroll-area.js";
import { t as V } from "./proxy.js";
import * as f from "react";
import ce from "react";
import { createRoot as gt } from "react-dom/client";
import { Fragment as Ce, jsx as r, jsxs as l } from "react/jsx-runtime";
function ke(e, t) {
  return +Q(e) < +Q(t);
}
function ht(e, t, a) {
  const o = Q(e, a?.in);
  return o.setMinutes(t), o;
}
function xt(e, t, a) {
  const o = Q(e, a?.in);
  return o.setSeconds(t), o;
}
function Y({ className: e, size: t = "md", ...a }) {
  return /* @__PURE__ */ r(ft, {
    "data-slot": "avatar",
    "data-size": t,
    className: N("rounded-full after:rounded-full after:border-border group/avatar relative flex shrink-0 select-none after:absolute after:inset-0 after:border after:mix-blend-darken dark:after:mix-blend-lighten", "data-[size=xs]:size-6 data-[size=sm]:size-8 data-[size=md]:size-10 data-[size=lg]:size-12 data-[size=xl]:size-14 data-[size=2xl]:size-16", e),
    ...a
  });
}
function me({ className: e, ...t }) {
  return /* @__PURE__ */ r(mt, {
    "data-slot": "avatar-image",
    className: N("rounded-full aspect-square size-full object-cover", e),
    ...t
  });
}
function G({ className: e, ...t }) {
  return /* @__PURE__ */ r(pt, {
    "data-slot": "avatar-fallback",
    className: N("bg-muted text-muted-foreground rounded-full flex size-full items-center justify-center", "group-data-[size=xs]/avatar:text-[10px] group-data-[size=sm]/avatar:text-xs group-data-[size=md]/avatar:text-sm group-data-[size=lg]/avatar:text-base group-data-[size=xl]/avatar:text-lg group-data-[size=2xl]/avatar:text-xl", e),
    ...t
  });
}
function vt({ className: e, ...t }) {
  return /* @__PURE__ */ r("span", {
    "data-slot": "avatar-badge",
    className: N("bg-primary text-primary-foreground ring-background absolute end-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-blend-color ring-2 select-none", "group-data-[size=xs]/avatar:size-2 group-data-[size=xs]/avatar:[&>svg]:hidden", "group-data-[size=sm]/avatar:size-2.5 group-data-[size=sm]/avatar:[&>svg]:size-2", "group-data-[size=md]/avatar:size-3 group-data-[size=md]/avatar:[&>svg]:size-2", "group-data-[size=lg]/avatar:size-3.5 group-data-[size=lg]/avatar:[&>svg]:size-2.5", "group-data-[size=xl]/avatar:size-4 group-data-[size=xl]/avatar:[&>svg]:size-3", "group-data-[size=2xl]/avatar:size-5 group-data-[size=2xl]/avatar:[&>svg]:size-3.5", e),
    ...t
  });
}
function fe({ className: e, ...t }) {
  return /* @__PURE__ */ r("div", {
    "data-slot": "avatar-group",
    className: N("*:data-[slot=avatar]:ring-background group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2", e),
    ...t
  });
}
function bt({ className: e, ...t }) {
  return /* @__PURE__ */ r("div", {
    "data-slot": "avatar-group-count",
    className: N("bg-muted text-muted-foreground rounded-full ring-background relative flex shrink-0 items-center justify-center ring-2", "size-8 text-sm [&>svg]:size-4", "group-has-data-[size=xs]/avatar-group:size-6 group-has-data-[size=xs]/avatar-group:text-[10px] group-has-data-[size=xs]/avatar-group:[&>svg]:size-2.5", "group-has-data-[size=sm]/avatar-group:size-6 group-has-data-[size=sm]/avatar-group:text-xs group-has-data-[size=sm]/avatar-group:[&>svg]:size-3", "group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=lg]/avatar-group:text-base group-has-data-[size=lg]/avatar-group:[&>svg]:size-5", "group-has-data-[size=xl]/avatar-group:size-12 group-has-data-[size=xl]/avatar-group:text-lg group-has-data-[size=xl]/avatar-group:[&>svg]:size-6", "group-has-data-[size=2xl]/avatar-group:size-14 group-has-data-[size=2xl]/avatar-group:text-xl group-has-data-[size=2xl]/avatar-group:[&>svg]:size-7", e),
    ...t
  });
}
Y.displayName = "Avatar";
me.displayName = "AvatarImage";
G.displayName = "AvatarFallback";
vt.displayName = "AvatarBadge";
fe.displayName = "AvatarGroup";
bt.displayName = "AvatarGroupCount";
var ue = 15, P = ue * 6e4, yt = 60, Tt = 15, Nt = 200, ee = 5, He = 30;
function Le(e) {
  return Number.isFinite(e) && e >= 0 ? Math.floor(e) : ee;
}
function wt(e) {
  return e === 15 || e === 30 || e === 60 ? e : He;
}
var pe = {
  brand: "bg-primary",
  error: "bg-destructive",
  warning: "bg-warning",
  success: "bg-success",
  purple: "bg-purple-400 dark:bg-purple-500",
  blue: "bg-blue-400 dark:bg-blue-500",
  orange: "bg-orange-400 dark:bg-orange-500"
};
function Oe(e, t, a) {
  if (a)
    if (e.key === "ArrowUp" && !e.shiftKey)
      e.preventDefault(), a(t.id, /* @__PURE__ */ new Date(t.startTime.getTime() - P), /* @__PURE__ */ new Date(t.endTime.getTime() - P));
    else if (e.key === "ArrowDown" && !e.shiftKey)
      e.preventDefault(), a(t.id, new Date(t.startTime.getTime() + P), new Date(t.endTime.getTime() + P));
    else if (e.key === "ArrowUp" && e.shiftKey) {
      e.preventDefault();
      const o = /* @__PURE__ */ new Date(t.endTime.getTime() - P);
      o.getTime() - t.startTime.getTime() >= P && a(t.id, t.startTime, o);
    } else e.key === "ArrowDown" && e.shiftKey && (e.preventDefault(), a(t.id, t.startTime, new Date(t.endTime.getTime() + P)));
}
function le(e, t) {
  return ht(xt(e, 0), ot(e.getMinutes(), t));
}
function de(e, t, a) {
  const o = (t.getTime() - e.getTime()) / 6e4 * a;
  return Math.max(o, yt);
}
function je({ meetings: e, pixelsPerMinute: t, gridContainerRef: a, onDragEnd: o, snapInterval: p = Tt }) {
  const [d, h] = f.useState(null), _ = f.useRef(0), S = 40, z = 2, b = 12, g = f.useCallback((T, A, D) => {
    const y = e.find((H) => H.id === T);
    y && (_.current = a.current?.scrollTop ?? 0, h({
      meetingId: T,
      type: A,
      initialMouseY: D,
      initialStartTime: y.startTime,
      initialEndTime: y.endTime,
      currentStartTime: y.startTime,
      currentEndTime: y.endTime
    }));
  }, [e, a]);
  return f.useEffect(() => {
    if (!d) return;
    let T = null, A = 0;
    const D = () => {
      T !== null && (cancelAnimationFrame(T), T = null);
    }, y = (w) => {
      if (!a.current) return;
      const i = a.current, u = i.getBoundingClientRect(), m = w - u.top;
      let s = 0;
      if (m < S) {
        const c = S - m;
        s = -Math.min(b, z + c / S * b);
      } else if (m > u.height - S) {
        const c = m - (u.height - S);
        s = Math.min(b, z + c / S * b);
      }
      s !== 0 ? (i.scrollTop += s, T = requestAnimationFrame(() => y(A))) : D();
    }, H = (w) => {
      if (!d) return;
      A = w.clientY, T === null && y(w.clientY);
      const i = (a.current?.scrollTop ?? 0) - _.current, u = w.clientY - d.initialMouseY + i, m = Math.round(u / t);
      let s = new Date(d.initialStartTime), c = new Date(d.initialEndTime);
      if (d.type === "resize-start") {
        s = new Date(d.initialStartTime.getTime() + m * 6e4), s = le(s, p);
        const k = /* @__PURE__ */ new Date(d.initialEndTime.getTime() - ue * 6e4);
        s > k && (s = k);
      } else if (d.type === "resize-end") {
        c = new Date(d.initialEndTime.getTime() + m * 6e4), c = le(c, p);
        const k = new Date(d.initialStartTime.getTime() + ue * 6e4);
        c < k && (c = k);
      }
      if (d.type === "move") {
        s = new Date(d.initialStartTime.getTime() + m * 6e4), s = le(s, p);
        const k = d.initialEndTime.getTime() - d.initialStartTime.getTime();
        c = new Date(s.getTime() + k);
      }
      h((k) => k ? {
        ...k,
        currentStartTime: s,
        currentEndTime: c
      } : null);
    }, M = () => {
      d && (D(), o?.(d.meetingId, d.currentStartTime, d.currentEndTime), h(null));
    };
    return document.addEventListener("mousemove", H), document.addEventListener("mouseup", M), () => {
      document.removeEventListener("mousemove", H), document.removeEventListener("mouseup", M), D();
    };
  }, [
    d,
    t,
    o,
    a,
    p
  ]), {
    dragState: d,
    handleDragStart: g
  };
}
function zt({ date: e, isSelected: t, isDisabled: a, onClick: o }) {
  const p = C(e, "EEE"), d = C(e, "d"), h = it(e);
  return /* @__PURE__ */ l("button", {
    type: "button",
    onClick: o,
    disabled: a,
    "aria-label": C(e, "EEEE, MMMM d, yyyy"),
    className: N("flex flex-1 flex-col items-center gap-1.5 border-b border-e border-border bg-background p-2 last:border-e-0 transition-colors duration-200 ease-smooth motion-reduce:transition-none", !a && "hover:bg-muted cursor-pointer", a && "cursor-not-allowed opacity-50"),
    children: [/* @__PURE__ */ r("span", {
      className: N("text-xs font-medium", "text-text-quaternary"),
      children: p
    }), /* @__PURE__ */ r("div", {
      className: N("flex size-8 items-center justify-center rounded-full text-xs font-semibold transition-colors duration-200 ease-smooth motion-reduce:transition-none", t ? "bg-primary text-primary-foreground" : h ? "bg-primary/20 text-primary" : a ? "text-text-quaternary" : "text-secondary-foreground"),
      children: d
    })]
  });
}
function De({ meeting: e, variant: t = "list", onJoin: a, onClick: o, maxAttendees: p = ee }) {
  const d = pe[e.color || "brand"], h = C(e.startTime, "h:mm a"), _ = C(e.endTime, "h:mm a"), S = Le(p), z = e.attendees.slice(0, S), b = Math.max(0, e.attendees.length - S);
  return /* @__PURE__ */ r(Ce, { children: /* @__PURE__ */ r("div", {
    className: N("flex w-full min-w-0 sm:min-w-[320px] flex-col items-start rounded-xl border border-border bg-background py-4 ps-px pe-4 shadow-xs transition-all duration-200 ease-smooth motion-reduce:transition-none", o && "cursor-pointer hover:border-border hover:-translate-y-px hover:shadow-md motion-reduce:hover:translate-y-0"),
    onClick: o,
    onKeyDown: (g) => {
      o && (g.key === "Enter" || g.key === " ") && (g.preventDefault(), o());
    },
    role: o ? "button" : void 0,
    tabIndex: o ? 0 : void 0,
    children: /* @__PURE__ */ l("div", {
      className: "flex w-full items-start gap-3",
      children: [/* @__PURE__ */ r("div", { className: N("h-10 w-1.5 shrink-0 rounded-r-lg", d) }), /* @__PURE__ */ l("div", {
        className: "flex flex-1 flex-col gap-3",
        children: [/* @__PURE__ */ l("div", {
          className: "flex w-full items-start gap-3",
          children: [/* @__PURE__ */ l("div", {
            className: "flex shrink-0 flex-col gap-1.5 text-nowrap",
            children: [
              /* @__PURE__ */ r("span", {
                className: "text-lg font-semibold text-secondary-foreground",
                children: h
              }),
              /* @__PURE__ */ r("span", {
                className: "text-sm text-text-quaternary",
                children: _
              }),
              t === "next" && e.minutesUntil !== void 0 && /* @__PURE__ */ l("span", {
                className: "text-sm font-semibold text-destructive",
                children: [
                  "In ",
                  e.minutesUntil,
                  " mins"
                ]
              })
            ]
          }), /* @__PURE__ */ l("div", {
            className: "flex flex-1 flex-col gap-1.5",
            children: [
              /* @__PURE__ */ r("span", {
                className: "text-lg font-semibold text-secondary-foreground",
                children: e.title
              }),
              /* @__PURE__ */ l("span", {
                className: "text-sm text-secondary-foreground",
                children: ["Host: ", e.host]
              }),
              /* @__PURE__ */ l("div", {
                className: "flex items-center gap-1.5",
                children: [/* @__PURE__ */ r("span", {
                  className: "text-sm text-secondary-foreground",
                  children: "Attendees:"
                }), /* @__PURE__ */ l(fe, { children: [z.map((g) => /* @__PURE__ */ r(Y, {
                  size: "xs",
                  children: g.avatar ? /* @__PURE__ */ r(me, {
                    src: g.avatar,
                    alt: g.name
                  }) : /* @__PURE__ */ r(G, { children: g.name.split(" ").map((T) => T[0]).join("").toUpperCase().slice(0, 2) })
                }, g.id)), b > 0 && /* @__PURE__ */ r(Y, {
                  size: "xs",
                  children: /* @__PURE__ */ l(G, {
                    className: "text-[10px]",
                    children: ["+", b]
                  })
                })] })]
              })
            ]
          })]
        }), t === "next" && a && /* @__PURE__ */ r("div", {
          className: "flex justify-end",
          children: /* @__PURE__ */ r(Ie, {
            variant: "primary",
            size: "sm",
            onClick: (g) => {
              g.stopPropagation(), a();
            },
            children: "Join"
          })
        })]
      })]
    })
  }) });
}
function _e({ meeting: e, variant: t = "list", onJoin: a, onClick: o, maxAttendees: p = ee, onDragStart: d, isDragging: h = !1, currentStartTime: _, currentEndTime: S, height: z, animationOffset: b = 0, isSwapping: g = !1, onTimeAdjust: T }) {
  const A = pe[e.color || "brand"], D = _ ?? e.startTime, y = S ?? e.endTime, H = C(D, "h:mm a"), M = C(y, "h:mm a"), w = Le(p), i = e.attendees.slice(0, w), u = Math.max(0, e.attendees.length - w), m = (s, c) => {
    s.preventDefault(), s.stopPropagation(), d?.(e.id, c, s.clientY);
  };
  return /* @__PURE__ */ l(V.div, {
    className: N("relative flex w-full min-w-0 sm:min-w-[320px] flex-col items-start rounded-xl border border-border bg-background py-4 ps-px pe-4 shadow-xs transition-all duration-200 ease-smooth motion-reduce:transition-none", o && !h && "cursor-pointer hover:border-border hover:-translate-y-px hover:shadow-md motion-reduce:hover:translate-y-0", h && "ring-2 ring-primary ring-offset-2 z-10"),
    initial: !1,
    animate: {
      height: z || "auto",
      y: b
    },
    transition: {
      height: {
        type: "spring",
        stiffness: 300,
        damping: 30
      },
      y: g ? {
        type: "spring",
        stiffness: 300,
        damping: 30
      } : { duration: 0 }
    },
    style: { willChange: g ? "transform" : "auto" },
    onClick: o,
    onKeyDown: (s) => {
      o && (s.key === "Enter" || s.key === " ") && (s.preventDefault(), o()), Oe(s, e, T);
    },
    role: o ? "button" : void 0,
    tabIndex: o ? 0 : void 0,
    children: [
      /* @__PURE__ */ r(V.div, {
        className: "absolute left-0 right-0 top-0 z-20 flex h-8 cursor-ns-resize items-center justify-center rounded-t-xl",
        initial: !1,
        animate: { backgroundColor: h ? "var(--primary-alpha-10)" : "transparent" },
        transition: { duration: 0.15 },
        onMouseDown: (s) => m(s, "resize-start"),
        children: /* @__PURE__ */ r(V.div, {
          className: "flex gap-0.5",
          initial: {
            opacity: 0,
            scale: 0.8
          },
          animate: {
            opacity: h ? 1 : 0,
            scale: h ? 1 : 0.8
          },
          transition: { duration: 0.15 },
          children: /* @__PURE__ */ r("div", { className: "h-1 w-8 rounded-full bg-primary" })
        })
      }),
      /* @__PURE__ */ l("div", {
        className: "flex w-full items-start gap-3",
        children: [/* @__PURE__ */ r("div", { className: N("h-10 w-1.5 shrink-0 rounded-r-lg", A) }), /* @__PURE__ */ l("div", {
          className: "flex flex-1 flex-col gap-3",
          children: [/* @__PURE__ */ l("div", {
            className: "flex w-full items-start gap-3",
            children: [/* @__PURE__ */ l("div", {
              className: "flex shrink-0 cursor-grab flex-col gap-1.5 text-nowrap active:cursor-grabbing",
              onMouseDown: (s) => m(s, "move"),
              children: [
                /* @__PURE__ */ r("span", {
                  className: N("text-lg font-semibold text-secondary-foreground", h && "text-primary"),
                  children: H
                }),
                /* @__PURE__ */ r("span", {
                  className: N("text-sm text-text-quaternary", h && "text-primary"),
                  children: M
                }),
                t === "next" && e.minutesUntil !== void 0 && /* @__PURE__ */ l("span", {
                  className: "text-sm font-semibold text-destructive",
                  children: [
                    "In ",
                    e.minutesUntil,
                    " mins"
                  ]
                })
              ]
            }), /* @__PURE__ */ l("div", {
              className: "flex flex-1 cursor-grab flex-col gap-1.5 active:cursor-grabbing",
              onMouseDown: (s) => m(s, "move"),
              children: [
                /* @__PURE__ */ r("span", {
                  className: "text-lg font-semibold text-secondary-foreground",
                  children: e.title
                }),
                /* @__PURE__ */ l("span", {
                  className: "text-sm text-secondary-foreground",
                  children: ["Host: ", e.host]
                }),
                /* @__PURE__ */ l("div", {
                  className: "flex items-center gap-1.5",
                  children: [/* @__PURE__ */ r("span", {
                    className: "text-sm text-secondary-foreground",
                    children: "Attendees:"
                  }), /* @__PURE__ */ l(fe, { children: [i.map((s) => /* @__PURE__ */ r(Y, {
                    size: "xs",
                    children: s.avatar ? /* @__PURE__ */ r(me, {
                      src: s.avatar,
                      alt: s.name
                    }) : /* @__PURE__ */ r(G, { children: s.name.split(" ").map((c) => c[0]).join("").toUpperCase().slice(0, 2) })
                  }, s.id)), u > 0 && /* @__PURE__ */ r(Y, {
                    size: "xs",
                    children: /* @__PURE__ */ l(G, {
                      className: "text-[10px]",
                      children: ["+", u]
                    })
                  })] })]
                })
              ]
            })]
          }), t === "next" && a && /* @__PURE__ */ r("div", {
            className: "flex justify-end",
            children: /* @__PURE__ */ r(Ie, {
              variant: "primary",
              size: "sm",
              onClick: (s) => {
                s.stopPropagation(), a();
              },
              children: "Join"
            })
          })]
        })]
      }),
      /* @__PURE__ */ r(V.div, {
        className: "absolute bottom-0 left-0 right-0 z-20 flex h-8 cursor-ns-resize items-center justify-center rounded-b-xl",
        initial: !1,
        animate: { backgroundColor: h ? "var(--primary-alpha-10)" : "transparent" },
        transition: { duration: 0.15 },
        onMouseDown: (s) => m(s, "resize-end"),
        children: /* @__PURE__ */ r(V.div, {
          className: "flex gap-0.5",
          initial: {
            opacity: 0,
            scale: 0.8
          },
          animate: {
            opacity: h ? 1 : 0,
            scale: h ? 1 : 0.8
          },
          transition: { duration: 0.15 },
          children: /* @__PURE__ */ r("div", { className: "h-1 w-8 rounded-full bg-primary" })
        })
      })
    ]
  });
}
function Et({ meeting: e, gridStartHour: t, pixelsPerMinute: a, onClick: o, onDragStart: p, isDragging: d = !1, currentStartTime: h, currentEndTime: _, onTimeAdjust: S }) {
  const z = pe[e.color || "brand"], b = h ?? e.startTime, g = _ ?? e.endTime, T = b.getHours() * 60 + b.getMinutes(), A = g.getHours() * 60 + g.getMinutes(), D = (T - t * 60) * a, y = (A - T) * a, H = C(b, "h:mm a"), M = C(g, "h:mm a"), w = (i, u) => {
    i.preventDefault(), i.stopPropagation(), p?.(e.id, u, i.clientY);
  };
  return /* @__PURE__ */ r(Ce, { children: /* @__PURE__ */ l("div", {
    className: N("absolute inset-x-1 flex cursor-grab rounded-lg border border-border bg-background shadow-sm transition-all duration-200 ease-smooth motion-reduce:transition-none", d && "ring-2 ring-primary ring-offset-1 z-20 shadow-lg", o && !d && "hover:border-border"),
    style: {
      top: `${D}px`,
      height: `${y}px`,
      minHeight: "40px"
    },
    onClick: o,
    onKeyDown: (i) => {
      o && (i.key === "Enter" || i.key === " ") && (i.preventDefault(), o()), Oe(i, e, S);
    },
    role: o ? "button" : void 0,
    tabIndex: o ? 0 : void 0,
    children: [/* @__PURE__ */ r("div", { className: N("w-1 shrink-0 rounded-s-lg", z) }), /* @__PURE__ */ l("div", {
      className: "flex flex-1 flex-col overflow-hidden px-2 py-1",
      children: [
        /* @__PURE__ */ l("div", {
          className: "flex cursor-ns-resize items-center gap-1 text-[10px] text-muted-foreground hover:text-muted-foreground",
          onMouseDown: (i) => w(i, "resize-start"),
          children: [/* @__PURE__ */ r("span", { children: "≡" }), /* @__PURE__ */ r("span", {
            className: "font-medium text-secondary-foreground",
            children: H
          })]
        }),
        /* @__PURE__ */ l("div", {
          className: "flex flex-1 flex-col justify-center gap-0.5 overflow-hidden",
          onMouseDown: (i) => w(i, "move"),
          children: [/* @__PURE__ */ r("span", {
            className: "truncate text-xs font-semibold text-secondary-foreground",
            children: e.title
          }), /* @__PURE__ */ l("span", {
            className: "truncate text-[10px] text-muted-foreground",
            children: ["Host: ", e.host]
          })]
        }),
        /* @__PURE__ */ l("div", {
          className: "flex cursor-ns-resize items-center gap-1 text-[10px] text-muted-foreground hover:text-muted-foreground",
          onMouseDown: (i) => w(i, "resize-end"),
          children: [/* @__PURE__ */ r("span", { children: "≡" }), /* @__PURE__ */ r("span", {
            className: "font-medium text-secondary-foreground",
            children: M
          })]
        })
      ]
    })]
  }) });
}
function St({ weekDays: e, meetings: t, timeInterval: a, gridStartHour: o, gridEndHour: p, onMeetingClick: d, onMeetingTimeChange: h, onMeetingsChange: _, onTimeAdjust: S }) {
  const z = f.useRef(null), b = 60 / 60, { dragState: g, handleDragStart: T } = je({
    meetings: t,
    pixelsPerMinute: b,
    gridContainerRef: z,
    onDragEnd: f.useCallback((i, u, m) => {
      const s = t.find((c) => c.id === i);
      s && (h?.(s, u, m), _ && _(t.map((c) => c.id === i ? {
        ...c,
        startTime: u,
        endTime: m
      } : c)));
    }, [
      t,
      h,
      _
    ]),
    snapInterval: a
  }), A = e[0]?.getTime() ?? 0, D = f.useMemo(() => Ae(e[e.length - 1], 1).getTime(), [e]), y = f.useMemo(() => t.filter((i) => i.startTime.getTime() >= A && i.startTime.getTime() < D), [
    t,
    D,
    A
  ]), H = f.useMemo(() => {
    const i = /* @__PURE__ */ new Map();
    for (const u of e) i.set(U(u).getTime(), []);
    for (const u of y) {
      const m = U(u.startTime).getTime(), s = i.get(m);
      s && s.push(u);
    }
    return i;
  }, [e, y]), M = f.useMemo(() => {
    let i = o ?? 8, u = p ?? 18;
    if ((!o || !p) && y.length > 0) {
      const m = Math.min(...y.map((c) => c.startTime.getHours())), s = Math.max(...y.map((c) => c.endTime.getHours()));
      o || (i = Math.max(0, m - 1)), p || (u = Math.min(23, s + 1));
    }
    return {
      startHour: i,
      endHour: u
    };
  }, [
    y,
    o,
    p
  ]), w = f.useMemo(() => {
    const i = [], u = /* @__PURE__ */ new Date();
    u.setHours(M.startHour, 0, 0, 0);
    const m = (M.endHour - M.startHour + 1) * 60, s = Math.ceil(m / a);
    for (let c = 0; c < s; c++) {
      const k = new Date(u);
      k.setMinutes(u.getMinutes() + c * a), i.push(k);
    }
    return i;
  }, [M, a]);
  return f.useEffect(() => {
    if (z.current && y.length > 0 && y.length > 0) {
      const i = y.reduce((m, s) => m.startTime < s.startTime ? m : s).startTime.getHours(), u = (Math.max(0, i - 1) - M.startHour) * (b * 60);
      z.current.scrollTop = u;
    }
  }, [
    y,
    M.startHour,
    b
  ]), /* @__PURE__ */ l("div", {
    ref: z,
    className: "relative flex overflow-y-auto",
    style: { maxHeight: "min(600px, 70vh)" },
    children: [/* @__PURE__ */ r("div", {
      className: "sticky start-0 z-10 flex shrink-0 flex-col border-e border-border bg-background",
      children: w.map((i) => {
        const u = i.getMinutes() === 0;
        return /* @__PURE__ */ r("div", {
          className: "relative flex items-start justify-end pe-2 text-xs text-text-quaternary",
          style: { height: `${a * b}px` },
          children: u && /* @__PURE__ */ r("span", {
            className: "absolute -top-2",
            children: C(i, "h a")
          })
        }, i.toISOString());
      })
    }), /* @__PURE__ */ r("div", {
      className: "relative flex flex-1",
      children: e.map((i) => {
        const u = H.get(U(i).getTime()) ?? [];
        return /* @__PURE__ */ l("div", {
          className: "relative flex-1 border-e border-border last:border-e-0",
          children: [w.map((m, s) => /* @__PURE__ */ r("div", {
            className: "border-b border-border",
            style: { height: `${a * b}px` }
          }, s)), u.map((m) => {
            const s = g?.meetingId === m.id;
            return /* @__PURE__ */ r(Et, {
              meeting: m,
              gridStartHour: M.startHour,
              pixelsPerMinute: b,
              onClick: d ? () => d(m) : void 0,
              onDragStart: T,
              isDragging: s,
              currentStartTime: s ? g.currentStartTime : void 0,
              currentEndTime: s ? g.currentEndTime : void 0,
              onTimeAdjust: S
            }, m.id);
          })]
        }, i.toISOString());
      })
    })]
  });
}
function Mt({ viewMode: e, onChange: t, isTouchOnly: a }) {
  return a ? null : /* @__PURE__ */ l("div", {
    role: "tablist",
    className: "flex items-center gap-0.5 rounded-lg border border-border bg-background p-0.5",
    children: [
      /* @__PURE__ */ r("button", {
        type: "button",
        role: "tab",
        "aria-selected": e === "list",
        onClick: () => t("list"),
        className: N("rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-200 ease-smooth motion-reduce:transition-none", e === "list" ? "bg-accent text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"),
        children: "List"
      }),
      /* @__PURE__ */ r("button", {
        type: "button",
        role: "tab",
        "aria-selected": e === "list-edit",
        onClick: () => t("list-edit"),
        className: N("rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-200 ease-smooth motion-reduce:transition-none", e === "list-edit" ? "bg-accent text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"),
        children: "Edit"
      }),
      /* @__PURE__ */ r("button", {
        type: "button",
        role: "tab",
        "aria-selected": e === "grid",
        onClick: () => t("grid"),
        className: N("rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-200 ease-smooth motion-reduce:transition-none", e === "grid" ? "bg-accent text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"),
        children: "Grid"
      })
    ]
  });
}
function Re({ value: e, onChange: t, minDate: a, maxDate: o, meetings: p = [], onMeetingClick: d, onJoinMeeting: h, className: _, dir: S = "ltr", weekStartsOn: z = 1, maxAttendees: b = ee, showNextMeeting: g = !0, showAllMeetings: T = !0, viewMode: A, onViewModeChange: D, timeInterval: y = He, gridStartHour: H, gridEndHour: M, listEditPixelsPerMinute: w = 2, onMeetingTimeChange: i, onMeetingsChange: u, showViewModeToggle: m = !1 }) {
  const s = e !== void 0, [c, k] = f.useState(e ?? /* @__PURE__ */ new Date()), ge = S === "rtl", Fe = wt(y);
  f.useEffect(() => {
    e !== void 0 && k(e);
  }, [e]);
  const B = f.useCallback((n) => {
    s || k(n), t?.(n);
  }, [s, t]), he = f.useRef(null), [te, We] = f.useState(!1);
  f.useEffect(() => {
    const n = he.current?.ownerDocument.defaultView;
    n && We(!n.matchMedia("(pointer: fine)").matches);
  }, []);
  const [Ue, Be] = f.useState("list"), F = A ?? Ue, qe = f.useCallback((n) => {
    te && (n === "grid" || n === "list-edit") || (Be(n), D?.(n));
  }, [te, D]), xe = f.useRef(null), Ve = 1, K = f.useCallback((n, v, L) => {
    const J = p.find((j) => j.id === n);
    J && (i?.(J, v, L), u && u(p.map((j) => j.id === n ? {
      ...j,
      startTime: v,
      endTime: L
    } : j)));
  }, [
    p,
    i,
    u
  ]), { dragState: x, handleDragStart: ve } = je({
    meetings: p,
    pixelsPerMinute: Ve,
    gridContainerRef: xe,
    onDragEnd: K
  }), [X, re] = f.useState(() => ({
    offsets: /* @__PURE__ */ new Map(),
    swappingIds: /* @__PURE__ */ new Set()
  })), ae = f.useRef([]), se = f.useCallback((n) => {
    const v = U(n);
    return !!(a && ke(v, U(a)) || o && ke(U(o), v));
  }, [a, o]), $e = f.useCallback((n) => {
    se(n) || B(n);
  }, [se, B]), { weekStart: q, weekEnd: ne, weekNumber: Ye } = f.useMemo(() => ({
    weekStart: ut(c, { weekStartsOn: z }),
    weekEnd: at(c, { weekStartsOn: z }),
    weekNumber: ct(c, { weekStartsOn: z })
  }), [c, z]), be = f.useMemo(() => Array.from({ length: 7 }, (n, v) => Ae(q, v)), [q]), E = f.useMemo(() => {
    const n = /* @__PURE__ */ new Date();
    return p.filter((v) => v.startTime > n).sort((v, L) => v.startTime.getTime() - L.startTime.getTime())[0];
  }, [p]), W = f.useMemo(() => p.filter((n) => n.startTime >= q && n.startTime <= ne).sort((n, v) => n.startTime.getTime() - v.startTime.getTime()), [
    p,
    q,
    ne
  ]), O = f.useMemo(() => {
    if (!x) return W;
    const n = (v) => v.id === x.meetingId ? x.currentStartTime : v.startTime;
    return W.toSorted((v, L) => n(v).getTime() - n(L).getTime());
  }, [W, x]), Z = F === "list-edit" && x !== null;
  f.useEffect(() => {
    let n, v;
    if (!x || F !== "list-edit")
      return v = requestAnimationFrame(() => {
        re({
          offsets: /* @__PURE__ */ new Map(),
          swappingIds: /* @__PURE__ */ new Set()
        });
      }), ae.current = O.map((I) => I.id), () => {
        v !== void 0 && cancelAnimationFrame(v);
      };
    const L = O.map((I) => I.id), J = ae.current, j = new Map(J.map((I, R) => [I, R])), ye = new Map(O.map((I) => [I.id, I])), Te = x.meetingId, ie = /* @__PURE__ */ new Map(), Ne = /* @__PURE__ */ new Set();
    for (let I = 0; I < L.length; I++) {
      const R = L[I];
      if (R === Te) continue;
      const oe = j.get(R) ?? -1, we = I;
      if (oe !== -1 && oe !== we) {
        const Ze = ye.get(R), Je = ye.get(Te);
        if (Ze && Je) {
          const Qe = de(x.currentStartTime, x.currentEndTime, w), et = oe < we ? -1 : 1;
          ie.set(R, et * (Qe + 16)), Ne.add(R);
        }
      }
    }
    return ie.size > 0 && (v = requestAnimationFrame(() => {
      re({
        offsets: ie,
        swappingIds: Ne
      });
    }), n = setTimeout(() => {
      re({
        offsets: /* @__PURE__ */ new Map(),
        swappingIds: /* @__PURE__ */ new Set()
      });
    }, Nt)), ae.current = L, () => {
      v !== void 0 && cancelAnimationFrame(v), n && clearTimeout(n);
    };
  }, [
    O,
    x,
    F,
    w
  ]);
  const Ge = () => {
    B(st(c, 1));
  }, Ke = () => {
    B(nt(c, 1));
  }, Xe = () => {
    B(/* @__PURE__ */ new Date());
  };
  return /* @__PURE__ */ l("div", {
    ref: he,
    "data-slot": "week-calendar",
    className: N("isolate flex flex-col border border-border bg-background shadow-xs", _),
    dir: S,
    children: [
      /* @__PURE__ */ l("div", {
        "data-slot": "week-calendar-header",
        className: "flex flex-col gap-5 border-b border-border px-4 py-5",
        children: [/* @__PURE__ */ l("div", {
          className: "flex flex-col gap-0.5",
          children: [/* @__PURE__ */ l("div", {
            className: "flex items-center gap-2",
            children: [/* @__PURE__ */ r("span", {
              className: "text-lg font-semibold text-foreground",
              children: C(c, "MMMM yyyy")
            }), /* @__PURE__ */ l(dt, {
              variant: "outline",
              shape: "rounded",
              color: "secondary",
              size: "xs",
              children: ["Week ", Ye]
            })]
          }), /* @__PURE__ */ l("span", {
            className: "text-sm text-muted-foreground",
            children: [
              C(q, "MMM d, yyyy"),
              " –",
              " ",
              C(ne, "MMM d, yyyy")
            ]
          })]
        }), /* @__PURE__ */ l("div", {
          "data-slot": "week-calendar-navigation",
          className: "flex w-full overflow-hidden rounded-lg border border-border shadow-xs",
          children: [
            /* @__PURE__ */ r("button", {
              type: "button",
              onClick: Ge,
              className: "flex items-center justify-center border-e border-border bg-background px-3 py-2 hover:bg-muted transition-colors duration-200 ease-smooth motion-reduce:transition-none",
              "aria-label": "Previous week",
              children: ge ? /* @__PURE__ */ r(Ee, { className: "size-5 text-secondary-foreground" }) : /* @__PURE__ */ r(ze, { className: "size-5 text-secondary-foreground" })
            }),
            /* @__PURE__ */ r("button", {
              type: "button",
              onClick: Xe,
              className: "flex flex-1 items-center justify-center border-e border-border bg-background px-4 py-2 text-sm font-semibold text-secondary-foreground hover:bg-muted transition-colors duration-200 ease-smooth motion-reduce:transition-none",
              children: "Today"
            }),
            /* @__PURE__ */ r("button", {
              type: "button",
              onClick: Ke,
              className: "flex items-center justify-center bg-background px-3 py-2 hover:bg-muted transition-colors duration-200 ease-smooth motion-reduce:transition-none",
              "aria-label": "Next week",
              children: ge ? /* @__PURE__ */ r(ze, { className: "size-5 text-secondary-foreground" }) : /* @__PURE__ */ r(Ee, { className: "size-5 text-secondary-foreground" })
            })
          ]
        })]
      }),
      /* @__PURE__ */ l("div", {
        "data-slot": "week-calendar-days",
        className: "relative flex shadow-sm",
        children: [be.map((n) => /* @__PURE__ */ r(zt, {
          date: n,
          isSelected: tt(n, c),
          isDisabled: se(n),
          onClick: () => $e(n)
        }, n.toISOString())), m && /* @__PURE__ */ r("div", {
          className: "absolute end-2 top-1/2 -translate-y-1/2",
          children: /* @__PURE__ */ r(Mt, {
            viewMode: F,
            onChange: qe,
            isTouchOnly: te
          })
        })]
      }),
      F === "grid" ? /* @__PURE__ */ r(St, {
        weekDays: be,
        meetings: p,
        timeInterval: Fe,
        gridStartHour: H,
        gridEndHour: M,
        onMeetingClick: d,
        onMeetingTimeChange: i,
        onMeetingsChange: u,
        onTimeAdjust: K
      }) : F === "list-edit" ? /* @__PURE__ */ r(Me, {
        "data-slot": "week-calendar-list-edit",
        className: "h-[min(600px,70vh)]",
        children: /* @__PURE__ */ l("div", {
          ref: xe,
          className: "flex flex-1 flex-col gap-8 px-6 py-4",
          children: [
            g && E && /* @__PURE__ */ l("div", {
              className: "flex flex-col gap-4",
              children: [/* @__PURE__ */ r("h3", {
                className: "text-lg font-semibold text-foreground",
                children: "Next Meeting"
              }), (() => {
                const n = de(x?.meetingId === E.id ? x.currentStartTime : E.startTime, x?.meetingId === E.id ? x.currentEndTime : E.endTime, w);
                return /* @__PURE__ */ r(_e, {
                  meeting: E,
                  variant: "next",
                  onJoin: h ? () => h(E) : void 0,
                  onClick: d ? () => d(E) : void 0,
                  maxAttendees: b,
                  onDragStart: ve,
                  isDragging: x?.meetingId === E.id,
                  currentStartTime: x?.meetingId === E.id ? x.currentStartTime : void 0,
                  currentEndTime: x?.meetingId === E.id ? x.currentEndTime : void 0,
                  height: n,
                  animationOffset: Z ? X.offsets.get(E.id) ?? 0 : 0,
                  isSwapping: Z && X.swappingIds.has(E.id),
                  onTimeAdjust: K
                });
              })()]
            }),
            T && O.length > 0 && /* @__PURE__ */ l("div", {
              className: "flex flex-col gap-4",
              children: [/* @__PURE__ */ r("h3", {
                className: "text-lg font-semibold text-foreground",
                children: "All Meetings"
              }), /* @__PURE__ */ r("div", {
                className: "flex flex-col gap-4",
                children: O.map((n) => {
                  const v = de(x?.meetingId === n.id ? x.currentStartTime : n.startTime, x?.meetingId === n.id ? x.currentEndTime : n.endTime, w);
                  return /* @__PURE__ */ r(_e, {
                    meeting: n,
                    variant: "list",
                    onClick: d ? () => d(n) : void 0,
                    maxAttendees: b,
                    onDragStart: ve,
                    isDragging: x?.meetingId === n.id,
                    currentStartTime: x?.meetingId === n.id ? x.currentStartTime : void 0,
                    currentEndTime: x?.meetingId === n.id ? x.currentEndTime : void 0,
                    height: v,
                    animationOffset: Z ? X.offsets.get(n.id) ?? 0 : 0,
                    isSwapping: Z && X.swappingIds.has(n.id),
                    onTimeAdjust: K
                  }, n.id);
                })
              })]
            }),
            (!g || !E) && (!T || O.length === 0) && /* @__PURE__ */ r("div", {
              className: "flex flex-1 items-center justify-center py-12",
              children: /* @__PURE__ */ r("span", {
                className: "text-sm text-text-quaternary",
                children: "No meetings scheduled"
              })
            })
          ]
        })
      }) : /* @__PURE__ */ r(Me, {
        "data-slot": "week-calendar-list",
        className: "h-[min(600px,70vh)]",
        children: /* @__PURE__ */ l("div", {
          className: "flex flex-1 flex-col gap-8 px-6 py-4",
          children: [
            g && E && /* @__PURE__ */ l("div", {
              className: "flex flex-col gap-4",
              children: [/* @__PURE__ */ r("h3", {
                className: "text-lg font-semibold text-foreground",
                children: "Next Meeting"
              }), /* @__PURE__ */ r(De, {
                meeting: E,
                variant: "next",
                onJoin: h ? () => h(E) : void 0,
                onClick: d ? () => d(E) : void 0,
                maxAttendees: b
              })]
            }),
            T && W.length > 0 && /* @__PURE__ */ l("div", {
              className: "flex flex-col gap-4",
              children: [/* @__PURE__ */ r("h3", {
                className: "text-lg font-semibold text-foreground",
                children: "All Meetings"
              }), /* @__PURE__ */ r("div", {
                className: "flex flex-col gap-4",
                children: W.map((n) => /* @__PURE__ */ r(De, {
                  meeting: n,
                  variant: "list",
                  onClick: d ? () => d(n) : void 0,
                  maxAttendees: b
                }, n.id))
              })]
            }),
            (!g || !E) && (!T || W.length === 0) && /* @__PURE__ */ l("div", {
              className: "flex flex-1 flex-col items-center justify-center gap-3 py-12 animate-in fade-in duration-300 motion-reduce:animate-none",
              children: [/* @__PURE__ */ r(rt, { className: "size-8 text-muted-foreground/50" }), /* @__PURE__ */ l("div", {
                className: "flex flex-col items-center gap-1",
                children: [/* @__PURE__ */ r("span", {
                  className: "text-sm font-medium text-secondary-foreground",
                  children: "Your schedule is clear"
                }), /* @__PURE__ */ r("span", {
                  className: "text-xs text-text-quaternary",
                  children: "No meetings for this week"
                })]
              })]
            })
          ]
        })
      })
    ]
  });
}
Re.displayName = "WeekCalendar";
function kt(e) {
  return {
    onChange: (t) => {
      e.dispatchEvent(new CustomEvent("change", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onMeetingClick: (t) => {
      e.dispatchEvent(new CustomEvent("meeting-click", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onJoinMeeting: (t) => {
      e.dispatchEvent(new CustomEvent("join-meeting", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onViewModeChange: (t) => {
      e.dispatchEvent(new CustomEvent("view-mode-change", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onMeetingTimeChange: (t) => {
      e.dispatchEvent(new CustomEvent("meeting-time-change", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    },
    onMeetingsChange: (t) => {
      e.dispatchEvent(new CustomEvent("meetings-change", {
        detail: t,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function Dt(e) {
  const { _hostElement: t, ...a } = e, o = ce.useMemo(() => t ? kt(t) : {}, [t]);
  return ce.createElement(Re, {
    ...a,
    ...o
  });
}
var $ = {
  value: "string",
  minDate: "string",
  maxDate: "string",
  meetings: "json",
  className: "string",
  dir: "string",
  weekStartsOn: "string",
  maxAttendees: "number",
  showNextMeeting: "boolean",
  showAllMeetings: "boolean",
  viewMode: "string",
  timeInterval: "string",
  gridStartHour: "number",
  gridEndHour: "number",
  listEditPixelsPerMinute: "number",
  showViewModeToggle: "boolean"
}, Pe = class extends HTMLElement {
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
    for (const a of Array.from(this.childNodes))
      a.nodeType === Node.TEXT_NODE && !a.textContent?.trim() || e.push(a);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((a) => this._childrenContainer.appendChild(a)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = gt(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, a) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys($).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const a = $[e] || "string";
    this._props[e] = lt(t, a), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), a = $[e] || "string";
    return Se(this.getAttribute(t), a);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [a, o] of Object.entries($)) if (a in this._props) e[a] = this._props[a];
    else {
      const p = a.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[a] = Se(this.getAttribute(p), o);
    }
    const t = ce.createElement(Dt, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys($)) Object.defineProperty(Pe.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-week-calendar") && customElements.define("hf-week-calendar", Pe);
export {
  Pe as WeekCalendarWC,
  Pe as default
};

//# sourceMappingURL=hf-week-calendar.js.map