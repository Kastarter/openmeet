import { a as be } from "./rolldown-runtime.js";
import { i as ye, t as he } from "./vendor/react.js";
import { t as M } from "./createLucideIcon.js";
import { t as je } from "./arrow-down.js";
import { t as ve } from "./arrow-up.js";
import { t as X } from "./check.js";
import { t as Ne } from "./chevron-left.js";
import { t as ke } from "./chevron-right.js";
import { n as we } from "./FileTypeIcon.js";
import { t as Ce } from "./circle.js";
import { t as ze } from "./FileUpload.js";
import { r as K } from "./spinner.js";
import { t as Ae } from "./plus.js";
import { t as Ie } from "./x.js";
import { t as N } from "./Button.js";
import { n as h } from "./utils.js";
import { a as y, i as _e, l as Le, o as Fe, t as $e, u as Te } from "./_shared.js";
import { t as Me } from "./use-controllable-state.js";
import { t as Ve } from "./Slider.js";
import { t as Pe } from "./Progress.js";
import { t as Be } from "./Input2.js";
import { t as Ee } from "./Textarea2.js";
import { n as Oe, t as De } from "./interaction-context.js";
var qe = [["circle", {
  cx: "12",
  cy: "12",
  r: "10",
  key: "1mglay"
}], ["path", {
  d: "m9 12 2 2 4-4",
  key: "dzmm74"
}]], J = M("circle-check", qe), Ue = [
  ["circle", {
    cx: "9",
    cy: "12",
    r: "1",
    key: "1vctgf"
  }],
  ["circle", {
    cx: "9",
    cy: "5",
    r: "1",
    key: "hp0tcf"
  }],
  ["circle", {
    cx: "9",
    cy: "19",
    r: "1",
    key: "fkjjf6"
  }],
  ["circle", {
    cx: "15",
    cy: "12",
    r: "1",
    key: "1tmaij"
  }],
  ["circle", {
    cx: "15",
    cy: "5",
    r: "1",
    key: "19l28e"
  }],
  ["circle", {
    cx: "15",
    cy: "19",
    r: "1",
    key: "f4zoj3"
  }]
], He = M("grip-vertical", Ue), Re = [
  ["path", {
    d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z",
    key: "18887p"
  }],
  ["path", {
    d: "M7 11h10",
    key: "1twpyw"
  }],
  ["path", {
    d: "M7 15h6",
    key: "d9of3u"
  }],
  ["path", {
    d: "M7 7h8",
    key: "af5zfr"
  }]
], We = M("message-square-text", Re), g = /* @__PURE__ */ be(ye(), 1), t = he(), F = "__other__";
function k(e) {
  return e.value ?? e.id;
}
function z(e) {
  return Array.isArray(e) ? e.filter((n) => typeof n == "string") : typeof e == "string" ? e ? [e] : [] : [];
}
function Ye(e) {
  return typeof e == "string" ? e : V(e) ? F : "";
}
function V(e) {
  return !!e && typeof e == "object" && !Array.isArray(e) && "kind" in e && e.kind === "other";
}
function G(e, n, u) {
  return Math.min(Math.max(e, n), u);
}
function Ke(e) {
  switch (e.type) {
    case "multi-select":
      return [];
    case "slider":
      return e.min ?? 0;
    case "yes-no":
      return null;
    case "file-upload":
      return [];
    case "sequence":
      return e.items.map((n) => k(n));
    case "loading":
    case "completed":
    case "custom":
      return null;
    default:
      return "";
  }
}
function Ge(e) {
  return e ? e < 1024 ? `${e} B` : e < 1024 * 1024 ? `${Math.round(e / 102.4) / 10} KB` : `${Math.round(e / 1024 / 102.4) / 10} MB` : "Unknown size";
}
function Xe(e) {
  const n = e.split(".");
  return n.length > 1 ? n[n.length - 1] : "";
}
function Je(e) {
  return e === "uploading" || e === "complete" || e === "error" ? e : "complete";
}
function Qe(e) {
  return e.actions?.primaryLabel ? e.actions.primaryLabel : e.type === "completed" ? "Start building" : e.actions?.primaryAction === "next" ? "Next" : "Continue";
}
function Ze(e) {
  if (e.actions?.secondaryLabel) return e.actions.secondaryLabel;
  if (e.type === "completed") return "Edit answers";
  if (e.actions?.secondaryAction === "back") return "Back";
  if (e.actions?.secondaryAction === "skip" || e.required === !1) return "Skip";
}
function Se(e, n) {
  if (e.required === !1) return !0;
  switch (e.type) {
    case "single-select":
    case "visual-options":
      return V(n) ? n.value.trim().length > 0 : typeof n == "string" && n.length > 0;
    case "multi-select":
    case "chips": {
      const u = z(n), a = e.minSelections ?? 1;
      return u.length >= a;
    }
    case "slider":
      return typeof n == "number";
    case "free-text":
      return (typeof n == "string" ? n.trim() : "").length >= (e.minLength ?? 1);
    case "file-upload":
      return Array.isArray(n) && n.length > 0;
    case "yes-no":
      return typeof n == "boolean";
    case "sequence":
      return z(n).length > 0;
    case "loading":
      return !1;
    case "completed":
    case "custom":
      return !0;
    default:
      return !0;
  }
}
function et(e, n) {
  return e.slice(0, n).map((u) => ({
    id: `${u.name}-${u.size}-${u.lastModified}`,
    name: u.name,
    size: u.size,
    type: u.type,
    progress: 100,
    status: "attached"
  }));
}
function tt(e, n, u) {
  const a = [...e], [m] = a.splice(n, 1);
  return a.splice(u, 0, m), a;
}
function rt(...e) {
  return e.filter(Boolean).join(" ") || void 0;
}
function $({ selected: e, multiple: n }) {
  return n ? /* @__PURE__ */ (0, t.jsx)("span", {
    "aria-hidden": "true",
    className: h("grid size-5 shrink-0 place-items-center rounded-md border transition-colors duration-200 motion-reduce:transition-none", e ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-transparent"),
    children: /* @__PURE__ */ (0, t.jsx)(X, { className: "size-3.5" })
  }) : e ? /* @__PURE__ */ (0, t.jsx)(J, {
    className: "size-5 shrink-0 text-primary",
    "aria-hidden": "true"
  }) : /* @__PURE__ */ (0, t.jsx)(Ce, {
    className: "size-5 shrink-0 text-muted-foreground",
    "aria-hidden": "true"
  });
}
function nt({ option: e, selected: n, multiple: u, visual: a, disabled: m, name: A, onSelect: I }) {
  const w = m || e.disabled;
  return /* @__PURE__ */ (0, t.jsxs)("label", {
    className: h("group min-h-12 w-full rounded-2xl border bg-background text-start transition-[border-color,background-color,box-shadow,transform] duration-200 ease-smooth hover:-translate-y-0.5 hover:border-primary/50 hover:bg-muted/40 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0", n && "scale-[1.01] border-primary bg-primary/5 shadow-[0_0_0_1px_hsl(var(--primary)/0.24)] motion-reduce:scale-100", w && "pointer-events-none opacity-50", a ? "overflow-hidden p-0" : "flex items-center gap-3 px-4 py-3"),
    children: [/* @__PURE__ */ (0, t.jsx)("input", {
      type: u ? "checkbox" : "radio",
      name: A,
      checked: n,
      disabled: w,
      onChange: () => I(e),
      className: "sr-only"
    }), a ? /* @__PURE__ */ (0, t.jsxs)(t.Fragment, { children: [/* @__PURE__ */ (0, t.jsxs)("div", {
      className: "relative aspect-[4/3] w-full overflow-hidden bg-muted",
      children: [
        e.imageSrc ? /* @__PURE__ */ (0, t.jsx)("img", {
          src: e.imageSrc,
          alt: e.imageAlt ?? e.label,
          loading: "lazy",
          decoding: "async",
          className: "size-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        }) : /* @__PURE__ */ (0, t.jsx)("div", {
          className: "grid size-full place-items-center bg-muted text-muted-foreground",
          children: /* @__PURE__ */ (0, t.jsx)(we, {
            className: "size-7",
            "aria-hidden": "true"
          })
        }),
        e.badge && /* @__PURE__ */ (0, t.jsx)("span", {
          className: "absolute start-3 top-3 rounded-full bg-background/90 px-2 py-1 text-xs font-medium text-foreground shadow-sm",
          children: e.badge
        }),
        /* @__PURE__ */ (0, t.jsx)("span", {
          className: "absolute end-3 top-3",
          children: /* @__PURE__ */ (0, t.jsx)($, { selected: n })
        })
      ]
    }), /* @__PURE__ */ (0, t.jsxs)("span", {
      className: "flex flex-col gap-1 p-3",
      children: [/* @__PURE__ */ (0, t.jsx)("span", {
        className: "text-sm font-medium text-foreground",
        children: e.label
      }), e.description && /* @__PURE__ */ (0, t.jsx)("span", {
        className: "text-xs leading-5 text-muted-foreground",
        children: e.description
      })]
    })] }) : /* @__PURE__ */ (0, t.jsxs)(t.Fragment, { children: [
      /* @__PURE__ */ (0, t.jsx)($, {
        selected: n,
        multiple: u
      }),
      /* @__PURE__ */ (0, t.jsxs)("span", {
        className: "flex min-w-0 flex-1 flex-col gap-0.5",
        children: [/* @__PURE__ */ (0, t.jsx)("span", {
          className: "text-sm font-medium text-foreground",
          children: e.label
        }), e.description && /* @__PURE__ */ (0, t.jsx)("span", {
          className: "text-sm leading-5 text-muted-foreground",
          children: e.description
        })]
      }),
      e.meta && /* @__PURE__ */ (0, t.jsx)("span", {
        className: "shrink-0 text-xs font-medium text-muted-foreground",
        children: e.meta
      })
    ] })]
  });
}
function st({ progress: e }) {
  return e?.length ? /* @__PURE__ */ (0, t.jsx)("div", {
    "data-slot": "ai-component-progress",
    className: "grid gap-2",
    style: { gridTemplateColumns: `repeat(${e.length}, minmax(0, 1fr))` },
    children: e.map((n) => /* @__PURE__ */ (0, t.jsx)("div", {
      className: "min-w-0",
      children: /* @__PURE__ */ (0, t.jsx)(Pe, {
        value: n.value,
        size: "sm",
        label: n.label,
        className: "gap-1"
      })
    }, n.id))
  }) : null;
}
function Q({ schema: e, value: n, defaultValue: u, onValueChange: a, onSubmit: m, onNext: A, onBack: I, onSkip: w, onEdit: P, onClose: B, onFilesSelected: S, onFileCancel: ee, onInteraction: E, renderCustom: te, children: re, disabled: p, className: ne }) {
  const _ = g.useId(), L = g.useId(), O = g.useId(), D = g.useId(), q = g.useContext(De), [o, U] = Me({
    value: n,
    defaultValue: u ?? Ke(e)
  }), j = g.useCallback((r, s = o) => {
    const l = {
      componentId: e.id,
      componentType: "component",
      action: r,
      value: s,
      timestamp: Date.now()
    };
    q?.onInteraction?.(l), E?.(l);
  }, [
    o,
    q,
    E,
    e.id
  ]), b = g.useCallback((r, s = "change", l) => {
    U(r), a?.(r, {
      schema: e,
      action: s,
      option: l
    }), j(s, r);
  }, [
    j,
    a,
    e,
    U
  ]), H = g.useCallback(() => {
    const r = e.type === "completed" ? "start" : e.actions?.primaryAction ?? "submit", s = {
      schema: e,
      action: r
    };
    if (j(r, o), r === "next") {
      A?.(o, s);
      return;
    }
    m?.(o, s);
  }, [
    o,
    j,
    A,
    m,
    e
  ]), R = g.useCallback(() => {
    const r = e.type === "completed" ? "edit" : e.actions?.secondaryAction ?? (e.required === !1 ? "skip" : "back"), s = {
      schema: e,
      action: r
    };
    if (j(r, o), r === "skip") {
      w?.(s);
      return;
    }
    if (r === "edit") {
      P?.(s);
      return;
    }
    I?.(o, s);
  }, [
    o,
    j,
    I,
    P,
    w,
    e
  ]), se = g.useCallback(() => {
    const r = {
      schema: e,
      action: "close"
    };
    j("close", o), B?.(r);
  }, [
    o,
    j,
    B,
    e
  ]), ae = (r) => {
    const s = r.type === "multi-select", l = z(o), c = Ye(o), d = s || r.type === "chips", i = r.type === "visual-options", f = (x) => {
      const v = k(x);
      if (d) {
        const C = l.includes(v), fe = r.maxSelections ?? Number.POSITIVE_INFINITY;
        b(C ? l.filter((ge) => ge !== v) : l.length < fe ? [...l, v] : l, "change", x);
        return;
      }
      b(v, "change", x);
    };
    return /* @__PURE__ */ (0, t.jsxs)("div", {
      ...d ? {
        role: "group",
        "aria-label": r.title
      } : {
        role: "radiogroup",
        "aria-labelledby": _
      },
      className: h("grid gap-3", i && "grid-cols-1 sm:grid-cols-2", r.type === "chips" && "flex flex-wrap rounded-2xl bg-muted/40 p-1.5"),
      children: [r.options.map((x) => {
        const v = k(x), C = d ? l.includes(v) : c === v;
        return r.type === "chips" ? /* @__PURE__ */ (0, t.jsxs)("label", {
          className: h("min-h-10 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-[background-color,color,transform] duration-200 hover:bg-background hover:text-foreground focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring motion-reduce:transition-none", C && "scale-[1.01] bg-background text-foreground shadow-xs motion-reduce:scale-100", (p || x.disabled) && "pointer-events-none opacity-50"),
          children: [/* @__PURE__ */ (0, t.jsx)("input", {
            type: "checkbox",
            name: `${r.id}-options`,
            checked: C,
            disabled: p || x.disabled,
            onChange: () => f(x),
            className: "sr-only"
          }), x.label]
        }, x.id) : /* @__PURE__ */ (0, t.jsx)(nt, {
          option: x,
          selected: C,
          multiple: s,
          visual: i,
          disabled: p,
          name: `${r.id}-options`,
          onSelect: f
        }, x.id);
      }), r.allowOther && !d && !i && /* @__PURE__ */ (0, t.jsxs)("div", {
        className: h("rounded-2xl border border-dashed bg-background transition-colors duration-200 motion-reduce:transition-none", c === F ? "border-primary bg-primary/5" : "border-border"),
        children: [/* @__PURE__ */ (0, t.jsxs)("label", {
          className: h("flex min-h-12 w-full items-center gap-3 px-4 py-3 text-start focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring", p && "pointer-events-none opacity-50"),
          children: [
            /* @__PURE__ */ (0, t.jsx)("input", {
              type: "radio",
              name: `${r.id}-options`,
              checked: c === F,
              disabled: p,
              onChange: () => b({
                kind: "other",
                value: "",
                label: r.otherLabel
              }, "change"),
              className: "sr-only"
            }),
            /* @__PURE__ */ (0, t.jsx)($, { selected: c === F }),
            /* @__PURE__ */ (0, t.jsx)("span", {
              className: "text-sm font-medium text-foreground",
              children: r.otherLabel ?? "Other..."
            })
          ]
        }), V(o) && /* @__PURE__ */ (0, t.jsxs)("div", {
          className: "space-y-2 px-4 pb-4",
          children: [/* @__PURE__ */ (0, t.jsx)(Be, {
            value: o.value,
            "aria-label": `${r.otherLabel ?? "Other"} details for ${r.title}`,
            "aria-describedby": r.otherHelpText ? O : void 0,
            placeholder: r.otherPlaceholder ?? "Add details",
            disabled: p,
            onChange: (x) => b({
              ...o,
              value: x.currentTarget.value
            }, "change")
          }), r.otherHelpText && /* @__PURE__ */ (0, t.jsx)("p", {
            id: O,
            className: "text-xs text-muted-foreground",
            children: r.otherHelpText
          })]
        })]
      })]
    });
  }, oe = (r) => {
    const s = r.min ?? 0, l = r.max ?? 100, c = typeof o == "number" ? G(o, s, l) : s;
    return /* @__PURE__ */ (0, t.jsxs)("div", {
      className: "space-y-5 py-2",
      children: [/* @__PURE__ */ (0, t.jsx)(Ve, {
        min: s,
        max: l,
        step: r.increment,
        value: [c],
        "aria-label": r.title,
        "aria-describedby": r.description ? L : void 0,
        labelMode: "floating",
        valueFormat: r.valueFormat,
        showMinMax: !0,
        disabled: p,
        onValueChange: (d) => b(d[0] ?? s)
      }), (r.minLabel || r.maxLabel) && /* @__PURE__ */ (0, t.jsxs)("div", {
        className: "flex items-center justify-between text-xs font-medium text-muted-foreground",
        children: [/* @__PURE__ */ (0, t.jsx)("span", { children: r.minLabel }), /* @__PURE__ */ (0, t.jsx)("span", { children: r.maxLabel })]
      })]
    });
  }, ie = (r) => {
    const s = typeof o == "string" ? o : "", l = s.length, c = r.maxLength;
    return /* @__PURE__ */ (0, t.jsxs)("div", {
      className: "space-y-2",
      children: [/* @__PURE__ */ (0, t.jsx)(Ee, {
        value: s,
        rows: r.rows ?? 5,
        maxLength: c,
        "aria-label": r.title,
        "aria-describedby": rt(r.description ? L : void 0, c ? D : void 0),
        placeholder: r.placeholder ?? "Write your answer...",
        disabled: p,
        onChange: (d) => b(d.currentTarget.value),
        className: "min-h-32 resize-y rounded-2xl"
      }), c && /* @__PURE__ */ (0, t.jsxs)("p", {
        id: D,
        className: "text-end text-xs text-muted-foreground",
        children: [
          l,
          "/",
          c
        ]
      })]
    });
  }, le = (r) => {
    const s = Array.isArray(o) ? o.filter((d) => !!d && typeof d == "object" && "name" in d) : [], l = (d) => {
      const i = Array.from(d);
      i.length && (b(et(i, r.maxFiles), "file-select"), S?.(i.slice(0, r.maxFiles), {
        schema: e,
        action: "file-select"
      }));
    }, c = (d) => {
      const i = s.find((f) => f.id === d);
      i && (b(s.filter((f) => f.id !== d), "file-cancel"), ee?.(i, {
        schema: e,
        action: "file-cancel"
      }));
    };
    return /* @__PURE__ */ (0, t.jsx)(ze, {
      files: s.map((d) => ({
        id: d.id,
        name: d.name,
        size: d.error ?? Ge(d.size),
        extension: Xe(d.name),
        progress: G(d.progress ?? 100, 0, 100),
        status: Je(d.status)
      })),
      onFilesSelected: l,
      onFileRemove: c,
      onFileCancel: c,
      areaProps: {
        accept: r.accept,
        multiple: r.multiple,
        disabled: p,
        clickText: r.uploadLabel ?? "Drop files here",
        dragText: "or browse",
        "aria-label": `${r.uploadLabel ?? "Upload files"} for ${r.title}`,
        supportingText: r.uploadDescription ?? "Attach source files, screenshots, or references.",
        className: "min-h-36 rounded-2xl bg-muted/30"
      }
    });
  }, de = (r) => {
    const s = typeof o == "boolean" ? o : null;
    return /* @__PURE__ */ (0, t.jsx)("div", {
      role: "radiogroup",
      "aria-labelledby": _,
      className: "grid grid-cols-2 gap-2 rounded-2xl bg-muted/40 p-1.5",
      children: [{
        value: !0,
        label: r.yesLabel ?? "Yes"
      }, {
        value: !1,
        label: r.noLabel ?? "No"
      }].map((l) => /* @__PURE__ */ (0, t.jsxs)("label", {
        className: h("flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-muted-foreground transition-[background-color,color,box-shadow,transform] duration-200 hover:bg-background hover:text-foreground focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring motion-reduce:transition-none", s === l.value && "scale-[1.01] bg-primary text-primary-foreground shadow-sm motion-reduce:scale-100", p && "pointer-events-none opacity-50"),
        children: [
          /* @__PURE__ */ (0, t.jsx)("input", {
            type: "radio",
            name: `${r.id}-options`,
            checked: s === l.value,
            disabled: p,
            onChange: () => b(l.value),
            className: "sr-only"
          }),
          s === l.value && /* @__PURE__ */ (0, t.jsx)(X, {
            className: "size-4",
            "aria-hidden": "true"
          }),
          l.label
        ]
      }, String(l.value)))
    });
  }, ce = (r) => {
    const s = z(o), l = new Map(r.items.map((i) => [k(i), i])), c = [...s.map((i) => l.get(i)).filter((i) => !!i), ...r.items.filter((i) => !s.includes(k(i)))], d = (i, f) => {
      const x = i + f;
      x < 0 || x >= c.length || b(tt(c, i, x).map(k), "reorder");
    };
    return /* @__PURE__ */ (0, t.jsxs)("div", {
      className: "space-y-3",
      children: [r.helperText && /* @__PURE__ */ (0, t.jsx)("p", {
        className: "text-sm text-muted-foreground",
        children: r.helperText
      }), /* @__PURE__ */ (0, t.jsx)("ol", {
        className: "space-y-2",
        children: c.map((i, f) => /* @__PURE__ */ (0, t.jsxs)("li", {
          className: "group flex items-center gap-3 rounded-2xl border border-border bg-background p-3 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/50 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
          children: [
            /* @__PURE__ */ (0, t.jsx)("span", {
              className: "grid size-7 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold text-muted-foreground",
              children: f + 1
            }),
            /* @__PURE__ */ (0, t.jsx)(He, {
              className: "size-4 shrink-0 text-muted-foreground",
              "aria-hidden": "true"
            }),
            /* @__PURE__ */ (0, t.jsxs)("div", {
              className: "min-w-0 flex-1",
              children: [/* @__PURE__ */ (0, t.jsx)("p", {
                className: "truncate text-sm font-medium text-foreground",
                children: i.label
              }), i.description && /* @__PURE__ */ (0, t.jsx)("p", {
                className: "text-sm text-muted-foreground",
                children: i.description
              })]
            }),
            /* @__PURE__ */ (0, t.jsxs)("div", {
              className: "flex items-center gap-1",
              children: [/* @__PURE__ */ (0, t.jsx)(N, {
                type: "button",
                appearance: "ghost",
                variant: "secondary",
                size: "icon-lg",
                shape: "round",
                className: "min-h-11 min-w-11",
                "aria-label": `Move ${i.label} up`,
                disabled: p || f === 0,
                onClick: () => d(f, -1),
                children: /* @__PURE__ */ (0, t.jsx)(ve, {
                  className: "size-4",
                  "aria-hidden": "true"
                })
              }), /* @__PURE__ */ (0, t.jsx)(N, {
                type: "button",
                appearance: "ghost",
                variant: "secondary",
                size: "icon-lg",
                shape: "round",
                className: "min-h-11 min-w-11",
                "aria-label": `Move ${i.label} down`,
                disabled: p || f === c.length - 1,
                onClick: () => d(f, 1),
                children: /* @__PURE__ */ (0, t.jsx)(je, {
                  className: "size-4",
                  "aria-hidden": "true"
                })
              })]
            })
          ]
        }, i.id))
      })]
    });
  }, ue = (r) => {
    const s = r.skeletonLines ?? 4;
    return /* @__PURE__ */ (0, t.jsxs)("div", {
      "aria-live": "polite",
      className: "space-y-4",
      children: [/* @__PURE__ */ (0, t.jsxs)("div", {
        className: "flex items-center gap-3 rounded-2xl bg-muted/40 px-4 py-3 text-sm text-muted-foreground",
        children: [/* @__PURE__ */ (0, t.jsx)(K, {
          className: "size-4 animate-spin text-primary motion-reduce:animate-none",
          "aria-hidden": "true"
        }), r.statusLabel ?? "Thinking through the next step..."]
      }), /* @__PURE__ */ (0, t.jsx)("div", {
        className: "space-y-2",
        "aria-hidden": "true",
        children: Array.from({ length: s }, (l, c) => /* @__PURE__ */ (0, t.jsx)("div", { className: h("h-3 animate-pulse rounded-full bg-muted motion-reduce:animate-none", c === s - 1 ? "w-2/3" : "w-full") }, `skeleton-${c}`))
      })]
    });
  }, me = (r) => /* @__PURE__ */ (0, t.jsx)("div", {
    className: "space-y-2",
    children: r.summary.map((s) => /* @__PURE__ */ (0, t.jsxs)("div", {
      className: "flex items-start justify-between gap-4 rounded-2xl border border-border bg-background px-4 py-3",
      children: [/* @__PURE__ */ (0, t.jsxs)("div", {
        className: "min-w-0",
        children: [/* @__PURE__ */ (0, t.jsx)("p", {
          className: "text-xs font-medium uppercase tracking-normal text-muted-foreground",
          children: s.label
        }), /* @__PURE__ */ (0, t.jsx)("div", {
          className: "mt-1 text-sm font-medium text-foreground",
          children: s.value
        })]
      }), s.badge && /* @__PURE__ */ (0, t.jsx)("span", {
        className: "rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary",
        children: s.badge
      })]
    }, s.id))
  }), pe = () => {
    switch (e.type) {
      case "single-select":
      case "multi-select":
      case "visual-options":
      case "chips":
        return ae(e);
      case "slider":
        return oe(e);
      case "free-text":
        return ie(e);
      case "file-upload":
        return le(e);
      case "yes-no":
        return de(e);
      case "sequence":
        return ce(e);
      case "loading":
        return ue(e);
      case "completed":
        return me(e);
      case "custom":
        return te?.({
          schema: e,
          value: o,
          setValue: b,
          emit: j,
          disabled: p
        }) ?? re;
      default:
        return null;
    }
  }, W = Se(e, o) && !p, xe = e.actions?.showFooter ?? e.type !== "loading", Y = Ze(e);
  return /* @__PURE__ */ (0, t.jsxs)("section", {
    "data-slot": "ai-component",
    "aria-labelledby": _,
    "aria-describedby": e.description ? L : void 0,
    className: h("w-full max-w-[772px] rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-xl sm:p-6", "transition-[box-shadow,transform] duration-300 ease-smooth hover:-translate-y-0.5 hover:shadow-2xl motion-reduce:transition-none motion-reduce:hover:translate-y-0", ne),
    children: [
      /* @__PURE__ */ (0, t.jsxs)("div", {
        "data-slot": "ai-component-header",
        className: "mb-5 flex gap-3",
        children: [/* @__PURE__ */ (0, t.jsx)("div", {
          className: h("mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary", e.type === "completed" && "bg-success/10 text-success"),
          children: e.type === "loading" ? /* @__PURE__ */ (0, t.jsx)(K, {
            className: "size-4 animate-spin motion-reduce:animate-none",
            "aria-hidden": "true"
          }) : e.type === "completed" ? /* @__PURE__ */ (0, t.jsx)(J, {
            className: "size-5",
            "aria-hidden": "true"
          }) : /* @__PURE__ */ (0, t.jsx)(We, {
            className: "size-4",
            "aria-hidden": "true"
          })
        }), /* @__PURE__ */ (0, t.jsx)("div", {
          className: "min-w-0 flex-1",
          children: /* @__PURE__ */ (0, t.jsxs)("div", {
            className: "flex items-start justify-between gap-3",
            children: [/* @__PURE__ */ (0, t.jsxs)("div", {
              className: "min-w-0",
              children: [/* @__PURE__ */ (0, t.jsx)("h3", {
                id: _,
                className: "text-base font-semibold leading-6 text-foreground",
                children: e.title
              }), e.description && /* @__PURE__ */ (0, t.jsx)("p", {
                id: L,
                className: "mt-1 text-sm leading-6 text-muted-foreground",
                children: e.description
              })]
            }), /* @__PURE__ */ (0, t.jsxs)("div", {
              className: "flex shrink-0 items-center gap-2",
              children: [
                e.step && /* @__PURE__ */ (0, t.jsx)("span", {
                  className: "rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground",
                  children: e.step.label ?? `${e.step.current} of ${e.step.total}`
                }),
                e.actions?.secondaryAction === "back" && /* @__PURE__ */ (0, t.jsx)(N, {
                  type: "button",
                  appearance: "ghost",
                  variant: "secondary",
                  size: "icon-lg",
                  shape: "round",
                  className: "min-h-11 min-w-11",
                  "aria-label": "Back",
                  disabled: p,
                  onClick: R,
                  children: /* @__PURE__ */ (0, t.jsx)(Ne, {
                    className: "size-4",
                    "aria-hidden": "true"
                  })
                }),
                e.actions?.primaryAction === "next" && /* @__PURE__ */ (0, t.jsx)(N, {
                  type: "button",
                  appearance: "ghost",
                  variant: "secondary",
                  size: "icon-lg",
                  shape: "round",
                  className: "min-h-11 min-w-11",
                  "aria-label": "Next",
                  disabled: !W,
                  onClick: H,
                  children: /* @__PURE__ */ (0, t.jsx)(ke, {
                    className: "size-4",
                    "aria-hidden": "true"
                  })
                }),
                e.showClose && /* @__PURE__ */ (0, t.jsx)(N, {
                  type: "button",
                  appearance: "ghost",
                  variant: "secondary",
                  size: "icon-lg",
                  shape: "round",
                  className: "min-h-11 min-w-11",
                  "aria-label": "Close",
                  disabled: p,
                  onClick: se,
                  children: /* @__PURE__ */ (0, t.jsx)(Ie, {
                    className: "size-4",
                    "aria-hidden": "true"
                  })
                })
              ]
            })]
          })
        })]
      }),
      /* @__PURE__ */ (0, t.jsx)(st, { progress: e.progress }),
      /* @__PURE__ */ (0, t.jsx)("div", {
        "data-slot": "ai-component-body",
        className: "mt-5",
        children: pe()
      }),
      xe && /* @__PURE__ */ (0, t.jsxs)("div", {
        "data-slot": "ai-component-footer",
        className: "mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between",
        children: [/* @__PURE__ */ (0, t.jsxs)("div", {
          className: "min-h-5 text-sm text-muted-foreground",
          children: [(e.type === "multi-select" || e.type === "chips") && /* @__PURE__ */ (0, t.jsxs)("span", { children: [
            z(o).length,
            " ",
            e.selectionLabel ?? "selected"
          ] }), e.type === "file-upload" && Array.isArray(o) && o.length > 0 && `${o.length} attached`]
        }), /* @__PURE__ */ (0, t.jsxs)("div", {
          className: "flex items-center justify-end gap-2",
          children: [Y && /* @__PURE__ */ (0, t.jsx)(N, {
            type: "button",
            appearance: "outline",
            variant: "secondary",
            size: "md",
            disabled: p,
            onClick: R,
            children: Y
          }), /* @__PURE__ */ (0, t.jsxs)(N, {
            type: "button",
            appearance: "solid",
            variant: "primary",
            size: "md",
            disabled: !W,
            onClick: H,
            children: [e.actions?.primaryAction === "next" && /* @__PURE__ */ (0, t.jsx)(Ae, {
              className: "size-4",
              "aria-hidden": "true"
            }), Qe(e)]
          })]
        })]
      })
    ]
  });
}
Q.displayName = "AIComponent";
var T = {
  schema: "json",
  value: "json",
  disabled: "boolean"
}, Z = class extends $e {
  get propDefs() {
    return T;
  }
  static get observedAttributes() {
    return Object.keys(T).map(_e);
  }
  _renderReact() {
    const e = this._readAllProps(), n = e.schema;
    if (!n || typeof n != "object" || !n.id) return g.createElement(g.Fragment);
    const u = Le(this._defaultSlotContainer);
    return g.createElement(Oe, { onInteraction: (a) => y(this, "interaction", a) }, g.createElement(Q, {
      schema: n,
      value: e.value,
      disabled: !!e.disabled,
      onValueChange: (a, m) => y(this, "value-change", {
        value: a,
        meta: m
      }),
      onSubmit: (a, m) => y(this, "submit", {
        value: a,
        meta: m
      }),
      onNext: (a, m) => y(this, "next", {
        value: a,
        meta: m
      }),
      onBack: (a, m) => y(this, "back", {
        value: a,
        meta: m
      }),
      onSkip: (a) => y(this, "skip", a),
      onEdit: (a) => y(this, "edit", a),
      onClose: (a) => y(this, "close", a),
      onFilesSelected: (a, m) => y(this, "files-selected", {
        files: a,
        meta: m
      }),
      onFileCancel: (a, m) => y(this, "file-cancel", {
        file: a,
        meta: m
      })
    }, u));
  }
};
Fe(Z, T);
Te("hf-ai-component", Z);
export {
  Z as AIComponentWC,
  Z as default
};

//# sourceMappingURL=hf-ai-component.js.map