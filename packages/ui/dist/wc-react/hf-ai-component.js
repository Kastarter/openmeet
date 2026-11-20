import { t as P } from "./createLucideIcon.js";
import { t as ve } from "./arrow-down.js";
import { t as Ne } from "./arrow-up.js";
import { t as Z } from "./check.js";
import { t as ke } from "./chevron-left.js";
import { t as we } from "./chevron-right.js";
import { n as Ce } from "./FileTypeIcon.js";
import { t as ze } from "./circle.js";
import { t as Ae } from "./FileUpload.js";
import { r as X } from "./spinner.js";
import { t as Ie } from "./plus.js";
import { t as Le } from "./x.js";
import { t as w } from "./Button.js";
import { a as x, f as v, i as Fe, l as $e, o as _e, t as je, u as Te } from "./_shared.js";
import { t as Me } from "./use-controllable-state.js";
import { t as Ve } from "./Slider.js";
import { t as Pe } from "./Progress.js";
import { t as Be } from "./Input2.js";
import { t as Ee } from "./Textarea2.js";
import { n as Oe, t as De } from "./interaction-context.js";
import * as h from "react";
import j from "react";
import { Fragment as J, jsx as r, jsxs as o } from "react/jsx-runtime";
var Re = [["circle", {
  cx: "12",
  cy: "12",
  r: "10",
  key: "1mglay"
}], ["path", {
  d: "m9 12 2 2 4-4",
  key: "dzmm74"
}]], S = P("circle-check", Re), Ue = [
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
], qe = P("grip-vertical", Ue), He = [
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
], We = P("message-square-text", He), T = "__other__";
function C(e) {
  return e.value ?? e.id;
}
function I(e) {
  return Array.isArray(e) ? e.filter((n) => typeof n == "string") : typeof e == "string" ? e ? [e] : [] : [];
}
function Ye(e) {
  return typeof e == "string" ? e : B(e) ? T : "";
}
function B(e) {
  return !!e && typeof e == "object" && !Array.isArray(e) && "kind" in e && e.kind === "other";
}
function Q(e, n, m) {
  return Math.min(Math.max(e, n), m);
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
      return e.items.map((n) => C(n));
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
      return B(n) ? n.value.trim().length > 0 : typeof n == "string" && n.length > 0;
    case "multi-select":
    case "chips": {
      const m = I(n), i = e.minSelections ?? 1;
      return m.length >= i;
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
      return I(n).length > 0;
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
  return e.slice(0, n).map((m) => ({
    id: `${m.name}-${m.size}-${m.lastModified}`,
    name: m.name,
    size: m.size,
    type: m.type,
    progress: 100,
    status: "attached"
  }));
}
function tt(e, n, m) {
  const i = [...e], [p] = i.splice(n, 1);
  return i.splice(m, 0, p), i;
}
function rt(...e) {
  return e.filter(Boolean).join(" ") || void 0;
}
function M({ selected: e, multiple: n }) {
  return n ? /* @__PURE__ */ r("span", {
    "aria-hidden": "true",
    className: v("grid size-5 shrink-0 place-items-center rounded-md border transition-colors duration-200 motion-reduce:transition-none", e ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-transparent"),
    children: /* @__PURE__ */ r(Z, { className: "size-3.5" })
  }) : e ? /* @__PURE__ */ r(S, {
    className: "size-5 shrink-0 text-primary",
    "aria-hidden": "true"
  }) : /* @__PURE__ */ r(ze, {
    className: "size-5 shrink-0 text-muted-foreground",
    "aria-hidden": "true"
  });
}
function nt({ option: e, selected: n, multiple: m, visual: i, disabled: p, name: L, onSelect: F }) {
  const z = p || e.disabled;
  return /* @__PURE__ */ o("label", {
    className: v("group min-h-12 w-full rounded-2xl border bg-background text-start transition-[border-color,background-color,box-shadow,transform] duration-200 ease-smooth hover:-translate-y-0.5 hover:border-primary/50 hover:bg-muted/40 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0", n && "scale-[1.01] border-primary bg-primary/5 shadow-[0_0_0_1px_hsl(var(--primary)/0.24)] motion-reduce:scale-100", z && "pointer-events-none opacity-50", i ? "overflow-hidden p-0" : "flex items-center gap-3 px-4 py-3"),
    children: [/* @__PURE__ */ r("input", {
      type: m ? "checkbox" : "radio",
      name: L,
      checked: n,
      disabled: z,
      onChange: () => F(e),
      className: "sr-only"
    }), i ? /* @__PURE__ */ o(J, { children: [/* @__PURE__ */ o("div", {
      className: "relative aspect-[4/3] w-full overflow-hidden bg-muted",
      children: [
        e.imageSrc ? /* @__PURE__ */ r("img", {
          src: e.imageSrc,
          alt: e.imageAlt ?? e.label,
          loading: "lazy",
          decoding: "async",
          className: "size-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        }) : /* @__PURE__ */ r("div", {
          className: "grid size-full place-items-center bg-muted text-muted-foreground",
          children: /* @__PURE__ */ r(Ce, {
            className: "size-7",
            "aria-hidden": "true"
          })
        }),
        e.badge && /* @__PURE__ */ r("span", {
          className: "absolute start-3 top-3 rounded-full bg-background/90 px-2 py-1 text-xs font-medium text-foreground shadow-sm",
          children: e.badge
        }),
        /* @__PURE__ */ r("span", {
          className: "absolute end-3 top-3",
          children: /* @__PURE__ */ r(M, { selected: n })
        })
      ]
    }), /* @__PURE__ */ o("span", {
      className: "flex flex-col gap-1 p-3",
      children: [/* @__PURE__ */ r("span", {
        className: "text-sm font-medium text-foreground",
        children: e.label
      }), e.description && /* @__PURE__ */ r("span", {
        className: "text-xs leading-5 text-muted-foreground",
        children: e.description
      })]
    })] }) : /* @__PURE__ */ o(J, { children: [
      /* @__PURE__ */ r(M, {
        selected: n,
        multiple: m
      }),
      /* @__PURE__ */ o("span", {
        className: "flex min-w-0 flex-1 flex-col gap-0.5",
        children: [/* @__PURE__ */ r("span", {
          className: "text-sm font-medium text-foreground",
          children: e.label
        }), e.description && /* @__PURE__ */ r("span", {
          className: "text-sm leading-5 text-muted-foreground",
          children: e.description
        })]
      }),
      e.meta && /* @__PURE__ */ r("span", {
        className: "shrink-0 text-xs font-medium text-muted-foreground",
        children: e.meta
      })
    ] })]
  });
}
function at({ progress: e }) {
  return e?.length ? /* @__PURE__ */ r("div", {
    "data-slot": "ai-component-progress",
    className: "grid gap-2",
    style: { gridTemplateColumns: `repeat(${e.length}, minmax(0, 1fr))` },
    children: e.map((n) => /* @__PURE__ */ r("div", {
      className: "min-w-0",
      children: /* @__PURE__ */ r(Pe, {
        value: n.value,
        size: "sm",
        label: n.label,
        className: "gap-1"
      })
    }, n.id))
  }) : null;
}
function ee({ schema: e, value: n, defaultValue: m, onValueChange: i, onSubmit: p, onNext: L, onBack: F, onSkip: z, onEdit: E, onClose: O, onFilesSelected: re, onFileCancel: ne, onInteraction: D, renderCustom: ae, children: oe, disabled: f, className: ie }) {
  const $ = h.useId(), _ = h.useId(), R = h.useId(), U = h.useId(), q = h.useContext(De), [s, H] = Me({
    value: n,
    defaultValue: m ?? Ke(e)
  }), N = h.useCallback((t, a = s) => {
    const d = {
      componentId: e.id,
      componentType: "component",
      action: t,
      value: a,
      timestamp: Date.now()
    };
    q?.onInteraction?.(d), D?.(d);
  }, [
    s,
    q,
    D,
    e.id
  ]), y = h.useCallback((t, a = "change", d) => {
    H(t), i?.(t, {
      schema: e,
      action: a,
      option: d
    }), N(a, t);
  }, [
    N,
    i,
    e,
    H
  ]), W = h.useCallback(() => {
    const t = e.type === "completed" ? "start" : e.actions?.primaryAction ?? "submit", a = {
      schema: e,
      action: t
    };
    if (N(t, s), t === "next") {
      L?.(s, a);
      return;
    }
    p?.(s, a);
  }, [
    s,
    N,
    L,
    p,
    e
  ]), Y = h.useCallback(() => {
    const t = e.type === "completed" ? "edit" : e.actions?.secondaryAction ?? (e.required === !1 ? "skip" : "back"), a = {
      schema: e,
      action: t
    };
    if (N(t, s), t === "skip") {
      z?.(a);
      return;
    }
    if (t === "edit") {
      E?.(a);
      return;
    }
    F?.(s, a);
  }, [
    s,
    N,
    F,
    E,
    z,
    e
  ]), se = h.useCallback(() => {
    const t = {
      schema: e,
      action: "close"
    };
    N("close", s), O?.(t);
  }, [
    s,
    N,
    O,
    e
  ]), le = (t) => {
    const a = t.type === "multi-select", d = I(s), u = Ye(s), c = a || t.type === "chips", l = t.type === "visual-options", b = (g) => {
      const k = C(g);
      if (c) {
        const A = d.includes(k), xe = t.maxSelections ?? Number.POSITIVE_INFINITY;
        y(A ? d.filter((he) => he !== k) : d.length < xe ? [...d, k] : d, "change", g);
        return;
      }
      y(k, "change", g);
    };
    return /* @__PURE__ */ o("div", {
      ...c ? {
        role: "group",
        "aria-label": t.title
      } : {
        role: "radiogroup",
        "aria-labelledby": $
      },
      className: v("grid gap-3", l && "grid-cols-1 sm:grid-cols-2", t.type === "chips" && "flex flex-wrap rounded-2xl bg-muted/40 p-1.5"),
      children: [t.options.map((g) => {
        const k = C(g), A = c ? d.includes(k) : u === k;
        return t.type === "chips" ? /* @__PURE__ */ o("label", {
          className: v("min-h-10 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-[background-color,color,transform] duration-200 hover:bg-background hover:text-foreground focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring motion-reduce:transition-none", A && "scale-[1.01] bg-background text-foreground shadow-xs motion-reduce:scale-100", (f || g.disabled) && "pointer-events-none opacity-50"),
          children: [/* @__PURE__ */ r("input", {
            type: "checkbox",
            name: `${t.id}-options`,
            checked: A,
            disabled: f || g.disabled,
            onChange: () => b(g),
            className: "sr-only"
          }), g.label]
        }, g.id) : /* @__PURE__ */ r(nt, {
          option: g,
          selected: A,
          multiple: a,
          visual: l,
          disabled: f,
          name: `${t.id}-options`,
          onSelect: b
        }, g.id);
      }), t.allowOther && !c && !l && /* @__PURE__ */ o("div", {
        className: v("rounded-2xl border border-dashed bg-background transition-colors duration-200 motion-reduce:transition-none", u === T ? "border-primary bg-primary/5" : "border-border"),
        children: [/* @__PURE__ */ o("label", {
          className: v("flex min-h-12 w-full items-center gap-3 px-4 py-3 text-start focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring", f && "pointer-events-none opacity-50"),
          children: [
            /* @__PURE__ */ r("input", {
              type: "radio",
              name: `${t.id}-options`,
              checked: u === T,
              disabled: f,
              onChange: () => y({
                kind: "other",
                value: "",
                label: t.otherLabel
              }, "change"),
              className: "sr-only"
            }),
            /* @__PURE__ */ r(M, { selected: u === T }),
            /* @__PURE__ */ r("span", {
              className: "text-sm font-medium text-foreground",
              children: t.otherLabel ?? "Other..."
            })
          ]
        }), B(s) && /* @__PURE__ */ o("div", {
          className: "space-y-2 px-4 pb-4",
          children: [/* @__PURE__ */ r(Be, {
            value: s.value,
            "aria-label": `${t.otherLabel ?? "Other"} details for ${t.title}`,
            "aria-describedby": t.otherHelpText ? R : void 0,
            placeholder: t.otherPlaceholder ?? "Add details",
            disabled: f,
            onChange: (g) => y({
              ...s,
              value: g.currentTarget.value
            }, "change")
          }), t.otherHelpText && /* @__PURE__ */ r("p", {
            id: R,
            className: "text-xs text-muted-foreground",
            children: t.otherHelpText
          })]
        })]
      })]
    });
  }, de = (t) => {
    const a = t.min ?? 0, d = t.max ?? 100, u = typeof s == "number" ? Q(s, a, d) : a;
    return /* @__PURE__ */ o("div", {
      className: "space-y-5 py-2",
      children: [/* @__PURE__ */ r(Ve, {
        min: a,
        max: d,
        step: t.increment,
        value: [u],
        "aria-label": t.title,
        "aria-describedby": t.description ? _ : void 0,
        labelMode: "floating",
        valueFormat: t.valueFormat,
        showMinMax: !0,
        disabled: f,
        onValueChange: (c) => y(c[0] ?? a)
      }), (t.minLabel || t.maxLabel) && /* @__PURE__ */ o("div", {
        className: "flex items-center justify-between text-xs font-medium text-muted-foreground",
        children: [/* @__PURE__ */ r("span", { children: t.minLabel }), /* @__PURE__ */ r("span", { children: t.maxLabel })]
      })]
    });
  }, ce = (t) => {
    const a = typeof s == "string" ? s : "", d = a.length, u = t.maxLength;
    return /* @__PURE__ */ o("div", {
      className: "space-y-2",
      children: [/* @__PURE__ */ r(Ee, {
        value: a,
        rows: t.rows ?? 5,
        maxLength: u,
        "aria-label": t.title,
        "aria-describedby": rt(t.description ? _ : void 0, u ? U : void 0),
        placeholder: t.placeholder ?? "Write your answer...",
        disabled: f,
        onChange: (c) => y(c.currentTarget.value),
        className: "min-h-32 resize-y rounded-2xl"
      }), u && /* @__PURE__ */ o("p", {
        id: U,
        className: "text-end text-xs text-muted-foreground",
        children: [
          d,
          "/",
          u
        ]
      })]
    });
  }, ue = (t) => {
    const a = Array.isArray(s) ? s.filter((c) => !!c && typeof c == "object" && "name" in c) : [], d = (c) => {
      const l = Array.from(c);
      l.length && (y(et(l, t.maxFiles), "file-select"), re?.(l.slice(0, t.maxFiles), {
        schema: e,
        action: "file-select"
      }));
    }, u = (c) => {
      const l = a.find((b) => b.id === c);
      l && (y(a.filter((b) => b.id !== c), "file-cancel"), ne?.(l, {
        schema: e,
        action: "file-cancel"
      }));
    };
    return /* @__PURE__ */ r(Ae, {
      files: a.map((c) => ({
        id: c.id,
        name: c.name,
        size: c.error ?? Ge(c.size),
        extension: Xe(c.name),
        progress: Q(c.progress ?? 100, 0, 100),
        status: Je(c.status)
      })),
      onFilesSelected: d,
      onFileRemove: u,
      onFileCancel: u,
      areaProps: {
        accept: t.accept,
        multiple: t.multiple,
        disabled: f,
        clickText: t.uploadLabel ?? "Drop files here",
        dragText: "or browse",
        "aria-label": `${t.uploadLabel ?? "Upload files"} for ${t.title}`,
        supportingText: t.uploadDescription ?? "Attach source files, screenshots, or references.",
        className: "min-h-36 rounded-2xl bg-muted/30"
      }
    });
  }, me = (t) => {
    const a = typeof s == "boolean" ? s : null;
    return /* @__PURE__ */ r("div", {
      role: "radiogroup",
      "aria-labelledby": $,
      className: "grid grid-cols-2 gap-2 rounded-2xl bg-muted/40 p-1.5",
      children: [{
        value: !0,
        label: t.yesLabel ?? "Yes"
      }, {
        value: !1,
        label: t.noLabel ?? "No"
      }].map((d) => /* @__PURE__ */ o("label", {
        className: v("flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-muted-foreground transition-[background-color,color,box-shadow,transform] duration-200 hover:bg-background hover:text-foreground focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring motion-reduce:transition-none", a === d.value && "scale-[1.01] bg-primary text-primary-foreground shadow-sm motion-reduce:scale-100", f && "pointer-events-none opacity-50"),
        children: [
          /* @__PURE__ */ r("input", {
            type: "radio",
            name: `${t.id}-options`,
            checked: a === d.value,
            disabled: f,
            onChange: () => y(d.value),
            className: "sr-only"
          }),
          a === d.value && /* @__PURE__ */ r(Z, {
            className: "size-4",
            "aria-hidden": "true"
          }),
          d.label
        ]
      }, String(d.value)))
    });
  }, pe = (t) => {
    const a = I(s), d = new Map(t.items.map((l) => [C(l), l])), u = [...a.map((l) => d.get(l)).filter((l) => !!l), ...t.items.filter((l) => !a.includes(C(l)))], c = (l, b) => {
      const g = l + b;
      g < 0 || g >= u.length || y(tt(u, l, g).map(C), "reorder");
    };
    return /* @__PURE__ */ o("div", {
      className: "space-y-3",
      children: [t.helperText && /* @__PURE__ */ r("p", {
        className: "text-sm text-muted-foreground",
        children: t.helperText
      }), /* @__PURE__ */ r("ol", {
        className: "space-y-2",
        children: u.map((l, b) => /* @__PURE__ */ o("li", {
          className: "group flex items-center gap-3 rounded-2xl border border-border bg-background p-3 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/50 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
          children: [
            /* @__PURE__ */ r("span", {
              className: "grid size-7 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold text-muted-foreground",
              children: b + 1
            }),
            /* @__PURE__ */ r(qe, {
              className: "size-4 shrink-0 text-muted-foreground",
              "aria-hidden": "true"
            }),
            /* @__PURE__ */ o("div", {
              className: "min-w-0 flex-1",
              children: [/* @__PURE__ */ r("p", {
                className: "truncate text-sm font-medium text-foreground",
                children: l.label
              }), l.description && /* @__PURE__ */ r("p", {
                className: "text-sm text-muted-foreground",
                children: l.description
              })]
            }),
            /* @__PURE__ */ o("div", {
              className: "flex items-center gap-1",
              children: [/* @__PURE__ */ r(w, {
                type: "button",
                appearance: "ghost",
                variant: "secondary",
                size: "icon-lg",
                shape: "round",
                className: "min-h-11 min-w-11",
                "aria-label": `Move ${l.label} up`,
                disabled: f || b === 0,
                onClick: () => c(b, -1),
                children: /* @__PURE__ */ r(Ne, {
                  className: "size-4",
                  "aria-hidden": "true"
                })
              }), /* @__PURE__ */ r(w, {
                type: "button",
                appearance: "ghost",
                variant: "secondary",
                size: "icon-lg",
                shape: "round",
                className: "min-h-11 min-w-11",
                "aria-label": `Move ${l.label} down`,
                disabled: f || b === u.length - 1,
                onClick: () => c(b, 1),
                children: /* @__PURE__ */ r(ve, {
                  className: "size-4",
                  "aria-hidden": "true"
                })
              })]
            })
          ]
        }, l.id))
      })]
    });
  }, fe = (t) => {
    const a = t.skeletonLines ?? 4;
    return /* @__PURE__ */ o("div", {
      "aria-live": "polite",
      className: "space-y-4",
      children: [/* @__PURE__ */ o("div", {
        className: "flex items-center gap-3 rounded-2xl bg-muted/40 px-4 py-3 text-sm text-muted-foreground",
        children: [/* @__PURE__ */ r(X, {
          className: "size-4 animate-spin text-primary motion-reduce:animate-none",
          "aria-hidden": "true"
        }), t.statusLabel ?? "Thinking through the next step..."]
      }), /* @__PURE__ */ r("div", {
        className: "space-y-2",
        "aria-hidden": "true",
        children: Array.from({ length: a }, (d, u) => /* @__PURE__ */ r("div", { className: v("h-3 animate-pulse rounded-full bg-muted motion-reduce:animate-none", u === a - 1 ? "w-2/3" : "w-full") }, `skeleton-${u}`))
      })]
    });
  }, ge = (t) => /* @__PURE__ */ r("div", {
    className: "space-y-2",
    children: t.summary.map((a) => /* @__PURE__ */ o("div", {
      className: "flex items-start justify-between gap-4 rounded-2xl border border-border bg-background px-4 py-3",
      children: [/* @__PURE__ */ o("div", {
        className: "min-w-0",
        children: [/* @__PURE__ */ r("p", {
          className: "text-xs font-medium uppercase tracking-normal text-muted-foreground",
          children: a.label
        }), /* @__PURE__ */ r("div", {
          className: "mt-1 text-sm font-medium text-foreground",
          children: a.value
        })]
      }), a.badge && /* @__PURE__ */ r("span", {
        className: "rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary",
        children: a.badge
      })]
    }, a.id))
  }), be = () => {
    switch (e.type) {
      case "single-select":
      case "multi-select":
      case "visual-options":
      case "chips":
        return le(e);
      case "slider":
        return de(e);
      case "free-text":
        return ce(e);
      case "file-upload":
        return ue(e);
      case "yes-no":
        return me(e);
      case "sequence":
        return pe(e);
      case "loading":
        return fe(e);
      case "completed":
        return ge(e);
      case "custom":
        return ae?.({
          schema: e,
          value: s,
          setValue: y,
          emit: N,
          disabled: f
        }) ?? oe;
      default:
        return null;
    }
  }, K = Se(e, s) && !f, ye = e.actions?.showFooter ?? e.type !== "loading", G = Ze(e);
  return /* @__PURE__ */ o("section", {
    "data-slot": "ai-component",
    "aria-labelledby": $,
    "aria-describedby": e.description ? _ : void 0,
    className: v("w-full max-w-[772px] rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-xl sm:p-6", "transition-[box-shadow,transform] duration-300 ease-smooth hover:-translate-y-0.5 hover:shadow-2xl motion-reduce:transition-none motion-reduce:hover:translate-y-0", ie),
    children: [
      /* @__PURE__ */ o("div", {
        "data-slot": "ai-component-header",
        className: "mb-5 flex gap-3",
        children: [/* @__PURE__ */ r("div", {
          className: v("mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary", e.type === "completed" && "bg-success/10 text-success"),
          children: e.type === "loading" ? /* @__PURE__ */ r(X, {
            className: "size-4 animate-spin motion-reduce:animate-none",
            "aria-hidden": "true"
          }) : e.type === "completed" ? /* @__PURE__ */ r(S, {
            className: "size-5",
            "aria-hidden": "true"
          }) : /* @__PURE__ */ r(We, {
            className: "size-4",
            "aria-hidden": "true"
          })
        }), /* @__PURE__ */ r("div", {
          className: "min-w-0 flex-1",
          children: /* @__PURE__ */ o("div", {
            className: "flex items-start justify-between gap-3",
            children: [/* @__PURE__ */ o("div", {
              className: "min-w-0",
              children: [/* @__PURE__ */ r("h3", {
                id: $,
                className: "text-base font-semibold leading-6 text-foreground",
                children: e.title
              }), e.description && /* @__PURE__ */ r("p", {
                id: _,
                className: "mt-1 text-sm leading-6 text-muted-foreground",
                children: e.description
              })]
            }), /* @__PURE__ */ o("div", {
              className: "flex shrink-0 items-center gap-2",
              children: [
                e.step && /* @__PURE__ */ r("span", {
                  className: "rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground",
                  children: e.step.label ?? `${e.step.current} of ${e.step.total}`
                }),
                e.actions?.secondaryAction === "back" && /* @__PURE__ */ r(w, {
                  type: "button",
                  appearance: "ghost",
                  variant: "secondary",
                  size: "icon-lg",
                  shape: "round",
                  className: "min-h-11 min-w-11",
                  "aria-label": "Back",
                  disabled: f,
                  onClick: Y,
                  children: /* @__PURE__ */ r(ke, {
                    className: "size-4",
                    "aria-hidden": "true"
                  })
                }),
                e.actions?.primaryAction === "next" && /* @__PURE__ */ r(w, {
                  type: "button",
                  appearance: "ghost",
                  variant: "secondary",
                  size: "icon-lg",
                  shape: "round",
                  className: "min-h-11 min-w-11",
                  "aria-label": "Next",
                  disabled: !K,
                  onClick: W,
                  children: /* @__PURE__ */ r(we, {
                    className: "size-4",
                    "aria-hidden": "true"
                  })
                }),
                e.showClose && /* @__PURE__ */ r(w, {
                  type: "button",
                  appearance: "ghost",
                  variant: "secondary",
                  size: "icon-lg",
                  shape: "round",
                  className: "min-h-11 min-w-11",
                  "aria-label": "Close",
                  disabled: f,
                  onClick: se,
                  children: /* @__PURE__ */ r(Le, {
                    className: "size-4",
                    "aria-hidden": "true"
                  })
                })
              ]
            })]
          })
        })]
      }),
      /* @__PURE__ */ r(at, { progress: e.progress }),
      /* @__PURE__ */ r("div", {
        "data-slot": "ai-component-body",
        className: "mt-5",
        children: be()
      }),
      ye && /* @__PURE__ */ o("div", {
        "data-slot": "ai-component-footer",
        className: "mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between",
        children: [/* @__PURE__ */ o("div", {
          className: "min-h-5 text-sm text-muted-foreground",
          children: [(e.type === "multi-select" || e.type === "chips") && /* @__PURE__ */ o("span", { children: [
            I(s).length,
            " ",
            e.selectionLabel ?? "selected"
          ] }), e.type === "file-upload" && Array.isArray(s) && s.length > 0 && `${s.length} attached`]
        }), /* @__PURE__ */ o("div", {
          className: "flex items-center justify-end gap-2",
          children: [G && /* @__PURE__ */ r(w, {
            type: "button",
            appearance: "outline",
            variant: "secondary",
            size: "md",
            disabled: f,
            onClick: Y,
            children: G
          }), /* @__PURE__ */ o(w, {
            type: "button",
            appearance: "solid",
            variant: "primary",
            size: "md",
            disabled: !K,
            onClick: W,
            children: [e.actions?.primaryAction === "next" && /* @__PURE__ */ r(Ie, {
              className: "size-4",
              "aria-hidden": "true"
            }), Qe(e)]
          })]
        })]
      })
    ]
  });
}
ee.displayName = "AIComponent";
var V = {
  schema: "json",
  value: "json",
  disabled: "boolean"
}, te = class extends je {
  get propDefs() {
    return V;
  }
  static get observedAttributes() {
    return Object.keys(V).map(Fe);
  }
  _renderReact() {
    const e = this._readAllProps(), n = e.schema;
    if (!n || typeof n != "object" || !n.id) return j.createElement(j.Fragment);
    const m = $e(this._defaultSlotContainer);
    return j.createElement(Oe, { onInteraction: (i) => x(this, "interaction", i) }, j.createElement(ee, {
      schema: n,
      value: e.value,
      disabled: !!e.disabled,
      onValueChange: (i, p) => x(this, "value-change", {
        value: i,
        meta: p
      }),
      onSubmit: (i, p) => x(this, "submit", {
        value: i,
        meta: p
      }),
      onNext: (i, p) => x(this, "next", {
        value: i,
        meta: p
      }),
      onBack: (i, p) => x(this, "back", {
        value: i,
        meta: p
      }),
      onSkip: (i) => x(this, "skip", i),
      onEdit: (i) => x(this, "edit", i),
      onClose: (i) => x(this, "close", i),
      onFilesSelected: (i, p) => x(this, "files-selected", {
        files: i,
        meta: p
      }),
      onFileCancel: (i, p) => x(this, "file-cancel", {
        file: i,
        meta: p
      })
    }, m));
  }
};
_e(te, V);
Te("hf-ai-component", te);
export {
  te as AIComponentWC,
  te as default
};

//# sourceMappingURL=hf-ai-component.js.map