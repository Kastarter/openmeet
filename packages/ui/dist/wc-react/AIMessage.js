import { t as D } from "./dist.js";
import { t as J } from "./check.js";
import { t as K } from "./FileTypeIcon.js";
import { t as Q } from "./copy.js";
import { t as X } from "./list.js";
import { n as Z, t as _ } from "./thumbs-up.js";
import { t as ee } from "./Avatar.js";
import { f as o } from "./_shared.js";
import { t as se } from "./create-safe-context.js";
import { t as te } from "./AITypingIndicator.js";
import { n as ae } from "./interaction-context.js";
import { t as ne } from "./markdown-renderer.js";
import * as c from "react";
import { forwardRef as P } from "react";
import { Fragment as re, jsx as s, jsxs as u } from "react/jsx-runtime";
var ie = D("flex items-start w-full", {
  variants: { type: {
    received: "justify-start",
    sent: "justify-end"
  } },
  defaultVariants: { type: "received" }
}), V = "min-w-0 max-w-full break-words [overflow-wrap:anywhere]", oe = D("flex min-w-0 max-w-[min(720px,100%)] flex-col gap-1 overflow-hidden px-4 py-3 rounded-2xl", {
  variants: { type: {
    received: "bg-muted rounded-es-sm",
    sent: "bg-primary text-primary-foreground rounded-ee-sm"
  } },
  defaultVariants: { type: "received" }
}), [b, Ne] = se("AIMessage");
function N({ children: e, className: a }) {
  const t = c.useContext(b)?.type ?? "received";
  return /* @__PURE__ */ s("div", {
    "data-slot": "ai-message-bubble",
    "data-message-type": t,
    className: o(oe({ type: t }), a),
    children: e
  });
}
N.displayName = "AIMessage.Bubble";
function v({ icon: e, onClick: a, active: t, count: n, label: r, className: i }) {
  return /* @__PURE__ */ u("button", {
    type: "button",
    onClick: a,
    "aria-label": r,
    "aria-pressed": t,
    className: o("flex items-center justify-center gap-1 px-2.5 py-2 min-w-11 min-h-11 rounded-full bg-muted hover:bg-accent delight-click-ripple transition-all duration-150 ease-out hover:scale-110 active:scale-95 motion-reduce:hover:scale-100 motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring", t && "bg-primary/10 text-primary delight-check-bounce motion-reduce:!animate-none", i),
    children: [e, n !== void 0 && n > 0 && /* @__PURE__ */ s("span", {
      className: "text-xs font-medium text-muted-foreground",
      children: n
    })]
  });
}
function I({ reactions: e, onReactionClick: a, className: t }) {
  return e?.length ? /* @__PURE__ */ s("div", {
    "data-slot": "ai-message-reactions",
    className: o("flex items-center gap-1", t),
    children: e.map((n) => /* @__PURE__ */ u("button", {
      type: "button",
      onClick: () => a?.(n.emoji),
      "aria-label": `React with ${n.emoji}${n.count > 1 ? `, ${n.count} reactions` : ""}`,
      "aria-pressed": n.reacted,
      className: o("flex items-center gap-1 px-2.5 py-1.5 min-h-11 rounded-full bg-muted hover:bg-accent text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring", n.reacted && "bg-primary/10"),
      children: [/* @__PURE__ */ s("span", {
        "aria-hidden": "true",
        children: n.emoji
      }), n.count > 1 && /* @__PURE__ */ s("span", {
        className: "text-xs text-muted-foreground",
        children: n.count
      })]
    }, n.emoji))
  }) : null;
}
I.displayName = "AIMessage.Reactions";
function w({ onClick: e, active: a, className: t }) {
  return /* @__PURE__ */ s(v, {
    icon: /* @__PURE__ */ s(_, {
      className: "size-4 text-text-quaternary",
      "aria-hidden": "true"
    }),
    onClick: e,
    active: a,
    label: "Thumbs up",
    className: t
  });
}
w.displayName = "AIMessage.ThumbsUp";
function M({ onClick: e, active: a, className: t }) {
  return /* @__PURE__ */ s(v, {
    icon: /* @__PURE__ */ s(Z, {
      className: "size-4 text-text-quaternary",
      "aria-hidden": "true"
    }),
    onClick: e,
    active: a,
    label: "Thumbs down",
    className: t
  });
}
M.displayName = "AIMessage.ThumbsDown";
function C({ onClick: e, className: a }) {
  const [t, n] = c.useState(!1), r = c.useRef(void 0);
  c.useEffect(() => () => clearTimeout(r.current), []);
  const i = c.useCallback(() => {
    e?.(), n(!0), clearTimeout(r.current), r.current = setTimeout(() => n(!1), 2e3);
  }, [e]);
  return /* @__PURE__ */ s(v, {
    icon: t ? /* @__PURE__ */ s(J, {
      className: "size-4 text-success delight-bounce-in motion-reduce:animate-none",
      "aria-hidden": "true"
    }) : /* @__PURE__ */ s(Q, {
      className: "size-4 text-secondary-foreground",
      "aria-hidden": "true"
    }),
    onClick: i,
    label: t ? "Copied to clipboard" : "Copy message",
    className: a
  });
}
C.displayName = "AIMessage.CopyButton";
function k({ onClick: e, className: a }) {
  return /* @__PURE__ */ s(v, {
    icon: /* @__PURE__ */ s(X, {
      className: "size-4 text-secondary-foreground",
      "aria-hidden": "true"
    }),
    onClick: e,
    label: "Show list",
    className: a
  });
}
k.displayName = "AIMessage.ListButton";
function T({ children: e, className: a }) {
  const t = c.useContext(b);
  return /* @__PURE__ */ s("div", {
    "data-slot": "ai-message-actions",
    role: "toolbar",
    "aria-label": "Message actions",
    className: o("flex items-center gap-0.5 rounded-full overflow-hidden", a),
    children: e ?? (t && /* @__PURE__ */ u(re, { children: [
      /* @__PURE__ */ s(w, {
        onClick: t.onThumbsUp,
        active: t.thumbsUpActive
      }),
      /* @__PURE__ */ s(M, {
        onClick: t.onThumbsDown,
        active: t.thumbsDownActive
      }),
      /* @__PURE__ */ s(C, { onClick: t.onCopy }),
      /* @__PURE__ */ s(k, { onClick: t.onShowList })
    ] }))
  });
}
T.displayName = "AIMessage.Actions";
function R({ className: e }) {
  return /* @__PURE__ */ s("div", {
    "data-slot": "ai-message-typing-indicator",
    className: o("flex items-center gap-1 motion-reduce:animate-none", e),
    children: /* @__PURE__ */ s(te, {
      size: "sm",
      color: "var(--muted-foreground)"
    })
  });
}
R.displayName = "AIMessage.TypingIndicator";
function j({ attachment: e, messageType: a = "received", onClick: t, className: n }) {
  const i = (() => {
    if (e.extension) return e.extension;
    const l = e.name.split(".");
    return l.length > 1 ? l[l.length - 1] : "";
  })(), d = a === "sent" ? "bg-primary/10 border border-primary-foreground/20 rounded-2xl" : "bg-muted rounded-2xl";
  return /* @__PURE__ */ u("button", {
    type: "button",
    "data-slot": "ai-message-attachment-preview",
    onClick: t,
    "aria-label": `Attachment: ${e.name}, ${e.size}`,
    className: o("flex items-center gap-3 p-3 min-h-11 hover:bg-accent transition-colors w-full max-w-[320px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring", d, n),
    children: [e.thumbnailUrl ? /* @__PURE__ */ s("img", {
      src: e.thumbnailUrl,
      alt: e.name,
      className: "size-10 rounded-md object-cover"
    }) : /* @__PURE__ */ s(K, {
      extension: i,
      size: "md",
      className: "shrink-0"
    }), /* @__PURE__ */ u("div", {
      className: "flex flex-col items-start min-w-0",
      children: [/* @__PURE__ */ s("span", {
        className: "text-sm font-medium text-secondary-foreground truncate w-full",
        children: e.name
      }), /* @__PURE__ */ s("span", {
        className: "text-sm text-muted-foreground",
        children: e.size
      })]
    })]
  });
}
j.displayName = "AIMessage.AttachmentPreview";
function z({ attachments: e, messageType: a = "received", onAttachmentClick: t, className: n }) {
  return e?.length ? /* @__PURE__ */ s("div", {
    "data-slot": "ai-message-attachments",
    className: o("flex flex-col gap-2 mt-1", n),
    children: e.map((r) => /* @__PURE__ */ s(j, {
      attachment: r,
      messageType: a,
      onClick: () => t?.(r)
    }, r.id))
  }) : null;
}
z.displayName = "AIMessage.Attachments";
function B({ isAgent: e, ...a }) {
  return /* @__PURE__ */ s(ee, {
    "data-slot": "ai-message-avatar",
    ...a,
    size: "md",
    indicator: e ? "verified" : a.indicator
  });
}
B.displayName = "AIMessage.Avatar";
function $({ children: e, content: a, markdown: t, onInteraction: n, className: r }) {
  const i = c.useContext(b)?.type ?? "received", d = i === "sent", l = t ?? i === "received", m = a ?? (typeof e == "string" ? e : ""), f = d ? "inverted" : "default";
  return /* @__PURE__ */ s("div", {
    "data-slot": "ai-message-content",
    className: o("w-full", V, r),
    children: l && m ? /* @__PURE__ */ s(ae, {
      onInteraction: n,
      children: /* @__PURE__ */ s(ne, {
        variant: f,
        className: o("text-base", d ? "text-primary-foreground" : "text-foreground"),
        children: m
      })
    }) : m ? /* @__PURE__ */ s("p", {
      className: o("text-sm leading-5 whitespace-pre-wrap", V, d ? "text-primary-foreground" : "text-foreground"),
      children: m
    }) : e
  });
}
$.displayName = "AIMessage.Content";
function S({ senderName: e, timestamp: a, avatar: t, className: n }) {
  const r = c.useContext(b), i = r?.type === "sent";
  return r?.compact ?? !1 ? null : /* @__PURE__ */ u("div", {
    "data-slot": "ai-message-header",
    className: o("flex items-center justify-between w-full", n),
    children: [/* @__PURE__ */ u("div", {
      className: "flex items-center gap-2 min-w-0 flex-1",
      children: [t && /* @__PURE__ */ s("div", {
        className: "shrink-0",
        children: t
      }), /* @__PURE__ */ s("span", {
        className: o("text-sm font-medium truncate", i ? "text-primary-foreground" : "text-secondary-foreground"),
        children: i ? e ?? "You" : e
      })]
    }), a && /* @__PURE__ */ s("span", {
      className: o("text-xs shrink-0", i ? "text-primary-foreground/90" : "text-muted-foreground"),
      children: a
    })]
  });
}
S.displayName = "AIMessage.Header";
var U = P(({ type: e = "received", isAgent: a = !1, compact: t = !1, isTyping: n = !1, onThumbsUp: r, onThumbsDown: i, onCopy: d, onShowList: l, thumbsUpActive: m, thumbsDownActive: f, children: p, className: g, ...h }, y) => {
  const x = e === "sent", A = c.useMemo(() => ({
    type: e,
    isAgent: a,
    compact: t,
    isTyping: n,
    onThumbsUp: r,
    onThumbsDown: i,
    onCopy: d,
    onShowList: l,
    thumbsUpActive: m,
    thumbsDownActive: f
  }), [
    e,
    a,
    t,
    n,
    r,
    i,
    d,
    l,
    m,
    f
  ]);
  return /* @__PURE__ */ s(b.Provider, {
    value: A,
    children: /* @__PURE__ */ s("div", {
      ref: y,
      "data-slot": "ai-message",
      className: o(ie({ type: e }), x ? "pe-2" : "ps-0", x ? "delight-slide-in-end" : "delight-slide-up", g),
      ...h,
      children: /* @__PURE__ */ s("div", {
        className: o("flex min-w-0 max-w-full flex-col gap-1.5 items-start", x && "items-end"),
        children: p
      })
    })
  });
});
U.displayName = "AIMessage.Root";
var E = P(({ type: e = "received", content: a, senderName: t, timestamp: n, avatar: r, isAgent: i = !1, compact: d = !1, isTyping: l = !1, markdown: m, onInteraction: f, attachments: p, reactions: g, showActions: h = !1, onThumbsUp: y, onThumbsDown: x, onCopy: A, onShowList: L, onReactionClick: F, onAttachmentClick: H, thumbsUpActive: q, thumbsDownActive: O, className: W, ...Y }, G) => /* @__PURE__ */ u(U, {
  ref: G,
  type: e,
  isAgent: i,
  compact: d,
  isTyping: l,
  onThumbsUp: y,
  onThumbsDown: x,
  onCopy: A,
  onShowList: L,
  thumbsUpActive: q,
  thumbsDownActive: O,
  className: W,
  ...Y,
  children: [
    e !== "sent" && !d && r && (c.isValidElement(r) ? r : /* @__PURE__ */ s(B, {
      ...r,
      isAgent: i
    })),
    /* @__PURE__ */ u(N, { children: [(e !== "sent" || t || n) && /* @__PURE__ */ s(S, {
      senderName: t,
      timestamp: n
    }), l ? /* @__PURE__ */ s(R, {}) : a && /* @__PURE__ */ s($, {
      content: a,
      markdown: m,
      onInteraction: f
    })] }),
    !l && p && p.length > 0 && /* @__PURE__ */ s(z, {
      attachments: p,
      messageType: e ?? "received",
      onAttachmentClick: H
    }),
    !l && (h || g?.length) && /* @__PURE__ */ u("div", {
      className: "flex items-center gap-1",
      children: [h && i && /* @__PURE__ */ s(T, {}), g && g.length > 0 && /* @__PURE__ */ s(I, {
        reactions: g,
        onReactionClick: F
      })]
    })
  ]
}));
E.displayName = "AIMessage";
var Ie = Object.assign(E, {
  Root: U,
  Bubble: N,
  Header: S,
  Avatar: B,
  Content: $,
  Actions: T,
  Reactions: I,
  Attachments: z,
  AttachmentPreview: j,
  TypingIndicator: R,
  CopyButton: C,
  ThumbsUp: w,
  ThumbsDown: M,
  ListButton: k
});
export {
  Ie as t
};

//# sourceMappingURL=AIMessage.js.map