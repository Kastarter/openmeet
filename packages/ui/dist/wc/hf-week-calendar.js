import { a as Je } from "./rolldown-runtime.js";
import { i as Qe, n as et, t as tt } from "./vendor/react.js";
import { t as je } from "./arrow-left.js";
import { t as Ne } from "./arrow-right.js";
import { a as rt, c as st, i as at, n as nt, o as it, r as ot, s as ke, t as lt } from "./date-helpers.js";
import { t as _e } from "./Button.js";
import { n as T } from "./utils.js";
import { t as dt } from "./Badge.js";
import { c as ct, s as we } from "./_shared.js";
import { c as J, i as W, n as ut, o as mt, t as A } from "./format.js";
import { n as xt, r as ft, t as pt } from "./AvatarFallback.js";
import { t as ze } from "./scroll-area.js";
import { t as B } from "./proxy.js";
function Ee(e, r) {
  return +J(e) < +J(r);
}
function gt(e, r, s) {
  const o = J(e, s?.in);
  return o.setMinutes(r), o;
}
function ht(e, r, s) {
  const o = J(e, s?.in);
  return o.setSeconds(r), o;
}
var t = tt();
function Y({ className: e, size: r = "md", ...s }) {
  return /* @__PURE__ */ (0, t.jsx)(ft, {
    "data-slot": "avatar",
    "data-size": r,
    className: T("rounded-full after:rounded-full after:border-border group/avatar relative flex shrink-0 select-none after:absolute after:inset-0 after:border after:mix-blend-darken dark:after:mix-blend-lighten", "data-[size=xs]:size-6 data-[size=sm]:size-8 data-[size=md]:size-10 data-[size=lg]:size-12 data-[size=xl]:size-14 data-[size=2xl]:size-16", e),
    ...s
  });
}
function ce({ className: e, ...r }) {
  return /* @__PURE__ */ (0, t.jsx)(xt, {
    "data-slot": "avatar-image",
    className: T("rounded-full aspect-square size-full object-cover", e),
    ...r
  });
}
function G({ className: e, ...r }) {
  return /* @__PURE__ */ (0, t.jsx)(pt, {
    "data-slot": "avatar-fallback",
    className: T("bg-muted text-muted-foreground rounded-full flex size-full items-center justify-center", "group-data-[size=xs]/avatar:text-[10px] group-data-[size=sm]/avatar:text-xs group-data-[size=md]/avatar:text-sm group-data-[size=lg]/avatar:text-base group-data-[size=xl]/avatar:text-lg group-data-[size=2xl]/avatar:text-xl", e),
    ...r
  });
}
function vt({ className: e, ...r }) {
  return /* @__PURE__ */ (0, t.jsx)("span", {
    "data-slot": "avatar-badge",
    className: T("bg-primary text-primary-foreground ring-background absolute end-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-blend-color ring-2 select-none", "group-data-[size=xs]/avatar:size-2 group-data-[size=xs]/avatar:[&>svg]:hidden", "group-data-[size=sm]/avatar:size-2.5 group-data-[size=sm]/avatar:[&>svg]:size-2", "group-data-[size=md]/avatar:size-3 group-data-[size=md]/avatar:[&>svg]:size-2", "group-data-[size=lg]/avatar:size-3.5 group-data-[size=lg]/avatar:[&>svg]:size-2.5", "group-data-[size=xl]/avatar:size-4 group-data-[size=xl]/avatar:[&>svg]:size-3", "group-data-[size=2xl]/avatar:size-5 group-data-[size=2xl]/avatar:[&>svg]:size-3.5", e),
    ...r
  });
}
function ue({ className: e, ...r }) {
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "avatar-group",
    className: T("*:data-[slot=avatar]:ring-background group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2", e),
    ...r
  });
}
function bt({ className: e, ...r }) {
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "avatar-group-count",
    className: T("bg-muted text-muted-foreground rounded-full ring-background relative flex shrink-0 items-center justify-center ring-2", "size-8 text-sm [&>svg]:size-4", "group-has-data-[size=xs]/avatar-group:size-6 group-has-data-[size=xs]/avatar-group:text-[10px] group-has-data-[size=xs]/avatar-group:[&>svg]:size-2.5", "group-has-data-[size=sm]/avatar-group:size-6 group-has-data-[size=sm]/avatar-group:text-xs group-has-data-[size=sm]/avatar-group:[&>svg]:size-3", "group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=lg]/avatar-group:text-base group-has-data-[size=lg]/avatar-group:[&>svg]:size-5", "group-has-data-[size=xl]/avatar-group:size-12 group-has-data-[size=xl]/avatar-group:text-lg group-has-data-[size=xl]/avatar-group:[&>svg]:size-6", "group-has-data-[size=2xl]/avatar-group:size-14 group-has-data-[size=2xl]/avatar-group:text-xl group-has-data-[size=2xl]/avatar-group:[&>svg]:size-7", e),
    ...r
  });
}
Y.displayName = "Avatar";
ce.displayName = "AvatarImage";
G.displayName = "AvatarFallback";
vt.displayName = "AvatarBadge";
ue.displayName = "AvatarGroup";
bt.displayName = "AvatarGroupCount";
var u = /* @__PURE__ */ Je(Qe(), 1), de = 15, R = de * 6e4, yt = 60, Tt = 15, jt = 200, Q = 5, De = 30;
function Ae(e) {
  return Number.isFinite(e) && e >= 0 ? Math.floor(e) : Q;
}
function Nt(e) {
  return e === 15 || e === 30 || e === 60 ? e : De;
}
var me = {
  brand: "bg-primary",
  error: "bg-destructive",
  warning: "bg-warning",
  success: "bg-success",
  purple: "bg-purple-400 dark:bg-purple-500",
  blue: "bg-blue-400 dark:bg-blue-500",
  orange: "bg-orange-400 dark:bg-orange-500"
};
function Ie(e, r, s) {
  if (s)
    if (e.key === "ArrowUp" && !e.shiftKey)
      e.preventDefault(), s(r.id, /* @__PURE__ */ new Date(r.startTime.getTime() - R), /* @__PURE__ */ new Date(r.endTime.getTime() - R));
    else if (e.key === "ArrowDown" && !e.shiftKey)
      e.preventDefault(), s(r.id, new Date(r.startTime.getTime() + R), new Date(r.endTime.getTime() + R));
    else if (e.key === "ArrowUp" && e.shiftKey) {
      e.preventDefault();
      const o = /* @__PURE__ */ new Date(r.endTime.getTime() - R);
      o.getTime() - r.startTime.getTime() >= R && s(r.id, r.startTime, o);
    } else e.key === "ArrowDown" && e.shiftKey && (e.preventDefault(), s(r.id, r.startTime, new Date(r.endTime.getTime() + R)));
}
function oe(e, r) {
  return gt(ht(e, 0), lt(e.getMinutes(), r));
}
function le(e, r, s) {
  const o = (r.getTime() - e.getTime()) / 6e4 * s;
  return Math.max(o, yt);
}
function Ce({ meetings: e, pixelsPerMinute: r, gridContainerRef: s, onDragEnd: o, snapInterval: x = Tt }) {
  const [l, p] = u.useState(null), k = u.useRef(0), z = 40, N = 2, v = 12, f = u.useCallback((y, _, M) => {
    const b = e.find((I) => I.id === y);
    b && (k.current = s.current?.scrollTop ?? 0, p({
      meetingId: y,
      type: _,
      initialMouseY: M,
      initialStartTime: b.startTime,
      initialEndTime: b.endTime,
      currentStartTime: b.startTime,
      currentEndTime: b.endTime
    }));
  }, [e, s]);
  return u.useEffect(() => {
    if (!l) return;
    let y = null, _ = 0;
    const M = () => {
      y !== null && (cancelAnimationFrame(y), y = null);
    }, b = (j) => {
      if (!s.current) return;
      const i = s.current, c = i.getBoundingClientRect(), m = j - c.top;
      let a = 0;
      if (m < z) {
        const d = z - m;
        a = -Math.min(v, N + d / z * v);
      } else if (m > c.height - z) {
        const d = m - (c.height - z);
        a = Math.min(v, N + d / z * v);
      }
      a !== 0 ? (i.scrollTop += a, y = requestAnimationFrame(() => b(_))) : M();
    }, I = (j) => {
      if (!l) return;
      _ = j.clientY, y === null && b(j.clientY);
      const i = (s.current?.scrollTop ?? 0) - k.current, c = j.clientY - l.initialMouseY + i, m = Math.round(c / r);
      let a = new Date(l.initialStartTime), d = new Date(l.initialEndTime);
      if (l.type === "resize-start") {
        a = new Date(l.initialStartTime.getTime() + m * 6e4), a = oe(a, x);
        const S = /* @__PURE__ */ new Date(l.initialEndTime.getTime() - de * 6e4);
        a > S && (a = S);
      } else if (l.type === "resize-end") {
        d = new Date(l.initialEndTime.getTime() + m * 6e4), d = oe(d, x);
        const S = new Date(l.initialStartTime.getTime() + de * 6e4);
        d < S && (d = S);
      }
      if (l.type === "move") {
        a = new Date(l.initialStartTime.getTime() + m * 6e4), a = oe(a, x);
        const S = l.initialEndTime.getTime() - l.initialStartTime.getTime();
        d = new Date(a.getTime() + S);
      }
      p((S) => S ? {
        ...S,
        currentStartTime: a,
        currentEndTime: d
      } : null);
    }, E = () => {
      l && (M(), o?.(l.meetingId, l.currentStartTime, l.currentEndTime), p(null));
    };
    return document.addEventListener("mousemove", I), document.addEventListener("mouseup", E), () => {
      document.removeEventListener("mousemove", I), document.removeEventListener("mouseup", E), M();
    };
  }, [
    l,
    r,
    o,
    s,
    x
  ]), {
    dragState: l,
    handleDragStart: f
  };
}
function wt({ date: e, isSelected: r, isDisabled: s, onClick: o }) {
  const x = A(e, "EEE"), l = A(e, "d"), p = ot(e);
  return /* @__PURE__ */ (0, t.jsxs)("button", {
    type: "button",
    onClick: o,
    disabled: s,
    "aria-label": A(e, "EEEE, MMMM d, yyyy"),
    className: T("flex flex-1 flex-col items-center gap-1.5 border-b border-e border-border bg-background p-2 last:border-e-0 transition-colors duration-200 ease-smooth motion-reduce:transition-none", !s && "hover:bg-muted cursor-pointer", s && "cursor-not-allowed opacity-50"),
    children: [/* @__PURE__ */ (0, t.jsx)("span", {
      className: T("text-xs font-medium", "text-text-quaternary"),
      children: x
    }), /* @__PURE__ */ (0, t.jsx)("div", {
      className: T("flex size-8 items-center justify-center rounded-full text-xs font-semibold transition-colors duration-200 ease-smooth motion-reduce:transition-none", r ? "bg-primary text-primary-foreground" : p ? "bg-primary/20 text-primary" : s ? "text-text-quaternary" : "text-secondary-foreground"),
      children: l
    })]
  });
}
function Se({ meeting: e, variant: r = "list", onJoin: s, onClick: o, maxAttendees: x = Q }) {
  const l = me[e.color || "brand"], p = A(e.startTime, "h:mm a"), k = A(e.endTime, "h:mm a"), z = Ae(x), N = e.attendees.slice(0, z), v = Math.max(0, e.attendees.length - z);
  return /* @__PURE__ */ (0, t.jsx)(t.Fragment, { children: /* @__PURE__ */ (0, t.jsx)("div", {
    className: T("flex w-full min-w-0 sm:min-w-[320px] flex-col items-start rounded-xl border border-border bg-background py-4 ps-px pe-4 shadow-xs transition-all duration-200 ease-smooth motion-reduce:transition-none", o && "cursor-pointer hover:border-border hover:-translate-y-px hover:shadow-md motion-reduce:hover:translate-y-0"),
    onClick: o,
    onKeyDown: (f) => {
      o && (f.key === "Enter" || f.key === " ") && (f.preventDefault(), o());
    },
    role: o ? "button" : void 0,
    tabIndex: o ? 0 : void 0,
    children: /* @__PURE__ */ (0, t.jsxs)("div", {
      className: "flex w-full items-start gap-3",
      children: [/* @__PURE__ */ (0, t.jsx)("div", { className: T("h-10 w-1.5 shrink-0 rounded-r-lg", l) }), /* @__PURE__ */ (0, t.jsxs)("div", {
        className: "flex flex-1 flex-col gap-3",
        children: [/* @__PURE__ */ (0, t.jsxs)("div", {
          className: "flex w-full items-start gap-3",
          children: [/* @__PURE__ */ (0, t.jsxs)("div", {
            className: "flex shrink-0 flex-col gap-1.5 text-nowrap",
            children: [
              /* @__PURE__ */ (0, t.jsx)("span", {
                className: "text-lg font-semibold text-secondary-foreground",
                children: p
              }),
              /* @__PURE__ */ (0, t.jsx)("span", {
                className: "text-sm text-text-quaternary",
                children: k
              }),
              r === "next" && e.minutesUntil !== void 0 && /* @__PURE__ */ (0, t.jsxs)("span", {
                className: "text-sm font-semibold text-destructive",
                children: [
                  "In ",
                  e.minutesUntil,
                  " mins"
                ]
              })
            ]
          }), /* @__PURE__ */ (0, t.jsxs)("div", {
            className: "flex flex-1 flex-col gap-1.5",
            children: [
              /* @__PURE__ */ (0, t.jsx)("span", {
                className: "text-lg font-semibold text-secondary-foreground",
                children: e.title
              }),
              /* @__PURE__ */ (0, t.jsxs)("span", {
                className: "text-sm text-secondary-foreground",
                children: ["Host: ", e.host]
              }),
              /* @__PURE__ */ (0, t.jsxs)("div", {
                className: "flex items-center gap-1.5",
                children: [/* @__PURE__ */ (0, t.jsx)("span", {
                  className: "text-sm text-secondary-foreground",
                  children: "Attendees:"
                }), /* @__PURE__ */ (0, t.jsxs)(ue, { children: [N.map((f) => /* @__PURE__ */ (0, t.jsx)(Y, {
                  size: "xs",
                  children: f.avatar ? /* @__PURE__ */ (0, t.jsx)(ce, {
                    src: f.avatar,
                    alt: f.name
                  }) : /* @__PURE__ */ (0, t.jsx)(G, { children: f.name.split(" ").map((y) => y[0]).join("").toUpperCase().slice(0, 2) })
                }, f.id)), v > 0 && /* @__PURE__ */ (0, t.jsx)(Y, {
                  size: "xs",
                  children: /* @__PURE__ */ (0, t.jsxs)(G, {
                    className: "text-[10px]",
                    children: ["+", v]
                  })
                })] })]
              })
            ]
          })]
        }), r === "next" && s && /* @__PURE__ */ (0, t.jsx)("div", {
          className: "flex justify-end",
          children: /* @__PURE__ */ (0, t.jsx)(_e, {
            variant: "primary",
            size: "sm",
            onClick: (f) => {
              f.stopPropagation(), s();
            },
            children: "Join"
          })
        })]
      })]
    })
  }) });
}
function Me({ meeting: e, variant: r = "list", onJoin: s, onClick: o, maxAttendees: x = Q, onDragStart: l, isDragging: p = !1, currentStartTime: k, currentEndTime: z, height: N, animationOffset: v = 0, isSwapping: f = !1, onTimeAdjust: y }) {
  const _ = me[e.color || "brand"], M = k ?? e.startTime, b = z ?? e.endTime, I = A(M, "h:mm a"), E = A(b, "h:mm a"), j = Ae(x), i = e.attendees.slice(0, j), c = Math.max(0, e.attendees.length - j), m = (a, d) => {
    a.preventDefault(), a.stopPropagation(), l?.(e.id, d, a.clientY);
  };
  return /* @__PURE__ */ (0, t.jsxs)(B.div, {
    className: T("relative flex w-full min-w-0 sm:min-w-[320px] flex-col items-start rounded-xl border border-border bg-background py-4 ps-px pe-4 shadow-xs transition-all duration-200 ease-smooth motion-reduce:transition-none", o && !p && "cursor-pointer hover:border-border hover:-translate-y-px hover:shadow-md motion-reduce:hover:translate-y-0", p && "ring-2 ring-primary ring-offset-2 z-10"),
    initial: !1,
    animate: {
      height: N || "auto",
      y: v
    },
    transition: {
      height: {
        type: "spring",
        stiffness: 300,
        damping: 30
      },
      y: f ? {
        type: "spring",
        stiffness: 300,
        damping: 30
      } : { duration: 0 }
    },
    style: { willChange: f ? "transform" : "auto" },
    onClick: o,
    onKeyDown: (a) => {
      o && (a.key === "Enter" || a.key === " ") && (a.preventDefault(), o()), Ie(a, e, y);
    },
    role: o ? "button" : void 0,
    tabIndex: o ? 0 : void 0,
    children: [
      /* @__PURE__ */ (0, t.jsx)(B.div, {
        className: "absolute left-0 right-0 top-0 z-20 flex h-8 cursor-ns-resize items-center justify-center rounded-t-xl",
        initial: !1,
        animate: { backgroundColor: p ? "var(--primary-alpha-10)" : "transparent" },
        transition: { duration: 0.15 },
        onMouseDown: (a) => m(a, "resize-start"),
        children: /* @__PURE__ */ (0, t.jsx)(B.div, {
          className: "flex gap-0.5",
          initial: {
            opacity: 0,
            scale: 0.8
          },
          animate: {
            opacity: p ? 1 : 0,
            scale: p ? 1 : 0.8
          },
          transition: { duration: 0.15 },
          children: /* @__PURE__ */ (0, t.jsx)("div", { className: "h-1 w-8 rounded-full bg-primary" })
        })
      }),
      /* @__PURE__ */ (0, t.jsxs)("div", {
        className: "flex w-full items-start gap-3",
        children: [/* @__PURE__ */ (0, t.jsx)("div", { className: T("h-10 w-1.5 shrink-0 rounded-r-lg", _) }), /* @__PURE__ */ (0, t.jsxs)("div", {
          className: "flex flex-1 flex-col gap-3",
          children: [/* @__PURE__ */ (0, t.jsxs)("div", {
            className: "flex w-full items-start gap-3",
            children: [/* @__PURE__ */ (0, t.jsxs)("div", {
              className: "flex shrink-0 cursor-grab flex-col gap-1.5 text-nowrap active:cursor-grabbing",
              onMouseDown: (a) => m(a, "move"),
              children: [
                /* @__PURE__ */ (0, t.jsx)("span", {
                  className: T("text-lg font-semibold text-secondary-foreground", p && "text-primary"),
                  children: I
                }),
                /* @__PURE__ */ (0, t.jsx)("span", {
                  className: T("text-sm text-text-quaternary", p && "text-primary"),
                  children: E
                }),
                r === "next" && e.minutesUntil !== void 0 && /* @__PURE__ */ (0, t.jsxs)("span", {
                  className: "text-sm font-semibold text-destructive",
                  children: [
                    "In ",
                    e.minutesUntil,
                    " mins"
                  ]
                })
              ]
            }), /* @__PURE__ */ (0, t.jsxs)("div", {
              className: "flex flex-1 cursor-grab flex-col gap-1.5 active:cursor-grabbing",
              onMouseDown: (a) => m(a, "move"),
              children: [
                /* @__PURE__ */ (0, t.jsx)("span", {
                  className: "text-lg font-semibold text-secondary-foreground",
                  children: e.title
                }),
                /* @__PURE__ */ (0, t.jsxs)("span", {
                  className: "text-sm text-secondary-foreground",
                  children: ["Host: ", e.host]
                }),
                /* @__PURE__ */ (0, t.jsxs)("div", {
                  className: "flex items-center gap-1.5",
                  children: [/* @__PURE__ */ (0, t.jsx)("span", {
                    className: "text-sm text-secondary-foreground",
                    children: "Attendees:"
                  }), /* @__PURE__ */ (0, t.jsxs)(ue, { children: [i.map((a) => /* @__PURE__ */ (0, t.jsx)(Y, {
                    size: "xs",
                    children: a.avatar ? /* @__PURE__ */ (0, t.jsx)(ce, {
                      src: a.avatar,
                      alt: a.name
                    }) : /* @__PURE__ */ (0, t.jsx)(G, { children: a.name.split(" ").map((d) => d[0]).join("").toUpperCase().slice(0, 2) })
                  }, a.id)), c > 0 && /* @__PURE__ */ (0, t.jsx)(Y, {
                    size: "xs",
                    children: /* @__PURE__ */ (0, t.jsxs)(G, {
                      className: "text-[10px]",
                      children: ["+", c]
                    })
                  })] })]
                })
              ]
            })]
          }), r === "next" && s && /* @__PURE__ */ (0, t.jsx)("div", {
            className: "flex justify-end",
            children: /* @__PURE__ */ (0, t.jsx)(_e, {
              variant: "primary",
              size: "sm",
              onClick: (a) => {
                a.stopPropagation(), s();
              },
              children: "Join"
            })
          })]
        })]
      }),
      /* @__PURE__ */ (0, t.jsx)(B.div, {
        className: "absolute bottom-0 left-0 right-0 z-20 flex h-8 cursor-ns-resize items-center justify-center rounded-b-xl",
        initial: !1,
        animate: { backgroundColor: p ? "var(--primary-alpha-10)" : "transparent" },
        transition: { duration: 0.15 },
        onMouseDown: (a) => m(a, "resize-end"),
        children: /* @__PURE__ */ (0, t.jsx)(B.div, {
          className: "flex gap-0.5",
          initial: {
            opacity: 0,
            scale: 0.8
          },
          animate: {
            opacity: p ? 1 : 0,
            scale: p ? 1 : 0.8
          },
          transition: { duration: 0.15 },
          children: /* @__PURE__ */ (0, t.jsx)("div", { className: "h-1 w-8 rounded-full bg-primary" })
        })
      })
    ]
  });
}
function zt({ meeting: e, gridStartHour: r, pixelsPerMinute: s, onClick: o, onDragStart: x, isDragging: l = !1, currentStartTime: p, currentEndTime: k, onTimeAdjust: z }) {
  const N = me[e.color || "brand"], v = p ?? e.startTime, f = k ?? e.endTime, y = v.getHours() * 60 + v.getMinutes(), _ = f.getHours() * 60 + f.getMinutes(), M = (y - r * 60) * s, b = (_ - y) * s, I = A(v, "h:mm a"), E = A(f, "h:mm a"), j = (i, c) => {
    i.preventDefault(), i.stopPropagation(), x?.(e.id, c, i.clientY);
  };
  return /* @__PURE__ */ (0, t.jsx)(t.Fragment, { children: /* @__PURE__ */ (0, t.jsxs)("div", {
    className: T("absolute inset-x-1 flex cursor-grab rounded-lg border border-border bg-background shadow-sm transition-all duration-200 ease-smooth motion-reduce:transition-none", l && "ring-2 ring-primary ring-offset-1 z-20 shadow-lg", o && !l && "hover:border-border"),
    style: {
      top: `${M}px`,
      height: `${b}px`,
      minHeight: "40px"
    },
    onClick: o,
    onKeyDown: (i) => {
      o && (i.key === "Enter" || i.key === " ") && (i.preventDefault(), o()), Ie(i, e, z);
    },
    role: o ? "button" : void 0,
    tabIndex: o ? 0 : void 0,
    children: [/* @__PURE__ */ (0, t.jsx)("div", { className: T("w-1 shrink-0 rounded-s-lg", N) }), /* @__PURE__ */ (0, t.jsxs)("div", {
      className: "flex flex-1 flex-col overflow-hidden px-2 py-1",
      children: [
        /* @__PURE__ */ (0, t.jsxs)("div", {
          className: "flex cursor-ns-resize items-center gap-1 text-[10px] text-muted-foreground hover:text-muted-foreground",
          onMouseDown: (i) => j(i, "resize-start"),
          children: [/* @__PURE__ */ (0, t.jsx)("span", { children: "≡" }), /* @__PURE__ */ (0, t.jsx)("span", {
            className: "font-medium text-secondary-foreground",
            children: I
          })]
        }),
        /* @__PURE__ */ (0, t.jsxs)("div", {
          className: "flex flex-1 flex-col justify-center gap-0.5 overflow-hidden",
          onMouseDown: (i) => j(i, "move"),
          children: [/* @__PURE__ */ (0, t.jsx)("span", {
            className: "truncate text-xs font-semibold text-secondary-foreground",
            children: e.title
          }), /* @__PURE__ */ (0, t.jsxs)("span", {
            className: "truncate text-[10px] text-muted-foreground",
            children: ["Host: ", e.host]
          })]
        }),
        /* @__PURE__ */ (0, t.jsxs)("div", {
          className: "flex cursor-ns-resize items-center gap-1 text-[10px] text-muted-foreground hover:text-muted-foreground",
          onMouseDown: (i) => j(i, "resize-end"),
          children: [/* @__PURE__ */ (0, t.jsx)("span", { children: "≡" }), /* @__PURE__ */ (0, t.jsx)("span", {
            className: "font-medium text-secondary-foreground",
            children: E
          })]
        })
      ]
    })]
  }) });
}
function Et({ weekDays: e, meetings: r, timeInterval: s, gridStartHour: o, gridEndHour: x, onMeetingClick: l, onMeetingTimeChange: p, onMeetingsChange: k, onTimeAdjust: z }) {
  const N = u.useRef(null), v = 60 / 60, { dragState: f, handleDragStart: y } = Ce({
    meetings: r,
    pixelsPerMinute: v,
    gridContainerRef: N,
    onDragEnd: u.useCallback((i, c, m) => {
      const a = r.find((d) => d.id === i);
      a && (p?.(a, c, m), k && k(r.map((d) => d.id === i ? {
        ...d,
        startTime: c,
        endTime: m
      } : d)));
    }, [
      r,
      p,
      k
    ]),
    snapInterval: s
  }), _ = e[0]?.getTime() ?? 0, M = u.useMemo(() => ke(e[e.length - 1], 1).getTime(), [e]), b = u.useMemo(() => r.filter((i) => i.startTime.getTime() >= _ && i.startTime.getTime() < M), [
    r,
    M,
    _
  ]), I = u.useMemo(() => {
    const i = /* @__PURE__ */ new Map();
    for (const c of e) i.set(W(c).getTime(), []);
    for (const c of b) {
      const m = W(c.startTime).getTime(), a = i.get(m);
      a && a.push(c);
    }
    return i;
  }, [e, b]), E = u.useMemo(() => {
    let i = o ?? 8, c = x ?? 18;
    if ((!o || !x) && b.length > 0) {
      const m = Math.min(...b.map((d) => d.startTime.getHours())), a = Math.max(...b.map((d) => d.endTime.getHours()));
      o || (i = Math.max(0, m - 1)), x || (c = Math.min(23, a + 1));
    }
    return {
      startHour: i,
      endHour: c
    };
  }, [
    b,
    o,
    x
  ]), j = u.useMemo(() => {
    const i = [], c = /* @__PURE__ */ new Date();
    c.setHours(E.startHour, 0, 0, 0);
    const m = (E.endHour - E.startHour + 1) * 60, a = Math.ceil(m / s);
    for (let d = 0; d < a; d++) {
      const S = new Date(c);
      S.setMinutes(c.getMinutes() + d * s), i.push(S);
    }
    return i;
  }, [E, s]);
  return u.useEffect(() => {
    if (N.current && b.length > 0 && b.length > 0) {
      const i = b.reduce((m, a) => m.startTime < a.startTime ? m : a).startTime.getHours(), c = (Math.max(0, i - 1) - E.startHour) * (v * 60);
      N.current.scrollTop = c;
    }
  }, [
    b,
    E.startHour,
    v
  ]), /* @__PURE__ */ (0, t.jsxs)("div", {
    ref: N,
    className: "relative flex overflow-y-auto",
    style: { maxHeight: "min(600px, 70vh)" },
    children: [/* @__PURE__ */ (0, t.jsx)("div", {
      className: "sticky start-0 z-10 flex shrink-0 flex-col border-e border-border bg-background",
      children: j.map((i) => {
        const c = i.getMinutes() === 0;
        return /* @__PURE__ */ (0, t.jsx)("div", {
          className: "relative flex items-start justify-end pe-2 text-xs text-text-quaternary",
          style: { height: `${s * v}px` },
          children: c && /* @__PURE__ */ (0, t.jsx)("span", {
            className: "absolute -top-2",
            children: A(i, "h a")
          })
        }, i.toISOString());
      })
    }), /* @__PURE__ */ (0, t.jsx)("div", {
      className: "relative flex flex-1",
      children: e.map((i) => {
        const c = I.get(W(i).getTime()) ?? [];
        return /* @__PURE__ */ (0, t.jsxs)("div", {
          className: "relative flex-1 border-e border-border last:border-e-0",
          children: [j.map((m, a) => /* @__PURE__ */ (0, t.jsx)("div", {
            className: "border-b border-border",
            style: { height: `${s * v}px` }
          }, a)), c.map((m) => {
            const a = f?.meetingId === m.id;
            return /* @__PURE__ */ (0, t.jsx)(zt, {
              meeting: m,
              gridStartHour: E.startHour,
              pixelsPerMinute: v,
              onClick: l ? () => l(m) : void 0,
              onDragStart: y,
              isDragging: a,
              currentStartTime: a ? f.currentStartTime : void 0,
              currentEndTime: a ? f.currentEndTime : void 0,
              onTimeAdjust: z
            }, m.id);
          })]
        }, i.toISOString());
      })
    })]
  });
}
function St({ viewMode: e, onChange: r, isTouchOnly: s }) {
  return s ? null : /* @__PURE__ */ (0, t.jsxs)("div", {
    role: "tablist",
    className: "flex items-center gap-0.5 rounded-lg border border-border bg-background p-0.5",
    children: [
      /* @__PURE__ */ (0, t.jsx)("button", {
        type: "button",
        role: "tab",
        "aria-selected": e === "list",
        onClick: () => r("list"),
        className: T("rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-200 ease-smooth motion-reduce:transition-none", e === "list" ? "bg-accent text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"),
        children: "List"
      }),
      /* @__PURE__ */ (0, t.jsx)("button", {
        type: "button",
        role: "tab",
        "aria-selected": e === "list-edit",
        onClick: () => r("list-edit"),
        className: T("rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-200 ease-smooth motion-reduce:transition-none", e === "list-edit" ? "bg-accent text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"),
        children: "Edit"
      }),
      /* @__PURE__ */ (0, t.jsx)("button", {
        type: "button",
        role: "tab",
        "aria-selected": e === "grid",
        onClick: () => r("grid"),
        className: T("rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-200 ease-smooth motion-reduce:transition-none", e === "grid" ? "bg-accent text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"),
        children: "Grid"
      })
    ]
  });
}
function He({ value: e, onChange: r, minDate: s, maxDate: o, meetings: x = [], onMeetingClick: l, onJoinMeeting: p, className: k, dir: z = "ltr", weekStartsOn: N = 1, maxAttendees: v = Q, showNextMeeting: f = !0, showAllMeetings: y = !0, viewMode: _, onViewModeChange: M, timeInterval: b = De, gridStartHour: I, gridEndHour: E, listEditPixelsPerMinute: j = 2, onMeetingTimeChange: i, onMeetingsChange: c, showViewModeToggle: m = !1 }) {
  const a = e !== void 0, [d, S] = u.useState(e ?? /* @__PURE__ */ new Date()), xe = z === "rtl", Oe = Nt(b);
  u.useEffect(() => {
    e !== void 0 && S(e);
  }, [e]);
  const q = u.useCallback((n) => {
    a || S(n), r?.(n);
  }, [a, r]), fe = u.useRef(null), [ee, Re] = u.useState(!1);
  u.useEffect(() => {
    const n = fe.current?.ownerDocument.defaultView;
    n && Re(!n.matchMedia("(pointer: fine)").matches);
  }, []);
  const [Pe, Fe] = u.useState("list"), P = _ ?? Pe, We = u.useCallback((n) => {
    ee && (n === "grid" || n === "list-edit") || (Fe(n), M?.(n));
  }, [ee, M]), pe = u.useRef(null), qe = 1, K = u.useCallback((n, h, C) => {
    const Z = x.find((L) => L.id === n);
    Z && (i?.(Z, h, C), c && c(x.map((L) => L.id === n ? {
      ...L,
      startTime: h,
      endTime: C
    } : L)));
  }, [
    x,
    i,
    c
  ]), { dragState: g, handleDragStart: ge } = Ce({
    meetings: x,
    pixelsPerMinute: qe,
    gridContainerRef: pe,
    onDragEnd: K
  }), [$, te] = u.useState(() => ({
    offsets: /* @__PURE__ */ new Map(),
    swappingIds: /* @__PURE__ */ new Set()
  })), re = u.useRef([]), se = u.useCallback((n) => {
    const h = W(n);
    return !!(s && Ee(h, W(s)) || o && Ee(W(o), h));
  }, [s, o]), Ue = u.useCallback((n) => {
    se(n) || q(n);
  }, [se, q]), { weekStart: U, weekEnd: ae, weekNumber: Be } = u.useMemo(() => ({
    weekStart: mt(d, { weekStartsOn: N }),
    weekEnd: at(d, { weekStartsOn: N }),
    weekNumber: ut(d, { weekStartsOn: N })
  }), [d, N]), he = u.useMemo(() => Array.from({ length: 7 }, (n, h) => ke(U, h)), [U]), w = u.useMemo(() => {
    const n = /* @__PURE__ */ new Date();
    return x.filter((h) => h.startTime > n).sort((h, C) => h.startTime.getTime() - C.startTime.getTime())[0];
  }, [x]), F = u.useMemo(() => x.filter((n) => n.startTime >= U && n.startTime <= ae).sort((n, h) => n.startTime.getTime() - h.startTime.getTime()), [
    x,
    U,
    ae
  ]), H = u.useMemo(() => {
    if (!g) return F;
    const n = (h) => h.id === g.meetingId ? g.currentStartTime : h.startTime;
    return F.toSorted((h, C) => n(h).getTime() - n(C).getTime());
  }, [F, g]), X = P === "list-edit" && g !== null;
  u.useEffect(() => {
    let n, h;
    if (!g || P !== "list-edit")
      return h = requestAnimationFrame(() => {
        te({
          offsets: /* @__PURE__ */ new Map(),
          swappingIds: /* @__PURE__ */ new Set()
        });
      }), re.current = H.map((D) => D.id), () => {
        h !== void 0 && cancelAnimationFrame(h);
      };
    const C = H.map((D) => D.id), Z = re.current, L = new Map(Z.map((D, O) => [D, O])), ve = new Map(H.map((D) => [D.id, D])), be = g.meetingId, ne = /* @__PURE__ */ new Map(), ye = /* @__PURE__ */ new Set();
    for (let D = 0; D < C.length; D++) {
      const O = C[D];
      if (O === be) continue;
      const ie = L.get(O) ?? -1, Te = D;
      if (ie !== -1 && ie !== Te) {
        const Ke = ve.get(O), $e = ve.get(be);
        if (Ke && $e) {
          const Xe = le(g.currentStartTime, g.currentEndTime, j), Ze = ie < Te ? -1 : 1;
          ne.set(O, Ze * (Xe + 16)), ye.add(O);
        }
      }
    }
    return ne.size > 0 && (h = requestAnimationFrame(() => {
      te({
        offsets: ne,
        swappingIds: ye
      });
    }), n = setTimeout(() => {
      te({
        offsets: /* @__PURE__ */ new Map(),
        swappingIds: /* @__PURE__ */ new Set()
      });
    }, jt)), re.current = C, () => {
      h !== void 0 && cancelAnimationFrame(h), n && clearTimeout(n);
    };
  }, [
    H,
    g,
    P,
    j
  ]);
  const Ve = () => {
    q(nt(d, 1));
  }, Ye = () => {
    q(it(d, 1));
  }, Ge = () => {
    q(/* @__PURE__ */ new Date());
  };
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    ref: fe,
    "data-slot": "week-calendar",
    className: T("isolate flex flex-col border border-border bg-background shadow-xs", k),
    dir: z,
    children: [
      /* @__PURE__ */ (0, t.jsxs)("div", {
        "data-slot": "week-calendar-header",
        className: "flex flex-col gap-5 border-b border-border px-4 py-5",
        children: [/* @__PURE__ */ (0, t.jsxs)("div", {
          className: "flex flex-col gap-0.5",
          children: [/* @__PURE__ */ (0, t.jsxs)("div", {
            className: "flex items-center gap-2",
            children: [/* @__PURE__ */ (0, t.jsx)("span", {
              className: "text-lg font-semibold text-foreground",
              children: A(d, "MMMM yyyy")
            }), /* @__PURE__ */ (0, t.jsxs)(dt, {
              variant: "outline",
              shape: "rounded",
              color: "secondary",
              size: "xs",
              children: ["Week ", Be]
            })]
          }), /* @__PURE__ */ (0, t.jsxs)("span", {
            className: "text-sm text-muted-foreground",
            children: [
              A(U, "MMM d, yyyy"),
              " –",
              " ",
              A(ae, "MMM d, yyyy")
            ]
          })]
        }), /* @__PURE__ */ (0, t.jsxs)("div", {
          "data-slot": "week-calendar-navigation",
          className: "flex w-full overflow-hidden rounded-lg border border-border shadow-xs",
          children: [
            /* @__PURE__ */ (0, t.jsx)("button", {
              type: "button",
              onClick: Ve,
              className: "flex items-center justify-center border-e border-border bg-background px-3 py-2 hover:bg-muted transition-colors duration-200 ease-smooth motion-reduce:transition-none",
              "aria-label": "Previous week",
              children: xe ? /* @__PURE__ */ (0, t.jsx)(Ne, { className: "size-5 text-secondary-foreground" }) : /* @__PURE__ */ (0, t.jsx)(je, { className: "size-5 text-secondary-foreground" })
            }),
            /* @__PURE__ */ (0, t.jsx)("button", {
              type: "button",
              onClick: Ge,
              className: "flex flex-1 items-center justify-center border-e border-border bg-background px-4 py-2 text-sm font-semibold text-secondary-foreground hover:bg-muted transition-colors duration-200 ease-smooth motion-reduce:transition-none",
              children: "Today"
            }),
            /* @__PURE__ */ (0, t.jsx)("button", {
              type: "button",
              onClick: Ye,
              className: "flex items-center justify-center bg-background px-3 py-2 hover:bg-muted transition-colors duration-200 ease-smooth motion-reduce:transition-none",
              "aria-label": "Next week",
              children: xe ? /* @__PURE__ */ (0, t.jsx)(je, { className: "size-5 text-secondary-foreground" }) : /* @__PURE__ */ (0, t.jsx)(Ne, { className: "size-5 text-secondary-foreground" })
            })
          ]
        })]
      }),
      /* @__PURE__ */ (0, t.jsxs)("div", {
        "data-slot": "week-calendar-days",
        className: "relative flex shadow-sm",
        children: [he.map((n) => /* @__PURE__ */ (0, t.jsx)(wt, {
          date: n,
          isSelected: rt(n, d),
          isDisabled: se(n),
          onClick: () => Ue(n)
        }, n.toISOString())), m && /* @__PURE__ */ (0, t.jsx)("div", {
          className: "absolute end-2 top-1/2 -translate-y-1/2",
          children: /* @__PURE__ */ (0, t.jsx)(St, {
            viewMode: P,
            onChange: We,
            isTouchOnly: ee
          })
        })]
      }),
      P === "grid" ? /* @__PURE__ */ (0, t.jsx)(Et, {
        weekDays: he,
        meetings: x,
        timeInterval: Oe,
        gridStartHour: I,
        gridEndHour: E,
        onMeetingClick: l,
        onMeetingTimeChange: i,
        onMeetingsChange: c,
        onTimeAdjust: K
      }) : P === "list-edit" ? /* @__PURE__ */ (0, t.jsx)(ze, {
        "data-slot": "week-calendar-list-edit",
        className: "h-[min(600px,70vh)]",
        children: /* @__PURE__ */ (0, t.jsxs)("div", {
          ref: pe,
          className: "flex flex-1 flex-col gap-8 px-6 py-4",
          children: [
            f && w && /* @__PURE__ */ (0, t.jsxs)("div", {
              className: "flex flex-col gap-4",
              children: [/* @__PURE__ */ (0, t.jsx)("h3", {
                className: "text-lg font-semibold text-foreground",
                children: "Next Meeting"
              }), (() => {
                const n = le(g?.meetingId === w.id ? g.currentStartTime : w.startTime, g?.meetingId === w.id ? g.currentEndTime : w.endTime, j);
                return /* @__PURE__ */ (0, t.jsx)(Me, {
                  meeting: w,
                  variant: "next",
                  onJoin: p ? () => p(w) : void 0,
                  onClick: l ? () => l(w) : void 0,
                  maxAttendees: v,
                  onDragStart: ge,
                  isDragging: g?.meetingId === w.id,
                  currentStartTime: g?.meetingId === w.id ? g.currentStartTime : void 0,
                  currentEndTime: g?.meetingId === w.id ? g.currentEndTime : void 0,
                  height: n,
                  animationOffset: X ? $.offsets.get(w.id) ?? 0 : 0,
                  isSwapping: X && $.swappingIds.has(w.id),
                  onTimeAdjust: K
                });
              })()]
            }),
            y && H.length > 0 && /* @__PURE__ */ (0, t.jsxs)("div", {
              className: "flex flex-col gap-4",
              children: [/* @__PURE__ */ (0, t.jsx)("h3", {
                className: "text-lg font-semibold text-foreground",
                children: "All Meetings"
              }), /* @__PURE__ */ (0, t.jsx)("div", {
                className: "flex flex-col gap-4",
                children: H.map((n) => {
                  const h = le(g?.meetingId === n.id ? g.currentStartTime : n.startTime, g?.meetingId === n.id ? g.currentEndTime : n.endTime, j);
                  return /* @__PURE__ */ (0, t.jsx)(Me, {
                    meeting: n,
                    variant: "list",
                    onClick: l ? () => l(n) : void 0,
                    maxAttendees: v,
                    onDragStart: ge,
                    isDragging: g?.meetingId === n.id,
                    currentStartTime: g?.meetingId === n.id ? g.currentStartTime : void 0,
                    currentEndTime: g?.meetingId === n.id ? g.currentEndTime : void 0,
                    height: h,
                    animationOffset: X ? $.offsets.get(n.id) ?? 0 : 0,
                    isSwapping: X && $.swappingIds.has(n.id),
                    onTimeAdjust: K
                  }, n.id);
                })
              })]
            }),
            (!f || !w) && (!y || H.length === 0) && /* @__PURE__ */ (0, t.jsx)("div", {
              className: "flex flex-1 items-center justify-center py-12",
              children: /* @__PURE__ */ (0, t.jsx)("span", {
                className: "text-sm text-text-quaternary",
                children: "No meetings scheduled"
              })
            })
          ]
        })
      }) : /* @__PURE__ */ (0, t.jsx)(ze, {
        "data-slot": "week-calendar-list",
        className: "h-[min(600px,70vh)]",
        children: /* @__PURE__ */ (0, t.jsxs)("div", {
          className: "flex flex-1 flex-col gap-8 px-6 py-4",
          children: [
            f && w && /* @__PURE__ */ (0, t.jsxs)("div", {
              className: "flex flex-col gap-4",
              children: [/* @__PURE__ */ (0, t.jsx)("h3", {
                className: "text-lg font-semibold text-foreground",
                children: "Next Meeting"
              }), /* @__PURE__ */ (0, t.jsx)(Se, {
                meeting: w,
                variant: "next",
                onJoin: p ? () => p(w) : void 0,
                onClick: l ? () => l(w) : void 0,
                maxAttendees: v
              })]
            }),
            y && F.length > 0 && /* @__PURE__ */ (0, t.jsxs)("div", {
              className: "flex flex-col gap-4",
              children: [/* @__PURE__ */ (0, t.jsx)("h3", {
                className: "text-lg font-semibold text-foreground",
                children: "All Meetings"
              }), /* @__PURE__ */ (0, t.jsx)("div", {
                className: "flex flex-col gap-4",
                children: F.map((n) => /* @__PURE__ */ (0, t.jsx)(Se, {
                  meeting: n,
                  variant: "list",
                  onClick: l ? () => l(n) : void 0,
                  maxAttendees: v
                }, n.id))
              })]
            }),
            (!f || !w) && (!y || F.length === 0) && /* @__PURE__ */ (0, t.jsxs)("div", {
              className: "flex flex-1 flex-col items-center justify-center gap-3 py-12 animate-in fade-in duration-300 motion-reduce:animate-none",
              children: [/* @__PURE__ */ (0, t.jsx)(st, { className: "size-8 text-muted-foreground/50" }), /* @__PURE__ */ (0, t.jsxs)("div", {
                className: "flex flex-col items-center gap-1",
                children: [/* @__PURE__ */ (0, t.jsx)("span", {
                  className: "text-sm font-medium text-secondary-foreground",
                  children: "Your schedule is clear"
                }), /* @__PURE__ */ (0, t.jsx)("span", {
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
He.displayName = "WeekCalendar";
var Mt = et();
function kt(e) {
  return {
    onChange: (r) => {
      e.dispatchEvent(new CustomEvent("change", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onMeetingClick: (r) => {
      e.dispatchEvent(new CustomEvent("meeting-click", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onJoinMeeting: (r) => {
      e.dispatchEvent(new CustomEvent("join-meeting", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onViewModeChange: (r) => {
      e.dispatchEvent(new CustomEvent("view-mode-change", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onMeetingTimeChange: (r) => {
      e.dispatchEvent(new CustomEvent("meeting-time-change", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onMeetingsChange: (r) => {
      e.dispatchEvent(new CustomEvent("meetings-change", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function _t(e) {
  const { _hostElement: r, ...s } = e, o = u.useMemo(() => r ? kt(r) : {}, [r]);
  return u.createElement(He, {
    ...s,
    ...o
  });
}
var V = {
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
}, Le = class extends HTMLElement {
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
    for (const s of Array.from(this.childNodes))
      s.nodeType === Node.TEXT_NODE && !s.textContent?.trim() || e.push(s);
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((s) => this._childrenContainer.appendChild(s)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = (0, Mt.createRoot)(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, r, s) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(V).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, r) {
    const s = V[e] || "string";
    this._props[e] = ct(r, s), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), s = V[e] || "string";
    return we(this.getAttribute(r), s);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [s, o] of Object.entries(V)) if (s in this._props) e[s] = this._props[s];
    else {
      const x = s.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[s] = we(this.getAttribute(x), o);
    }
    const r = u.createElement(_t, {
      ...e,
      _hostElement: this
    });
    this._root.render(r);
  }
};
for (const e of Object.keys(V)) Object.defineProperty(Le.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-week-calendar") && customElements.define("hf-week-calendar", Le);
export {
  Le as WeekCalendarWC,
  Le as default
};

//# sourceMappingURL=hf-week-calendar.js.map