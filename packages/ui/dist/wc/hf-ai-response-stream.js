import { a as v } from "./rolldown-runtime.js";
import { i as I, n as j, t as w } from "./vendor/react.js";
import { n as k } from "./utils.js";
import { c as A, s as C } from "./_shared.js";
import { t as x } from "./proxy.js";
import { t as R } from "./AnimatePresence.js";
var c = /* @__PURE__ */ v(I(), 1), a = w();
function P(e) {
  return {
    source: e,
    displayedText: "",
    isStreaming: !1,
    isComplete: !1
  };
}
function D({ textStream: e, speed: t = 50, onComplete: r }) {
  const [o, n] = c.useState(() => P(e)), p = c.useRef(0), i = c.useRef(""), u = c.useRef(r), f = o.source === e ? o : {
    source: e,
    displayedText: "",
    isStreaming: typeof e == "string" ? e.length > 0 : !0,
    isComplete: !1
  };
  c.useEffect(() => {
    u.current = r;
  }, [r]);
  const g = c.useMemo(() => 100 - (t - 1) / 99 * 95, [t]), N = c.useCallback(() => {
    n({
      source: e,
      displayedText: "",
      isStreaming: !1,
      isComplete: !1
    }), p.current = 0, i.current = "";
  }, [e]);
  return c.useEffect(() => {
    const s = e;
    if (typeof s == "string") {
      if (i.current = s, p.current = 0, n({
        source: s,
        displayedText: "",
        isStreaming: s.length > 0,
        isComplete: s.length === 0
      }), s.length === 0) {
        u.current?.();
        return;
      }
      const m = Math.max(1, Math.ceil(s.length / 500)), l = setInterval(() => {
        if (p.current < i.current.length) {
          const h = Math.min(p.current + m, i.current.length), E = i.current.slice(p.current, h);
          n((d) => d.source === s ? {
            ...d,
            displayedText: d.displayedText + E
          } : d), p.current = h, h >= i.current.length && (clearInterval(l), n((d) => d.source === s ? {
            ...d,
            isStreaming: !1,
            isComplete: !0
          } : d), u.current?.());
        } else
          clearInterval(l), n((h) => h.source === s ? {
            ...h,
            isStreaming: !1,
            isComplete: !0
          } : h), u.current?.();
      }, g);
      return () => clearInterval(l);
    }
    let _ = !1;
    return i.current = "", p.current = 0, n({
      source: s,
      displayedText: "",
      isStreaming: !0,
      isComplete: !1
    }), (async () => {
      try {
        for await (const m of s) {
          if (_) break;
          i.current += m, n((l) => l.source === s ? {
            ...l,
            displayedText: i.current
          } : l);
        }
        _ || (n((m) => m.source === s ? {
          ...m,
          isStreaming: !1,
          isComplete: !0
        } : m), u.current?.());
      } catch (m) {
        console.error("Stream error:", m), n((l) => l.source === s ? {
          ...l,
          isStreaming: !1
        } : l);
      }
    })(), () => {
      _ = !0;
    };
  }, [e, g]), {
    displayedText: f.displayedText,
    isStreaming: f.isStreaming,
    isComplete: f.isComplete,
    reset: N
  };
}
function M({ text: e, className: t }) {
  return /* @__PURE__ */ (0, a.jsxs)("span", {
    className: t,
    children: [e, /* @__PURE__ */ (0, a.jsx)(x.span, {
      className: "inline-block w-0.5 h-[1em] bg-muted ms-0.5 align-text-bottom motion-reduce:animate-none motion-reduce:opacity-100",
      animate: { opacity: [1, 0] },
      transition: {
        duration: 0.5,
        repeat: Number.POSITIVE_INFINITY
      },
      "aria-hidden": "true"
    })]
  });
}
M.displayName = "TypewriterText";
function T({ text: e, className: t }) {
  return /* @__PURE__ */ (0, a.jsx)("span", {
    className: t,
    children: /* @__PURE__ */ (0, a.jsx)(R, {
      mode: "popLayout",
      children: e.split(" ").map((r, o) => /* @__PURE__ */ (0, a.jsx)(x.span, {
        initial: {
          opacity: 0,
          y: 5
        },
        animate: {
          opacity: 1,
          y: 0
        },
        transition: {
          duration: 0.2,
          delay: o * 0.05
        },
        className: "inline-block me-1 motion-reduce:!opacity-100 motion-reduce:!transform-none",
        children: r
      }, `${o}-${r}`))
    })
  });
}
T.displayName = "FadeText";
function b({ textStream: e, mode: t = "typewriter", speed: r = 50, onComplete: o, showCursor: n = !0, className: p }) {
  const { displayedText: i, isStreaming: u, isComplete: f } = D({
    textStream: e,
    speed: r,
    onComplete: o
  }), g = n && u && t === "typewriter";
  return /* @__PURE__ */ (0, a.jsxs)("div", {
    "data-slot": "ai-response-stream",
    role: "status",
    "aria-live": "polite",
    "aria-busy": u,
    className: k("text-base text-foreground", p),
    children: [t === "typewriter" ? /* @__PURE__ */ (0, a.jsxs)(a.Fragment, { children: [/* @__PURE__ */ (0, a.jsx)("span", { children: i }), g && /* @__PURE__ */ (0, a.jsx)(x.span, {
      className: "inline-block w-0.5 h-[1em] bg-muted-foreground ms-0.5 align-text-bottom motion-reduce:animate-none motion-reduce:opacity-100",
      animate: { opacity: [1, 0] },
      transition: {
        duration: 0.5,
        repeat: Number.POSITIVE_INFINITY
      },
      "aria-hidden": "true"
    })] }) : /* @__PURE__ */ (0, a.jsx)(T, { text: i }), f && !u && /* @__PURE__ */ (0, a.jsx)("span", {
      className: "sr-only",
      children: "Streaming complete"
    })]
  });
}
b.displayName = "AIResponseStream";
var O = j();
function z(e) {
  return { onComplete: (t) => {
    e.dispatchEvent(new CustomEvent("complete", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function F(e) {
  const { _hostElement: t, ...r } = e, o = c.useMemo(() => t ? z(t) : {}, [t]);
  return c.createElement(b, {
    ...r,
    ...o
  });
}
var y = {
  textStream: "json",
  mode: "string",
  speed: "number",
  showCursor: "boolean",
  className: "string"
}, S = class extends HTMLElement {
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
    this.appendChild(t), this._root = (0, O.createRoot)(t), this._render();
  }
  disconnectedCallback() {
    this._root?.unmount(), this._root = null;
  }
  attributeChangedCallback(e, t, r) {
    this._render();
  }
  static get observedAttributes() {
    return Object.keys(y).map((e) => e.replace(/([A-Z])/g, "-$1").toLowerCase());
  }
  _setProp(e, t) {
    const r = y[e] || "string";
    this._props[e] = A(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = y[e] || "string";
    return C(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [r, o] of Object.entries(y)) if (r in this._props) e[r] = this._props[r];
    else {
      const n = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = C(this.getAttribute(n), o);
    }
    const t = c.createElement(F, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(y)) Object.defineProperty(S.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-response-stream") && customElements.define("hf-ai-response-stream", S);
export {
  S as AIResponseStreamWC,
  S as default
};

//# sourceMappingURL=hf-ai-response-stream.js.map