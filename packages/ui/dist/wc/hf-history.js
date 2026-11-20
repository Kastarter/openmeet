import { a as U } from "./rolldown-runtime.js";
import { i as W, n as Z, t as G } from "./vendor/react.js";
import { t as b } from "./createLucideIcon.js";
import { t as X } from "./arrow-down.js";
import { t as J } from "./arrow-up.js";
import { t as K } from "./FileTypeIcon.js";
import { t as Q } from "./maximize-2.js";
import { t as Y } from "./minus.js";
import { t as ee } from "./paperclip.js";
import { t as re } from "./pencil.js";
import { t as te } from "./plus.js";
import { t as z } from "./trash-2.js";
import { t as $ } from "./Avatar.js";
import { t as se } from "./x.js";
import { t as ae } from "./Button.js";
import { n as l, t as A } from "./utils.js";
import { t as ne } from "./Badge.js";
import { c as oe, s as H } from "./_shared.js";
var ie = [["path", {
  d: "m17 11-5-5-5 5",
  key: "e8nh98"
}], ["path", {
  d: "m17 18-5-5-5 5",
  key: "2avn1x"
}]], le = b("chevrons-up", ie), de = [["path", {
  d: "M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z",
  key: "sc7q7i"
}]], ce = b("funnel", de), me = [["path", {
  d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z",
  key: "18887p"
}]], ue = b("message-square", me), fe = [["path", {
  d: "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z",
  key: "vktsd0"
}], ["circle", {
  cx: "7.5",
  cy: "7.5",
  r: ".5",
  fill: "currentColor",
  key: "kqv944"
}]], pe = b("tag", fe), xe = [["circle", {
  cx: "12",
  cy: "8",
  r: "5",
  key: "1hypcn"
}], ["path", {
  d: "M20 21a8 8 0 0 0-16 0",
  key: "rfgkzh"
}]], he = b("user-round", xe), c = /* @__PURE__ */ U(W(), 1), r = G(), T = {
  create: {
    label: "Create",
    Icon: te,
    badgeClassName: "bg-success/10 text-success ring-background dark:ring-card",
    actionClassName: "text-card-foreground"
  },
  "update-fields": {
    label: "Update fields",
    Icon: re,
    badgeClassName: "bg-info/10 text-info ring-background dark:ring-card",
    actionClassName: "text-card-foreground"
  },
  reassign: {
    label: "Reassign people",
    Icon: he,
    badgeClassName: "bg-primary/10 text-primary ring-background dark:ring-card",
    actionClassName: "text-card-foreground"
  },
  tags: {
    label: "Tags",
    Icon: pe,
    badgeClassName: "bg-info/10 text-info ring-background dark:ring-card",
    actionClassName: "text-card-foreground"
  },
  attachment: {
    label: "Attachment",
    Icon: ee,
    badgeClassName: "bg-info/10 text-info ring-background dark:ring-card",
    actionClassName: "text-card-foreground"
  },
  comment: {
    label: "Comment",
    Icon: ue,
    badgeClassName: "bg-warning/10 text-warning ring-background dark:ring-card",
    actionClassName: "text-card-foreground"
  },
  "delete-comment": {
    label: "Delete comment",
    Icon: z,
    badgeClassName: "bg-destructive/10 text-destructive ring-background dark:ring-card",
    actionClassName: "text-card-foreground"
  },
  "delete-record": {
    label: "Delete record",
    Icon: z,
    badgeClassName: "bg-destructive/10 text-destructive ring-background dark:ring-card",
    actionClassName: "text-card-foreground"
  }
}, ge = {
  filter: {
    label: "Filter history",
    Icon: ce
  },
  expand: {
    label: "Expand history panel",
    Icon: Q
  },
  close: {
    label: "Close history panel",
    Icon: se
  }
}, I = {
  primary: "text-card-foreground",
  success: "text-card-foreground",
  info: "text-card-foreground",
  warning: "text-card-foreground",
  destructive: "text-card-foreground",
  muted: "text-card-foreground"
}, L = {
  primary: "bg-primary",
  success: "bg-success",
  info: "bg-info",
  warning: "bg-warning",
  destructive: "bg-destructive",
  muted: "bg-muted-foreground"
}, be = {
  low: {
    Icon: X,
    className: "text-card-foreground"
  },
  medium: {
    Icon: Y,
    className: "text-card-foreground"
  },
  important: {
    Icon: le,
    className: "text-card-foreground"
  },
  urgent: {
    Icon: J,
    className: "text-card-foreground"
  }
}, N = "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 motion-safe:duration-150";
function D(e) {
  return e.fallback ?? e.name;
}
function ye(e) {
  return e.reduce((s, t) => s + t.events.length, 0);
}
function je(e) {
  const s = /* @__PURE__ */ new Map();
  let t = 1;
  for (const a of e) for (const n of a.events)
    s.set(n.id, t), t += 1;
  return s;
}
function M(e) {
  return (e.added?.length ?? 0) + (e.removed?.length ?? 0);
}
function P(e, s) {
  switch (e.type) {
    case "update-fields":
      return e.changes.length >= s ? `${e.changes.length} Fields` : null;
    case "tags":
      return M(e) >= s ? S(e.added, e.removed) : null;
    case "attachment":
      return M(e) >= s ? S(e.added, e.removed) : null;
    case "delete-comment":
      return e.originalText ? "deleted comment" : null;
    case "create":
    case "reassign":
    case "comment":
    case "delete-record":
      return null;
    default:
      return A(e);
  }
}
function Ne(e, s) {
  return P(e, s) !== null;
}
function we(e, s, t) {
  const a = /* @__PURE__ */ new Set();
  let n = !1;
  for (const o of e) for (const i of o.events)
    i.defaultExpanded === !0 && Ne(i, s) && a.add(i.id), t && !n && i.defaultExpanded !== !1 && i.type === "update-fields" && i.changes.length >= s && (a.add(i.id), n = !0);
  return Array.from(a);
}
function S(e, s) {
  const t = [];
  return e?.length && t.push(`+${e.length}`), s?.length && t.push(`-${s.length}`), t.join(" ");
}
function ve({ groups: e, threshold: s, autoExpandNewestLargeEdit: t, expandedEventIds: a, defaultExpandedEventIds: n, onExpandedEventIdsChange: o }) {
  const i = c.useMemo(() => n ?? we(e, s, t), [
    t,
    n,
    e,
    s
  ]), [d, f] = c.useState(i), m = a !== void 0, p = m ? a : d, _ = c.useCallback((y, E) => {
    const u = new Set(p);
    E ? u.add(y) : u.delete(y);
    const j = Array.from(u);
    m || f(j), o?.(j);
  }, [
    p,
    m,
    o
  ]);
  return {
    expandedIdSet: c.useMemo(() => new Set(p), [p]),
    setExpanded: _
  };
}
function Ce({ person: e }) {
  return /* @__PURE__ */ (0, r.jsxs)("span", {
    className: "inline-flex min-w-0 items-center gap-1",
    children: [/* @__PURE__ */ (0, r.jsx)("span", {
      "data-slot": "history-mini-person-avatar",
      "aria-hidden": "true",
      className: "shrink-0",
      children: /* @__PURE__ */ (0, r.jsx)($, {
        src: e.avatarSrc,
        fallback: D(e),
        alt: "",
        size: "xs",
        shape: "circle",
        className: "size-4"
      })
    }), /* @__PURE__ */ (0, r.jsx)("span", {
      className: "truncate",
      children: e.name
    })]
  });
}
function w({ value: e, state: s = "current", className: t }) {
  const a = l((s === "previous" || s === "removed") && "text-secondary-foreground line-through decoration-current/60", s === "added" && "text-card-foreground", s === "removed" && "text-secondary-foreground");
  switch (e.type) {
    case "status": {
      const n = e.tone ?? "info";
      return /* @__PURE__ */ (0, r.jsxs)("span", {
        "data-slot": "history-value",
        className: l("inline-flex min-w-0 items-center gap-1 font-medium", I[n], a, t),
        children: [/* @__PURE__ */ (0, r.jsx)("span", {
          "aria-hidden": "true",
          className: l("size-1.5 rounded-full", L[n])
        }), /* @__PURE__ */ (0, r.jsx)("span", {
          className: "truncate",
          children: e.label
        })]
      });
    }
    case "priority": {
      const { Icon: n, className: o } = be[e.priority ?? "medium"];
      return /* @__PURE__ */ (0, r.jsxs)("span", {
        "data-slot": "history-value",
        className: l("inline-flex min-w-0 items-center gap-1 font-medium", o, a, t),
        children: [/* @__PURE__ */ (0, r.jsx)(n, {
          "aria-hidden": "true",
          className: "size-3.5 shrink-0"
        }), /* @__PURE__ */ (0, r.jsx)("span", {
          className: "truncate",
          children: e.label
        })]
      });
    }
    case "person":
      return /* @__PURE__ */ (0, r.jsx)("span", {
        "data-slot": "history-value",
        className: l("inline-flex min-w-0 items-center font-medium text-card-foreground", a, t),
        children: /* @__PURE__ */ (0, r.jsx)(Ce, { person: e.person })
      });
    case "date":
      return /* @__PURE__ */ (0, r.jsx)("span", {
        "data-slot": "history-value",
        className: l("inline-block min-w-0 truncate font-mono text-card-foreground", a, t),
        children: e.value
      });
    case "number":
      return /* @__PURE__ */ (0, r.jsxs)("span", {
        "data-slot": "history-value",
        className: l("inline-flex min-w-0 items-baseline gap-1 font-mono text-card-foreground", a, t),
        children: [/* @__PURE__ */ (0, r.jsx)("span", { children: e.value }), e.unit && /* @__PURE__ */ (0, r.jsx)("span", {
          className: "text-secondary-foreground",
          children: e.unit
        })]
      });
    case "tag":
      return /* @__PURE__ */ (0, r.jsxs)("span", {
        "data-slot": "history-value",
        className: l("inline-flex min-w-0 items-center gap-0.5 font-medium", I[e.tone ?? "primary"], a, t),
        children: [/* @__PURE__ */ (0, r.jsx)("span", {
          "aria-hidden": "true",
          children: "#"
        }), /* @__PURE__ */ (0, r.jsx)("span", {
          className: "truncate",
          children: e.label
        })]
      });
    case "boolean": {
      const n = e.value ? e.trueLabel ?? "On" : e.falseLabel ?? "Off", o = e.value ? "success" : "muted";
      return /* @__PURE__ */ (0, r.jsxs)("span", {
        "data-slot": "history-value",
        className: l("inline-flex min-w-0 items-center gap-1 font-medium", I[o], a, t),
        children: [/* @__PURE__ */ (0, r.jsx)("span", {
          "aria-hidden": "true",
          className: l("size-1.5 rounded-full", L[o])
        }), /* @__PURE__ */ (0, r.jsx)("span", { children: n })]
      });
    }
    case "file":
      return /* @__PURE__ */ (0, r.jsxs)("span", {
        "data-slot": "history-value",
        className: l("inline-flex min-w-0 items-center gap-1 font-medium text-card-foreground", a, t),
        children: [/* @__PURE__ */ (0, r.jsx)("span", {
          "aria-hidden": "true",
          className: "shrink-0",
          children: /* @__PURE__ */ (0, r.jsx)(K, {
            extension: e.extension,
            fileType: e.extension ? void 0 : "document",
            size: "xs"
          })
        }), /* @__PURE__ */ (0, r.jsx)("span", {
          className: "truncate",
          children: e.name
        })]
      });
    case "text":
      return /* @__PURE__ */ (0, r.jsx)("span", {
        "data-slot": "history-value",
        className: l("inline-block min-w-0 truncate text-card-foreground", a, t),
        children: e.value
      });
    case "empty":
      return /* @__PURE__ */ (0, r.jsx)("span", {
        "data-slot": "history-value",
        className: l("inline-block min-w-0 truncate italic text-secondary-foreground", t),
        children: e.label ?? "Empty"
      });
    default:
      return A(e);
  }
}
function k({ change: e }) {
  const s = (e.added?.length ?? 0) + (e.removed?.length ?? 0) > 0;
  return /* @__PURE__ */ (0, r.jsxs)("div", {
    "data-slot": "history-field-change",
    className: "flex min-w-0 items-start gap-2 text-sm leading-5",
    children: [/* @__PURE__ */ (0, r.jsx)("span", {
      className: "min-w-[72px] shrink-0 font-semibold text-secondary-foreground",
      children: e.label
    }), /* @__PURE__ */ (0, r.jsx)("span", {
      className: "flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1",
      children: s ? /* @__PURE__ */ (0, r.jsxs)(r.Fragment, { children: [e.added?.map((t, a) => /* @__PURE__ */ (0, r.jsxs)("span", {
        className: "inline-flex min-w-0 items-center gap-1",
        children: [/* @__PURE__ */ (0, r.jsx)("span", {
          className: "font-mono font-semibold text-secondary-foreground",
          children: "+"
        }), /* @__PURE__ */ (0, r.jsx)(w, {
          value: t,
          state: "added"
        })]
      }, `added:${e.id}:${a}`)), e.removed?.map((t, a) => /* @__PURE__ */ (0, r.jsxs)("span", {
        className: "inline-flex min-w-0 items-center gap-1",
        children: [/* @__PURE__ */ (0, r.jsx)("span", {
          className: "font-mono font-semibold text-secondary-foreground",
          children: "-"
        }), /* @__PURE__ */ (0, r.jsx)(w, {
          value: t,
          state: "removed"
        })]
      }, `removed:${e.id}:${a}`))] }) : /* @__PURE__ */ (0, r.jsxs)(r.Fragment, { children: [e.from && /* @__PURE__ */ (0, r.jsx)(w, {
        value: e.from,
        state: "previous"
      }), e.to && /* @__PURE__ */ (0, r.jsx)(w, { value: e.to })] })
    })]
  });
}
function v({ label: e, added: s, removed: t }) {
  return /* @__PURE__ */ (0, r.jsx)(k, { change: {
    id: e.toLowerCase().replace(/\s+/g, "-"),
    label: e,
    added: s,
    removed: t
  } });
}
function C({ event: e, expanded: s, summary: t, controlsId: a, onToggle: n }) {
  const o = e.type === "delete-comment", i = o ? s ? "Hide" : "View" : s ? "Show less" : "Show all";
  return /* @__PURE__ */ (0, r.jsxs)("button", {
    type: "button",
    "data-slot": "history-collapse-trigger",
    "aria-expanded": s,
    "aria-controls": a,
    onClick: n,
    className: l("group/history-collapse flex min-h-11 w-full min-w-0 items-center gap-2 rounded-lg border border-border px-2.5 py-2 text-left text-sm leading-5 sm:min-h-0 sm:py-1", "transition-[background-color,border-color,box-shadow,transform] duration-150 ease-out motion-reduce:transition-none", "hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.99] motion-reduce:active:scale-100", o ? "hover:border-destructive/30" : "hover:border-primary/30", o && "border-dashed py-3"),
    children: [
      o ? /* @__PURE__ */ (0, r.jsx)(z, {
        "aria-hidden": "true",
        className: "size-4 shrink-0 text-destructive motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover/history-collapse:scale-105"
      }) : /* @__PURE__ */ (0, r.jsx)(ke, { expanded: s }),
      /* @__PURE__ */ (0, r.jsx)("span", {
        className: "min-w-0 flex-1 text-secondary-foreground",
        children: o ? t : e.type === "tags" ? "Tags" : "Updated"
      }),
      !o && /* @__PURE__ */ (0, r.jsx)("span", {
        className: "min-w-0 flex-1 truncate font-semibold text-foreground",
        children: t
      }),
      /* @__PURE__ */ (0, r.jsx)("span", {
        className: "shrink-0 text-xs font-medium text-secondary-foreground motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover/history-collapse:translate-x-0.5",
        children: i
      })
    ]
  });
}
function ke({ expanded: e }) {
  return /* @__PURE__ */ (0, r.jsx)("svg", {
    "aria-hidden": "true",
    viewBox: "0 0 16 16",
    className: l("size-4 shrink-0 text-muted-foreground transition-[color,transform] duration-150 ease-out motion-reduce:transition-none group-hover/history-collapse:text-primary", e && "rotate-180"),
    children: /* @__PURE__ */ (0, r.jsx)("path", {
      d: "M4 6l4 4 4-4",
      fill: "none",
      stroke: "currentColor",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      strokeWidth: "1.5"
    })
  });
}
function _e({ event: e, threshold: s, expanded: t, contentId: a, onToggleExpanded: n }) {
  const o = T[e.type], i = P(e, s);
  switch (e.type) {
    case "create":
      return /* @__PURE__ */ (0, r.jsxs)("p", {
        className: "min-w-0 text-sm font-medium leading-5",
        children: [
          /* @__PURE__ */ (0, r.jsx)("span", {
            className: o.actionClassName,
            children: e.actionLabel ?? "Created the project"
          }),
          " ",
          /* @__PURE__ */ (0, r.jsxs)("span", {
            className: "text-card-foreground",
            children: [
              '"',
              e.target,
              '"'
            ]
          })
        ]
      });
    case "delete-record":
      return /* @__PURE__ */ (0, r.jsxs)("p", {
        className: "min-w-0 text-sm font-medium leading-5",
        children: [
          /* @__PURE__ */ (0, r.jsx)("span", {
            className: o.actionClassName,
            children: e.actionLabel ?? "Deleted the record"
          }),
          " ",
          /* @__PURE__ */ (0, r.jsxs)("span", {
            className: "text-card-foreground",
            children: [
              '"',
              e.target,
              '"'
            ]
          })
        ]
      });
    case "update-fields":
      return i !== null ? /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex min-w-0 flex-col gap-2",
        children: [/* @__PURE__ */ (0, r.jsx)(C, {
          event: e,
          expanded: t,
          summary: i,
          controlsId: a,
          onToggle: n
        }), /* @__PURE__ */ (0, r.jsx)("div", {
          id: a,
          hidden: !t,
          className: l("flex min-w-0 flex-col gap-2 ps-2", N),
          children: t && e.changes.map((d) => /* @__PURE__ */ (0, r.jsx)(k, { change: d }, d.id))
        })]
      }) : /* @__PURE__ */ (0, r.jsx)("div", {
        className: "flex min-w-0 flex-col gap-2",
        children: e.changes.map((d) => /* @__PURE__ */ (0, r.jsx)(k, { change: d }, d.id))
      });
    case "reassign":
      return /* @__PURE__ */ (0, r.jsx)(k, { change: {
        id: `${e.id}:reassign`,
        label: e.fieldLabel ?? "Assignee",
        removed: e.from?.map((d) => ({
          type: "person",
          person: d
        })),
        added: e.to.map((d) => ({
          type: "person",
          person: d
        }))
      } });
    case "tags":
      return i !== null ? /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex min-w-0 flex-col gap-2",
        children: [/* @__PURE__ */ (0, r.jsx)(C, {
          event: e,
          expanded: t,
          summary: i,
          controlsId: a,
          onToggle: n
        }), /* @__PURE__ */ (0, r.jsx)("div", {
          id: a,
          hidden: !t,
          className: N,
          children: t && /* @__PURE__ */ (0, r.jsx)(v, {
            label: e.fieldLabel ?? "Tags",
            added: e.added,
            removed: e.removed
          })
        })]
      }) : /* @__PURE__ */ (0, r.jsx)(v, {
        label: e.fieldLabel ?? "Tags",
        added: e.added,
        removed: e.removed
      });
    case "attachment":
      return i !== null ? /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex min-w-0 flex-col gap-2",
        children: [/* @__PURE__ */ (0, r.jsx)(C, {
          event: e,
          expanded: t,
          summary: i,
          controlsId: a,
          onToggle: n
        }), /* @__PURE__ */ (0, r.jsx)("div", {
          id: a,
          hidden: !t,
          className: N,
          children: t && /* @__PURE__ */ (0, r.jsx)(v, {
            label: e.fieldLabel ?? "Attachment",
            added: e.added,
            removed: e.removed
          })
        })]
      }) : /* @__PURE__ */ (0, r.jsx)(v, {
        label: e.fieldLabel ?? "Attachment",
        added: e.added,
        removed: e.removed
      });
    case "comment":
      return /* @__PURE__ */ (0, r.jsx)("blockquote", {
        className: "rounded-xl border border-warning/20 bg-warning/10 px-3 py-2 text-sm leading-5 text-card-foreground",
        children: e.comment
      });
    case "delete-comment":
      return /* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex min-w-0 flex-col gap-2",
        children: [/* @__PURE__ */ (0, r.jsx)(C, {
          event: e,
          expanded: t,
          summary: e.actionLabel ?? `Comment by ${e.commentAuthor.name} was deleted`,
          controlsId: a,
          onToggle: n
        }), /* @__PURE__ */ (0, r.jsx)("div", {
          id: a,
          hidden: !t,
          className: N,
          children: t && e.originalText && /* @__PURE__ */ (0, r.jsx)("blockquote", {
            className: "rounded-lg border border-dashed border-border bg-muted/40 px-3 py-2 text-sm leading-5 text-secondary-foreground",
            children: e.originalText
          })
        })]
      });
    default:
      return A(e);
  }
}
function Ee({ actor: e, type: s, showConnector: t }) {
  const a = T[s], n = a.Icon;
  return /* @__PURE__ */ (0, r.jsxs)("div", {
    "data-slot": "history-event-node",
    "aria-hidden": "true",
    className: "relative flex w-8 shrink-0 self-stretch justify-center",
    children: [
      /* @__PURE__ */ (0, r.jsx)($, {
        src: e.avatarSrc,
        fallback: D(e),
        alt: "",
        size: "sm",
        shape: "circle",
        className: "relative z-10"
      }),
      /* @__PURE__ */ (0, r.jsx)("span", {
        "aria-hidden": "true",
        className: l("absolute left-[22px] top-[21px] z-20 flex size-4 items-center justify-center rounded-full ring-1 motion-safe:transition-[box-shadow,transform] motion-safe:duration-150 motion-safe:group-hover/history-event:scale-105 group-hover/history-event:shadow-sm", a.badgeClassName),
        children: /* @__PURE__ */ (0, r.jsx)(n, { className: "size-3" })
      }),
      t && /* @__PURE__ */ (0, r.jsx)("span", {
        "aria-hidden": "true",
        className: "absolute bottom-[-12px] top-9 w-px rounded-full bg-border"
      })
    ]
  });
}
function Ie({ flags: e }) {
  return e?.length ? /* @__PURE__ */ (0, r.jsx)("span", {
    className: "inline-flex min-w-0 items-center gap-1",
    children: e.map((s) => /* @__PURE__ */ (0, r.jsx)(ne, {
      variant: "soft",
      color: "purple",
      size: "xs",
      children: s
    }, s))
  }) : null;
}
function ze({ event: e, threshold: s, isLastInGroup: t, position: a, total: n, expanded: o, onExpandedChange: i }) {
  const d = T[e.type], f = c.useId(), m = c.useId();
  return /* @__PURE__ */ (0, r.jsxs)("article", {
    "data-slot": "history-event",
    "aria-labelledby": f,
    "aria-setsize": n,
    "aria-posinset": a,
    className: "group/history-event flex min-w-0 gap-4 rounded-lg py-1 transition-colors duration-150 ease-out motion-reduce:transition-none hover:bg-muted/20",
    children: [/* @__PURE__ */ (0, r.jsx)(Ee, {
      actor: e.actor,
      type: e.type,
      showConnector: !t
    }), /* @__PURE__ */ (0, r.jsxs)("div", {
      className: "flex min-w-0 flex-1 flex-col gap-1",
      children: [/* @__PURE__ */ (0, r.jsxs)("div", {
        className: "flex min-w-0 items-center gap-2",
        children: [/* @__PURE__ */ (0, r.jsxs)("div", {
          id: f,
          className: "flex min-w-0 items-center gap-1.5 font-bold text-sm leading-5 text-card-foreground",
          children: [
            /* @__PURE__ */ (0, r.jsx)("span", {
              className: "truncate",
              children: e.actor.name
            }),
            /* @__PURE__ */ (0, r.jsx)(Ie, { flags: e.actorFlags }),
            /* @__PURE__ */ (0, r.jsx)("span", {
              className: "sr-only",
              children: d.label
            })
          ]
        }), e.dateTime ? /* @__PURE__ */ (0, r.jsx)("time", {
          dateTime: e.dateTime,
          className: "ms-auto shrink-0 text-xs leading-4 text-secondary-foreground",
          children: e.timestamp
        }) : /* @__PURE__ */ (0, r.jsx)("span", {
          className: "ms-auto shrink-0 text-xs leading-4 text-secondary-foreground",
          children: e.timestamp
        })]
      }), /* @__PURE__ */ (0, r.jsx)(_e, {
        event: e,
        threshold: s,
        expanded: o,
        contentId: m,
        onToggleExpanded: () => i(!o)
      })]
    })]
  });
}
function Ae({ label: e }) {
  return /* @__PURE__ */ (0, r.jsxs)("div", {
    "data-slot": "history-group-separator",
    className: "flex w-full items-center gap-2 text-sm font-medium leading-5 text-secondary-foreground",
    children: [/* @__PURE__ */ (0, r.jsx)("span", { children: e }), /* @__PURE__ */ (0, r.jsx)("span", {
      "aria-hidden": "true",
      className: "h-px min-w-0 flex-1 bg-border"
    })]
  });
}
function Te({ title: e, actions: s }) {
  return /* @__PURE__ */ (0, r.jsxs)("div", {
    "data-slot": "history-header",
    className: "flex min-w-0 items-start gap-3 pb-2",
    children: [/* @__PURE__ */ (0, r.jsx)("h2", {
      className: "min-w-0 flex-1 text-lg font-semibold leading-7 text-foreground",
      children: e
    }), s?.length ? /* @__PURE__ */ (0, r.jsx)("div", {
      className: "flex shrink-0 items-center gap-1",
      children: s.map((t) => {
        const a = ge[t.id], n = a.Icon;
        return /* @__PURE__ */ (0, r.jsx)(ae, {
          type: "button",
          appearance: "ghost",
          variant: "secondary",
          size: "icon-xs",
          shape: "rounded",
          iconOnly: !0,
          disabled: t.disabled,
          "aria-label": t.label ?? a.label,
          onClick: t.onClick,
          className: "size-11 text-secondary-foreground hover:text-foreground sm:size-6",
          children: /* @__PURE__ */ (0, r.jsx)(n, {
            "aria-hidden": "true",
            className: "size-4"
          })
        }, t.id);
      })
    }) : null]
  });
}
var F = c.forwardRef(({ title: e = "History", groups: s, actions: t, loading: a, ariaLabel: n, emptyMessage: o = "No history events", collapsibleChangeThreshold: i = 5, autoExpandNewestLargeEdit: d = !0, expandedEventIds: f, defaultExpandedEventIds: m, onExpandedEventIdsChange: p, className: _, ...y }, E) => {
  const u = c.useMemo(() => ye(s), [s]), j = c.useMemo(() => je(s), [s]), { expandedIdSet: O, setExpanded: V } = ve({
    groups: s,
    threshold: i,
    autoExpandNewestLargeEdit: d,
    expandedEventIds: f,
    defaultExpandedEventIds: m,
    onExpandedEventIdsChange: p
  });
  return /* @__PURE__ */ (0, r.jsxs)("div", {
    ref: E,
    "data-slot": "history",
    role: "feed",
    "aria-label": n ?? e,
    "aria-busy": a || void 0,
    className: l("flex w-full max-w-[400px] min-w-0 flex-col gap-4 overflow-hidden rounded-[var(--borderradius-rounded-box,12px)] border border-border bg-background p-6 shadow-lg", _),
    ...y,
    children: [/* @__PURE__ */ (0, r.jsx)(Te, {
      title: e,
      actions: t
    }), a && u === 0 ? /* @__PURE__ */ (0, r.jsx)("p", {
      role: "status",
      "aria-live": "polite",
      className: "text-sm leading-5 text-secondary-foreground",
      children: "Loading history"
    }) : u === 0 ? /* @__PURE__ */ (0, r.jsx)("p", {
      className: "text-sm leading-5 text-secondary-foreground",
      children: o
    }) : /* @__PURE__ */ (0, r.jsx)("div", {
      "data-slot": "history-groups",
      className: "flex min-w-0 flex-col gap-4",
      children: s.map((x) => /* @__PURE__ */ (0, r.jsxs)("section", {
        "data-slot": "history-group",
        "aria-label": x.label,
        className: "flex min-w-0 flex-col gap-2",
        children: [/* @__PURE__ */ (0, r.jsx)(Ae, { label: x.label }), /* @__PURE__ */ (0, r.jsx)("div", {
          className: "flex min-w-0 flex-col gap-4",
          children: x.events.map((h, R) => /* @__PURE__ */ (0, r.jsx)(ze, {
            event: h,
            threshold: i,
            isLastInGroup: R === x.events.length - 1,
            position: j.get(h.id) ?? 1,
            total: u,
            expanded: O.has(h.id),
            onExpandedChange: (B) => V(h.id, B)
          }, h.id))
        })]
      }, x.id))
    })]
  });
});
F.displayName = "History";
var He = Z();
function Le(e) {
  return { onExpandedEventIdsChange: (s) => {
    e.dispatchEvent(new CustomEvent("expanded-event-ids-change", {
      detail: s,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function Me(e) {
  const { _hostElement: s, ...t } = e, a = c.useMemo(() => s ? Le(s) : {}, [s]);
  return c.createElement(F, {
    ...t,
    ...a
  });
}
var g = {
  title: "string",
  groups: "json",
  actions: "json",
  loading: "boolean",
  ariaLabel: "string",
  emptyMessage: "string",
  collapsibleChangeThreshold: "number",
  autoExpandNewestLargeEdit: "boolean",
  expandedEventIds: "json",
  defaultExpandedEventIds: "json"
}, q = class extends HTMLElement {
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
    for (const t of Array.from(this.childNodes))
      t.nodeType === Node.TEXT_NODE && !t.textContent?.trim() || e.push(t);
    const s = document.createElement("div");
    for (s.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((t) => this._childrenContainer.appendChild(t)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(s), this._root = (0, He.createRoot)(s), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, s, t) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(g).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, s) {
    const t = g[e] || "string";
    this._props[e] = oe(s, t), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const s = e.replace(/([A-Z])/g, "-$1").toLowerCase(), t = g[e] || "string";
    return H(this.getAttribute(s), t);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [t, a] of Object.entries(g)) if (t in this._props) e[t] = this._props[t];
    else {
      const n = t.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[t] = H(this.getAttribute(n), a);
    }
    const s = c.createElement(Me, {
      ...e,
      _hostElement: this
    }, c.createElement("span", {
      ref: (t) => {
        t && this._childrenContainer && t.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(s);
  }
};
for (const e of Object.keys(g)) Object.defineProperty(q.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(s) {
    this._setProp(e, s);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-history") && customElements.define("hf-history", q);
export {
  q as HistoryWC,
  q as default
};

//# sourceMappingURL=hf-history.js.map