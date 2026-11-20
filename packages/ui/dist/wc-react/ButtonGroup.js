import { t as c } from "./dist.js";
import { u as m } from "./useRenderElement.js";
import { f as r } from "./_shared.js";
import { t as f } from "./useRender.js";
import { t as h } from "./separator2.js";
import { jsx as s } from "react/jsx-runtime";
var b = c("has-[>[data-slot=button-group]]:gap-2 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-e-md flex w-fit items-stretch [&>*]:focus-visible:z-10 [&>*]:focus-visible:relative [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1", {
  variants: {
    orientation: {
      horizontal: "[&>[data-slot]~[data-slot]]:rounded-s-none [&>[data-slot]~[data-slot]]:border-s [&>[data-slot]~[data-slot]]:border-s-black/15 [&>[data-slot]]:rounded-e-none",
      vertical: "flex-col [&>[data-slot]~[data-slot]]:rounded-t-none [&>[data-slot]~[data-slot]]:border-t [&>[data-slot]~[data-slot]]:border-t-black/15 [&>[data-slot]]:rounded-b-none"
    },
    shape: {
      rounded: "",
      round: ""
    }
  },
  compoundVariants: [
    {
      orientation: "horizontal",
      shape: "rounded",
      className: "[&>[data-slot]:first-child]:rounded-s-lg [&>[data-slot]:not(:has(~[data-slot]))]:rounded-e-lg!"
    },
    {
      orientation: "horizontal",
      shape: "round",
      className: "[&>[data-slot]:first-child]:rounded-s-full [&>[data-slot]:not(:has(~[data-slot]))]:rounded-e-full!"
    },
    {
      orientation: "vertical",
      shape: "rounded",
      className: "[&>[data-slot]:first-child]:rounded-t-lg [&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-lg!"
    },
    {
      orientation: "vertical",
      shape: "round",
      className: "[&>[data-slot]:first-child]:rounded-t-full [&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-full!"
    }
  ],
  defaultVariants: {
    orientation: "horizontal",
    shape: "rounded"
  }
});
function d({ className: a, orientation: t, shape: o, "aria-label": i, "aria-labelledby": u, ...p }) {
  return /* @__PURE__ */ s("div", {
    role: "group",
    "data-slot": "button-group",
    "data-orientation": t,
    "aria-label": i,
    "aria-labelledby": u,
    className: r(b({
      orientation: t,
      shape: o
    }), a),
    ...p
  });
}
function n({ className: a, render: t, ...o }) {
  return f({
    defaultTagName: "div",
    props: m({ className: r("bg-muted gap-2 rounded-md border px-2.5 text-sm font-medium shadow-xs [&_svg:not([class*='size-'])]:size-4 flex items-center [&_svg]:pointer-events-none", a) }, o),
    render: t,
    state: { slot: "button-group-text" }
  });
}
function l({ className: a, orientation: t = "vertical", ...o }) {
  return /* @__PURE__ */ s(h, {
    "data-slot": "button-group-separator",
    orientation: t,
    className: r("bg-input relative self-stretch data-[orientation=horizontal]:mx-px data-[orientation=horizontal]:w-auto data-[orientation=vertical]:my-px data-[orientation=vertical]:h-auto", a),
    ...o
  });
}
d.displayName = "ButtonGroup";
n.displayName = "ButtonGroupText";
l.displayName = "ButtonGroupSeparator";
function e({ shape: a = "round", ...t }) {
  return /* @__PURE__ */ s(d, {
    "data-slot": "button-group",
    shape: a,
    ...t
  });
}
e.displayName = "ButtonGroup";
var B = Object.assign(e, {
  Root: e,
  Separator: l,
  Text: n
});
export {
  B as t
};

//# sourceMappingURL=ButtonGroup.js.map