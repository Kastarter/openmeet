import { a as ee } from "./rolldown-runtime.js";
import { i as te, n as re, t as oe } from "./vendor/react.js";
import { t as ie } from "./dist.js";
import { t as u } from "./createLucideIcon.js";
import { t as ae } from "./chevron-down.js";
import { t as ne } from "./circle-question-mark.js";
import { t as se } from "./ellipsis.js";
import { t as le } from "./list.js";
import { t as de } from "./paperclip.js";
import { t as ce } from "./sparkles.js";
import { t as ue } from "./table.js";
import { n as c } from "./utils.js";
import { c as pe, s as A } from "./_shared.js";
import { t as me } from "./separator2.js";
import { t as he } from "./Toggle.js";
import { t as xe } from "./label.js";
import { t as fe } from "./textarea.js";
var ve = [["path", {
  d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8",
  key: "mg9rjx"
}]], be = u("bold", ve), ge = [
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
], je = u("expand", ge), ye = [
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
], _e = u("italic", ye), ke = [["path", {
  d: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71",
  key: "1cjeqo"
}], ["path", {
  d: "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
  key: "19qd67"
}]], Ne = u("link", ke), we = [["path", {
  d: "m15 14 5-5-5-5",
  key: "12vg1m"
}], ["path", {
  d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13",
  key: "6uklza"
}]], Ce = u("redo-2", we), Ee = [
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
], Te = u("type", Ee), Me = [["path", {
  d: "M6 4v6a6 6 0 0 0 12 0V4",
  key: "9kb039"
}], ["line", {
  x1: "4",
  x2: "20",
  y1: "20",
  y2: "20",
  key: "nun2al"
}]], ze = u("underline", Me), Ae = [["path", {
  d: "M9 14 4 9l5-5",
  key: "102s5s"
}], ["path", {
  d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11",
  key: "f3b9sd"
}]], Le = u("undo-2", Ae), l = /* @__PURE__ */ ee(te(), 1), e = oe(), Ie = ie("hover:text-foreground aria-pressed:bg-accent focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive gap-1 rounded-md text-sm font-medium transition-[color,background-color,box-shadow,transform] duration-200 [transition-timing-function:cubic-bezier(0.25,1,0.5,1)] active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg:not([class*='size-'])]:size-4 group/toggle hover:bg-muted inline-flex items-center justify-center whitespace-nowrap outline-none focus-visible:ring-[3px] focus-visible:transition-shadow focus-visible:duration-150 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0", {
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
}), L = l.forwardRef(({ className: t, variant: r = "default", size: o = "default", ...n }, s) => /* @__PURE__ */ (0, e.jsx)(he, {
  ref: s,
  "data-slot": "toggle",
  className: c(Ie({
    variant: r,
    size: o,
    className: t
  })),
  ...n
}));
L.displayName = "Toggle";
var I = 3e3;
function Re(t) {
  return Number.isFinite(t) && t >= 0 ? Math.floor(t) : I;
}
function $e(t, r) {
  return typeof t == "number" && Number.isFinite(t) && t >= 0 ? Math.floor(t) : r;
}
var a = l.forwardRef(({ icon: t, pressed: r, hasDropdown: o, className: n, ...s }, p) => o ? /* @__PURE__ */ (0, e.jsxs)("button", {
  ref: p,
  type: "button",
  "aria-haspopup": "true",
  className: c("group/dropdown inline-flex h-8 items-center justify-center gap-1 rounded px-1.5 py-1 text-foreground transition-[color,background-color,transform] duration-200 ease-smooth motion-reduce:transition-none", "hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", "active:scale-95 motion-reduce:active:scale-100", "disabled:pointer-events-none disabled:opacity-50", r && "bg-muted", n),
  ...s,
  children: [/* @__PURE__ */ (0, e.jsx)("span", {
    className: "[&>svg]:size-4",
    children: t
  }), /* @__PURE__ */ (0, e.jsx)(ae, { className: "size-4 text-muted-foreground transition-transform duration-200 ease-smooth motion-reduce:transition-none group-hover/dropdown:translate-y-0.5" })]
}) : /* @__PURE__ */ (0, e.jsx)(L, {
  ref: p,
  pressed: r,
  size: "sm",
  className: n,
  disabled: s.disabled,
  onClick: s.onClick,
  "aria-label": s["aria-label"],
  children: /* @__PURE__ */ (0, e.jsx)("span", {
    className: "[&>svg]:size-5",
    children: t
  })
}));
a.displayName = "ToolbarButton";
function N() {
  return /* @__PURE__ */ (0, e.jsx)(me, {
    orientation: "vertical",
    className: "mx-0.5 h-5 w-px bg-surface-2"
  });
}
function Ve({ className: t, onAiAssist: r, onUndo: o, onRedo: n, onExpand: s, showAiAssist: p = !0, showExpand: j = !0, disabled: i, rtl: f, formatting: m = {}, onFormatChange: h }) {
  return /* @__PURE__ */ (0, e.jsxs)("div", {
    "data-slot": "rich-textarea-toolbar",
    role: "toolbar",
    "aria-label": "Formatting toolbar",
    className: c("flex flex-wrap items-center gap-2 rounded-t-xl border border-input border-b-0 bg-muted/30 p-2 transition-[border-color] duration-200 ease-smooth motion-reduce:transition-none group-has-[:focus-visible]/editor:border-ring group-has-[[aria-invalid=true]]/editor:border-destructive", f && "flex-row-reverse", t),
    dir: f ? "rtl" : "ltr",
    children: [
      p && /* @__PURE__ */ (0, e.jsxs)(e.Fragment, { children: [/* @__PURE__ */ (0, e.jsx)(a, {
        icon: /* @__PURE__ */ (0, e.jsx)(ce, { className: "size-5 text-primary transition-transform duration-300 ease-smooth motion-reduce:transition-none group-hover/toggle:rotate-12" }),
        onClick: r,
        disabled: i,
        "aria-label": "AI Assist"
      }), /* @__PURE__ */ (0, e.jsx)(N, {})] }),
      /* @__PURE__ */ (0, e.jsxs)("div", {
        className: "flex items-center gap-2",
        children: [/* @__PURE__ */ (0, e.jsx)(a, {
          icon: /* @__PURE__ */ (0, e.jsx)(Le, {}),
          onClick: o,
          disabled: i,
          "aria-label": "Undo"
        }), /* @__PURE__ */ (0, e.jsx)(a, {
          icon: /* @__PURE__ */ (0, e.jsx)(Ce, {}),
          onClick: n,
          disabled: i,
          "aria-label": "Redo"
        })]
      }),
      /* @__PURE__ */ (0, e.jsx)(N, {}),
      /* @__PURE__ */ (0, e.jsx)(a, {
        icon: /* @__PURE__ */ (0, e.jsx)(Te, {}),
        hasDropdown: !0,
        disabled: i,
        "aria-label": "Text formatting"
      }),
      /* @__PURE__ */ (0, e.jsx)(a, {
        icon: /* @__PURE__ */ (0, e.jsxs)("span", {
          className: "relative",
          children: [/* @__PURE__ */ (0, e.jsx)("span", {
            className: "text-sm font-bold",
            children: "A"
          }), /* @__PURE__ */ (0, e.jsx)("span", { className: "absolute bottom-0 left-0 right-0 h-0.5 bg-foreground" })]
        }),
        hasDropdown: !0,
        disabled: i,
        "aria-label": "Text color"
      }),
      /* @__PURE__ */ (0, e.jsx)(a, {
        icon: /* @__PURE__ */ (0, e.jsx)(be, {}),
        pressed: m.bold,
        onClick: () => h?.("bold"),
        disabled: i,
        "aria-label": "Bold"
      }),
      /* @__PURE__ */ (0, e.jsx)(a, {
        icon: /* @__PURE__ */ (0, e.jsx)(_e, {}),
        pressed: m.italic,
        onClick: () => h?.("italic"),
        disabled: i,
        "aria-label": "Italic"
      }),
      /* @__PURE__ */ (0, e.jsx)(a, {
        icon: /* @__PURE__ */ (0, e.jsx)(ze, {}),
        pressed: m.underline,
        onClick: () => h?.("underline"),
        disabled: i,
        "aria-label": "Underline"
      }),
      /* @__PURE__ */ (0, e.jsx)(a, {
        icon: /* @__PURE__ */ (0, e.jsx)(le, {}),
        hasDropdown: !0,
        disabled: i,
        "aria-label": "List options"
      }),
      /* @__PURE__ */ (0, e.jsx)(N, {}),
      /* @__PURE__ */ (0, e.jsx)(a, {
        icon: /* @__PURE__ */ (0, e.jsx)(Ne, {}),
        disabled: i,
        "aria-label": "Insert link"
      }),
      /* @__PURE__ */ (0, e.jsx)(a, {
        icon: /* @__PURE__ */ (0, e.jsx)(ue, {}),
        hasDropdown: !0,
        disabled: i,
        "aria-label": "Table options"
      }),
      /* @__PURE__ */ (0, e.jsx)(a, {
        icon: /* @__PURE__ */ (0, e.jsx)(de, {}),
        disabled: i,
        "aria-label": "Attach file"
      }),
      /* @__PURE__ */ (0, e.jsx)(a, {
        icon: /* @__PURE__ */ (0, e.jsx)(se, {}),
        disabled: i,
        "aria-label": "More options"
      }),
      j && /* @__PURE__ */ (0, e.jsx)(a, {
        icon: /* @__PURE__ */ (0, e.jsx)(je, { className: "transition-transform duration-200 ease-smooth motion-reduce:transition-none group-hover/toggle:scale-110" }),
        onClick: s,
        disabled: i,
        "aria-label": "Expand",
        className: "ms-auto"
      })
    ]
  });
}
var R = l.forwardRef(({ label: t, hint: r, error: o, required: n, showHelpIcon: s, onHelpClick: p, showCharCount: j, maxLength: i = I, charCount: f, showResizeHandle: m = !0, showAiAssist: h = !0, showExpand: V = !0, onAiAssist: H, onUndo: D, onRedo: q, onExpand: P, rtl: d, formatting: S, onFormatChange: U, className: B, disabled: w, id: F, value: v, defaultValue: C, onChange: O, ...W }, Z) => {
  const X = l.useId(), b = F || X, E = `${b}-hint`, T = `${b}-error`, [G, Q] = l.useState(C?.toString() || ""), J = v !== void 0 ? v.toString() : G, g = Re(i), y = $e(f, J.length), _ = y >= g * 0.9, K = y >= g * 0.75;
  let k;
  o ? k = T : r && (k = E);
  const Y = (z) => {
    v === void 0 && Q(z.target.value), O?.(z);
  }, M = !!o;
  return /* @__PURE__ */ (0, e.jsxs)("div", {
    "data-slot": "rich-textarea",
    className: c("flex flex-col gap-1.5 w-full", d && "text-right"),
    dir: d ? "rtl" : "ltr",
    children: [
      t && /* @__PURE__ */ (0, e.jsxs)("div", {
        className: c("flex items-center gap-0.5", d && "flex-row-reverse"),
        children: [
          /* @__PURE__ */ (0, e.jsx)(xe, {
            htmlFor: b,
            className: "text-sm font-medium leading-5 text-secondary-foreground",
            children: t
          }),
          n && /* @__PURE__ */ (0, e.jsx)("span", {
            className: "text-sm font-medium leading-5 text-destructive",
            "aria-hidden": "true",
            children: "*"
          }),
          s && /* @__PURE__ */ (0, e.jsx)("button", {
            type: "button",
            onClick: p,
            className: "text-muted-foreground hover:text-text-quaternary transition-colors duration-200 ease-smooth motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full",
            "aria-label": "Help",
            children: /* @__PURE__ */ (0, e.jsx)(ne, { className: "size-4" })
          })
        ]
      }),
      /* @__PURE__ */ (0, e.jsxs)("div", {
        "data-slot": "rich-textarea-control",
        className: "group/editor",
        children: [/* @__PURE__ */ (0, e.jsx)(Ve, {
          onAiAssist: H,
          onUndo: D,
          onRedo: q,
          onExpand: P,
          showAiAssist: h,
          showExpand: V,
          disabled: w,
          rtl: d,
          formatting: S,
          onFormatChange: U
        }), /* @__PURE__ */ (0, e.jsx)(fe, {
          ref: Z,
          "data-slot": "rich-textarea-editor",
          id: b,
          value: v,
          defaultValue: C,
          onChange: Y,
          disabled: w,
          "aria-invalid": M,
          "aria-required": n || void 0,
          "aria-describedby": k,
          maxLength: g,
          className: c("min-h-30 rounded-t-none border-t-0", M && "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20", !m && "resize-none", d && "text-right", B),
          dir: d ? "rtl" : "ltr",
          ...W
        })]
      }),
      /* @__PURE__ */ (0, e.jsxs)("div", {
        className: c("flex items-start gap-4 text-sm leading-5", d ? "flex-row-reverse" : "justify-between"),
        children: [/* @__PURE__ */ (0, e.jsx)("div", {
          className: "flex-1",
          children: o ? /* @__PURE__ */ (0, e.jsx)("p", {
            id: T,
            className: "text-destructive animate-in fade-in-0 slide-in-from-top-1 duration-200 motion-reduce:animate-none",
            children: o
          }) : r ? /* @__PURE__ */ (0, e.jsx)("p", {
            id: E,
            className: "text-muted-foreground",
            children: r
          }) : null
        }), j && /* @__PURE__ */ (0, e.jsxs)("span", {
          role: _ ? "status" : void 0,
          "aria-live": _ ? "polite" : "off",
          className: c("whitespace-nowrap transition-colors duration-300 ease-out motion-reduce:transition-none", _ ? "text-destructive font-medium" : K ? "text-secondary-foreground" : "text-muted-foreground", d && "text-start"),
          children: [
            y,
            "/",
            g
          ]
        })]
      })
    ]
  });
});
R.displayName = "RichTextarea";
var He = re();
function De(t) {
  return {
    onHelpClick: (r) => {
      t.dispatchEvent(new CustomEvent("help-click", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onAiAssist: (r) => {
      t.dispatchEvent(new CustomEvent("ai-assist", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onUndo: (r) => {
      t.dispatchEvent(new CustomEvent("undo", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onRedo: (r) => {
      t.dispatchEvent(new CustomEvent("redo", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onExpand: (r) => {
      t.dispatchEvent(new CustomEvent("expand", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    },
    onFormatChange: (r) => {
      t.dispatchEvent(new CustomEvent("format-change", {
        detail: r,
        bubbles: !0,
        composed: !0
      }));
    }
  };
}
function qe(t) {
  const { _hostElement: r, ...o } = t, n = l.useMemo(() => r ? De(r) : {}, [r]);
  return l.createElement(R, {
    ...o,
    ...n
  });
}
var x = {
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
}, $ = class extends HTMLElement {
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
    const t = [];
    for (const o of Array.from(this.childNodes))
      o.nodeType === Node.TEXT_NODE && !o.textContent?.trim() || t.push(o);
    const r = document.createElement("div");
    for (r.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", t.forEach((o) => this._childrenContainer.appendChild(o)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(r), this._root = (0, He.createRoot)(r), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(t, r, o) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(x).map((t) => t.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(t, r) {
    const o = x[t] || "string";
    this._props[t] = pe(r, o), this._render();
  }
  _getProp(t) {
    if (t in this._props) return this._props[t];
    const r = t.replace(/([A-Z])/g, "-$1").toLowerCase(), o = x[t] || "string";
    return A(this.getAttribute(r), o);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const t = {};
    for (const [o, n] of Object.entries(x)) if (o in this._props) t[o] = this._props[o];
    else {
      const s = o.replace(/([A-Z])/g, "-$1").toLowerCase();
      t[o] = A(this.getAttribute(s), n);
    }
    const r = l.createElement(qe, {
      ...t,
      _hostElement: this
    }, l.createElement("span", {
      ref: (o) => {
        o && this._childrenContainer && o.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(r);
  }
};
for (const t of Object.keys(x)) Object.defineProperty($.prototype, t, {
  get() {
    return this._getProp(t);
  },
  set(r) {
    this._setProp(t, r);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-rich-textarea") && customElements.define("hf-rich-textarea", $);
export {
  $ as RichTextareaWC,
  $ as default
};

//# sourceMappingURL=hf-rich-textarea.js.map