import { t as be } from "./chevron-down.js";
import { t as xe } from "./chevron-left.js";
import { t as we } from "./chevron-right.js";
import { t as ve } from "./chevron-up.js";
import { t as K } from "./Button.js";
import { c as Ce, f as u, s as q } from "./_shared.js";
import { t as ye } from "./use-controllable-state.js";
import * as f from "react";
import H from "react";
import { createRoot as Ne } from "react-dom/client";
import { jsx as a, jsxs as h } from "react/jsx-runtime";
var W = [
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
function _e(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.floor(e) : t;
}
function De(e) {
  return Math.max(0, _e(e, W.length));
}
function Y(e, t) {
  return t <= 0 ? 0 : Math.min(t - 1, Math.max(0, Math.floor(e)));
}
function J(e, t, r) {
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
].join(","), Ae = 8, Ee = 32, Te = 72, Re = 0.16;
function Q(e, t) {
  const r = t.ownerDocument.defaultView;
  if (!r || !(e instanceof r.Element) || e === t) return !1;
  const n = e.closest(Ie);
  return !!(n && t.contains(n));
}
function ee(e, t, r) {
  return e === "vertical" ? r.clientY - t.startY : r.clientX - t.startX;
}
function te(e, t, r) {
  return e === "vertical" ? r.clientX - t.startX : r.clientY - t.startY;
}
function Me(e, t) {
  const r = e.getBoundingClientRect(), n = t === "vertical" ? r.height : r.width;
  return Math.max(Ee, Math.min(Te, n * Re));
}
function R({ direction: e, orientation: t, disabled: r, onClick: n }) {
  const m = t === "vertical" ? e === "previous" ? ve : be : e === "previous" ? xe : we;
  return /* @__PURE__ */ a(K, {
    type: "button",
    appearance: "outline",
    variant: "secondary",
    size: "icon-sm",
    shape: "round",
    iconOnly: !0,
    disabled: r,
    "aria-label": e === "previous" ? "Go to previous slide" : "Go to next slide",
    onClick: n,
    className: u(Pe, "bg-card/90 shadow-none transition-[color,background-color,border-color,box-shadow,transform] duration-200 ease-smooth hover:bg-muted/70 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"),
    children: /* @__PURE__ */ a(m, { className: u("size-4", t === "horizontal" && "rtl:rotate-180") })
  });
}
R.displayName = "CarouselArrowButton";
function re({ index: e, current: t, onClick: r }) {
  const n = e === t;
  return /* @__PURE__ */ a(K, {
    type: "button",
    appearance: "ghost",
    variant: "secondary",
    size: "icon-xs",
    shape: "round",
    iconOnly: !0,
    "aria-current": n ? "true" : void 0,
    "aria-label": `Go to slide ${e + 1}`,
    onClick: () => r?.(e),
    className: u("group/dot flex size-5 items-center justify-center rounded-full outline-none transition-transform duration-200 ease-smooth focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none", r && "cursor-pointer active:scale-90 motion-reduce:active:scale-100", !r && "cursor-default"),
    children: /* @__PURE__ */ a("span", {
      "aria-hidden": "true",
      className: u("h-1.5 rounded-full transition-[background-color,opacity,transform] duration-200 ease-smooth motion-reduce:transition-none", n ? "w-4 bg-primary opacity-100" : "w-1.5 bg-opacity-black-12 opacity-80 group-hover/dot:bg-foreground/25")
    })
  });
}
re.displayName = "CarouselDot";
function oe({ page: e, isActive: t, onClick: r }) {
  return /* @__PURE__ */ a(K, {
    type: "button",
    appearance: t ? "solid" : "ghost",
    variant: t ? "primary" : "secondary",
    size: "icon-sm",
    shape: "round",
    "aria-current": t ? "page" : void 0,
    "aria-label": `Go to slide ${e}`,
    onClick: r,
    className: u("text-sm font-medium shadow-none transition-[color,background-color,box-shadow,transform] duration-200 ease-smooth active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100", t && "shadow-xs"),
    children: e
  });
}
oe.displayName = "CarouselPageButton";
var je = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end"
}, ze = {
  left: "items-start",
  center: "items-center",
  right: "items-end"
}, S = f.forwardRef(({ className: e, count: t, current: r = 0, orientation: n = "horizontal", navigationStyle: m = "dot", position: M = "left", loop: i = !1, onPrevious: x, onNext: G, onSlideChange: w, "aria-label": V = "Carousel navigation", ...X }, p) => {
  const v = De(t), C = Y(r, v), j = i || C > 0, z = i || C < v - 1, N = n === "vertical", B = m === "dot" || m === "mixed", L = m === "number", _ = m === "mixed" || m === "number" || m === "arrows-only", l = () => {
    j && x?.();
  }, y = () => {
    z && G?.();
  };
  return /* @__PURE__ */ a("nav", {
    ref: p,
    "data-slot": "carousel-nav",
    "data-orientation": n,
    "data-navigation-style": m,
    "aria-label": V,
    className: u("flex w-full", N ? "w-auto flex-col items-center justify-center gap-2" : ["flex-col", ze[M]], e),
    ...X,
    children: m === "text" ? /* @__PURE__ */ h("div", {
      "data-slot": "carousel-nav-status",
      "aria-live": "polite",
      className: "text-xs font-medium leading-4 text-secondary-foreground",
      children: [
        "Slide ",
        C + 1,
        " of ",
        v
      ]
    }) : /* @__PURE__ */ h("div", {
      "data-slot": "carousel-nav-controls",
      className: u("flex items-center gap-1", N ? "flex-col" : ["w-full", je[M]]),
      children: [
        _ && /* @__PURE__ */ a(R, {
          direction: "previous",
          orientation: n,
          disabled: !j,
          onClick: l
        }),
        B && /* @__PURE__ */ h("fieldset", {
          className: u("m-0 flex items-center gap-1 border-0 p-0", N ? "flex-col" : void 0),
          children: [/* @__PURE__ */ a("legend", {
            className: "sr-only",
            children: "Carousel slides"
          }), Array.from({ length: v }, (A, g) => /* @__PURE__ */ a(re, {
            index: g,
            current: C,
            onClick: w
          }, g))]
        }),
        L && /* @__PURE__ */ a("div", {
          "data-slot": "carousel-nav-pages",
          className: u("flex items-center gap-1", N ? "flex-col" : void 0),
          children: Array.from({ length: v }, (A, g) => /* @__PURE__ */ a(oe, {
            page: g + 1,
            isActive: g === C,
            onClick: () => w?.(g)
          }, g))
        }),
        _ && /* @__PURE__ */ a(R, {
          direction: "next",
          orientation: n,
          disabled: !z,
          onClick: y
        })
      ]
    })
  });
});
S.displayName = "CarouselNav";
function I({ item: e, prominence: t = "primary", className: r, ...n }) {
  return e?.media ? /* @__PURE__ */ a("div", {
    "data-slot": "carousel-visual",
    className: u("min-w-0 overflow-hidden rounded-xl", r),
    ...n,
    children: e.media
  }) : e?.imageSrc ? /* @__PURE__ */ a("div", {
    "data-slot": "carousel-visual",
    className: u("min-w-0 overflow-hidden rounded-xl bg-muted", r),
    ...n,
    children: /* @__PURE__ */ a("img", {
      src: e.imageSrc,
      alt: e.imageAlt ?? "",
      className: "size-full object-cover",
      loading: "lazy"
    })
  }) : /* @__PURE__ */ a("div", {
    "data-slot": "carousel-visual",
    className: u("flex min-w-0 items-center justify-center rounded-xl px-3 py-10 text-center font-semibold transition-[box-shadow,transform] duration-200 ease-smooth hover:shadow-md motion-reduce:transition-none", t === "primary" ? "bg-primary text-primary-foreground text-xl leading-7" : "border border-border bg-accent text-accent-foreground text-lg leading-7", r),
    ...n,
    children: /* @__PURE__ */ a("span", {
      className: "break-words",
      children: e?.mediaLabel ?? "Media preview"
    })
  });
}
I.displayName = "CarouselVisual";
function Le(e, t) {
  return e && e.length > 0 ? e : t ? [{
    id: "custom-slide",
    content: t
  }] : W;
}
var $ = f.forwardRef(({ className: e, items: t, children: r, value: n, defaultValue: m = 0, onValueChange: M, orientation: i = "horizontal", navigationStyle: x = "dot", navigationPosition: G = "center", contentLayout: w = "single", showSummary: V = !0, showArrows: X, loop: p = !1, ariaLabel: v = "Carousel", "aria-describedby": C, onKeyDown: j, tabIndex: z, ...N }, B) => {
  const L = f.useId(), _ = Le(t, r), l = _.length, y = f.useRef(null), A = f.useRef(!1), [g, F] = f.useState(!1), [ne, D] = ye({
    value: n,
    defaultValue: m,
    onChange: M
  }), d = Y(ne, l), c = _[d] ?? W[0], ie = _[J(d, l, !0)] ?? c, Z = X ?? (w === "side-by-side" || w === "image-text" || x === "mixed" || x === "arrows-only"), O = f.useCallback((o) => {
    D(Y(o, l));
  }, [l, D]), k = f.useCallback(() => {
    D(ke(d, l, p));
  }, [
    l,
    d,
    p,
    D
  ]), P = f.useCallback(() => {
    D(J(d, l, p));
  }, [
    l,
    d,
    p,
    D
  ]), se = (o) => {
    if (j?.(o), o.defaultPrevented || Q(o.target, o.currentTarget)) return;
    const s = i === "vertical" ? ["ArrowUp"] : ["ArrowLeft"], b = i === "vertical" ? ["ArrowDown"] : ["ArrowRight"];
    s.includes(o.key) ? (o.preventDefault(), k()) : b.includes(o.key) ? (o.preventDefault(), P()) : o.key === "Home" ? (o.preventDefault(), O(0)) : o.key === "End" && (o.preventDefault(), O(l - 1));
  }, E = f.useCallback(() => {
    y.current = null, F(!1);
  }, []), le = f.useCallback((o) => {
    l <= 1 || o.pointerType === "mouse" && o.button !== 0 || Q(o.target, o.currentTarget) || (y.current = {
      pointerId: o.pointerId,
      startX: o.clientX,
      startY: o.clientY,
      isDragging: !1
    }, o.currentTarget.setPointerCapture?.(o.pointerId));
  }, [l]), ce = f.useCallback((o) => {
    const s = y.current;
    if (!s || s.pointerId !== o.pointerId) return;
    const b = Math.abs(ee(i, s, o)), U = Math.abs(te(i, s, o));
    !s.isDragging && b >= Ae && b > U && (s.isDragging = !0, F(!0)), s.isDragging && o.preventDefault();
  }, [i]), de = f.useCallback((o) => {
    const s = y.current;
    if (!s || s.pointerId !== o.pointerId) return;
    const b = ee(i, s, o), U = Math.abs(te(i, s, o)), he = s.isDragging, ge = Me(o.currentTarget, i);
    o.currentTarget.hasPointerCapture?.(o.pointerId) && o.currentTarget.releasePointerCapture?.(o.pointerId), E(), he && (o.preventDefault(), A.current = !0, !(Math.abs(b) < ge || Math.abs(b) <= U) && (b < 0 ? P() : k()));
  }, [
    P,
    k,
    i,
    E
  ]), ue = f.useCallback((o) => {
    const s = y.current;
    !s || s.pointerId !== o.pointerId || (o.currentTarget.hasPointerCapture?.(o.pointerId) && o.currentTarget.releasePointerCapture?.(o.pointerId), E());
  }, [E]), me = (o) => {
    A.current && (A.current = !1, o.preventDefault(), o.stopPropagation());
  }, fe = [C, L].filter(Boolean).join(" "), pe = () => c.content ? /* @__PURE__ */ a("div", {
    "data-slot": "carousel-slide",
    className: "w-full animate-in fade-in-0 zoom-in-95 duration-200 motion-reduce:animate-none",
    children: c.content
  }, c.id ?? d) : w === "side-by-side" ? /* @__PURE__ */ h("div", {
    "data-slot": "carousel-slide",
    className: "flex min-h-[220px] min-w-0 flex-1 flex-col items-stretch gap-4 animate-in fade-in-0 duration-200 motion-reduce:animate-none @[420px]:h-[220px] @[420px]:flex-row @[420px]:items-center @[420px]:gap-5",
    children: [/* @__PURE__ */ a(I, {
      item: c,
      prominence: "primary",
      className: "min-h-[180px] w-full flex-1 @[420px]:h-full @[420px]:min-h-0 @[420px]:flex-[2_0_0]"
    }), /* @__PURE__ */ a(I, {
      item: ie,
      prominence: "secondary",
      className: "min-h-[140px] w-full flex-1 @[420px]:h-[180px] @[420px]:min-h-0 @[420px]:flex-[1_0_0]"
    })]
  }, c.id ?? d) : w === "image-text" ? /* @__PURE__ */ h("div", {
    "data-slot": "carousel-slide",
    className: "flex w-full animate-in fade-in-0 zoom-in-95 flex-col items-start overflow-hidden rounded-xl border border-border duration-200 motion-reduce:animate-none",
    children: [/* @__PURE__ */ a(I, {
      item: c,
      prominence: "primary",
      className: "h-[200px] w-full rounded-none"
    }), /* @__PURE__ */ h("div", {
      "data-slot": "carousel-slide-content",
      className: "flex w-full flex-col gap-2 bg-card px-3 py-2.5",
      children: [/* @__PURE__ */ a("h3", {
        className: "break-words text-base font-semibold leading-6 text-foreground",
        children: c.title ?? "About this"
      }), c.description && /* @__PURE__ */ a("p", {
        className: "break-words text-sm leading-5 text-muted-foreground",
        children: c.description
      })]
    })]
  }, c.id ?? d) : /* @__PURE__ */ a(I, {
    item: c,
    prominence: "primary",
    className: "h-[202px] w-full animate-in fade-in-0 zoom-in-95 duration-200 motion-reduce:animate-none"
  }, c.id ?? d);
  return /* @__PURE__ */ h("section", {
    ref: B,
    "data-slot": "carousel",
    "aria-roledescription": "carousel",
    "aria-label": v,
    "aria-describedby": fe,
    "aria-keyshortcuts": i === "vertical" ? "ArrowUp ArrowDown Home End" : "ArrowLeft ArrowRight Home End",
    onKeyDown: se,
    tabIndex: z ?? 0,
    className: u("@container flex w-full max-w-[528px] flex-col items-center justify-center gap-6 overflow-hidden rounded-xl bg-card p-6 text-card-foreground outline-none ring-foreground/10 transition-shadow duration-200 ease-smooth focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none", e),
    ...N,
    children: [
      /* @__PURE__ */ a("div", {
        id: L,
        className: "sr-only",
        children: "Use arrow keys to move between slides. Use Home and End to jump to the first or last slide."
      }),
      x !== "text" && /* @__PURE__ */ h("div", {
        className: "sr-only",
        "aria-live": "polite",
        "aria-atomic": "true",
        children: [
          "Slide ",
          d + 1,
          " of ",
          l
        ]
      }),
      /* @__PURE__ */ h("div", {
        "data-slot": "carousel-content",
        className: u("flex w-full min-w-0 items-center justify-center gap-6", i === "vertical" && "items-stretch"),
        children: [
          Z && /* @__PURE__ */ a(R, {
            direction: "previous",
            orientation: i,
            disabled: !p && d <= 0,
            onClick: k
          }),
          /* @__PURE__ */ a("div", {
            "data-slot": "carousel-drag-area",
            "data-dragging": g ? "true" : void 0,
            onPointerDown: le,
            onPointerMove: ce,
            onPointerUp: de,
            onPointerCancel: ue,
            onLostPointerCapture: E,
            onClickCapture: me,
            className: u("min-w-0 flex-1 cursor-grab touch-pan-y active:cursor-grabbing data-[dragging=true]:cursor-grabbing data-[dragging=true]:select-none", i === "vertical" && "touch-pan-x"),
            children: pe()
          }),
          i === "vertical" && x === "dot" ? /* @__PURE__ */ a(S, {
            className: "w-auto shrink-0",
            count: l,
            current: d,
            orientation: "vertical",
            navigationStyle: "dot",
            loop: p,
            onPrevious: k,
            onNext: P,
            onSlideChange: O
          }) : null,
          Z && /* @__PURE__ */ a(R, {
            direction: "next",
            orientation: i,
            disabled: !p && d >= l - 1,
            onClick: P
          })
        ]
      }),
      i !== "vertical" && /* @__PURE__ */ a(S, {
        count: l,
        current: d,
        orientation: "horizontal",
        navigationStyle: x,
        position: G,
        loop: p,
        onPrevious: k,
        onNext: P,
        onSlideChange: O
      }),
      V && /* @__PURE__ */ h("div", {
        "data-slot": "carousel-summary",
        className: "flex w-full flex-col items-start gap-2 text-start",
        children: [/* @__PURE__ */ a("h3", {
          className: "break-words text-lg font-semibold leading-7 text-foreground",
          children: c.title ?? "Workspace overview"
        }), c.description && /* @__PURE__ */ a("p", {
          className: "break-words text-sm leading-5 text-muted-foreground",
          children: c.description
        })]
      })
    ]
  });
});
$.displayName = "Carousel";
var Oe = Object.assign($, {
  Root: $,
  Nav: S,
  Visual: I
});
function He(e) {
  return { onValueChange: (t) => {
    e.dispatchEvent(new CustomEvent("value-change", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function Se(e) {
  const { _hostElement: t, ...r } = e, n = H.useMemo(() => t ? He(t) : {}, [t]);
  return H.createElement(Oe, {
    ...r,
    ...n
  });
}
var T = {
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
}, ae = class extends HTMLElement {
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
    this.appendChild(t), this._root = Ne(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(T).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = T[e] || "string";
    this._props[e] = Ce(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = T[e] || "string";
    return q(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root || !this._childrenContainer) return;
    const e = {};
    for (const [r, n] of Object.entries(T)) if (r in this._props) e[r] = this._props[r];
    else {
      const m = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = q(this.getAttribute(m), n);
    }
    const t = H.createElement(Se, {
      ...e,
      _hostElement: this
    }, H.createElement("span", {
      ref: (r) => {
        r && this._childrenContainer && r.replaceWith(this._childrenContainer);
      },
      style: { display: "contents" }
    }));
    this._root.render(t);
  }
};
for (const e of Object.keys(T)) Object.defineProperty(ae.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-carousel") && customElements.define("hf-carousel", ae);
export {
  ae as CarouselWC,
  ae as default
};

//# sourceMappingURL=hf-carousel.js.map