import { t as y } from "./createLucideIcon.js";
import { t as G } from "./arrow-down.js";
import { t as X } from "./arrow-up.js";
import { t as J } from "./FileTypeIcon.js";
import { t as K } from "./maximize-2.js";
import { t as Q } from "./minus.js";
import { t as Y } from "./paperclip.js";
import { t as ee } from "./pencil.js";
import { t as te } from "./plus.js";
import { t as H } from "./trash-2.js";
import { t as F } from "./Avatar.js";
import { t as re } from "./x.js";
import { t as ae } from "./Button.js";
import { c as ne, d as L, f as d, s as M } from "./_shared.js";
import { t as se } from "./Badge.js";
import * as m from "react";
import I from "react";
import { createRoot as oe } from "react-dom/client";
import { Fragment as j, jsx as t, jsxs as o } from "react/jsx-runtime";
var ie = [["path", {
  d: "m17 11-5-5-5 5",
  key: "e8nh98"
}], ["path", {
  d: "m17 18-5-5-5 5",
  key: "2avn1x"
}]], le = y("chevrons-up", ie), de = [["path", {
  d: "M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z",
  key: "sc7q7i"
}]], ce = y("funnel", de), me = [["path", {
  d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z",
  key: "18887p"
}]], ue = y("message-square", me), fe = [["path", {
  d: "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z",
  key: "vktsd0"
}], ["circle", {
  cx: "7.5",
  cy: "7.5",
  r: ".5",
  fill: "currentColor",
  key: "kqv944"
}]], pe = y("tag", fe), he = [["circle", {
  cx: "12",
  cy: "8",
  r: "5",
  key: "1hypcn"
}], ["path", {
  d: "M20 21a8 8 0 0 0-16 0",
  key: "rfgkzh"
}]], ge = y("user-round", he), $ = {
  create: {
    label: "Create",
    Icon: te,
    badgeClassName: "bg-success/10 text-success ring-background dark:ring-card",
    actionClassName: "text-card-foreground"
  },
  "update-fields": {
    label: "Update fields",
    Icon: ee,
    badgeClassName: "bg-info/10 text-info ring-background dark:ring-card",
    actionClassName: "text-card-foreground"
  },
  reassign: {
    label: "Reassign people",
    Icon: ge,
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
    Icon: Y,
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
    Icon: H,
    badgeClassName: "bg-destructive/10 text-destructive ring-background dark:ring-card",
    actionClassName: "text-card-foreground"
  },
  "delete-record": {
    label: "Delete record",
    Icon: H,
    badgeClassName: "bg-destructive/10 text-destructive ring-background dark:ring-card",
    actionClassName: "text-card-foreground"
  }
}, xe = {
  filter: {
    label: "Filter history",
    Icon: ce
  },
  expand: {
    label: "Expand history panel",
    Icon: K
  },
  close: {
    label: "Close history panel",
    Icon: re
  }
}, T = {
  primary: "text-card-foreground",
  success: "text-card-foreground",
  info: "text-card-foreground",
  warning: "text-card-foreground",
  destructive: "text-card-foreground",
  muted: "text-card-foreground"
}, S = {
  primary: "bg-primary",
  success: "bg-success",
  info: "bg-info",
  warning: "bg-warning",
  destructive: "bg-destructive",
  muted: "bg-muted-foreground"
}, be = {
  low: {
    Icon: G,
    className: "text-card-foreground"
  },
  medium: {
    Icon: Q,
    className: "text-card-foreground"
  },
  important: {
    Icon: le,
    className: "text-card-foreground"
  },
  urgent: {
    Icon: X,
    className: "text-card-foreground"
  }
}, v = "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 motion-safe:duration-150";
function O(e) {
  return e.fallback ?? e.name;
}
function ye(e) {
  return e.reduce((a, r) => a + r.events.length, 0);
}
function Ne(e) {
  const a = /* @__PURE__ */ new Map();
  let r = 1;
  for (const n of e) for (const s of n.events)
    a.set(s.id, r), r += 1;
  return a;
}
function D(e) {
  return (e.added?.length ?? 0) + (e.removed?.length ?? 0);
}
function R(e, a) {
  switch (e.type) {
    case "update-fields":
      return e.changes.length >= a ? `${e.changes.length} Fields` : null;
    case "tags":
      return D(e) >= a ? P(e.added, e.removed) : null;
    case "attachment":
      return D(e) >= a ? P(e.added, e.removed) : null;
    case "delete-comment":
      return e.originalText ? "deleted comment" : null;
    case "create":
    case "reassign":
    case "comment":
    case "delete-record":
      return null;
    default:
      return L(e);
  }
}
function we(e, a) {
  return R(e, a) !== null;
}
function ve(e, a, r) {
  const n = /* @__PURE__ */ new Set();
  let s = !1;
  for (const i of e) for (const l of i.events)
    l.defaultExpanded === !0 && we(l, a) && n.add(l.id), r && !s && l.defaultExpanded !== !1 && l.type === "update-fields" && l.changes.length >= a && (n.add(l.id), s = !0);
  return Array.from(n);
}
function P(e, a) {
  const r = [];
  return e?.length && r.push(`+${e.length}`), a?.length && r.push(`-${a.length}`), r.join(" ");
}
function Ce({ groups: e, threshold: a, autoExpandNewestLargeEdit: r, expandedEventIds: n, defaultExpandedEventIds: s, onExpandedEventIdsChange: i }) {
  const l = m.useMemo(() => s ?? ve(e, a, r), [
    r,
    s,
    e,
    a
  ]), [c, p] = m.useState(l), u = n !== void 0, h = u ? n : c, z = m.useCallback((N, A) => {
    const f = new Set(h);
    A ? f.add(N) : f.delete(N);
    const w = Array.from(f);
    u || p(w), i?.(w);
  }, [
    h,
    u,
    i
  ]);
  return {
    expandedIdSet: m.useMemo(() => new Set(h), [h]),
    setExpanded: z
  };
}
function ke({ person: e }) {
  return /* @__PURE__ */ o("span", {
    className: "inline-flex min-w-0 items-center gap-1",
    children: [/* @__PURE__ */ t("span", {
      "data-slot": "history-mini-person-avatar",
      "aria-hidden": "true",
      className: "shrink-0",
      children: /* @__PURE__ */ t(F, {
        src: e.avatarSrc,
        fallback: O(e),
        alt: "",
        size: "xs",
        shape: "circle",
        className: "size-4"
      })
    }), /* @__PURE__ */ t("span", {
      className: "truncate",
      children: e.name
    })]
  });
}
function C({ value: e, state: a = "current", className: r }) {
  const n = d((a === "previous" || a === "removed") && "text-secondary-foreground line-through decoration-current/60", a === "added" && "text-card-foreground", a === "removed" && "text-secondary-foreground");
  switch (e.type) {
    case "status": {
      const s = e.tone ?? "info";
      return /* @__PURE__ */ o("span", {
        "data-slot": "history-value",
        className: d("inline-flex min-w-0 items-center gap-1 font-medium", T[s], n, r),
        children: [/* @__PURE__ */ t("span", {
          "aria-hidden": "true",
          className: d("size-1.5 rounded-full", S[s])
        }), /* @__PURE__ */ t("span", {
          className: "truncate",
          children: e.label
        })]
      });
    }
    case "priority": {
      const { Icon: s, className: i } = be[e.priority ?? "medium"];
      return /* @__PURE__ */ o("span", {
        "data-slot": "history-value",
        className: d("inline-flex min-w-0 items-center gap-1 font-medium", i, n, r),
        children: [/* @__PURE__ */ t(s, {
          "aria-hidden": "true",
          className: "size-3.5 shrink-0"
        }), /* @__PURE__ */ t("span", {
          className: "truncate",
          children: e.label
        })]
      });
    }
    case "person":
      return /* @__PURE__ */ t("span", {
        "data-slot": "history-value",
        className: d("inline-flex min-w-0 items-center font-medium text-card-foreground", n, r),
        children: /* @__PURE__ */ t(ke, { person: e.person })
      });
    case "date":
      return /* @__PURE__ */ t("span", {
        "data-slot": "history-value",
        className: d("inline-block min-w-0 truncate font-mono text-card-foreground", n, r),
        children: e.value
      });
    case "number":
      return /* @__PURE__ */ o("span", {
        "data-slot": "history-value",
        className: d("inline-flex min-w-0 items-baseline gap-1 font-mono text-card-foreground", n, r),
        children: [/* @__PURE__ */ t("span", { children: e.value }), e.unit && /* @__PURE__ */ t("span", {
          className: "text-secondary-foreground",
          children: e.unit
        })]
      });
    case "tag":
      return /* @__PURE__ */ o("span", {
        "data-slot": "history-value",
        className: d("inline-flex min-w-0 items-center gap-0.5 font-medium", T[e.tone ?? "primary"], n, r),
        children: [/* @__PURE__ */ t("span", {
          "aria-hidden": "true",
          children: "#"
        }), /* @__PURE__ */ t("span", {
          className: "truncate",
          children: e.label
        })]
      });
    case "boolean": {
      const s = e.value ? e.trueLabel ?? "On" : e.falseLabel ?? "Off", i = e.value ? "success" : "muted";
      return /* @__PURE__ */ o("span", {
        "data-slot": "history-value",
        className: d("inline-flex min-w-0 items-center gap-1 font-medium", T[i], n, r),
        children: [/* @__PURE__ */ t("span", {
          "aria-hidden": "true",
          className: d("size-1.5 rounded-full", S[i])
        }), /* @__PURE__ */ t("span", { children: s })]
      });
    }
    case "file":
      return /* @__PURE__ */ o("span", {
        "data-slot": "history-value",
        className: d("inline-flex min-w-0 items-center gap-1 font-medium text-card-foreground", n, r),
        children: [/* @__PURE__ */ t("span", {
          "aria-hidden": "true",
          className: "shrink-0",
          children: /* @__PURE__ */ t(J, {
            extension: e.extension,
            fileType: e.extension ? void 0 : "document",
            size: "xs"
          })
        }), /* @__PURE__ */ t("span", {
          className: "truncate",
          children: e.name
        })]
      });
    case "text":
      return /* @__PURE__ */ t("span", {
        "data-slot": "history-value",
        className: d("inline-block min-w-0 truncate text-card-foreground", n, r),
        children: e.value
      });
    case "empty":
      return /* @__PURE__ */ t("span", {
        "data-slot": "history-value",
        className: d("inline-block min-w-0 truncate italic text-secondary-foreground", r),
        children: e.label ?? "Empty"
      });
    default:
      return L(e);
  }
}
function E({ change: e }) {
  const a = (e.added?.length ?? 0) + (e.removed?.length ?? 0) > 0;
  return /* @__PURE__ */ o("div", {
    "data-slot": "history-field-change",
    className: "flex min-w-0 items-start gap-2 text-sm leading-5",
    children: [/* @__PURE__ */ t("span", {
      className: "min-w-[72px] shrink-0 font-semibold text-secondary-foreground",
      children: e.label
    }), /* @__PURE__ */ t("span", {
      className: "flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1",
      children: a ? /* @__PURE__ */ o(j, { children: [e.added?.map((r, n) => /* @__PURE__ */ o("span", {
        className: "inline-flex min-w-0 items-center gap-1",
        children: [/* @__PURE__ */ t("span", {
          className: "font-mono font-semibold text-secondary-foreground",
          children: "+"
        }), /* @__PURE__ */ t(C, {
          value: r,
          state: "added"
        })]
      }, `added:${e.id}:${n}`)), e.removed?.map((r, n) => /* @__PURE__ */ o("span", {
        className: "inline-flex min-w-0 items-center gap-1",
        children: [/* @__PURE__ */ t("span", {
          className: "font-mono font-semibold text-secondary-foreground",
          children: "-"
        }), /* @__PURE__ */ t(C, {
          value: r,
          state: "removed"
        })]
      }, `removed:${e.id}:${n}`))] }) : /* @__PURE__ */ o(j, { children: [e.from && /* @__PURE__ */ t(C, {
        value: e.from,
        state: "previous"
      }), e.to && /* @__PURE__ */ t(C, { value: e.to })] })
    })]
  });
}
function k({ label: e, added: a, removed: r }) {
  return /* @__PURE__ */ t(E, { change: {
    id: e.toLowerCase().replace(/\s+/g, "-"),
    label: e,
    added: a,
    removed: r
  } });
}
function _({ event: e, expanded: a, summary: r, controlsId: n, onToggle: s }) {
  const i = e.type === "delete-comment", l = i ? a ? "Hide" : "View" : a ? "Show less" : "Show all";
  return /* @__PURE__ */ o("button", {
    type: "button",
    "data-slot": "history-collapse-trigger",
    "aria-expanded": a,
    "aria-controls": n,
    onClick: s,
    className: d("group/history-collapse flex min-h-11 w-full min-w-0 items-center gap-2 rounded-lg border border-border px-2.5 py-2 text-left text-sm leading-5 sm:min-h-0 sm:py-1", "transition-[background-color,border-color,box-shadow,transform] duration-150 ease-out motion-reduce:transition-none", "hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.99] motion-reduce:active:scale-100", i ? "hover:border-destructive/30" : "hover:border-primary/30", i && "border-dashed py-3"),
    children: [
      i ? /* @__PURE__ */ t(H, {
        "aria-hidden": "true",
        className: "size-4 shrink-0 text-destructive motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover/history-collapse:scale-105"
      }) : /* @__PURE__ */ t(_e, { expanded: a }),
      /* @__PURE__ */ t("span", {
        className: "min-w-0 flex-1 text-secondary-foreground",
        children: i ? r : e.type === "tags" ? "Tags" : "Updated"
      }),
      !i && /* @__PURE__ */ t("span", {
        className: "min-w-0 flex-1 truncate font-semibold text-foreground",
        children: r
      }),
      /* @__PURE__ */ t("span", {
        className: "shrink-0 text-xs font-medium text-secondary-foreground motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover/history-collapse:translate-x-0.5",
        children: l
      })
    ]
  });
}
function _e({ expanded: e }) {
  return /* @__PURE__ */ t("svg", {
    "aria-hidden": "true",
    viewBox: "0 0 16 16",
    className: d("size-4 shrink-0 text-muted-foreground transition-[color,transform] duration-150 ease-out motion-reduce:transition-none group-hover/history-collapse:text-primary", e && "rotate-180"),
    children: /* @__PURE__ */ t("path", {
      d: "M4 6l4 4 4-4",
      fill: "none",
      stroke: "currentColor",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      strokeWidth: "1.5"
    })
  });
}
function Ee({ event: e, threshold: a, expanded: r, contentId: n, onToggleExpanded: s }) {
  const i = $[e.type], l = R(e, a);
  switch (e.type) {
    case "create":
      return /* @__PURE__ */ o("p", {
        className: "min-w-0 text-sm font-medium leading-5",
        children: [
          /* @__PURE__ */ t("span", {
            className: i.actionClassName,
            children: e.actionLabel ?? "Created the project"
          }),
          " ",
          /* @__PURE__ */ o("span", {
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
      return /* @__PURE__ */ o("p", {
        className: "min-w-0 text-sm font-medium leading-5",
        children: [
          /* @__PURE__ */ t("span", {
            className: i.actionClassName,
            children: e.actionLabel ?? "Deleted the record"
          }),
          " ",
          /* @__PURE__ */ o("span", {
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
      return l !== null ? /* @__PURE__ */ o("div", {
        className: "flex min-w-0 flex-col gap-2",
        children: [/* @__PURE__ */ t(_, {
          event: e,
          expanded: r,
          summary: l,
          controlsId: n,
          onToggle: s
        }), /* @__PURE__ */ t("div", {
          id: n,
          hidden: !r,
          className: d("flex min-w-0 flex-col gap-2 ps-2", v),
          children: r && e.changes.map((c) => /* @__PURE__ */ t(E, { change: c }, c.id))
        })]
      }) : /* @__PURE__ */ t("div", {
        className: "flex min-w-0 flex-col gap-2",
        children: e.changes.map((c) => /* @__PURE__ */ t(E, { change: c }, c.id))
      });
    case "reassign":
      return /* @__PURE__ */ t(E, { change: {
        id: `${e.id}:reassign`,
        label: e.fieldLabel ?? "Assignee",
        removed: e.from?.map((c) => ({
          type: "person",
          person: c
        })),
        added: e.to.map((c) => ({
          type: "person",
          person: c
        }))
      } });
    case "tags":
      return l !== null ? /* @__PURE__ */ o("div", {
        className: "flex min-w-0 flex-col gap-2",
        children: [/* @__PURE__ */ t(_, {
          event: e,
          expanded: r,
          summary: l,
          controlsId: n,
          onToggle: s
        }), /* @__PURE__ */ t("div", {
          id: n,
          hidden: !r,
          className: v,
          children: r && /* @__PURE__ */ t(k, {
            label: e.fieldLabel ?? "Tags",
            added: e.added,
            removed: e.removed
          })
        })]
      }) : /* @__PURE__ */ t(k, {
        label: e.fieldLabel ?? "Tags",
        added: e.added,
        removed: e.removed
      });
    case "attachment":
      return l !== null ? /* @__PURE__ */ o("div", {
        className: "flex min-w-0 flex-col gap-2",
        children: [/* @__PURE__ */ t(_, {
          event: e,
          expanded: r,
          summary: l,
          controlsId: n,
          onToggle: s
        }), /* @__PURE__ */ t("div", {
          id: n,
          hidden: !r,
          className: v,
          children: r && /* @__PURE__ */ t(k, {
            label: e.fieldLabel ?? "Attachment",
            added: e.added,
            removed: e.removed
          })
        })]
      }) : /* @__PURE__ */ t(k, {
        label: e.fieldLabel ?? "Attachment",
        added: e.added,
        removed: e.removed
      });
    case "comment":
      return /* @__PURE__ */ t("blockquote", {
        className: "rounded-xl border border-warning/20 bg-warning/10 px-3 py-2 text-sm leading-5 text-card-foreground",
        children: e.comment
      });
    case "delete-comment":
      return /* @__PURE__ */ o("div", {
        className: "flex min-w-0 flex-col gap-2",
        children: [/* @__PURE__ */ t(_, {
          event: e,
          expanded: r,
          summary: e.actionLabel ?? `Comment by ${e.commentAuthor.name} was deleted`,
          controlsId: n,
          onToggle: s
        }), /* @__PURE__ */ t("div", {
          id: n,
          hidden: !r,
          className: v,
          children: r && e.originalText && /* @__PURE__ */ t("blockquote", {
            className: "rounded-lg border border-dashed border-border bg-muted/40 px-3 py-2 text-sm leading-5 text-secondary-foreground",
            children: e.originalText
          })
        })]
      });
    default:
      return L(e);
  }
}
function Ie({ actor: e, type: a, showConnector: r }) {
  const n = $[a], s = n.Icon;
  return /* @__PURE__ */ o("div", {
    "data-slot": "history-event-node",
    "aria-hidden": "true",
    className: "relative flex w-8 shrink-0 self-stretch justify-center",
    children: [
      /* @__PURE__ */ t(F, {
        src: e.avatarSrc,
        fallback: O(e),
        alt: "",
        size: "sm",
        shape: "circle",
        className: "relative z-10"
      }),
      /* @__PURE__ */ t("span", {
        "aria-hidden": "true",
        className: d("absolute left-[22px] top-[21px] z-20 flex size-4 items-center justify-center rounded-full ring-1 motion-safe:transition-[box-shadow,transform] motion-safe:duration-150 motion-safe:group-hover/history-event:scale-105 group-hover/history-event:shadow-sm", n.badgeClassName),
        children: /* @__PURE__ */ t(s, { className: "size-3" })
      }),
      r && /* @__PURE__ */ t("span", {
        "aria-hidden": "true",
        className: "absolute bottom-[-12px] top-9 w-px rounded-full bg-border"
      })
    ]
  });
}
function ze({ flags: e }) {
  return e?.length ? /* @__PURE__ */ t("span", {
    className: "inline-flex min-w-0 items-center gap-1",
    children: e.map((a) => /* @__PURE__ */ t(se, {
      variant: "soft",
      color: "purple",
      size: "xs",
      children: a
    }, a))
  }) : null;
}
function Ae({ event: e, threshold: a, isLastInGroup: r, position: n, total: s, expanded: i, onExpandedChange: l }) {
  const c = $[e.type], p = m.useId(), u = m.useId();
  return /* @__PURE__ */ o("article", {
    "data-slot": "history-event",
    "aria-labelledby": p,
    "aria-setsize": s,
    "aria-posinset": n,
    className: "group/history-event flex min-w-0 gap-4 rounded-lg py-1 transition-colors duration-150 ease-out motion-reduce:transition-none hover:bg-muted/20",
    children: [/* @__PURE__ */ t(Ie, {
      actor: e.actor,
      type: e.type,
      showConnector: !r
    }), /* @__PURE__ */ o("div", {
      className: "flex min-w-0 flex-1 flex-col gap-1",
      children: [/* @__PURE__ */ o("div", {
        className: "flex min-w-0 items-center gap-2",
        children: [/* @__PURE__ */ o("div", {
          id: p,
          className: "flex min-w-0 items-center gap-1.5 font-bold text-sm leading-5 text-card-foreground",
          children: [
            /* @__PURE__ */ t("span", {
              className: "truncate",
              children: e.actor.name
            }),
            /* @__PURE__ */ t(ze, { flags: e.actorFlags }),
            /* @__PURE__ */ t("span", {
              className: "sr-only",
              children: c.label
            })
          ]
        }), e.dateTime ? /* @__PURE__ */ t("time", {
          dateTime: e.dateTime,
          className: "ms-auto shrink-0 text-xs leading-4 text-secondary-foreground",
          children: e.timestamp
        }) : /* @__PURE__ */ t("span", {
          className: "ms-auto shrink-0 text-xs leading-4 text-secondary-foreground",
          children: e.timestamp
        })]
      }), /* @__PURE__ */ t(Ee, {
        event: e,
        threshold: a,
        expanded: i,
        contentId: u,
        onToggleExpanded: () => l(!i)
      })]
    })]
  });
}
function Te({ label: e }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "history-group-separator",
    className: "flex w-full items-center gap-2 text-sm font-medium leading-5 text-secondary-foreground",
    children: [/* @__PURE__ */ t("span", { children: e }), /* @__PURE__ */ t("span", {
      "aria-hidden": "true",
      className: "h-px min-w-0 flex-1 bg-border"
    })]
  });
}
function He({ title: e, actions: a }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "history-header",
    className: "flex min-w-0 items-start gap-3 pb-2",
    children: [/* @__PURE__ */ t("h2", {
      className: "min-w-0 flex-1 text-lg font-semibold leading-7 text-foreground",
      children: e
    }), a?.length ? /* @__PURE__ */ t("div", {
      className: "flex shrink-0 items-center gap-1",
      children: a.map((r) => {
        const n = xe[r.id], s = n.Icon;
        return /* @__PURE__ */ t(ae, {
          type: "button",
          appearance: "ghost",
          variant: "secondary",
          size: "icon-xs",
          shape: "rounded",
          iconOnly: !0,
          disabled: r.disabled,
          "aria-label": r.label ?? n.label,
          onClick: r.onClick,
          className: "size-11 text-secondary-foreground hover:text-foreground sm:size-6",
          children: /* @__PURE__ */ t(s, {
            "aria-hidden": "true",
            className: "size-4"
          })
        }, r.id);
      })
    }) : null]
  });
}
var V = m.forwardRef(({ title: e = "History", groups: a, actions: r, loading: n, ariaLabel: s, emptyMessage: i = "No history events", collapsibleChangeThreshold: l = 5, autoExpandNewestLargeEdit: c = !0, expandedEventIds: p, defaultExpandedEventIds: u, onExpandedEventIdsChange: h, className: z, ...N }, A) => {
  const f = m.useMemo(() => ye(a), [a]), w = m.useMemo(() => Ne(a), [a]), { expandedIdSet: B, setExpanded: U } = Ce({
    groups: a,
    threshold: l,
    autoExpandNewestLargeEdit: c,
    expandedEventIds: p,
    defaultExpandedEventIds: u,
    onExpandedEventIdsChange: h
  });
  return /* @__PURE__ */ o("div", {
    ref: A,
    "data-slot": "history",
    role: "feed",
    "aria-label": s ?? e,
    "aria-busy": n || void 0,
    className: d("flex w-full max-w-[400px] min-w-0 flex-col gap-4 overflow-hidden rounded-[var(--borderradius-rounded-box,12px)] border border-border bg-background p-6 shadow-lg", z),
    ...N,
    children: [/* @__PURE__ */ t(He, {
      title: e,
      actions: r
    }), n && f === 0 ? /* @__PURE__ */ t("p", {
      role: "status",
      "aria-live": "polite",
      className: "text-sm leading-5 text-secondary-foreground",
      children: "Loading history"
    }) : f === 0 ? /* @__PURE__ */ t("p", {
      className: "text-sm leading-5 text-secondary-foreground",
      children: i
    }) : /* @__PURE__ */ t("div", {
      "data-slot": "history-groups",
      className: "flex min-w-0 flex-col gap-4",
      children: a.map((g) => /* @__PURE__ */ o("section", {
        "data-slot": "history-group",
        "aria-label": g.label,
        className: "flex min-w-0 flex-col gap-2",
        children: [/* @__PURE__ */ t(Te, { label: g.label }), /* @__PURE__ */ t("div", {
          className: "flex min-w-0 flex-col gap-4",
          children: g.events.map((x, W) => /* @__PURE__ */ t(Ae, {
            event: x,
            threshold: l,
            isLastInGroup: W === g.events.length - 1,
            position: w.get(x.id) ?? 1,
            total: f,
            expanded: B.has(x.id),
            onExpandedChange: (Z) => U(x.id, Z)
          }, x.id))
        })]
      }, g.id))
    })]
  });
});
V.displayName = "History";
function Le(e) {
  return { onExpandedEventIdsChange: (a) => {
    e.dispatchEvent(new CustomEvent("expanded-event-ids-change", {
      detail: a,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function $e(e) {
  const { _hostElement: a, ...r } = e, n = I.useMemo(() => a ? Le(a) : {}, [a]);
  return I.createElement(V, {
    ...r,
    ...n
  });
}
var b = {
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
    for (const r of Array.from(this.childNodes))
      r.nodeType === Node.TEXT_NODE && !r.textContent?.trim() || e.push(r);
    const a = document.createElement("div");
    for (a.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((r) => this._childrenContainer.appendChild(r)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(a), this._root = oe(a), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, a, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(b).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, a) {
    const r = b[e] || "string";
    this._props[e] = ne(a, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const a = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = b[e] || "string";
    return M(this.getAttribute(a), r);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [r, n] of Object.entries(b)) if (r in this._props) e[r] = this._props[r];
    else {
      const s = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = M(this.getAttribute(s), n);
    }
    const a = I.createElement($e, {
      ...e,
      _hostElement: this
    }, I.createElement("span", {
      ref: (r) => {
        r && this._childrenContainer && r.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(a);
  }
};
for (const e of Object.keys(b)) Object.defineProperty(q.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(a) {
    this._setProp(e, a);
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