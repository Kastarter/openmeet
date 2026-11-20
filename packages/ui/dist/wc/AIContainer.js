import { a as $ } from "./rolldown-runtime.js";
import { i as K, t as P } from "./vendor/react.js";
import { t as ee } from "./minimize-2.js";
import { n as m } from "./utils.js";
import { t as te } from "./create-safe-context.js";
import { t as z } from "./AIInput.js";
import { t as E } from "./AIMessage.js";
import { n as H, r as se, t as T } from "./AIScrollButton.js";
var o = /* @__PURE__ */ $(K(), 1), e = P(), q = {
  maskImage: "linear-gradient(to bottom, transparent 0%, black 10%, black 100%)",
  WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 10%, black 100%)"
}, [L, oe] = te("AIContainer");
function O(s, t) {
  const r = o.useRef(s);
  o.useEffect(() => {
    s !== void 0 && s !== r.current && t(), r.current = s;
  }, [s, t]);
}
function U(s) {
  return o.Children.toArray(s).length > 0;
}
function V({ children: s, className: t }) {
  return /* @__PURE__ */ (0, e.jsx)("div", {
    "data-slot": "ai-container-header",
    className: m("w-full max-w-[850px] px-4 pt-4", t),
    children: s
  });
}
V.displayName = "AIContainer.Header";
function W({ children: s, renderMessage: t, messages: r, emptyContent: n, showScrollButton: x = !0, autoScrollKey: a, showTopFade: p = !0, className: h }) {
  const { containerRef: v, anchorRef: b, isAtBottom: u, scrollToBottom: C, handleUserScroll: S, triggerAutoScroll: l, messages: w } = oe(), f = r ?? w, N = f.length > 0, M = U(s), i = M || N;
  return O(a, l), o.useEffect(() => {
    i && C("instant");
  }, [C, i]), /* @__PURE__ */ (0, e.jsx)("div", {
    className: m("flex-1 flex flex-col gap-2 items-center w-full max-w-[850px] py-2 overflow-hidden", h),
    children: /* @__PURE__ */ (0, e.jsxs)("div", {
      className: "relative flex-1 w-full overflow-hidden",
      style: p ? q : void 0,
      children: [/* @__PURE__ */ (0, e.jsx)("div", {
        ref: v,
        className: "absolute inset-0 overflow-y-auto px-4 pb-20 pt-4 scroll-smooth focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        role: "log",
        "aria-label": "Chat messages",
        onScroll: S,
        tabIndex: 0,
        children: i ? /* @__PURE__ */ (0, e.jsxs)("div", {
          className: "flex flex-col gap-8 justify-end min-h-full",
          children: [M ? s : f.map((g, I) => t ? t(g, I) : /* @__PURE__ */ (0, e.jsx)(E, { ...g }, g.id)), /* @__PURE__ */ (0, e.jsx)(T, { ref: b })]
        }) : n
      }), x && i && /* @__PURE__ */ (0, e.jsx)(H, {
        visible: !u,
        onClick: () => C("smooth"),
        position: "bottom-center",
        variant: "ghost",
        size: "sm",
        className: "absolute z-10"
      })]
    })
  });
}
W.displayName = "AIContainer.Messages";
function D({ children: s, className: t }) {
  return /* @__PURE__ */ (0, e.jsx)("div", {
    "data-slot": "ai-container-footer",
    className: m("w-full max-w-[850px] px-4", t),
    children: s
  });
}
D.displayName = "AIContainer.Footer";
function G({ before: s, after: t, children: r, inputProps: n, className: x }) {
  const a = o.useContext(L), p = o.useMemo(() => {
    if (!n || !a) return n;
    const b = n.onChange;
    return {
      ...n,
      onChange: (u) => {
        a.setInputHasText(u.trim().length > 0), b?.(u);
      }
    };
  }, [n, a]), h = () => a?.setInputIsFocused(!0), v = () => a?.setInputIsFocused(!1);
  return /* @__PURE__ */ (0, e.jsxs)("div", {
    className: m("w-full max-w-[850px] px-4 pb-4", x),
    onFocusCapture: h,
    onBlurCapture: v,
    children: [
      s,
      r ?? /* @__PURE__ */ (0, e.jsx)(z, { ...p }),
      t
    ]
  });
}
G.displayName = "AIContainer.Input";
function J({ children: s, messages: t = [], inputProps: r, showMinimize: n = !1, onMinimize: x, emptyContent: a, showScrollButton: p = !0, scrollThreshold: h = 100, autoScrollOnNewMessage: v = !0, autoScrollKey: b, showTopFade: u = !0, className: C, messageAreaClassName: S }) {
  const l = t.length > 0, w = o.useRef(t.length), f = U(s), [N, M] = o.useState(!1), [i, g] = o.useState(!1), { containerRef: I, anchorRef: B, isAtBottom: R, scrollToBottom: j, handleUserScroll: _, triggerAutoScroll: A } = se({
    threshold: h,
    autoScroll: v
  });
  o.useEffect(() => {
    t.length > w.current && A(), w.current = t.length;
  }, [t.length, A]), O(b, A), o.useEffect(() => {
    !f && l && j("instant");
  }, [
    l,
    f,
    j
  ]);
  const Q = o.useMemo(() => ({
    containerRef: I,
    anchorRef: B,
    isAtBottom: R,
    scrollToBottom: j,
    handleUserScroll: _,
    triggerAutoScroll: A,
    messages: t,
    hasMessages: l,
    inputHasText: N,
    inputIsFocused: i,
    setInputHasText: M,
    setInputIsFocused: g
  }), [
    I,
    B,
    R,
    j,
    _,
    A,
    t,
    l,
    N,
    i
  ]), X = () => {
    let c = null, y = null, k = null, F = null;
    return o.Children.forEach(s, (d) => {
      if (o.isValidElement(d))
        switch (d.type?.displayName) {
          case "AIContainer.Header":
            c = d;
            break;
          case "AIContainer.Messages":
            y = d;
            break;
          case "AIContainer.Footer":
            k = d;
            break;
          case "AIContainer.Input":
            F = d;
            break;
        }
    }), {
      header: c,
      messagesComponent: y,
      footer: k,
      input: F
    };
  }, Y = () => /* @__PURE__ */ (0, e.jsxs)(e.Fragment, { children: [/* @__PURE__ */ (0, e.jsx)("div", {
    className: m("flex-1 flex flex-col gap-2 items-center w-full max-w-[850px] py-2 overflow-hidden", S),
    children: /* @__PURE__ */ (0, e.jsxs)("div", {
      className: "relative flex-1 w-full overflow-hidden",
      style: u ? q : void 0,
      children: [/* @__PURE__ */ (0, e.jsx)("div", {
        ref: I,
        className: "absolute inset-0 overflow-y-auto px-4 pb-20 pt-4 scroll-smooth focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        role: "log",
        "aria-label": "Chat messages",
        onScroll: _,
        tabIndex: 0,
        children: l ? /* @__PURE__ */ (0, e.jsxs)("div", {
          className: "flex flex-col gap-8 justify-end min-h-full",
          children: [t.map((c) => /* @__PURE__ */ (0, e.jsx)(E, { ...c }, c.id)), /* @__PURE__ */ (0, e.jsx)(T, { ref: B })]
        }) : a
      }), p && l && /* @__PURE__ */ (0, e.jsx)(H, {
        visible: !R,
        onClick: () => j("smooth"),
        position: "bottom-center",
        variant: "ghost",
        size: "sm",
        className: "absolute z-10"
      })]
    })
  }), /* @__PURE__ */ (0, e.jsx)("div", {
    className: "w-full max-w-[850px] px-4 pb-4",
    children: /* @__PURE__ */ (0, e.jsx)(z, { ...r })
  })] }), Z = () => {
    const { header: c, messagesComponent: y, footer: k, input: F } = X();
    return /* @__PURE__ */ (0, e.jsxs)(e.Fragment, { children: [
      c,
      y,
      k,
      F
    ] });
  };
  return /* @__PURE__ */ (0, e.jsx)(L.Provider, {
    value: Q,
    children: /* @__PURE__ */ (0, e.jsxs)("div", {
      "data-slot": "ai-container",
      className: m("relative flex flex-col items-center w-full h-full bg-card/60 rounded-3xl overflow-hidden", C),
      children: [f ? Z() : Y(), n && /* @__PURE__ */ (0, e.jsx)("button", {
        type: "button",
        onClick: x,
        "aria-label": "Minimize chat",
        className: "absolute bottom-6 end-6 p-1 rounded bg-transparent hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring transition-colors duration-150 ease-out",
        children: /* @__PURE__ */ (0, e.jsx)(ee, { className: "size-4 text-foreground" })
      })]
    })
  });
}
J.displayName = "AIContainer";
var de = Object.assign(J, {
  Header: V,
  Messages: W,
  Footer: D,
  Input: G
});
export {
  L as n,
  de as t
};

//# sourceMappingURL=AIContainer.js.map