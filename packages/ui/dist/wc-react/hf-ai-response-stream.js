import { c as w, f as k, s as x } from "./_shared.js";
import { t as b } from "./proxy.js";
import { t as A } from "./AnimatePresence.js";
import * as u from "react";
import C from "react";
import { createRoot as R } from "react-dom/client";
import { Fragment as P, jsx as d, jsxs as T } from "react/jsx-runtime";
function j(e) {
  return {
    source: e,
    displayedText: "",
    isStreaming: !1,
    isComplete: !1
  };
}
function D({ textStream: e, speed: t = 50, onComplete: r }) {
  const [o, n] = u.useState(() => j(e)), l = u.useRef(0), i = u.useRef(""), c = u.useRef(r), f = o.source === e ? o : {
    source: e,
    displayedText: "",
    isStreaming: typeof e == "string" ? e.length > 0 : !0,
    isComplete: !1
  };
  u.useEffect(() => {
    c.current = r;
  }, [r]);
  const g = u.useMemo(() => 100 - (t - 1) / 99 * 95, [t]), I = u.useCallback(() => {
    n({
      source: e,
      displayedText: "",
      isStreaming: !1,
      isComplete: !1
    }), l.current = 0, i.current = "";
  }, [e]);
  return u.useEffect(() => {
    const s = e;
    if (typeof s == "string") {
      if (i.current = s, l.current = 0, n({
        source: s,
        displayedText: "",
        isStreaming: s.length > 0,
        isComplete: s.length === 0
      }), s.length === 0) {
        c.current?.();
        return;
      }
      const p = Math.max(1, Math.ceil(s.length / 500)), a = setInterval(() => {
        if (l.current < i.current.length) {
          const h = Math.min(l.current + p, i.current.length), v = i.current.slice(l.current, h);
          n((m) => m.source === s ? {
            ...m,
            displayedText: m.displayedText + v
          } : m), l.current = h, h >= i.current.length && (clearInterval(a), n((m) => m.source === s ? {
            ...m,
            isStreaming: !1,
            isComplete: !0
          } : m), c.current?.());
        } else
          clearInterval(a), n((h) => h.source === s ? {
            ...h,
            isStreaming: !1,
            isComplete: !0
          } : h), c.current?.();
      }, g);
      return () => clearInterval(a);
    }
    let _ = !1;
    return i.current = "", l.current = 0, n({
      source: s,
      displayedText: "",
      isStreaming: !0,
      isComplete: !1
    }), (async () => {
      try {
        for await (const p of s) {
          if (_) break;
          i.current += p, n((a) => a.source === s ? {
            ...a,
            displayedText: i.current
          } : a);
        }
        _ || (n((p) => p.source === s ? {
          ...p,
          isStreaming: !1,
          isComplete: !0
        } : p), c.current?.());
      } catch (p) {
        console.error("Stream error:", p), n((a) => a.source === s ? {
          ...a,
          isStreaming: !1
        } : a);
      }
    })(), () => {
      _ = !0;
    };
  }, [e, g]), {
    displayedText: f.displayedText,
    isStreaming: f.isStreaming,
    isComplete: f.isComplete,
    reset: I
  };
}
function O({ text: e, className: t }) {
  return /* @__PURE__ */ T("span", {
    className: t,
    children: [e, /* @__PURE__ */ d(b.span, {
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
O.displayName = "TypewriterText";
function N({ text: e, className: t }) {
  return /* @__PURE__ */ d("span", {
    className: t,
    children: /* @__PURE__ */ d(A, {
      mode: "popLayout",
      children: e.split(" ").map((r, o) => /* @__PURE__ */ d(b.span, {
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
N.displayName = "FadeText";
function S({ textStream: e, mode: t = "typewriter", speed: r = 50, onComplete: o, showCursor: n = !0, className: l }) {
  const { displayedText: i, isStreaming: c, isComplete: f } = D({
    textStream: e,
    speed: r,
    onComplete: o
  }), g = n && c && t === "typewriter";
  return /* @__PURE__ */ T("div", {
    "data-slot": "ai-response-stream",
    role: "status",
    "aria-live": "polite",
    "aria-busy": c,
    className: k("text-base text-foreground", l),
    children: [t === "typewriter" ? /* @__PURE__ */ T(P, { children: [/* @__PURE__ */ d("span", { children: i }), g && /* @__PURE__ */ d(b.span, {
      className: "inline-block w-0.5 h-[1em] bg-muted-foreground ms-0.5 align-text-bottom motion-reduce:animate-none motion-reduce:opacity-100",
      animate: { opacity: [1, 0] },
      transition: {
        duration: 0.5,
        repeat: Number.POSITIVE_INFINITY
      },
      "aria-hidden": "true"
    })] }) : /* @__PURE__ */ d(N, { text: i }), f && !c && /* @__PURE__ */ d("span", {
      className: "sr-only",
      children: "Streaming complete"
    })]
  });
}
S.displayName = "AIResponseStream";
function $(e) {
  return { onComplete: (t) => {
    e.dispatchEvent(new CustomEvent("complete", {
      detail: t,
      bubbles: !0,
      composed: !0
    }));
  } };
}
function F(e) {
  const { _hostElement: t, ...r } = e, o = C.useMemo(() => t ? $(t) : {}, [t]);
  return C.createElement(S, {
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
}, E = class extends HTMLElement {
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
    this.appendChild(t), this._root = R(t), this._render();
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
    this._props[e] = w(t, r), this._render();
  }
  _getProp(e) {
    if (e in this._props) return this._props[e];
    const t = e.replace(/([A-Z])/g, "-$1").toLowerCase(), r = y[e] || "string";
    return x(this.getAttribute(t), r);
  }
  _render() {
    if (!this._root) return;
    const e = {};
    for (const [r, o] of Object.entries(y)) if (r in this._props) e[r] = this._props[r];
    else {
      const n = r.replace(/([A-Z])/g, "-$1").toLowerCase();
      e[r] = x(this.getAttribute(n), o);
    }
    const t = C.createElement(F, {
      ...e,
      _hostElement: this
    });
    this._root.render(t);
  }
};
for (const e of Object.keys(y)) Object.defineProperty(E.prototype, e, {
  get() {
    return this._getProp(e);
  },
  set(t) {
    this._setProp(e, t);
  },
  enumerable: !0,
  configurable: !0
});
typeof customElements < "u" && !customElements.get("hf-ai-response-stream") && customElements.define("hf-ai-response-stream", E);
export {
  E as AIResponseStreamWC,
  E as default
};

//# sourceMappingURL=hf-ai-response-stream.js.map