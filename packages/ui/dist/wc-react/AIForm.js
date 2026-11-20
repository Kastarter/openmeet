import { t as z } from "./check.js";
import { t as v } from "./chevron-down.js";
import { t as C } from "./chevron-up.js";
import { t as k } from "./Button.js";
import { d as F, f as m, m as b } from "./_shared.js";
import { a as R, c as $, d as D, f as j, h as L, i as V, l as B, m as G, n as T, o as A, p as P, r as U, s as _, t as O, u as H } from "./SelectGroupLabel.js";
import { t as E } from "./Separator.js";
import { t as x } from "./label.js";
import { t as h } from "./input3.js";
import { t as J } from "./textarea.js";
import { r as K } from "./interaction-context.js";
import { t as M } from "./checkbox.js";
import * as c from "react";
import { jsx as a, jsxs as s } from "react/jsx-runtime";
var Q = L, W = c.forwardRef(({ className: e, ...r }, l) => /* @__PURE__ */ a(T, {
  ref: l,
  "data-slot": "select-group",
  className: m("scroll-my-1 p-1", e),
  ...r
}));
W.displayName = "Select.Group";
var g = c.forwardRef(({ className: e, ...r }, l) => /* @__PURE__ */ a(P, {
  ref: l,
  "data-slot": "select-value",
  className: m("flex flex-1 text-left", e),
  ...r
}));
g.displayName = "Select.Value";
var S = c.forwardRef(({ className: e, size: r = "md", shape: l = "rounded", state: t = "default", children: o, ...u }, n) => /* @__PURE__ */ s(G, {
  ref: n,
  "data-slot": "select-trigger",
  "data-size": r,
  "data-shape": l,
  "data-state": t,
  "aria-invalid": t === "error" || void 0,
  className: m("flex w-full items-center justify-between gap-1.5 outline-none", "bg-background border shadow-xs transition-[color,border-color,box-shadow] duration-200 ease-out motion-reduce:transition-none", "not-disabled:hover:border-ring/50", "disabled:cursor-not-allowed disabled:opacity-50", "*:data-[slot=select-value]:flex *:data-[slot=select-value]:flex-1 *:data-[slot=select-value]:items-center", "data-[placeholder]:text-muted-foreground", r === "xs" && "h-7 px-3 py-1 text-xs", r === "sm" && "h-8 px-3 py-1.5 text-xs", r === "md" && "h-9 px-3 py-2 text-xs", r === "lg" && "h-10 px-3 py-2.5 text-sm", l === "rounded" && "rounded-xl", l === "round" && "rounded-full", t === "default" && "border-input", t === "success" && "border-success", t === "error" && "border-destructive", "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]", t === "error" && "focus-visible:ring-destructive/20", e),
  ...u,
  children: [o, /* @__PURE__ */ a(j, { render: /* @__PURE__ */ a(v, { className: "size-4 shrink-0 text-muted-foreground" }) })]
}));
S.displayName = "Select.Trigger";
var N = c.forwardRef(({ className: e, children: r, side: l = "bottom", sideOffset: t = 4, align: o = "center", alignOffset: u = 0, alignItemWithTrigger: n = !0, ...d }, i) => /* @__PURE__ */ a(D, { children: /* @__PURE__ */ a(H, {
  side: l,
  sideOffset: t,
  align: o,
  alignOffset: u,
  alignItemWithTrigger: n,
  className: "isolate z-50",
  children: /* @__PURE__ */ s(B, {
    ref: i,
    "data-slot": "select-popup",
    className: m("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 motion-reduce:animate-none ring-foreground/10 min-w-36 rounded-md shadow-md ring-1 duration-100 relative isolate z-50 max-h-(--available-height) w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto", e),
    ...d,
    children: [
      /* @__PURE__ */ a(w, {}),
      /* @__PURE__ */ a($, { children: r }),
      /* @__PURE__ */ a(q, {})
    ]
  })
}) }));
N.displayName = "Select.Popup";
var X = c.forwardRef(({ className: e, ...r }, l) => /* @__PURE__ */ a(O, {
  ref: l,
  "data-slot": "select-group-label",
  className: m("text-muted-foreground px-2 py-1.5 text-xs", e),
  ...r
}));
X.displayName = "Select.GroupLabel";
var y = c.forwardRef(({ className: e, children: r, ...l }, t) => /* @__PURE__ */ s(_, {
  ref: t,
  "data-slot": "select-item",
  className: m("focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground transition-colors duration-75 ease-out motion-reduce:transition-none gap-2 rounded-sm py-1.5 pe-8 ps-2 text-sm [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2 relative flex w-full cursor-default items-center outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", e),
  ...l,
  children: [/* @__PURE__ */ a(R, {
    className: "flex flex-1 gap-2 shrink-0 whitespace-nowrap",
    children: r
  }), /* @__PURE__ */ a(A, {
    render: /* @__PURE__ */ a("span", { className: "pointer-events-none absolute end-2 flex size-4 items-center justify-center" }),
    children: /* @__PURE__ */ a(z, { className: "pointer-events-none animate-in zoom-in-75 fade-in duration-150 motion-reduce:animate-none" })
  })]
}));
y.displayName = "Select.Item";
var Y = c.forwardRef(({ className: e, ...r }, l) => /* @__PURE__ */ a(E, {
  ref: l,
  "data-slot": "select-separator",
  className: m("bg-border -mx-1 my-1 h-px pointer-events-none", e),
  ...r
}));
Y.displayName = "Select.Separator";
var w = c.forwardRef(({ className: e, ...r }, l) => /* @__PURE__ */ a(U, {
  ref: l,
  "data-slot": "select-scroll-up-button",
  className: m("bg-popover z-10 flex cursor-default items-center justify-center py-1 [&_svg:not([class*='size-'])]:size-4 top-0 w-full", e),
  ...r,
  children: /* @__PURE__ */ a(C, {})
}));
w.displayName = "Select.ScrollUpButton";
var q = c.forwardRef(({ className: e, ...r }, l) => /* @__PURE__ */ a(V, {
  ref: l,
  "data-slot": "select-scroll-down-button",
  className: m("bg-popover z-10 flex cursor-default items-center justify-center py-1 [&_svg:not([class*='size-'])]:size-4 bottom-0 w-full", e),
  ...r,
  children: /* @__PURE__ */ a(v, {})
}));
q.displayName = "Select.ScrollDownButton";
function Z(e) {
  return e.defaultValue !== void 0 ? e.defaultValue : e.type === "checkbox" ? !1 : "";
}
function f({ id: e, htmlFor: r, label: l, required: t }) {
  return /* @__PURE__ */ s(x, {
    id: e,
    htmlFor: r,
    children: [l, t && /* @__PURE__ */ a("span", {
      className: "text-destructive ml-0.5",
      "aria-hidden": "true",
      children: "*"
    })]
  });
}
function ee({ field: e, value: r, onChange: l }) {
  const t = c.useId(), o = `${t}-label`, u = c.useCallback((n) => {
    l(e.name, n);
  }, [l, e.name]);
  switch (e.type) {
    case "text":
    case "email":
    case "date":
      return /* @__PURE__ */ s("div", {
        className: "flex flex-col gap-1.5",
        children: [/* @__PURE__ */ a(f, {
          id: o,
          htmlFor: t,
          label: e.label,
          required: e.required
        }), /* @__PURE__ */ a(h, {
          id: t,
          type: e.type,
          name: e.name,
          placeholder: e.placeholder,
          required: e.required,
          "aria-required": e.required,
          value: String(r ?? ""),
          onChange: (n) => u(n.target.value),
          "aria-labelledby": o
        })]
      });
    case "number":
      return /* @__PURE__ */ s("div", {
        className: "flex flex-col gap-1.5",
        children: [/* @__PURE__ */ a(f, {
          id: o,
          htmlFor: t,
          label: e.label,
          required: e.required
        }), /* @__PURE__ */ a(h, {
          id: t,
          type: "number",
          name: e.name,
          placeholder: e.placeholder,
          required: e.required,
          "aria-required": e.required,
          min: e.min,
          max: e.max,
          value: String(r ?? ""),
          onChange: (n) => u(n.target.value ? Number(n.target.value) : ""),
          "aria-labelledby": o
        })]
      });
    case "textarea":
      return /* @__PURE__ */ s("div", {
        className: "flex flex-col gap-1.5",
        children: [/* @__PURE__ */ a(f, {
          id: o,
          htmlFor: t,
          label: e.label,
          required: e.required
        }), /* @__PURE__ */ a(J, {
          id: t,
          name: e.name,
          placeholder: e.placeholder,
          required: e.required,
          "aria-required": e.required,
          rows: e.rows,
          value: String(r ?? ""),
          onChange: (n) => u(n.target.value),
          "aria-labelledby": o
        })]
      });
    case "select": {
      const n = b(e.options);
      return /* @__PURE__ */ s("div", {
        className: "flex flex-col gap-1.5",
        children: [/* @__PURE__ */ a(f, {
          id: o,
          htmlFor: t,
          label: e.label,
          required: e.required
        }), /* @__PURE__ */ s(Q, {
          value: String(r ?? ""),
          onValueChange: u,
          children: [/* @__PURE__ */ a(S, {
            id: t,
            "aria-labelledby": o,
            "aria-required": e.required,
            children: /* @__PURE__ */ a(g, { placeholder: e.placeholder })
          }), /* @__PURE__ */ a(N, { children: n.map((d) => /* @__PURE__ */ a(y, {
            value: d.value,
            children: d.label
          }, d.value)) })]
        })]
      });
    }
    case "checkbox":
      return /* @__PURE__ */ s("div", {
        className: "flex items-center gap-2",
        children: [/* @__PURE__ */ a(M, {
          id: t,
          checked: !!r,
          onCheckedChange: u,
          "aria-labelledby": o,
          "aria-required": e.required
        }), /* @__PURE__ */ s(x, {
          id: o,
          htmlFor: t,
          className: "cursor-pointer",
          children: [e.label, e.required && /* @__PURE__ */ a("span", {
            className: "text-destructive ml-0.5",
            "aria-hidden": "true",
            children: "*"
          })]
        })]
      });
    case "radio": {
      const n = b(e.options);
      return /* @__PURE__ */ s("div", {
        className: "flex flex-col gap-1.5",
        children: [/* @__PURE__ */ s("span", {
          id: o,
          className: "text-sm font-medium text-foreground",
          children: [e.label, e.required && /* @__PURE__ */ a("span", {
            className: "text-destructive ml-0.5",
            "aria-hidden": "true",
            children: "*"
          })]
        }), /* @__PURE__ */ a("div", {
          className: "flex flex-col gap-2",
          role: "radiogroup",
          "aria-labelledby": o,
          "aria-required": e.required,
          children: n.map((d) => {
            const i = `${t}-${d.value}`;
            return /* @__PURE__ */ s("div", {
              className: "flex items-center gap-2",
              children: [/* @__PURE__ */ a("input", {
                type: "radio",
                id: i,
                name: e.name,
                value: d.value,
                checked: r === d.value,
                onChange: (p) => u(p.target.value),
                className: "size-4 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              }), /* @__PURE__ */ a(x, {
                htmlFor: i,
                className: "cursor-pointer font-normal",
                children: d.label
              })]
            }, d.value);
          })
        })]
      });
    }
    default:
      return F(e.type, "Unexpected form field type");
  }
}
function ae({ schema: e, className: r }) {
  const { onInteraction: l } = K(), [t, o] = c.useState(() => {
    const i = {};
    for (const p of e.fields) i[p.name] = Z(p);
    return i;
  }), u = c.useCallback((i, p) => {
    o((I) => ({
      ...I,
      [i]: p
    }));
  }, []), n = c.useCallback((i) => {
    i.preventDefault(), l?.({
      componentId: e.id,
      componentType: "form",
      action: "submit",
      value: t,
      timestamp: Date.now()
    });
  }, [
    l,
    e.id,
    t
  ]), d = e.layout === "horizontal";
  return /* @__PURE__ */ s("form", {
    "data-slot": "ai-form",
    "aria-label": e.title ?? "Interactive form",
    className: m("flex flex-col gap-4", r),
    onSubmit: n,
    children: [
      (e.title || e.description) && /* @__PURE__ */ s("div", {
        className: "flex flex-col gap-1",
        children: [e.title && /* @__PURE__ */ a("h3", {
          className: "text-base font-semibold text-foreground",
          children: e.title
        }), e.description && /* @__PURE__ */ a("p", {
          className: "text-sm text-muted-foreground",
          children: e.description
        })]
      }),
      /* @__PURE__ */ a("div", {
        "data-slot": "ai-form-fields",
        className: m("flex gap-4", d ? "flex-row flex-wrap" : "flex-col"),
        children: e.fields.map((i) => /* @__PURE__ */ a("div", {
          className: m(d && "flex-1 min-w-[200px]"),
          children: /* @__PURE__ */ a(ee, {
            field: i,
            value: t[i.name],
            onChange: u
          })
        }, i.name))
      }),
      /* @__PURE__ */ a("div", {
        className: "flex justify-end",
        children: /* @__PURE__ */ a(k, {
          type: "submit",
          appearance: "gradient",
          variant: "primary",
          children: e.submitLabel ?? "Submit"
        })
      })
    ]
  });
}
ae.displayName = "AIForm";
export {
  ae as t
};

//# sourceMappingURL=AIForm.js.map