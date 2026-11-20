import { a as _ } from "./rolldown-runtime.js";
import { i as z, t as P } from "./vendor/react.js";
import { t as y } from "./dist.js";
import { t as j } from "./createLucideIcon.js";
import { t as k } from "./FileTypeIcon.js";
import { t as w } from "./x.js";
import { n as f } from "./utils.js";
var L = [["path", {
  d: "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z",
  key: "p7xjir"
}]], I = j("cloud", L), E = [["rect", {
  width: "18",
  height: "11",
  x: "3",
  y: "11",
  rx: "2",
  ry: "2",
  key: "1w4ew1"
}], ["path", {
  d: "M7 11V7a5 5 0 0 1 10 0v4",
  key: "fwvmzm"
}]], M = j("lock", E), T = [
  ["path", {
    d: "M12 3v12",
    key: "1x0j5s"
  }],
  ["path", {
    d: "m17 8-5-5-5 5",
    key: "7q97r8"
  }],
  ["path", {
    d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
    key: "ih7n3h"
  }]
], A = j("upload", T), b = /* @__PURE__ */ _(z(), 1);
function V(r, t) {
  const o = t.trim();
  if (o.startsWith(".")) return r.name.toLowerCase().endsWith(o.toLowerCase());
  if (o.includes("/*")) {
    const n = o.split("/")[0];
    return r.type.startsWith(`${n}/`);
  }
  return r.type === o;
}
function B(r, t) {
  const o = t.split(",");
  return r.filter((n) => o.some((i) => V(n, i)));
}
function G(r) {
  const t = new DataTransfer();
  for (const o of r) t.items.add(o);
  return t.files;
}
function W({ onFilesSelected: r, accept: t, multiple: o = !0, disabled: n = !1, containerRef: i }) {
  const [d, u] = b.useState(!1), c = b.useRef(0), a = !n && r !== void 0, p = b.useCallback((s) => {
    s.preventDefault(), s.stopPropagation(), a && s.dataTransfer.types.includes("Files") && (c.current += 1, c.current === 1 && u(!0));
  }, [a]), m = b.useCallback((s) => {
    s.preventDefault(), s.stopPropagation();
  }, []), x = b.useCallback((s) => {
    s.preventDefault(), s.stopPropagation(), a && (c.current -= 1, c.current <= 0 && (c.current = 0, u(!1)));
  }, [a]), h = b.useCallback((s) => {
    if (s.preventDefault(), s.stopPropagation(), c.current = 0, u(!1), !a) return;
    let l = Array.from(s.dataTransfer.files);
    t && (l = B(l, t)), !o && l.length > 1 && (l = [l[0]]), l.length !== 0 && r?.(G(l));
  }, [
    a,
    t,
    o,
    r
  ]);
  b.useEffect(() => {
    const s = i?.current?.ownerDocument ?? document, l = (F) => {
      F.preventDefault(), c.current > 0 && (c.current = 0, u(!1));
    };
    return s.addEventListener("drop", l), () => {
      s.removeEventListener("drop", l);
    };
  }, [i]);
  const v = b.useCallback(() => {
    if (!a) return;
    const s = i?.current?.ownerDocument ?? document, l = s.createElement("input");
    l.type = "file", t && (l.accept = t), l.multiple = o, l.addEventListener("change", () => {
      l.files && l.files.length > 0 && r?.(l.files), l.remove();
    }), s.body.appendChild(l), l.click();
  }, [
    a,
    t,
    o,
    r,
    i
  ]);
  return {
    isDragging: d,
    dropZoneProps: {
      onDragEnter: p,
      onDragOver: m,
      onDragLeave: x,
      onDrop: h
    },
    openFilePicker: v
  };
}
var e = P(), Z = y("relative flex flex-col items-center justify-center rounded-xl border border-border bg-background transition-[colors,border-color,background-color,box-shadow,transform] duration-200 ease-smooth motion-reduce:transition-none", {
  variants: { state: {
    default: "border-border",
    hover: "border-primary bg-primary/5 shadow-[0_0_0_3px_var(--primary)/0.1] scale-[1.01] motion-reduce:scale-100",
    disabled: "opacity-50 cursor-not-allowed"
  } },
  defaultVariants: { state: "default" }
}), N = (0, b.forwardRef)(({ className: r, clickText: t = "Click to upload", dragText: o = "or drag and drop", supportingText: n = "SVG, PNG, JPG or GIF (max. 800x400px)", disabled: i = !1, onFilesSelected: d, accept: u, multiple: c = !0, ...a }, p) => {
  const { isDragging: m, dropZoneProps: x, openFilePicker: h } = W({
    onFilesSelected: d,
    accept: u,
    multiple: c,
    disabled: i
  });
  return /* @__PURE__ */ (0, e.jsx)("div", {
    ref: p,
    className: f(Z({ state: i ? "disabled" : m ? "hover" : "default" }), "group/upload cursor-pointer px-6 py-4", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", r),
    ...x,
    onClick: () => h(),
    role: "button",
    tabIndex: i ? -1 : 0,
    onKeyDown: (v) => {
      (v.key === "Enter" || v.key === " ") && (v.preventDefault(), h());
    },
    "aria-disabled": i,
    "aria-label": "Upload files by clicking or dragging and dropping",
    ...a,
    children: /* @__PURE__ */ (0, e.jsxs)("div", {
      className: "flex flex-col items-center gap-3 w-full",
      children: [/* @__PURE__ */ (0, e.jsx)("div", {
        className: f("flex size-10 items-center justify-center rounded-lg border border-border bg-card/60 transition-transform duration-200 ease-smooth motion-reduce:transition-none", m && "scale-110"),
        style: { boxShadow: "var(--shadow-button-inset)" },
        children: /* @__PURE__ */ (0, e.jsx)(A, { className: f("size-5 text-secondary-foreground transition-transform duration-200 ease-smooth motion-reduce:transition-none", m && "-translate-y-0.5") })
      }), /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex flex-col items-center gap-1 w-full",
        children: [/* @__PURE__ */ (0, e.jsxs)("div", {
          className: "flex items-center justify-center gap-1",
          children: [/* @__PURE__ */ (0, e.jsx)("span", {
            className: "text-sm font-semibold text-secondary-foreground underline underline-offset-2 decoration-transparent transition-[text-decoration-color] duration-200 ease-smooth motion-reduce:transition-none group-hover/upload:decoration-secondary-foreground/40",
            children: t
          }), /* @__PURE__ */ (0, e.jsx)("span", {
            className: "text-sm text-muted-foreground",
            children: o
          })]
        }), /* @__PURE__ */ (0, e.jsx)("p", {
          className: "text-xs text-muted-foreground text-center",
          children: n
        })]
      })]
    })
  });
});
N.displayName = "FileUploadArea";
var q = y("relative overflow-hidden rounded-2xl border transition-colors", {
  variants: {
    status: {
      uploading: "border-border bg-card",
      complete: "border-border bg-card",
      cloud: "border-border bg-card",
      disabled: "border-border bg-muted",
      error: "border-destructive bg-card"
    },
    mobile: {
      true: "size-[100px] min-h-0 max-w-none",
      false: "min-h-[72px] w-full max-w-[512px]"
    }
  },
  defaultVariants: {
    status: "uploading",
    mobile: !1
  }
}), D = "inline-flex items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,transform] duration-150 ease-smooth hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-90 motion-reduce:transition-none motion-reduce:active:scale-100";
function R(r) {
  return Number.isFinite(r) ? Math.min(100, Math.max(0, r)) : 0;
}
function g({ size: r = 32, className: t }) {
  const o = r <= 20 ? 2.5 : 3, n = (r - o) / 2, i = 2 * Math.PI * n, d = i * 0.25;
  return /* @__PURE__ */ (0, e.jsxs)("svg", {
    width: r,
    height: r,
    viewBox: `0 0 ${r} ${r}`,
    className: f("animate-spin motion-reduce:animate-none delight-spinner-entrance", t),
    style: { animationDuration: "1s" },
    "aria-hidden": "true",
    children: [/* @__PURE__ */ (0, e.jsx)("circle", {
      cx: r / 2,
      cy: r / 2,
      r: n,
      fill: "none",
      stroke: "var(--border)",
      strokeWidth: o,
      strokeLinecap: "round"
    }), /* @__PURE__ */ (0, e.jsx)("circle", {
      cx: r / 2,
      cy: r / 2,
      r: n,
      fill: "none",
      stroke: "var(--primary)",
      strokeWidth: o,
      strokeLinecap: "round",
      strokeDasharray: `${d} ${i - d}`,
      strokeDashoffset: i * 0.25
    })]
  });
}
function H({ fileSize: r, progress: t, status: o }) {
  if (o === "error") return "Upload failed, please try again";
  const n = o === "complete" || o === "cloud" ? 100 : t;
  return `${r ? `${r} – ` : ""}${n}% uploaded`;
}
function C({ fileName: r, progress: t }) {
  return /* @__PURE__ */ (0, e.jsx)("div", {
    className: "absolute inset-y-0 start-0 bg-accent delight-upload-shimmer transition-[width] duration-300 ease-smooth motion-reduce:transition-none",
    style: { width: `${t}%` },
    role: "progressbar",
    "aria-valuenow": t,
    "aria-valuemin": 0,
    "aria-valuemax": 100,
    "aria-label": `Uploading ${r}: ${t}%`
  });
}
function $({ status: r, mobile: t = !1 }) {
  if (r !== "cloud" && r !== "disabled") return null;
  const o = r === "cloud" ? I : M, n = r === "cloud" ? "Cloud file" : "File locked";
  return /* @__PURE__ */ (0, e.jsx)("span", {
    className: f("inline-flex items-center justify-center", t ? "size-4" : "size-7 rounded-xl", r === "cloud" && (t ? "text-primary" : "bg-primary/10 text-primary"), r === "disabled" && (t ? "text-destructive" : "bg-destructive/10 text-destructive")),
    "aria-label": n,
    role: "img",
    children: /* @__PURE__ */ (0, e.jsx)(o, {
      className: "size-4",
      "aria-hidden": "true"
    })
  });
}
function O({ fileName: r, status: t, onRemove: o, onCancel: n, actions: i }) {
  const d = t === "uploading", u = t === "complete" || t === "cloud" || t === "disabled" || t === "error";
  return i ? /* @__PURE__ */ (0, e.jsx)("div", {
    className: "absolute end-3 top-3 z-10",
    "data-slot": "actions",
    children: i
  }) : /* @__PURE__ */ (0, e.jsxs)(e.Fragment, { children: [
    d && /* @__PURE__ */ (0, e.jsxs)("div", {
      className: "absolute end-3 top-3 z-10 flex flex-col items-center gap-1",
      children: [/* @__PURE__ */ (0, e.jsx)(g, { size: 32 }), n && /* @__PURE__ */ (0, e.jsx)("button", {
        type: "button",
        onClick: n,
        "aria-label": `Cancel upload of ${r}`,
        className: "text-xs font-medium text-primary transition-colors duration-150 ease-smooth hover:text-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
        children: "Cancel"
      })]
    }),
    u && o && /* @__PURE__ */ (0, e.jsx)("div", {
      className: "absolute end-2 top-2 z-10",
      children: /* @__PURE__ */ (0, e.jsx)("button", {
        type: "button",
        onClick: o,
        "aria-label": `Remove ${r}`,
        disabled: t === "disabled",
        className: f("size-7", D, t === "disabled" && "pointer-events-none opacity-50"),
        children: /* @__PURE__ */ (0, e.jsx)(w, { className: "size-4" })
      })
    }),
    /* @__PURE__ */ (0, e.jsx)("div", {
      className: "absolute bottom-2 end-2 z-10",
      children: /* @__PURE__ */ (0, e.jsx)($, { status: t })
    })
  ] });
}
function S({ fileName: r, fileSize: t, fileExtension: o, progress: n, status: i, onRemove: d, onCancel: u, onRetry: c, titleAddon: a, actions: p }) {
  const m = i === "uploading", x = i === "error", h = i === "disabled", v = H({
    fileSize: t,
    progress: n,
    status: i
  });
  return /* @__PURE__ */ (0, e.jsxs)(e.Fragment, { children: [m && /* @__PURE__ */ (0, e.jsx)(C, {
    fileName: r,
    progress: n
  }), /* @__PURE__ */ (0, e.jsxs)("div", {
    className: f("relative flex items-start gap-3 px-4 py-4", x ? "min-h-24 pe-12" : "min-h-[72px] pe-14", m && "pe-20"),
    children: [
      /* @__PURE__ */ (0, e.jsx)(k, {
        extension: o,
        size: "md",
        variant: "solid",
        className: f("shrink-0", h && "opacity-50")
      }),
      /* @__PURE__ */ (0, e.jsxs)("div", {
        className: f("flex min-w-0 flex-1 flex-col items-start", x ? "gap-2" : "gap-0"),
        children: [
          /* @__PURE__ */ (0, e.jsxs)("div", {
            "data-slot": "file-upload-title-row",
            className: "flex w-full min-w-0 items-center gap-2",
            children: [/* @__PURE__ */ (0, e.jsx)("span", {
              className: f("min-w-0 flex-1 truncate text-sm font-medium", h ? "text-muted-foreground" : "text-card-foreground"),
              children: r
            }), a && /* @__PURE__ */ (0, e.jsx)("span", {
              className: "shrink-0",
              children: a
            })]
          }),
          /* @__PURE__ */ (0, e.jsx)("span", {
            className: f("max-w-full text-sm", h ? "text-muted-foreground" : "text-secondary-foreground"),
            "aria-live": m ? "polite" : void 0,
            children: v
          }),
          x && c && /* @__PURE__ */ (0, e.jsx)("button", {
            type: "button",
            onClick: c,
            "aria-label": `Retry upload of ${r}`,
            className: "text-xs font-medium text-primary transition-colors duration-150 ease-smooth hover:text-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
            children: "Retry"
          })
        ]
      }),
      /* @__PURE__ */ (0, e.jsx)(O, {
        fileName: r,
        status: i,
        onRemove: d,
        onCancel: u,
        actions: p
      })
    ]
  })] });
}
function J({ fileName: r, fileExtension: t, progress: o, status: n, onRemove: i, onCancel: d, onRetry: u, actions: c }) {
  const a = n === "uploading", p = n === "error", m = n === "disabled", x = n === "complete" || n === "cloud" || n === "disabled" || n === "error";
  return /* @__PURE__ */ (0, e.jsxs)(e.Fragment, { children: [a && /* @__PURE__ */ (0, e.jsx)(C, {
    fileName: r,
    progress: o
  }), /* @__PURE__ */ (0, e.jsxs)("div", {
    className: "relative flex size-full flex-col justify-between p-2.5",
    children: [/* @__PURE__ */ (0, e.jsxs)("div", {
      className: "flex items-start justify-between",
      children: [
        /* @__PURE__ */ (0, e.jsx)(k, {
          extension: t,
          size: "xs",
          variant: "solid",
          className: f("shrink-0", m && "opacity-50")
        }),
        (n === "cloud" || n === "disabled") && /* @__PURE__ */ (0, e.jsx)("span", {
          className: "absolute start-1/2 top-2 -translate-x-1/2",
          children: /* @__PURE__ */ (0, e.jsx)($, {
            status: n,
            mobile: !0
          })
        }),
        /* @__PURE__ */ (0, e.jsx)("div", {
          className: "absolute end-2 top-2",
          children: c ? /* @__PURE__ */ (0, e.jsx)("span", {
            "data-slot": "actions",
            children: c
          }) : /* @__PURE__ */ (0, e.jsxs)(e.Fragment, { children: [a && (d ? /* @__PURE__ */ (0, e.jsx)("button", {
            type: "button",
            onClick: d,
            "aria-label": `Cancel upload of ${r}`,
            className: "inline-flex size-4 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            children: /* @__PURE__ */ (0, e.jsx)(g, { size: 16 })
          }) : /* @__PURE__ */ (0, e.jsx)(g, { size: 16 })), x && i && /* @__PURE__ */ (0, e.jsx)("button", {
            type: "button",
            onClick: i,
            "aria-label": `Remove ${r}`,
            disabled: m,
            className: f("size-4", D, m && "pointer-events-none opacity-50"),
            children: /* @__PURE__ */ (0, e.jsx)(w, { className: "size-3" })
          })] })
        })
      ]
    }), /* @__PURE__ */ (0, e.jsxs)("div", {
      className: "relative flex flex-col items-start gap-1",
      children: [/* @__PURE__ */ (0, e.jsx)("p", {
        className: f("max-w-full overflow-hidden text-ellipsis break-words text-sm leading-5 [display:-webkit-box] [-webkit-box-orient:vertical]", p ? "[-webkit-line-clamp:2]" : "h-[60px] [-webkit-line-clamp:3]", m ? "text-muted-foreground" : "text-card-foreground"),
        children: p ? "Upload failed." : r
      }), p && u && /* @__PURE__ */ (0, e.jsx)("button", {
        type: "button",
        onClick: u,
        "aria-label": `Retry upload of ${r}`,
        className: "text-xs font-medium text-primary transition-colors duration-150 ease-smooth hover:text-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
        children: "Retry"
      })]
    })]
  })] });
}
var U = (0, b.forwardRef)(({ className: r, fileName: t, fileSize: o, fileExtension: n, progress: i = 0, status: d = "uploading", mobile: u = !1, titleAddon: c, onRemove: a, onCancel: p, onRetry: m, actions: x, ...h }, v) => {
  const s = R(i);
  return /* @__PURE__ */ (0, e.jsx)("div", {
    ref: v,
    "data-slot": "file-upload-item",
    "data-status": d,
    "data-mobile": u ? "" : void 0,
    className: f(q({
      status: d,
      mobile: u
    }), r),
    ...h,
    children: u ? /* @__PURE__ */ (0, e.jsx)(J, {
      fileName: t,
      fileExtension: n,
      progress: s,
      status: d,
      onRemove: a,
      onCancel: p,
      onRetry: m,
      actions: x
    }) : /* @__PURE__ */ (0, e.jsx)(S, {
      fileName: t,
      fileSize: o,
      fileExtension: n,
      progress: s,
      status: d,
      onRemove: a,
      onCancel: p,
      onRetry: m,
      titleAddon: c,
      actions: x
    })
  });
});
U.displayName = "FileUploadItem";
var K = (0, b.forwardRef)(({ className: r, files: t = [], areaProps: o, onFilesSelected: n, onFileRemove: i, onFileCancel: d, ...u }, c) => /* @__PURE__ */ (0, e.jsxs)("div", {
  ref: c,
  className: f("flex flex-col gap-4 w-full", r),
  ...u,
  children: [/* @__PURE__ */ (0, e.jsx)(N, {
    onFilesSelected: n,
    ...o
  }), t.length > 0 && /* @__PURE__ */ (0, e.jsx)("div", {
    className: "flex flex-col gap-3",
    children: t.map((a, p) => /* @__PURE__ */ (0, e.jsx)(U, {
      fileName: a.name,
      fileSize: a.size,
      fileExtension: a.extension,
      progress: a.progress,
      status: a.status,
      onRemove: () => i?.(a.id),
      onCancel: () => d?.(a.id),
      className: "delight-stagger",
      style: { "--delight-delay": `${p * 60}ms` }
    }, a.id))
  })]
}));
K.displayName = "FileUpload";
export {
  W as a,
  G as i,
  U as n,
  V as r,
  K as t
};

//# sourceMappingURL=FileUpload.js.map