/* Modified by OpenMeet contributors, 2026: rebrand. See packages/ui/NOTICE. */
import { t as Re } from "./dist.js";
import { t as Te } from "./arrow-down.js";
import { t as se } from "./arrow-up.js";
import { a as de, i as ke, n as Y, r as De } from "./FileUpload.js";
import { t as oe } from "./x.js";
import { t as ie } from "./Button.js";
import { f as c } from "./_shared.js";
import { t as Ee } from "./create-safe-context.js";
import * as u from "react";
import { jsx as n, jsxs as l } from "react/jsx-runtime";
var ze = 500, Pe = 10, Be = 1e6, Se = /^(import |from |export |function |class |const |let |var |def |package )/m, Fe = /^\d{4}-\d{2}-\d{2}[\sT]\d{2}:\d{2}:\d{2}/m, je = /^\s+at\s+/m, Ke = Object.freeze({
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
function Oe(t) {
  return Ke[t];
}
function _e(t, e = {}) {
  if (!t) return {
    shouldConvert: !1,
    kind: "text"
  };
  const r = e.charThreshold ?? ze, a = e.lineThreshold ?? Pe, s = e.detectStructured ?? !0, i = t.length > r, d = t.split(`
`), N = d.length > a, A = s && t.length <= Be;
  let m = "text";
  return A && (Le(t) ? m = "json" : He(t) ? m = "xml" : Ve(t, d) ? m = "code" : $e(d) ? m = "csv" : Me(t, d) && (m = "log")), {
    shouldConvert: i || N || m !== "text",
    kind: m
  };
}
function Le(t) {
  const e = t.trimStart();
  if (!e.startsWith("{") && !e.startsWith("[")) return !1;
  try {
    return JSON.parse(e), !0;
  } catch {
    return !1;
  }
}
function He(t) {
  const e = t.trimStart();
  return e.startsWith("<") ? /<\/\w+>/.test(e) : !1;
}
function Ve(t, e) {
  return e.length < 2 ? !1 : Se.test(t);
}
function $e(t) {
  const e = t.filter((r) => r.trim().length > 0);
  if (e.length < 3) return !1;
  for (const r of [",", "	"]) {
    const a = e.map((i) => i.split(r).length), s = a[0];
    if (!(s < 2) && a.every((i) => i === s) && !(r === "," && s < 3))
      return !0;
  }
  return !1;
}
function Me(t, e) {
  return e.length < 2 ? !1 : e.filter((r) => Fe.test(r)).length >= 2 ? !0 : je.test(t);
}
var fe = "flex-1 h-[40px] resize-none overflow-y-auto bg-transparent text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:text-muted-foreground", me = "flex-1 h-[32px] resize-none overflow-y-auto bg-transparent text-base leading-6 text-foreground placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:text-muted-foreground", q = Re("flex items-center w-full transition-[color,background-color,border-color,box-shadow,opacity]", {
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
function Q({ state: t, variant: e, className: r }) {
  return c("relative w-full overflow-hidden border bg-background shadow-[var(--shadow-ai-input)] transition-[color,background-color,border-color,box-shadow,opacity] duration-150 ease-out", e === "default" ? "rounded-3xl max-w-[850px]" : "rounded-2xl", t === "disabled" ? "border-border bg-muted" : t === "focused" || t === "withText" || t === "attachments" || t === "dragover" ? "border-primary" : "border-ring/50 hover:border-primary", t === "focused" || t === "withText" || t === "dragover" ? "border-2" : "border-[1.25px]", r);
}
function $({ isDefault: t, dropText: e }) {
  return /* @__PURE__ */ l("div", {
    "data-slot": "ai-input-drop-overlay",
    role: "status",
    "aria-live": "polite",
    className: c("delight-drop-enter absolute inset-1.5 border-2 border-dashed border-primary/50 dark:border-primary/60 pointer-events-none flex flex-col items-center justify-center gap-1.5 z-10", t ? "rounded-[calc(1.5rem-8px)]" : "rounded-[calc(1rem-8px)]"),
    children: [/* @__PURE__ */ n(Te, { className: "size-4 text-primary/70 delight-drop-icon" }), /* @__PURE__ */ n("span", {
      className: "text-sm text-muted-foreground font-medium",
      children: e
    })]
  });
}
$.displayName = "AIInput.DropOverlay";
function pe(t) {
  const e = u.useRef(0);
  u.useRef(!1);
  const r = u.useRef(t);
  u.useEffect(() => {
    r.current = t;
  });
  const a = u.useCallback((s) => {
    const { pasteAsFile: i, onFilesSelected: d, accept: N, disabled: A, value: m, setValue: S } = r.current;
    if (!i || A) return;
    const f = s.clipboardData.getData("text/plain");
    if (!f) return;
    const v = i === !0 ? {} : i, { shouldConvert: C, kind: I } = _e(f, {
      charThreshold: v.threshold,
      lineThreshold: v.lineThreshold,
      detectStructured: v.detectStructured
    });
    if (!C || !d) return;
    const { ext: p, mime: D } = Oe(I), F = e.current + 1, R = `Pasted-${F}.${p}`;
    if (N && !N.split(",").some((g) => De({
      name: R,
      type: D
    }, g))) return;
    let T;
    try {
      T = ke([new File([f], R, { type: D })]);
    } catch {
      return;
    }
    if (s.preventDefault(), e.current = F, d(T), v.prefillTemplate) {
      const g = v.prefillTemplate(R, I);
      g?.trim() && S(m ? `${m} ${g}` : g);
    }
    v.onConverted?.(R, I);
  }, []);
  return t.variant === "inline" || !t.pasteAsFile ? { onPaste: void 0 } : { onPaste: a };
}
var [Ue, U] = Ee("AIInput");
function he({ icon: t, onClick: e, disabled: r, tooltip: a, className: s, ...i }) {
  return /* @__PURE__ */ n("button", {
    type: "button",
    "data-slot": "action-button",
    onClick: e,
    disabled: r,
    title: a,
    "aria-label": a,
    className: c("p-2 rounded-full hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed", s),
    ...i,
    children: /* @__PURE__ */ n(t, { className: "size-4 text-secondary-foreground" })
  });
}
he.displayName = "AIInput.ActionButton";
function ee({ icon: t = se, className: e, onClick: r, disabled: a, ...s }) {
  return /* @__PURE__ */ n(ie, {
    type: "button",
    "data-slot": "submit-button",
    size: "icon-sm",
    onClick: r,
    disabled: a,
    "aria-label": "Send message",
    className: c("rounded-full bg-primary hover:bg-primary/90 text-primary-foreground disabled:bg-accent disabled:text-muted-foreground transition-colors duration-150 ease-out", e),
    ...s,
    children: /* @__PURE__ */ n(t, { className: "size-4" })
  });
}
ee.displayName = "AIInput.SubmitButton";
function ge({ icon: t, className: e, onClick: r, disabled: a, ...s }) {
  return /* @__PURE__ */ n(ie, {
    type: "button",
    "data-slot": "compact-action-button",
    onClick: r,
    disabled: a,
    appearance: "outline",
    variant: "secondary",
    size: "icon",
    className: c("rounded-full border-border text-foreground hover:bg-muted", e),
    ...s,
    children: /* @__PURE__ */ n(t, { className: "size-5" })
  });
}
ge.displayName = "AIInput.CompactActionButton";
function M({ onClick: t }) {
  return /* @__PURE__ */ l("button", {
    type: "button",
    onClick: t,
    "aria-label": "Remove all attached files",
    className: "flex items-center gap-1.5 h-5 px-2 py-1 rounded-full bg-accent border border-border text-xs font-medium text-foreground hover:bg-accent/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring transition-colors",
    children: [/* @__PURE__ */ n(oe, { className: "size-4" }), "Remove all"]
  });
}
M.displayName = "AIInput.RemoveAllButton";
function re({ customButton: t, onClick: e, disabled: r }) {
  const a = {
    onClick: e,
    disabled: r
  };
  return t ? t(a) : /* @__PURE__ */ n(ee, { ...a });
}
function ce({ customButton: t, disabled: e }) {
  const r = { disabled: e };
  return t ? t(r) : /* @__PURE__ */ n(ee, {
    icon: se,
    ...r
  });
}
function xe({ children: t, variant: e = "default", value: r, defaultValue: a = "", onChange: s, onSubmit: i, uploadingFiles: d = [], onRemoveFile: N, onCancelUpload: A, onRetryUpload: m, onRemoveAllFiles: S, disabled: f = !1, className: v, onFilesSelected: C, accept: I, multiple: p = !0, dropText: D = "Drop files to attach", pasteAsFile: F }) {
  const [R, T] = u.useState(a), [g, te] = u.useState(!1), X = u.useRef(null), W = u.useRef(null), L = u.useRef(null), { isDragging: j, dropZoneProps: E, openFilePicker: H } = de({
    onFilesSelected: C,
    accept: I,
    multiple: p,
    disabled: f,
    containerRef: L
  }), z = r !== void 0, y = z ? r : R, h = y.trim().length > 0, P = d.length > 0, x = u.useCallback((k) => {
    s && s(k), z || T(k);
  }, [s, z]), { onPaste: w } = pe({
    pasteAsFile: F,
    onFilesSelected: C,
    accept: I,
    disabled: f,
    variant: e,
    value: y,
    setValue: x
  }), b = u.useCallback(() => {
    h && i && (i(y), z || T(""));
  }, [
    h,
    i,
    y,
    z
  ]), K = u.useCallback((k) => {
    k.key === "Enter" && !k.shiftKey && (k.preventDefault(), b());
  }, [b]), Z = u.useCallback(() => {
    x(""), e === "inline" ? W.current?.focus() : X.current?.focus();
  }, [x, e]), O = () => f ? "disabled" : j ? "dragover" : P ? "attachments" : h ? "withText" : g ? "focused" : "default", B = u.useMemo(() => ({
    value: y,
    hasText: h,
    isFocused: g,
    disabled: f,
    variant: e,
    uploadingFiles: d,
    hasAttachments: P,
    setValue: x,
    setIsFocused: te,
    handleSubmit: b,
    handleKeyDown: K,
    handleClear: Z,
    onPaste: w,
    onRemoveFile: N,
    onCancelUpload: A,
    onRetryUpload: m,
    onRemoveAllFiles: S,
    isDragging: j,
    openFilePicker: H,
    onFilesSelected: C,
    textareaRef: X,
    inputRef: W
  }), [
    y,
    h,
    g,
    f,
    e,
    d,
    P,
    x,
    b,
    K,
    Z,
    w,
    N,
    A,
    m,
    S,
    j,
    H,
    C
  ]), _ = e === "default", V = O();
  return /* @__PURE__ */ n(Ue.Provider, {
    value: B,
    children: /* @__PURE__ */ n("div", {
      ref: L,
      "data-slot": "ai-input",
      "data-dragging": j,
      ...E,
      ...C ? { "aria-label": "Chat input with file drop zone" } : {},
      className: Q({
        state: V,
        variant: e,
        className: v
      }),
      children: /* @__PURE__ */ l("div", {
        "data-slot": "ai-input-inner",
        className: c(q({
          state: V,
          variant: e
        }), "relative", !_ && P && "flex-col items-stretch py-3", f && !_ ? "bg-muted" : "bg-background", "rounded-[inherit]", f && _ && "bg-muted"),
        children: [j && /* @__PURE__ */ n($, {
          isDefault: _,
          dropText: D
        }), t]
      })
    })
  });
}
xe.displayName = "AIInput.Root";
function be({ placeholder: t = "How can I help you today?", className: e, showClearButton: r = !0 }) {
  const a = U(), s = a.variant === "inline", i = (d) => {
    a.setValue(d.target.value);
  };
  return s ? /* @__PURE__ */ n("input", {
    ref: a.inputRef,
    "data-slot": "ai-input-text",
    type: "text",
    value: a.value,
    onChange: i,
    onFocus: () => a.setIsFocused(!0),
    onBlur: () => a.setIsFocused(!1),
    onKeyDown: a.handleKeyDown,
    placeholder: t,
    "aria-label": t,
    disabled: a.disabled,
    className: c("flex-1 min-w-0 bg-transparent text-sm leading-5 text-foreground placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:text-muted-foreground", e)
  }) : /* @__PURE__ */ l("div", {
    "data-slot": "ai-input-text-area",
    className: c("flex gap-2", a.variant === "compact" && !a.hasAttachments ? "min-w-0 flex-1 items-center" : "w-full items-start"),
    children: [/* @__PURE__ */ n("textarea", {
      ref: a.textareaRef,
      "data-slot": "ai-input-textarea",
      value: a.value,
      onChange: i,
      onPaste: a.onPaste,
      onFocus: () => a.setIsFocused(!0),
      onBlur: () => a.setIsFocused(!1),
      onKeyDown: a.handleKeyDown,
      placeholder: t,
      "aria-label": t,
      disabled: a.disabled,
      rows: 1,
      className: c(a.variant === "compact" ? me : fe, e)
    }), r && a.variant !== "compact" && a.hasText && !a.disabled && /* @__PURE__ */ n("button", {
      type: "button",
      onClick: a.handleClear,
      "aria-label": "Clear input",
      className: "p-2 rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring transition-colors duration-150 ease-out shrink-0",
      children: /* @__PURE__ */ n(oe, { className: "size-5 text-muted-foreground" })
    })]
  });
}
be.displayName = "AIInput.TextArea";
function le({ children: t, className: e }) {
  return /* @__PURE__ */ n("div", {
    "data-slot": "ai-input-leading-icon",
    "aria-hidden": "true",
    className: c("flex items-center justify-center shrink-0 size-9 rounded-xl bg-foreground/4 border border-border", e),
    children: t
  });
}
le.displayName = "AIInput.LeadingIcon";
function ve({ icon: t, className: e, ...r }) {
  const a = U(), s = t ?? se;
  return /* @__PURE__ */ n(ie, {
    type: "button",
    "data-slot": "ai-input-send-button",
    size: "icon-sm",
    onClick: a.handleSubmit,
    disabled: a.disabled || !a.hasText,
    "aria-label": "Send message",
    className: c("rounded-full bg-primary hover:bg-primary/90 text-primary-foreground disabled:bg-accent disabled:text-muted-foreground", "transition-all duration-150 ease-out active:scale-90 motion-reduce:active:scale-100", e),
    ...r,
    children: /* @__PURE__ */ n(s, { className: "size-4" })
  });
}
ve.displayName = "AIInput.SendButton";
function ye({ icon: t, tooltip: e, className: r, onClick: a, ...s }) {
  const i = U();
  return /* @__PURE__ */ n("button", {
    type: "button",
    "data-slot": "ai-input-attach-button",
    onClick: u.useCallback((d) => {
      a ? a(d) : i.onFilesSelected && i.openFilePicker();
    }, [
      a,
      i.onFilesSelected,
      i.openFilePicker
    ]),
    disabled: i.disabled,
    title: e,
    "aria-label": e ?? "Attach file",
    className: c("p-2.5 min-h-11 min-w-11 flex items-center justify-center rounded-full hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed", r),
    ...s,
    children: /* @__PURE__ */ n(t, { className: "size-4 text-secondary-foreground" })
  });
}
ye.displayName = "AIInput.AttachButton";
function we({ children: t, position: e = "leading", className: r }) {
  return /* @__PURE__ */ n("div", {
    "data-slot": "ai-input-actions",
    "data-position": e,
    className: c("flex items-center gap-2", r),
    children: t
  });
}
we.displayName = "AIInput.Actions";
function Ne({ children: t, className: e }) {
  const r = U();
  return /* @__PURE__ */ n("div", {
    "data-slot": "ai-input-action-bar",
    className: c("flex items-center", r.variant === "compact" && !r.hasAttachments ? "shrink-0 gap-3" : "justify-between w-full", e),
    children: t
  });
}
Ne.displayName = "AIInput.ActionBar";
function Ie({ className: t }) {
  const e = U();
  if (!e.hasAttachments) return null;
  const r = e.uploadingFiles.filter((a) => a.status === "complete" || a.progress >= 100);
  return e.variant !== "default" ? /* @__PURE__ */ l("div", {
    "data-slot": "ai-input-file-preview",
    className: c("w-full flex flex-col gap-2", t),
    children: [
      /* @__PURE__ */ n("div", {
        className: "flex gap-2 w-full overflow-x-auto",
        children: e.uploadingFiles.map((a, s) => /* @__PURE__ */ n(Y, {
          mobile: !0,
          fileName: a.name,
          fileExtension: a.fileExtension ?? a.name.split(".").pop(),
          progress: a.progress,
          status: a.status,
          className: "shrink-0 delight-stagger",
          style: { "--delight-delay": `${s * 60}ms` },
          onRemove: () => e.onRemoveFile?.(a.id),
          onCancel: () => e.onCancelUpload?.(a.id),
          onRetry: () => e.onRetryUpload?.(a.id)
        }, a.id))
      }),
      /* @__PURE__ */ l("div", {
        className: "flex items-center justify-between w-full",
        children: [/* @__PURE__ */ l("span", {
          className: "text-xs text-card-foreground",
          children: [
            r.length,
            " file",
            r.length !== 1 ? "s" : "",
            " added"
          ]
        }), /* @__PURE__ */ n(M, { onClick: e.onRemoveAllFiles })]
      }),
      /* @__PURE__ */ n("div", { className: "w-full h-px bg-border" })
    ]
  }) : /* @__PURE__ */ l("div", {
    "data-slot": "ai-input-file-preview",
    className: c("w-full flex flex-col gap-2", t),
    children: [
      /* @__PURE__ */ n("div", {
        className: "flex items-start gap-2 w-full overflow-x-auto",
        children: e.uploadingFiles.map((a, s) => /* @__PURE__ */ n(Y, {
          fileName: a.name,
          fileSize: a.size,
          fileExtension: a.fileExtension ?? a.name.split(".").pop(),
          progress: a.progress,
          status: a.status,
          className: "flex-1 min-w-0 delight-stagger",
          style: { "--delight-delay": `${s * 60}ms` },
          onRemove: () => e.onRemoveFile?.(a.id),
          onCancel: () => e.onCancelUpload?.(a.id),
          onRetry: () => e.onRetryUpload?.(a.id)
        }, a.id))
      }),
      /* @__PURE__ */ l("div", {
        className: "flex items-end justify-between w-full",
        children: [/* @__PURE__ */ l("span", {
          className: "text-xs text-card-foreground",
          children: [
            r.length,
            " file",
            r.length !== 1 ? "s" : "",
            " added"
          ]
        }), /* @__PURE__ */ n(M, { onClick: e.onRemoveAllFiles })]
      }),
      /* @__PURE__ */ n("div", { className: "w-full h-px bg-border" })
    ]
  });
}
Ie.displayName = "AIInput.FilePreview";
function Ae({ variant: t = "default", placeholder: e = "How can I help you today?", value: r, defaultValue: a = "", onChange: s, onSubmit: i, uploadingFiles: d = [], onRemoveFile: N, onCancelUpload: A, onRetryUpload: m, onRemoveAllFiles: S, onFilesSelected: f, accept: v, multiple: C = !0, dropText: I = "Drop files to attach", disabled: p = !1, className: D, leadingActions: F, trailingActions: R, submitButton: T, defaultButton: g, leadingIcon: te, pasteAsFile: X }) {
  const [W, L] = u.useState(a), [j, E] = u.useState(!1), H = u.useRef(null), z = u.useRef(null), y = u.useRef(null), { isDragging: h, dropZoneProps: P } = de({
    onFilesSelected: f,
    accept: v,
    multiple: C,
    disabled: p,
    containerRef: y
  }), x = r !== void 0 ? r : W, w = x.trim().length > 0, b = d.length > 0, K = r !== void 0, Z = t === "inline", O = t === "default", B = () => p ? "disabled" : h ? "dragover" : b ? "attachments" : w ? "withText" : j ? "focused" : "default", _ = u.useCallback((o) => {
    s && s(o), K || L(o);
  }, [s, K]), V = (o) => {
    _(o.target.value);
  }, { onPaste: k } = pe({
    pasteAsFile: X,
    onFilesSelected: f,
    accept: v,
    disabled: p,
    variant: t,
    value: x,
    setValue: _
  }), G = () => {
    w && i && (i(x), K || L(""));
  }, ae = (o) => {
    o.key === "Enter" && !o.shiftKey && (o.preventDefault(), G());
  }, Ce = () => {
    s && s(""), K || L(""), t === "inline" ? z.current?.focus() : H.current?.focus();
  }, J = d.filter((o) => o.status === "complete" || o.progress >= 100).length, ue = !O && b && /* @__PURE__ */ l("div", {
    "data-slot": "ai-input-file-preview",
    className: "w-full flex flex-col gap-2",
    children: [
      /* @__PURE__ */ n("div", {
        className: "flex gap-2 w-full overflow-x-auto",
        children: d.map((o, ne) => /* @__PURE__ */ n(Y, {
          mobile: !0,
          fileName: o.name,
          fileExtension: o.fileExtension ?? o.name.split(".").pop(),
          progress: o.progress,
          status: o.status,
          className: "shrink-0 delight-stagger",
          style: { "--delight-delay": `${ne * 60}ms` },
          onRemove: () => N?.(o.id),
          onCancel: () => A?.(o.id),
          onRetry: () => m?.(o.id)
        }, o.id))
      }),
      /* @__PURE__ */ l("div", {
        className: "flex items-center justify-between w-full",
        children: [/* @__PURE__ */ l("span", {
          className: "text-xs text-card-foreground",
          children: [
            J,
            " file",
            J !== 1 ? "s" : "",
            " added"
          ]
        }), /* @__PURE__ */ n(M, { onClick: S })]
      }),
      /* @__PURE__ */ n("div", { className: "w-full h-px bg-border" })
    ]
  });
  return Z ? /* @__PURE__ */ n("div", {
    ref: y,
    "data-slot": "ai-input",
    "data-dragging": h,
    ...P,
    ...f ? { "aria-label": "Chat input with file drop zone" } : {},
    className: Q({
      state: B(),
      variant: "inline",
      className: D
    }),
    children: /* @__PURE__ */ l("div", {
      "data-slot": "ai-input-inner",
      className: c(q({
        state: B(),
        variant: "inline"
      }), "relative bg-transparent", b && "flex-col items-stretch py-3"),
      children: [
        h && /* @__PURE__ */ n($, {
          isDefault: O,
          dropText: I
        }),
        ue,
        /* @__PURE__ */ l("div", {
          className: "flex items-center gap-2 w-full",
          children: [
            /* @__PURE__ */ n(le, { children: te }),
            /* @__PURE__ */ n("input", {
              ref: z,
              "data-slot": "ai-input-text",
              type: "text",
              value: x,
              onChange: V,
              onFocus: () => E(!0),
              onBlur: () => E(!1),
              onKeyDown: ae,
              placeholder: e,
              "aria-label": e,
              disabled: p,
              className: "flex-1 min-w-0 bg-transparent text-sm leading-5 text-foreground placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:text-muted-foreground"
            }),
            /* @__PURE__ */ n(re, {
              customButton: T,
              onClick: G,
              disabled: p || !w
            })
          ]
        })
      ]
    })
  }) : O ? /* @__PURE__ */ n("div", {
    ref: y,
    "data-slot": "ai-input",
    "data-dragging": h,
    ...P,
    ...f ? { "aria-label": "Chat input with file drop zone" } : {},
    className: Q({
      state: B(),
      variant: "default",
      className: D
    }),
    children: /* @__PURE__ */ l("div", {
      "data-slot": "ai-input-inner",
      className: c(q({
        state: B(),
        variant: "default"
      }), "relative bg-transparent"),
      children: [
        h && /* @__PURE__ */ n($, {
          isDefault: O,
          dropText: I
        }),
        b && /* @__PURE__ */ l("div", {
          "data-slot": "ai-input-file-preview",
          className: "w-full flex flex-col gap-2",
          children: [
            /* @__PURE__ */ n("div", {
              className: "flex items-start gap-2 w-full overflow-x-auto",
              children: d.map((o, ne) => /* @__PURE__ */ n(Y, {
                fileName: o.name,
                fileSize: o.size,
                fileExtension: o.fileExtension ?? o.name.split(".").pop(),
                progress: o.progress,
                status: o.status,
                className: "flex-1 min-w-0 delight-stagger",
                style: { "--delight-delay": `${ne * 60}ms` },
                onRemove: () => N?.(o.id),
                onCancel: () => A?.(o.id),
                onRetry: () => m?.(o.id)
              }, o.id))
            }),
            /* @__PURE__ */ l("div", {
              className: "flex items-end justify-between w-full",
              children: [/* @__PURE__ */ l("span", {
                className: "text-xs text-card-foreground",
                children: [
                  J,
                  " file",
                  J !== 1 ? "s" : "",
                  " added"
                ]
              }), /* @__PURE__ */ n(M, { onClick: S })]
            }),
            /* @__PURE__ */ n("div", { className: "w-full h-px bg-border" })
          ]
        }),
        /* @__PURE__ */ l("div", {
          "data-slot": "ai-input-text-area",
          className: "flex items-start gap-2 w-full",
          children: [/* @__PURE__ */ n("textarea", {
            ref: H,
            "data-slot": "ai-input-textarea",
            value: x,
            onChange: V,
            onFocus: () => E(!0),
            onBlur: () => E(!1),
            onKeyDown: ae,
            onPaste: k,
            placeholder: e,
            "aria-label": e,
            disabled: p,
            rows: 1,
            className: fe
          }), w && !p && /* @__PURE__ */ n("button", {
            type: "button",
            onClick: Ce,
            "aria-label": "Clear input",
            className: "p-2 rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring transition-colors duration-150 ease-out shrink-0",
            children: /* @__PURE__ */ n(oe, { className: "size-5 text-muted-foreground" })
          })]
        }),
        /* @__PURE__ */ l("div", {
          "data-slot": "ai-input-action-bar",
          className: "flex items-center justify-between w-full",
          children: [/* @__PURE__ */ n("div", {
            "data-slot": "ai-input-actions",
            className: "flex items-center gap-2",
            children: F
          }), /* @__PURE__ */ l("div", {
            "data-slot": "ai-input-actions",
            className: "flex items-center gap-2",
            children: [R, w ? /* @__PURE__ */ n(re, {
              customButton: T,
              onClick: G,
              disabled: p || !w
            }) : /* @__PURE__ */ n(ce, {
              customButton: g,
              disabled: p
            })]
          })]
        })
      ]
    })
  }) : /* @__PURE__ */ n("div", {
    ref: y,
    "data-slot": "ai-input",
    "data-dragging": h,
    ...P,
    ...f ? { "aria-label": "Chat input with file drop zone" } : {},
    className: Q({
      state: B(),
      variant: "compact",
      className: D
    }),
    children: /* @__PURE__ */ l("div", {
      "data-slot": "ai-input-inner",
      className: c(q({
        state: B(),
        variant: "compact"
      }), "relative bg-transparent", b && "flex-col items-stretch"),
      children: [
        h && /* @__PURE__ */ n($, {
          isDefault: O,
          dropText: I
        }),
        ue,
        /* @__PURE__ */ n("div", {
          "data-slot": "ai-input-text-area",
          className: c("flex gap-2", b ? "w-full items-start" : "min-w-0 flex-1 items-center"),
          children: /* @__PURE__ */ n("textarea", {
            ref: H,
            "data-slot": "ai-input-textarea",
            value: x,
            onChange: V,
            onFocus: () => E(!0),
            onBlur: () => E(!1),
            onKeyDown: ae,
            onPaste: k,
            placeholder: e,
            "aria-label": e,
            disabled: p,
            rows: 1,
            className: me
          })
        }),
        /* @__PURE__ */ l("div", {
          "data-slot": "ai-input-action-bar",
          className: c("flex items-center", b ? "justify-between w-full" : "shrink-0 gap-3"),
          children: [/* @__PURE__ */ n("div", {
            "data-slot": "ai-input-actions",
            className: "flex items-center gap-2",
            children: F
          }), /* @__PURE__ */ l("div", {
            "data-slot": "ai-input-actions",
            className: "flex items-center gap-2",
            children: [R, w ? /* @__PURE__ */ n(re, {
              customButton: T,
              onClick: G,
              disabled: p || !w
            }) : /* @__PURE__ */ n(ce, {
              customButton: g,
              disabled: p
            })]
          })]
        })
      ]
    })
  });
}
Ae.displayName = "AIInput";
var tt = Object.assign(Ae, {
  Root: xe,
  TextArea: be,
  LeadingIcon: le,
  SendButton: ve,
  AttachButton: ye,
  Actions: we,
  ActionBar: Ne,
  FilePreview: Ie,
  ActionButton: he,
  SubmitButton: ee,
  CompactActionButton: ge
});
export {
  tt as t
};

//# sourceMappingURL=AIInput.js.map