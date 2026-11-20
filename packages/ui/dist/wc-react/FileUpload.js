import { t as D } from "./dist.js";
import { t as w } from "./createLucideIcon.js";
import { t as $ } from "./FileTypeIcon.js";
import { t as C } from "./x.js";
import { f } from "./_shared.js";
import * as x from "react";
import { forwardRef as N } from "react";
import { Fragment as y, jsx as t, jsxs as p } from "react/jsx-runtime";
var I = [["path", {
  d: "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z",
  key: "p7xjir"
}]], E = w("cloud", I), _ = [["rect", {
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
}]], M = w("lock", _), T = [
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
], A = w("upload", T);
function V(e, r) {
  const o = r.trim();
  if (o.startsWith(".")) return e.name.toLowerCase().endsWith(o.toLowerCase());
  if (o.includes("/*")) {
    const n = o.split("/")[0];
    return e.type.startsWith(`${n}/`);
  }
  return e.type === o;
}
function B(e, r) {
  const o = r.split(",");
  return e.filter((n) => o.some((i) => V(n, i)));
}
function G(e) {
  const r = new DataTransfer();
  for (const o of e) r.items.add(o);
  return r.files;
}
function W({ onFilesSelected: e, accept: r, multiple: o = !0, disabled: n = !1, containerRef: i }) {
  const [d, u] = x.useState(!1), c = x.useRef(0), a = !n && e !== void 0, b = x.useCallback((l) => {
    l.preventDefault(), l.stopPropagation(), a && l.dataTransfer.types.includes("Files") && (c.current += 1, c.current === 1 && u(!0));
  }, [a]), m = x.useCallback((l) => {
    l.preventDefault(), l.stopPropagation();
  }, []), h = x.useCallback((l) => {
    l.preventDefault(), l.stopPropagation(), a && (c.current -= 1, c.current <= 0 && (c.current = 0, u(!1)));
  }, [a]), v = x.useCallback((l) => {
    if (l.preventDefault(), l.stopPropagation(), c.current = 0, u(!1), !a) return;
    let s = Array.from(l.dataTransfer.files);
    r && (s = B(s, r)), !o && s.length > 1 && (s = [s[0]]), s.length !== 0 && e?.(G(s));
  }, [
    a,
    r,
    o,
    e
  ]);
  x.useEffect(() => {
    const l = i?.current?.ownerDocument ?? document, s = (j) => {
      j.preventDefault(), c.current > 0 && (c.current = 0, u(!1));
    };
    return l.addEventListener("drop", s), () => {
      l.removeEventListener("drop", s);
    };
  }, [i]);
  const g = x.useCallback(() => {
    if (!a) return;
    const l = i?.current?.ownerDocument ?? document, s = l.createElement("input");
    s.type = "file", r && (s.accept = r), s.multiple = o, s.addEventListener("change", () => {
      s.files && s.files.length > 0 && e?.(s.files), s.remove();
    }), l.body.appendChild(s), s.click();
  }, [
    a,
    r,
    o,
    e,
    i
  ]);
  return {
    isDragging: d,
    dropZoneProps: {
      onDragEnter: b,
      onDragOver: m,
      onDragLeave: h,
      onDrop: v
    },
    openFilePicker: g
  };
}
var Z = D("relative flex flex-col items-center justify-center rounded-xl border border-border bg-background transition-[colors,border-color,background-color,box-shadow,transform] duration-200 ease-smooth motion-reduce:transition-none", {
  variants: { state: {
    default: "border-border",
    hover: "border-primary bg-primary/5 shadow-[0_0_0_3px_var(--primary)/0.1] scale-[1.01] motion-reduce:scale-100",
    disabled: "opacity-50 cursor-not-allowed"
  } },
  defaultVariants: { state: "default" }
}), U = N(({ className: e, clickText: r = "Click to upload", dragText: o = "or drag and drop", supportingText: n = "SVG, PNG, JPG or GIF (max. 800x400px)", disabled: i = !1, onFilesSelected: d, accept: u, multiple: c = !0, ...a }, b) => {
  const { isDragging: m, dropZoneProps: h, openFilePicker: v } = W({
    onFilesSelected: d,
    accept: u,
    multiple: c,
    disabled: i
  });
  return /* @__PURE__ */ t("div", {
    ref: b,
    className: f(Z({ state: i ? "disabled" : m ? "hover" : "default" }), "group/upload cursor-pointer px-6 py-4", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", e),
    ...h,
    onClick: () => v(),
    role: "button",
    tabIndex: i ? -1 : 0,
    onKeyDown: (g) => {
      (g.key === "Enter" || g.key === " ") && (g.preventDefault(), v());
    },
    "aria-disabled": i,
    "aria-label": "Upload files by clicking or dragging and dropping",
    ...a,
    children: /* @__PURE__ */ p("div", {
      className: "flex flex-col items-center gap-3 w-full",
      children: [/* @__PURE__ */ t("div", {
        className: f("flex size-10 items-center justify-center rounded-lg border border-border bg-card/60 transition-transform duration-200 ease-smooth motion-reduce:transition-none", m && "scale-110"),
        style: { boxShadow: "var(--shadow-button-inset)" },
        children: /* @__PURE__ */ t(A, { className: f("size-5 text-secondary-foreground transition-transform duration-200 ease-smooth motion-reduce:transition-none", m && "-translate-y-0.5") })
      }), /* @__PURE__ */ p("div", {
        className: "flex flex-col items-center gap-1 w-full",
        children: [/* @__PURE__ */ p("div", {
          className: "flex items-center justify-center gap-1",
          children: [/* @__PURE__ */ t("span", {
            className: "text-sm font-semibold text-secondary-foreground underline underline-offset-2 decoration-transparent transition-[text-decoration-color] duration-200 ease-smooth motion-reduce:transition-none group-hover/upload:decoration-secondary-foreground/40",
            children: r
          }), /* @__PURE__ */ t("span", {
            className: "text-sm text-muted-foreground",
            children: o
          })]
        }), /* @__PURE__ */ t("p", {
          className: "text-xs text-muted-foreground text-center",
          children: n
        })]
      })]
    })
  });
});
U.displayName = "FileUploadArea";
var H = D("relative overflow-hidden rounded-2xl border transition-colors", {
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
}), F = "inline-flex items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,transform] duration-150 ease-smooth hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-90 motion-reduce:transition-none motion-reduce:active:scale-100";
function O(e) {
  return Number.isFinite(e) ? Math.min(100, Math.max(0, e)) : 0;
}
function k({ size: e = 32, className: r }) {
  const o = e <= 20 ? 2.5 : 3, n = (e - o) / 2, i = 2 * Math.PI * n, d = i * 0.25;
  return /* @__PURE__ */ p("svg", {
    width: e,
    height: e,
    viewBox: `0 0 ${e} ${e}`,
    className: f("animate-spin motion-reduce:animate-none delight-spinner-entrance", r),
    style: { animationDuration: "1s" },
    "aria-hidden": "true",
    children: [/* @__PURE__ */ t("circle", {
      cx: e / 2,
      cy: e / 2,
      r: n,
      fill: "none",
      stroke: "var(--border)",
      strokeWidth: o,
      strokeLinecap: "round"
    }), /* @__PURE__ */ t("circle", {
      cx: e / 2,
      cy: e / 2,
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
function R({ fileSize: e, progress: r, status: o }) {
  if (o === "error") return "Upload failed, please try again";
  const n = o === "complete" || o === "cloud" ? 100 : r;
  return `${e ? `${e} – ` : ""}${n}% uploaded`;
}
function z({ fileName: e, progress: r }) {
  return /* @__PURE__ */ t("div", {
    className: "absolute inset-y-0 start-0 bg-accent delight-upload-shimmer transition-[width] duration-300 ease-smooth motion-reduce:transition-none",
    style: { width: `${r}%` },
    role: "progressbar",
    "aria-valuenow": r,
    "aria-valuemin": 0,
    "aria-valuemax": 100,
    "aria-label": `Uploading ${e}: ${r}%`
  });
}
function P({ status: e, mobile: r = !1 }) {
  if (e !== "cloud" && e !== "disabled") return null;
  const o = e === "cloud" ? E : M, n = e === "cloud" ? "Cloud file" : "File locked";
  return /* @__PURE__ */ t("span", {
    className: f("inline-flex items-center justify-center", r ? "size-4" : "size-7 rounded-xl", e === "cloud" && (r ? "text-primary" : "bg-primary/10 text-primary"), e === "disabled" && (r ? "text-destructive" : "bg-destructive/10 text-destructive")),
    "aria-label": n,
    role: "img",
    children: /* @__PURE__ */ t(o, {
      className: "size-4",
      "aria-hidden": "true"
    })
  });
}
function q({ fileName: e, status: r, onRemove: o, onCancel: n, actions: i }) {
  const d = r === "uploading", u = r === "complete" || r === "cloud" || r === "disabled" || r === "error";
  return i ? /* @__PURE__ */ t("div", {
    className: "absolute end-3 top-3 z-10",
    "data-slot": "actions",
    children: i
  }) : /* @__PURE__ */ p(y, { children: [
    d && /* @__PURE__ */ p("div", {
      className: "absolute end-3 top-3 z-10 flex flex-col items-center gap-1",
      children: [/* @__PURE__ */ t(k, { size: 32 }), n && /* @__PURE__ */ t("button", {
        type: "button",
        onClick: n,
        "aria-label": `Cancel upload of ${e}`,
        className: "text-xs font-medium text-primary transition-colors duration-150 ease-smooth hover:text-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
        children: "Cancel"
      })]
    }),
    u && o && /* @__PURE__ */ t("div", {
      className: "absolute end-2 top-2 z-10",
      children: /* @__PURE__ */ t("button", {
        type: "button",
        onClick: o,
        "aria-label": `Remove ${e}`,
        disabled: r === "disabled",
        className: f("size-7", F, r === "disabled" && "pointer-events-none opacity-50"),
        children: /* @__PURE__ */ t(C, { className: "size-4" })
      })
    }),
    /* @__PURE__ */ t("div", {
      className: "absolute bottom-2 end-2 z-10",
      children: /* @__PURE__ */ t(P, { status: r })
    })
  ] });
}
function J({ fileName: e, fileSize: r, fileExtension: o, progress: n, status: i, onRemove: d, onCancel: u, onRetry: c, titleAddon: a, actions: b }) {
  const m = i === "uploading", h = i === "error", v = i === "disabled", g = R({
    fileSize: r,
    progress: n,
    status: i
  });
  return /* @__PURE__ */ p(y, { children: [m && /* @__PURE__ */ t(z, {
    fileName: e,
    progress: n
  }), /* @__PURE__ */ p("div", {
    className: f("relative flex items-start gap-3 px-4 py-4", h ? "min-h-24 pe-12" : "min-h-[72px] pe-14", m && "pe-20"),
    children: [
      /* @__PURE__ */ t($, {
        extension: o,
        size: "md",
        variant: "solid",
        className: f("shrink-0", v && "opacity-50")
      }),
      /* @__PURE__ */ p("div", {
        className: f("flex min-w-0 flex-1 flex-col items-start", h ? "gap-2" : "gap-0"),
        children: [
          /* @__PURE__ */ p("div", {
            "data-slot": "file-upload-title-row",
            className: "flex w-full min-w-0 items-center gap-2",
            children: [/* @__PURE__ */ t("span", {
              className: f("min-w-0 flex-1 truncate text-sm font-medium", v ? "text-muted-foreground" : "text-card-foreground"),
              children: e
            }), a && /* @__PURE__ */ t("span", {
              className: "shrink-0",
              children: a
            })]
          }),
          /* @__PURE__ */ t("span", {
            className: f("max-w-full text-sm", v ? "text-muted-foreground" : "text-secondary-foreground"),
            "aria-live": m ? "polite" : void 0,
            children: g
          }),
          h && c && /* @__PURE__ */ t("button", {
            type: "button",
            onClick: c,
            "aria-label": `Retry upload of ${e}`,
            className: "text-xs font-medium text-primary transition-colors duration-150 ease-smooth hover:text-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
            children: "Retry"
          })
        ]
      }),
      /* @__PURE__ */ t(q, {
        fileName: e,
        status: i,
        onRemove: d,
        onCancel: u,
        actions: b
      })
    ]
  })] });
}
function K({ fileName: e, fileExtension: r, progress: o, status: n, onRemove: i, onCancel: d, onRetry: u, actions: c }) {
  const a = n === "uploading", b = n === "error", m = n === "disabled", h = n === "complete" || n === "cloud" || n === "disabled" || n === "error";
  return /* @__PURE__ */ p(y, { children: [a && /* @__PURE__ */ t(z, {
    fileName: e,
    progress: o
  }), /* @__PURE__ */ p("div", {
    className: "relative flex size-full flex-col justify-between p-2.5",
    children: [/* @__PURE__ */ p("div", {
      className: "flex items-start justify-between",
      children: [
        /* @__PURE__ */ t($, {
          extension: r,
          size: "xs",
          variant: "solid",
          className: f("shrink-0", m && "opacity-50")
        }),
        (n === "cloud" || n === "disabled") && /* @__PURE__ */ t("span", {
          className: "absolute start-1/2 top-2 -translate-x-1/2",
          children: /* @__PURE__ */ t(P, {
            status: n,
            mobile: !0
          })
        }),
        /* @__PURE__ */ t("div", {
          className: "absolute end-2 top-2",
          children: c ? /* @__PURE__ */ t("span", {
            "data-slot": "actions",
            children: c
          }) : /* @__PURE__ */ p(y, { children: [a && (d ? /* @__PURE__ */ t("button", {
            type: "button",
            onClick: d,
            "aria-label": `Cancel upload of ${e}`,
            className: "inline-flex size-4 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            children: /* @__PURE__ */ t(k, { size: 16 })
          }) : /* @__PURE__ */ t(k, { size: 16 })), h && i && /* @__PURE__ */ t("button", {
            type: "button",
            onClick: i,
            "aria-label": `Remove ${e}`,
            disabled: m,
            className: f("size-4", F, m && "pointer-events-none opacity-50"),
            children: /* @__PURE__ */ t(C, { className: "size-3" })
          })] })
        })
      ]
    }), /* @__PURE__ */ p("div", {
      className: "relative flex flex-col items-start gap-1",
      children: [/* @__PURE__ */ t("p", {
        className: f("max-w-full overflow-hidden text-ellipsis break-words text-sm leading-5 [display:-webkit-box] [-webkit-box-orient:vertical]", b ? "[-webkit-line-clamp:2]" : "h-[60px] [-webkit-line-clamp:3]", m ? "text-muted-foreground" : "text-card-foreground"),
        children: b ? "Upload failed." : e
      }), b && u && /* @__PURE__ */ t("button", {
        type: "button",
        onClick: u,
        "aria-label": `Retry upload of ${e}`,
        className: "text-xs font-medium text-primary transition-colors duration-150 ease-smooth hover:text-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
        children: "Retry"
      })]
    })]
  })] });
}
var L = N(({ className: e, fileName: r, fileSize: o, fileExtension: n, progress: i = 0, status: d = "uploading", mobile: u = !1, titleAddon: c, onRemove: a, onCancel: b, onRetry: m, actions: h, ...v }, g) => {
  const l = O(i);
  return /* @__PURE__ */ t("div", {
    ref: g,
    "data-slot": "file-upload-item",
    "data-status": d,
    "data-mobile": u ? "" : void 0,
    className: f(H({
      status: d,
      mobile: u
    }), e),
    ...v,
    children: u ? /* @__PURE__ */ t(K, {
      fileName: r,
      fileExtension: n,
      progress: l,
      status: d,
      onRemove: a,
      onCancel: b,
      onRetry: m,
      actions: h
    }) : /* @__PURE__ */ t(J, {
      fileName: r,
      fileSize: o,
      fileExtension: n,
      progress: l,
      status: d,
      onRemove: a,
      onCancel: b,
      onRetry: m,
      titleAddon: c,
      actions: h
    })
  });
});
L.displayName = "FileUploadItem";
var S = N(({ className: e, files: r = [], areaProps: o, onFilesSelected: n, onFileRemove: i, onFileCancel: d, ...u }, c) => /* @__PURE__ */ p("div", {
  ref: c,
  className: f("flex flex-col gap-4 w-full", e),
  ...u,
  children: [/* @__PURE__ */ t(U, {
    onFilesSelected: n,
    ...o
  }), r.length > 0 && /* @__PURE__ */ t("div", {
    className: "flex flex-col gap-3",
    children: r.map((a, b) => /* @__PURE__ */ t(L, {
      fileName: a.name,
      fileSize: a.size,
      fileExtension: a.extension,
      progress: a.progress,
      status: a.status,
      onRemove: () => i?.(a.id),
      onCancel: () => d?.(a.id),
      className: "delight-stagger",
      style: { "--delight-delay": `${b * 60}ms` }
    }, a.id))
  })]
}));
S.displayName = "FileUpload";
export {
  W as a,
  G as i,
  L as n,
  V as r,
  S as t
};

//# sourceMappingURL=FileUpload.js.map