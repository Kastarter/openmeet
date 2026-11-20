import { t as P } from "./minimize-2.js";
import { f as p } from "./_shared.js";
import { t as ee } from "./create-safe-context.js";
import { t as j } from "./AIInput.js";
import { t as L } from "./AIMessage.js";
import { n as O, r as te, t as U } from "./AIScrollButton.js";
import * as n from "react";
import { Fragment as E, jsx as o, jsxs as i } from "react/jsx-runtime";
var V = {
  maskImage: "linear-gradient(to bottom, transparent 0%, black 10%, black 100%)",
  WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 10%, black 100%)"
}, [$, oe] = ee("AIContainer");
function W(t, e) {
  const r = n.useRef(t);
  n.useEffect(() => {
    t !== void 0 && t !== r.current && e(), r.current = t;
  }, [t, e]);
}
function q(t) {
  return n.Children.toArray(t).length > 0;
}
function D({ children: t, className: e }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "ai-container-header",
    className: p("w-full max-w-[850px] px-4 pt-4", e),
    children: t
  });
}
D.displayName = "AIContainer.Header";
function G({ children: t, renderMessage: e, messages: r, emptyContent: a, showScrollButton: h = !0, autoScrollKey: s, showTopFade: x = !0, className: b }) {
  const { containerRef: v, anchorRef: C, isAtBottom: f, scrollToBottom: g, handleUserScroll: B, triggerAutoScroll: l, messages: y } = oe(), d = r ?? y, M = d.length > 0, k = q(t), c = k || M;
  return W(s, l), n.useEffect(() => {
    c && g("instant");
  }, [g, c]), /* @__PURE__ */ o("div", {
    className: p("flex-1 flex flex-col gap-2 items-center w-full max-w-[850px] py-2 overflow-hidden", b),
    children: /* @__PURE__ */ i("div", {
      className: "relative flex-1 w-full overflow-hidden",
      style: x ? V : void 0,
      children: [/* @__PURE__ */ o("div", {
        ref: v,
        className: "absolute inset-0 overflow-y-auto px-4 pb-20 pt-4 scroll-smooth focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        role: "log",
        "aria-label": "Chat messages",
        onScroll: B,
        tabIndex: 0,
        children: c ? /* @__PURE__ */ i("div", {
          className: "flex flex-col gap-8 justify-end min-h-full",
          children: [k ? t : d.map((I, A) => e ? e(I, A) : /* @__PURE__ */ o(L, { ...I }, I.id)), /* @__PURE__ */ o(U, { ref: C })]
        }) : a
      }), h && c && /* @__PURE__ */ o(O, {
        visible: !f,
        onClick: () => g("smooth"),
        position: "bottom-center",
        variant: "ghost",
        size: "sm",
        className: "absolute z-10"
      })]
    })
  });
}
G.displayName = "AIContainer.Messages";
function J({ children: t, className: e }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "ai-container-footer",
    className: p("w-full max-w-[850px] px-4", e),
    children: t
  });
}
J.displayName = "AIContainer.Footer";
function Q({ before: t, after: e, children: r, inputProps: a, className: h }) {
  const s = n.useContext($), x = n.useMemo(() => {
    if (!a || !s) return a;
    const C = a.onChange;
    return {
      ...a,
      onChange: (f) => {
        s.setInputHasText(f.trim().length > 0), C?.(f);
      }
    };
  }, [a, s]), b = () => s?.setInputIsFocused(!0), v = () => s?.setInputIsFocused(!1);
  return /* @__PURE__ */ i("div", {
    className: p("w-full max-w-[850px] px-4 pb-4", h),
    onFocusCapture: b,
    onBlurCapture: v,
    children: [
      t,
      r ?? /* @__PURE__ */ o(j, { ...x }),
      e
    ]
  });
}
Q.displayName = "AIContainer.Input";
function X({ children: t, messages: e = [], inputProps: r, showMinimize: a = !1, onMinimize: h, emptyContent: s, showScrollButton: x = !0, scrollThreshold: b = 100, autoScrollOnNewMessage: v = !0, autoScrollKey: C, showTopFade: f = !0, className: g, messageAreaClassName: B }) {
  const l = e.length > 0, y = n.useRef(e.length), d = q(t), [M, k] = n.useState(!1), [c, I] = n.useState(!1), { containerRef: A, anchorRef: z, isAtBottom: H, scrollToBottom: w, handleUserScroll: T, triggerAutoScroll: N } = te({
    threshold: b,
    autoScroll: v
  });
  n.useEffect(() => {
    e.length > y.current && N(), y.current = e.length;
  }, [e.length, N]), W(C, N), n.useEffect(() => {
    !d && l && w("instant");
  }, [
    l,
    d,
    w
  ]);
  const Y = n.useMemo(() => ({
    containerRef: A,
    anchorRef: z,
    isAtBottom: H,
    scrollToBottom: w,
    handleUserScroll: T,
    triggerAutoScroll: N,
    messages: e,
    hasMessages: l,
    inputHasText: M,
    inputIsFocused: c,
    setInputHasText: k,
    setInputIsFocused: I
  }), [
    A,
    z,
    H,
    w,
    T,
    N,
    e,
    l,
    M,
    c
  ]), Z = () => {
    let u = null, F = null, S = null, R = null;
    return n.Children.forEach(t, (m) => {
      if (n.isValidElement(m))
        switch (m.type?.displayName) {
          case "AIContainer.Header":
            u = m;
            break;
          case "AIContainer.Messages":
            F = m;
            break;
          case "AIContainer.Footer":
            S = m;
            break;
          case "AIContainer.Input":
            R = m;
            break;
        }
    }), {
      header: u,
      messagesComponent: F,
      footer: S,
      input: R
    };
  }, _ = () => /* @__PURE__ */ i(E, { children: [/* @__PURE__ */ o("div", {
    className: p("flex-1 flex flex-col gap-2 items-center w-full max-w-[850px] py-2 overflow-hidden", B),
    children: /* @__PURE__ */ i("div", {
      className: "relative flex-1 w-full overflow-hidden",
      style: f ? V : void 0,
      children: [/* @__PURE__ */ o("div", {
        ref: A,
        className: "absolute inset-0 overflow-y-auto px-4 pb-20 pt-4 scroll-smooth focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        role: "log",
        "aria-label": "Chat messages",
        onScroll: T,
        tabIndex: 0,
        children: l ? /* @__PURE__ */ i("div", {
          className: "flex flex-col gap-8 justify-end min-h-full",
          children: [e.map((u) => /* @__PURE__ */ o(L, { ...u }, u.id)), /* @__PURE__ */ o(U, { ref: z })]
        }) : s
      }), x && l && /* @__PURE__ */ o(O, {
        visible: !H,
        onClick: () => w("smooth"),
        position: "bottom-center",
        variant: "ghost",
        size: "sm",
        className: "absolute z-10"
      })]
    })
  }), /* @__PURE__ */ o("div", {
    className: "w-full max-w-[850px] px-4 pb-4",
    children: /* @__PURE__ */ o(j, { ...r })
  })] }), K = () => {
    const { header: u, messagesComponent: F, footer: S, input: R } = Z();
    return /* @__PURE__ */ i(E, { children: [
      u,
      F,
      S,
      R
    ] });
  };
  return /* @__PURE__ */ o($.Provider, {
    value: Y,
    children: /* @__PURE__ */ i("div", {
      "data-slot": "ai-container",
      className: p("relative flex flex-col items-center w-full h-full bg-card/60 rounded-3xl overflow-hidden", g),
      children: [d ? K() : _(), a && /* @__PURE__ */ o("button", {
        type: "button",
        onClick: h,
        "aria-label": "Minimize chat",
        className: "absolute bottom-6 end-6 p-1 rounded bg-transparent hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring transition-colors duration-150 ease-out",
        children: /* @__PURE__ */ o(P, { className: "size-4 text-foreground" })
      })]
    })
  });
}
X.displayName = "AIContainer";
var ue = Object.assign(X, {
  Header: D,
  Messages: G,
  Footer: J,
  Input: Q
});
export {
  $ as n,
  ue as t
};

//# sourceMappingURL=AIContainer.js.map