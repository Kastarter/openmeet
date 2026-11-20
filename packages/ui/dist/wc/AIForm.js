import { a as q } from "./rolldown-runtime.js";
import { i as I, t as z } from "./vendor/react.js";
import { t as C } from "./check.js";
import { t as h } from "./chevron-down.js";
import { t as k } from "./chevron-up.js";
import { t as F } from "./Button.js";
import { i as f, n as u, t as _ } from "./utils.js";
import { a as R, c as D, d as $, f as L, h as V, i as B, l as G, m as T, n as A, o as P, p as U, r as O, s as E, t as H, u as M } from "./SelectGroupLabel.js";
import { t as J } from "./Separator.js";
import { t as x } from "./label.js";
import { t as b } from "./input3.js";
import { t as K } from "./textarea.js";
import { r as Q } from "./interaction-context.js";
import { t as W } from "./checkbox.js";
var c = /* @__PURE__ */ q(I(), 1), a = z(), X = V, Y = c.forwardRef(({ className: e, ...r }, s) => /* @__PURE__ */ (0, a.jsx)(A, {
  ref: s,
  "data-slot": "select-group",
  className: u("scroll-my-1 p-1", e),
  ...r
}));
Y.displayName = "Select.Group";
var v = c.forwardRef(({ className: e, ...r }, s) => /* @__PURE__ */ (0, a.jsx)(U, {
  ref: s,
  "data-slot": "select-value",
  className: u("flex flex-1 text-left", e),
  ...r
}));
v.displayName = "Select.Value";
var g = c.forwardRef(({ className: e, size: r = "md", shape: s = "rounded", state: t = "default", children: l, ...d }, o) => /* @__PURE__ */ (0, a.jsxs)(T, {
  ref: o,
  "data-slot": "select-trigger",
  "data-size": r,
  "data-shape": s,
  "data-state": t,
  "aria-invalid": t === "error" || void 0,
  className: u("flex w-full items-center justify-between gap-1.5 outline-none", "bg-background border shadow-xs transition-[color,border-color,box-shadow] duration-200 ease-out motion-reduce:transition-none", "not-disabled:hover:border-ring/50", "disabled:cursor-not-allowed disabled:opacity-50", "*:data-[slot=select-value]:flex *:data-[slot=select-value]:flex-1 *:data-[slot=select-value]:items-center", "data-[placeholder]:text-muted-foreground", r === "xs" && "h-7 px-3 py-1 text-xs", r === "sm" && "h-8 px-3 py-1.5 text-xs", r === "md" && "h-9 px-3 py-2 text-xs", r === "lg" && "h-10 px-3 py-2.5 text-sm", s === "rounded" && "rounded-xl", s === "round" && "rounded-full", t === "default" && "border-input", t === "success" && "border-success", t === "error" && "border-destructive", "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]", t === "error" && "focus-visible:ring-destructive/20", e),
  ...d,
  children: [l, /* @__PURE__ */ (0, a.jsx)(L, { render: /* @__PURE__ */ (0, a.jsx)(h, { className: "size-4 shrink-0 text-muted-foreground" }) })]
}));
g.displayName = "Select.Trigger";
var j = c.forwardRef(({ className: e, children: r, side: s = "bottom", sideOffset: t = 4, align: l = "center", alignOffset: d = 0, alignItemWithTrigger: o = !0, ...i }, n) => /* @__PURE__ */ (0, a.jsx)($, { children: /* @__PURE__ */ (0, a.jsx)(M, {
  side: s,
  sideOffset: t,
  align: l,
  alignOffset: d,
  alignItemWithTrigger: o,
  className: "isolate z-50",
  children: /* @__PURE__ */ (0, a.jsxs)(G, {
    ref: n,
    "data-slot": "select-popup",
    className: u("bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 motion-reduce:animate-none ring-foreground/10 min-w-36 rounded-md shadow-md ring-1 duration-100 relative isolate z-50 max-h-(--available-height) w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto", e),
    ...i,
    children: [
      /* @__PURE__ */ (0, a.jsx)(N, {}),
      /* @__PURE__ */ (0, a.jsx)(D, { children: r }),
      /* @__PURE__ */ (0, a.jsx)(y, {})
    ]
  })
}) }));
j.displayName = "Select.Popup";
var Z = c.forwardRef(({ className: e, ...r }, s) => /* @__PURE__ */ (0, a.jsx)(H, {
  ref: s,
  "data-slot": "select-group-label",
  className: u("text-muted-foreground px-2 py-1.5 text-xs", e),
  ...r
}));
Z.displayName = "Select.GroupLabel";
var S = c.forwardRef(({ className: e, children: r, ...s }, t) => /* @__PURE__ */ (0, a.jsxs)(E, {
  ref: t,
  "data-slot": "select-item",
  className: u("focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground transition-colors duration-75 ease-out motion-reduce:transition-none gap-2 rounded-sm py-1.5 pe-8 ps-2 text-sm [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2 relative flex w-full cursor-default items-center outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", e),
  ...s,
  children: [/* @__PURE__ */ (0, a.jsx)(R, {
    className: "flex flex-1 gap-2 shrink-0 whitespace-nowrap",
    children: r
  }), /* @__PURE__ */ (0, a.jsx)(P, {
    render: /* @__PURE__ */ (0, a.jsx)("span", { className: "pointer-events-none absolute end-2 flex size-4 items-center justify-center" }),
    children: /* @__PURE__ */ (0, a.jsx)(C, { className: "pointer-events-none animate-in zoom-in-75 fade-in duration-150 motion-reduce:animate-none" })
  })]
}));
S.displayName = "Select.Item";
var ee = c.forwardRef(({ className: e, ...r }, s) => /* @__PURE__ */ (0, a.jsx)(J, {
  ref: s,
  "data-slot": "select-separator",
  className: u("bg-border -mx-1 my-1 h-px pointer-events-none", e),
  ...r
}));
ee.displayName = "Select.Separator";
var N = c.forwardRef(({ className: e, ...r }, s) => /* @__PURE__ */ (0, a.jsx)(O, {
  ref: s,
  "data-slot": "select-scroll-up-button",
  className: u("bg-popover z-10 flex cursor-default items-center justify-center py-1 [&_svg:not([class*='size-'])]:size-4 top-0 w-full", e),
  ...r,
  children: /* @__PURE__ */ (0, a.jsx)(k, {})
}));
N.displayName = "Select.ScrollUpButton";
var y = c.forwardRef(({ className: e, ...r }, s) => /* @__PURE__ */ (0, a.jsx)(B, {
  ref: s,
  "data-slot": "select-scroll-down-button",
  className: u("bg-popover z-10 flex cursor-default items-center justify-center py-1 [&_svg:not([class*='size-'])]:size-4 bottom-0 w-full", e),
  ...r,
  children: /* @__PURE__ */ (0, a.jsx)(h, {})
}));
y.displayName = "Select.ScrollDownButton";
function ae(e) {
  return e.defaultValue !== void 0 ? e.defaultValue : e.type === "checkbox" ? !1 : "";
}
function p({ id: e, htmlFor: r, label: s, required: t }) {
  return /* @__PURE__ */ (0, a.jsxs)(x, {
    id: e,
    htmlFor: r,
    children: [s, t && /* @__PURE__ */ (0, a.jsx)("span", {
      className: "text-destructive ml-0.5",
      "aria-hidden": "true",
      children: "*"
    })]
  });
}
function re({ field: e, value: r, onChange: s }) {
  const t = c.useId(), l = `${t}-label`, d = c.useCallback((o) => {
    s(e.name, o);
  }, [s, e.name]);
  switch (e.type) {
    case "text":
    case "email":
    case "date":
      return /* @__PURE__ */ (0, a.jsxs)("div", {
        className: "flex flex-col gap-1.5",
        children: [/* @__PURE__ */ (0, a.jsx)(p, {
          id: l,
          htmlFor: t,
          label: e.label,
          required: e.required
        }), /* @__PURE__ */ (0, a.jsx)(b, {
          id: t,
          type: e.type,
          name: e.name,
          placeholder: e.placeholder,
          required: e.required,
          "aria-required": e.required,
          value: String(r ?? ""),
          onChange: (o) => d(o.target.value),
          "aria-labelledby": l
        })]
      });
    case "number":
      return /* @__PURE__ */ (0, a.jsxs)("div", {
        className: "flex flex-col gap-1.5",
        children: [/* @__PURE__ */ (0, a.jsx)(p, {
          id: l,
          htmlFor: t,
          label: e.label,
          required: e.required
        }), /* @__PURE__ */ (0, a.jsx)(b, {
          id: t,
          type: "number",
          name: e.name,
          placeholder: e.placeholder,
          required: e.required,
          "aria-required": e.required,
          min: e.min,
          max: e.max,
          value: String(r ?? ""),
          onChange: (o) => d(o.target.value ? Number(o.target.value) : ""),
          "aria-labelledby": l
        })]
      });
    case "textarea":
      return /* @__PURE__ */ (0, a.jsxs)("div", {
        className: "flex flex-col gap-1.5",
        children: [/* @__PURE__ */ (0, a.jsx)(p, {
          id: l,
          htmlFor: t,
          label: e.label,
          required: e.required
        }), /* @__PURE__ */ (0, a.jsx)(K, {
          id: t,
          name: e.name,
          placeholder: e.placeholder,
          required: e.required,
          "aria-required": e.required,
          rows: e.rows,
          value: String(r ?? ""),
          onChange: (o) => d(o.target.value),
          "aria-labelledby": l
        })]
      });
    case "select": {
      const o = f(e.options);
      return /* @__PURE__ */ (0, a.jsxs)("div", {
        className: "flex flex-col gap-1.5",
        children: [/* @__PURE__ */ (0, a.jsx)(p, {
          id: l,
          htmlFor: t,
          label: e.label,
          required: e.required
        }), /* @__PURE__ */ (0, a.jsxs)(X, {
          value: String(r ?? ""),
          onValueChange: d,
          children: [/* @__PURE__ */ (0, a.jsx)(g, {
            id: t,
            "aria-labelledby": l,
            "aria-required": e.required,
            children: /* @__PURE__ */ (0, a.jsx)(v, { placeholder: e.placeholder })
          }), /* @__PURE__ */ (0, a.jsx)(j, { children: o.map((i) => /* @__PURE__ */ (0, a.jsx)(S, {
            value: i.value,
            children: i.label
          }, i.value)) })]
        })]
      });
    }
    case "checkbox":
      return /* @__PURE__ */ (0, a.jsxs)("div", {
        className: "flex items-center gap-2",
        children: [/* @__PURE__ */ (0, a.jsx)(W, {
          id: t,
          checked: !!r,
          onCheckedChange: d,
          "aria-labelledby": l,
          "aria-required": e.required
        }), /* @__PURE__ */ (0, a.jsxs)(x, {
          id: l,
          htmlFor: t,
          className: "cursor-pointer",
          children: [e.label, e.required && /* @__PURE__ */ (0, a.jsx)("span", {
            className: "text-destructive ml-0.5",
            "aria-hidden": "true",
            children: "*"
          })]
        })]
      });
    case "radio": {
      const o = f(e.options);
      return /* @__PURE__ */ (0, a.jsxs)("div", {
        className: "flex flex-col gap-1.5",
        children: [/* @__PURE__ */ (0, a.jsxs)("span", {
          id: l,
          className: "text-sm font-medium text-foreground",
          children: [e.label, e.required && /* @__PURE__ */ (0, a.jsx)("span", {
            className: "text-destructive ml-0.5",
            "aria-hidden": "true",
            children: "*"
          })]
        }), /* @__PURE__ */ (0, a.jsx)("div", {
          className: "flex flex-col gap-2",
          role: "radiogroup",
          "aria-labelledby": l,
          "aria-required": e.required,
          children: o.map((i) => {
            const n = `${t}-${i.value}`;
            return /* @__PURE__ */ (0, a.jsxs)("div", {
              className: "flex items-center gap-2",
              children: [/* @__PURE__ */ (0, a.jsx)("input", {
                type: "radio",
                id: n,
                name: e.name,
                value: i.value,
                checked: r === i.value,
                onChange: (m) => d(m.target.value),
                className: "size-4 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              }), /* @__PURE__ */ (0, a.jsx)(x, {
                htmlFor: n,
                className: "cursor-pointer font-normal",
                children: i.label
              })]
            }, i.value);
          })
        })]
      });
    }
    default:
      return _(e.type, "Unexpected form field type");
  }
}
function te({ schema: e, className: r }) {
  const { onInteraction: s } = Q(), [t, l] = c.useState(() => {
    const n = {};
    for (const m of e.fields) n[m.name] = ae(m);
    return n;
  }), d = c.useCallback((n, m) => {
    l((w) => ({
      ...w,
      [n]: m
    }));
  }, []), o = c.useCallback((n) => {
    n.preventDefault(), s?.({
      componentId: e.id,
      componentType: "form",
      action: "submit",
      value: t,
      timestamp: Date.now()
    });
  }, [
    s,
    e.id,
    t
  ]), i = e.layout === "horizontal";
  return /* @__PURE__ */ (0, a.jsxs)("form", {
    "data-slot": "ai-form",
    "aria-label": e.title ?? "Interactive form",
    className: u("flex flex-col gap-4", r),
    onSubmit: o,
    children: [
      (e.title || e.description) && /* @__PURE__ */ (0, a.jsxs)("div", {
        className: "flex flex-col gap-1",
        children: [e.title && /* @__PURE__ */ (0, a.jsx)("h3", {
          className: "text-base font-semibold text-foreground",
          children: e.title
        }), e.description && /* @__PURE__ */ (0, a.jsx)("p", {
          className: "text-sm text-muted-foreground",
          children: e.description
        })]
      }),
      /* @__PURE__ */ (0, a.jsx)("div", {
        "data-slot": "ai-form-fields",
        className: u("flex gap-4", i ? "flex-row flex-wrap" : "flex-col"),
        children: e.fields.map((n) => /* @__PURE__ */ (0, a.jsx)("div", {
          className: u(i && "flex-1 min-w-[200px]"),
          children: /* @__PURE__ */ (0, a.jsx)(re, {
            field: n,
            value: t[n.name],
            onChange: d
          })
        }, n.name))
      }),
      /* @__PURE__ */ (0, a.jsx)("div", {
        className: "flex justify-end",
        children: /* @__PURE__ */ (0, a.jsx)(F, {
          type: "submit",
          appearance: "gradient",
          variant: "primary",
          children: e.submitLabel ?? "Submit"
        })
      })
    ]
  });
}
te.displayName = "AIForm";
export {
  te as t
};

//# sourceMappingURL=AIForm.js.map