import { f as t } from "./_shared.js";
import { jsx as o } from "react/jsx-runtime";
function l({ className: a, disableOverflow: e, ...c }) {
  return /* @__PURE__ */ o("div", {
    "data-slot": "table-container",
    className: t("relative w-full", !e && "overflow-x-auto"),
    children: /* @__PURE__ */ o("table", {
      "data-slot": "table",
      className: t("w-full caption-bottom text-sm", a),
      ...c
    })
  });
}
function r({ className: a, ...e }) {
  return /* @__PURE__ */ o("thead", {
    "data-slot": "table-header",
    className: t("[&_tr]:border-b", a),
    ...e
  });
}
function s({ className: a, ...e }) {
  return /* @__PURE__ */ o("tbody", {
    "data-slot": "table-body",
    className: t("[&_tr:last-child]:border-0", a),
    ...e
  });
}
function d({ className: a, ...e }) {
  return /* @__PURE__ */ o("tfoot", {
    "data-slot": "table-footer",
    className: t("bg-muted/50 border-t font-medium [&>tr]:last:border-b-0", a),
    ...e
  });
}
function n({ className: a, ...e }) {
  return /* @__PURE__ */ o("tr", {
    "data-slot": "table-row",
    className: t("hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors duration-200 ease-smooth motion-reduce:transition-none", a),
    ...e
  });
}
function i({ className: a, ...e }) {
  return /* @__PURE__ */ o("th", {
    "data-slot": "table-head",
    className: t("text-foreground h-10 px-2 text-start align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pe-0", a),
    ...e
  });
}
function b({ className: a, ...e }) {
  return /* @__PURE__ */ o("td", {
    "data-slot": "table-cell",
    className: t("p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pe-0", a),
    ...e
  });
}
function m({ className: a, ...e }) {
  return /* @__PURE__ */ o("caption", {
    "data-slot": "table-caption",
    className: t("text-muted-foreground mt-4 text-sm", a),
    ...e
  });
}
l.displayName = "Table";
r.displayName = "Table.Header";
s.displayName = "Table.Body";
d.displayName = "Table.Footer";
n.displayName = "Table.Row";
i.displayName = "Table.Head";
b.displayName = "Table.Cell";
m.displayName = "Table.Caption";
var f = Object.assign(l, {
  Header: r,
  Body: s,
  Footer: d,
  Row: n,
  Head: i,
  Cell: b,
  Caption: m
});
export {
  f as a,
  r as i,
  b as n,
  n as o,
  i as r,
  s as t
};

//# sourceMappingURL=table2.js.map