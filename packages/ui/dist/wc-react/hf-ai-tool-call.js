import { t as y } from "./dist.js";
import { t as N } from "./createLucideIcon.js";
import { t as k } from "./check.js";
import { t as w } from "./chevron-down.js";
import { t as O } from "./chevron-right.js";
import { t as C } from "./circle-alert.js";
import { t as S } from "./clock.js";
import { a as j, f as l, i as z, o as _, t as L, u as R } from "./_shared.js";
import { n as g } from "./AICodeBlock.js";
import { t as V } from "./use-controllable-state.js";
import { t as E } from "./proxy.js";
import { t as B } from "./AnimatePresence.js";
import d from "react";
import { jsx as t, jsxs as n } from "react/jsx-runtime";
var D = [["path", {
  d: "m16 18 6-6-6-6",
  key: "eg8j8"
}], ["path", {
  d: "m8 6-6 6 6 6",
  key: "ppft3o"
}]], h = N("code", D), H = [["path", {
  d: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z",
  key: "1ngwbx"
}]], W = N("wrench", H), F = y("overflow-hidden rounded-xl border transition-colors", {
  variants: { status: {
    pending: "border-border bg-muted",
    running: "border-primary bg-primary/10",
    success: "border-success/50 bg-success/10",
    error: "border-destructive/50 bg-destructive/10"
  } },
  defaultVariants: { status: "pending" }
}), q = y("size-4", {
  variants: { status: {
    pending: "text-muted-foreground",
    running: "text-primary animate-spin motion-reduce:animate-none",
    success: "text-success",
    error: "text-destructive"
  } },
  defaultVariants: { status: "pending" }
});
function b({ status: e, className: a }) {
  const r = l(q({ status: e }), a);
  switch (e) {
    case "running":
      return /* @__PURE__ */ t(S, { className: r });
    case "success":
      return /* @__PURE__ */ t(k, { className: l(r, "delight-check-bounce motion-reduce:!animate-none") });
    case "error":
      return /* @__PURE__ */ t(C, { className: l(r, "delight-shake motion-reduce:!animate-none") });
    default:
      return /* @__PURE__ */ t(W, { className: r });
  }
}
b.displayName = "StatusIcon";
function I({ toolName: e, status: a, isOpen: r, onToggle: s, className: o }) {
  return /* @__PURE__ */ n("button", {
    type: "button",
    onClick: s,
    "aria-expanded": r,
    className: l("flex items-center justify-between w-full px-4 py-3 transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring", o),
    children: [/* @__PURE__ */ n("div", {
      className: "flex items-center gap-3",
      children: [/* @__PURE__ */ t(b, {
        status: a,
        "aria-hidden": "true"
      }), /* @__PURE__ */ n("div", {
        className: "flex flex-col items-start",
        children: [/* @__PURE__ */ t("span", {
          className: "text-sm font-medium text-foreground",
          children: e
        }), /* @__PURE__ */ t("span", {
          className: "text-xs text-text-quaternary",
          children: {
            pending: "Pending",
            running: "Running...",
            success: "Completed",
            error: "Failed"
          }[a]
        })]
      })]
    }), r ? /* @__PURE__ */ t(w, {
      className: "size-4 text-muted-foreground",
      "aria-hidden": "true"
    }) : /* @__PURE__ */ t(O, {
      className: "size-4 text-muted-foreground rtl:rotate-180",
      "aria-hidden": "true"
    })]
  });
}
I.displayName = "AIToolCallHeader";
function u({ title: e, icon: a, children: r, className: s }) {
  return /* @__PURE__ */ n("div", {
    className: l("space-y-2", s),
    children: [/* @__PURE__ */ n("div", {
      className: "flex items-center gap-2 text-xs font-medium text-text-quaternary uppercase tracking-wide",
      children: [a, e]
    }), r]
  });
}
u.displayName = "ToolCallSection";
function v(e) {
  return typeof e == "string" ? e : JSON.stringify(e, null, 2);
}
function p({ toolPart: e, defaultOpen: a = !1, open: r, onOpenChange: s, className: o }) {
  const [i, c] = V({
    value: r,
    defaultValue: a,
    onChange: s
  }), f = e.status || "pending", T = () => {
    c(!i);
  };
  return /* @__PURE__ */ n("div", {
    "data-slot": "ai-tool-call",
    className: l(F({ status: f }), o),
    children: [/* @__PURE__ */ t(I, {
      toolName: e.toolName,
      status: f,
      isOpen: i,
      onToggle: T
    }), /* @__PURE__ */ t(B, { children: i && /* @__PURE__ */ t(E.div, {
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
      children: /* @__PURE__ */ n("div", {
        className: "px-4 pb-4 space-y-4",
        children: [
          /* @__PURE__ */ n("div", {
            className: "text-xs text-muted-foreground font-mono",
            children: ["ID: ", e.toolCallId]
          }),
          e.args && Object.keys(e.args).length > 0 && /* @__PURE__ */ t(u, {
            title: "Input",
            icon: /* @__PURE__ */ t(h, { className: "size-3" }),
            children: /* @__PURE__ */ t(g, {
              code: v(e.args),
              language: "json",
              showHeader: !1,
              showCopyButton: !0,
              size: "sm"
            })
          }),
          e.result !== void 0 && /* @__PURE__ */ t(u, {
            title: "Output",
            icon: /* @__PURE__ */ t(h, { className: "size-3" }),
            children: /* @__PURE__ */ t(g, {
              code: v(e.result),
              language: "json",
              showHeader: !1,
              showCopyButton: !0,
              size: "sm"
            })
          }),
          e.error && /* @__PURE__ */ t("div", {
            className: "p-3 rounded-lg bg-destructive/20 border border-destructive/50",
            children: /* @__PURE__ */ n("div", {
              className: "flex items-start gap-2",
              children: [/* @__PURE__ */ t(C, { className: "size-4 text-destructive mt-0.5 shrink-0" }), /* @__PURE__ */ t("p", {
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
p.displayName = "AIToolCall";
function P({ toolCalls: e, defaultAllOpen: a = !1, className: r }) {
  return /* @__PURE__ */ t("div", {
    "data-slot": "ai-tool-call-list",
    className: l("space-y-2", r),
    children: e.map((s) => /* @__PURE__ */ t(p, {
      toolPart: s,
      defaultOpen: a
    }, s.toolCallId))
  });
}
P.displayName = "AIToolCallList";
var m = {
  toolPart: "json",
  defaultOpen: "boolean",
  open: "boolean"
}, J = {
  error: !0,
  pending: !0,
  running: !0,
  success: !0
};
function x(e) {
  return typeof e == "object" && e !== null && !Array.isArray(e);
}
function K(e) {
  return typeof e == "string" && e in J;
}
function M(e) {
  if (!x(e)) return;
  const { args: a, error: r, result: s, status: o, toolCallId: i, toolName: c } = e;
  if (!(typeof i != "string" || i.length === 0) && !(typeof c != "string" || c.length === 0) && !(o !== void 0 && !K(o)) && !(a !== void 0 && !x(a)))
    return {
      args: a,
      error: typeof r == "string" ? r : void 0,
      result: s,
      status: o,
      toolCallId: i,
      toolName: c
    };
}
var A = class extends L {
  get propDefs() {
    return m;
  }
  static get observedAttributes() {
    return Object.keys(m).map(z);
  }
  _renderReact() {
    const e = this._readAllProps(), a = M(e.toolPart);
    return a ? d.createElement(p, {
      toolPart: a,
      defaultOpen: e.defaultOpen ?? !1,
      open: e.open,
      onOpenChange: (r) => j(this, "open-change", r)
    }) : d.createElement(d.Fragment);
  }
};
_(A, m);
R("hf-ai-tool-call", A);
export {
  A as AIToolCallWC,
  A as default
};

//# sourceMappingURL=hf-ai-tool-call.js.map