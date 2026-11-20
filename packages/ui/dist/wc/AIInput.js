/* Modified by OpenMeet contributors, 2026: rebrand. See packages/ui/NOTICE. */
import { a as Ae } from "./rolldown-runtime.js";
import { i as Ce, t as Re } from "./vendor/react.js";
import { t as Te } from "./dist.js";
import { t as ke } from "./arrow-down.js";
import { t as ne } from "./arrow-up.js";
import { a as ce, i as De, n as Q, r as Ee } from "./FileUpload.js";
import { t as re } from "./x.js";
import { t as ie } from "./Button.js";
import { n as u } from "./utils.js";
import { t as ze } from "./create-safe-context.js";
var l = /* @__PURE__ */ Ae(Ce(), 1), Pe = 500, Se = 10, Be = 1e6, Fe = /^(import |from |export |function |class |const |let |var |def |package )/m, _e = /^\d{4}-\d{2}-\d{2}[\sT]\d{2}:\d{2}:\d{2}/m, Ke = /^\s+at\s+/m, Oe = Object.freeze({
  json: {
    ext: "json",
    mime: "application/json"
  },
  xml: {
    ext: "xml",
    mime: "application/xml"
  },
  csv: {
    ext: "csv",
    mime: "text/csv"
  },
  log: {
    ext: "log",
    mime: "text/plain"
  },
  code: {
    ext: "txt",
    mime: "text/plain"
  },
  text: {
    ext: "txt",
    mime: "text/plain"
  }
});
function Le(a) {
  return Oe[a];
}
function He(a, t = {}) {
  if (!a) return {
    shouldConvert: !1,
    kind: "text"
  };
  const n = t.charThreshold ?? Pe, s = t.lineThreshold ?? Se, r = t.detectStructured ?? !0, o = a.length > n, c = a.split(`
`), y = c.length > s, N = r && a.length <= Be;
  let f = "text";
  return N && (Ve(a) ? f = "json" : $e(a) ? f = "xml" : Me(a, c) ? f = "code" : Ue(c) ? f = "csv" : Xe(a, c) && (f = "log")), {
    shouldConvert: o || y || f !== "text",
    kind: f
  };
}
function Ve(a) {
  const t = a.trimStart();
  if (!t.startsWith("{") && !t.startsWith("[")) return !1;
  try {
    return JSON.parse(t), !0;
  } catch {
    return !1;
  }
}
function $e(a) {
  const t = a.trimStart();
  return t.startsWith("<") ? /<\/\w+>/.test(t) : !1;
}
function Me(a, t) {
  return t.length < 2 ? !1 : Fe.test(a);
}
function Ue(a) {
  const t = a.filter((n) => n.trim().length > 0);
  if (t.length < 3) return !1;
  for (const n of [",", "	"]) {
    const s = t.map((o) => o.split(n).length), r = s[0];
    if (!(r < 2) && s.every((o) => o === r) && !(n === "," && r < 3))
      return !0;
  }
  return !1;
}
function Xe(a, t) {
  return t.length < 2 ? !1 : t.filter((n) => _e.test(n)).length >= 2 ? !0 : Ke.test(a);
}
var e = Re(), de = "flex-1 h-[40px] resize-none overflow-y-auto bg-transparent text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:text-muted-foreground", fe = "flex-1 h-[32px] resize-none overflow-y-auto bg-transparent text-base leading-6 text-foreground placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:text-muted-foreground", G = Te("flex items-center w-full transition-[color,background-color,border-color,box-shadow,opacity]", {
  variants: {
    state: {
      default: "",
      focused: "",
      withText: "",
      disabled: "cursor-not-allowed",
      attachments: "",
      dragover: ""
    },
    variant: {
      default: "flex-col gap-2 py-4 px-4 rounded-[inherit]",
      compact: "flex-row gap-2 py-4 px-4 rounded-[inherit]",
      inline: "flex-row gap-2 px-4 py-4 rounded-[inherit]"
    }
  },
  defaultVariants: {
    state: "default",
    variant: "default"
  }
});
function J({ state: a, variant: t, className: n }) {
  return u("relative w-full overflow-hidden border bg-background shadow-[var(--shadow-ai-input)] transition-[color,background-color,border-color,box-shadow,opacity] duration-150 ease-out", t === "default" ? "rounded-3xl max-w-[850px]" : "rounded-2xl", a === "disabled" ? "border-border bg-muted" : a === "focused" || a === "withText" || a === "attachments" || a === "dragover" ? "border-primary" : "border-ring/50 hover:border-primary", a === "focused" || a === "withText" || a === "dragover" ? "border-2" : "border-[1.25px]", n);
}
function V({ isDefault: a, dropText: t }) {
  return /* @__PURE__ */ (0, e.jsxs)("div", {
    "data-slot": "ai-input-drop-overlay",
    role: "status",
    "aria-live": "polite",
    className: u("delight-drop-enter absolute inset-1.5 border-2 border-dashed border-primary/50 dark:border-primary/60 pointer-events-none flex flex-col items-center justify-center gap-1.5 z-10", a ? "rounded-[calc(1.5rem-8px)]" : "rounded-[calc(1rem-8px)]"),
    children: [/* @__PURE__ */ (0, e.jsx)(ke, { className: "size-4 text-primary/70 delight-drop-icon" }), /* @__PURE__ */ (0, e.jsx)("span", {
      className: "text-sm text-muted-foreground font-medium",
      children: t
    })]
  });
}
V.displayName = "AIInput.DropOverlay";
function me(a) {
  const t = l.useRef(0);
  l.useRef(!1);
  const n = l.useRef(a);
  l.useEffect(() => {
    n.current = a;
  });
  const s = l.useCallback((r) => {
    const { pasteAsFile: o, onFilesSelected: c, accept: y, disabled: N, value: f, setValue: P } = n.current;
    if (!o || N) return;
    const d = r.clipboardData.getData("text/plain");
    if (!d) return;
    const v = o === !0 ? {} : o, { shouldConvert: I, kind: w } = He(d, {
      charThreshold: v.threshold,
      lineThreshold: v.lineThreshold,
      detectStructured: v.detectStructured
    });
    if (!I || !c) return;
    const { ext: m, mime: T } = Le(w), S = t.current + 1, A = `Pasted-${S}.${m}`;
    if (y && !y.split(",").some((x) => Ee({
      name: A,
      type: T
    }, x))) return;
    let C;
    try {
      C = De([new File([d], A, { type: T })]);
    } catch {
      return;
    }
    if (r.preventDefault(), t.current = S, c(C), v.prefillTemplate) {
      const x = v.prefillTemplate(A, w);
      x?.trim() && P(f ? `${f} ${x}` : x);
    }
    v.onConverted?.(A, w);
  }, []);
  return a.variant === "inline" || !a.pasteAsFile ? { onPaste: void 0 } : { onPaste: s };
}
var [We, M] = ze("AIInput");
function pe({ icon: a, onClick: t, disabled: n, tooltip: s, className: r, ...o }) {
  return /* @__PURE__ */ (0, e.jsx)("button", {
    type: "button",
    "data-slot": "action-button",
    onClick: t,
    disabled: n,
    title: s,
    "aria-label": s,
    className: u("p-2 rounded-full hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed", r),
    ...o,
    children: /* @__PURE__ */ (0, e.jsx)(a, { className: "size-4 text-secondary-foreground" })
  });
}
pe.displayName = "AIInput.ActionButton";
function Y({ icon: a = ne, className: t, onClick: n, disabled: s, ...r }) {
  return /* @__PURE__ */ (0, e.jsx)(ie, {
    type: "button",
    "data-slot": "submit-button",
    size: "icon-sm",
    onClick: n,
    disabled: s,
    "aria-label": "Send message",
    className: u("rounded-full bg-primary hover:bg-primary/90 text-primary-foreground disabled:bg-accent disabled:text-muted-foreground transition-colors duration-150 ease-out", t),
    ...r,
    children: /* @__PURE__ */ (0, e.jsx)(a, { className: "size-4" })
  });
}
Y.displayName = "AIInput.SubmitButton";
function xe({ icon: a, className: t, onClick: n, disabled: s, ...r }) {
  return /* @__PURE__ */ (0, e.jsx)(ie, {
    type: "button",
    "data-slot": "compact-action-button",
    onClick: n,
    disabled: s,
    appearance: "outline",
    variant: "secondary",
    size: "icon",
    className: u("rounded-full border-border text-foreground hover:bg-muted", t),
    ...r,
    children: /* @__PURE__ */ (0, e.jsx)(a, { className: "size-5" })
  });
}
xe.displayName = "AIInput.CompactActionButton";
function $({ onClick: a }) {
  return /* @__PURE__ */ (0, e.jsxs)("button", {
    type: "button",
    onClick: a,
    "aria-label": "Remove all attached files",
    className: "flex items-center gap-1.5 h-5 px-2 py-1 rounded-full bg-accent border border-border text-xs font-medium text-foreground hover:bg-accent/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring transition-colors",
    children: [/* @__PURE__ */ (0, e.jsx)(re, { className: "size-4" }), "Remove all"]
  });
}
$.displayName = "AIInput.RemoveAllButton";
function se({ customButton: a, onClick: t, disabled: n }) {
  const s = {
    onClick: t,
    disabled: n
  };
  return a ? a(s) : /* @__PURE__ */ (0, e.jsx)(Y, { ...s });
}
function ue({ customButton: a, disabled: t }) {
  const n = { disabled: t };
  return a ? a(n) : /* @__PURE__ */ (0, e.jsx)(Y, {
    icon: ne,
    ...n
  });
}
function he({ children: a, variant: t = "default", value: n, defaultValue: s = "", onChange: r, onSubmit: o, uploadingFiles: c = [], onRemoveFile: y, onCancelUpload: N, onRetryUpload: f, onRemoveAllFiles: P, disabled: d = !1, className: v, onFilesSelected: I, accept: w, multiple: m = !0, dropText: T = "Drop files to attach", pasteAsFile: S }) {
  const [A, C] = l.useState(s), [x, ee] = l.useState(!1), U = l.useRef(null), X = l.useRef(null), O = l.useRef(null), { isDragging: B, dropZoneProps: k, openFilePicker: L } = ce({
    onFilesSelected: I,
    accept: w,
    multiple: m,
    disabled: d,
    containerRef: O
  }), D = n !== void 0, b = D ? n : A, p = b.trim().length > 0, E = c.length > 0, h = l.useCallback((R) => {
    r && r(R), D || C(R);
  }, [r, D]), { onPaste: j } = me({
    pasteAsFile: S,
    onFilesSelected: I,
    accept: w,
    disabled: d,
    variant: t,
    value: b,
    setValue: h
  }), g = l.useCallback(() => {
    p && o && (o(b), D || C(""));
  }, [
    p,
    o,
    b,
    D
  ]), F = l.useCallback((R) => {
    R.key === "Enter" && !R.shiftKey && (R.preventDefault(), g());
  }, [g]), W = l.useCallback(() => {
    h(""), t === "inline" ? X.current?.focus() : U.current?.focus();
  }, [h, t]), _ = () => d ? "disabled" : B ? "dragover" : E ? "attachments" : p ? "withText" : x ? "focused" : "default", z = l.useMemo(() => ({
    value: b,
    hasText: p,
    isFocused: x,
    disabled: d,
    variant: t,
    uploadingFiles: c,
    hasAttachments: E,
    setValue: h,
    setIsFocused: ee,
    handleSubmit: g,
    handleKeyDown: F,
    handleClear: W,
    onPaste: j,
    onRemoveFile: y,
    onCancelUpload: N,
    onRetryUpload: f,
    onRemoveAllFiles: P,
    isDragging: B,
    openFilePicker: L,
    onFilesSelected: I,
    textareaRef: U,
    inputRef: X
  }), [
    b,
    p,
    x,
    d,
    t,
    c,
    E,
    h,
    g,
    F,
    W,
    j,
    y,
    N,
    f,
    P,
    B,
    L,
    I
  ]), K = t === "default", H = _();
  return /* @__PURE__ */ (0, e.jsx)(We.Provider, {
    value: z,
    children: /* @__PURE__ */ (0, e.jsx)("div", {
      ref: O,
      "data-slot": "ai-input",
      "data-dragging": B,
      ...k,
      ...I ? { "aria-label": "Chat input with file drop zone" } : {},
      className: J({
        state: H,
        variant: t,
        className: v
      }),
      children: /* @__PURE__ */ (0, e.jsxs)("div", {
        "data-slot": "ai-input-inner",
        className: u(G({
          state: H,
          variant: t
        }), "relative", !K && E && "flex-col items-stretch py-3", d && !K ? "bg-muted" : "bg-background", "rounded-[inherit]", d && K && "bg-muted"),
        children: [B && /* @__PURE__ */ (0, e.jsx)(V, {
          isDefault: K,
          dropText: T
        }), a]
      })
    })
  });
}
he.displayName = "AIInput.Root";
function ge({ placeholder: a = "How can I help you today?", className: t, showClearButton: n = !0 }) {
  const s = M(), r = s.variant === "inline", o = (c) => {
    s.setValue(c.target.value);
  };
  return r ? /* @__PURE__ */ (0, e.jsx)("input", {
    ref: s.inputRef,
    "data-slot": "ai-input-text",
    type: "text",
    value: s.value,
    onChange: o,
    onFocus: () => s.setIsFocused(!0),
    onBlur: () => s.setIsFocused(!1),
    onKeyDown: s.handleKeyDown,
    placeholder: a,
    "aria-label": a,
    disabled: s.disabled,
    className: u("flex-1 min-w-0 bg-transparent text-sm leading-5 text-foreground placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:text-muted-foreground", t)
  }) : /* @__PURE__ */ (0, e.jsxs)("div", {
    "data-slot": "ai-input-text-area",
    className: u("flex gap-2", s.variant === "compact" && !s.hasAttachments ? "min-w-0 flex-1 items-center" : "w-full items-start"),
    children: [/* @__PURE__ */ (0, e.jsx)("textarea", {
      ref: s.textareaRef,
      "data-slot": "ai-input-textarea",
      value: s.value,
      onChange: o,
      onPaste: s.onPaste,
      onFocus: () => s.setIsFocused(!0),
      onBlur: () => s.setIsFocused(!1),
      onKeyDown: s.handleKeyDown,
      placeholder: a,
      "aria-label": a,
      disabled: s.disabled,
      rows: 1,
      className: u(s.variant === "compact" ? fe : de, t)
    }), n && s.variant !== "compact" && s.hasText && !s.disabled && /* @__PURE__ */ (0, e.jsx)("button", {
      type: "button",
      onClick: s.handleClear,
      "aria-label": "Clear input",
      className: "p-2 rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring transition-colors duration-150 ease-out shrink-0",
      children: /* @__PURE__ */ (0, e.jsx)(re, { className: "size-5 text-muted-foreground" })
    })]
  });
}
ge.displayName = "AIInput.TextArea";
function oe({ children: a, className: t }) {
  return /* @__PURE__ */ (0, e.jsx)("div", {
    "data-slot": "ai-input-leading-icon",
    "aria-hidden": "true",
    className: u("flex items-center justify-center shrink-0 size-9 rounded-xl bg-foreground/4 border border-border", t),
    children: a
  });
}
oe.displayName = "AIInput.LeadingIcon";
function ve({ icon: a, className: t, ...n }) {
  const s = M(), r = a ?? ne;
  return /* @__PURE__ */ (0, e.jsx)(ie, {
    type: "button",
    "data-slot": "ai-input-send-button",
    size: "icon-sm",
    onClick: s.handleSubmit,
    disabled: s.disabled || !s.hasText,
    "aria-label": "Send message",
    className: u("rounded-full bg-primary hover:bg-primary/90 text-primary-foreground disabled:bg-accent disabled:text-muted-foreground", "transition-all duration-150 ease-out active:scale-90 motion-reduce:active:scale-100", t),
    ...n,
    children: /* @__PURE__ */ (0, e.jsx)(r, { className: "size-4" })
  });
}
ve.displayName = "AIInput.SendButton";
function be({ icon: a, tooltip: t, className: n, onClick: s, ...r }) {
  const o = M();
  return /* @__PURE__ */ (0, e.jsx)("button", {
    type: "button",
    "data-slot": "ai-input-attach-button",
    onClick: l.useCallback((c) => {
      s ? s(c) : o.onFilesSelected && o.openFilePicker();
    }, [
      s,
      o.onFilesSelected,
      o.openFilePicker
    ]),
    disabled: o.disabled,
    title: t,
    "aria-label": t ?? "Attach file",
    className: u("p-2.5 min-h-11 min-w-11 flex items-center justify-center rounded-full hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed", n),
    ...r,
    children: /* @__PURE__ */ (0, e.jsx)(a, { className: "size-4 text-secondary-foreground" })
  });
}
be.displayName = "AIInput.AttachButton";
function je({ children: a, position: t = "leading", className: n }) {
  return /* @__PURE__ */ (0, e.jsx)("div", {
    "data-slot": "ai-input-actions",
    "data-position": t,
    className: u("flex items-center gap-2", n),
    children: a
  });
}
je.displayName = "AIInput.Actions";
function ye({ children: a, className: t }) {
  const n = M();
  return /* @__PURE__ */ (0, e.jsx)("div", {
    "data-slot": "ai-input-action-bar",
    className: u("flex items-center", n.variant === "compact" && !n.hasAttachments ? "shrink-0 gap-3" : "justify-between w-full", t),
    children: a
  });
}
ye.displayName = "AIInput.ActionBar";
function we({ className: a }) {
  const t = M();
  if (!t.hasAttachments) return null;
  const n = t.uploadingFiles.filter((s) => s.status === "complete" || s.progress >= 100);
  return t.variant !== "default" ? /* @__PURE__ */ (0, e.jsxs)("div", {
    "data-slot": "ai-input-file-preview",
    className: u("w-full flex flex-col gap-2", a),
    children: [
      /* @__PURE__ */ (0, e.jsx)("div", {
        className: "flex gap-2 w-full overflow-x-auto",
        children: t.uploadingFiles.map((s, r) => /* @__PURE__ */ (0, e.jsx)(Q, {
          mobile: !0,
          fileName: s.name,
          fileExtension: s.fileExtension ?? s.name.split(".").pop(),
          progress: s.progress,
          status: s.status,
          className: "shrink-0 delight-stagger",
          style: { "--delight-delay": `${r * 60}ms` },
          onRemove: () => t.onRemoveFile?.(s.id),
          onCancel: () => t.onCancelUpload?.(s.id),
          onRetry: () => t.onRetryUpload?.(s.id)
        }, s.id))
      }),
      /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex items-center justify-between w-full",
        children: [/* @__PURE__ */ (0, e.jsxs)("span", {
          className: "text-xs text-card-foreground",
          children: [
            n.length,
            " file",
            n.length !== 1 ? "s" : "",
            " added"
          ]
        }), /* @__PURE__ */ (0, e.jsx)($, { onClick: t.onRemoveAllFiles })]
      }),
      /* @__PURE__ */ (0, e.jsx)("div", { className: "w-full h-px bg-border" })
    ]
  }) : /* @__PURE__ */ (0, e.jsxs)("div", {
    "data-slot": "ai-input-file-preview",
    className: u("w-full flex flex-col gap-2", a),
    children: [
      /* @__PURE__ */ (0, e.jsx)("div", {
        className: "flex items-start gap-2 w-full overflow-x-auto",
        children: t.uploadingFiles.map((s, r) => /* @__PURE__ */ (0, e.jsx)(Q, {
          fileName: s.name,
          fileSize: s.size,
          fileExtension: s.fileExtension ?? s.name.split(".").pop(),
          progress: s.progress,
          status: s.status,
          className: "flex-1 min-w-0 delight-stagger",
          style: { "--delight-delay": `${r * 60}ms` },
          onRemove: () => t.onRemoveFile?.(s.id),
          onCancel: () => t.onCancelUpload?.(s.id),
          onRetry: () => t.onRetryUpload?.(s.id)
        }, s.id))
      }),
      /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex items-end justify-between w-full",
        children: [/* @__PURE__ */ (0, e.jsxs)("span", {
          className: "text-xs text-card-foreground",
          children: [
            n.length,
            " file",
            n.length !== 1 ? "s" : "",
            " added"
          ]
        }), /* @__PURE__ */ (0, e.jsx)($, { onClick: t.onRemoveAllFiles })]
      }),
      /* @__PURE__ */ (0, e.jsx)("div", { className: "w-full h-px bg-border" })
    ]
  });
}
we.displayName = "AIInput.FilePreview";
function Ne({ variant: a = "default", placeholder: t = "How can I help you today?", value: n, defaultValue: s = "", onChange: r, onSubmit: o, uploadingFiles: c = [], onRemoveFile: y, onCancelUpload: N, onRetryUpload: f, onRemoveAllFiles: P, onFilesSelected: d, accept: v, multiple: I = !0, dropText: w = "Drop files to attach", disabled: m = !1, className: T, leadingActions: S, trailingActions: A, submitButton: C, defaultButton: x, leadingIcon: ee, pasteAsFile: U }) {
  const [X, O] = l.useState(s), [B, k] = l.useState(!1), L = l.useRef(null), D = l.useRef(null), b = l.useRef(null), { isDragging: p, dropZoneProps: E } = ce({
    onFilesSelected: d,
    accept: v,
    multiple: I,
    disabled: m,
    containerRef: b
  }), h = n !== void 0 ? n : X, j = h.trim().length > 0, g = c.length > 0, F = n !== void 0, W = a === "inline", _ = a === "default", z = () => m ? "disabled" : p ? "dragover" : g ? "attachments" : j ? "withText" : B ? "focused" : "default", K = l.useCallback((i) => {
    r && r(i), F || O(i);
  }, [r, F]), H = (i) => {
    K(i.target.value);
  }, { onPaste: R } = me({
    pasteAsFile: U,
    onFilesSelected: d,
    accept: v,
    disabled: m,
    variant: a,
    value: h,
    setValue: K
  }), Z = () => {
    j && o && (o(h), F || O(""));
  }, te = (i) => {
    i.key === "Enter" && !i.shiftKey && (i.preventDefault(), Z());
  }, Ie = () => {
    r && r(""), F || O(""), a === "inline" ? D.current?.focus() : L.current?.focus();
  }, q = c.filter((i) => i.status === "complete" || i.progress >= 100).length, le = !_ && g && /* @__PURE__ */ (0, e.jsxs)("div", {
    "data-slot": "ai-input-file-preview",
    className: "w-full flex flex-col gap-2",
    children: [
      /* @__PURE__ */ (0, e.jsx)("div", {
        className: "flex gap-2 w-full overflow-x-auto",
        children: c.map((i, ae) => /* @__PURE__ */ (0, e.jsx)(Q, {
          mobile: !0,
          fileName: i.name,
          fileExtension: i.fileExtension ?? i.name.split(".").pop(),
          progress: i.progress,
          status: i.status,
          className: "shrink-0 delight-stagger",
          style: { "--delight-delay": `${ae * 60}ms` },
          onRemove: () => y?.(i.id),
          onCancel: () => N?.(i.id),
          onRetry: () => f?.(i.id)
        }, i.id))
      }),
      /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex items-center justify-between w-full",
        children: [/* @__PURE__ */ (0, e.jsxs)("span", {
          className: "text-xs text-card-foreground",
          children: [
            q,
            " file",
            q !== 1 ? "s" : "",
            " added"
          ]
        }), /* @__PURE__ */ (0, e.jsx)($, { onClick: P })]
      }),
      /* @__PURE__ */ (0, e.jsx)("div", { className: "w-full h-px bg-border" })
    ]
  });
  return W ? /* @__PURE__ */ (0, e.jsx)("div", {
    ref: b,
    "data-slot": "ai-input",
    "data-dragging": p,
    ...E,
    ...d ? { "aria-label": "Chat input with file drop zone" } : {},
    className: J({
      state: z(),
      variant: "inline",
      className: T
    }),
    children: /* @__PURE__ */ (0, e.jsxs)("div", {
      "data-slot": "ai-input-inner",
      className: u(G({
        state: z(),
        variant: "inline"
      }), "relative bg-transparent", g && "flex-col items-stretch py-3"),
      children: [
        p && /* @__PURE__ */ (0, e.jsx)(V, {
          isDefault: _,
          dropText: w
        }),
        le,
        /* @__PURE__ */ (0, e.jsxs)("div", {
          className: "flex items-center gap-2 w-full",
          children: [
            /* @__PURE__ */ (0, e.jsx)(oe, { children: ee }),
            /* @__PURE__ */ (0, e.jsx)("input", {
              ref: D,
              "data-slot": "ai-input-text",
              type: "text",
              value: h,
              onChange: H,
              onFocus: () => k(!0),
              onBlur: () => k(!1),
              onKeyDown: te,
              placeholder: t,
              "aria-label": t,
              disabled: m,
              className: "flex-1 min-w-0 bg-transparent text-sm leading-5 text-foreground placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:text-muted-foreground"
            }),
            /* @__PURE__ */ (0, e.jsx)(se, {
              customButton: C,
              onClick: Z,
              disabled: m || !j
            })
          ]
        })
      ]
    })
  }) : _ ? /* @__PURE__ */ (0, e.jsx)("div", {
    ref: b,
    "data-slot": "ai-input",
    "data-dragging": p,
    ...E,
    ...d ? { "aria-label": "Chat input with file drop zone" } : {},
    className: J({
      state: z(),
      variant: "default",
      className: T
    }),
    children: /* @__PURE__ */ (0, e.jsxs)("div", {
      "data-slot": "ai-input-inner",
      className: u(G({
        state: z(),
        variant: "default"
      }), "relative bg-transparent"),
      children: [
        p && /* @__PURE__ */ (0, e.jsx)(V, {
          isDefault: _,
          dropText: w
        }),
        g && /* @__PURE__ */ (0, e.jsxs)("div", {
          "data-slot": "ai-input-file-preview",
          className: "w-full flex flex-col gap-2",
          children: [
            /* @__PURE__ */ (0, e.jsx)("div", {
              className: "flex items-start gap-2 w-full overflow-x-auto",
              children: c.map((i, ae) => /* @__PURE__ */ (0, e.jsx)(Q, {
                fileName: i.name,
                fileSize: i.size,
                fileExtension: i.fileExtension ?? i.name.split(".").pop(),
                progress: i.progress,
                status: i.status,
                className: "flex-1 min-w-0 delight-stagger",
                style: { "--delight-delay": `${ae * 60}ms` },
                onRemove: () => y?.(i.id),
                onCancel: () => N?.(i.id),
                onRetry: () => f?.(i.id)
              }, i.id))
            }),
            /* @__PURE__ */ (0, e.jsxs)("div", {
              className: "flex items-end justify-between w-full",
              children: [/* @__PURE__ */ (0, e.jsxs)("span", {
                className: "text-xs text-card-foreground",
                children: [
                  q,
                  " file",
                  q !== 1 ? "s" : "",
                  " added"
                ]
              }), /* @__PURE__ */ (0, e.jsx)($, { onClick: P })]
            }),
            /* @__PURE__ */ (0, e.jsx)("div", { className: "w-full h-px bg-border" })
          ]
        }),
        /* @__PURE__ */ (0, e.jsxs)("div", {
          "data-slot": "ai-input-text-area",
          className: "flex items-start gap-2 w-full",
          children: [/* @__PURE__ */ (0, e.jsx)("textarea", {
            ref: L,
            "data-slot": "ai-input-textarea",
            value: h,
            onChange: H,
            onFocus: () => k(!0),
            onBlur: () => k(!1),
            onKeyDown: te,
            onPaste: R,
            placeholder: t,
            "aria-label": t,
            disabled: m,
            rows: 1,
            className: de
          }), j && !m && /* @__PURE__ */ (0, e.jsx)("button", {
            type: "button",
            onClick: Ie,
            "aria-label": "Clear input",
            className: "p-2 rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring transition-colors duration-150 ease-out shrink-0",
            children: /* @__PURE__ */ (0, e.jsx)(re, { className: "size-5 text-muted-foreground" })
          })]
        }),
        /* @__PURE__ */ (0, e.jsxs)("div", {
          "data-slot": "ai-input-action-bar",
          className: "flex items-center justify-between w-full",
          children: [/* @__PURE__ */ (0, e.jsx)("div", {
            "data-slot": "ai-input-actions",
            className: "flex items-center gap-2",
            children: S
          }), /* @__PURE__ */ (0, e.jsxs)("div", {
            "data-slot": "ai-input-actions",
            className: "flex items-center gap-2",
            children: [A, j ? /* @__PURE__ */ (0, e.jsx)(se, {
              customButton: C,
              onClick: Z,
              disabled: m || !j
            }) : /* @__PURE__ */ (0, e.jsx)(ue, {
              customButton: x,
              disabled: m
            })]
          })]
        })
      ]
    })
  }) : /* @__PURE__ */ (0, e.jsx)("div", {
    ref: b,
    "data-slot": "ai-input",
    "data-dragging": p,
    ...E,
    ...d ? { "aria-label": "Chat input with file drop zone" } : {},
    className: J({
      state: z(),
      variant: "compact",
      className: T
    }),
    children: /* @__PURE__ */ (0, e.jsxs)("div", {
      "data-slot": "ai-input-inner",
      className: u(G({
        state: z(),
        variant: "compact"
      }), "relative bg-transparent", g && "flex-col items-stretch"),
      children: [
        p && /* @__PURE__ */ (0, e.jsx)(V, {
          isDefault: _,
          dropText: w
        }),
        le,
        /* @__PURE__ */ (0, e.jsx)("div", {
          "data-slot": "ai-input-text-area",
          className: u("flex gap-2", g ? "w-full items-start" : "min-w-0 flex-1 items-center"),
          children: /* @__PURE__ */ (0, e.jsx)("textarea", {
            ref: L,
            "data-slot": "ai-input-textarea",
            value: h,
            onChange: H,
            onFocus: () => k(!0),
            onBlur: () => k(!1),
            onKeyDown: te,
            onPaste: R,
            placeholder: t,
            "aria-label": t,
            disabled: m,
            rows: 1,
            className: fe
          })
        }),
        /* @__PURE__ */ (0, e.jsxs)("div", {
          "data-slot": "ai-input-action-bar",
          className: u("flex items-center", g ? "justify-between w-full" : "shrink-0 gap-3"),
          children: [/* @__PURE__ */ (0, e.jsx)("div", {
            "data-slot": "ai-input-actions",
            className: "flex items-center gap-2",
            children: S
          }), /* @__PURE__ */ (0, e.jsxs)("div", {
            "data-slot": "ai-input-actions",
            className: "flex items-center gap-2",
            children: [A, j ? /* @__PURE__ */ (0, e.jsx)(se, {
              customButton: C,
              onClick: Z,
              disabled: m || !j
            }) : /* @__PURE__ */ (0, e.jsx)(ue, {
              customButton: x,
              disabled: m
            })]
          })]
        })
      ]
    })
  });
}
Ne.displayName = "AIInput";
var nt = Object.assign(Ne, {
  Root: he,
  TextArea: ge,
  LeadingIcon: oe,
  SendButton: ve,
  AttachButton: be,
  Actions: je,
  ActionBar: ye,
  FilePreview: we,
  ActionButton: pe,
  SubmitButton: Y,
  CompactActionButton: xe
});
export {
  nt as t
};

//# sourceMappingURL=AIInput.js.map