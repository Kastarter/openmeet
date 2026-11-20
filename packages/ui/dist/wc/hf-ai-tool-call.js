import { a as A } from "./rolldown-runtime.js";
import { i as T, t as _ } from "./vendor/react.js";
import { t as j } from "./dist.js";
import { t as v } from "./createLucideIcon.js";
import { t as k } from "./check.js";
import { t as w } from "./chevron-down.js";
import { t as O } from "./chevron-right.js";
import { t as y } from "./circle-alert.js";
import { t as S } from "./clock.js";
import { n as i } from "./utils.js";
import { n as f } from "./AICodeBlock.js";
import { a as z, i as E, o as L, t as V, u as R } from "./_shared.js";
import { t as q } from "./use-controllable-state.js";
import { t as B } from "./proxy.js";
import { t as D } from "./AnimatePresence.js";
var H = [["path", {
  d: "m16 18 6-6-6-6",
  key: "eg8j8"
}], ["path", {
  d: "m8 6-6 6 6 6",
  key: "ppft3o"
}]], x = v("code", H), W = [["path", {
  d: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z",
  key: "1ngwbx"
}]], F = v("wrench", W), t = _(), M = j("overflow-hidden rounded-xl border transition-colors", {
  variants: { status: {
    pending: "border-border bg-muted",
    running: "border-primary bg-primary/10",
    success: "border-success/50 bg-success/10",
    error: "border-destructive/50 bg-destructive/10"
  } },
  defaultVariants: { status: "pending" }
}), P = j("size-4", {
  variants: { status: {
    pending: "text-muted-foreground",
    running: "text-primary animate-spin motion-reduce:animate-none",
    success: "text-success",
    error: "text-destructive"
  } },
  defaultVariants: { status: "pending" }
});
function N({ status: e, className: r }) {
  const s = i(P({ status: e }), r);
  switch (e) {
    case "running":
      return /* @__PURE__ */ (0, t.jsx)(S, { className: s });
    case "success":
      return /* @__PURE__ */ (0, t.jsx)(k, { className: i(s, "delight-check-bounce motion-reduce:!animate-none") });
    case "error":
      return /* @__PURE__ */ (0, t.jsx)(y, { className: i(s, "delight-shake motion-reduce:!animate-none") });
    default:
      return /* @__PURE__ */ (0, t.jsx)(F, { className: s });
  }
}
N.displayName = "StatusIcon";
function C({ toolName: e, status: r, isOpen: s, onToggle: a, className: n }) {
  return /* @__PURE__ */ (0, t.jsxs)("button", {
    type: "button",
    onClick: a,
    "aria-expanded": s,
    className: i("flex items-center justify-between w-full px-4 py-3 transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring", n),
    children: [/* @__PURE__ */ (0, t.jsxs)("div", {
      className: "flex items-center gap-3",
      children: [/* @__PURE__ */ (0, t.jsx)(N, {
        status: r,
        "aria-hidden": "true"
      }), /* @__PURE__ */ (0, t.jsxs)("div", {
        className: "flex flex-col items-start",
        children: [/* @__PURE__ */ (0, t.jsx)("span", {
          className: "text-sm font-medium text-foreground",
          children: e
        }), /* @__PURE__ */ (0, t.jsx)("span", {
          className: "text-xs text-text-quaternary",
          children: {
            pending: "Pending",
            running: "Running...",
            success: "Completed",
            error: "Failed"
          }[r]
        })]
      })]
    }), s ? /* @__PURE__ */ (0, t.jsx)(w, {
      className: "size-4 text-muted-foreground",
      "aria-hidden": "true"
    }) : /* @__PURE__ */ (0, t.jsx)(O, {
      className: "size-4 text-muted-foreground rtl:rotate-180",
      "aria-hidden": "true"
    })]
  });
}
C.displayName = "AIToolCallHeader";
function d({ title: e, icon: r, children: s, className: a }) {
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    className: i("space-y-2", a),
    children: [/* @__PURE__ */ (0, t.jsxs)("div", {
      className: "flex items-center gap-2 text-xs font-medium text-text-quaternary uppercase tracking-wide",
      children: [r, e]
    }), s]
  });
}
d.displayName = "ToolCallSection";
function g(e) {
  return typeof e == "string" ? e : JSON.stringify(e, null, 2);
}
function m({ toolPart: e, defaultOpen: r = !1, open: s, onOpenChange: a, className: n }) {
  const [o, l] = q({
    value: s,
    defaultValue: r,
    onChange: a
  }), p = e.status || "pending", I = () => {
    l(!o);
  };
  return /* @__PURE__ */ (0, t.jsxs)("div", {
    "data-slot": "ai-tool-call",
    className: i(M({ status: p }), n),
    children: [/* @__PURE__ */ (0, t.jsx)(C, {
      toolName: e.toolName,
      status: p,
      isOpen: o,
      onToggle: I
    }), /* @__PURE__ */ (0, t.jsx)(D, { children: o && /* @__PURE__ */ (0, t.jsx)(B.div, {
      initial: {
        height: 0,
        opacity: 0
      },
      animate: {
        height: "auto",
        opacity: 1
      },
      exit: {
        height: 0,
        opacity: 0
      },
      transition: { duration: 0.2 },
      className: "overflow-hidden",
      children: /* @__PURE__ */ (0, t.jsxs)("div", {
        className: "px-4 pb-4 space-y-4",
        children: [
          /* @__PURE__ */ (0, t.jsxs)("div", {
            className: "text-xs text-muted-foreground font-mono",
            children: ["ID: ", e.toolCallId]
          }),
          e.args && Object.keys(e.args).length > 0 && /* @__PURE__ */ (0, t.jsx)(d, {
            title: "Input",
            icon: /* @__PURE__ */ (0, t.jsx)(x, { className: "size-3" }),
            children: /* @__PURE__ */ (0, t.jsx)(f, {
              code: g(e.args),
              language: "json",
              showHeader: !1,
              showCopyButton: !0,
              size: "sm"
            })
          }),
          e.result !== void 0 && /* @__PURE__ */ (0, t.jsx)(d, {
            title: "Output",
            icon: /* @__PURE__ */ (0, t.jsx)(x, { className: "size-3" }),
            children: /* @__PURE__ */ (0, t.jsx)(f, {
              code: g(e.result),
              language: "json",
              showHeader: !1,
              showCopyButton: !0,
              size: "sm"
            })
          }),
          e.error && /* @__PURE__ */ (0, t.jsx)("div", {
            className: "p-3 rounded-lg bg-destructive/20 border border-destructive/50",
            children: /* @__PURE__ */ (0, t.jsxs)("div", {
              className: "flex items-start gap-2",
              children: [/* @__PURE__ */ (0, t.jsx)(y, { className: "size-4 text-destructive mt-0.5 shrink-0" }), /* @__PURE__ */ (0, t.jsx)("p", {
                className: "text-sm text-destructive",
                children: e.error
              })]
            })
          })
        ]
      })
    }) })]
  });
}
m.displayName = "AIToolCall";
function J({ toolCalls: e, defaultAllOpen: r = !1, className: s }) {
  return /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "ai-tool-call-list",
    className: i("space-y-2", s),
    children: e.map((a) => /* @__PURE__ */ (0, t.jsx)(m, {
      toolPart: a,
      defaultOpen: r
    }, a.toolCallId))
  });
}
J.displayName = "AIToolCallList";
var c = /* @__PURE__ */ A(T(), 1), u = {
  toolPart: "json",
  defaultOpen: "boolean",
  open: "boolean"
}, K = {
  error: !0,
  pending: !0,
  running: !0,
  success: !0
};
function h(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function U(e) {
  return typeof e == "string" && e in K;
}
function $(e) {
  if (!h(e)) return;
  const { args: r, error: s, result: a, status: n, toolCallId: o, toolName: l } = e;
  if (!(typeof o != "string" || o.length === 0) && !(typeof l != "string" || l.length === 0) && !(n !== void 0 && !U(n)) && !(r !== void 0 && !h(r)))
    return {
      args: r,
      error: typeof s == "string" ? s : void 0,
      result: a,
      status: n,
      toolCallId: o,
      toolName: l
    };
}
var b = class extends V {
  get propDefs() {
    return u;
  }
  static get observedAttributes() {
    return Object.keys(u).map(E);
  }
  _renderReact() {
    const e = this._readAllProps(), r = $(e.toolPart);
    return r ? c.createElement(m, {
      toolPart: r,
      defaultOpen: e.defaultOpen ?? !1,
      open: e.open,
      onOpenChange: (s) => z(this, "open-change", s)
    }) : c.createElement(c.Fragment);
  }
};
L(b, u);
R("hf-ai-tool-call", b);
export {
  b as AIToolCallWC,
  b as default
};

//# sourceMappingURL=hf-ai-tool-call.js.map