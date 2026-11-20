import { a as he } from "./rolldown-runtime.js";
import { i as ge, n as xe, t as be } from "./vendor/react.js";
import { t as ve } from "./chevron-down.js";
import { t as we } from "./chevron-left.js";
import { t as Ce } from "./chevron-right.js";
import { t as ye } from "./chevron-up.js";
import { t as Y } from "./Button.js";
import { n as m } from "./utils.js";
import { c as _e, s as F } from "./_shared.js";
import { t as Ne } from "./use-controllable-state.js";
var l = /* @__PURE__ */ he(ge(), 1), o = be(), K = [
  {
    id: "slide-1",
    title: "Workspace overview",
    description: "Review the latest product updates before sharing them.",
    mediaLabel: "Media preview"
  },
  {
    id: "slide-2",
    title: "Operational insight",
    description: "Track the signals that need attention from your team.",
    mediaLabel: "Media preview"
  },
  {
    id: "slide-3",
    title: "Decision support",
    description: "Keep the next recommended action close to the current view.",
    mediaLabel: "Media preview"
  },
  {
    id: "slide-4",
    title: "Shared context",
    description: "Give stakeholders a clear view of progress and next steps.",
    mediaLabel: "Media preview"
  }
];
function je(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.floor(e) : t;
}
function De(e) {
  return Math.max(0, je(e, K.length));
}
function B(e, t) {
  return t <= 0 ? 0 : Math.min(t - 1, Math.max(0, Math.floor(e)));
}
function q(e, t, r) {
  return t <= 0 ? 0 : e >= t - 1 ? r ? 0 : t - 1 : e + 1;
}
function ke(e, t, r) {
  return t <= 0 ? 0 : e <= 0 ? r ? t - 1 : 0 : e - 1;
}
var Pe = 'relative after:absolute after:left-1/2 after:top-1/2 after:min-h-11 after:min-w-11 after:-translate-x-1/2 after:-translate-y-1/2 after:rounded-full after:content-[""]', Ie = [
  "a[href]",
  "button",
  "input",
  "select",
  "textarea",
  '[contenteditable="true"]',
  "[data-carousel-ignore-keydown]",
  '[role="button"]',
  '[role="checkbox"]',
  '[role="link"]',
  '[role="radio"]',
  '[role="slider"]',
  '[role="spinbutton"]',
  '[role="switch"]',
  '[role="textbox"]'
].join(","), Ae = 8, Ee = 32, Te = 72, Me = 0.16;
function Z(e, t) {
  const r = t.ownerDocument.defaultView;
  if (!r || !(e instanceof r.Element) || e === t) return !1;
  const n = e.closest(Ie);
  return !!(n && t.contains(n));
}
function J(e, t, r) {
  return e === "vertical" ? r.clientY - t.startY : r.clientX - t.startX;
}
function Q(e, t, r) {
  return e === "vertical" ? r.clientX - t.startX : r.clientY - t.startY;
}
function Re(e, t) {
  const r = e.getBoundingClientRect(), n = t === "vertical" ? r.height : r.width;
  return Math.max(Ee, Math.min(Te, n * Me));
}
function E({ direction: e, orientation: t, disabled: r, onClick: n }) {
  const f = t === "vertical" ? e === "previous" ? ye : ve : e === "previous" ? we : Ce;
  return /* @__PURE__ */ (0, o.jsx)(Y, {
    type: "button",
    appearance: "outline",
    variant: "secondary",
    size: "icon-sm",
    shape: "round",
    iconOnly: !0,
    disabled: r,
    "aria-label": e === "previous" ? "Go to previous slide" : "Go to next slide",
    onClick: n,
    className: m(Pe, "bg-card/90 shadow-none transition-[color,background-color,border-color,box-shadow,transform] duration-200 ease-smooth hover:bg-muted/70 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"),
    children: /* @__PURE__ */ (0, o.jsx)(f, { className: m("size-4", t === "horizontal" && "rtl:rotate-180") })
  });
}
E.displayName = "CarouselArrowButton";
function ee({ index: e, current: t, onClick: r }) {
  const n = e === t;
  return /* @__PURE__ */ (0, o.jsx)(Y, {
    type: "button",
    appearance: "ghost",
    variant: "secondary",
    size: "icon-xs",
    shape: "round",
    iconOnly: !0,
    "aria-current": n ? "true" : void 0,
    "aria-label": `Go to slide ${e + 1}`,
    onClick: () => r?.(e),
    className: m("group/dot flex size-5 items-center justify-center rounded-full outline-none transition-transform duration-200 ease-smooth focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none", r && "cursor-pointer active:scale-90 motion-reduce:active:scale-100", !r && "cursor-default"),
    children: /* @__PURE__ */ (0, o.jsx)("span", {
      "aria-hidden": "true",
      className: m("h-1.5 rounded-full transition-[background-color,opacity,transform] duration-200 ease-smooth motion-reduce:transition-none", n ? "w-4 bg-primary opacity-100" : "w-1.5 bg-opacity-black-12 opacity-80 group-hover/dot:bg-foreground/25")
    })
  });
}
ee.displayName = "CarouselDot";
function te({ page: e, isActive: t, onClick: r }) {
  return /* @__PURE__ */ (0, o.jsx)(Y, {
    type: "button",
    appearance: t ? "solid" : "ghost",
    variant: t ? "primary" : "secondary",
    size: "icon-sm",
    shape: "round",
    "aria-current": t ? "page" : void 0,
    "aria-label": `Go to slide ${e}`,
    onClick: r,
    className: m("text-sm font-medium shadow-none transition-[color,background-color,box-shadow,transform] duration-200 ease-smooth active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100", t && "shadow-xs"),
    children: e
  });
}
te.displayName = "CarouselPageButton";
var ze = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end"
}, Le = {
  left: "items-start",
  center: "items-center",
  right: "items-end"
}, O = l.forwardRef(({ className: e, count: t, current: r = 0, orientation: n = "horizontal", navigationStyle: f = "dot", position: T = "left", loop: s = !1, onPrevious: x, onNext: H, onSlideChange: b, "aria-label": S = "Carousel navigation", ...G }, p) => {
  const v = De(t), w = B(r, v), M = s || w > 0, R = s || w < v - 1, y = n === "vertical", V = f === "dot" || f === "mixed", z = f === "number", _ = f === "mixed" || f === "number" || f === "arrows-only", c = () => {
    M && x?.();
  }, C = () => {
    R && H?.();
  };
  return /* @__PURE__ */ (0, o.jsx)("nav", {
    ref: p,
    "data-slot": "carousel-nav",
    "data-orientation": n,
    "data-navigation-style": f,
    "aria-label": S,
    className: m("flex w-full", y ? "w-auto flex-col items-center justify-center gap-2" : ["flex-col", Le[T]], e),
    ...G,
    children: f === "text" ? /* @__PURE__ */ (0, o.jsxs)("div", {
      "data-slot": "carousel-nav-status",
      "aria-live": "polite",
      className: "text-xs font-medium leading-4 text-secondary-foreground",
      children: [
        "Slide ",
        w + 1,
        " of ",
        v
      ]
    }) : /* @__PURE__ */ (0, o.jsxs)("div", {
      "data-slot": "carousel-nav-controls",
      className: m("flex items-center gap-1", y ? "flex-col" : ["w-full", ze[T]]),
      children: [
        _ && /* @__PURE__ */ (0, o.jsx)(E, {
          direction: "previous",
          orientation: n,
          disabled: !M,
          onClick: c
        }),
        V && /* @__PURE__ */ (0, o.jsxs)("fieldset", {
          className: m("m-0 flex items-center gap-1 border-0 p-0", y ? "flex-col" : void 0),
          children: [/* @__PURE__ */ (0, o.jsx)("legend", {
            className: "sr-only",
            children: "Carousel slides"
          }), Array.from({ length: v }, (P, h) => /* @__PURE__ */ (0, o.jsx)(ee, {
            index: h,
            current: w,
            onClick: b
          }, h))]
        }),
        z && /* @__PURE__ */ (0, o.jsx)("div", {
          "data-slot": "carousel-nav-pages",
          className: m("flex items-center gap-1", y ? "flex-col" : void 0),
          children: Array.from({ length: v }, (P, h) => /* @__PURE__ */ (0, o.jsx)(te, {
            page: h + 1,
            isActive: h === w,
            onClick: () => b?.(h)
          }, h))
        }),
        _ && /* @__PURE__ */ (0, o.jsx)(E, {
          direction: "next",
          orientation: n,
          disabled: !R,
          onClick: C
        })
      ]
    })
  });
});
O.displayName = "CarouselNav";
function k({ item: e, prominence: t = "primary", className: r, ...n }) {
  return e?.media ? /* @__PURE__ */ (0, o.jsx)("div", {
    "data-slot": "carousel-visual",
    className: m("min-w-0 overflow-hidden rounded-xl", r),
    ...n,
    children: e.media
  }) : e?.imageSrc ? /* @__PURE__ */ (0, o.jsx)("div", {
    "data-slot": "carousel-visual",
    className: m("min-w-0 overflow-hidden rounded-xl bg-muted", r),
    ...n,
    children: /* @__PURE__ */ (0, o.jsx)("img", {
      src: e.imageSrc,
      alt: e.imageAlt ?? "",
      className: "size-full object-cover",
      loading: "lazy"
    })
  }) : /* @__PURE__ */ (0, o.jsx)("div", {
    "data-slot": "carousel-visual",
    className: m("flex min-w-0 items-center justify-center rounded-xl px-3 py-10 text-center font-semibold transition-[box-shadow,transform] duration-200 ease-smooth hover:shadow-md motion-reduce:transition-none", t === "primary" ? "bg-primary text-primary-foreground text-xl leading-7" : "border border-border bg-accent text-accent-foreground text-lg leading-7", r),
    ...n,
    children: /* @__PURE__ */ (0, o.jsx)("span", {
      className: "break-words",
      children: e?.mediaLabel ?? "Media preview"
    })
  });
}
k.displayName = "CarouselVisual";
function Oe(e, t) {
  return e && e.length > 0 ? e : t ? [{
    id: "custom-slide",
    content: t
  }] : K;
}
var U = l.forwardRef(({ className: e, items: t, children: r, value: n, defaultValue: f = 0, onValueChange: T, orientation: s = "horizontal", navigationStyle: x = "dot", navigationPosition: H = "center", contentLayout: b = "single", showSummary: S = !0, showArrows: G, loop: p = !1, ariaLabel: v = "Carousel", "aria-describedby": w, onKeyDown: M, tabIndex: R, ...y }, V) => {
  const z = l.useId(), _ = Oe(t, r), c = _.length, C = l.useRef(null), P = l.useRef(!1), [h, W] = l.useState(!1), [ae, N] = Ne({
    value: n,
    defaultValue: f,
    onChange: T
  }), u = B(ae, c), d = _[u] ?? K[0], oe = _[q(u, c, !0)] ?? d, $ = G ?? (b === "side-by-side" || b === "image-text" || x === "mixed" || x === "arrows-only"), L = l.useCallback((a) => {
    N(B(a, c));
  }, [c, N]), j = l.useCallback(() => {
    N(ke(u, c, p));
  }, [
    c,
    u,
    p,
    N
  ]), D = l.useCallback(() => {
    N(q(u, c, p));
  }, [
    c,
    u,
    p,
    N
  ]), ne = (a) => {
    if (M?.(a), a.defaultPrevented || Z(a.target, a.currentTarget)) return;
    const i = s === "vertical" ? ["ArrowUp"] : ["ArrowLeft"], g = s === "vertical" ? ["ArrowDown"] : ["ArrowRight"];
    i.includes(a.key) ? (a.preventDefault(), j()) : g.includes(a.key) ? (a.preventDefault(), D()) : a.key === "Home" ? (a.preventDefault(), L(0)) : a.key === "End" && (a.preventDefault(), L(c - 1));
  }, I = l.useCallback(() => {
    C.current = null, W(!1);
  }, []), se = l.useCallback((a) => {
    c <= 1 || a.pointerType === "mouse" && a.button !== 0 || Z(a.target, a.currentTarget) || (C.current = {
      pointerId: a.pointerId,
      startX: a.clientX,
      startY: a.clientY,
      isDragging: !1
    }, a.currentTarget.setPointerCapture?.(a.pointerId));
  }, [c]), ie = l.useCallback((a) => {
    const i = C.current;
    if (!i || i.pointerId !== a.pointerId) return;
    const g = Math.abs(J(s, i, a)), X = Math.abs(Q(s, i, a));
    !i.isDragging && g >= Ae && g > X && (i.isDragging = !0, W(!0)), i.isDragging && a.preventDefault();
  }, [s]), le = l.useCallback((a) => {
    const i = C.current;
    if (!i || i.pointerId !== a.pointerId) return;
    const g = J(s, i, a), X = Math.abs(Q(s, i, a)), fe = i.isDragging, pe = Re(a.currentTarget, s);
    a.currentTarget.hasPointerCapture?.(a.pointerId) && a.currentTarget.releasePointerCapture?.(a.pointerId), I(), fe && (a.preventDefault(), P.current = !0, !(Math.abs(g) < pe || Math.abs(g) <= X) && (g < 0 ? D() : j()));
  }, [
    D,
    j,
    s,
    I
  ]), ce = l.useCallback((a) => {
    const i = C.current;
    !i || i.pointerId !== a.pointerId || (a.currentTarget.hasPointerCapture?.(a.pointerId) && a.currentTarget.releasePointerCapture?.(a.pointerId), I());
  }, [I]), de = (a) => {
    P.current && (P.current = !1, a.preventDefault(), a.stopPropagation());
  }, ue = [w, z].filter(Boolean).join(" "), me = () => d.content ? /* @__PURE__ */ (0, o.jsx)("div", {
    "data-slot": "carousel-slide",
    className: "w-full animate-in fade-in-0 zoom-in-95 duration-200 motion-reduce:animate-none",
    children: d.content
  }, d.id ?? u) : b === "side-by-side" ? /* @__PURE__ */ (0, o.jsxs)("div", {
    "data-slot": "carousel-slide",
    className: "flex min-h-[220px] min-w-0 flex-1 flex-col items-stretch gap-4 animate-in fade-in-0 duration-200 motion-reduce:animate-none @[420px]:h-[220px] @[420px]:flex-row @[420px]:items-center @[420px]:gap-5",
    children: [/* @__PURE__ */ (0, o.jsx)(k, {
      item: d,
      prominence: "primary",
      className: "min-h-[180px] w-full flex-1 @[420px]:h-full @[420px]:min-h-0 @[420px]:flex-[2_0_0]"
    }), /* @__PURE__ */ (0, o.jsx)(k, {
      item: oe,
      prominence: "secondary",
      className: "min-h-[140px] w-full flex-1 @[420px]:h-[180px] @[420px]:min-h-0 @[420px]:flex-[1_0_0]"
    })]
  }, d.id ?? u) : b === "image-text" ? /* @__PURE__ */ (0, o.jsxs)("div", {
    "data-slot": "carousel-slide",
    className: "flex w-full animate-in fade-in-0 zoom-in-95 flex-col items-start overflow-hidden rounded-xl border border-border duration-200 motion-reduce:animate-none",
    children: [/* @__PURE__ */ (0, o.jsx)(k, {
      item: d,
      prominence: "primary",
      className: "h-[200px] w-full rounded-none"
    }), /* @__PURE__ */ (0, o.jsxs)("div", {
      "data-slot": "carousel-slide-content",
      className: "flex w-full flex-col gap-2 bg-card px-3 py-2.5",
      children: [/* @__PURE__ */ (0, o.jsx)("h3", {
        className: "break-words text-base font-semibold leading-6 text-foreground",
        children: d.title ?? "About this"
      }), d.description && /* @__PURE__ */ (0, o.jsx)("p", {
        className: "break-words text-sm leading-5 text-muted-foreground",
        children: d.description
      })]
    })]
  }, d.id ?? u) : /* @__PURE__ */ (0, o.jsx)(k, {
    item: d,
    prominence: "primary",
    className: "h-[202px] w-full animate-in fade-in-0 zoom-in-95 duration-200 motion-reduce:animate-none"
  }, d.id ?? u);
  return /* @__PURE__ */ (0, o.jsxs)("section", {
    ref: V,
    "data-slot": "carousel",
    "aria-roledescription": "carousel",
    "aria-label": v,
    "aria-describedby": ue,
    "aria-keyshortcuts": s === "vertical" ? "ArrowUp ArrowDown Home End" : "ArrowLeft ArrowRight Home End",
    onKeyDown: ne,
    tabIndex: R ?? 0,
    className: m("@container flex w-full max-w-[528px] flex-col items-center justify-center gap-6 overflow-hidden rounded-xl bg-card p-6 text-card-foreground outline-none ring-foreground/10 transition-shadow duration-200 ease-smooth focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none", e),
    ...y,
    children: [
      /* @__PURE__ */ (0, o.jsx)("div", {
        id: z,
        className: "sr-only",
        children: "Use arrow keys to move between slides. Use Home and End to jump to the first or last slide."
      }),
      x !== "text" && /* @__PURE__ */ (0, o.jsxs)("div", {
        className: "sr-only",
        "aria-live": "polite",
        "aria-atomic": "true",
        children: [
          "Slide ",
          u + 1,
          " of ",
          c
        ]
      }),
      /* @__PURE__ */ (0, o.jsxs)("div", {
        "data-slot": "carousel-content",
        className: m("flex w-full min-w-0 items-center justify-center gap-6", s === "vertical" && "items-stretch"),
        children: [
          $ && /* @__PURE__ */ (0, o.jsx)(E, {
            direction: "previous",
            orientation: s,
            disabled: !p && u <= 0,
            onClick: j
          }),
          /* @__PURE__ */ (0, o.jsx)("div", {
            "data-slot": "carousel-drag-area",
            "data-dragging": h ? "true" : void 0,
            onPointerDown: se,
            onPointerMove: ie,
            onPointerUp: le,
            onPointerCancel: ce,
            onLostPointerCapture: I,
            onClickCapture: de,
            className: m("min-w-0 flex-1 cursor-grab touch-pan-y active:cursor-grabbing data-[dragging=true]:cursor-grabbing data-[dragging=true]:select-none", s === "vertical" && "touch-pan-x"),
            children: me()
          }),
          s === "vertical" && x === "dot" ? /* @__PURE__ */ (0, o.jsx)(O, {
            className: "w-auto shrink-0",
            count: c,
            current: u,
            orientation: "vertical",
            navigationStyle: "dot",
            loop: p,
            onPrevious: j,
            onNext: D,
            onSlideChange: L
          }) : null,
          $ && /* @__PURE__ */ (0, o.jsx)(E, {
            direction: "next",
            orientation: s,
            disabled: !p && u >= c - 1,
            onClick: D
          })
        ]
      }),
      s !== "vertical" && /* @__PURE__ */ (0, o.jsx)(O, {
        count: c,
        current: u,
        orientation: "horizontal",
        navigationStyle: x,
        position: H,
        loop: p,
        onPrevious: j,
        onNext: D,
        onSlideChange: L
      }),
      S && /* @__PURE__ */ (0, o.jsxs)("div", {
        "data-slot": "carousel-summary",
        className: "flex w-full flex-col items-start gap-2 text-start",
        children: [/* @__PURE__ */ (0, o.jsx)("h3", {
          className: "break-words text-lg font-semibold leading-7 text-foreground",
          children: d.title ?? "Workspace overview"
        }), d.description && /* @__PURE__ */ (0, o.jsx)("p", {
          className: "break-words text-sm leading-5 text-muted-foreground",
          children: d.description
        })]
      })
    ]
  });
});
U.displayName = "Carousel";
var He = Object.assign(U, {
  Root: U,
  Nav: O,
  Visual: k
}), Se = xe();
function Ge(e) {
  return { onValueChange: (t) => {
    e.dispatchEvent(new CustomEvent("value-change", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function Ve(e) {
  const { _hostElement: t, ...r } = e, n = l.useMemo(() => t ? Ge(t) : {}, [t]);
  return l.createElement(He, {
    ...r,
    ...n
  });
}
var A = {
  items: "json",
  value: "number",
  defaultValue: "number",
  orientation: "string",
  navigationStyle: "string",
  navigationPosition: "string",
  contentLayout: "string",
  showSummary: "boolean",
  showArrows: "boolean",
  loop: "boolean",
  ariaLabel: "string"
}, re = class extends HTMLElement {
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
    for (const r of Array.from(this.childNodes))
      r.nodeType === Node.TEXT_NODE && !r.textContent?.trim() || e.push(r);
    const t = document.createElement("div");
    for (t.style.display = "contents", this._childrenContainer = document.createElement("div"), this._childrenContainer.style.display = "contents", e.forEach((r) => this._childrenContainer.appendChild(r)); this.firstChild; ) this.removeChild(this.firstChild);
    this.appendChild(t), this._root = (0, Se.createRoot)(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(A).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = A[e] || "string";
    this._props[e] = _e(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = A[e] || "string";
    return F(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [r, n] of Object.entries(A)) if (r in this._props) e[r] = this._props[r];
    else {
      const f = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = F(this.getAttribute(f), n);
    }
    const t = l.createElement(Ve, {
      ...e,
      _hostElement: this
    }, l.createElement("span", {
      ref: (r) => {
        r && this._childrenContainer && r.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(t);
  }
};
for (const e of Object.keys(A)) Object.defineProperty(re.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-carousel") && customElements.define("hf-carousel", re);
export {
  re as CarouselWC,
  re as default
};

//# sourceMappingURL=hf-carousel.js.map