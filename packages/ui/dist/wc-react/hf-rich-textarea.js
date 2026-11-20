import { t as re } from "./dist.js";
import { t as u } from "./createLucideIcon.js";
import { t as oe } from "./chevron-down.js";
import { t as ie } from "./circle-question-mark.js";
import { t as ae } from "./ellipsis.js";
import { t as ne } from "./list.js";
import { t as se } from "./paperclip.js";
import { t as le } from "./sparkles.js";
import { t as de } from "./table.js";
import { c as ce, f as c, s as $ } from "./_shared.js";
import { t as ue } from "./separator2.js";
import { t as pe } from "./Toggle.js";
import { t as me } from "./label.js";
import { t as he } from "./textarea.js";
import * as b from "react";
import _ from "react";
import { createRoot as fe } from "react-dom/client";
import { Fragment as be, jsx as t, jsxs as l } from "react/jsx-runtime";
var ve = [["path", {
  d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8",
  key: "mg9rjx"
}]], ge = u("bold", ve), xe = [
  ["path", {
    d: "m15 15 6 6",
    key: "1s409w"
  }],
  ["path", {
    d: "m15 9 6-6",
    key: "ko1vev"
  }],
  ["path", {
    d: "M21 16v5h-5",
    key: "1ck2sf"
  }],
  ["path", {
    d: "M21 8V3h-5",
    key: "1qoq8a"
  }],
  ["path", {
    d: "M3 16v5h5",
    key: "1t08am"
  }],
  ["path", {
    d: "m3 21 6-6",
    key: "wwnumi"
  }],
  ["path", {
    d: "M3 8V3h5",
    key: "1ln10m"
  }],
  ["path", {
    d: "M9 9 3 3",
    key: "v551iv"
  }]
], ye = u("expand", xe), _e = [
  ["line", {
    x1: "19",
    x2: "10",
    y1: "4",
    y2: "4",
    key: "15jd3p"
  }],
  ["line", {
    x1: "14",
    x2: "5",
    y1: "20",
    y2: "20",
    key: "bu0au3"
  }],
  ["line", {
    x1: "15",
    x2: "9",
    y1: "4",
    y2: "20",
    key: "uljnxc"
  }]
], ke = u("italic", _e), Ne = [["path", {
  d: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71",
  key: "1cjeqo"
}], ["path", {
  d: "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
  key: "19qd67"
}]], we = u("link", Ne), Ce = [["path", {
  d: "m15 14 5-5-5-5",
  key: "12vg1m"
}], ["path", {
  d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13",
  key: "6uklza"
}]], Ee = u("redo-2", Ce), Te = [
  ["path", {
    d: "M12 4v16",
    key: "1654pz"
  }],
  ["path", {
    d: "M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2",
    key: "e0r10z"
  }],
  ["path", {
    d: "M9 20h6",
    key: "s66wpe"
  }]
], Me = u("type", Te), ze = [["path", {
  d: "M6 4v6a6 6 0 0 0 12 0V4",
  key: "9kb039"
}], ["line", {
  x1: "4",
  x2: "20",
  y1: "20",
  y2: "20",
  key: "nun2al"
}]], Ae = u("underline", ze), Le = [["path", {
  d: "M9 14 4 9l5-5",
  key: "102s5s"
}], ["path", {
  d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11",
  key: "f3b9sd"
}]], Re = u("undo-2", Le), $e = re("hover:text-foreground aria-pressed:bg-accent focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive gap-1 rounded-md text-sm font-medium transition-[color,background-color,box-shadow,transform] duration-200 [transition-timing-function:cubic-bezier(0.25,1,0.5,1)] active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg:not([class*='size-'])]:size-4 group/toggle hover:bg-muted inline-flex items-center justify-center whitespace-nowrap outline-none focus-visible:ring-[3px] focus-visible:transition-shadow focus-visible:duration-150 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", {
  variants: {
    variant: {
      default: "bg-transparent",
      outline: "border-input hover:bg-muted border bg-transparent shadow-xs"
    },
    size: {
      default: "h-9 min-w-9 px-2",
      sm: "h-8 min-w-8 px-1.5",
      lg: "h-10 min-w-10 px-2.5"
    }
  },
  defaultVariants: {
    variant: "default",
    size: "default"
  }
}), j = b.forwardRef(({ className: e, variant: r = "default", size: o = "default", ...n }, s) => /* @__PURE__ */ t(pe, {
  ref: s,
  "data-slot": "toggle",
  className: c($e({
    variant: r,
    size: o,
    className: e
  })),
  ...n
}));
j.displayName = "Toggle";
var I = 3e3;
function je(e) {
  return Number.isFinite(e) && e >= 0 ? Math.floor(e) : I;
}
function Ie(e, r) {
  return typeof e == "number" && Number.isFinite(e) && e >= 0 ? Math.floor(e) : r;
}
var a = b.forwardRef(({ icon: e, pressed: r, hasDropdown: o, className: n, ...s }, p) => o ? /* @__PURE__ */ l("button", {
  ref: p,
  type: "button",
  "aria-haspopup": "true",
  className: c("group/dropdown inline-flex h-8 items-center justify-center gap-1 rounded px-1.5 py-1 text-foreground transition-[color,background-color,transform] duration-200 ease-smooth motion-reduce:transition-none", "hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", "active:scale-95 motion-reduce:active:scale-100", "disabled:pointer-events-none disabled:opacity-50", r && "bg-muted", n),
  ...s,
  children: [/* @__PURE__ */ t("span", {
    className: "[&>svg]:size-4",
    children: e
  }), /* @__PURE__ */ t(oe, { className: "size-4 text-muted-foreground transition-transform duration-200 ease-smooth motion-reduce:transition-none group-hover/dropdown:translate-y-0.5" })]
}) : /* @__PURE__ */ t(j, {
  ref: p,
  pressed: r,
  size: "sm",
  className: n,
  disabled: s.disabled,
  onClick: s.onClick,
  "aria-label": s["aria-label"],
  children: /* @__PURE__ */ t("span", {
    className: "[&>svg]:size-5",
    children: e
  })
}));
a.displayName = "ToolbarButton";
function E() {
  return /* @__PURE__ */ t(ue, {
    orientation: "vertical",
    className: "mx-0.5 h-5 w-px bg-surface-2"
  });
}
function Ve({ className: e, onAiAssist: r, onUndo: o, onRedo: n, onExpand: s, showAiAssist: p = !0, showExpand: k = !0, disabled: i, rtl: v, formatting: m = {}, onFormatChange: h }) {
  return /* @__PURE__ */ l("div", {
    "data-slot": "rich-textarea-toolbar",
    role: "toolbar",
    "aria-label": "Formatting toolbar",
    className: c("flex flex-wrap items-center gap-2 rounded-t-xl border border-input border-b-0 bg-muted/30 p-2 transition-[border-color] duration-200 ease-smooth motion-reduce:transition-none group-has-[:focus-visible]/editor:border-ring group-has-[[aria-invalid=true]]/editor:border-destructive", v && "flex-row-reverse", e),
    dir: v ? "rtl" : "ltr",
    children: [
      p && /* @__PURE__ */ l(be, { children: [/* @__PURE__ */ t(a, {
        icon: /* @__PURE__ */ t(le, { className: "size-5 text-primary transition-transform duration-300 ease-smooth motion-reduce:transition-none group-hover/toggle:rotate-12" }),
        onClick: r,
        disabled: i,
        "aria-label": "AI Assist"
      }), /* @__PURE__ */ t(E, {})] }),
      /* @__PURE__ */ l("div", {
        className: "flex items-center gap-2",
        children: [/* @__PURE__ */ t(a, {
          icon: /* @__PURE__ */ t(Re, {}),
          onClick: o,
          disabled: i,
          "aria-label": "Undo"
        }), /* @__PURE__ */ t(a, {
          icon: /* @__PURE__ */ t(Ee, {}),
          onClick: n,
          disabled: i,
          "aria-label": "Redo"
        })]
      }),
      /* @__PURE__ */ t(E, {}),
      /* @__PURE__ */ t(a, {
        icon: /* @__PURE__ */ t(Me, {}),
        hasDropdown: !0,
        disabled: i,
        "aria-label": "Text formatting"
      }),
      /* @__PURE__ */ t(a, {
        icon: /* @__PURE__ */ l("span", {
          className: "relative",
          children: [/* @__PURE__ */ t("span", {
            className: "text-sm font-bold",
            children: "A"
          }), /* @__PURE__ */ t("span", { className: "absolute bottom-0 left-0 right-0 h-0.5 bg-foreground" })]
        }),
        hasDropdown: !0,
        disabled: i,
        "aria-label": "Text color"
      }),
      /* @__PURE__ */ t(a, {
        icon: /* @__PURE__ */ t(ge, {}),
        pressed: m.bold,
        onClick: () => h?.("bold"),
        disabled: i,
        "aria-label": "Bold"
      }),
      /* @__PURE__ */ t(a, {
        icon: /* @__PURE__ */ t(ke, {}),
        pressed: m.italic,
        onClick: () => h?.("italic"),
        disabled: i,
        "aria-label": "Italic"
      }),
      /* @__PURE__ */ t(a, {
        icon: /* @__PURE__ */ t(Ae, {}),
        pressed: m.underline,
        onClick: () => h?.("underline"),
        disabled: i,
        "aria-label": "Underline"
      }),
      /* @__PURE__ */ t(a, {
        icon: /* @__PURE__ */ t(ne, {}),
        hasDropdown: !0,
        disabled: i,
        "aria-label": "List options"
      }),
      /* @__PURE__ */ t(E, {}),
      /* @__PURE__ */ t(a, {
        icon: /* @__PURE__ */ t(we, {}),
        disabled: i,
        "aria-label": "Insert link"
      }),
      /* @__PURE__ */ t(a, {
        icon: /* @__PURE__ */ t(de, {}),
        hasDropdown: !0,
        disabled: i,
        "aria-label": "Table options"
      }),
      /* @__PURE__ */ t(a, {
        icon: /* @__PURE__ */ t(se, {}),
        disabled: i,
        "aria-label": "Attach file"
      }),
      /* @__PURE__ */ t(a, {
        icon: /* @__PURE__ */ t(ae, {}),
        disabled: i,
        "aria-label": "More options"
      }),
      k && /* @__PURE__ */ t(a, {
        icon: /* @__PURE__ */ t(ye, { className: "transition-transform duration-200 ease-smooth motion-reduce:transition-none group-hover/toggle:scale-110" }),
        onClick: s,
        disabled: i,
        "aria-label": "Expand",
        className: "ms-auto"
      })
    ]
  });
}
var V = b.forwardRef(({ label: e, hint: r, error: o, required: n, showHelpIcon: s, onHelpClick: p, showCharCount: k, maxLength: i = I, charCount: v, showResizeHandle: m = !0, showAiAssist: h = !0, showExpand: D = !0, onAiAssist: P, onUndo: q, onRedo: F, onExpand: U, rtl: d, formatting: B, onFormatChange: O, className: S, disabled: T, id: W, value: g, defaultValue: M, onChange: Z, ...X }, G) => {
  const Q = b.useId(), x = W || Q, z = `${x}-hint`, A = `${x}-error`, [J, K] = b.useState(M?.toString() || ""), Y = g !== void 0 ? g.toString() : J, y = je(i), N = Ie(v, Y.length), w = N >= y * 0.9, ee = N >= y * 0.75;
  let C;
  o ? C = A : r && (C = z);
  const te = (R) => {
    g === void 0 && K(R.target.value), Z?.(R);
  }, L = !!o;
  return /* @__PURE__ */ l("div", {
    "data-slot": "rich-textarea",
    className: c("flex flex-col gap-1.5 w-full", d && "text-right"),
    dir: d ? "rtl" : "ltr",
    children: [
      e && /* @__PURE__ */ l("div", {
        className: c("flex items-center gap-0.5", d && "flex-row-reverse"),
        children: [
          /* @__PURE__ */ t(me, {
            htmlFor: x,
            className: "text-sm font-medium leading-5 text-secondary-foreground",
            children: e
          }),
          n && /* @__PURE__ */ t("span", {
            className: "text-sm font-medium leading-5 text-destructive",
            "aria-hidden": "true",
            children: "*"
          }),
          s && /* @__PURE__ */ t("button", {
            type: "button",
            onClick: p,
            className: "text-muted-foreground hover:text-text-quaternary transition-colors duration-200 ease-smooth motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full",
            "aria-label": "Help",
            children: /* @__PURE__ */ t(ie, { className: "size-4" })
          })
        ]
      }),
      /* @__PURE__ */ l("div", {
        "data-slot": "rich-textarea-control",
        className: "group/editor",
        children: [/* @__PURE__ */ t(Ve, {
          onAiAssist: P,
          onUndo: q,
          onRedo: F,
          onExpand: U,
          showAiAssist: h,
          showExpand: D,
          disabled: T,
          rtl: d,
          formatting: B,
          onFormatChange: O
        }), /* @__PURE__ */ t(he, {
          ref: G,
          "data-slot": "rich-textarea-editor",
          id: x,
          value: g,
          defaultValue: M,
          onChange: te,
          disabled: T,
          "aria-invalid": L,
          "aria-required": n || void 0,
          "aria-describedby": C,
          maxLength: y,
          className: c("min-h-30 rounded-t-none border-t-0", L && "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20", !m && "resize-none", d && "text-right", S),
          dir: d ? "rtl" : "ltr",
          ...X
        })]
      }),
      /* @__PURE__ */ l("div", {
        className: c("flex items-start gap-4 text-sm leading-5", d ? "flex-row-reverse" : "justify-between"),
        children: [/* @__PURE__ */ t("div", {
          className: "flex-1",
          children: o ? /* @__PURE__ */ t("p", {
            id: A,
            className: "text-destructive animate-in fade-in-0 slide-in-from-top-1 duration-200 motion-reduce:animate-none",
            children: o
          }) : r ? /* @__PURE__ */ t("p", {
            id: z,
            className: "text-muted-foreground",
            children: r
          }) : null
        }), k && /* @__PURE__ */ l("span", {
          role: w ? "status" : void 0,
          "aria-live": w ? "polite" : "off",
          className: c("whitespace-nowrap transition-colors duration-300 ease-out motion-reduce:transition-none", w ? "text-destructive font-medium" : ee ? "text-secondary-foreground" : "text-muted-foreground", d && "text-start"),
          children: [
            N,
            "/",
            y
          ]
        })]
      })
    ]
  });
});
V.displayName = "RichTextarea";
function He(e) {
  return {
    onHelpClick: (r) => {
      e.dispatchEvent(new CustomEvent("help-click", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onAiAssist: (r) => {
      e.dispatchEvent(new CustomEvent("ai-assist", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onUndo: (r) => {
      e.dispatchEvent(new CustomEvent("undo", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onRedo: (r) => {
      e.dispatchEvent(new CustomEvent("redo", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onExpand: (r) => {
      e.dispatchEvent(new CustomEvent("expand", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onFormatChange: (r) => {
      e.dispatchEvent(new CustomEvent("format-change", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function De(e) {
  const { _hostElement: r, ...o } = e, n = _.useMemo(() => r ? He(r) : {}, [r]);
  return _.createElement(V, {
    ...o,
    ...n
  });
}
var f = {
  label: "string",
  hint: "string",
  error: "string",
  required: "boolean",
  showHelpIcon: "boolean",
  showCharCount: "boolean",
  maxLength: "number",
  charCount: "number",
  showResizeHandle: "boolean",
  showAiAssist: "boolean",
  showExpand: "boolean",
  rtl: "boolean",
  formatting: "json"
}, H = class extends HTMLElement {
  _root = null;
  _childrenContainer = null;
  _props = {};
  _initialized = !1;
  connectedCallback() {
    setTimeout(() => this._initialize(), 0);
  }
  _initialize() {
    if (this._initialized) return;
    this._initialized = !0;
    const e = [];
    for (const o of Array.from(this.childNodes))
      o.nodeType === Node.TEXT_NODE && !o.textContent?.trim() || e.push(o);
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((o) => this._childrenContainer.appendChild(o)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = fe(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, r, o) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(f).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, r) {
    const o = f[e] || "string";
    this._props[e] = ce(r, o), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const r = e.replace(/([A-Z])/g, "-$1").toLowerCase(), o = f[e] || "string";
    return $(this.getAttribute(r), o);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [o, n] of Object.entries(f)) if (o in this._props) e[o] = this._props[o];
    else {
      const s = o.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[o] = $(this.getAttribute(s), n);
    }
    const r = _.createElement(De, {
      ...e,
      _hostElement: this
    }, _.createElement("span", {
      ref: (o) => {
        o && this._childrenContainer && o.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const e of Object.keys(f)) Object.defineProperty(H.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(r) {
    this._setProp(e, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-rich-textarea") && customElements.define("hf-rich-textarea", H);
export {
  H as RichTextareaWC,
  H as default
};

//# sourceMappingURL=hf-rich-textarea.js.map